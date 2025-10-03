"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut, useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { User, LogOut, Settings, Shield, Puzzle } from "lucide-react"
import { cn } from "@/lib/utils"

export function Navbar() {
  const pathname = usePathname()
  const { data: session } = useSession()

  const navItems = [
    { href: "/dashboard", label: "仪表盘" },
    { href: "/baidu-accounts", label: "百度账号" },
    { href: "/tieba", label: "贴吧管理" },
  ]

  const pluginItems = [
    { href: "/plugins/lottery", label: "🎰 知道商城抽奖" },
    { href: "/plugins/rank", label: "🏆 名人堂助攻" },
    { href: "/plugins/ban", label: "🚫 云封禁 [吧务]" },
    { href: "/plugins/review", label: "🔍 云审查 [吧务]" },
  ]

  const adminItems = [
    { href: "/admin", label: "系统概览" },
    { href: "/admin/users", label: "用户管理" },
    { href: "/admin/cron", label: "定时任务" },
    { href: "/admin/settings", label: "系统设置" },
  ]

  const isAdmin = session?.user?.role === "admin"

  return (
    <nav className="border-b border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="text-xl font-bold text-foreground">
              贴吧签到系统
            </Link>
            <div className="hidden md:flex md:gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    pathname === item.href
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className={cn("gap-2", pathname.startsWith("/plugins") && "bg-accent text-accent-foreground")}
                  >
                    <Puzzle className="h-4 w-4" />
                    插件功能
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {pluginItems.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link href={item.href}>{item.label}</Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              {isAdmin && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className={cn("gap-2", pathname.startsWith("/admin") && "bg-accent text-accent-foreground")}
                    >
                      <Shield className="h-4 w-4" />
                      管理后台
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    {adminItems.map((item) => (
                      <DropdownMenuItem key={item.href} asChild>
                        <Link href={item.href}>{item.label}</Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {session?.user && (
              <>
                <div className="hidden text-sm md:block">
                  <div className="font-medium text-foreground">{session.user.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {session.user.role === "admin" ? "管理员" : session.user.role === "vip" ? "VIP用户" : "普通用户"}
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>我的账户</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/settings">
                        <Settings className="mr-2 h-4 w-4" />
                        设置
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/auth/login" })}>
                      <LogOut className="mr-2 h-4 w-4" />
                      退出登录
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
