/**
 * Vercel Cron Job: 用户成长任务
 * 每天执行
 */

import { NextRequest, NextResponse } from "next/server"
import { executeGrowthCron } from "@/lib/services/growth"

export const dynamic = "force-dynamic"
export const maxDuration = 300 // 5分钟超时

export async function GET(request: NextRequest) {
  try {
    // 验证请求来自Vercel Cron
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("[Cron] Starting growth tasks...")

    const startTime = Date.now()
    const message = await executeGrowthCron()
    const duration = Date.now() - startTime

    console.log(`[Cron] Growth tasks completed in ${duration}ms: ${message}`)

    return NextResponse.json({
      success: true,
      message,
      duration,
    })
  } catch (error) {
    console.error("[Cron] Growth tasks error:", error)
    return NextResponse.json(
      {
        error: "Growth tasks execution failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}

