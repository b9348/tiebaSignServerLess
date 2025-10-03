/**
 * 云审查服务
 * 吧务专用，审查贴吧内不符合规范的帖子
 */

import { prisma } from "@/lib/db"
import { getTbs } from "./baidu-api"

interface ThreadInfo {
  threadId: string
  postId: string
  authorId: string
  content: string
}

/**
 * 获取贴吧帖子列表
 */
async function getTiebaThreads(tiebaName: string, bduss: string, page = 1): Promise<ThreadInfo[]> {
  try {
    const response = await fetch(
      `https://tieba.baidu.com/f?kw=${encodeURIComponent(tiebaName)}&pn=${(page - 1) * 50}`,
      {
        headers: {
          Cookie: `BDUSS=${bduss}`,
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
      }
    )

    const html = await response.text()

    // 简单的HTML解析（实际应用中应使用更完善的解析器）
    const threads: ThreadInfo[] = []
    const threadRegex = /data-thread-id="(\d+)".*?data-field='({[^']+})'/gs
    let match

    while ((match = threadRegex.exec(html)) !== null) {
      try {
        const threadId = match[1]
        const field = JSON.parse(match[2])

        threads.push({
          threadId,
          postId: field.id || threadId,
          authorId: field.author_id || "",
          content: field.content || "",
        })
      } catch (e) {
        // 忽略解析错误
      }
    }

    return threads
  } catch (error) {
    console.error("获取贴吧帖子列表失败:", error)
    return []
  }
}

/**
 * 删除帖子
 */
async function deleteThread(
  tiebaFid: number,
  threadId: string,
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

    const response = await fetch("https://tieba.baidu.com/f/commit/post/delete", {
      method: "POST",
      headers: {
        Cookie: `BDUSS=${bduss}${stoken ? `; STOKEN=${stoken}` : ""}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      body: `fid=${tiebaFid}&tid=${threadId}&tbs=${tbs}`,
    })

    const data = await response.json()

    if (data.no === 0) {
      return { success: true, message: "删除成功" }
    } else {
      return { success: false, message: data.error || "删除失败" }
    }
  } catch (error) {
    console.error("删除帖子失败:", error)
    return { success: false, message: "网络请求失败" }
  }
}

/**
 * 屏蔽帖子
 */
async function hideThread(
  tiebaFid: number,
  threadId: string,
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

    const response = await fetch("https://tieba.baidu.com/f/commit/post/hide", {
      method: "POST",
      headers: {
        Cookie: `BDUSS=${bduss}${stoken ? `; STOKEN=${stoken}` : ""}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      body: `fid=${tiebaFid}&tid=${threadId}&tbs=${tbs}`,
    })

    const data = await response.json()

    if (data.no === 0) {
      return { success: true, message: "屏蔽成功" }
    } else {
      return { success: false, message: data.error || "屏蔽失败" }
    }
  } catch (error) {
    console.error("屏蔽帖子失败:", error)
    return { success: false, message: "网络请求失败" }
  }
}

/**
 * 添加审查规则
 */
export async function addReviewRule(
  userId: number,
  accountId: number,
  tiebaName: string,
  tiebaFid: number,
  keyword: string,
  action: "delete" | "hide" | "ban"
): Promise<{
  success: boolean
  message: string
  ruleId?: number
}> {
  const account = await prisma.baiduAccount.findUnique({
    where: { id: accountId },
  })

  if (!account || account.userId !== userId) {
    return { success: false, message: "账号不存在或无权限" }
  }

  const rule = await prisma.reviewRule.create({
    data: {
      userId,
      accountId,
      tiebaName,
      tiebaFid,
      keyword,
      action,
      enabled: true,
    },
  })

  return {
    success: true,
    message: "审查规则添加成功",
    ruleId: rule.id,
  }
}

/**
 * 获取用户的审查规则列表
 */
export async function getUserReviewRules(userId: number) {
  return prisma.reviewRule.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  })
}

/**
 * 删除审查规则
 */
export async function deleteReviewRule(userId: number, ruleId: number): Promise<{
  success: boolean
  message: string
}> {
  const rule = await prisma.reviewRule.findUnique({
    where: { id: ruleId },
  })

  if (!rule || rule.userId !== userId) {
    return { success: false, message: "规则不存在或无权限" }
  }

  await prisma.reviewRule.delete({
    where: { id: ruleId },
  })

  return { success: true, message: "删除成功" }
}

