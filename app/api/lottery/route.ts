import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import {
  getUserLotteryLogs,
  getUserLotteryStats,
  isLotteryEnabled,
  toggleLotteryEnabled,
} from "@/lib/services/lottery"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const userId = Number.parseInt(user.id)
    const logs = await getUserLotteryLogs(userId)
    const stats = await getUserLotteryStats(userId)
    const enabled = await isLotteryEnabled(userId)

    return NextResponse.json({ logs, stats, enabled })
  } catch (error) {
    console.error("[v0] Get lottery data error:", error)
    return NextResponse.json({ error: "获取抽奖数据失败" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const body = await req.json()
    const { action, enabled } = body

    if (action === "toggle") {
      await toggleLotteryEnabled(Number.parseInt(user.id), enabled)
      return NextResponse.json({ message: "设置已更新" })
    }

    return NextResponse.json({ error: "无效的操作" }, { status: 400 })
  } catch (error) {
    console.error("[v0] Lottery action error:", error)
    return NextResponse.json({ error: "操作失败" }, { status: 500 })
  }
}

