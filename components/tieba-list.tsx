"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CheckCircle2, XCircle, Clock, EyeOff, Eye } from "lucide-react"

interface Tieba {
  id: number
  name: string
  fid: number
  ignored: boolean
  status: number
  latestDay: number
  lastError: string | null
  account: {
    id: number
    name: string
  }
}

interface TiebaListProps {
  tiebas: Tieba[]
  onToggleIgnore: (id: number) => Promise<void>
}

export function TiebaList({ tiebas, onToggleIgnore }: TiebaListProps) {
  const getStatusBadge = (tieba: Tieba) => {
    if (tieba.ignored) {
      return (
        <Badge variant="secondary" className="gap-1">
          <EyeOff className="h-3 w-3" />
          已忽略
        </Badge>
      )
    }

    const today = new Date().getDate()
    if (tieba.latestDay === today && tieba.status === 1) {
      return (
        <Badge variant="default" className="gap-1 bg-green-600">
          <CheckCircle2 className="h-3 w-3" />
          已签到
        </Badge>
      )
    }

    if (tieba.status === 2) {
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
        待签到
      </Badge>
    )
  }

  if (!tiebas || tiebas.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <p className="text-muted-foreground">暂无贴吧</p>
          <p className="text-sm text-muted-foreground mt-2">请刷新贴吧列表或手动添加</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>贴吧名称</TableHead>
              <TableHead>所属账号</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>错误信息</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tiebas.map((tieba, index) => (
              <TableRow key={tieba.id}>
                <TableCell className="font-medium">{index + 1}</TableCell>
                <TableCell className="font-medium">{tieba.name}</TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {tieba.account.name || `账号 ${tieba.account.id}`}
                </TableCell>
                <TableCell>{getStatusBadge(tieba)}</TableCell>
                <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                  {tieba.lastError || "-"}
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => onToggleIgnore(tieba.id)} className="gap-1">
                    {tieba.ignored ? (
                      <>
                        <Eye className="h-3 w-3" />
                        取消忽略
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" />
                        忽略
                      </>
                    )}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
