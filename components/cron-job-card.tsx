"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Play, Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface CronJob {
  name: string
  description: string | null
  disabled: boolean
  frequency: number
  lastRun: number
  log: string | null
  order: number
}

interface CronJobCardProps {
  job: CronJob
  onUpdate: () => void
}

export function CronJobCard({ job, onUpdate }: CronJobCardProps) {
  const [isExecuting, setIsExecuting] = useState(false)
  const [isToggling, setIsToggling] = useState(false)
  const [executeResult, setExecuteResult] = useState<any>(null)

  const handleToggle = async () => {
    setIsToggling(true)
    try {
      await fetch(`/api/admin/cron/${job.name}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disabled: !job.disabled }),
      })
      onUpdate()
    } finally {
      setIsToggling(false)
    }
  }

  const handleExecute = async () => {
    setIsExecuting(true)
    setExecuteResult(null)
    try {
      const response = await fetch(`/api/admin/cron/${job.name}/execute`, {
        method: "POST",
      })
      const data = await response.json()
      setExecuteResult(data.result)
      onUpdate()
    } finally {
      setIsExecuting(false)
    }
  }

  const getFrequencyText = (seconds: number) => {
    if (seconds < 60) return `${seconds}秒`
    if (seconds < 3600) return `${Math.floor(seconds / 60)}分钟`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}小时`
    return `${Math.floor(seconds / 86400)}天`
  }

  const getLastRunText = (timestamp: number) => {
    if (timestamp === 0) return "从未执行"
    const date = new Date(timestamp * 1000)
    return date.toLocaleString("zh-CN")
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{job.description || job.name}</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <Clock className="h-3 w-3" />每 {getFrequencyText(job.frequency)} 执行一次
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {job.disabled ? (
              <Badge variant="secondary">已禁用</Badge>
            ) : (
              <Badge variant="default" className="bg-green-600">
                已启用
              </Badge>
            )}
            <Switch checked={!job.disabled} onCheckedChange={handleToggle} disabled={isToggling} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">上次执行:</span>
            <span>{getLastRunText(job.lastRun)}</span>
          </div>
          {job.log && (
            <div className="rounded-md bg-muted p-3">
              <p className="text-xs font-mono text-muted-foreground whitespace-pre-wrap">{job.log}</p>
            </div>
          )}
        </div>

        {executeResult && (
          <Alert variant={executeResult.success ? "default" : "destructive"}>
            <AlertDescription className="flex items-center gap-2">
              {executeResult.success ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              {executeResult.message} (耗时: {executeResult.duration}ms)
            </AlertDescription>
          </Alert>
        )}

        <Button onClick={handleExecute} disabled={isExecuting || job.disabled} className="w-full gap-2">
          {isExecuting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              执行中...
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              立即执行
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
