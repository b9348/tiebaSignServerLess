import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { retryFailedTiebas } from "@/lib/tieba"

export async function POST() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    await retryFailedTiebas(Number.parseInt(user.id))

    return NextResponse.json({ message: "已将失败的贴吧加入重试队列" })
  } catch (error) {
    console.error("[v0] Retry failed tiebas error:", error)
    return NextResponse.json({ error: "操作失败，请稍后重试" }, { status: 500 })
  }
}
