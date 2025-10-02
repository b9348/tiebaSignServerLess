import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/session"
import { executeCronJob } from "@/lib/cron"

export async function POST(req: Request, { params }: { params: Promise<{ name: string }> }) {
  try {
    await requireAdmin()

    const { name } = await params
    const result = await executeCronJob(name)

    return NextResponse.json({
      message: "执行完成",
      result,
    })
  } catch (error) {
    if (error instanceof Error && error.message === "未登录") {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    console.error("[v0] Execute cron job error:", error)
    return NextResponse.json({ error: "执行失败" }, { status: 500 })
  }
}
