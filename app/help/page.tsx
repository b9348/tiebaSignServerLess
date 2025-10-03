import { AuthLayout } from "@/components/auth-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { BookOpen, HelpCircle, Lightbulb, AlertTriangle } from "lucide-react"

export default function HelpPage() {
  return (
    <AuthLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BookOpen className="h-8 w-8" />
            使用帮助
          </h1>
          <p className="text-muted-foreground mt-2">贴吧云签到系统使用指南</p>
        </div>

        <Alert>
          <Lightbulb className="h-4 w-4" />
          <AlertDescription>
            如果您在使用过程中遇到问题，请先查看下方常见问题。如仍无法解决，请前往{" "}
            <a
              href="https://github.com/MoeNetwork/Tieba-Cloud-Sign/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              GitHub Issues
            </a>{" "}
            反馈。
          </AlertDescription>
        </Alert>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5" />
                快速开始
              </CardTitle>
              <CardDescription>新用户入门指南</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <Badge>1</Badge> 绑定百度账号
                </h4>
                <p className="text-sm text-muted-foreground">
                  前往"百度账号管理"页面，通过扫码或手动输入BDUSS和STOKEN绑定您的百度账号。
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <Badge>2</Badge> 获取贴吧列表
                </h4>
                <p className="text-sm text-muted-foreground">
                  绑定账号后，系统会自动获取您关注的贴吧列表。您也可以手动添加贴吧。
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium flex items-center gap-2">
                  <Badge>3</Badge> 开始签到
                </h4>
                <p className="text-sm text-muted-foreground">
                  系统会在每天自动为您签到。您也可以在仪表盘点击"手动签到"立即签到。
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                注意事项
              </CardTitle>
              <CardDescription>使用时需要注意的问题</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>• BDUSS和STOKEN是您的百度账号凭证，请妥善保管，不要泄露给他人</p>
              <p>• 定期检查账号状态，如果BDUSS失效需要重新绑定</p>
              <p>• 普通用户最多绑定3个百度账号，VIP用户可绑定10个</p>
              <p>• 签到失败可能是网络问题或账号异常，请查看日志了解详情</p>
              <p>• 使用插件功能（如云封禁）需要相应的贴吧权限</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>常见问题</CardTitle>
            <CardDescription>FAQ - Frequently Asked Questions</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>如何获取BDUSS和STOKEN？</AccordionTrigger>
                <AccordionContent className="space-y-2 text-muted-foreground">
                  <p>方法一：使用扫码绑定（推荐）</p>
                  <p>1. 在"百度账号管理"页面点击"扫码绑定"</p>
                  <p>2. 使用百度APP扫描二维码</p>
                  <p>3. 系统会自动获取BDUSS和STOKEN</p>
                  <br />
                  <p>方法二：手动获取</p>
                  <p>1. 使用浏览器登录百度贴吧</p>
                  <p>2. 按F12打开开发者工具</p>
                  <p>3. 在Application/存储 → Cookies中查找BDUSS和STOKEN</p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2">
                <AccordionTrigger>为什么签到失败？</AccordionTrigger>
                <AccordionContent className="space-y-2 text-muted-foreground">
                  <p>签到失败可能有以下原因：</p>
                  <p>• BDUSS或STOKEN已过期，需要重新绑定账号</p>
                  <p>• 百度服务器繁忙或网络问题，系统会自动重试</p>
                  <p>• 该贴吧已被封禁或不存在</p>
                  <p>• 账号异常，建议检查百度账号状态</p>
                  <p>您可以在"贴吧管理"页面查看详细的签到日志。</p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3">
                <AccordionTrigger>如何升级为VIP用户？</AccordionTrigger>
                <AccordionContent className="space-y-2 text-muted-foreground">
                  <p>VIP用户享有更高的配额和优先级：</p>
                  <p>• 最多绑定10个百度账号（普通用户3个）</p>
                  <p>• 最多管理500个贴吧（普通用户100个）</p>
                  <p>• 优先签到和更快的响应速度</p>
                  <br />
                  <p>请联系系统管理员申请升级VIP权限。</p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4">
                <AccordionTrigger>插件功能如何使用？</AccordionTrigger>
                <AccordionContent className="space-y-2 text-muted-foreground">
                  <p>系统内置4个插件功能：</p>
                  <p>• 知道商城抽奖：自动参与百度知道商城抽奖，每日最多2次</p>
                  <p>• 名人堂助攻：为贴吧名人堂投票助攻，提升贴吧活跃度</p>
                  <p>• 云封禁：吧务批量封禁用户（需要吧务权限）</p>
                  <p>• 云审查：自动审查违规内容（需要吧务权限）</p>
                  <br />
                  <p>在导航栏的"插件功能"菜单中可以访问这些功能。</p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5">
                <AccordionTrigger>定时任务是如何工作的？</AccordionTrigger>
                <AccordionContent className="space-y-2 text-muted-foreground">
                  <p>系统提供以下定时任务：</p>
                  <p>• 每日签到：每天自动为所有用户签到</p>
                  <p>• 重试失败：重新尝试签到失败的贴吧</p>
                  <p>• 刷新贴吧：定期更新用户的贴吧列表</p>
                  <p>• 插件任务：各插件的定时任务</p>
                  <br />
                  <p>管理员可以在"定时任务"页面查看和管理所有任务。</p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-6">
                <AccordionTrigger>数据安全吗？</AccordionTrigger>
                <AccordionContent className="space-y-2 text-muted-foreground">
                  <p>我们非常重视您的数据安全：</p>
                  <p>• 所有密码使用bcrypt加密存储</p>
                  <p>• BDUSS和STOKEN加密保存在数据库中</p>
                  <p>• 使用HTTPS加密传输数据</p>
                  <p>• 定期备份数据库</p>
                  <p>• 严格的权限控制，用户数据相互隔离</p>
                  <br />
                  <p>建议您定期更换密码，不要在公共设备上登录。</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </AuthLayout>
  )
}

