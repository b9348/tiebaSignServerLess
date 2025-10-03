/**
 * Vercel Cron Job: 知道商城抽奖
 * 每天中午12点执行
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { executeLotteryCron } from "@/lib/services/lottery"

export const dynamic = "force-dynamic"
export const maxDuration = 300 // 5分钟超时

export async function GET(request: NextRequest) {
  try {
    // 验证请求来自Vercel Cron
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("[Cron] Starting lottery task...")

    const startTime = Date.now()
    const message = await executeLotteryCron()
    const duration = Date.now() - startTime

    console.log(`[Cron] Lottery completed: ${message}`)

    // 更新定时任务记录
    await prisma.cronJob.upsert({
      where: { name: "lottery" },
      update: {
        lastRun: Math.floor(Date.now() / 1000),
        log: `[${new Date().toISOString()}] 成功 - ${message}`,
      },
      create: {
        name: "lottery",
        file: "lottery",
        description: "知道商城抽奖",
        frequency: 86400, // 24小时
        lastRun: Math.floor(Date.now() / 1000),
        log: `[${new Date().toISOString()}] 成功 - ${message}`,
      },
    })

    return NextResponse.json({
      success: true,
      message,
      duration,
    })
  } catch (error) {
    console.error("[Cron] Lottery error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}

