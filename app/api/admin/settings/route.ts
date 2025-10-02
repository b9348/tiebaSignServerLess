import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/session"
import { getSystemSettings, updateSystemSettings } from "@/lib/admin"

export async function GET() {
  try {
    await requireAdmin()

    const settings = await getSystemSettings()

    return NextResponse.json({ settings })
  } catch (error) {
    console.error("[v0] Get settings error:", error)
    return NextResponse.json({ error: "获取设置失败" }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    await requireAdmin()

    const body = await req.json()
    await updateSystemSettings(body)

    return NextResponse.json({ message: "保存成功" })
  } catch (error) {
    console.error("[v0] Update settings error:", error)
    return NextResponse.json({ error: "保存失败" }, { status: 500 })
  }
}
