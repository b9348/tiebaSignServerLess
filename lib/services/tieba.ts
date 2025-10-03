/**
 * 贴吧服务
 * 提供贴吧管理相关功能
 */

import { prisma } from "@/lib/db"
import { getUserTiebaList, getTiebaFid } from "./baidu-api"
import { getSystemOption } from "@/lib/system-options"
import { DEFAULT_QUOTAS } from "@/lib/constants"

/**
 * 获取用户的贴吧列表
 */
export async function getUserTiebas(userId: number, accountId?: number) {
  const where: any = { userId }
  if (accountId) {
    where.accountId = accountId
  }

  return prisma.tieba.findMany({
    where,
    include: {
      account: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: [{ accountId: "asc" }, { id: "asc" }],
  })
}

/**
 * 获取贴吧统计信息
 */
export async function getTiebaStats(userId: number) {
  const today = Number.parseInt(new Date().toISOString().slice(0, 10).replace(/-/g, ""))

  const total = await prisma.tieba.count({
    where: { userId, ignored: false },
  })

  const signed = await prisma.tieba.count({
    where: {
      userId,
      ignored: false,
      latestDay: today,
      status: 0,
    },
  })

  const failed = await prisma.tieba.count({
    where: {
      userId,
      ignored: false,
      latestDay: today,
      status: { not: 0 },
    },
  })

  const pending = total - signed - failed

  return { total, signed, pending, failed }
}

/**
 * 检查贴吧配额
 */
export async function checkTiebaQuota(userId: number): Promise<{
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
    const current = await prisma.tieba.count({
      where: { userId },
    })
    return { canAdd: true, current, max: -1, isVip: true }
  }

  const maxTiebasStr = await getSystemOption("max_tiebas")
  const maxTiebas = maxTiebasStr ? Number.parseInt(maxTiebasStr) : DEFAULT_QUOTAS.USER.MAX_TIEBA_COUNT

  const current = await prisma.tieba.count({
    where: { userId },
  })

  return {
    canAdd: current < maxTiebas,
    current,
    max: maxTiebas,
    isVip: false,
  }
}

/**
 * 刷新贴吧列表
 */
export async function refreshTiebaList(userId: number, accountId?: number) {
  // 如果没有指定 accountId，刷新所有账号
  if (!accountId) {
    const accounts = await prisma.baiduAccount.findMany({
      where: { userId },
    })

    if (accounts.length === 0) {
      throw new Error("没有可用的百度账号")
    }

    let totalAdded = 0
    let totalSkipped = 0

    for (const account of accounts) {
      try {
        const result = await refreshSingleAccount(userId, account.id)
        totalAdded += result.added
        totalSkipped += result.skipped
      } catch (error) {
        console.error(`[refreshTiebaList] Error refreshing account ${account.id}:`, error)
        // 继续刷新其他账号
      }
    }

    return {
      success: true,
      message: `成功添加 ${totalAdded} 个贴吧${totalSkipped > 0 ? `，跳过 ${totalSkipped} 个已存在的贴吧` : ""}`,
      added: totalAdded,
      skipped: totalSkipped,
    }
  }

  // 刷新单个账号
  return refreshSingleAccount(userId, accountId)
}

/**
 * 刷新单个账号的贴吧列表
 */
