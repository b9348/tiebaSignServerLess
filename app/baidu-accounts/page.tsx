"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { AccountList } from "@/components/account-list"
import { ManualBindForm } from "@/components/manual-bind-form"
import { QRCodeBind } from "@/components/qrcode-bind"
import { Loader2 } from "lucide-react"
import { AuthLayout } from "@/components/auth-layout"

interface BaiduAccount {
  id: number
  bduss: string
  stoken: string | null
  name: string
  portrait: string
  createdAt: string
}

interface Quota {
  canAdd: boolean
  current: number
  max: number
  isVip: boolean
}

function BaiduAccountsPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [accounts, setAccounts] = useState<BaiduAccount[]>([])
  const [quota, setQuota] = useState<Quota | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const currentTab = searchParams.get("tab") || "list"

  const fetchAccounts = async () => {
    try {
      const response = await fetch("/api/baidu-accounts")
      const data = await response.json()
      setAccounts(data.accounts)
      setQuota(data.quota)
    } catch (error) {
      console.error("[v0] Failed to fetch accounts:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAccounts()
  }, [])

  const handleDelete = async (id: number) => {
    const response = await fetch(`/api/baidu-accounts/${id}`, {
      method: "DELETE",
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error)
    }

    await fetchAccounts()
    return data.message
  }

  const handleBindSuccess = () => {
    fetchAccounts()
  }

  const handleTabChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", value)
    router.push(`?${params.toString()}`)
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

  const quotaPercentage = quota ? (quota.max === -1 ? 0 : (quota.current / quota.max) * 100) : 0

  return (
    <AuthLayout>
      <div className="max-w-6xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold">百度账号管理</h1>
          <p className="text-muted-foreground mt-2">管理您的百度账号，绑定后可自动签到关注的贴吧</p>
        </div>

        {quota && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>账号配额</CardTitle>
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

        <Tabs value={currentTab} onValueChange={handleTabChange} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="list">账号列表</TabsTrigger>
            <TabsTrigger value="qrcode">扫码绑定</TabsTrigger>
            <TabsTrigger value="manual">手动绑定</TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="space-y-4">
            <AccountList accounts={accounts} onDelete={handleDelete} />
          </TabsContent>

          <TabsContent value="qrcode">
            <QRCodeBind onSuccess={handleBindSuccess} />
          </TabsContent>

          <TabsContent value="manual">
            <ManualBindForm onSuccess={handleBindSuccess} />
          </TabsContent>
        </Tabs>
      </div>
    </AuthLayout>
  )
}

export default function BaiduAccountsPage() {
  return (
    <Suspense fallback={
      <AuthLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AuthLayout>
    }>
      <BaiduAccountsPageContent />
    </Suspense>
  )
}
