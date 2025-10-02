import { prisma } from "@/lib/db"

export async function getAllCronJobs() {
  return prisma.cronJob.findMany({
    orderBy: { order: "asc" },
  })
}

export async function getCronJob(name: string) {
  return prisma.cronJob.findUnique({
    where: { name },
  })
}

export async function updateCronJob(name: string, data: { disabled?: boolean; frequency?: number; order?: number }) {
  return prisma.cronJob.update({
    where: { name },
    data,
  })
}

export async function executeCronJob(name: string) {
  const job = await prisma.cronJob.findUnique({
    where: { name },
  })

  if (!job) {
    throw new Error("任务不存在")
  }

  if (job.disabled) {
    throw new Error("任务已禁用")
  }

  const startTime = Date.now()
  let success = false
  let logMessage = ""

  try {
    // Execute the job based on its file/type
    switch (job.file) {
      case "daily-signin":
        // Execute daily sign-in for all users
        logMessage = await executeDailySignIn()
        success = true
        break

      case "retry-failed":
        // Retry failed sign-ins
        logMessage = await executeRetryFailed()
        success = true
        break

      case "refresh-tieba":
        // Refresh tieba lists
        logMessage = await executeRefreshTieba()
        success = true
        break

      case "cloud-review":
        logMessage = await executeCloudReview()
        success = true
        break

      case "cloud-ban":
        logMessage = await executeCloudBan()
        success = true
        break

      case "lottery":
        logMessage = await executeLottery()
        success = true
        break

      case "rank":
        logMessage = await executeRank()
        success = true
        break

      default:
        logMessage = "未知任务类型"
        success = false
    }
  } catch (error) {
    success = false
    logMessage = error instanceof Error ? error.message : "执行失败"
  }

  const endTime = Date.now()
  const duration = endTime - startTime

  // Update job with execution results
  await prisma.cronJob.update({
    where: { name },
    data: {
      lastRun: Math.floor(Date.now() / 1000),
      log: `[${new Date().toISOString()}] ${success ? "成功" : "失败"} - ${logMessage} (耗时: ${duration}ms)`,
    },
  })

  return { success, message: logMessage, duration }
}

async function executeDailySignIn(): Promise<string> {
  // Get all users and perform sign-in
  const users = await prisma.user.findMany({
    select: { id: true },
  })

  let totalSuccess = 0
  let totalFailed = 0

  for (const user of users) {
    const { performSignIn } = await import("./signin")
    const result = await performSignIn(user.id)
    totalSuccess += result.success
    totalFailed += result.failed
  }

  return `处理 ${users.length} 个用户，成功 ${totalSuccess} 个，失败 ${totalFailed} 个`
}

async function executeRetryFailed(): Promise<string> {
  const { retryFailedTiebas } = await import("./tieba")

  const users = await prisma.user.findMany({
    select: { id: true },
  })

  let totalRetried = 0

  for (const user of users) {
    const result = await retryFailedTiebas(user.id)
    totalRetried += result.total
  }

  return `重试 ${totalRetried} 个失败的贴吧`
}

async function executeRefreshTieba(): Promise<string> {
  // Refresh tieba lists for all users
  const accounts = await prisma.baiduAccount.findMany({
    select: { id: true, userId: true },
  })

  let totalRefreshed = 0

  for (const account of accounts) {
    const { refreshTiebaList } = await import("./tieba")
    try {
      await refreshTiebaList(account.userId, account.id)
      totalRefreshed++
    } catch (error) {
      console.error(`[v0] Failed to refresh tieba for account ${account.id}:`, error)
    }
  }

  return `刷新 ${totalRefreshed} 个账号的贴吧列表`
}

async function executeCloudReview(): Promise<string> {
  const { executeReviewCron } = await import("./services/review")
  return await executeReviewCron()
}

async function executeCloudBan(): Promise<string> {
  const { executeBanCron } = await import("./services/ban")
  return await executeBanCron()
}

async function executeLottery(): Promise<string> {
  const { executeLotteryCron } = await import("./services/lottery")
  return await executeLotteryCron()
}

async function executeRank(): Promise<string> {
  const { executeRankCron } = await import("./services/rank")
  return await executeRankCron()
}
