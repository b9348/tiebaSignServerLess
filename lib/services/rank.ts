/**
 * 名人堂助攻服务
 * 自动为贴吧名人堂助攻
 */

import { prisma } from "@/lib/db"
import { getTbs } from "./baidu-api"

interface RankInfo {
  nid: string
  name: string
  tieba: string
  fid: string
}

/**
 * 获取贴吧名人堂列表
 */
async function getTiebaRankList(tiebaName: string, bduss: string): Promise<RankInfo[]> {
  try {
    const response = await fetch(`https://tieba.baidu.com/mo/q/celebrity/getRankList?kw=${encodeURIComponent(tiebaName)}`, {
      headers: {
        Cookie: `BDUSS=${bduss}`,
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 10; SM-G973F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
      },
    })

    const data = await response.json()

    if (data.error_code !== "0") {
      return []
    }

    const ranks: RankInfo[] = []
    if (data.data?.rank_list) {
      for (const rank of data.data.rank_list) {
        ranks.push({
          nid: rank.nid,
          name: rank.name,
          tieba: tiebaName,
          fid: data.data.forum_id || "",
        })
      }
    }

    return ranks
  } catch (error) {
    console.error("获取名人堂列表失败:", error)
    return []
  }
}

/**
 * 执行名人堂助攻
 */
async function executeRankSupport(nid: string, bduss: string, stoken?: string): Promise<{
  success: boolean
  message: string
}> {
  try {
    const tbs = await getTbs(bduss)
    if (!tbs) {
      return { success: false, message: "获取TBS失败" }
    }

    const response = await fetch("https://tieba.baidu.com/mo/q/celebrity/support", {
      method: "POST",
      headers: {
        Cookie: `BDUSS=${bduss}${stoken ? `; STOKEN=${stoken}` : ""}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 10; SM-G973F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
      },
      body: `nid=${nid}&tbs=${tbs}`,
    })

    const data = await response.json()

    if (data.error_code === "0") {
      return { success: true, message: "助攻成功" }
    } else {
      return { success: false, message: data.error_msg || "助攻失败" }
    }
  } catch (error) {
    console.error("执行名人堂助攻失败:", error)
    return { success: false, message: "网络请求失败" }
  }
}

/**
 * 为用户添加名人堂任务
 */
export async function addRankTask(
  userId: number,
  accountId: number,
  tiebaName: string
): Promise<{
  success: boolean
  message: string
  count?: number
}> {
  const account = await prisma.baiduAccount.findUnique({
    where: { id: accountId },
  })

  if (!account || account.userId !== userId) {
    return { success: false, message: "账号不存在或无权限" }
  }

  // 获取该贴吧的名人堂列表
  const ranks = await getTiebaRankList(tiebaName, account.bduss)

  if (ranks.length === 0) {
    return { success: false, message: "该贴吧没有名人堂或获取失败" }
  }

  // 批量添加任务
  let addedCount = 0
  for (const rank of ranks) {
    const existing = await prisma.rankTask.findFirst({
      where: {
        userId,
        accountId,
        nid: rank.nid,
      },
    })

    if (!existing) {
      await prisma.rankTask.create({
        data: {
          userId,
          accountId,
          tiebaName: rank.tieba,
          tiebaFid: rank.fid,
          nid: rank.nid,
          status: 0,
          lastRun: 0,
        },
      })
      addedCount++
    }
  }

  return {
    success: true,
    message: `成功添加${addedCount}个名人堂任务`,
    count: addedCount,
  }
}

/**
 * 获取用户的名人堂任务列表
 */
export async function getUserRankTasks(userId: number) {
  return prisma.rankTask.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  })
}

/**
 * 删除名人堂任务
 */
export async function deleteRankTask(userId: number, taskId: number) {
  const task = await prisma.rankTask.findUnique({
    where: { id: taskId },
  })

  if (!task || task.userId !== userId) {
    throw new Error("任务不存在或无权限")
  }

  await prisma.rankTask.delete({
    where: { id: taskId },
  })
}

/**
 * 执行单个名人堂任务
 */
export async function executeRankTask(taskId: number): Promise<{
  success: boolean
  message: string
}> {
  const task = await prisma.rankTask.findUnique({
    where: { id: taskId },
  })

  if (!task) {
    return { success: false, message: "任务不存在" }
  }

  const account = await prisma.baiduAccount.findUnique({
    where: { id: task.accountId },
  })

  if (!account) {
    return { success: false, message: "账号不存在" }
  }

  const result = await executeRankSupport(task.nid, account.bduss, account.stoken || undefined)

  // 更新任务状态
  await prisma.rankTask.update({
    where: { id: taskId },
    data: {
      status: result.success ? 1 : 2,
      lastRun: Math.floor(Date.now() / 1000),
    },
  })

  return result
}

/**
 * 定时任务：批量执行名人堂助攻
 */
export async function executeRankCron(): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const hour = new Date().getHours()

  // 只在晚上6点后执行
  if (hour < 18) {
    return "未到执行时间（需18点后）"
  }

  // 获取今天还未执行的任务
  const todayStart = Math.floor(new Date().setHours(0, 0, 0, 0) / 1000)

  const tasks = await prisma.rankTask.findMany({
    where: {
      OR: [
        { lastRun: { lt: todayStart } },
        { lastRun: 0 },
      ],
    },
    orderBy: { id: "asc" },
  })

  if (tasks.length === 0) {
    return "没有待执行的任务"
  }

  let processedCount = 0
  let successCount = 0
  let errorCount = 0

  // 逐个处理任务（避免并发过高）
  for (const task of tasks) {
    try {
      const result = await executeRankTask(task.id)
      processedCount++

      if (result.success) {
        successCount++
      } else {
        errorCount++
      }

      // 每个任务之间间隔3秒
      await new Promise((resolve) => setTimeout(resolve, 3000))
    } catch (error) {
      console.error(`任务 ${task.id} 执行失败:`, error)
      errorCount++
    }
  }

  return `处理完成: 总计${processedCount}个任务, 成功${successCount}个, 失败${errorCount}个`
}

/**
 * 获取名人堂统计
 */
export async function getRankStats(userId: number) {
  const totalTasks = await prisma.rankTask.count({
    where: { userId },
  })

  const todayStart = Math.floor(new Date().setHours(0, 0, 0, 0) / 1000)

  const todayCompleted = await prisma.rankTask.count({
    where: {
      userId,
      lastRun: { gte: todayStart },
      status: 1,
    },
  })

  const todayFailed = await prisma.rankTask.count({
    where: {
      userId,
      lastRun: { gte: todayStart },
      status: 2,
    },
  })

  return {
    totalTasks,
    todayCompleted,
    todayFailed,
    todayPending: totalTasks - todayCompleted - todayFailed,
  }
}

