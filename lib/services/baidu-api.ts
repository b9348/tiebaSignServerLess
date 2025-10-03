/**
 * 百度API服务
 * 提供与百度贴吧API交互的功能
 */

import crypto from "crypto"

/**
 * 百度用户信息接口
 */
export interface BaiduUserInfo {
  id: string
  name: string
  nameShow: string
  portrait: string
  portraitUrl?: string
}

/**
 * 贴吧信息接口
 */
export interface TiebaInfo {
  id: string
  name: string
  avatar?: string
  levelId?: number
  levelName?: string
  curScore?: number
}

/**
 * 添加贴吧签名
 * @param data 请求数据
 */
function addTiebaSign(data: Record<string, any>): string {
  const sortedKeys = Object.keys(data).sort()
  let signStr = ""
  for (const key of sortedKeys) {
    signStr += `${key}=${data[key]}`
  }
  signStr += "tiebaclient!!!"
  return crypto.createHash("md5").update(signStr).digest("hex").toUpperCase()
}

/**
 * 获取百度用户信息
 * @param bduss BDUSS cookie值
 * @returns 用户信息或null
 */
export async function getBaiduUserInfo(bduss: string): Promise<BaiduUserInfo | null> {
  try {
    const data = {
      bdusstoken: bduss,
      _client_id: "wappc_1534235498716_488",
      _client_type: "2",
      _client_version: "9.7.8.0",
      _phone_imei: "000000000000000",
    }

    const sign = addTiebaSign(data)
    const postData = { ...data, sign }

    const formBody = Object.entries(postData)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
      .join("&")

    const response = await fetch("http://c.tieba.baidu.com/c/s/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Cookie: `BDUSS=${bduss}`,
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      body: formBody,
    })

    if (!response.ok) {
      console.error("[Baidu API] Failed to get user info:", response.status)
      return null
    }

    const result = await response.json()

    // error_code 可能是字符串 '0' 或数字 0
    const errorCode = typeof result.error_code === 'string' ? result.error_code : String(result.error_code || '')
    if (errorCode !== '0' && errorCode !== '' || !result.user) {
      console.error("[Baidu API] Invalid response:", result)
      return null
    }

    const user = result.user
    return {
      id: user.id || "",
      name: user.name || "",
      nameShow: user.name_show || user.name || "",
      portrait: user.portrait || "",
      portraitUrl: user.portrait ? `https://tb.himg.baidu.com/sys/portrait/item/${user.portrait}` : undefined,
    }
  } catch (error) {
    console.error("[Baidu API] Error getting user info:", error)
    return null
  }
}

/**
 * 获取用户关注的贴吧列表
 * @param bduss BDUSS cookie值
 * @param stoken STOKEN cookie值
 * @param page 页码，从1开始
 * @returns 贴吧列表
 */
