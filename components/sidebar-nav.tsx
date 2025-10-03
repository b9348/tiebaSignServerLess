"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  navigationSections,
  filterNavSections,
  type NavItem,
} from "@/lib/navigation-config"
import { ExternalLink } from "lucide-react"

/**
 * 侧边栏导航组件 - 仅在宽屏设备显示
 * 类似PHP版本的侧边栏，提供快速访问所有功能
 */
export function SidebarNav() {
  const pathname = usePathname()
  const { data: session } = useSession()

  const userRole = session?.user?.role?.toUpperCase() as "USER" | "VIP" | "ADMIN" | undefined

  // 根据用户角色过滤导航分组
  const visibleSections = filterNavSections(navigationSections, userRole)

  // 渲染单个导航项
  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon
    const isActive = pathname === item.href || pathname.startsWith(item.href + "/")

    return (
      <Link
        key={item.href}
        href={item.href}
        target={item.external ? "_blank" : undefined}
        rel={item.external ? "noopener noreferrer" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent",
          isActive ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground"
        )}
      >
        {item.emoji && <span className="text-base">{item.emoji}</span>}
        {Icon && <Icon className="h-4 w-4" />}
        <span className="flex-1">{item.label}</span>
        {item.badge && (
          <Badge variant="secondary" className="text-xs">
            {item.badge}
          </Badge>
        )}
        {item.external && <ExternalLink className="h-3 w-3" />}
      </Link>
    )
  }

  return (
    <aside className="hidden lg:block w-64 border-r border-border bg-card/50 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
      <nav className="p-4 space-y-6">
        {visibleSections.map((section, index) => (
          <div key={section.id}>
            {index > 0 && <Separator className="my-4" />}
            <div className="space-y-1">
              <h3 className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {section.icon && <section.icon className="h-3 w-3" />}
                {section.label}
              </h3>
              <div className="space-y-1">
                {section.items.map((item) => renderNavItem(item))}
              </div>
            </div>
          </div>
        ))}

        {/* 系统信息 */}
        <div className="pt-4">
          <Separator className="mb-4" />
          <div className="px-3 py-2 text-xs text-muted-foreground space-y-1">
            <div className="flex items-center justify-between">
              <span>版本</span>
              <span className="font-mono">v2.0.0</span>
            </div>
            <div className="flex items-center justify-between">
              <span>用户</span>
              <Badge variant={userRole === "ADMIN" ? "destructive" : "secondary"} className="text-xs">
                {userRole === "ADMIN" ? "管理员" : userRole === "VIP" ? "VIP" : "普通"}
              </Badge>
            </div>
          </div>
        </div>
      </nav>
    </aside>
  )
}

