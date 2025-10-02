"use client"

import { useState } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trash2, User } from "lucide-react"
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
import { useToast } from "@/components/ui/use-toast"

interface BaiduAccount {
  id: number
  bduss: string
  stoken: string | null
  name: string
  portrait: string
  createdAt: string
}

interface AccountListProps {
  accounts: BaiduAccount[]
  onDelete: (id: number) => Promise<string | undefined>
}

export function AccountList({ accounts, onDelete }: AccountListProps) {
  const { toast } = useToast()
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteId) return

    setIsDeleting(true)
    try {
      const message = await onDelete(deleteId)
      toast({
        description: message || "删除成功",
      })
      setDeleteId(null)
    } catch (error) {
      toast({
        variant: "destructive",
        description: error instanceof Error ? error.message : "删除账号时发生错误",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  if (accounts.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <User className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">暂无百度账号</p>
          <p className="text-sm text-muted-foreground mt-2">请使用扫码绑定或手动绑定添加账号</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="grid gap-4">
        {accounts.map((account, index) => (
          <Card key={account.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{account.name || `百度账号 ${index + 1}`}</CardTitle>
                    <CardDescription className="text-xs">ID: {account.id}</CardDescription>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setDeleteId(account.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Portrait:</span>
                  <Badge variant="secondary" className="font-mono text-xs">
                    {account.portrait || "未设置"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">BDUSS:</span>
                  <code className="text-xs bg-muted px-2 py-1 rounded">{account.bduss.substring(0, 20)}...</code>
                </div>
                {account.stoken && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">STOKEN:</span>
                    <code className="text-xs bg-muted px-2 py-1 rounded">{account.stoken.substring(0, 20)}...</code>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              删除百度账号将同时删除该账号下的所有贴吧数据。此操作不可恢复。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className={buttonVariants({ variant: "destructive" })}
            >
              {isDeleting ? "删除中..." : "确认删除"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
