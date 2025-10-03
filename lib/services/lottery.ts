/**
 * 知道商城抽奖服务
 * 自动完成百度知道商城抽奖任务
 */

import { prisma } from "@/lib/db"
import crypto from "crypto"

interface LotteryResult {
  errno?: number
  errmsg: string
  data?: {
    prizeList?: Array<{
      goodsName: string
    }>
  }
}

/**
 * 获取抽奖token
 */
async function getLotteryToken(bduss: string): Promise<string | null> {
  try {
    const response = await fetch("https://zhidao.baidu.com/api/lottery/getToken", {
      headers: {
        Cookie: `BDUSS=${bduss}`,
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    })

    const data = await response.json()
    return data.data?.token || null
  } catch (error) {
    console.error("获取抽奖token失败:", error)
    return null
  }
}

/**
 * 执行抽奖
 */
async function executeLottery(bduss: string, token: string): Promise<LotteryResult> {
  try {
    const response = await fetch("https://zhidao.baidu.com/api/lottery/draw", {
      method: "POST",
      headers: {
        Cookie: `BDUSS=${bduss}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      body: `token=${token}`,
    })

    const data = await response.json()
    return data
  } catch (error) {
    console.error("执行抽奖失败:", error)
    return {
      errmsg: "网络请求失败",
    }
  }
}

/**
 * 为单个账号执行抽奖
 */
export async function lotteryForAccount(accountId: number): Promise<{
  success: boolean
  message: string
  prize?: string
}> {
  const account = await prisma.baiduAccount.findUnique({
    where: { id: accountId },
  })

  if (!account) {
    return { success: false, message: "账号不存在" }
  }

  const now = Math.floor(Date.now() / 1000)
  const todayStart = Math.floor(new Date().setHours(0, 0, 0, 0) / 1000)
  const todayEnd = Math.floor(new Date().setHours(23, 59, 59, 999) / 1000)

  // 检查今天是否已经抽奖（每天最多2次）
  const todayCount = await prisma.lotteryLog.count({
    where: {
      accountId,
      date: {
        gte: todayStart,
        lte: todayEnd,
      },
    },
  })

  if (todayCount >= 2) {
    return { success: false, message: "今日抽奖次数已用完" }
  }

  // 检查距离上次抽奖是否超过20分钟
  const lastLog = await prisma.lotteryLog.findFirst({
    where: { accountId },
    orderBy: { date: "desc" },
  })

  if (lastLog && now - lastLog.date < 1200) {
    return { success: false, message: "距离上次抽奖时间过短，请稍后再试" }
  }

  // 获取token并执行抽奖
  const token = await getLotteryToken(account.bduss)
  if (!token) {
    await prisma.lotteryLog.create({
      data: {
        userId: account.userId,
        accountId: account.id,
        result: "获取token失败",
        prize: "-",
        date: now,
      },
    })
    return { success: false, message: "获取token失败" }
  }

  const result = await executeLottery(account.bduss, token)

  // 记录抽奖结果
  const prize = result.data?.prizeList?.[0]?.goodsName || "-"
  await prisma.lotteryLog.create({
    data: {
      userId: account.userId,
      accountId: account.id,
      result: result.errmsg,
      prize,
      date: now,
    },
  })

  return {
    success: !result.errno,
    message: result.errmsg,
    prize: prize !== "-" ? prize : undefined,
  }
}

/**
 * 获取用户的抽奖日志
 */
export async function getUserLotteryLogs(userId: number, limit = 50) {
  const logs = await prisma.lotteryLog.findMany({
    where: { userId },
    orderBy: { date: "desc" },
    take: limit,
  })

  return logs.map((log) => ({
    ...log,
    dateFormatted: new Date(log.date * 1000).toLocaleString("zh-CN"),
  }))
}

/**
 * 获取用户的抽奖统计
 */
export async function getUserLotteryStats(userId: number) {
  const totalCount = await prisma.lotteryLog.count({
    where: { userId },
  })

  const successCount = await prisma.lotteryLog.count({
    where: {
      userId,
      prize: {
        not: "-",
      },
    },
  })

  const todayStart = Math.floor(new Date().setHours(0, 0, 0, 0) / 1000)
  const todayEnd = Math.floor(new Date().setHours(23, 59, 59, 999) / 1000)

  const todayCount = await prisma.lotteryLog.count({
    where: {
      userId,
      date: {
        gte: todayStart,
        lte: todayEnd,
      },
    },
  })

  return {
    totalCount,
    successCount,
    todayCount,
    successRate: totalCount > 0 ? ((successCount / totalCount) * 100).toFixed(2) : "0.00",
  }
}

/**
 * 定时任务：批量执行抽奖
 */
export async function executeLotteryCron(): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const hour = new Date().getHours()

  // 只在12点后执行
  if (hour < 12) {
    // 清理30天前的日志
    const thirtyDaysAgo = now - 2592000
    await prisma.lotteryLog.deleteMany({
      where: {
        date: {
          lte: thirtyDaysAgo,
        },
      },
    })
    return "未到执行时间（需12点后），已清理旧日志"
  }

  // 获取启用了抽奖功能的用户账号
  const enabledUsers = await prisma.userOption.findMany({
    where: {
      name: "lottery_enabled",
      value: "1",
    },
  })

  if (enabledUsers.length === 0) {
    return "没有启用抽奖的用户"
  }

  const userIds = enabledUsers.map((u) => u.userId)

  // 获取这些用户的百度账号
  const accounts = await prisma.baiduAccount.findMany({
    where: {
      userId: {
        in: userIds,
      },
    },
    orderBy: { id: "asc" },
  })

  let processedCount = 0
  let successCount = 0
  let errorCount = 0

  // 逐个处理账号（避免并发过高）
  for (const account of accounts) {
    try {
      const result = await lotteryForAccount(account.id)
      processedCount++

      if (result.success) {
        successCount++
      } else {
        errorCount++
      }

      // 每个账号之间间隔2秒
      await new Promise((resolve) => setTimeout(resolve, 2000))
    } catch (error) {
      console.error(`账号 ${account.id} 抽奖失败:`, error)
      errorCount++
    }
  }

  return `处理完成: 总计${processedCount}个账号, 成功${successCount}个, 失败${errorCount}个`
}

/**
 * 切换用户的抽奖功能
 */
export async function toggleLotteryEnabled(userId: number, enabled: boolean): Promise<{
  success: boolean
  message: string
}> {
  const existing = await prisma.userOption.findFirst({
    where: {
      userId,
      name: "lottery_enabled",
    },
  })

  if (existing) {
    await prisma.userOption.update({
      where: { id: existing.id },
      data: { value: enabled ? "1" : "0" },
    })
  } else {
    await prisma.userOption.create({
      data: {
        userId,
        name: "lottery_enabled",
        value: enabled ? "1" : "0",
      },
    })
  }

  return {
    success: true,
    message: enabled ? "抽奖功能已启用" : "抽奖功能已禁用",
  }
}

/**
 * 检查用户是否启用了抽奖
 */
export async function isLotteryEnabled(userId: number): Promise<boolean> {
  const option = await prisma.userOption.findFirst({
    where: {
      userId,
      name: "lottery_enabled",
    },
  })

  return option?.value === "1"
}

