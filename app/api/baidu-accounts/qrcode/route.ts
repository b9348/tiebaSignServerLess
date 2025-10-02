import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/session"
import { getLoginQRCode } from "@/lib/services/baidu-api"

/**
 * GET /api/baidu-accounts/qrcode
 * 获取二维码登录信息
 */
export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 })
    }

    const qrcode = await getLoginQRCode()
    if (!qrcode) {
      return NextResponse.json({ error: "获取二维码失败" }, { status: 500 })
    }

    return NextResponse.json(qrcode)
  } catch (error) {
    console.error("[QRCode] Get QR code error:", error)
    return NextResponse.json({ error: "获取二维码失败" }, { status: 500 })
  }
}

