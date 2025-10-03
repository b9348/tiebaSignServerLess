import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { pollQRCodeStatus, getBaiduUserInfo } from "@/lib/services/baidu-api"
import { prisma } from "@/lib/db"

/**
 * POST /api/baidu-accounts/qrcode/poll
 * 轮询检查二维码扫描状态
 */
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const body = await req.json()
    const { sign } = body

    if (!sign) {
      return NextResponse.json({ error: "缺少 sign 参数" }, { status: 400 })
    }

    // 轮询检查扫码状态
    const result = await pollQRCodeStatus(sign)

    // error: -1 表示继续等待，0 表示成功，其他表示失败
    if (result.error === -1) {
      return NextResponse.json({ status: "waiting", message: "等待扫码..." })
    }

    if (result.error !== 0 || !result.bduss) {
      console.error("[QRCode] Poll failed:", result)
      return NextResponse.json({ status: "error", message: result.msg || "扫码失败" }, { status: 400 })
    }

    console.log("[QRCode] Got BDUSS, length:", result.bduss.length)
    console.log("[QRCode] BDUSS preview:", result.bduss.substring(0, 50) + "...")
    console.log("[QRCode] STOKEN:", result.stoken ? `yes (${result.stoken.substring(0, 20)}...)` : "no")

    // 获取用户信息
    const userInfo = await getBaiduUserInfo(result.bduss)
    if (!userInfo) {
      console.error("[QRCode] Failed to get user info with BDUSS")
      return NextResponse.json({ status: "error", message: "获取用户信息失败，BDUSS 可能无效" }, { status: 400 })
    }

    console.log("[QRCode] Got user info:", userInfo.nameShow, "portrait:", userInfo.portrait)

    // 检查是否已存在相同的账号
    const existing = await prisma.baiduAccount.findFirst({
      where: {
        userId: Number.parseInt(user.id),
        portrait: userInfo.portrait,
      },
    })

    if (existing) {
      // 更新现有账号的 BDUSS 和 STOKEN
      await prisma.baiduAccount.update({
        where: { id: existing.id },
        data: {
          bduss: result.bduss,
          stoken: result.stoken || null,
          name: userInfo.nameShow,
        },
      })

      return NextResponse.json({
        status: "success",
        message: `账号 ${userInfo.nameShow} 已存在，已更新 BDUSS`,
        account: {
          id: existing.id,
          name: userInfo.nameShow,
          portrait: userInfo.portrait,
        },
      })
    }

    // 创建新账号
    const account = await prisma.baiduAccount.create({
      data: {
        userId: Number.parseInt(user.id),
        name: userInfo.nameShow,
        bduss: result.bduss,
        stoken: result.stoken || null,
        portrait: userInfo.portrait,
      },
    })

    console.log("[QRCode] Created new account:", account.id, account.name)

    return NextResponse.json({
      status: "success",
      message: `成功绑定账号：${userInfo.nameShow}`,
      account: {
        id: account.id,
        name: account.name,
        portrait: account.portrait,
      },
    })
  } catch (error) {
    console.error("[QRCode] Poll error:", error)
    return NextResponse.json({ status: "error", message: "轮询失败" }, { status: 500 })
  }
}

