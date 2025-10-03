"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Trash2, Play, RotateCcw } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

interface Task {
  id: number
  status: number
  createdAt: Date
  updatedAt?: Date
  [key: string]: any
}

interface TaskListProps<T extends Task> {
  title: string
  description?: string
  tasks: T[]
  onDelete?: (taskId: number) => Promise<void>
  onExecute?: (taskId: number) => Promise<void>
  onReset?: (taskId: number) => Promise<void>
  renderTaskInfo: (task: T) => React.ReactNode
  getStatusBadge: (status: number) => { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
  emptyMessage?: string
  showActions?: boolean
}

export function TaskList<T extends Task>({
  title,
  description,
  tasks,
  onDelete,
  onExecute,
  onReset,
  renderTaskInfo,
  getStatusBadge,
  emptyMessage = "暂无任务",
  showActions = true,
}: TaskListProps<T>) {
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [loading, setLoading] = useState<number | null>(null)
  const { toast } = useToast()

  const handleDelete = async () => {
    if (!deleteId || !onDelete) return

    setLoading(deleteId)
    try {
      await onDelete(deleteId)
      toast({
        title: "删除成功",
        description: "任务已删除",
      })
    } catch (error) {
      toast({
        title: "删除失败",
        description: error instanceof Error ? error.message : "未知错误",
        variant: "destructive",
      })
    } finally {
      setLoading(null)
      setDeleteId(null)
    }
  }

  const handleExecute = async (taskId: number) => {
    if (!onExecute) return

    setLoading(taskId)
    try {
      await onExecute(taskId)
      toast({
        title: "执行成功",
        description: "任务已执行",
      })
    } catch (error) {
      toast({
        title: "执行失败",
        description: error instanceof Error ? error.message : "未知错误",
        variant: "destructive",
      })
    } finally {
      setLoading(null)
    }
  }

  const handleReset = async (taskId: number) => {
    if (!onReset) return

    setLoading(taskId)
    try {
      await onReset(taskId)
      toast({
        title: "重置成功",
        description: "任务状态已重置",
      })
    } catch (error) {
      toast({
        title: "重置失败",
        description: error instanceof Error ? error.message : "未知错误",
        variant: "destructive",
      })
    } finally {
      setLoading(null)
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">{emptyMessage}</p>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => {
                const statusBadge = getStatusBadge(task.status)
                return (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex-1 space-y-2">
                      {renderTaskInfo(task)}
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
                        <span>创建于 {new Date(task.createdAt).toLocaleString("zh-CN")}</span>
                      </div>
                    </div>

                    {showActions && (
                      <div className="flex items-center gap-2 ml-4">
                        {onExecute && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleExecute(task.id)}
                            disabled={loading === task.id}
                          >
                            <Play className="h-4 w-4 mr-1" />
                            执行
                          </Button>
                        )}
                        {onReset && task.status !== 0 && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReset(task.id)}
                            disabled={loading === task.id}
                          >
                            <RotateCcw className="h-4 w-4 mr-1" />
                            重置
                          </Button>
                        )}
                        {onDelete && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setDeleteId(task.id)}
                            disabled={loading === task.id}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>此操作无法撤销，确定要删除这个任务吗？</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

