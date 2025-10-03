"use client"

import { useState, useEffect } from "react"
import { AuthLayout } from "@/components/auth-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Info, Trophy, CheckCircle2, XCircle, Clock, Plus, Trash2 } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface RankTask {
  id: number
  accountId: number
  tiebaName: string
  tiebaFid: string
  nid: string
  status: number
  lastRun: number
  createdAt: string
}

interface RankStats {
  totalTasks: number
  pendingTasks: number
  successTasks: number
  failedTasks: number
}

interface BaiduAccount {
  id: number
  name: string
}

export default function RankPage() {
  const [tasks, setTasks] = useState<RankTask[]>([])
  const [stats, setStats] = useState<RankStats | null>(null)
  const [accounts, setAccounts] = useState<BaiduAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [executing, setExecuting] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<number | null>(null)

  // 添加任务表单
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedAccountId, setSelectedAccountId] = useState<string>("")
  const [tiebaName, setTiebaName] = useState("")
  const [tiebaFid, setTiebaFid] = useState("")
  const [nid, setNid] = useState("")
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    fetchData()
    fetchAccounts()
  }, [])

  const fetchData = async () => {
    try {
      const response = await fetch("/api/rank")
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
    if (!selectedAccountId || !tiebaName.trim() || !tiebaFid.trim() || !nid.trim()) {
      toast({
        variant: "destructive",
        description: "请填写完整信息",
      })
      return
    }

    setAdding(true)
    try {
      const response = await fetch("/api/rank", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: parseInt(selectedAccountId),
          tiebaName: tiebaName.trim(),
          tiebaFid: tiebaFid.trim(),
          nid: nid.trim(),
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
      setNid("")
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
      const response = await fetch(`/api/rank/${taskId}/execute`, {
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
      const response = await fetch(`/api/rank/${taskId}`, {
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
          <h1 className="text-3xl font-bold">名人堂助攻</h1>
          <p className="mt-2 text-muted-foreground">自动为贴吧名人堂助攻，提升贴吧活跃度</p>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            添加贴吧后，系统会自动获取该贴吧的名人堂列表并创建助攻任务。定时任务每天18:00自动执行。
          </AlertDescription>
        </Alert>

        {/* 统计卡片 */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总任务数</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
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
                <CardTitle>添加名人堂任务</CardTitle>
                <CardDescription>手动输入名人堂信息（需要贴吧FID和名人堂NID）</CardDescription>
              </div>
              <Button onClick={() => setShowAddForm(!showAddForm)}>
                <Plus className="h-4 w-4 mr-2" />
                {showAddForm ? "取消" : "添加任务"}
              </Button>
            </div>
          </CardHeader>
          {showAddForm && (
            <CardContent>
              <Alert className="mb-4">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-2 text-sm">
                    <p><strong>如何获取参数：</strong></p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>访问 <a href="http://tieba.baidu.com/celebrity/rankHome" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">贴吧名人堂</a></li>
                      <li>找到想要助攻的名人，点击进入详情页</li>
                      <li>查看URL，格式为：<code className="bg-gray-100 px-1 rounded">tieba.baidu.com/celebrity/npcDetail?forum_id=FID&npc_id=NID</code></li>
                      <li>复制URL中的 <code className="bg-gray-100 px-1 rounded">forum_id</code> (贴吧FID) 和 <code className="bg-gray-100 px-1 rounded">npc_id</code> (名人堂NID)</li>
                    </ol>
                  </div>
                </AlertDescription>
              </Alert>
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
                  <Label htmlFor="fid">贴吧FID (forum_id)</Label>
                  <Input
                    id="fid"
                    placeholder="例如：280050"
                    value={tiebaFid}
                    onChange={(e) => setTiebaFid(e.target.value)}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="nid">名人堂NID (npc_id)</Label>
                  <Input
                    id="nid"
                    placeholder="例如：2257282262"
                    value={nid}
                    onChange={(e) => setNid(e.target.value)}
                  />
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
            <CardDescription>所有名人堂助攻任务</CardDescription>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">暂无任务</div>
            ) : (
              <div className="space-y-4">
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{task.tiebaName}吧</span>
                        {getStatusBadge(task.status)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        账号ID: {task.accountId} | NID: {task.nid}
                      </div>
                      {task.lastRun > 0 && (
                        <div className="text-xs text-muted-foreground">
                          上次执行：{new Date(task.lastRun * 1000).toLocaleString("zh-CN")}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleExecute(task.id)}
                        disabled={executing === task.id}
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

