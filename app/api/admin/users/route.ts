import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/session"
import { getAllUsers, createUser } from "@/lib/admin"
import { z } from "zod"

const createUserSchema = z.object({
  name: z.string().min(2).max(20),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["USER", "VIP", "ADMIN"]),
})

export async function GET() {
  try {
    await requireAdmin()

    const users = await getAllUsers()

    return NextResponse.json({ users })
  } catch (error) {
    console.error("[v0] Get users error:", error)
    return NextResponse.json({ error: "获取用户列表失败" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin()

    const body = await req.json()
    const validatedData = createUserSchema.parse(body)

    const user = await createUser(validatedData)

    return NextResponse.json({ message: "创建成功", user }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }

    console.error("[v0] Create user error:", error)
    return NextResponse.json({ error: "创建失败" }, { status: 500 })
  }
}
