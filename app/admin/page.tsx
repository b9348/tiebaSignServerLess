"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatsCard } from "@/components/stats-card"
import { Users, UserCheck, CheckCircle2, XCircle, Database, Shield } from "lucide-react"
import { Loader2 } from "lucide-react"
import { AuthLayout } from "@/components/auth-layout"

interface AdminStats {
  totalUsers: number
  totalAccounts: number
  totalTiebas: number
  todaySigned: number
  todayFailed: number
  vipUsers: number
  adminUsers: number
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/admin/stats")
        const data = await response.json()
        setStats(data.stats)
      } catch (error) {
        console.error("[v0] Failed to fetch admin stats:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [])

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
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">管理员仪表板</h1>
          <p className="text-muted-foreground mt-2">系统概览和统计数据</p>
        </div>

        {stats && (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <StatsCard title="总用户数" value={stats.totalUsers} description="注册用户总数" icon={Users} />
              <StatsCard
                title="VIP用户"
                value={stats.vipUsers}
                description={`${stats.adminUsers} 个管理员`}
                icon={UserCheck}
              />
              <StatsCard title="百度账号" value={stats.totalAccounts} description="已绑定的账号数" icon={Database} />
              <StatsCard title="贴吧总数" value={stats.totalTiebas} description="所有用户的贴吧" icon={Shield} />
            </div>

            <Card>
              <CardHeader>
                <CardTitle>今日签到统计</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-center gap-4 p-4 border rounded-lg">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-600/10">
                      <CheckCircle2 className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.todaySigned}</p>
                      <p className="text-sm text-muted-foreground">签到成功</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-4 border rounded-lg">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                      <XCircle className="h-6 w-6 text-destructive" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.todayFailed}</p>
                      <p className="text-sm text-muted-foreground">签到失败</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AuthLayout>
  )
}
