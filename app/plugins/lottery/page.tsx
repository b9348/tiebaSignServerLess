"use client"

import { useState, useEffect } from "react"
import { AuthLayout } from "@/components/auth-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Info, Gift, TrendingUp, Calendar } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface LotteryLog {
  id: number
  accountId: number
  result: string
  prize: string
  date: number
  createdAt: string
}

interface LotteryStats {
  totalCount: number
  todayCount: number
  prizeCount: number
}

export default function LotteryPage() {
  const [logs, setLogs] = useState<LotteryLog[]>([])
  const [stats, setStats] = useState<LotteryStats | null>(null)
  const [enabled, setEnabled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [executing, setExecuting] = useState<number | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const response = await fetch("/api/lottery")
      if (!response.ok) throw new Error("获取数据失败")
      const data = await response.json()
      setLogs(data.logs || [])
      setStats(data.stats || null)
      setEnabled(data.enabled || false)
    } catch (error) {
      toast({
        variant: "destructive",
        description: "获取数据失败",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleToggleEnabled = async (checked: boolean) => {
    try {
      const response = await fetch("/api/lottery/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: checked }),
      })

      if (!response.ok) throw new Error("设置失败")

      setEnabled(checked)
      toast({
        description: checked ? "已启用自动抽奖" : "已禁用自动抽奖",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        description: "设置失败",
      })
    }
  }

  const handleExecute = async (accountId: number) => {
    setExecuting(accountId)
    try {
      const response = await fetch(`/api/lottery/${accountId}/execute`, {
        method: "POST",
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "执行失败")
      }

      toast({
        description: data.message,
      })
      if (data.prize) {
        toast({
          description: `恭喜获得：${data.prize}`,
        })
      }
      fetchData()
    } catch (error) {
      toast({
        variant: "destructive",
        description: error instanceof Error ? error.message : "执行失败",
      })
    } finally {
      setExecuting(null)
    }
  }

  if (loading) {
    return (
      <AuthLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">加载中...</div>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">知道商城抽奖</h1>
          <p className="mt-2 text-muted-foreground">自动完成百度知道商城抽奖，每日最多2次</p>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            每个账号每天最多抽奖2次，两次抽奖间隔至少20分钟。定时任务每天12:00自动执行。
          </AlertDescription>
        </Alert>

        {/* 统计卡片 */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总抽奖次数</CardTitle>
              <Gift className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalCount || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">今日抽奖</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.todayCount || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">中奖次数</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.prizeCount || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* 自动抽奖开关 */}
        <Card>
          <CardHeader>
            <CardTitle>自动抽奖设置</CardTitle>
            <CardDescription>启用后，定时任务会自动为所有账号执行抽奖</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Switch id="auto-lottery" checked={enabled} onCheckedChange={handleToggleEnabled} />
              <Label htmlFor="auto-lottery">启用自动抽奖</Label>
            </div>
          </CardContent>
        </Card>

        {/* 抽奖记录 */}
        <Card>
          <CardHeader>
            <CardTitle>抽奖记录</CardTitle>
            <CardDescription>最近的抽奖记录和结果</CardDescription>
          </CardHeader>
          <CardContent>
            {logs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">暂无抽奖记录</div>
            ) : (
              <div className="space-y-4">
                {logs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">账号ID: {log.accountId}</span>
                        {log.prize !== "-" && <Badge variant="default">中奖</Badge>}
                      </div>
                      <div className="text-sm text-muted-foreground">{log.result}</div>
                      {log.prize !== "-" && (
                        <div className="text-sm font-medium text-green-600">奖品：{log.prize}</div>
                      )}
                      <div className="text-xs text-muted-foreground">
                        {new Date(log.createdAt).toLocaleString("zh-CN")}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleExecute(log.accountId)}
                      disabled={executing === log.accountId}
                    >
                      {executing === log.accountId ? "执行中..." : "再次抽奖"}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AuthLayout>
  )
}

