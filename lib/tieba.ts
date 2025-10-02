import { z } from "zod"

export const addTiebaSchema = z.object({
  accountId: z.number(),
  name: z.string().min(1, "贴吧名称不能为空"),
})

export type AddTiebaInput = z.infer<typeof addTiebaSchema>
