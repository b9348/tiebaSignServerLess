"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Info } from "lucide-react"

export function QRCodeBind() {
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
            扫码绑定功能需要配置百度 API，当前版本暂未实现。请使用手动绑定方式。
          </AlertDescription>
        </Alert>

        <div className="flex h-64 w-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50">
          <p className="text-sm text-muted-foreground">二维码占位</p>
        </div>

        <p className="text-sm text-muted-foreground text-center">打开百度 APP，扫描上方二维码完成绑定</p>
      </CardContent>
    </Card>
  )
}
