import { prisma } from "@/lib/db"
import { SIGNIN_STATUS, SIGNIN_MODES } from "@/lib/constants"
import { getSystemOption } from "./system-options"

interface SignInResult {
  success: boolean
  error?: string
}

export async function signInTieba(
  tiebaId: number,
  bduss: string,
  mode: string = SIGNIN_MODES.CLIENT,
): Promise<SignInResult> {
  // This would call Baidu API to perform the actual sign-in
  // For now, return mock results
  // TODO: Implement actual Baidu API sign-in

  try {
    // Mock sign-in logic - in production, call Baidu API
    // Simulate 90% success rate
    const success = Math.random() > 0.1

    if (success) {
      return { success: true }
    } else {
      return {
        success: false,
        error: "签到失败：网络错误",
      }
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "未知错误",
    }
  }
}

export async function performSignIn(userId: number, tiebaId?: number) {
  const today = new Date().getDate()

  // Get tiebas to sign in
  const where: any = {
    userId,
    ignored: false,
  }

  if (tiebaId) {
    where.id = tiebaId
  } else {
    // Only sign in tiebas that haven't been signed today
    where.OR = [{ latestDay: { not: today } }, { status: SIGNIN_STATUS.FAILED }]
  }

  const tiebas = await prisma.tieba.findMany({
    where,
    include: {
      account: {
        select: {
          bduss: true,
          stoken: true,
        },
      },
    },
  })

  const results = {
    total: tiebas.length,
    success: 0,
    failed: 0,
    errors: [] as string[],
  }

  // Get sign-in settings
  const intervalMs = Number.parseInt((await getSystemOption("signin_interval_ms")) || "1000")

  for (const tieba of tiebas) {
    // Try different sign-in modes in order
    const modes = [SIGNIN_MODES.CLIENT, SIGNIN_MODES.MOBILE_WEB, SIGNIN_MODES.WEB]

    let signInSuccess = false
    let lastError = ""

    for (const mode of modes) {
      const result = await signInTieba(tieba.id, tieba.account.bduss, mode)

      if (result.success) {
        signInSuccess = true
        break
      } else {
        lastError = result.error || "签到失败"
      }

      // Wait before trying next mode
      await new Promise((resolve) => setTimeout(resolve, 500))
    }

    // Update tieba status
    if (signInSuccess) {
      await prisma.tieba.update({
        where: { id: tieba.id },
        data: {
          status: SIGNIN_STATUS.SUCCESS,
          latestDay: today,
          lastError: null,
        },
      })
      results.success++
    } else {
      await prisma.tieba.update({
        where: { id: tieba.id },
        data: {
          status: SIGNIN_STATUS.FAILED,
          lastError,
        },
      })
      results.failed++
      results.errors.push(`${tieba.name}: ${lastError}`)
    }

    // Wait before next sign-in
    await new Promise((resolve) => setTimeout(resolve, intervalMs))
  }

  return results
}

export async function getSignInStats(userId: number) {
  const today = new Date().getDate()

  const total = await prisma.tieba.count({
    where: { userId, ignored: false },
  })

  const todaySigned = await prisma.tieba.count({
    where: {
      userId,
      ignored: false,
      latestDay: today,
      status: SIGNIN_STATUS.SUCCESS,
    },
  })

  const failed = await prisma.tieba.count({
    where: {
      userId,
      ignored: false,
      status: SIGNIN_STATUS.FAILED,
    },
  })

  const pending = total - todaySigned

  // Get recent sign-in history (last 7 days)
  const history = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const day = date.getDate()

    const count = await prisma.tieba.count({
      where: {
        userId,
        ignored: false,
        latestDay: day,
        status: SIGNIN_STATUS.SUCCESS,
      },
    })

    history.push({
      date: date.toISOString().split("T")[0],
      count,
    })
  }

  return {
    total,
    todaySigned,
    failed,
    pending,
    history,
  }
}

export async function getRecentSignInLogs(userId: number, limit = 10) {
  const tiebas = await prisma.tieba.findMany({
    where: {
      userId,
    },
    orderBy: {
      updatedAt: "desc",
    },
    take: limit,
    include: {
      account: {
        select: {
          name: true,
        },
      },
    },
  })

  return tiebas.map((tieba) => ({
    id: tieba.id,
    name: tieba.name,
    accountName: tieba.account.name,
    status: tieba.status,
    lastError: tieba.lastError,
    updatedAt: tieba.updatedAt,
  }))
}