async function refreshSingleAccount(userId: number, accountId: number) {
  // Get account info
  const account = await prisma.baiduAccount.findFirst({
    where: { id: accountId, userId },
  })

  if (!account) {
    throw new Error("账号不存在或无权限")
  }

  // Check quota
  const quota = await checkTiebaQuota(userId)
  const currentCount = await prisma.tieba.count({
    where: { userId },
  })

  let addedCount = 0
  let skippedCount = 0
  let page = 1
  let hasMore = true

  try {
    console.log(`[refreshSingleAccount] Account ${accountId}: BDUSS length=${account.bduss.length}, STOKEN=${account.stoken ? 'yes' : 'no'}`)
    console.log(`[refreshSingleAccount] BDUSS preview: ${account.bduss.substring(0, 50)}...`)

    while (hasMore) {
      // Get tieba list from Baidu API
      const tiebaList = await getUserTiebaList(account.bduss, account.stoken, page)

      if (tiebaList.length === 0) {
        hasMore = false
        break
      }

      for (const tieba of tiebaList) {
        // Check quota for non-VIP users
        if (!quota.isVip && currentCount + addedCount >= quota.max) {
          hasMore = false
          break
        }

        // Check if tieba already exists
        const existing = await prisma.tieba.findFirst({
          where: {
            accountId,
            name: tieba.name,
          },
        })

        if (existing) {
          skippedCount++
          continue
        }

        // Get FID - tieba.id is forum_id from API
        let fid = 0
        if (tieba.id) {
          fid = Number(tieba.id)
        } else {
          const fetchedFid = await getTiebaFid(tieba.name)
          fid = fetchedFid || 0
        }

        // Add tieba
        await prisma.tieba.create({
          data: {
            userId,
            accountId,
            name: tieba.name,
            fid,
            ignored: false,
            status: 1, // Pending
            latestDay: 0,
            lastError: null,
          },
        })

        addedCount++
      }

      // Check if there are more pages
      if (tiebaList.length < 200) {
        hasMore = false
      } else {
        page++
      }
    }

    // 如果没有添加任何贴吧，给出友好提示
    let message = ""
    if (addedCount === 0 && skippedCount === 0) {
      message = "该账号暂未关注任何贴吧，请先在百度贴吧 APP 或网页版关注一些贴吧后再刷新"
    } else {
      message = `成功添加 ${addedCount} 个贴吧${skippedCount > 0 ? `，跳过 ${skippedCount} 个已存在的贴吧` : ""}`
    }

    return {
      success: true,
      message,
      added: addedCount,
      skipped: skippedCount,
    }
  } catch (error) {
    console.error("[refreshTiebaList] Error:", error)
    // Re-throw the error with original message if it's from getUserTiebaList
    if (error instanceof Error) {
      throw error
    }
    throw new Error("刷新贴吧列表失败，请检查账号是否有效")
  }
}

/**
 * 添加单个贴吧
 */
export async function addTieba(userId: number, accountId: number, tiebaName: string) {
  // Check quota
  const quota = await checkTiebaQuota(userId)
  if (!quota.canAdd) {
    throw new Error(`已达到贴吧数量上限 (${quota.max}个)`)
  }

  // Check if account exists
  const account = await prisma.baiduAccount.findFirst({
    where: { id: accountId, userId },
  })

  if (!account) {
    throw new Error("账号不存在或无权限")
  }

  // Check if tieba already exists
  const existing = await prisma.tieba.findFirst({
    where: {
      accountId,
      name: tiebaName,
    },
  })

  if (existing) {
    throw new Error("该贴吧已存在")
  }

  // Get FID
  const fid = await getTiebaFid(tiebaName)
  if (!fid) {
    throw new Error("贴吧不存在或无法获取贴吧信息")
  }

  // Add tieba
  return prisma.tieba.create({
    data: {
      userId,
      accountId,
      name: tiebaName,
      fid,
      ignored: false,
      status: 1, // Pending
      latestDay: 0,
      lastError: null,
    },
  })
}

/**
 * 切换贴吧忽略状态
 */
export async function toggleTiebaIgnore(userId: number, tiebaId: number) {
  const tieba = await prisma.tieba.findFirst({
    where: { id: tiebaId, userId },
  })

  if (!tieba) {
    throw new Error("贴吧不存在或无权限")
  }

  return prisma.tieba.update({
    where: { id: tiebaId },
    data: { ignored: !tieba.ignored },
  })
}

/**
 * 清空贴吧列表
 */
export async function clearTiebaList(userId: number, accountId?: number) {
  const where: any = { userId }
  if (accountId) {
    where.accountId = accountId
  }

  return prisma.tieba.deleteMany({ where })
}

