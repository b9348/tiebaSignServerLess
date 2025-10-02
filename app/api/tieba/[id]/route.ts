import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { toggleTiebaIgnore } from "@/lib/tieba"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { id } = await params
    await toggleTiebaIgnore(Number.parseInt(id), Number.parseInt(user.id))

    return NextResponse.json({ message: "操作成功" })
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    console.error("[v0] Toggle tieba ignore error:", error)
    return NextResponse.json({ error: "操作失败，请稍后重试" }, { status: 500 })
  }
}
