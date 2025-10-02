"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trash2, Edit } from "lucide-react"

interface User {
  id: number
  name: string
  email: string
  role: string
  createdAt: Date
  _count: {
    baiduAccounts: number
    tiebas: number
  }
}

interface UserTableProps {
  users: User[]
  onEdit: (user: User) => void
  onDelete: (id: number) => void
}

export function UserTable({ users, onEdit, onDelete }: UserTableProps) {
  const getRoleBadge = (role: string) => {
    if (role === "ADMIN") {
      return <Badge variant="destructive">管理员</Badge>
    }
    if (role === "VIP") {
      return <Badge variant="default">VIP</Badge>
    }
    return <Badge variant="secondary">普通用户</Badge>
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>用户名</TableHead>
          <TableHead>邮箱</TableHead>
          <TableHead>角色</TableHead>
          <TableHead>百度账号</TableHead>
          <TableHead>贴吧数</TableHead>
          <TableHead>注册时间</TableHead>
          <TableHead className="text-right">操作</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell className="font-medium">{user.id}</TableCell>
            <TableCell>{user.name}</TableCell>
            <TableCell className="text-muted-foreground">{user.email}</TableCell>
            <TableCell>{getRoleBadge(user.role)}</TableCell>
            <TableCell>{user._count.baiduAccounts}</TableCell>
            <TableCell>{user._count.tiebas}</TableCell>
            <TableCell className="text-muted-foreground text-sm">
              {new Date(user.createdAt).toLocaleDateString("zh-CN")}
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => onEdit(user)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onDelete(user.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
