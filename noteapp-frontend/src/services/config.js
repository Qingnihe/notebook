// 统一配置文件
export const config = {
  // API配置
  api: {
    baseUrl: process.env.VUE_APP_API_URL || '/api',
    timeout: 10000,
    retryCount: 2
  },
  
  // 认证相关配置
  auth: {
    tokenKey: 'auth_token',
    userKey: 'user_info',
    tokenExpiry: 24 * 60 * 60 * 1000,
    autoRefresh: false,
    endpoints: {
      login: '/users/login',
      // 其余端点不再使用，避免混淆
    }
  },
  
  // AI分析配置
  ai: {
    apiUrl: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
    apiKey: 'c74f3534-1082-4067-a71f-12d812972bd0',
    model: 'doubao-seed-1-6-250615',
    timeout: 30000,
    defaultTemperature: 0.7,
    defaultMaxTokens: 1000
  }
};

// 错误码定义
export const errorCodes = {
  // 认证错误码
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  RATE_LIMIT: 'RATE_LIMIT',
  SERVER_ERROR: 'SERVER_ERROR',
  
  // AI错误码
  NO_CONTENT: 'NO_CONTENT',
  CONTENT_TOO_SHORT: 'CONTENT_TOO_SHORT',
  API_ERROR: 'API_ERROR',
  TIMEOUT: 'TIMEOUT',
  INVALID_RESPONSE: 'INVALID_RESPONSE'
};

// 数据结构定义
export const dataStructures = {
  // 用户数据结构
  user: {
    id: null,
    username: '',
    email: '',
    avatar: '',
    role: '',
    permissions: [],
    lastLoginAt: '',
    createdAt: ''
  },
  
  // 登录请求数据结构
  loginRequest: {
    username: '',
    password: ''
  },
  
  // 登录响应数据结构
  loginResponse: {
    code: 200,
    msg: "success",
    data: {
      userId: "",
      username: "",
    }
  },
  
  // AI分析结果数据结构
  aiAnalysisResult: {
    analysis: {
      title: '',
      summary: '',
      keywords: ''
    },
    model: '',
    usage: {
      promptTokens: null,
      completionTokens: null,
      totalTokens: null
    }
  }
}; 