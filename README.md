# 贴吧云签到系统

一个功能完整的百度贴吧云签到系统，支持多账号管理、自动签到、定时任务等功能。

## 功能特性

- 🔐 用户认证系统（注册/登录）
- 👤 多百度账号管理（支持二维码绑定和手动绑定）
- 📝 贴吧管理（自动获取、手动添加、忽略/取消忽略）
- ✅ 自动签到系统（支持多种签到模式）
- ⏰ 定时任务管理（每日签到、重试失败、刷新贴吧等）
- 📊 数据统计和可视化
- 👑 VIP 用户支持（更高配额）
- 🛡️ 管理员后台（用户管理、系统设置）

## 技术栈

- **框架**: Next.js 15 (App Router)
- **UI**: React 19, Tailwind CSS v4, shadcn/ui
- **数据库**: PostgreSQL (Neon)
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
- `DATABASE_URL`: PostgreSQL 数据库连接字符串
- `NEXTAUTH_SECRET`: NextAuth.js 密钥（可以使用 `openssl rand -base64 32` 生成）
- `NEXTAUTH_URL`: 应用的 URL（开发环境为 `http://localhost:3000`）

### 2. 初始化数据库

运行数据库初始化脚本：

1. 创建数据库表结构：
   \`\`\`bash
   # 在 v0 界面中运行 scripts/001-init-database.sql
   \`\`\`

2. 插入默认数据：
   \`\`\`bash
   # 在 v0 界面中运行 scripts/002-seed-default-data.sql
   \`\`\`

3. 运行 Python 初始化脚本：
   \`\`\`bash
   # 在 v0 界面中运行 scripts/init-db.py
   \`\`\`

### 3. 启动应用

应用会自动在 v0 预览环境中运行。

### 4. 默认管理员账号

首次运行后，系统会创建默认管理员账号：
- 邮箱: `admin@example.com`
- 密码: `admin123`

**⚠️ 请在首次登录后立即修改密码！**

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

支持两种绑定方式：
1. **二维码绑定**: 扫描二维码快速绑定（需要实现）
2. **手动绑定**: 手动输入 BDUSS 和 STOKEN

### 签到系统

支持三种签到模式：
- **客户端模式**: 模拟客户端签到
- **移动网页模式**: 模拟移动网页签到
- **网页模式**: 模拟网页签到

系统会自动尝试多种模式，确保签到成功率。

### 定时任务

系统内置 5 个定时任务：
1. **每日签到**: 自动为所有账号的贴吧签到
2. **重试失败**: 重试签到失败的贴吧
3. **刷新贴吧**: 刷新账号的贴吧列表
4. **云审查**: 审查功能（待实现）
5. **云屏蔽**: 屏蔽功能（待实现）

## 开发说明

### 添加新功能

1. 在 `lib/services/` 中添加业务逻辑
2. 在 `app/api/` 中创建 API 路由
3. 在 `components/` 中创建 UI 组件
4. 在 `app/` 中创建页面

### 数据库迁移

修改 `prisma/schema.prisma` 后，创建新的 SQL 迁移脚本：

\`\`\`sql
-- scripts/003-your-migration.sql
ALTER TABLE ...
\`\`\`

## 部署

### Vercel 部署

1. 点击 v0 界面右上角的 "Publish" 按钮
2. 在 Vercel 项目设置中添加环境变量
3. 确保 Neon 数据库集成已连接

### 环境变量

生产环境需要设置：
- `DATABASE_URL`
- `NEXTAUTH_SECRET` (使用强密码)
- `NEXTAUTH_URL` (你的域名)

## 许可证

MIT
