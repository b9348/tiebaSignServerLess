"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { manualBindSchema, type ManualBindInput } from "@/lib/baidu-account"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Info } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

interface ManualBindFormProps {
  onSuccess: () => void
}

export function ManualBindForm({ onSuccess }: ManualBindFormProps) {
  const { toast } = useToast()
  const [error, setError] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ManualBindInput>({
    resolver: zodResolver(manualBindSchema),
  })

  const onSubmit = async (data: ManualBindInput) => {
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/baidu-accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || "绑定失败")
        return
      }

      toast({
        description: result.message || "绑定成功",
      })

      reset()
      onSuccess()
    } catch (err) {
      setError("绑定失败，请稍后重试")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>手动绑定</CardTitle>
        <CardDescription>手动输入 BDUSS 和 STOKEN 绑定百度账号</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription className="text-xs">
              获取方式：登录百度贴吧网页版，打开浏览器开发者工具（F12），在 Cookie 中查找 BDUSS 和 STOKEN
            </AlertDescription>
          </Alert>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="bduss">BDUSS *</Label>
            <Textarea id="bduss" placeholder="请输入 BDUSS" rows={3} {...register("bduss")} disabled={isLoading} />
            {errors.bduss && <p className="text-sm text-destructive">{errors.bduss.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="stoken">STOKEN (可选)</Label>
            <Textarea
              id="stoken"
              placeholder="请输入 STOKEN（可选）"
              rows={3}
              {...register("stoken")}
              disabled={isLoading}
            />
            {errors.stoken && <p className="text-sm text-destructive">{errors.stoken.message}</p>}
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            绑定账号
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
