import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { deleteBanTask } from "@/lib/services/ban"

export async function DELETE(req: Request, { params }: { params: Promise<{ taskId: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { taskId } = await params
    const result = await deleteBanTask(Number.parseInt(user.id), Number.parseInt(taskId))

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }

    return NextResponse.json({ message: result.message })
  } catch (error) {
    console.error("[v0] Delete ban task error:", error)
    return NextResponse.json({ error: "删除失败" }, { status: 500 })
  }
}

