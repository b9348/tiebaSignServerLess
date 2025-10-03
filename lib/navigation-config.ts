/**
 * 导航配置系统
 * 提供类似PHP版本的钩子机制，支持插件动态注册菜单项
 */

import {
  Home,
  Settings,
  Link as LinkIcon,
  Calendar,
  Shield,
  Users,
  Clock,
  Cog,
  BarChart3,
  Puzzle,
  HelpCircle,
  Github,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  href: string
  label: string
  icon?: LucideIcon
  emoji?: string
  badge?: string
  description?: string
  roles?: ("USER" | "VIP" | "ADMIN")[]
  external?: boolean
}

export interface NavSection {
  id: string
  label: string
  icon?: LucideIcon
  items: NavItem[]
  roles?: ("USER" | "VIP" | "ADMIN")[]
}

/**
 * 核心功能菜单 - 所有登录用户可见
 */
export const coreNavItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "首页",
    icon: Home,
    description: "查看签到统计和概览",
  },
  {
    href: "/settings",
    label: "个人设置",
    icon: Settings,
    description: "修改个人信息和偏好",
  },
  {
    href: "/baidu-accounts",
    label: "百度账号管理",
    icon: LinkIcon,
    description: "绑定和管理百度账号",
  },
  {
    href: "/tieba",
    label: "云签到设置和日志",
    icon: Calendar,
    description: "管理贴吧和查看签到日志",
  },
]

/**
 * 插件功能菜单 - 根据用户角色显示
 * 只包含已实现的插件
 */
export const pluginNavItems: NavItem[] = [
  {
    href: "/plugins/lottery",
    label: "知道商城抽奖",
    emoji: "🎰",
    description: "每日自动抽奖，最多2次",
  },
  {
    href: "/plugins/growth",
    label: "用户成长任务",
    emoji: "📈",
    description: "自动完成成长任务，获取经验值",
  },
  {
    href: "/plugins/rank",
    label: "名人堂助攻",
    emoji: "🏆",
    description: "为贴吧名人堂助攻",
  },
  {
    href: "/plugins/ban",
    label: "云封禁",
    emoji: "🚫",
    badge: "吧务",
    description: "批量封禁指定用户",
  },
  {
    href: "/plugins/review",
    label: "云审查",
    emoji: "🔍",
    badge: "吧务",
    description: "自动审查违规内容",
  },
]

/**
 * 管理员菜单 - 仅管理员可见
 * 只包含已实现的功能
 */
export const adminNavItems: NavItem[] = [
  {
    href: "/admin",
    label: "系统概览",
    icon: BarChart3,
    description: "查看系统统计信息",
    roles: ["ADMIN"],
  },
  {
    href: "/admin/users",
    label: "用户管理",
    icon: Users,
    description: "管理用户账号",
    roles: ["ADMIN"],
  },
  {
    href: "/admin/cron",
    label: "定时任务",
    icon: Clock,
    description: "管理计划任务",
    roles: ["ADMIN"],
  },
  {
    href: "/admin/settings",
    label: "系统设置",
    icon: Cog,
    description: "系统全局设置",
    roles: ["ADMIN"],
  },
]

/**
 * 帮助和关于菜单
 */
export const helpNavItems: NavItem[] = [
  {
    href: "/help",
    label: "使用帮助",
    icon: HelpCircle,
    description: "查看使用文档",
  },
  {
    href: "https://github.com/MoeNetwork/Tieba-Cloud-Sign",
    label: "问题反馈",
    icon: Github,
    description: "报告问题和建议",
    external: true,
  },
  {
    href: "/about",
    label: "关于系统",
    icon: Shield,
    description: "系统信息和版本",
  },
]

/**
 * 导航分组配置
 */
export const navigationSections: NavSection[] = [
  {
    id: "core",
    label: "功能菜单",
    icon: Home,
    items: coreNavItems,
  },
  {
    id: "plugins",
    label: "插件功能",
    icon: Puzzle,
    items: pluginNavItems,
  },
  {
    id: "admin",
    label: "管理菜单",
    icon: Shield,
    items: adminNavItems,
    roles: ["ADMIN"],
  },
  {
    id: "help",
    label: "帮助",
    icon: HelpCircle,
    items: helpNavItems,
  },
]

/**
 * 侧边栏导航配置 - 用于宽屏设备
 */
export const sidebarNavItems = [
  ...coreNavItems,
  ...pluginNavItems.slice(0, 4), // 只显示主要插件
]

/**
 * 检查用户是否有权限访问某个导航项
 */
export function hasNavPermission(
  item: NavItem | NavSection,
  userRole?: "USER" | "VIP" | "ADMIN"
): boolean {
  if (!item.roles || item.roles.length === 0) {
    return true
  }

  if (!userRole) {
    return false
  }

  // ADMIN 可以访问所有内容
  if (userRole === "ADMIN") {
    return true
  }

  // VIP 可以访问 USER 和 VIP 的内容
  if (userRole === "VIP") {
    return item.roles.includes("VIP") || item.roles.includes("USER")
  }

  // USER 只能访问 USER 的内容
  return item.roles.includes("USER")
}

/**
 * 根据用户角色过滤导航项
 */
export function filterNavItems(
  items: NavItem[],
  userRole?: "USER" | "VIP" | "ADMIN"
): NavItem[] {
  return items.filter((item) => hasNavPermission(item, userRole))
}

/**
 * 根据用户角色过滤导航分组
 */
export function filterNavSections(
  sections: NavSection[],
  userRole?: "USER" | "VIP" | "ADMIN"
): NavSection[] {
  return sections
    .filter((section) => hasNavPermission(section, userRole))
    .map((section) => ({
      ...section,
      items: filterNavItems(section.items, userRole),
    }))
    .filter((section) => section.items.length > 0)
}

/**
 * 插件钩子系统 - 允许动态注册导航项
 */
class NavigationHooks {
  private hooks: Map<string, NavItem[]> = new Map()

  /**
   * 注册导航项到指定钩子
   */
  addNavItem(hookId: string, item: NavItem) {
    const items = this.hooks.get(hookId) || []
    items.push(item)
    this.hooks.set(hookId, items)
  }

  /**
   * 获取指定钩子的所有导航项
   */
  getNavItems(hookId: string): NavItem[] {
    return this.hooks.get(hookId) || []
  }

  /**
   * 清空指定钩子
   */
  clearHook(hookId: string) {
    this.hooks.delete(hookId)
  }

  /**
   * 清空所有钩子
   */
  clearAll() {
    this.hooks.clear()
  }
}

export const navigationHooks = new NavigationHooks()

