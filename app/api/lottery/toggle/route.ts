import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { toggleLotteryEnabled } from "@/lib/services/lottery"
import { z } from "zod"

const toggleSchema = z.object({
  enabled: z.boolean(),
})

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const body = await req.json()
    const { enabled } = toggleSchema.parse(body)

    const result = await toggleLotteryEnabled(Number.parseInt(user.id), enabled)

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }

    return NextResponse.json({ message: result.message })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 })
    }
    console.error("[v0] Toggle lottery error:", error)
    return NextResponse.json({ error: "设置失败" }, { status: 500 })
  }
}