export async function getUserTiebaList(
  bduss: string,
  stoken: string | null,
  page: number = 1
): Promise<TiebaInfo[]> {
  try {
    // Build cookie string - match PHP format with trailing semicolon and space
    const cookieStr = stoken
      ? `BDUSS=${bduss}; STOKEN=${stoken}; `
      : `BDUSS=${bduss}; `

    console.log("[Baidu API] Requesting tieba list with cookie:", cookieStr.substring(0, 50) + "...")

    const response = await fetch(`https://tieba.baidu.com/mg/o/getForumHome?st=0&pn=${page}&rn=200`, {
      method: "GET",
      headers: {
        Cookie: cookieStr,
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/85.0.4183.102 Safari/537.36",
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        "Referer": "https://tieba.baidu.com/",
      },
    })

    if (!response.ok) {
      console.error("[Baidu API] Failed to get tieba list:", response.status)
      throw new Error(`HTTP ${response.status}`)
    }

    const result = await response.json()

    // Check if response is valid
    if (!result || !result.data) {
      console.error("[Baidu API] Invalid response structure:", result)
      throw new Error("获取贴吧列表失败：响应格式错误")
    }

    // Use like_forum.list - 如果不存在，可能是没有关注的贴吧
    // 参考 PHP 版本：Tieba-Cloud-Sign/lib/class.misc.php line 585
    // PHP 版本不检查 is_login 字段，只检查 like_forum.list 是否存在
    const forumList = result.data?.like_forum?.list
    if (!forumList || !Array.isArray(forumList)) {
      console.log("[Baidu API] No like_forum.list, user may have no followed forums")

      // 如果连 data 都没有，说明请求完全失败
      if (!result.data) {
        throw new Error("获取贴吧列表失败：响应数据为空")
      }

      // 如果有明确的错误信息，抛出错误
      if (result.error_code && result.error_code !== '0') {
        throw new Error(`获取贴吧列表失败：${result.error_msg || '未知错误'}`)
      }

      // 否则返回空数组（用户可能没有关注任何贴吧）
      return []
    }

    return forumList.map((forum: any) => ({
      id: String(forum.forum_id || ""),
      name: forum.forum_name || "",
      avatar: forum.avatar || "",
      levelId: forum.level_id || 0,
      levelName: forum.level_name || "",
      curScore: forum.cur_score || 0,
    }))
  } catch (error) {
    console.error("[Baidu API] Error getting tieba list:", error)
    throw error
  }
}

/**
 * 获取贴吧FID
 * @param tiebaName 贴吧名称
 * @returns FID或null
 */
export async function getTiebaFid(tiebaName: string): Promise<number | null> {
  try {
    const response = await fetch(
      `http://tieba.baidu.com/f/commit/share/fnameShareApi?ie=utf-8&fname=${encodeURIComponent(tiebaName)}`,
      {
        method: "GET",
        headers: {
          "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 14_2 like Mac OS X) AppleWebKit/605.1.15",
          Referer: "http://tieba.baidu.com/",
        },
      }
    )

    if (!response.ok) {
      console.error("[Baidu API] Failed to get tieba FID:", response.status)
      return null
    }

    const result = await response.json()

    // Check if FID exists in response
    if (!result.data?.fid) {
      console.error("[Baidu API] No FID in response:", result)
      return null
    }

    return Number(result.data.fid)
  } catch (error) {
    console.error("[Baidu API] Error getting tieba FID:", error)
    return null
  }
}

/**
 * 获取TBS（贴吧签到需要的token）
 * @param bduss BDUSS cookie值
 * @returns TBS或null
 */
