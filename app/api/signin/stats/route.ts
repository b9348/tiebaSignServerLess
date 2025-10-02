import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { getSignInStats, getRecentSignInLogs } from "@/lib/signin"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const stats = await getSignInStats(Number.parseInt(user.id))
    const logs = await getRecentSignInLogs(Number.parseInt(user.id))

    return NextResponse.json({ stats, logs })
  } catch (error) {
    console.error("[v0] Get sign-in stats error:", error)
    return NextResponse.json({ error: "获取统计数据失败" }, { status: 500 })
  }
}