/**
 * 切换规则启用状态
 */
export async function toggleReviewRule(userId: number, ruleId: number, enabled: boolean): Promise<{
  success: boolean
  message: string
}> {
  const rule = await prisma.reviewRule.findUnique({
    where: { id: ruleId },
  })

  if (!rule || rule.userId !== userId) {
    return { success: false, message: "规则不存在或无权限" }
  }

  await prisma.reviewRule.update({
    where: { id: ruleId },
    data: { enabled },
  })

  return {
    success: true,
    message: enabled ? "规则已启用" : "规则已禁用",
  }
}

/**
 * 执行审查任务
 */
export async function executeReview(ruleId: number): Promise<{
  success: boolean
  message: string
  processedCount: number
  actionCount: number
}> {
  const rule = await prisma.reviewRule.findUnique({
    where: { id: ruleId },
  })

  if (!rule || !rule.enabled) {
    return { success: false, message: "规则不存在或已禁用", processedCount: 0, actionCount: 0 }
  }

  const account = await prisma.baiduAccount.findUnique({
    where: { id: rule.accountId },
  })

  if (!account) {
    return { success: false, message: "账号不存在", processedCount: 0, actionCount: 0 }
  }

  // 获取贴吧帖子列表
  const threads = await getTiebaThreads(rule.tiebaName, account.bduss)

  let processedCount = 0
  let actionCount = 0

  for (const thread of threads) {
    processedCount++

    // 检查是否包含关键词
    if (thread.content.includes(rule.keyword)) {
      let result: { success: boolean; message: string }

      // 根据规则执行相应操作
      if (rule.action === "delete") {
        result = await deleteThread(rule.tiebaFid, thread.threadId, account.bduss, account.stoken || undefined)
      } else if (rule.action === "hide") {
        result = await hideThread(rule.tiebaFid, thread.threadId, account.bduss, account.stoken || undefined)
      } else {
        // ban操作需要额外处理
        result = { success: false, message: "封禁功能暂未实现" }
      }

      // 记录日志
      await prisma.reviewLog.create({
        data: {
          ruleId: rule.id,
          userId: rule.userId,
          tiebaName: rule.tiebaName,
          threadId: thread.threadId,
          postId: thread.postId,
          content: thread.content.substring(0, 500), // 只保存前500字符
          action: rule.action,
          result: result.message,
        },
      })

      if (result.success) {
        actionCount++
      }

      // 每个操作之间间隔3秒
      await new Promise((resolve) => setTimeout(resolve, 3000))
    }
  }

  return {
    success: true,
    message: `审查完成，处理${processedCount}个帖子，执行${actionCount}个操作`,
    processedCount,
    actionCount,
  }
}

/**
 * 定时任务：批量执行审查
 */
export async function executeReviewCron(): Promise<string> {
  const rules = await prisma.reviewRule.findMany({
    where: { enabled: true },
    orderBy: { id: "asc" },
  })

  if (rules.length === 0) {
    return "没有启用的审查规则"
  }

  let totalProcessed = 0
  let totalActions = 0

  for (const rule of rules) {
    try {
      const result = await executeReview(rule.id)
      totalProcessed += result.processedCount
      totalActions += result.actionCount

      // 每个规则之间间隔10秒
      await new Promise((resolve) => setTimeout(resolve, 10000))
    } catch (error) {
      console.error(`规则 ${rule.id} 执行失败:`, error)
    }
  }

  return `审查完成: 处理${totalProcessed}个帖子, 执行${totalActions}个操作`
}

/**
 * 获取审查日志
 */
export async function getReviewLogs(userId: number, limit = 50) {
  return prisma.reviewLog.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  })
}

/**
 * 获取审查统计
 */
export async function getReviewStats(userId: number) {
  const totalRules = await prisma.reviewRule.count({
    where: { userId },
  })

  const enabledRules = await prisma.reviewRule.count({
    where: {
      userId,
      enabled: true,
    },
  })

  const totalLogs = await prisma.reviewLog.count({
    where: { userId },
  })

  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)

  const todayLogs = await prisma.reviewLog.count({
    where: {
      userId,
      createdAt: {
        gte: todayStart,
      },
    },
  })

  return {
    totalRules,
    enabledRules,
    totalLogs,
    todayLogs,
  }
}