export async function getTbs(bduss: string): Promise<string | null> {
  try {
    const response = await fetch("http://tieba.baidu.com/dc/common/tbs", {
      method: "GET",
      headers: {
        Cookie: `BDUSS=${bduss}`,
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    })

    if (!response.ok) {
      console.error("[Baidu API] Failed to get TBS:", response.status)
      return null
    }

    const result = await response.json()

    if (!result.is_login || !result.tbs) {
      console.error("[Baidu API] Invalid TBS response:", result)
      return null
    }

    return result.tbs
  } catch (error) {
    console.error("[Baidu API] Error getting TBS:", error)
    return null
  }
}

/**
 * 验证BDUSS是否有效
 * @param bduss BDUSS cookie值
 * @returns 是否有效
 */
export async function validateBduss(bduss: string): Promise<boolean> {
  const userInfo = await getBaiduUserInfo(bduss)
  return userInfo !== null
}

/**
 * 签到结果接口
 */
export interface SignInResult {
  success: boolean
  errorCode?: number
  errorMsg?: string
}

/**
 * 客户端签到
 * @param bduss BDUSS cookie值
 * @param tiebaName 贴吧名称
 * @param fid 贴吧FID
 * @returns 签到结果
 */
export async function signInClient(bduss: string, tiebaName: string, fid: number): Promise<SignInResult> {
  try {
    const tbs = await getTbs(bduss)
    if (!tbs) {
      return { success: false, errorCode: -1, errorMsg: "获取TBS失败" }
    }

    const data = {
      BDUSS: bduss,
      fid: fid.toString(),
      kw: tiebaName,
      tbs,
      _client_id: "wappc_1534235498716_488",
      _client_type: "2",
      _client_version: "9.7.8.0",
      _phone_imei: "000000000000000",
    }

    const sign = addTiebaSign(data)
    const postData = { ...data, sign }

    const formBody = Object.entries(postData)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
      .join("&")

    const response = await fetch("http://c.tieba.baidu.com/c/c/forum/sign", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Cookie: `BDUSS=${bduss}`,
        "User-Agent": "bdtb for Android 9.7.8.0",
      },
      body: formBody,
    })

    if (!response.ok) {
      return { success: false, errorCode: -1, errorMsg: `HTTP ${response.status}` }
    }

    const result = await response.json()

    // 添加详细日志
    console.log(`[Baidu API] Sign-in response for ${tiebaName}:`, JSON.stringify(result))

    // 错误代码 160002 表示已签到，可能是字符串或数字
    const errorCode = String(result.error_code || '0')
    if (errorCode === '0' || errorCode === '160002') {
      console.log(`[Baidu API] Sign-in success for ${tiebaName}, error_code: ${errorCode}`)
      return { success: true }
    }

    console.log(`[Baidu API] Sign-in failed for ${tiebaName}, error_code: ${errorCode}, error_msg: ${result.error_msg}`)
    return {
      success: false,
      errorCode: Number(errorCode),
      errorMsg: result.error_msg || "签到失败",
    }
  } catch (error) {
    console.error("[Baidu API] Client sign-in error:", error)
    return { success: false, errorCode: -1, errorMsg: "网络错误" }
  }
}

/**
 * 手机网页签到
 * @param bduss BDUSS cookie值
 * @param tiebaName 贴吧名称
 * @param fid 贴吧FID
 * @returns 签到结果
 */
export async function signInMobileWeb(bduss: string, tiebaName: string, fid: number): Promise<SignInResult> {
  try {
    const tbs = await getTbs(bduss)
    if (!tbs) {
      return { success: false, errorCode: -1, errorMsg: "获取TBS失败" }
    }

    const url = `http://tieba.baidu.com/mo/q/sign?tbs=${tbs}&kw=${encodeURIComponent(tiebaName)}&is_like=1&fid=${fid}`

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Cookie: `BDUSS=${bduss}; BAIDUID=${crypto.createHash("md5").update(Date.now().toString()).digest("hex").toUpperCase()}`,
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 14_2 like Mac OS X) AppleWebKit/605.1.15",
        Referer: `http://tieba.baidu.com/f?kw=${tiebaName}`,
        Host: "tieba.baidu.com",
        Origin: "http://tieba.baidu.com",
        Connection: "Keep-Alive",
      },
    })

    if (!response.ok) {
      return { success: false, errorCode: -1, errorMsg: `HTTP ${response.status}` }
    }

    const result = await response.json()

    // 添加详细日志
    console.log(`[Baidu API] Mobile web sign-in response for ${tiebaName}:`, JSON.stringify(result))

    // 错误代码 1101, 1102 表示已签到或签到过快
    const no = Number(result.no || 0)
    if (no === 0 || no === 1101 || no === 1102) {
      console.log(`[Baidu API] Mobile web sign-in success for ${tiebaName}, no: ${no}`)
      return { success: true }
    }

    console.log(`[Baidu API] Mobile web sign-in failed for ${tiebaName}, no: ${no}, error: ${result.error}`)
    return {
      success: false,
      errorCode: no,
      errorMsg: result.error || "签到失败",
    }
  } catch (error) {
    console.error("[Baidu API] Mobile web sign-in error:", error)
    return { success: false, errorCode: -1, errorMsg: "网络错误" }
  }
}

/**
 * 获取二维码登录信息
 * @returns 二维码图片URL和sign
 */
