/**
 * Vercel Cron Job: 自动刷新贴吧列表
 * 每天晚上18点执行
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { refreshTiebaList } from "@/lib/services/tieba"

export const dynamic = "force-dynamic"
export const maxDuration = 300 // 5分钟超时

export async function GET(request: NextRequest) {
  try {
    // 验证请求来自Vercel Cron
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("[Cron] Starting refresh tieba list task...")

    const startTime = Date.now()

    // 获取所有百度账号
    const accounts = await prisma.baiduAccount.findMany({
      select: { id: true, userId: true, name: true },
      orderBy: { id: "asc" },
    })

    let totalRefreshed = 0
    let totalFailed = 0
    let totalAdded = 0

    // 逐个刷新账号（避免并发过高）
    for (const account of accounts) {
      try {
        const result = await refreshTiebaList(account.userId, account.id)
        totalRefreshed++
        totalAdded += result.added || 0

        console.log(`[Cron] Refreshed account ${account.name}: added ${result.added} tiebas`)

        // 每个账号之间间隔3秒
        await new Promise((resolve) => setTimeout(resolve, 3000))
      } catch (error) {
        console.error(`[Cron] Error refreshing account ${account.name}:`, error)
        totalFailed++
      }
    }

    const duration = Date.now() - startTime
    const message = `刷新 ${totalRefreshed} 个账号，新增 ${totalAdded} 个贴吧，失败 ${totalFailed} 个 (耗时: ${duration}ms)`

    console.log(`[Cron] Refresh tieba list completed: ${message}`)

    // 更新定时任务记录
    await prisma.cronJob.upsert({
      where: { name: "refresh-tieba" },
      update: {
        lastRun: Math.floor(Date.now() / 1000),
        log: `[${new Date().toISOString()}] 成功 - ${message}`,
      },
      create: {
        name: "refresh-tieba",
        file: "refresh-tieba",
        description: "自动刷新贴吧列表",
        frequency: 86400, // 24小时
        lastRun: Math.floor(Date.now() / 1000),
        log: `[${new Date().toISOString()}] 成功 - ${message}`,
      },
    })

    return NextResponse.json({
      success: true,
      message,
      stats: {
        totalAccounts: accounts.length,
        totalRefreshed,
        totalAdded,
        totalFailed,
        duration,
      },
    })
  } catch (error) {
    console.error("[Cron] Refresh tieba list error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}

