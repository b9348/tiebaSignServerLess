import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { performSignIn } from "@/lib/signin"

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const body = await req.json()
    const { tiebaId } = body

    const results = await performSignIn(Number.parseInt(user.id), tiebaId ? Number.parseInt(tiebaId) : undefined)

    return NextResponse.json({
      message: "签到完成",
      results,
    })
  } catch (error) {
    console.error("[v0] Manual sign-in error:", error)
    return NextResponse.json({ error: "签到失败，请稍后重试" }, { status: 500 })
  }
}
