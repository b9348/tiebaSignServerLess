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

  // Check for duplicate portrait (if provided)
  if (data.portrait) {
    const existing = await prisma.baiduAccount.findFirst({
      where: {
        userId: data.userId,
        portrait: data.portrait,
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
      name: data.name || "",
      portrait: data.portrait || "",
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
  // This would call Baidu API to validate the account
  // For now, return a mock response
  // TODO: Implement actual Baidu API validation

  try {
    // Mock validation - in production, call Baidu API
    return {
      valid: true,
      name: "百度用户",
      portrait: "mock_portrait",
    }
  } catch (error) {
    return { valid: false }
  }
}
