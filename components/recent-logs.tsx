import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle, Clock } from "lucide-react"

interface Log {
  id: number
  name: string
  accountName: string
  status: number
  lastError: string | null
  updatedAt: Date
}

interface RecentLogsProps {
  logs: Log[]
}

export function RecentLogs({ logs }: RecentLogsProps) {
  const getStatusBadge = (status: number) => {
    if (status === 1) {
      return (
        <Badge variant="default" className="gap-1 bg-green-600">
          <CheckCircle2 className="h-3 w-3" />
          成功
        </Badge>
      )
    }

    if (status === 2) {
      return (
        <Badge variant="destructive" className="gap-1">
          <XCircle className="h-3 w-3" />
          失败
        </Badge>
      )
    }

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
                  {getStatusBadge(log.status)}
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
