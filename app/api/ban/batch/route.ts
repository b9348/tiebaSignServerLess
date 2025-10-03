import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { batchAddBanTasks } from "@/lib/services/ban"
import { z } from "zod"

const batchAddBanTasksSchema = z.object({
  accountId: z.number(),
  tiebaName: z.string().min(1),
  tiebaFid: z.number(),
  targetUids: z.array(z.string().min(1)),
  reason: z.string().min(1),
  day: z.number().min(1).max(10),
})

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const body = await req.json()
    const { accountId, tiebaName, tiebaFid, targetUids, reason, day } = batchAddBanTasksSchema.parse(body)

    const result = await batchAddBanTasks(
      Number.parseInt(user.id),
      accountId,
      tiebaName,
      tiebaFid,
      targetUids,
      reason,
      day
    )

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }

    return NextResponse.json({
      message: result.message,
      count: result.addedCount,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 })
    }
    console.error("[v0] Batch add ban tasks error:", error)
    return NextResponse.json({ error: "添加失败" }, { status: 500 })
  }
}

