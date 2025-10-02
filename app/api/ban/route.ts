import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { getUserBanTasks, getBanStats, addBanTask, deleteBanTask, batchAddBanTasks } from "@/lib/services/ban"
import { z } from "zod"

const addBanTaskSchema = z.object({
  accountId: z.number(),
  tiebaName: z.string().min(1),
  tiebaFid: z.number(),
  targetUid: z.string().min(1),
  reason: z.string().min(1),
  day: z.number().min(1).max(10),
})

const batchAddBanTasksSchema = z.object({
  accountId: z.number(),
  tiebaName: z.string().min(1),
  tiebaFid: z.number(),
  targetUids: z.array(z.string().min(1)),
  reason: z.string().min(1),
  day: z.number().min(1).max(10),
})

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const status = searchParams.get("status")

    const userId = Number.parseInt(user.id)
    const tasks = await getUserBanTasks(userId, status ? Number.parseInt(status) : undefined)
    const stats = await getBanStats(userId)

    return NextResponse.json({ tasks, stats })
  } catch (error) {
    console.error("[v0] Get ban tasks error:", error)
    return NextResponse.json({ error: "获取封禁任务失败" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const body = await req.json()
    const { action } = body

    if (action === "batch") {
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
        addedCount: result.addedCount,
      })
    } else {
      const { accountId, tiebaName, tiebaFid, targetUid, reason, day } = addBanTaskSchema.parse(body)

      const result = await addBanTask(Number.parseInt(user.id), accountId, tiebaName, tiebaFid, targetUid, reason, day)

      if (!result.success) {
        return NextResponse.json({ error: result.message }, { status: 400 })
      }

      return NextResponse.json({
        message: result.message,
        taskId: result.taskId,
      })
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 })
    }

    console.error("[v0] Add ban task error:", error)
    return NextResponse.json({ error: "添加任务失败" }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const taskId = searchParams.get("taskId")

    if (!taskId) {
      return NextResponse.json({ error: "缺少任务ID" }, { status: 400 })
    }

    await deleteBanTask(Number.parseInt(user.id), Number.parseInt(taskId))

    return NextResponse.json({ message: "删除成功" })
  } catch (error) {
    console.error("[v0] Delete ban task error:", error)
    return NextResponse.json({ error: "删除失败" }, { status: 500 })
  }
}

