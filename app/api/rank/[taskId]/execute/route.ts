import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { executeRankTask } from "@/lib/services/rank"

export async function POST(req: Request, { params }: { params: Promise<{ taskId: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { taskId } = await params
    const result = await executeRankTask(Number.parseInt(taskId))

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }

    return NextResponse.json({ message: result.message })
  } catch (error) {
    console.error("[v0] Execute rank task error:", error)
    return NextResponse.json({ error: "执行失败" }, { status: 500 })
  }
}

