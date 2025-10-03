import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { deleteReviewRule } from "@/lib/services/review"

export async function DELETE(req: Request, { params }: { params: Promise<{ ruleId: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { ruleId } = await params
    const result = await deleteReviewRule(Number.parseInt(user.id), Number.parseInt(ruleId))

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }

    return NextResponse.json({ message: result.message })
  } catch (error) {
    console.error("[v0] Delete review rule error:", error)
    return NextResponse.json({ error: "删除失败" }, { status: 500 })
  }
}

