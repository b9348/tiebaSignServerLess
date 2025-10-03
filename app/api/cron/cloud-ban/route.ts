/**
 * Vercel Cron Job: 云封禁
 * 每6小时执行一次
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { executeBanCron } from "@/lib/services/ban"

export const dynamic = "force-dynamic"
export const maxDuration = 300 // 5分钟超时

export async function GET(request: NextRequest) {
  try {
    // 验证请求来自Vercel Cron
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("[Cron] Starting cloud ban task...")

    const startTime = Date.now()
    const message = await executeBanCron()
    const duration = Date.now() - startTime

    console.log(`[Cron] Cloud ban completed: ${message}`)

    // 更新定时任务记录
    await prisma.cronJob.upsert({
      where: { name: "cloud-ban" },
      update: {
        lastRun: Math.floor(Date.now() / 1000),
        log: `[${new Date().toISOString()}] 成功 - ${message}`,
      },
      create: {
        name: "cloud-ban",
        file: "cloud-ban",
        description: "云封禁",
        frequency: 21600, // 6小时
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
    console.error("[Cron] Cloud ban error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}

