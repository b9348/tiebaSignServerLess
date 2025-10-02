import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { hashPassword } from "@/lib/password"
import { registerSchema } from "@/lib/auth"
import { getSystemOption } from "@/lib/system-options"
import { z } from "zod" // Declare the z variable

export async function POST(req: Request) {
  try {
    const body = await req.json()

    // Validate input
    const validatedData = registerSchema.parse(body)

    // Check if registration is enabled
    const registrationEnabled = await getSystemOption("registration_enabled")
    if (registrationEnabled === "false") {
      return NextResponse.json({ error: "注册功能已关闭" }, { status: 403 })
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: validatedData.email }, { name: validatedData.name }],
      },
    })

    if (existingUser) {
      return NextResponse.json({ error: "用户名或邮箱已被使用" }, { status: 400 })
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password)

    // Create user
    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
        role: "USER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    })

    return NextResponse.json({ message: "注册成功", user }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }

    console.error("[v0] Registration error:", error)
    return NextResponse.json({ error: "注册失败，请稍后重试" }, { status: 500 })
  }
}
