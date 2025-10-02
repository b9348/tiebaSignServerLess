import { prisma } from "@/lib/db"

export async function getSystemOption(name: string): Promise<string | null> {
  const option = await prisma.systemOption.findUnique({
    where: { name },
  })
  return option?.value ?? null
}

export async function setSystemOption(name: string, value: string): Promise<void> {
  await prisma.systemOption.upsert({
    where: { name },
    update: { value },
    create: { name, value },
  })
}

export async function getSystemOptions(names: string[]): Promise<Record<string, string>> {
  const options = await prisma.systemOption.findMany({
    where: { name: { in: names } },
  })

  return options.reduce(
    (acc, option) => {
      acc[option.name] = option.value
      return acc
    },
    {} as Record<string, string>,
  )
}

export async function getAllSystemOptions(): Promise<Record<string, string>> {
  const options = await prisma.systemOption.findMany()

  return options.reduce(
    (acc, option) => {
      acc[option.name] = option.value
      return acc
    },
    {} as Record<string, string>,
  )
}
