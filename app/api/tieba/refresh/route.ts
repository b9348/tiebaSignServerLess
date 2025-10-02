import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { refreshTiebaList } from "@/lib/tieba"

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const body = await req.json()
    const { accountId } = body

    if (!accountId) {
      return NextResponse.json({ error: "请选择百度账号" }, { status: 400 })
    }

    const result = await refreshTiebaList(Number.parseInt(user.id), accountId)

    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    console.error("[v0] Refresh tiebas error:", error)
    return NextResponse.json({ error: "刷新失败，请稍后重试" }, { status: 500 })
  }
}
