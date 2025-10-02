import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { lotteryForAccount } from "@/lib/services/lottery"

export async function POST(req: Request, { params }: { params: Promise<{ accountId: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { accountId } = await params
    const result = await lotteryForAccount(Number.parseInt(accountId))

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }

    return NextResponse.json({
      message: result.message,
      prize: result.prize,
    })
  } catch (error) {
    console.error("[v0] Lottery for account error:", error)
    return NextResponse.json({ error: "抽奖失败" }, { status: 500 })
  }
}

