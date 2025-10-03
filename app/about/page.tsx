import { AuthLayout } from "@/components/auth-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Shield, Code, Heart, Users, Zap, Lock, Globe, Github } from "lucide-react"

export default function AboutPage() {
  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-5xl">📮</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold">贴吧云签到系统</h1>
          <p className="text-xl text-muted-foreground">Tieba Cloud Sign-in System</p>
          <div className="flex items-center justify-center gap-2">
            <Badge variant="outline" className="text-base px-4 py-1">
              v2.0.0
            </Badge>
            <Badge variant="secondary" className="text-base px-4 py-1">
              Next.js 15
            </Badge>
          </div>
        </div>

        <Separator />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                安全可靠
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              采用现代化的安全架构，密码加密存储，数据传输加密，严格的权限控制，保护您的账号安全。
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                高效稳定
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              基于Next.js 15和Vercel无服务器架构，全球CDN加速，自动扩容，保证服务稳定高效运行。
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="h-5 w-5 text-primary" />
                现代化技术
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              使用React 19、TypeScript、Tailwind CSS v4等最新技术栈，提供流畅的用户体验。
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                多用户支持
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              支持多用户注册使用，角色权限管理，VIP用户享有更高配额，满足不同需求。
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-primary" />
                数据隔离
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              用户数据完全隔离，严格的访问控制，确保您的数据只有您自己可以访问。
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                云端部署
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              部署在Vercel云平台，无需自己维护服务器，自动备份，随时随地访问。
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>核心功能</CardTitle>
            <CardDescription>系统提供的主要功能模块</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <h4 className="font-medium">基础功能</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• 用户注册和登录</li>
                  <li>• 多百度账号管理</li>
                  <li>• 贴吧列表管理</li>
                  <li>• 自动签到和手动签到</li>
                  <li>• 签到日志和统计</li>
                  <li>• 定时任务管理</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">插件功能</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• 知道商城抽奖</li>
                  <li>• 名人堂助攻</li>
                  <li>• 云封禁（吧务）</li>
                  <li>• 云审查（吧务）</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">管理功能</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• 系统概览</li>
                  <li>• 用户管理</li>
                  <li>• 定时任务</li>
                  <li>• 系统设置</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">个性化</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• 个人设置</li>
                  <li>• 通知偏好</li>
                  <li>• 主题切换</li>
                  <li>• 语言选择</li>
                  <li>• 密码修改</li>
                  <li>• 账号安全</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>技术栈</CardTitle>
            <CardDescription>系统使用的技术和框架</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <h4 className="font-medium">前端框架</h4>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">Next.js 15</Badge>
                  <Badge variant="secondary">React 19</Badge>
                  <Badge variant="secondary">TypeScript</Badge>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">UI组件</h4>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">Tailwind CSS v4</Badge>
                  <Badge variant="secondary">shadcn/ui</Badge>
                  <Badge variant="secondary">Radix UI</Badge>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">数据库</h4>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">MySQL</Badge>
                  <Badge variant="secondary">Prisma ORM</Badge>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">认证</h4>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">NextAuth.js</Badge>
                  <Badge variant="secondary">bcryptjs</Badge>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">表单验证</h4>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">React Hook Form</Badge>
                  <Badge variant="secondary">Zod</Badge>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">部署平台</h4>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">Vercel</Badge>
                  <Badge variant="secondary">Serverless</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-500" />
              致谢
            </CardTitle>
            <CardDescription>感谢以下项目和贡献者</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">原始项目</h4>
              <p className="text-sm text-muted-foreground">
                本项目基于{" "}
                <a
                  href="https://github.com/MoeNetwork/Tieba-Cloud-Sign"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline inline-flex items-center gap-1"
                >
                  Tieba-Cloud-Sign (PHP版本)
                  <Github className="h-3 w-3" />
                </a>{" "}
                重构，使用现代化技术栈实现。
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">开源协议</h4>
              <p className="text-sm text-muted-foreground">
                本项目采用 GPL v3 开源协议，欢迎贡献代码和提出建议。
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">联系方式</h4>
              <p className="text-sm text-muted-foreground">
                如有问题或建议，请访问{" "}
                <a
                  href="https://github.com/MoeNetwork/Tieba-Cloud-Sign/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  GitHub Issues
                </a>
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-muted-foreground">
          <p>© 2025 贴吧云签到系统 v2.0.0</p>
          <p className="mt-1">Made with ❤️ using Next.js and Vercel</p>
        </div>
      </div>
    </AuthLayout>
  )
}

