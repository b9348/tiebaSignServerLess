import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { getUserRankTasks, getRankStats, addRankTask, deleteRankTask } from "@/lib/services/rank"
import { z } from "zod"

const addRankTaskSchema = z.object({
  accountId: z.number(),
  tiebaName: z.string().min(1),
  tiebaFid: z.string().min(1),
  nid: z.string().min(1),
})

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const userId = Number.parseInt(user.id)
    const tasks = await getUserRankTasks(userId)
    const stats = await getRankStats(userId)

    return NextResponse.json({ tasks, stats })
  } catch (error) {
    console.error("[v0] Get rank tasks error:", error)
    return NextResponse.json({ error: "获取名人堂任务失败" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const body = await req.json()
    const { accountId, tiebaName, tiebaFid, nid } = addRankTaskSchema.parse(body)

    const result = await addRankTask(Number.parseInt(user.id), accountId, tiebaName, tiebaFid, nid)

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }

    return NextResponse.json({
      message: result.message,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 })
    }

    console.error("[v0] Add rank task error:", error)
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

    await deleteRankTask(Number.parseInt(user.id), Number.parseInt(taskId))

    return NextResponse.json({ message: "删除成功" })
  } catch (error) {
    console.error("[v0] Delete rank task error:", error)
    return NextResponse.json({ error: "删除失败" }, { status: 500 })
  }
}

