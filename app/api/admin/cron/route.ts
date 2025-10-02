import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/session"
import { getAllCronJobs } from "@/lib/cron"

export async function GET() {
  try {
    await requireAdmin()

    const jobs = await getAllCronJobs()

    return NextResponse.json({ jobs })
  } catch (error) {
    if (error instanceof Error && error.message === "未登录") {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    console.error("[v0] Get cron jobs error:", error)
    return NextResponse.json({ error: "获取任务列表失败" }, { status: 500 })
  }
}
