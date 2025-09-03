import { config } from './config';
import { authUtils } from './utils';
import { http } from './httpClient';

// 认证服务类
class AuthService {
  constructor() {
    this.baseUrl = config.api.baseUrl;
    this.timeout = config.api.timeout;
  }

  // 发送HTTP请求的通用方法
  async request(endpoint, options = {}) {
    const { method = 'POST', body = {}, ...rest } = options;
    try {
      if (method.toUpperCase() === 'GET') {
        return await http.get(endpoint, { timeout: this.timeout, ...rest, params: body });
      }
      
      // 确保body是JSON格式
      const jsonBody = typeof body === 'string' ? body : JSON.stringify(body);
      console.log('发送的请求体:', jsonBody);
      
      return await http.post(endpoint, body, { 
        timeout: this.timeout, 
        headers: {
          'Content-Type': 'application/json'
        },
        ...rest 
      });
    } catch (error) {
      console.error('请求错误:', error);
      throw error;
    }
  }

  // 用户登录
  async login(username, password) {
    try {
      const requestBody = { username: username, password: password };
      console.log('登录请求数据:', requestBody);
      console.log('登录端点:', config.auth.endpoints.login);
      
      const response = await this.request(config.auth.endpoints.login, {
        method: 'POST',
        body: requestBody
      });

      // 仅使用后端返回的真实 token
      if ((response.success || response.code === 200) && response.data && response.data.token) {
        const userData = {
          userId: response.data.userId ?? response.data.id,
          username: response.data.username
        };
        authUtils.saveAuthData({
          token: response.data.token,
          user: userData
        });
        return {
          success: true,
          message: response.msg || response.message || '登录成功',
          data: response.data
        };
      }

      return {
        success: false,
        message: response.msg || response.message || '登录失败：未获取到token',
        error: 'TOKEN_MISSING'
      };
    } catch (error) {
      console.error('登录请求失败:', error);
      return {
        success: false,
        message: error.message || '网络请求失败',
        error: error
      };
    }
  }

  // 用户登出
  async logout() {
    // JWT 无状态登出：本地清除认证信息
    authUtils.clearAuthData();
    return { success: true };
  }
}

// 创建单例实例
const authService = new AuthService();

export default authService; 