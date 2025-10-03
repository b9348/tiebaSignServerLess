/**
 * Vercel Cron Job: 重试失败的签到
 * 每2小时执行一次
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { signInClient, signInMobileWeb, signInWeb } from "@/lib/services/baidu-api"

export const dynamic = "force-dynamic"
export const maxDuration = 300 // 5分钟超时

export async function GET(request: NextRequest) {
  try {
    // 验证请求来自Vercel Cron
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    console.log("[Cron] Starting retry failed sign-in task...")

    const startTime = Date.now()
    const today = Number.parseInt(new Date().toISOString().slice(0, 10).replace(/-/g, ""))

    // 获取今天失败的贴吧（status != 0 且 latestDay = today）
    const failedTiebas = await prisma.tieba.findMany({
      where: {
        latestDay: today,
        status: { not: 0 },
        ignored: false,
      },
      include: {
        account: true,
      },
      take: 100, // 每次最多重试100个
    })

    let totalSuccess = 0
    let totalFailed = 0

    for (const tieba of failedTiebas) {
      try {
        // 尝试三种签到方式
        let result = await signInClient(tieba.account.bduss, tieba.name, tieba.fid)

        if (!result.success) {
          result = await signInMobileWeb(tieba.account.bduss, tieba.name, tieba.fid)
        }

        if (!result.success) {
          result = await signInWeb(tieba.account.bduss, tieba.name, tieba.fid)
        }

        if (result.success) {
          await prisma.tieba.update({
            where: { id: tieba.id },
            data: {
              status: 0,
              lastError: null,
            },
          })
          totalSuccess++
          console.log(`[Cron] Retry success: ${tieba.name}`)
        } else {
          totalFailed++
          console.log(`[Cron] Retry failed: ${tieba.name} - ${result.errorMsg}`)
        }

        // 间隔1秒
        await new Promise((resolve) => setTimeout(resolve, 1000))
      } catch (error) {
        console.error(`[Cron] Error retrying tieba ${tieba.name}:`, error)
        totalFailed++
      }
    }

    const duration = Date.now() - startTime
    const message = `重试 ${failedTiebas.length} 个失败的贴吧，成功 ${totalSuccess} 个，失败 ${totalFailed} 个 (耗时: ${duration}ms)`

    console.log(`[Cron] Retry failed completed: ${message}`)

    // 更新定时任务记录
    await prisma.cronJob.upsert({
      where: { name: "retry-failed" },
      update: {
        lastRun: Math.floor(Date.now() / 1000),
        log: `[${new Date().toISOString()}] 成功 - ${message}`,
      },
      create: {
        name: "retry-failed",
        file: "retry-failed",
        description: "重试失败的签到",
        frequency: 7200, // 2小时
        lastRun: Math.floor(Date.now() / 1000),
        log: `[${new Date().toISOString()}] 成功 - ${message}`,
      },
    })

    return NextResponse.json({
      success: true,
      message,
      stats: {
        total: failedTiebas.length,
        totalSuccess,
        totalFailed,
        duration,
      },
    })
  } catch (error) {
    console.error("[Cron] Retry failed error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}

