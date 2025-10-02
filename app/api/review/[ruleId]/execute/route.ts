import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { executeReview } from "@/lib/services/review"

export async function POST(req: Request, { params }: { params: Promise<{ ruleId: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { ruleId } = await params
    const result = await executeReview(Number.parseInt(ruleId))

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }

    return NextResponse.json({
      message: result.message,
      processedCount: result.processedCount,
      actionCount: result.actionCount,
    })
  } catch (error) {
    console.error("[v0] Execute review error:", error)
    return NextResponse.json({ error: "执行失败" }, { status: 500 })
  }
}

