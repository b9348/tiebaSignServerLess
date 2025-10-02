# 贴吧云签到系统

一个功能完整的百度贴吧云签到系统，支持多账号管理、自动签到、定时任务等功能。

## 功能特性

### 核心功能
- 🔐 用户认证系统（注册/登录）
- 👤 多百度账号管理（支持手动绑定，自动获取用户信息）
- 📝 贴吧管理（自动获取、手动添加、忽略/取消忽略）
- ✅ 自动签到系统（支持三种签到模式：客户端、手机网页、网页）
- ⏰ 定时任务管理（每日签到、重试失败、刷新贴吧等）
- 📊 数据统计和可视化
- 👑 VIP 用户支持（更高配额）
- 🛡️ 管理员后台（用户管理、系统设置）
- 🔄 真实百度API集成（获取用户信息、贴吧列表、签到等）

### 原生内置插件功能（无需额外安装）
- 🎰 **知道商城抽奖** - 自动完成百度知道商城抽奖，每日最多2次
- 🏆 **名人堂助攻** - 自动为贴吧名人堂助攻，提升贴吧活跃度
- 🚫 **云封禁** - 吧务专用，批量封禁指定用户（需要吧务权限）
- 🔍 **云审查** - 吧务专用，自动审查违规内容（需要吧务权限）

## 技术栈

- **框架**: Next.js 15 (App Router)
- **UI**: React 19, Tailwind CSS v4, shadcn/ui
- **数据库**: MySQL (VMShell)
- **ORM**: Prisma
- **认证**: NextAuth.js
- **表单**: React Hook Form + Zod
- **图表**: Recharts

## 快速开始

### 1. 环境变量配置

复制 `.env.example` 到 `.env` 并填写必要的环境变量：

\`\`\`bash
cp .env.example .env
\`\`\`

必需的环境变量：
- `MYSQL_HOST`: MySQL 服务器地址（默认: mysql.vmshell.com）
- `MYSQL_USER`: MySQL 用户名
- `MYSQL_PASSWORD`: MySQL 密码
- `MYSQL_DATABASE`: 数据库名称（默认: tiebacloud）
- `DATABASE_URL`: 完整的 MySQL 连接字符串
- `NEXTAUTH_SECRET`: NextAuth.js 密钥（可以使用 `openssl rand -base64 32` 生成）
- `NEXTAUTH_URL`: 应用的 URL（开发环境为 `http://localhost:3000`）

### 2. 安装依赖

