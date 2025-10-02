import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { getUserBaiduAccounts, createBaiduAccount, checkAccountQuota } from "@/lib/baidu-accounts"
import { manualBindSchema } from "@/lib/baidu-account"
import { z } from "zod"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const accounts = await getUserBaiduAccounts(Number.parseInt(user.id))
    const quota = await checkAccountQuota(Number.parseInt(user.id))

    return NextResponse.json({ accounts, quota })
  } catch (error) {
    console.error("[v0] Get Baidu accounts error:", error)
    return NextResponse.json({ error: "获取账号列表失败" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const body = await req.json()
    const validatedData = manualBindSchema.parse(body)

    const account = await createBaiduAccount({
      userId: Number.parseInt(user.id),
      bduss: validatedData.bduss,
      stoken: validatedData.stoken,
    })

    return NextResponse.json({ message: "绑定成功", account }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    console.error("[v0] Create Baidu account error:", error)
    return NextResponse.json({ error: "绑定失败，请稍后重试" }, { status: 500 })
  }
}