export async function getLoginQRCode(): Promise<{ sign: string; imgUrl: string } | null> {
  try {
    const response = await fetch("https://passport.baidu.com/v2/api/getqrcode?lp=pc", {
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    })

    if (!response.ok) {
      console.error("[Baidu API] Failed to get QR code:", response.status)
      return null
    }

    const result = await response.json()

    if (result.imgurl && result.sign) {
      return {
        sign: result.sign,
        imgUrl: result.imgurl,
      }
    }

    console.error("[Baidu API] Invalid QR code response:", result)
    return null
  } catch (error) {
    console.error("[Baidu API] Error getting QR code:", error)
    return null
  }
}

/**
 * 轮询检查二维码扫描状态并获取BDUSS
 * @param sign 二维码sign
 * @returns 扫描结果
 */
export async function pollQRCodeStatus(
  sign: string
): Promise<{ error: number; bduss?: string; stoken?: string; msg?: string }> {
  try {
    // 第一步：检查扫码状态
    const response = await fetch(`https://passport.baidu.com/channel/unicast?channel_id=${sign}&callback=`, {
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    })

    if (!response.ok) {
      return { error: -2, msg: "Invalid QR Code" }
    }

    const text = await response.text()
    // 移除 JSONP 回调包装
    const jsonText = text.replace(/^\(|\)$/g, "")
    const responseParse = JSON.parse(jsonText)

    // 参考 PHP 版本：errno 不等于 0 时需要更换二维码
    // Tieba-Cloud-Sign/lib/class.misc.php line 655-671
    if (responseParse.errno !== 0) {
      console.log("[Baidu API] QR code error, errno:", responseParse.errno)
      return { error: responseParse.errno, msg: "二维码已过期，请刷新" }
    }

    const channelV = JSON.parse(responseParse.channel_v)

    // status 为 true 表示还在等待扫码
    if (channelV.status) {
      return { error: -1, msg: "Continue" }
    }

    // 第二步：获取 BDUSS
    const bdussResponse = await fetch(`https://passport.baidu.com/v3/login/main/qrbdusslogin?bduss=${channelV.v}`, {
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    })

    if (!bdussResponse.ok) {
      return { error: -2, msg: "Failed to get BDUSS" }
    }

    let bdussText = await bdussResponse.text()
    // 处理单引号和转义字符
    bdussText = bdussText.replace(/'([^']+)'/g, '"$1"').replace(/\\&/g, "&")
    const bdussData = JSON.parse(bdussText)

    if (bdussData.code === "110000") {
      // 获取 BDUSS - 参考 PHP 版本处理逻辑
      let bduss = bdussData.data.session.bduss

      // PHP 版本会检查 BDUSS 中是否有 | 字符，如果有则只取前面部分
      // 参考：Tieba-Cloud-Sign/lib/class.misc.php line 469-474
      const pipePos = bduss.indexOf('|')
      if (pipePos !== -1) {
        bduss = bduss.substring(0, pipePos)
        console.log("[Baidu API] BDUSS contains pipe character, truncated to:", bduss.substring(0, 50) + "...")
      }

      // 解析 STOKEN - 参考 PHP 版本
      // Tieba-Cloud-Sign/lib/class.misc.php line 679-688
      const stokenList = bdussData.data.session.stokenList
      const stokenMap: Record<string, string> = {}

      try {
        // PHP: json_decode(str_replace("&quot;", '"', $stokenList), true)
        const stokenStr = typeof stokenList === "string" ? stokenList.replace(/&quot;/g, '"') : JSON.stringify(stokenList)
        const stokenArray = JSON.parse(stokenStr)

        if (Array.isArray(stokenArray)) {
          for (const item of stokenArray) {
            if (typeof item === "string") {
              // PHP: preg_match("/([\w]+)#(.*)/", $stoken, $tmpStoken)
              const match = item.match(/(\w+)#(.*)/)
              if (match) {
                stokenMap[match[1]] = match[2]
              }
            }
          }
        }
      } catch (error) {
        console.error("[Baidu API] Error parsing stokenList:", error)
      }

      const tbStoken = stokenMap.tb || null

      return {
        error: 0,
        msg: "Success",
        bduss: bduss,
        stoken: tbStoken || undefined,
      }
    }

    return { error: -2, msg: "Failed to parse BDUSS" }
  } catch (error) {
    console.error("[Baidu API] Error polling QR code status:", error)
    return { error: -2, msg: error instanceof Error ? error.message : "Unknown error" }
  }
}

