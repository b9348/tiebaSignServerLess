/**
 * Vercel Cron Job: 每日签到
 * 每天凌晨0点执行
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { performSignIn } from "@/lib/signin"

export const dynamic = "force-dynamic"
export const maxDuration = 300 // 5分钟超时

export async function GET(request: NextRequest) {
  try {
    // 验证请求来自Vercel Cron
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("[Cron] Starting daily sign-in task...")

    const startTime = Date.now()
    const users = await prisma.user.findMany({
      select: { id: true, name: true },
    })

    let totalSuccess = 0
    let totalFailed = 0
    let totalUsers = 0

    for (const user of users) {
      try {
        const result = await performSignIn(user.id)
        totalSuccess += result.success
        totalFailed += result.failed
        totalUsers++

        console.log(`[Cron] User ${user.name}: ${result.success} success, ${result.failed} failed`)
      } catch (error) {
        console.error(`[Cron] Error signing in for user ${user.name}:`, error)
      }
    }

    const duration = Date.now() - startTime
    const message = `处理 ${totalUsers} 个用户，成功 ${totalSuccess} 个，失败 ${totalFailed} 个 (耗时: ${duration}ms)`

    console.log(`[Cron] Daily sign-in completed: ${message}`)

    // 更新定时任务记录
    await prisma.cronJob.upsert({
      where: { name: "daily-signin" },
      update: {
        lastRun: Math.floor(Date.now() / 1000),
        log: `[${new Date().toISOString()}] 成功 - ${message}`,
      },
      create: {
        name: "daily-signin",
        file: "daily-signin",
        description: "每日自动签到",
        frequency: 86400, // 24小时
        lastRun: Math.floor(Date.now() / 1000),
        log: `[${new Date().toISOString()}] 成功 - ${message}`,
      },
    })

    return NextResponse.json({
      success: true,
      message,
      stats: {
        totalUsers,
        totalSuccess,
        totalFailed,
        duration,
      },
    })
  } catch (error) {
    console.error("[Cron] Daily sign-in error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}

