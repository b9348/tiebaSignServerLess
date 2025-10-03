"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Info, Loader2, RefreshCw, ExternalLink } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

interface QRCodeBindProps {
  onSuccess?: () => void
}

export function QRCodeBind({ onSuccess }: QRCodeBindProps) {
  const { toast } = useToast()
  const [qrcode, setQrcode] = useState<{ sign: string; imgUrl: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [polling, setPolling] = useState(false)
  const [status, setStatus] = useState<string>("")

  // 用于停止轮询的标志
  const stopPollingRef = useRef(false)

  // 获取二维码
  const fetchQRCode = async () => {
    setLoading(true)
    setStatus("")
    try {
      const response = await fetch("/api/baidu-accounts/qrcode")
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "获取二维码失败")
      }

      setQrcode(data)
      // 自动开始轮询
      startPolling(data.sign)
    } catch (error) {
      toast({
        title: "获取二维码失败",
        description: error instanceof Error ? error.message : "未知错误",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // 轮询检查扫码状态
  const startPolling = async (sign: string) => {
    stopPollingRef.current = false
    setPolling(true)
    let attempts = 0
    const maxAttempts = 60 // 最多轮询 60 次（约 2 分钟）

    const poll = async () => {
      // 检查是否需要停止轮询
      if (stopPollingRef.current) {
        console.log("[QRCode] Polling stopped by cleanup")
        return
      }

      if (attempts >= maxAttempts) {
        setPolling(false)
        setStatus("二维码已过期，请刷新")
        return
      }

      attempts++

      try {
        const response = await fetch("/api/baidu-accounts/qrcode/poll", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sign }),
        })

        const data = await response.json()

        // 再次检查是否需要停止
        if (stopPollingRef.current) {
          return
        }

        if (data.status === "waiting") {
          setStatus("等待扫码...")
          setTimeout(poll, 2000) // 2 秒后继续轮询
        } else if (data.status === "success") {
          setPolling(false)
          setStatus("绑定成功！")
          toast({
            title: "绑定成功",
            description: data.message,
          })
          onSuccess?.()
        } else {
          setPolling(false)
          setStatus(data.message || "扫码失败")
          toast({
            title: "绑定失败",
            description: data.message || "扫码失败",
            variant: "destructive",
          })
        }
      } catch (error) {
        // 如果组件已卸载，忽略错误
        if (stopPollingRef.current) {
          return
        }

        setPolling(false)
        setStatus("轮询失败")
        toast({
          title: "轮询失败",
          description: error instanceof Error ? error.message : "未知错误",
          variant: "destructive",
        })
      }
    }

    poll()
  }

  // 组件加载时自动获取二维码
  useEffect(() => {
    fetchQRCode()

    // Cleanup: 组件卸载或 tab 切换时停止轮询
    return () => {
      stopPollingRef.current = true
      setPolling(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>扫码绑定</CardTitle>
        <CardDescription>使用百度 APP 扫描二维码快速绑定账号</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            可直接点击 "网页授权" 并在新打开页授权，无需客户端扫码。若二维码失效请刷新。
          </AlertDescription>
        </Alert>

        {loading ? (
          <div className="flex h-64 w-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : qrcode ? (
          <div className="flex flex-col items-center space-y-4">
            <img
              src={`https://${qrcode.imgUrl}`}
              alt="QR Code"
              className="h-64 w-64 rounded-lg border-2 border-border"
            />
            {status && (
              <p className="text-sm font-medium text-muted-foreground">{status}</p>
            )}
            {polling && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>等待扫码中...</span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-64 w-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50">
            <p className="text-sm text-muted-foreground">加载失败</p>
          </div>
        )}

        <div className="flex w-full gap-2">
          {qrcode && (
            <Button
              variant="outline"
              className="flex-1 gap-2"
              onClick={() => window.open(`https://wappass.baidu.com/wp/?qrlogin=&sign=${qrcode.sign}`, "_blank")}
            >
              <ExternalLink className="h-4 w-4" />
              网页授权
            </Button>
          )}
          <Button
            variant="outline"
            className="flex-1 gap-2"
            onClick={fetchQRCode}
            disabled={loading || polling}
          >
            <RefreshCw className="h-4 w-4" />
            刷新二维码
          </Button>
        </div>

        <p className="text-sm text-muted-foreground text-center">
          打开百度 APP，扫描上方二维码完成绑定
        </p>
      </CardContent>
    </Card>
  )
}
