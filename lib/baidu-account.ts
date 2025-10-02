import { z } from "zod"

export const manualBindSchema = z.object({
  bduss: z.string().min(1, "BDUSS不能为空"),
  stoken: z.string().optional(),
})

export type ManualBindInput = z.infer<typeof manualBindSchema>
