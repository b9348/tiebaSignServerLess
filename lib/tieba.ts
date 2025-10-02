import { z } from "zod"

export const addTiebaSchema = z.object({
  accountId: z.number(),
  name: z.string().min(1, "贴吧名称不能为空"),
})

export type AddTiebaInput = z.infer<typeof addTiebaSchema>

// Re-export tieba service functions
export {
  getUserTiebas,
  getTiebaStats,
  checkTiebaQuota,
  refreshTiebaList,
  addTieba,
  toggleTiebaIgnore,
  clearTiebaList,
} from "./services/tieba"

// Wrapper function for addTieba with object parameter
export async function addTiebaManually({
  userId,
  accountId,
  name,
}: {
  userId: number
  accountId: number
  name: string
}) {
  const { addTieba } = await import("./services/tieba")
  return addTieba(userId, accountId, name)
}

// Retry failed tiebas
export async function retryFailedTiebas(userId: number) {
  const { performSignIn } = await import("./signin")
  return performSignIn(userId)
}
