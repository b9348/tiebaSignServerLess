"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Save } from "lucide-react"
import { AuthLayout } from "@/components/auth-layout"

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string>("")

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch("/api/admin/settings")
        const data = await response.json()
        setSettings(data.settings)
      } catch (error) {
        console.error("[v0] Failed to fetch settings:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchSettings()
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    setSaveMessage("")

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })

      if (response.ok) {
        setSaveMessage("保存成功")
      } else {
        setSaveMessage("保存失败")
      }
    } catch (error) {
      setSaveMessage("保存失败")
    } finally {
      setIsSaving(false)
    }
  }

  const updateSetting = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  if (isLoading) {
    return (
      <AuthLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div className="max-w-4xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold">系统设置</h1>
          <p className="text-muted-foreground mt-2">配置系统参数和功能</p>
        </div>

        {saveMessage && (
          <Alert>
            <AlertDescription>{saveMessage}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>站点设置</CardTitle>
            <CardDescription>配置站点基本信息</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="site_name">站点名称</Label>
              <Input
                id="site_name"
                value={settings.site_name || ""}
                onChange={(e) => updateSetting("site_name", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="site_url">站点URL</Label>
              <Input
                id="site_url"
                value={settings.site_url || ""}
                onChange={(e) => updateSetting("site_url", e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>允许注册</Label>
                <p className="text-sm text-muted-foreground">是否允许新用户注册</p>
              </div>
              <Switch
                checked={settings.registration_enabled === "true"}
                onCheckedChange={(checked) => updateSetting("registration_enabled", checked ? "true" : "false")}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>签到设置</CardTitle>
            <CardDescription>配置签到相关参数</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="signin_interval_ms">签到间隔（毫秒）</Label>
              <Input
                id="signin_interval_ms"
                type="number"
                value={settings.signin_interval_ms || ""}
                onChange={(e) => updateSetting("signin_interval_ms", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="signin_retry_count">签到重试次数</Label>
              <Input
                id="signin_retry_count"
                type="number"
                value={settings.signin_retry_count || ""}
                onChange={(e) => updateSetting("signin_retry_count", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>配额设置</CardTitle>
            <CardDescription>配置普通用户的配额限制</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="max_baidu_accounts">最大百度账号数</Label>
              <Input
                id="max_baidu_accounts"
                type="number"
                value={settings.max_baidu_accounts || ""}
                onChange={(e) => updateSetting("max_baidu_accounts", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_tieba_count">最大贴吧数</Label>
              <Input
                id="max_tieba_count"
                type="number"
                value={settings.max_tieba_count || ""}
                onChange={(e) => updateSetting("max_tieba_count", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Button onClick={handleSave} disabled={isSaving} className="w-full gap-2">
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              保存中...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              保存设置
            </>
          )}
        </Button>
      </div>
    </AuthLayout>
  )
}
