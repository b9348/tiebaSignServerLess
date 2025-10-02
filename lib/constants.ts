export const ROLE = {
  USER: "USER",
  VIP: "VIP",
  ADMIN: "ADMIN",
} as const

export const SIGNIN_STATUS = {
  PENDING: 0,
  SUCCESS: 1,
  FAILED: 2,
} as const

export const DEFAULT_QUOTAS = {
  USER: {
    MAX_BAIDU_ACCOUNTS: 5,
    MAX_TIEBA_COUNT: 100,
  },
  VIP: {
    MAX_BAIDU_ACCOUNTS: -1, // unlimited
    MAX_TIEBA_COUNT: -1, // unlimited
  },
} as const

export const SIGNIN_MODES = {
  CLIENT: "client",
  MOBILE_WEB: "mobile_web",
  WEB: "web",
} as const
