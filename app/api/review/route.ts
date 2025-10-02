import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import {
  getUserReviewRules,
  getReviewStats,
  getReviewLogs,
  addReviewRule,
  deleteReviewRule,
  toggleReviewRule,
} from "@/lib/services/review"
import { z } from "zod"

const addReviewRuleSchema = z.object({
  accountId: z.number(),
  tiebaName: z.string().min(1),
  tiebaFid: z.number(),
  keyword: z.string().min(1),
  action: z.enum(["delete", "hide", "ban"]),
})

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const type = searchParams.get("type")

    const userId = Number.parseInt(user.id)

    if (type === "logs") {
      const logs = await getReviewLogs(userId)
      return NextResponse.json({ logs })
    }

    const rules = await getUserReviewRules(userId)
    const stats = await getReviewStats(userId)

    return NextResponse.json({ rules, stats })
  } catch (error) {
    console.error("[v0] Get review data error:", error)
    return NextResponse.json({ error: "获取审查数据失败" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const body = await req.json()
    const { accountId, tiebaName, tiebaFid, keyword, action } = addReviewRuleSchema.parse(body)

    const result = await addReviewRule(Number.parseInt(user.id), accountId, tiebaName, tiebaFid, keyword, action)

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }

    return NextResponse.json({
      message: result.message,
      ruleId: result.ruleId,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 })
    }

    console.error("[v0] Add review rule error:", error)
    return NextResponse.json({ error: "添加规则失败" }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const ruleId = searchParams.get("ruleId")

    if (!ruleId) {
      return NextResponse.json({ error: "缺少规则ID" }, { status: 400 })
    }

    await deleteReviewRule(Number.parseInt(user.id), Number.parseInt(ruleId))

    return NextResponse.json({ message: "删除成功" })
  } catch (error) {
    console.error("[v0] Delete review rule error:", error)
    return NextResponse.json({ error: "删除失败" }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const body = await req.json()
    const { ruleId, enabled } = body

    if (!ruleId || enabled === undefined) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 })
    }

    await toggleReviewRule(Number.parseInt(user.id), ruleId, enabled)

    return NextResponse.json({ message: "更新成功" })
  } catch (error) {
    console.error("[v0] Toggle review rule error:", error)
    return NextResponse.json({ error: "更新失败" }, { status: 500 })
  }
}

