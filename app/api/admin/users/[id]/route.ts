import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/session"
import { updateUser, deleteUser } from "@/lib/admin"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()

    const { id } = await params
    const body = await req.json()

    const user = await updateUser(Number.parseInt(id), body)

    return NextResponse.json({ message: "更新成功", user })
  } catch (error) {
    console.error("[v0] Update user error:", error)
    return NextResponse.json({ error: "更新失败" }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()

    const { id } = await params
    await deleteUser(Number.parseInt(id))

    return NextResponse.json({ message: "删除成功" })
  } catch (error) {
    console.error("[v0] Delete user error:", error)
    return NextResponse.json({ error: "删除失败" }, { status: 500 })
  }
}
