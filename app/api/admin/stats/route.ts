import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/session"
import { getAdminStats } from "@/lib/admin"

export async function GET() {
  try {
    await requireAdmin()

    const stats = await getAdminStats()

    return NextResponse.json({ stats })
  } catch (error) {
    console.error("[v0] Get admin stats error:", error)
    return NextResponse.json({ error: "获取统计数据失败" }, { status: 500 })
  }
}
