/**
 * 用户成长任务服务
 * 自动完成贴吧用户成长任务，获取经验值
 */

import { prisma } from "@/lib/db"
import { getTbs } from "./baidu-api"

const CLIENT_VERSION = "12.84.3.0"

interface GrowthTask {
  id: number
  name: string
  act_type: string
  url?: string
  detail?: string
  exp: number
  current: number
  total: number
  sort_status: number // 0=未完成, 1=可领取, 2=已完成
  complete_time?: number
  start_time?: number
  expire_time?: number
}

interface GrowthTaskResult {
  name: string
  act_type: string
  status: number // 0=失败, 1=成功
  msg: string
}

interface GrowthTasksListResponse {
  no: number
  error?: string
  data?: {
    user?: {
      user_id: number
      uname: string
      portrait: string
      is_tieba_vip: boolean
    }
    level_info?: Array<{
      level: number
      name: string
      growth_value: number
      next_level_value: number
      status: number
      is_current: number
    }>
    tab_list?: Array<{
      tab_name: string
      name: string
      text: string
      task_type_list: Array<{
        task_type: string
        task_list: GrowthTask[]
      }>
    }>
    tbs?: string
  }
}

interface CommitTaskResponse {
  no: number
  error?: string
}

/**
 * 获取用户成长任务列表
 */
async function getGrowthTasksList(bduss: string): Promise<GrowthTasksListResponse> {
  try {
    const response = await fetch(
      `https://tieba.baidu.com/mo/q/usergrowth/showUserGrowth?client_type=2&client_version=${CLIENT_VERSION}`,
      {
        headers: {
          Cookie: `BDUSS=${bduss}`,
          "User-Agent": `tieba/${CLIENT_VERSION}`,
        },
      }
    )

    return await response.json()
  } catch (error) {
    console.error("获取成长任务列表失败:", error)
    throw error
  }
}

/**
 * 提交成长任务
 */
async function commitGrowthTask(bduss: string, tbs: string, actType: string): Promise<CommitTaskResponse> {
  try {
    const body = new URLSearchParams({
      tbs,
      act_type: actType,
      cuid: "-",
    })

    const response = await fetch("https://tieba.baidu.com/mo/q/usergrowth/commitUGTaskInfo", {
      method: "POST",
      headers: {
        Cookie: `BDUSS=${bduss}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": `tieba/${CLIENT_VERSION}`,
      },
      body: body.toString(),
    })

    return await response.json()
  } catch (error) {
    console.error("提交成长任务失败:", error)
    throw error
  }
}

/**
 * 收集图标任务印章
 */
async function collectStamp(bduss: string, tbs: string, taskId: number): Promise<CommitTaskResponse> {
  try {
    const body = new URLSearchParams({
      type: "3",
      task_id: taskId.toString(),
      act_type: "active",
      tbs,
      cuid: "-",
    })

    const response = await fetch("https://tieba.baidu.com/mo/q/icon/collectStamp", {
      method: "POST",
      headers: {
        Cookie: `BDUSS=${bduss}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": `tieba/${CLIENT_VERSION}`,
      },
      body: body.toString(),
    })

    return await response.json()
  } catch (error) {
    console.error("收集印章失败:", error)
    throw error
  }
}

/**
 * 执行单个账号的成长任务
 */
