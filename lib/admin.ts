import { prisma } from "@/lib/db"
import { hashPassword } from "@/lib/password"

export async function getAdminStats() {
  const totalUsers = await prisma.user.count()
  const totalAccounts = await prisma.baiduAccount.count()
  const totalTiebas = await prisma.tieba.count()

  const today = new Date().getDate()
  const todaySigned = await prisma.tieba.count({
    where: {
      latestDay: today,
      status: 1,
    },
  })

  const todayFailed = await prisma.tieba.count({
    where: {
      status: 2,
    },
  })

  const vipUsers = await prisma.user.count({
    where: { role: "VIP" },
  })

  const adminUsers = await prisma.user.count({
    where: { role: "ADMIN" },
  })

  return {
    totalUsers,
    totalAccounts,
    totalTiebas,
    todaySigned,
    todayFailed,
    vipUsers,
    adminUsers,
  }
}

export async function getAllUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: {
        select: {
          baiduAccounts: true,
          tiebas: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  })
}

export async function createUser(data: { name: string; email: string; password: string; role: string }) {
  const hashedPassword = await hashPassword(data.password)

  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role as any,
    },
  })
}

export async function updateUser(id: number, data: { name?: string; email?: string; role?: string }) {
  const updateData: any = {}
  if (data.name !== undefined) updateData.name = data.name
  if (data.email !== undefined) updateData.email = data.email
  if (data.role !== undefined) updateData.role = data.role

  return prisma.user.update({
    where: { id },
    data: updateData,
  })
}

export async function deleteUser(id: number) {
  // Delete user and all related data (cascade)
  return prisma.user.delete({
    where: { id },
  })
}

export async function getSystemSettings() {
  const options = await prisma.systemOption.findMany()

  return options.reduce(
    (acc, option) => {
      acc[option.name] = option.value
      return acc
    },
    {} as Record<string, string>,
  )
}

export async function updateSystemSettings(settings: Record<string, string>) {
  const updates = Object.entries(settings).map(([name, value]) =>
    prisma.systemOption.upsert({
      where: { name },
      update: { value },
      create: { name, value },
    }),
  )

  await prisma.$transaction(updates)
}
