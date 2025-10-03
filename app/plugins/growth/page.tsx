"use client"

import { useState, useEffect } from "react"
import { AuthLayout } from "@/components/auth-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Info, TrendingUp, CheckCircle2, Clock, Plus, Trash2, Play, Settings } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface GrowthTask {
  id: number
  userId: number
  accountId: number
  status: string | null
  log: string | null
  lastRun: number
  createdAt: string
  account: {
    id: number
    name: string
  }
}

interface GrowthStats {
  totalTasks: number
  todayCompleted: number
  todayPending: number
}

interface GrowthOptions {
  signOnly: boolean
  breakIconTasks: boolean
  extTasks: Record<string, string>
}

interface BaiduAccount {
  id: number
  name: string
}

export default function GrowthPage() {
  const [tasks, setTasks] = useState<GrowthTask[]>([])
  const [stats, setStats] = useState<GrowthStats | null>(null)
  const [options, setOptions] = useState<GrowthOptions>({
    signOnly: false,
    breakIconTasks: false,
    extTasks: {},
  })
  const [accounts, setAccounts] = useState<BaiduAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [executing, setExecuting] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<number | null>(null)

  // 添加任务表单
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedAccountId, setSelectedAccountId] = useState<string>("")
  const [adding, setAdding] = useState(false)

  // 设置表单
  const [showSettings, setShowSettings] = useState(false)
  const [settingsLoading, setSettingsLoading] = useState(false)

  useEffect(() => {
    fetchData()
    fetchAccounts()
    fetchOptions()
  }, [])

  const fetchData = async () => {
    try {
      const response = await fetch("/api/growth")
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

  const fetchOptions = async () => {
    try {
      const response = await fetch("/api/growth?action=options")
      if (!response.ok) throw new Error("获取设置失败")
      const data = await response.json()
      setOptions(data.options || { signOnly: false, breakIconTasks: false, extTasks: {} })
    } catch (error) {
      console.error("获取设置失败:", error)
    }
  }

  const handleAddTask = async () => {
    if (!selectedAccountId) {
      toast({
        variant: "destructive",
        description: "请选择账号",
      })
      return
    }

    setAdding(true)
    try {
      const response = await fetch("/api/growth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: parseInt(selectedAccountId),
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
      const response = await fetch(`/api/growth/${taskId}/execute`, {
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
    if (!confirm("确定要删除这个任务吗？")) {
      return
    }

    setDeleting(taskId)
    try {
      const response = await fetch(`/api/growth?taskId=${taskId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "删除失败")
      }

      toast({
        description: data.message,
      })
      fetchData()
    } catch (error) {
      toast({
        variant: "destructive",
        description: error instanceof Error ? error.message : "删除失败",
      })
    } finally {
      setDeleting(null)
    }
  }

  const handleSaveSettings = async () => {
    setSettingsLoading(true)
    try {
      const response = await fetch("/api/growth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "setOptions",
          ...options,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "保存失败")
      }

      toast({
        description: data.message,
      })
      setShowSettings(false)
    } catch (error) {
      toast({
        variant: "destructive",
        description: error instanceof Error ? error.message : "保存失败",
      })
    } finally {
      setSettingsLoading(false)
    }
  }

  const getStatusBadge = (task: GrowthTask) => {
    const todayStart = Math.floor(new Date().setHours(0, 0, 0, 0) / 1000)

    if (task.lastRun >= todayStart) {
      return <Badge variant="default">已完成</Badge>
    }
    return <Badge variant="secondary">待执行</Badge>
  }

  const parseTaskResults = (status: string | null) => {
    if (!status) return []
    try {
      return JSON.parse(status)
    } catch {
      return []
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
          <h1 className="text-3xl font-bold">用户成长任务</h1>
          <p className="mt-2 text-muted-foreground">自动完成贴吧用户成长任务，获取经验值升级</p>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            系统会自动完成每日签到、浏览帖子等成长任务。定时任务每天自动执行。
          </AlertDescription>
        </Alert>

        {/* 统计卡片 */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总任务数</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalTasks || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">今日已完成</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats?.todayCompleted || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">待执行</CardTitle>
              <Clock className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats?.todayPending || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* 设置 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>任务设置</CardTitle>
                <CardDescription>配置成长任务执行选项</CardDescription>
              </div>
              <Button onClick={() => setShowSettings(!showSettings)} variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                {showSettings ? "取消" : "设置"}
              </Button>
            </div>
          </CardHeader>
          {showSettings && (
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>仅签到模式</Label>
                    <p className="text-sm text-muted-foreground">只执行每日签到任务，跳过其他任务</p>
                  </div>
                  <Switch
                    checked={options.signOnly}
                    onCheckedChange={(checked) => setOptions({ ...options, signOnly: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>跳过图标任务</Label>
                    <p className="text-sm text-muted-foreground">不执行图标印章收集任务</p>
                  </div>
                  <Switch
                    checked={options.breakIconTasks}
                    onCheckedChange={(checked) => setOptions({ ...options, breakIconTasks: checked })}
                  />
                </div>

                <Button onClick={handleSaveSettings} disabled={settingsLoading}>
                  {settingsLoading ? "保存中..." : "保存设置"}
                </Button>
              </div>
            </CardContent>
          )}
        </Card>

        {/* 添加任务 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>添加成长任务</CardTitle>
                <CardDescription>为百度账号添加成长任务</CardDescription>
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
                  <Label htmlFor="account">选择账号</Label>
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
            <CardDescription>所有成长任务</CardDescription>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">暂无任务</div>
            ) : (
              <div className="space-y-4">
                {tasks.map((task) => {
                  const results = parseTaskResults(task.status)
                  return (
                    <div key={task.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{task.account.name || `账号 ${task.accountId}`}</span>
                          {getStatusBadge(task)}
                        </div>
                        {task.lastRun > 0 && (
                          <div className="text-xs text-muted-foreground">
                            最后执行: {new Date(task.lastRun * 1000).toLocaleString()}
                          </div>
                        )}
                        {results.length > 0 && (
                          <div className="text-xs text-muted-foreground">
                            最近结果: 成功{results.filter((r: any) => r.status === 1).length}个, 失败
                            {results.filter((r: any) => r.status === 0).length}个
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleExecute(task.id)}
                          disabled={executing === task.id}
                        >
                          <Play className="h-4 w-4 mr-1" />
                          {executing === task.id ? "执行中..." : "立即执行"}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(task.id)}
                          disabled={deleting === task.id}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          {deleting === task.id ? "删除中..." : "删除"}
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AuthLayout>
  )
}

