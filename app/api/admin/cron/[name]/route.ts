import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/session"
import { updateCronJob } from "@/lib/cron"

export async function PATCH(req: Request, { params }: { params: Promise<{ name: string }> }) {
  try {
    await requireAdmin()

    const { name } = await params
    const body = await req.json()

    const job = await updateCronJob(name, body)

    return NextResponse.json({ message: "更新成功", job })
  } catch (error) {
    if (error instanceof Error && error.message === "未登录") {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    console.error("[v0] Update cron job error:", error)
    return NextResponse.json({ error: "更新失败" }, { status: 500 })
  }
}
