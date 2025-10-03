/**
 * Vercel Cron Job: 云审查
 * 每4小时执行一次
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { executeReviewCron } from "@/lib/services/review"

export const dynamic = "force-dynamic"
export const maxDuration = 300 // 5分钟超时

export async function GET(request: NextRequest) {
  try {
    // 验证请求来自Vercel Cron
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("[Cron] Starting cloud review task...")

    const startTime = Date.now()
    const message = await executeReviewCron()
    const duration = Date.now() - startTime

    console.log(`[Cron] Cloud review completed: ${message}`)

    // 更新定时任务记录
    await prisma.cronJob.upsert({
      where: { name: "cloud-review" },
      update: {
        lastRun: Math.floor(Date.now() / 1000),
        log: `[${new Date().toISOString()}] 成功 - ${message}`,
      },
      create: {
        name: "cloud-review",
        file: "cloud-review",
        description: "云审查",
        frequency: 14400, // 4小时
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
    console.error("[Cron] Cloud review error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}