\`\`\`bash
pnpm install
\`\`\`

### 3. 初始化数据库

#### 方法一：使用自动化脚本（推荐）

\`\`\`bash
# 1. 生成 Prisma Client
pnpm run db:generate

# 2. 推送数据库结构
pnpm run db:push

# 3. 测试数据库连接
pnpm run db:test

# 4. 设置数据库（插入默认数据和创建管理员）
pnpm run db:setup
\`\`\`

#### 方法二：使用 MySQL 命令行

\`\`\`bash
# 1. 连接到 MySQL
mysql -h mysql.vmshell.com -u tiebacloud -p

# 2. 执行初始化脚本
source scripts/mysql-init-database.sql

# 3. 执行种子数据脚本
source scripts/mysql-seed-default-data.sql
\`\`\`

### 4. 启动应用

\`\`\`bash
pnpm dev
\`\`\`

访问 http://localhost:3000

### 5. 默认管理员账号

使用 `pnpm run db:setup` 后，系统会创建默认管理员账号：
- 邮箱: `admin@example.com`
- 密码: `admin123`

**⚠️ 请在首次登录后立即修改密码！**

如需重置管理员密码，运行：
\`\`\`bash
pnpm run db:create-admin
\`\`\`

## 项目结构

\`\`\`
├── app/                    # Next.js App Router 页面
│   ├── api/               # API 路由
│   ├── auth/              # 认证页面（登录/注册）
│   ├── dashboard/         # 仪表盘
│   ├── baidu-accounts/    # 百度账号管理
│   ├── tieba/             # 贴吧管理
│   └── admin/             # 管理员后台
├── components/            # React 组件
│   ├── ui/               # shadcn/ui 组件
│   ├── auth/             # 认证相关组件
│   ├── baidu-accounts/   # 百度账号组件
│   ├── tieba/            # 贴吧组件
│   ├── dashboard/        # 仪表盘组件
│   ├── admin/            # 管理员组件
│   └── layout/           # 布局组件
├── lib/                   # 工具库
│   ├── services/         # 业务逻辑服务
│   ├── utils/            # 工具函数
│   ├── validations/      # Zod 验证模式
│   └── db.ts             # 数据库客户端
├── prisma/               # Prisma 配置
│   └── schema.prisma     # 数据库模型
└── scripts/              # 数据库脚本
\`\`\`

## 主要功能说明

### 用户角色

- **普通用户**: 可以管理自己的百度账号和贴吧，配额有限
- **VIP 用户**: 更高的账号和贴吧配额
- **管理员**: 完全访问权限，可以管理所有用户和系统设置

### 百度账号管理

支持手动绑定方式：
1. **手动绑定**: 手动输入 BDUSS 和 STOKEN
2. **自动获取用户信息**: 绑定时自动从百度API获取用户名和Portrait
3. **账号验证**: 自动验证BDUSS有效性

**获取BDUSS和STOKEN的方法：**
1. 登录百度贴吧网页版 (tieba.baidu.com)
2. 打开浏览器开发者工具（F12）
3. 切换到 Application/存储 标签
4. 在 Cookies 中找到 BDUSS 和 STOKEN
5. 复制完整的值（不包括名称）

### 签到系统

支持三种签到模式，自动重试机制：
- **客户端模式**: 模拟贴吧客户端签到（主要方式）
- **移动网页模式**: 模拟手机浏览器签到（备用）
- **网页模式**: 模拟网页签到（备用）

**签到流程：**
1. 系统按顺序尝试三种签到模式
2. 任一模式成功即停止尝试
3. 自动识别"已签到"状态（错误代码 160002, 1101, 1102）
4. 记录签到结果和错误信息

### 贴吧管理

**刷新贴吧列表：**
1. 选择一个百度账号
2. 点击"刷新列表"按钮
3. 系统自动从百度API获取关注的贴吧
4. 自动获取贴吧FID
5. 支持配额限制（普通用户/VIP）

### 定时任务

系统内置 7 个定时任务：
1. **每日签到**: 自动为所有账号的贴吧签到
2. **重试失败**: 重试签到失败的贴吧
3. **刷新贴吧**: 刷新账号的贴吧列表
4. **云审查**: 自动审查违规内容（吧务功能）
5. **云封禁**: 批量封禁用户（吧务功能）
6. **知道抽奖**: 自动完成知道商城抽奖
7. **名人堂助攻**: 自动为名人堂助攻

## 开发说明

### 测试百度API功能

运行测试脚本验证百度API集成：

\`\`\`bash
# 设置测试环境变量
export TEST_BDUSS="your_bduss_here"
export TEST_STOKEN="your_stoken_here"

# 运行测试
npx tsx scripts/test-baidu-api.ts
\`\`\`

测试内容包括：
- ✅ 获取用户信息
- ✅ 获取贴吧列表
- ✅ 获取贴吧FID
- ✅ 获取TBS token

### 添加新功能

1. 在 `lib/services/` 中添加业务逻辑
2. 在 `app/api/` 中创建 API 路由
3. 在 `components/` 中创建 UI 组件
4. 在 `app/` 中创建页面

### 百度API服务

核心API服务位于 `lib/services/baidu-api.ts`：
- `getBaiduUserInfo()` - 获取百度用户信息
- `getUserTiebaList()` - 获取用户关注的贴吧列表
- `getTiebaFid()` - 获取贴吧FID
- `getTbs()` - 获取TBS token
- `signInClient()` - 客户端签到
- `signInMobileWeb()` - 手机网页签到
- `signInWeb()` - 网页签到

### 数据库迁移

修改 `prisma/schema.prisma` 后，创建新的 SQL 迁移脚本：

```sql
-- scripts/003-your-migration.sql
ALTER TABLE ...
```

## 部署

### Vercel 部署

1. 推送代码到 GitHub
2. 在 Vercel 导入项目
3. 在 Vercel 项目设置中添加环境变量
4. 部署完成后运行数据库初始化

### 环境变量

生产环境需要设置：
- `MYSQL_HOST`
- `MYSQL_USER`
- `MYSQL_PASSWORD`
- `MYSQL_DATABASE`
- `DATABASE_URL`
- `NEXTAUTH_SECRET` (使用强密码)
- `NEXTAUTH_URL` (你的域名)

### 数据库迁移说明

详细的 MySQL 迁移指南请查看 [MYSQL_MIGRATION.md](./MYSQL_MIGRATION.md)

### Vercel限制注意事项

- **执行时间限制**: 免费版10秒，Pro版60秒
- **内存限制**: 1024MB
- **并发限制**: 根据套餐不同

**建议：**
- 批量签到需要分批处理
- 刷新贴吧列表需要限制数量
- 定时任务使用Vercel Cron或外部服务

## 更新日志

### 2025-01-XX - 百度API集成

**新增功能：**
- ✅ 真实百度API集成
- ✅ 绑定账号时自动获取用户信息
- ✅ 刷新贴吧列表功能
- ✅ 三种签到模式实现

**新增文件：**
- `lib/services/baidu-api.ts` - 百度API服务
- `lib/services/tieba.ts` - 贴吧服务
- `scripts/test-baidu-api.ts` - API测试脚本
- `FIXES.md` - 修复记录文档

**更新文件：**
- `lib/baidu-accounts.ts` - 集成用户信息获取
- `lib/signin.ts` - 使用真实签到API
- `lib/tieba.ts` - 导出贴吧服务

详细信息请查看 `FIXES.md`

## 许可证

MIT
