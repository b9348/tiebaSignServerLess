import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle, Clock } from "lucide-react"

interface Log {
  id: number
  name: string
  accountName: string
  status: number
  latestDay: number
  lastError: string | null
  updatedAt: Date
}

interface RecentLogsProps {
  logs: Log[]
}

export function RecentLogs({ logs }: RecentLogsProps) {
  const getStatusBadge = (log: Log) => {
    // 获取今天的日期（YYYYMMDD格式）
    const today = Number.parseInt(new Date().toISOString().slice(0, 10).replace(/-/g, ""))

    // 只有 status === 1 且 latestDay === 今天 才是真正的成功
    if (log.status === 1 && log.latestDay === today) {
      return (
        <Badge variant="default" className="gap-1 bg-green-600">
          <CheckCircle2 className="h-3 w-3" />
          成功
        </Badge>
      )
    }

    // status === 2 或者 (status === 1 但 latestDay !== 今天) 都是失败
    if (log.status === 2 || (log.status === 1 && log.latestDay !== today)) {
      return (
        <Badge variant="destructive" className="gap-1">
          <XCircle className="h-3 w-3" />
          失败
        </Badge>
      )
    }

    // status === 0 是待签到
    return (
      <Badge variant="secondary" className="gap-1">
        <Clock className="h-3 w-3" />
        待签
      </Badge>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>最近签到</CardTitle>
        <CardDescription>最近的签到记录</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">暂无签到记录</p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                <div className="space-y-1">
                  <p className="text-sm font-medium">{log.name}</p>
                  <p className="text-xs text-muted-foreground">{log.accountName || "未命名账号"}</p>
                  {log.lastError && <p className="text-xs text-destructive">{log.lastError}</p>}
                </div>
                <div className="flex flex-col items-end gap-1">
                  {getStatusBadge(log)}
                  <p className="text-xs text-muted-foreground">
                    {new Date(log.updatedAt).toLocaleTimeString("zh-CN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
