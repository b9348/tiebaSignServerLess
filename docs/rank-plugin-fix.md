# 名人堂助攻功能修复说明

## 问题描述

原始错误：
```
获取名人堂列表失败: SyntaxError: Unexpected token '<', ..."   <!DOCTYPE "... is not valid JSON
```

**根本原因**：百度的名人堂列表获取API (`https://tieba.baidu.com/mo/q/celebrity/getRankList`) 已经失效，返回HTML而不是JSON。

## 解决方案

参考PHP版本的实现，发现PHP版本使用的是**静态JSON文件**而不是动态获取API。因此将Next.js版本改为**手动输入模式**。

### 主要修改

1. **API端点修正** (`lib/services/rank.ts`)
   - 原API: `https://tieba.baidu.com/mo/q/celebrity/support` (已失效)
   - 新API: `http://tieba.baidu.com/celebrity/submit/support` (参考PHP版本)
   - 参数格式: `tbs`, `forum_id`, `npc_id`
   - 响应格式: 使用 `no` 字段判断结果（0=成功, 3110004=未关注, 2280006=已助攻）

2. **改为手动输入模式**
   - 移除自动获取名人堂列表功能
   - 用户需要手动输入：贴吧名、贴吧FID、名人堂NID
   - 添加详细的使用说明

3. **函数签名更新**
   ```typescript
   // 旧版本
   addRankTask(userId, accountId, tiebaName)
   
   // 新版本
   addRankTask(userId, accountId, tiebaName, tiebaFid, nid)
   ```

## 使用方法

### 1. 获取参数

访问 [贴吧名人堂](http://tieba.baidu.com/celebrity/rankHome)：

1. 找到想要助攻的名人
2. 点击进入详情页
3. 查看URL格式：`tieba.baidu.com/celebrity/npcDetail?forum_id=280050&npc_id=2257282262`
4. 复制参数：
   - `forum_id` = 贴吧FID (例如：280050)
   - `npc_id` = 名人堂NID (例如：2257282262)

### 2. 添加任务

在名人堂页面填写：
- 选择百度账号
- 输入贴吧名称（例如：lol）
- 输入贴吧FID（例如：280050）
- 输入名人堂NID（例如：2257282262）

### 3. 执行助攻

- 自动执行：每天18点后自动执行所有任务
- 手动执行：点击任务列表中的"立即执行"按钮

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| 0 | 助攻成功 |
| 3110004 | 你还未关注当前吧，请先关注 |
| 2280006 | 今日已助攻过了 |
| 其他 | 未知错误 |

## 参考资料

- PHP版本实现：`D:\clones\tiebasign\Tieba-Cloud-Sign\plugins\ver4_rank\`
- 助攻API：`dorank()` 函数在 `ver4_rank.php`
- 定时任务：`cron/dopost.php`
- 静态列表：`ver4_rank_list.json`

## 技术细节

### executeRankSupport 函数

```typescript
async function executeRankSupport(
  nid: string,
  fid: string,
  bduss: string,
  stoken?: string
): Promise<{ success: boolean; message: string }>
```

**请求参数**：
- `tbs`: 通过 `getTbs(bduss)` 获取
- `forum_id`: 贴吧FID
- `npc_id`: 名人堂NID

**响应处理**：
```typescript
if (data.no === 0) {
  return { success: true, message: "助攻成功" }
} else if (data.no === 3110004) {
  return { success: false, message: "你还未关注当前吧，请先关注" }
} else if (data.no === 2280006) {
  return { success: false, message: "今日已助攻过了" }
}
```

## 未来改进

1. **可选**：导入PHP版本的静态JSON列表，提供预设名人堂选项
2. **可选**：开发浏览器扩展，自动从名人堂页面提取FID和NID
3. **可选**：添加批量导入功能

## 测试建议

1. 先用一个名人堂测试手动添加
2. 确认助攻API是否正常工作
3. 检查定时任务是否正常执行
4. 验证错误处理是否完善

