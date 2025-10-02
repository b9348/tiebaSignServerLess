import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { resetBanTask } from "@/lib/services/ban"

export async function POST(req: Request, { params }: { params: Promise<{ taskId: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { taskId } = await params
    await resetBanTask(Number.parseInt(user.id), Number.parseInt(taskId))

    return NextResponse.json({ message: "任务已重置" })
  } catch (error) {
    console.error("[v0] Reset ban task error:", error)
    return NextResponse.json({ error: "重置失败" }, { status: 500 })
  }
}

