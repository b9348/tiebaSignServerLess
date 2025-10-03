"use client"

import { useState, useEffect } from "react"
import { AuthLayout } from "@/components/auth-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Info, AlertTriangle, Shield, CheckCircle2, XCircle, Clock, Plus, Trash2 } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface BanTask {
  id: number
  accountId: number
  tiebaName: string
  tiebaFid: number
  targetUid: string
  reason: string
  day: number
  status: number
  log: string | null
  createdAt: string
}

interface BanStats {
  totalTasks: number
  pendingTasks: number
  successTasks: number
  failedTasks: number
}

interface BaiduAccount {
  id: number
  name: string
}

export default function BanPage() {
  const [tasks, setTasks] = useState<BanTask[]>([])
  const [stats, setStats] = useState<BanStats | null>(null)
  const [accounts, setAccounts] = useState<BaiduAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [executing, setExecuting] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<number | null>(null)

  // 添加任务表单
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedAccountId, setSelectedAccountId] = useState<string>("")
  const [tiebaName, setTiebaName] = useState("")
  const [tiebaFid, setTiebaFid] = useState("")
  const [targetUids, setTargetUids] = useState("")
  const [reason, setReason] = useState("您因为违反吧规，已被吧务封禁")
  const [day, setDay] = useState("1")
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    fetchData()
    fetchAccounts()
  }, [])

  const fetchData = async () => {
    try {
      const response = await fetch("/api/ban")
      if (!response.ok) throw new Error("获取数据失败")
      const data = await response.json()
      setTasks(data.tasks || [])
      setStats(data.stats || null)
    } catch (error) {
      toast({
        variant: "destructive",
        description: "获取数据失败",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchAccounts = async () => {
    try {
      const response = await fetch("/api/baidu-accounts")
      if (!response.ok) throw new Error("获取账号失败")
      const data = await response.json()
      setAccounts(data.accounts || [])
    } catch (error) {
      console.error("获取账号失败:", error)
    }
  }

  const handleAddTask = async () => {
    if (!selectedAccountId || !tiebaName.trim() || !tiebaFid.trim() || !targetUids.trim() || !reason.trim()) {
      toast({
        variant: "destructive",
        description: "请填写完整信息",
      })
      return
    }

    const uidList = targetUids
      .split("\n")
      .map((uid) => uid.trim())
      .filter((uid) => uid.length > 0)

    if (uidList.length === 0) {
      toast({
        variant: "destructive",
        description: "请至少输入一个用户ID",
      })
      return
    }

    setAdding(true)
    try {
      const response = await fetch("/api/ban/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: parseInt(selectedAccountId),
          tiebaName: tiebaName.trim(),
          tiebaFid: parseInt(tiebaFid),
          targetUids: uidList,
          reason: reason.trim(),
          day: parseInt(day),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "添加失败")
      }

      toast({
        description: data.message,
      })
      setShowAddForm(false)
      setSelectedAccountId("")
      setTiebaName("")
      setTiebaFid("")
      setTargetUids("")
      setReason("您因为违反吧规，已被吧务封禁")
      setDay("1")
      fetchData()
    } catch (error) {
      toast({
        variant: "destructive",
        description: error instanceof Error ? error.message : "添加失败",
      })
    } finally {
      setAdding(false)
    }
  }

  const handleExecute = async (taskId: number) => {
    setExecuting(taskId)
    try {
      const response = await fetch(`/api/ban/${taskId}/execute`, {
        method: "POST",
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "执行失败")
      }

      toast({
        description: data.message,
      })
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

  const handleDelete = async (taskId: number) => {
    if (!confirm("确定要删除这个任务吗？")) return

    setDeleting(taskId)
    try {
      const response = await fetch(`/api/ban/${taskId}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("删除失败")

      toast({
        description: "删除成功",
      })
      fetchData()
    } catch (error) {
      toast({
        variant: "destructive",
        description: "删除失败",
      })
    } finally {
      setDeleting(null)
    }
  }

  const getStatusBadge = (status: number) => {
    switch (status) {
      case 0:
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />待执行</Badge>
      case 1:
        return <Badge variant="default"><CheckCircle2 className="h-3 w-3 mr-1" />成功</Badge>
      case 2:
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />失败</Badge>
      default:
        return <Badge variant="outline">未知</Badge>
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
          <h1 className="text-3xl font-bold">云封禁 [吧务专用]</h1>
          <p className="mt-2 text-muted-foreground">批量封禁指定用户，需要吧务权限</p>
        </div>

        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            此功能仅供吧务使用，需要您的百度账号具有对应贴吧的吧务权限
          </AlertDescription>
        </Alert>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            定时任务每6小时自动执行一次，每次最多处理20个任务。封禁操作间隔5秒，避免频率过高。
          </AlertDescription>
        </Alert>

        {/* 统计卡片 */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总任务数</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalTasks || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">待执行</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.pendingTasks || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">成功</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats?.successTasks || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">失败</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats?.failedTasks || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* 添加任务 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>添加封禁任务</CardTitle>
                <CardDescription>批量添加需要封禁的用户</CardDescription>
              </div>
              <Button onClick={() => setShowAddForm(!showAddForm)}>
                <Plus className="h-4 w-4 mr-2" />
                {showAddForm ? "取消" : "添加任务"}
              </Button>
            </div>
          </CardHeader>
          {showAddForm && (
            <CardContent>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="account">选择账号（需要吧务权限）</Label>
                  <Select value={selectedAccountId} onValueChange={setSelectedAccountId}>
                    <SelectTrigger id="account">
                      <SelectValue placeholder="选择百度账号" />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((account) => (
                        <SelectItem key={account.id} value={account.id.toString()}>
                          {account.name || `账号 ${account.id}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="tieba">贴吧名称</Label>
                  <Input
                    id="tieba"
                    placeholder="例如：李毅"
                    value={tiebaName}
                    onChange={(e) => setTiebaName(e.target.value)}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="fid">贴吧FID</Label>
                  <Input
                    id="fid"
                    type="number"
                    placeholder="贴吧的FID"
                    value={tiebaFid}
                    onChange={(e) => setTiebaFid(e.target.value)}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="uids">用户ID列表（每行一个）</Label>
                  <Textarea
                    id="uids"
                    placeholder="tb.1.xxxxx&#10;portrait_xxxxx&#10;username"
                    value={targetUids}
                    onChange={(e) => setTargetUids(e.target.value)}
                    rows={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    支持用户ID、portrait或用户名，每行一个
                  </p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="reason">封禁原因</Label>
                  <Input
                    id="reason"
                    placeholder="封禁原因"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="day">封禁天数</Label>
                  <Select value={day} onValueChange={setDay}>
                    <SelectTrigger id="day">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1天</SelectItem>
                      <SelectItem value="3">3天</SelectItem>
                      <SelectItem value="10">10天</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button onClick={handleAddTask} disabled={adding}>
                  {adding ? "添加中..." : "确认添加"}
                </Button>
              </div>
            </CardContent>
          )}
        </Card>

        {/* 任务列表 */}
        <Card>
          <CardHeader>
            <CardTitle>任务列表</CardTitle>
            <CardDescription>所有封禁任务</CardDescription>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">暂无任务</div>
            ) : (
              <div className="space-y-4">
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-start justify-between border-b pb-4 last:border-0">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{task.tiebaName}吧</span>
                        {getStatusBadge(task.status)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        目标用户: {task.targetUid} | 封禁{task.day}天
                      </div>
                      <div className="text-sm text-muted-foreground">
                        原因: {task.reason}
                      </div>
                      {task.log && (
                        <div className="text-xs text-muted-foreground bg-muted p-2 rounded mt-2">
                          <div dangerouslySetInnerHTML={{ __html: task.log }} />
                        </div>
                      )}
                      <div className="text-xs text-muted-foreground">
                        创建时间：{new Date(task.createdAt).toLocaleString("zh-CN")}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        size="sm"
                        onClick={() => handleExecute(task.id)}
                        disabled={executing === task.id || task.status === 1}
                      >
                        {executing === task.id ? "执行中..." : "立即执行"}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(task.id)}
                        disabled={deleting === task.id}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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