async function executeAccountGrowthTasks(
  accountId: number,
  bduss: string,
  options: {
    signOnly?: boolean // 仅签到模式
    breakIconTasks?: boolean // 跳过图标任务
    extTasks?: Record<string, string> // 额外任务
  } = {}
): Promise<GrowthTaskResult[]> {
  const results: GrowthTaskResult[] = []

  try {
    const tbs = await getTbs(bduss)
    if (!tbs) {
      throw new Error("获取TBS失败")
    }

    let tasksList: GrowthTask[] = []

    // 如果不是仅签到模式，获取任务列表
    if (!options.signOnly) {
      const tasksResponse = await getGrowthTasksList(bduss)

      if (tasksResponse.no !== 0 || !tasksResponse.data) {
        throw new Error(tasksResponse.error || "获取任务列表失败")
      }

      // 提取daily_task和live_task
      const activeTasks = ["daily_task", "live_task"]

      for (const tabList of tasksResponse.data.tab_list || []) {
        if (tabList.tab_name === "basic") {
          for (const taskTypeList of tabList.task_type_list) {
            if (activeTasks.includes(taskTypeList.task_type)) {
              tasksList.push(...taskTypeList.task_list)
            }

            // 处理图标任务
            if (taskTypeList.task_type === "icon_task" && !options.breakIconTasks) {
              for (const iconTask of taskTypeList.task_list) {
                if (iconTask.sort_status === 0) {
                  // 未完成，尝试收集
                  const collectResult = await collectStamp(bduss, tbs, iconTask.id)
                  results.push({
                    name: iconTask.name,
                    act_type: iconTask.act_type,
                    status: collectResult.no === 0 ? 1 : 0,
                    msg: collectResult.no === 0 ? "success" : collectResult.error || "failed",
                  })
                }
              }
            }
          }
        }
      }
    } else {
      // 仅签到模式，添加签到任务
      tasksList.push({
        id: 0,
        name: "每日签到",
        act_type: "page_sign",
        exp: 0,
        current: 0,
        total: 1,
        sort_status: 1,
        expire_time: 0,
      })
    }

    // 添加额外任务
    if (options.extTasks) {
      const existingActTypes = tasksList.map((t) => t.act_type)
      for (const [actType, taskName] of Object.entries(options.extTasks)) {
        if (actType && taskName && !existingActTypes.includes(actType)) {
          tasksList.push({
            id: 0,
            name: taskName,
            act_type: actType,
            exp: 0,
            current: 0,
            total: 1,
            sort_status: 1,
            expire_time: 0,
          })
        }
      }
    }

    // 执行任务
    for (const task of tasksList) {
      // 跳过已完成的任务
      if (task.sort_status === 2) {
        continue
      }

      // 只执行可领取的任务，且未过期
      if (task.sort_status === 1 && (!task.expire_time || task.expire_time > Math.floor(Date.now() / 1000))) {
        const commitResult = await commitGrowthTask(bduss, tbs, task.act_type)
        results.push({
          name: task.name,
          act_type: task.act_type,
          status: commitResult.no === 0 ? 1 : 0,
          msg: commitResult.no === 0 ? "success" : commitResult.error || "failed",
        })

        // 避免请求过快
        await new Promise((resolve) => setTimeout(resolve, 1000))
      }
    }

    return results
  } catch (error) {
    console.error(`账号 ${accountId} 执行成长任务失败:`, error)
    throw error
  }
}

/**
 * 添加成长任务
 */
export async function addGrowthTask(userId: number, accountId: number): Promise<{
  success: boolean
  message: string
}> {
  // 检查账号是否存在
  const account = await prisma.baiduAccount.findUnique({
    where: { id: accountId },
  })

  if (!account || account.userId !== userId) {
    return { success: false, message: "账号不存在或无权限" }
  }

  // 检查是否已存在
  const existing = await prisma.growthTask.findFirst({
    where: {
      userId,
      accountId,
    },
  })

  if (existing) {
    return { success: false, message: "该账号已添加成长任务" }
  }

  // 创建任务
  await prisma.growthTask.create({
    data: {
      userId,
      accountId,
      lastRun: 0,
    },
  })

  return { success: true, message: "添加成功" }
}

/**
 * 获取用户的成长任务列表
 */
