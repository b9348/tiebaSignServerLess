"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TiebaList } from "@/components/tieba-list"
import { AddTiebaDialog } from "@/components/add-tieba-dialog"
import { RefreshCw, Trash2, RotateCcw, Loader2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { AuthLayout } from "@/components/auth-layout"
import { useToast } from "@/components/ui/use-toast"

interface BaiduAccount {
  id: number
  name: string
}

interface Tieba {
  id: number
  name: string
  fid: number
  ignored: boolean
  status: number
  latestDay: number
  lastError: string | null
  account: BaiduAccount
}

interface Stats {
  total: number
  signed: number
  pending: number
  failed: number
}

interface Quota {
  canAdd: boolean
  current: number
  max: number
  isVip: boolean
}

export default function TiebaPage() {
  const { toast } = useToast()
  const [accounts, setAccounts] = useState<BaiduAccount[]>([])
  const [tiebas, setTiebas] = useState<Tieba[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [quota, setQuota] = useState<Quota | null>(null)
  const [selectedAccountId, setSelectedAccountId] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [showClearDialog, setShowClearDialog] = useState(false)

  const fetchData = async () => {
    try {
      const [accountsRes, tiebasRes] = await Promise.all([
        fetch("/api/baidu-accounts"),
        fetch(`/api/tieba${selectedAccountId !== "all" ? `?accountId=${selectedAccountId}` : ""}`),
      ])

      const accountsData = await accountsRes.json()
      const tiebasData = await tiebasRes.json()

      setAccounts(accountsData.accounts)
      setTiebas(tiebasData.tiebas)
      setStats(tiebasData.stats)
      setQuota(tiebasData.quota)
    } catch (error) {
      console.error("[v0] Failed to fetch data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [selectedAccountId])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      const body = selectedAccountId === "all"
        ? {}
        : { accountId: Number.parseInt(selectedAccountId) }

      const response = await fetch("/api/tieba/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const result = await response.json()

      if (response.ok) {
        toast({
          description: result.message || "刷新成功",
        })
        await fetchData()
      } else {
        toast({
          variant: "destructive",
          description: result.error || "刷新失败",
        })
      }
    } catch (error) {
      toast({
        variant: "destructive",
        description: "刷新失败，请稍后重试",
      })
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleClear = async () => {
    try {
      const response = await fetch(`/api/tieba${selectedAccountId !== "all" ? `?accountId=${selectedAccountId}` : ""}`, {
        method: "DELETE",
      })

      const result = await response.json()

      if (response.ok) {
        toast({
          description: result.message || "清空成功",
        })
        await fetchData()
        setShowClearDialog(false)
      } else {
        toast({
          variant: "destructive",
          description: result.error || "清空失败",
        })
      }
    } catch (error) {
      toast({
        variant: "destructive",
        description: "清空失败，请稍后重试",
      })
    }
  }

  const handleRetry = async () => {
    try {
      const response = await fetch("/api/tieba/retry", { method: "POST" })
      const result = await response.json()

      if (response.ok) {
        toast({
          description: result.message || "重签成功",
        })
        await fetchData()
      } else {
        toast({
          variant: "destructive",
          description: result.error || "重签失败",
        })
      }
    } catch (error) {
      toast({
        variant: "destructive",
        description: "重签失败，请稍后重试",
      })
    }
  }

  const handleToggleIgnore = async (id: number) => {
    try {
      await fetch(`/api/tieba/${id}`, { method: "PATCH" })
      await fetchData()
    } catch (error) {
      console.error("[v0] Failed to toggle ignore:", error)
    }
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

  const quotaPercentage = quota && quota.max !== -1 ? (quota.current / quota.max) * 100 : 0
  const signedPercentage = stats ? (stats.total > 0 ? (stats.signed / stats.total) * 100 : 0) : 0

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">贴吧管理</h1>
          <p className="text-muted-foreground mt-2">管理您关注的贴吧，查看签到状态</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {stats && (
            <>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">签到进度</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.signed} / {stats.total}
                  </div>
                  <Progress value={signedPercentage} className="mt-2 h-2" />
                  <p className="text-xs text-muted-foreground mt-2">今日已签到 {stats.signed} 个贴吧</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">待签到</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.pending}</div>
                  <p className="text-xs text-muted-foreground mt-2">等待签到的贴吧数量</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">签到失败</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-destructive">{stats.failed}</div>
                  <p className="text-xs text-muted-foreground mt-2">签到失败的贴吧数量</p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {quota && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>贴吧配额</CardTitle>
                  <CardDescription>
                    {quota.isVip ? "VIP 用户无限制" : `已使用 ${quota.current} / ${quota.max} 个`}
                  </CardDescription>
                </div>
                {quota.isVip && (
                  <Badge variant="default" className="bg-primary">
                    VIP
                  </Badge>
                )}
              </div>
            </CardHeader>
            {!quota.isVip && (
              <CardContent>
                <Progress value={quotaPercentage} className="h-2" />
              </CardContent>
            )}
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>贴吧列表</CardTitle>
                <CardDescription>按百度账号查看和管理贴吧</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="gap-2 bg-transparent"
                >
                  <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                  刷新列表
                </Button>
                {stats && stats.failed > 0 && (
                  <Button variant="outline" size="sm" onClick={handleRetry} className="gap-2 bg-transparent">
                    <RotateCcw className="h-4 w-4" />
                    重签失败
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={() => setShowClearDialog(true)} className="gap-2">
                  <Trash2 className="h-4 w-4" />
                  清空列表
                </Button>
                <AddTiebaDialog accounts={accounts} onSuccess={fetchData} />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={selectedAccountId} onValueChange={setSelectedAccountId}>
              <TabsList className="mb-4">
                <TabsTrigger value="all">全部账号</TabsTrigger>
                {accounts.map((account) => (
                  <TabsTrigger key={account.id} value={account.id.toString()}>
                    {account.name || `账号 ${account.id}`}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value={selectedAccountId}>
                <TiebaList tiebas={tiebas} onToggleIgnore={handleToggleIgnore} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认清空</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedAccountId === "all"
                ? "确定要清空所有贴吧吗？此操作不可恢复。"
                : "确定要清空当前账号的所有贴吧吗？此操作不可恢复。"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleClear}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              确认清空
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AuthLayout>
  )
}
