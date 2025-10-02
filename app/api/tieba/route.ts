import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { getUserTiebas, getTiebaStats, addTiebaManually, checkTiebaQuota } from "@/lib/tieba"
import { addTiebaSchema } from "@/lib/tieba"
import { z } from "zod"

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const accountId = searchParams.get("accountId")

    const tiebas = await getUserTiebas(Number.parseInt(user.id), accountId ? Number.parseInt(accountId) : undefined)
    const stats = await getTiebaStats(Number.parseInt(user.id))
    const quota = await checkTiebaQuota(Number.parseInt(user.id))

    return NextResponse.json({ tiebas, stats, quota })
  } catch (error) {
    console.error("[v0] Get tiebas error:", error)
    return NextResponse.json({ error: "获取贴吧列表失败" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const body = await req.json()
    const validatedData = addTiebaSchema.parse(body)

    const tieba = await addTiebaManually({
      userId: Number.parseInt(user.id),
      accountId: validatedData.accountId,
      name: validatedData.name,
    })

    return NextResponse.json({ message: "添加成功", tieba }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    console.error("[v0] Add tieba error:", error)
    return NextResponse.json({ error: "添加失败，请稍后重试" }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const accountId = searchParams.get("accountId")

    const { clearTiebaList } = await import("@/lib/services/tieba")
    await clearTiebaList(Number.parseInt(user.id), accountId ? Number.parseInt(accountId) : undefined)

    return NextResponse.json({ message: "清空成功" })
  } catch (error) {
    console.error("[v0] Clear tiebas error:", error)
    return NextResponse.json({ error: "清空失败，请稍后重试" }, { status: 500 })
  }
}