export async function getUserGrowthTasks(userId: number) {
  return prisma.growthTask.findMany({
    where: { userId },
    include: {
      account: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  })
}

/**
 * 删除成长任务
 */
export async function deleteGrowthTask(userId: number, taskId: number): Promise<{
  success: boolean
  message: string
}> {
  const task = await prisma.growthTask.findUnique({
    where: { id: taskId },
  })

  if (!task || task.userId !== userId) {
    return { success: false, message: "任务不存在或无权限" }
  }

  await prisma.growthTask.delete({
    where: { id: taskId },
  })

  return { success: true, message: "删除成功" }
}

/**
 * 执行单个成长任务
 */
export async function executeGrowthTask(taskId: number): Promise<{
  success: boolean
  message: string
  results?: GrowthTaskResult[]
}> {
  const task = await prisma.growthTask.findUnique({
    where: { id: taskId },
  })

  if (!task) {
    return { success: false, message: "任务不存在" }
  }

  const account = await prisma.baiduAccount.findUnique({
    where: { id: task.accountId },
  })

  if (!account) {
    return { success: false, message: "账号不存在" }
  }

  // 获取用户选项
  const signOnlyOption = await prisma.userOption.findFirst({
    where: { userId: task.userId, name: "growth_sign_only" },
  })

  const breakIconTasksOption = await prisma.userOption.findFirst({
    where: { userId: task.userId, name: "growth_break_icon_tasks" },
  })

  const extTasksOption = await prisma.userOption.findFirst({
    where: { userId: task.userId, name: "growth_ext_tasks" },
  })

  // 安全解析extTasks，防止JSON解析错误
  let extTasks: Record<string, string> = {}
  if (extTasksOption?.value) {
    try {
      extTasks = JSON.parse(extTasksOption.value)
    } catch (error) {
      console.error("解析extTasks失败:", error)
      extTasks = {}
    }
  }

  const options = {
    signOnly: signOnlyOption?.value === "1",
    breakIconTasks: breakIconTasksOption?.value === "1",
    extTasks,
  }

  try {
    const results = await executeAccountGrowthTasks(task.accountId, account.bduss, options)

    // 更新任务状态
    const statusLog = results.map((r) => `${r.act_type}:${r.status}`).join(",")
    // 处理可能为null的log字段
    const previousLogs = task.log ? task.log.split("<br/>").slice(0, 30) : []
    const newLog = `${new Date().toLocaleDateString()}: ${statusLog}<br/>${previousLogs.join("<br/>")}`

    await prisma.growthTask.update({
      where: { id: taskId },
      data: {
        status: JSON.stringify(results),
        log: newLog,
        lastRun: Math.floor(Date.now() / 1000),
      },
    })

    return {
      success: true,
      message: `执行完成，成功${results.filter((r) => r.status === 1).length}个，失败${results.filter((r) => r.status === 0).length}个`,
      results,
    }
  } catch (error) {
    console.error("执行成长任务失败:", error)
    return {
      success: false,
      message: error instanceof Error ? error.message : "执行失败",
    }
  }
}

/**
 * 定时任务：批量执行成长任务
 */
export async function executeGrowthCron(): Promise<string> {
  const todayStart = Math.floor(new Date().setHours(0, 0, 0, 0) / 1000)

  // 获取今天还未执行的任务
  const tasks = await prisma.growthTask.findMany({
    where: {
      OR: [{ lastRun: { lt: todayStart } }, { lastRun: 0 }],
    },
    orderBy: { id: "asc" },
    take: 50, // 每次最多执行50个
  })

  if (tasks.length === 0) {
    return "没有待执行的任务"
  }

  let processedCount = 0
  let successCount = 0
  let errorCount = 0

  for (const task of tasks) {
    try {
      const result = await executeGrowthTask(task.id)
      processedCount++

      if (result.success) {
        successCount++
      } else {
        errorCount++
      }

      // 每个任务之间间隔3秒
      await new Promise((resolve) => setTimeout(resolve, 3000))
    } catch (error) {
      console.error(`任务 ${task.id} 执行失败:`, error)
      errorCount++
    }
  }

  return `处理完成: 总计${processedCount}个任务, 成功${successCount}个, 失败${errorCount}个`
}

/**
 * 获取成长任务统计
 */
export async function getGrowthStats(userId: number) {
  const totalTasks = await prisma.growthTask.count({
    where: { userId },
  })

  const todayStart = Math.floor(new Date().setHours(0, 0, 0, 0) / 1000)

  const todayCompleted = await prisma.growthTask.count({
    where: {
      userId,
      lastRun: { gte: todayStart },
    },
  })

  return {
    totalTasks,
    todayCompleted,
    todayPending: totalTasks - todayCompleted,
  }
}

/**
 * 获取/设置用户成长任务选项
 */
export async function getGrowthOptions(userId: number) {
  const signOnly = await prisma.userOption.findFirst({
    where: { userId, name: "growth_sign_only" },
  })

  const breakIconTasks = await prisma.userOption.findFirst({
    where: { userId, name: "growth_break_icon_tasks" },
  })

  const extTasks = await prisma.userOption.findFirst({
    where: { userId, name: "growth_ext_tasks" },
  })

  // 安全解析extTasks
  let extTasksValue: Record<string, string> = {}
  if (extTasks?.value) {
    try {
      extTasksValue = JSON.parse(extTasks.value)
    } catch (error) {
      console.error("解析extTasks失败:", error)
      extTasksValue = {}
    }
  }

  return {
    signOnly: signOnly?.value === "1",
    breakIconTasks: breakIconTasks?.value === "1",
    extTasks: extTasksValue,
  }
}

export async function setGrowthOptions(
  userId: number,
  options: {
    signOnly?: boolean
    breakIconTasks?: boolean
    extTasks?: Record<string, string>
  }
) {
  if (options.signOnly !== undefined) {
    await prisma.userOption.upsert({
      where: {
        userId_name: {
          userId,
          name: "growth_sign_only",
        },
      },
      create: {
        userId,
        name: "growth_sign_only",
        value: options.signOnly ? "1" : "0",
      },
      update: {
        value: options.signOnly ? "1" : "0",
      },
    })
  }

  if (options.breakIconTasks !== undefined) {
    await prisma.userOption.upsert({
      where: {
        userId_name: {
          userId,
          name: "growth_break_icon_tasks",
        },
      },
      create: {
        userId,
        name: "growth_break_icon_tasks",
        value: options.breakIconTasks ? "1" : "0",
      },
      update: {
        value: options.breakIconTasks ? "1" : "0",
      },
    })
  }

  if (options.extTasks !== undefined) {
    await prisma.userOption.upsert({
      where: {
        userId_name: {
          userId,
          name: "growth_ext_tasks",
        },
      },
      create: {
        userId,
        name: "growth_ext_tasks",
        value: JSON.stringify(options.extTasks),
      },
      update: {
        value: JSON.stringify(options.extTasks),
      },
    })
  }

  return { success: true, message: "设置已保存" }
}


