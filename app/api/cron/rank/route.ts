/**
 * Vercel Cron Job: 名人堂助攻
 * 每天晚上18点执行
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { executeRankCron } from "@/lib/services/rank"

export const dynamic = "force-dynamic"
export const maxDuration = 300 // 5分钟超时

export async function GET(request: NextRequest) {
  try {
    // 验证请求来自Vercel Cron
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("[Cron] Starting rank task...")

    const startTime = Date.now()
    const message = await executeRankCron()
    const duration = Date.now() - startTime

    console.log(`[Cron] Rank completed: ${message}`)

    // 更新定时任务记录
    await prisma.cronJob.upsert({
      where: { name: "rank" },
      update: {
        lastRun: Math.floor(Date.now() / 1000),
        log: `[${new Date().toISOString()}] 成功 - ${message}`,
      },
      create: {
        name: "rank",
        file: "rank",
        description: "名人堂助攻",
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
    console.error("[Cron] Rank error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}

