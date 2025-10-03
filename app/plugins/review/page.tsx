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
import { Info, AlertTriangle, Eye, FileText, Activity, Plus, Trash2, Play, ToggleLeft, ToggleRight } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface ReviewRule {
  id: number
  accountId: number
  tiebaName: string
  tiebaFid: number
  keyword: string
  action: string
  enabled: boolean
  createdAt: string
}

interface ReviewLog {
  id: number
  ruleId: number
  tiebaName: string
  threadId: string
  postId: string
  content: string
  action: string
  result: string
  createdAt: string
}

interface ReviewStats {
  totalRules: number
  enabledRules: number
  totalLogs: number
  todayLogs: number
}

interface BaiduAccount {
  id: number
  name: string
}

export default function ReviewPage() {
  const [rules, setRules] = useState<ReviewRule[]>([])
  const [logs, setLogs] = useState<ReviewLog[]>([])
  const [stats, setStats] = useState<ReviewStats | null>(null)
  const [accounts, setAccounts] = useState<BaiduAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [executing, setExecuting] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<number | null>(null)
  const [toggling, setToggling] = useState<number | null>(null)

  // 添加规则表单
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedAccountId, setSelectedAccountId] = useState<string>("")
  const [tiebaName, setTiebaName] = useState("")
  const [tiebaFid, setTiebaFid] = useState("")
  const [keyword, setKeyword] = useState("")
  const [action, setAction] = useState<string>("delete")
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    fetchData()
    fetchAccounts()
  }, [])

  const fetchData = async () => {
    try {
      const response = await fetch("/api/review")
      if (!response.ok) throw new Error("获取数据失败")
      const data = await response.json()
      setRules(data.rules || [])
      setLogs(data.logs || [])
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

  const handleAddRule = async () => {
    if (!selectedAccountId || !tiebaName.trim() || !tiebaFid.trim() || !keyword.trim()) {
      toast({
        variant: "destructive",
        description: "请填写完整信息",
      })
      return
    }

    setAdding(true)
    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: parseInt(selectedAccountId),
          tiebaName: tiebaName.trim(),
          tiebaFid: parseInt(tiebaFid),
          keyword: keyword.trim(),
          action,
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
      setKeyword("")
      setAction("delete")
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

  const handleToggleRule = async (ruleId: number, enabled: boolean) => {
    setToggling(ruleId)
    try {
      const response = await fetch(`/api/review/${ruleId}/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !enabled }),
      })

      if (!response.ok) throw new Error("切换失败")

      toast({
        description: enabled ? "已禁用规则" : "已启用规则",
      })
      fetchData()
    } catch (error) {
      toast({
        variant: "destructive",
        description: "切换失败",
      })
    } finally {
      setToggling(null)
    }
  }

  const handleExecute = async (ruleId: number) => {
    setExecuting(ruleId)
    try {
      const response = await fetch(`/api/review/${ruleId}/execute`, {
        method: "POST",
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "执行失败")
      }

      toast({
        description: `${data.message}，处理${data.processedCount}个帖子，执行${data.actionCount}次操作`,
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

  const handleDelete = async (ruleId: number) => {
    if (!confirm("确定要删除这个规则吗？")) return

    setDeleting(ruleId)
    try {
      const response = await fetch(`/api/review/${ruleId}`, {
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

  const getActionBadge = (action: string) => {
    switch (action) {
      case "delete":
        return <Badge variant="destructive">删除</Badge>
      case "hide":
        return <Badge variant="secondary">隐藏</Badge>
      case "ban":
        return <Badge variant="default">封禁</Badge>
      default:
        return <Badge variant="outline">{action}</Badge>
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
          <h1 className="text-3xl font-bold">云审查 [吧务专用]</h1>
          <p className="mt-2 text-muted-foreground">自动审查违规内容，需要吧务权限</p>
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
            定时任务每4小时自动执行一次，检查贴吧内容并根据规则执行相应操作。
          </AlertDescription>
        </Alert>

        {/* 统计卡片 */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总规则数</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalRules || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">启用规则</CardTitle>
              <Activity className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats?.enabledRules || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总日志数</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalLogs || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">今日处理</CardTitle>
              <Activity className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats?.todayLogs || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* 添加规则 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>添加审查规则</CardTitle>
                <CardDescription>设置关键词和处理动作</CardDescription>
              </div>
              <Button onClick={() => setShowAddForm(!showAddForm)}>
                <Plus className="h-4 w-4 mr-2" />
                {showAddForm ? "取消" : "添加规则"}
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
                  <Label htmlFor="keyword">关键词</Label>
                  <Input
                    id="keyword"
                    placeholder="需要审查的关键词"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="action">处理动作</Label>
                  <Select value={action} onValueChange={setAction}>
                    <SelectTrigger id="action">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="delete">删除帖子</SelectItem>
                      <SelectItem value="hide">隐藏帖子</SelectItem>
                      <SelectItem value="ban">封禁用户（暂未实现）</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button onClick={handleAddRule} disabled={adding}>
                  {adding ? "添加中..." : "确认添加"}
                </Button>
              </div>
            </CardContent>
          )}
        </Card>

        {/* 规则列表 */}
        <Card>
          <CardHeader>
            <CardTitle>审查规则</CardTitle>
            <CardDescription>所有审查规则</CardDescription>
          </CardHeader>
          <CardContent>
            {rules.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">暂无规则</div>
            ) : (
              <div className="space-y-4">
                {rules.map((rule) => (
                  <div key={rule.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{rule.tiebaName}吧</span>
                        {getActionBadge(rule.action)}
                        {rule.enabled ? (
                          <Badge variant="default">已启用</Badge>
                        ) : (
                          <Badge variant="secondary">已禁用</Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        关键词: {rule.keyword} | 账号ID: {rule.accountId}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        创建时间：{new Date(rule.createdAt).toLocaleString("zh-CN")}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleRule(rule.id, rule.enabled)}
                        disabled={toggling === rule.id}
                      >
                        {rule.enabled ? (
                          <ToggleRight className="h-4 w-4" />
                        ) : (
                          <ToggleLeft className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleExecute(rule.id)}
                        disabled={executing === rule.id || !rule.enabled}
                      >
                        {executing === rule.id ? "执行中..." : <Play className="h-4 w-4" />}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(rule.id)}
                        disabled={deleting === rule.id}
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

        {/* 审查日志 */}
        <Card>
          <CardHeader>
            <CardTitle>审查日志</CardTitle>
            <CardDescription>最近的审查记录</CardDescription>
          </CardHeader>
          <CardContent>
            {logs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">暂无日志</div>
            ) : (
              <div className="space-y-4">
                {logs.map((log) => (
                  <div key={log.id} className="border-b pb-4 last:border-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium">{log.tiebaName}吧</span>
                      {getActionBadge(log.action)}
                    </div>
                    <div className="text-sm text-muted-foreground mb-1">
                      帖子ID: {log.threadId} | 回复ID: {log.postId}
                    </div>
                    <div className="text-sm bg-muted p-2 rounded mb-1">
                      内容: {log.content.substring(0, 100)}
                      {log.content.length > 100 && "..."}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      结果: {log.result}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(log.createdAt).toLocaleString("zh-CN")}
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
                  <li>仅对有权限的贴吧生效</li>
                  <li>需要配置审查规则</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AuthLayout>
  )
}

