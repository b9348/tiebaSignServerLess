"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { StatsCard } from "@/components/stats-card"
import { SignInHistoryChart } from "@/components/signin-history-chart"
import { RecentLogs } from "@/components/recent-logs"
import { CheckCircle2, Clock, XCircle, TrendingUp, Loader2, Play } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { AuthLayout } from "@/components/auth-layout"

interface Stats {
  total: number
  todaySigned: number
  failed: number
  pending: number
  history: Array<{
    date: string
    count: number
  }>
}

interface Log {
  id: number
  name: string
  accountName: string
  status: number
  latestDay: number
  lastError: string | null
  updatedAt: Date
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [logs, setLogs] = useState<Log[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [signInResult, setSignInResult] = useState<any>(null)

  const fetchData = async () => {
    try {
      const response = await fetch("/api/signin/stats")
      const data = await response.json()
      setStats(data.stats)
      setLogs(data.logs)
    } catch (error) {
      console.error("[v0] Failed to fetch stats:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleManualSignIn = async () => {
    setIsSigningIn(true)
    setSignInResult(null)

    try {
      const response = await fetch("/api/signin/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })

      const data = await response.json()
      setSignInResult(data.results)
      await fetchData()
    } catch (error) {
      console.error("[v0] Manual sign-in failed:", error)
    } finally {
      setIsSigningIn(false)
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

  const signedPercentage = stats ? (stats.total > 0 ? (stats.todaySigned / stats.total) * 100 : 0) : 0

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">签到仪表板</h1>
            <p className="text-muted-foreground mt-2">查看签到统计和最近的签到记录</p>
          </div>
          <Button onClick={handleManualSignIn} disabled={isSigningIn} className="gap-2">
            {isSigningIn ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                签到中...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                手动签到
              </>
            )}
          </Button>
        </div>

        {signInResult && (
          <Alert>
            <AlertDescription>
              签到完成：成功 {signInResult.success} 个，失败 {signInResult.failed} 个，共处理 {signInResult.total}{" "}
              个贴吧
            </AlertDescription>
          </Alert>
        )}

        {stats && (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <StatsCard title="总贴吧数" value={stats.total} description="关注的贴吧总数" icon={TrendingUp} />
              <StatsCard
                title="今日已签"
                value={stats.todaySigned}
                description={`${signedPercentage.toFixed(0)}% 完成`}
                icon={CheckCircle2}
              />
              <StatsCard title="待签到" value={stats.pending} description="等待签到的贴吧" icon={Clock} />
              <StatsCard title="签到失败" value={stats.failed} description="需要重试的贴吧" icon={XCircle} />
            </div>

            <div className="grid gap-4 p-4 border rounded-lg bg-card">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">今日签到进度</span>
                  <span className="font-medium">
                    {stats.todaySigned} / {stats.total}
                  </span>
                </div>
                <Progress value={signedPercentage} className="h-2" />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <SignInHistoryChart data={stats.history} />
              <RecentLogs logs={logs} />
            </div>
          </>
        )}
      </div>
    </AuthLayout>
  )
}