/**
 * 网页签到（备用方法）
 * @param bduss BDUSS cookie值
 * @param tiebaName 贴吧名称
 * @param fid 贴吧FID
 * @returns 签到结果
 */
export async function signInWeb(bduss: string, tiebaName: string, fid: number): Promise<SignInResult> {
  try {
    const cookie = `BDUSS=${bduss}; BAIDUID=${crypto.createHash("md5").update(Date.now().toString()).digest("hex").toUpperCase()}`

    // 第一步：获取签到链接
    const pageResponse = await fetch(`http://tieba.baidu.com/mo/m?kw=${encodeURIComponent(tiebaName)}&fid=${fid}`, {
      method: "GET",
      headers: {
        Cookie: cookie,
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 14_2 like Mac OS X) AppleWebKit/605.1.15",
        Referer: "http://wapp.baidu.com/",
      },
    })

    if (!pageResponse.ok) {
      return { success: false, errorCode: -1, errorMsg: `HTTP ${pageResponse.status}` }
    }

    const pageHtml = await pageResponse.text()

    // 添加日志
    console.log(`[Baidu API] Web sign-in page for ${tiebaName}, length: ${pageHtml.length}`)

    // 检查是否未登录
    if (pageHtml.includes("请先登录") || pageHtml.includes("登录百度账号") || !pageHtml.includes(tiebaName)) {
      console.log(`[Baidu API] Web sign-in failed for ${tiebaName}: Not logged in or invalid BDUSS`)
      return { success: false, errorCode: -1, errorMsg: "BDUSS失效或未登录" }
    }

    // 检查是否已签到
    if (pageHtml.includes("已签到")) {
      console.log(`[Baidu API] Web sign-in for ${tiebaName}: Already signed in`)
      return { success: true }
    }

    // 提取签到链接
    const signLinkMatch = pageHtml.match(/<td style="text-align:right;"><a href="([^"]+)">签到<\/a><\/td>/)
    if (!signLinkMatch) {
      // 找不到签到链接，可能是页面结构变化或其他问题
      console.log(`[Baidu API] Web sign-in failed for ${tiebaName}: Sign-in link not found`)
      return { success: false, errorCode: -1, errorMsg: "找不到签到链接，可能页面结构已变化" }
    }

    // 第二步：执行签到
    const signUrl = `http://tieba.baidu.com${signLinkMatch[1]}`
    await fetch(signUrl, {
      method: "GET",
      headers: {
        Cookie: cookie,
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 14_2 like Mac OS X) AppleWebKit/605.1.15",
      },
    })

    // 第三步：验证签到结果
    const verifyResponse = await fetch(
      `http://tieba.baidu.com/mo/m?kw=${encodeURIComponent(tiebaName)}&fid=${fid}`,
      {
        method: "GET",
        headers: {
          Cookie: cookie,
          "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 14_2 like Mac OS X) AppleWebKit/605.1.15",
        },
      }
    )

    const verifyHtml = await verifyResponse.text()
    const isSignedIn = verifyHtml.includes("已签到")

    if (isSignedIn) {
      console.log(`[Baidu API] Web sign-in verified success for ${tiebaName}`)
      return { success: true }
    }

    console.log(`[Baidu API] Web sign-in verification failed for ${tiebaName}`)
    return { success: false, errorCode: -1, errorMsg: "签到验证失败" }
  } catch (error) {
    console.error("[Baidu API] Web sign-in error:", error)
    return { success: false, errorCode: -1, errorMsg: "网络错误" }
  }
}

