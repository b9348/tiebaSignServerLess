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
import { Badge } from "@/components/ui/badge"
import { User, LogOut, Menu, ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  navigationSections,
  filterNavSections,
  type NavItem,
  type NavSection,
} from "@/lib/navigation-config"

export function Navbar() {
  const pathname = usePathname()
  const { data: session } = useSession()

  const userRole = session?.user?.role?.toUpperCase() as "USER" | "VIP" | "ADMIN" | undefined

  // 根据用户角色过滤导航分组
  const visibleSections = filterNavSections(navigationSections, userRole)

  // 获取核心导航项（顶部直接显示）
  const coreSection = visibleSections.find((s) => s.id === "core")
  const coreItems = coreSection?.items.slice(0, 3) || [] // 只显示前3个

  // 渲染导航项
  const renderNavItem = (item: NavItem, inDropdown = false) => {
    const Icon = item.icon
    const content = (
      <>
        {item.emoji && <span className="mr-1">{item.emoji}</span>}
        {Icon && <Icon className="h-4 w-4 mr-2" />}
        <span>{item.label}</span>
        {item.badge && (
          <Badge variant="secondary" className="ml-2 text-xs">
            {item.badge}
          </Badge>
        )}
        {item.external && <ExternalLink className="h-3 w-3 ml-1" />}
      </>
    )

    if (inDropdown) {
      return (
        <DropdownMenuItem key={item.href} asChild>
          <Link
            href={item.href}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noopener noreferrer" : undefined}
          >
            {content}
          </Link>
        </DropdownMenuItem>
      )
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        target={item.external ? "_blank" : undefined}
        rel={item.external ? "noopener noreferrer" : undefined}
        className={cn(
          "rounded-md px-3 py-2 text-sm font-medium transition-colors flex items-center",
          pathname === item.href
            ? "bg-accent text-accent-foreground"
            : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
        )}
      >
        {content}
      </Link>
    )
  }

  // 渲染下拉菜单分组
  const renderDropdownSection = (section: NavSection) => {
    const SectionIcon = section.icon

    return (
      <DropdownMenu key={section.id}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className={cn(
              "gap-2",
              section.items.some((item) => pathname.startsWith(item.href.split("?")[0])) &&
                "bg-accent text-accent-foreground"
            )}
          >
            {SectionIcon && <SectionIcon className="h-4 w-4" />}
            {section.label}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel>{section.label}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {section.items.map((item) => renderNavItem(item, true))}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <nav className="border-b border-border bg-card sticky top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo and Main Navigation */}
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-xl font-bold text-foreground flex items-center gap-2">
              <span className="text-2xl">📮</span>
              <span className="hidden sm:inline">贴吧签到系统</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex lg:gap-1">
              {/* Core Items - Direct Links */}
              {coreItems.map((item) => renderNavItem(item))}

              {/* Other Sections - Dropdown Menus */}
              {visibleSections
                .filter((s) => s.id !== "core")
                .map((section) => renderDropdownSection(section))}
            </div>
          </div>

          {/* Right Side - User Menu */}
          <div className="flex items-center gap-2">
            {/* Mobile Menu */}
            <div className="lg:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  {visibleSections.map((section) => (
                    <div key={section.id}>
                      <DropdownMenuLabel className="flex items-center gap-2">
                        {section.icon && <section.icon className="h-4 w-4" />}
                        {section.label}
                      </DropdownMenuLabel>
                      {section.items.map((item) => renderNavItem(item, true))}
                      <DropdownMenuSeparator />
                    </div>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* User Profile Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <User className="h-5 w-5" />
                  {userRole && userRole !== "USER" && (
                    <Badge
                      variant={userRole === "ADMIN" ? "destructive" : "default"}
                      className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px]"
                    >
                      {userRole === "ADMIN" ? "A" : "V"}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{session?.user?.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{session?.user?.email}</p>
                    {userRole && (
                      <Badge variant={userRole === "ADMIN" ? "destructive" : "secondary"} className="w-fit mt-1">
                        {userRole === "ADMIN" ? "管理员" : userRole === "VIP" ? "VIP用户" : "普通用户"}
                      </Badge>
                    )}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/auth/login" })}>
                  <LogOut className="mr-2 h-4 w-4" />
                  退出登录
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  )
}
