/**
 * 云封禁服务
 * 吧务专用，循环封禁指定账号
 */

import { prisma } from "@/lib/db"
import { getTbs } from "./baidu-api"

/**
 * 执行封禁操作
 */
async function executeBan(
  tiebaFid: number,
  targetUid: string,
  reason: string,
  day: number,
  bduss: string,
  stoken?: string
): Promise<{
  success: boolean
  message: string
}> {
  try {
    const tbs = await getTbs(bduss)
    if (!tbs) {
      return { success: false, message: "获取TBS失败" }
    }

    // 百度贴吧封禁API
    const response = await fetch("https://tieba.baidu.com/mo/q/bawu/commitprison", {
      method: "POST",
      headers: {
        Cookie: `BDUSS=${bduss}${stoken ? `; STOKEN=${stoken}` : ""}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 10; SM-G973F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
      },
      body: `fid=${tiebaFid}&portrait=${targetUid}&day=${day}&reason=${encodeURIComponent(reason)}&tbs=${tbs}`,
    })

    const data = await response.json()

    if (data.error_code === "0") {
      return { success: true, message: "封禁成功" }
    } else {
      return { success: false, message: data.error_msg || "封禁失败" }
    }
  } catch (error) {
    console.error("执行封禁失败:", error)
    return { success: false, message: "网络请求失败" }
  }
}

/**
 * 添加封禁任务
 */
export async function addBanTask(
  userId: number,
  accountId: number,
  tiebaName: string,
  tiebaFid: number,
  targetUid: string,
  reason: string,
  day: number
): Promise<{
  success: boolean
  message: string
  taskId?: number
}> {
  const account = await prisma.baiduAccount.findUnique({
    where: { id: accountId },
  })

  if (!account || account.userId !== userId) {
    return { success: false, message: "账号不存在或无权限" }
  }

  // 检查是否已存在相同的任务
  const existing = await prisma.banList.findFirst({
    where: {
      userId,
      accountId,
      tiebaFid,
      targetUid,
      status: 0, // 只检查待执行的任务
    },
  })

  if (existing) {
    return { success: false, message: "该封禁任务已存在" }
  }

  const task = await prisma.banList.create({
    data: {
      userId,
      accountId,
      tiebaName,
      tiebaFid,
      targetUid,
      reason,
      day,
      status: 0,
    },
  })

  return {
    success: true,
    message: "封禁任务添加成功",
    taskId: task.id,
  }
}

/**
 * 获取用户的封禁任务列表
 */
export async function getUserBanTasks(userId: number, status?: number) {
  const where: any = { userId }
  if (status !== undefined) {
    where.status = status
  }

  return prisma.banList.findMany({
    where,
    orderBy: { createdAt: "desc" },
  })
}

/**
 * 删除封禁任务
 */
export async function deleteBanTask(userId: number, taskId: number): Promise<{
  success: boolean
  message: string
}> {
  const task = await prisma.banList.findUnique({
    where: { id: taskId },
  })

  if (!task || task.userId !== userId) {
    return { success: false, message: "任务不存在或无权限" }
  }

  await prisma.banList.delete({
    where: { id: taskId },
  })

  return { success: true, message: "删除成功" }
}

/**
 * 执行单个封禁任务
 */
export async function executeBanTask(taskId: number): Promise<{
  success: boolean
  message: string
}> {
  const task = await prisma.banList.findUnique({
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

  const result = await executeBan(
    task.tiebaFid,
    task.targetUid,
    task.reason,
    task.day,
    account.bduss,
    account.stoken || undefined
  )

  // 更新任务状态和日志
  const now = new Date()
  const logEntry = `[${now.toLocaleString("zh-CN")}] ${result.message}`
  const existingLog = task.log || ""

  await prisma.banList.update({
    where: { id: taskId },
    data: {
      status: result.success ? 1 : 2,
      log: existingLog ? `${existingLog}\n${logEntry}` : logEntry,
    },
  })

  return result
}

/**
 * 定时任务：批量执行封禁
 */
export async function executeBanCron(): Promise<string> {
  // 获取待执行的任务（状态为0或2的任务）
  const tasks = await prisma.banList.findMany({
    where: {
      status: {
        in: [0, 2], // 0=待执行, 2=失败（重试）
      },
    },
    orderBy: { id: "asc" },
    take: 20, // 每次最多处理20个任务
  })

  if (tasks.length === 0) {
    return "没有待执行的封禁任务"
  }

  let processedCount = 0
  let successCount = 0
  let errorCount = 0

  // 逐个处理任务（避免并发过高）
  for (const task of tasks) {
    try {
      const result = await executeBanTask(task.id)
      processedCount++

      if (result.success) {
        successCount++
      } else {
        errorCount++
      }

      // 每个任务之间间隔5秒（封禁操作需要更长间隔）
      await new Promise((resolve) => setTimeout(resolve, 5000))
    } catch (error) {
      console.error(`封禁任务 ${task.id} 执行失败:`, error)
      errorCount++
    }
  }

  return `处理完成: 总计${processedCount}个任务, 成功${successCount}个, 失败${errorCount}个`
}

/**
 * 获取封禁统计
 */
export async function getBanStats(userId: number) {
  const totalTasks = await prisma.banList.count({
    where: { userId },
  })

  const pendingTasks = await prisma.banList.count({
    where: {
      userId,
      status: 0,
    },
  })

  const successTasks = await prisma.banList.count({
    where: {
      userId,
      status: 1,
    },
  })

  const failedTasks = await prisma.banList.count({
    where: {
      userId,
      status: 2,
    },
  })

  return {
    totalTasks,
    pendingTasks,
    successTasks,
    failedTasks,
  }
}

/**
 * 重置任务状态（用于重试）
 */
export async function resetBanTask(userId: number, taskId: number) {
  const task = await prisma.banList.findUnique({
    where: { id: taskId },
  })

  if (!task || task.userId !== userId) {
    throw new Error("任务不存在或无权限")
  }

  await prisma.banList.update({
    where: { id: taskId },
    data: {
      status: 0,
    },
  })
}

/**
 * 批量添加封禁任务
 */
export async function batchAddBanTasks(
  userId: number,
  accountId: number,
  tiebaName: string,
  tiebaFid: number,
  targetUids: string[],
  reason: string,
  day: number
): Promise<{
  success: boolean
  message: string
  addedCount: number
}> {
  const account = await prisma.baiduAccount.findUnique({
    where: { id: accountId },
  })

  if (!account || account.userId !== userId) {
    return { success: false, message: "账号不存在或无权限", addedCount: 0 }
  }

  let addedCount = 0

  for (const targetUid of targetUids) {
    const existing = await prisma.banList.findFirst({
      where: {
        userId,
        accountId,
        tiebaFid,
        targetUid,
        status: 0,
      },
    })

    if (!existing) {
      await prisma.banList.create({
        data: {
          userId,
          accountId,
          tiebaName,
          tiebaFid,
          targetUid,
          reason,
          day,
          status: 0,
        },
      })
      addedCount++
    }
  }

  return {
    success: true,
    message: `成功添加${addedCount}个封禁任务`,
    addedCount,
  }
}

