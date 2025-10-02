import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { deleteBaiduAccount } from "@/lib/baidu-accounts"

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { id } = await params
    await deleteBaiduAccount(Number.parseInt(id), Number.parseInt(user.id))

    return NextResponse.json({ message: "删除成功" })
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    console.error("[v0] Delete Baidu account error:", error)
    return NextResponse.json({ error: "删除失败，请稍后重试" }, { status: 500 })
  }
}
