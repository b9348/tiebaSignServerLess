import { prisma } from "@/lib/db"
import { getSystemOption } from "./system-options"
import { DEFAULT_QUOTAS } from "@/lib/constants"

export async function getUserBaiduAccounts(userId: number) {
  return prisma.baiduAccount.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  })
}

export async function checkAccountQuota(userId: number): Promise<{
  canAdd: boolean
  current: number
  max: number
  isVip: boolean
}> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  })

  if (!user) {
    throw new Error("用户不存在")
  }

  const isVip = user.role === "VIP" || user.role === "ADMIN"

  if (isVip) {
    const current = await prisma.baiduAccount.count({
      where: { userId },
    })
    return { canAdd: true, current, max: -1, isVip: true }
  }

  const maxAccountsStr = await getSystemOption("max_baidu_accounts")
  const maxAccounts = maxAccountsStr ? Number.parseInt(maxAccountsStr) : DEFAULT_QUOTAS.USER.MAX_BAIDU_ACCOUNTS

  const current = await prisma.baiduAccount.count({
    where: { userId },
  })

  return {
    canAdd: current < maxAccounts,
    current,
    max: maxAccounts,
    isVip: false,
  }
}

export async function createBaiduAccount(data: {
  userId: number
  bduss: string
  stoken?: string
  name?: string
  portrait?: string
}) {
  // Check quota
  const quota = await checkAccountQuota(data.userId)
  if (!quota.canAdd) {
    throw new Error(`已达到百度账号数量上限 (${quota.max}个)`)
  }

  // Get user info from Baidu API if not provided
  let userName = data.name || ""
  let userPortrait = data.portrait || ""

  if (!userName || !userPortrait) {
    const { getBaiduUserInfo } = await import("./services/baidu-api")
    const userInfo = await getBaiduUserInfo(data.bduss)

    if (!userInfo) {
      throw new Error("无法获取百度账号信息，请检查BDUSS是否正确")
    }

    userName = userInfo.nameShow || userInfo.name
    userPortrait = userInfo.portrait
  }

  // Check for duplicate portrait
  if (userPortrait) {
    const existing = await prisma.baiduAccount.findFirst({
      where: {
        userId: data.userId,
        portrait: userPortrait,
      },
    })

    if (existing) {
      throw new Error("该百度账号已绑定")
    }
  }

  return prisma.baiduAccount.create({
    data: {
      userId: data.userId,
      bduss: data.bduss,
      stoken: data.stoken || null,
      name: userName,
      portrait: userPortrait,
    },
  })
}

export async function deleteBaiduAccount(id: number, userId: number) {
  const account = await prisma.baiduAccount.findFirst({
    where: { id, userId },
  })

  if (!account) {
    throw new Error("账号不存在或无权限删除")
  }

  // Delete associated tiebas first (cascade should handle this, but being explicit)
  await prisma.tieba.deleteMany({
    where: { accountId: id },
  })

  return prisma.baiduAccount.delete({
    where: { id },
  })
}

export async function validateBaiduAccount(bduss: string): Promise<{
  valid: boolean
  name?: string
  portrait?: string
}> {
  try {
    const { getBaiduUserInfo } = await import("./services/baidu-api")
    const userInfo = await getBaiduUserInfo(bduss)

    if (!userInfo) {
      return { valid: false }
    }

    return {
      valid: true,
      name: userInfo.nameShow || userInfo.name,
      portrait: userInfo.portrait,
    }
  } catch (error) {
    console.error("[validateBaiduAccount] Error:", error)
    return { valid: false }
  }
}
