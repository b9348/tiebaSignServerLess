"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { addTiebaSchema, type AddTiebaInput } from "@/lib/tieba"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Loader2 } from "lucide-react"

interface AddTiebaDialogProps {
  accounts: Array<{ id: number; name: string }>
  onSuccess: () => void
}

export function AddTiebaDialog({ accounts, onSuccess }: AddTiebaDialogProps) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [selectedAccountId, setSelectedAccountId] = useState<string>("")

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AddTiebaInput>({
    resolver: zodResolver(addTiebaSchema),
  })

  const onSubmit = async (data: AddTiebaInput) => {
    if (!selectedAccountId) {
      setError("请选择百度账号")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/tieba", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          accountId: Number.parseInt(selectedAccountId),
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || "添加失败")
        return
      }

      reset()
      setSelectedAccountId("")
      setOpen(false)
      onSuccess()
    } catch (err) {
      setError("添加失败，请稍后重试")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          手动添加
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>手动添加贴吧</DialogTitle>
          <DialogDescription>输入贴吧名称手动添加到签到列表</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="accountId">选择百度账号</Label>
            <Select value={selectedAccountId} onValueChange={setSelectedAccountId} disabled={isLoading}>
              <SelectTrigger>
                <SelectValue placeholder="请选择账号" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id.toString()}>
                    {account.name || `账号 ${account.id}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">贴吧名称</Label>
            <Input id="name" placeholder="例如：百度贴吧" {...register("name")} disabled={isLoading} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
              取消
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              添加
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
