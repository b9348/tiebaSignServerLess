import { prisma } from "@/lib/db"

export async function getUserOption(userId: number, name: string): Promise<string | null> {
  const option = await prisma.userOption.findFirst({
    where: { userId, name },
  })
  return option?.value ?? null
}

export async function setUserOption(userId: number, name: string, value: string): Promise<void> {
  const existing = await prisma.userOption.findFirst({
    where: { userId, name },
  })

  if (existing) {
    await prisma.userOption.update({
      where: { id: existing.id },
      data: { value },
    })
  } else {
    await prisma.userOption.create({
      data: { userId, name, value },
    })
  }
}

export async function getUserOptions(userId: number): Promise<Record<string, string>> {
  const options = await prisma.userOption.findMany({
    where: { userId },
  })

  return options.reduce(
    (acc, option) => {
      acc[option.name] = option.value
      return acc
    },
    {} as Record<string, string>,
  )
}
