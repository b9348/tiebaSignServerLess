import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import {
  getUserGrowthTasks,
  getGrowthStats,
  addGrowthTask,
  deleteGrowthTask,
  getGrowthOptions,
  setGrowthOptions,
} from "@/lib/services/growth"
import { z } from "zod"

const addGrowthTaskSchema = z.object({
  accountId: z.number(),
})

const setOptionsSchema = z.object({
  signOnly: z.boolean().optional(),
  breakIconTasks: z.boolean().optional(),
  extTasks: z.record(z.string()).optional(),
})

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const action = searchParams.get("action")

    const userId = Number.parseInt(user.id)

    if (action === "options") {
      const options = await getGrowthOptions(userId)
      return NextResponse.json({ options })
    }

    const tasks = await getUserGrowthTasks(userId)
    const stats = await getGrowthStats(userId)

    return NextResponse.json({ tasks, stats })
  } catch (error) {
    console.error("[Growth] Get growth tasks error:", error)
    return NextResponse.json({ error: "获取成长任务失败" }, { status: 500 })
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

    const userId = Number.parseInt(user.id)

    if (action === "setOptions") {
      const options = setOptionsSchema.parse(body)
      const result = await setGrowthOptions(userId, options)

      if (!result.success) {
        return NextResponse.json({ error: result.message }, { status: 400 })
      }

      return NextResponse.json({ message: result.message })
    }

    // 默认是添加任务
    const { accountId } = addGrowthTaskSchema.parse(body)
    const result = await addGrowthTask(userId, accountId)

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }

    return NextResponse.json({ message: result.message })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 })
    }

    console.error("[Growth] Add growth task error:", error)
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

    const result = await deleteGrowthTask(Number.parseInt(user.id), Number.parseInt(taskId))

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }

    return NextResponse.json({ message: result.message })
  } catch (error) {
    console.error("[Growth] Delete growth task error:", error)
    return NextResponse.json({ error: "删除失败" }, { status: 500 })
  }
}

