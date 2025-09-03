<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <div class="logo-container">
            <div class="logo-icon">📝</div>
            <h1 class="logo-title">智能笔记</h1>
          </div>
          <p class="login-subtitle">让AI助手帮您更好地管理笔记</p>
        </div>
        
        <form @submit.prevent="handleLogin" class="login-form">
          <div class="form-group">
            <label for="username" class="form-label">用户名</label>
            <div class="input-wrapper">
              <span class="input-icon">👤</span>
              <input
                id="username"
                v-model="username"
                type="text"
                class="form-input"
                placeholder="请输入用户名"
                required
              />
            </div>
          </div>
          
          <div class="form-group">
            <label for="password" class="form-label">密码</label>
            <div class="input-wrapper">
              <span class="input-icon">🔒</span>
              <input
                id="password"
                v-model="password"
                type="password"
                class="form-input"
                placeholder="请输入密码"
                required
              />
            </div>
          </div>
          
          <button type="submit" class="login-btn" :disabled="loading">
            <span v-if="loading" class="loading-spinner"></span>
            <span v-else class="btn-icon">🚀</span>
            {{ loading ? '登录中...' : '登录' }}
          </button>
        </form>
        
        <div v-if="errorMessage" class="error-message">
          <span class="error-icon">⚠️</span>
          {{ errorMessage }}
        </div>
        
        <div v-if="successMessage" class="success-message">
          <span class="success-icon">✅</span>
          {{ successMessage }}
        </div>
        
        <div class="demo-info">
          <h3 class="demo-title">API测试账号</h3>
          <div class="demo-accounts">
            <div class="demo-account">
              <span class="account-label">用户名:</span>
              <span class="account-value">dj</span>
            </div>
            <div class="demo-account">
              <span class="account-label">密码:</span>
              <span class="account-value">123456</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { authService } from '@/services';

export default {
  name: 'Login',
  data() {
    return {
      username: '',
      password: '',
      loading: false,
      errorMessage: '',
      successMessage: ''
    };
  },
  methods: {
    async handleLogin() {
      if (!this.username.trim() || !this.password.trim()) {
        this.errorMessage = '请输入用户名和密码';
        return;
      }

      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      try {
        const response = await authService.login(
          this.username.trim(),
          this.password
        );

        if (response.success) {
          this.successMessage = '登录成功，正在跳转...';
          setTimeout(() => {
            this.$router.push('/home');
          }, 1000);
        } else {
          this.errorMessage = response.message || '登录失败，请检查用户名和密码';
        }
      } catch (error) {
        console.error('登录错误:', error);
        this.errorMessage = '登录过程中发生错误，请重试';
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  padding: 20px;
}

.login-container {
  width: 100%;
  max-width: 420px;
}

.login-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
  border: 1px solid #f0f0f0;
  animation: slideUp 0.6s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.logo-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 16px;
}

.logo-icon {
  font-size: 48px;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1));
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
}

.logo-title {
  font-size: 32px;
  font-weight: 700;
  color: #1a73e8;
  margin: 0;
}

.login-subtitle {
  color: #5f6368;
  font-size: 16px;
  margin: 0;
  opacity: 0.8;
}

.login-form {
  margin-bottom: 24px;
}

.form-group {
  margin-bottom: 24px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  color: #202124;
  font-weight: 600;
  font-size: 14px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 16px;
  font-size: 18px;
  color: #1a73e8;
  z-index: 1;
}

.form-input {
  width: 100%;
  padding: 16px 16px 16px 48px;
  border: 2px solid #e8eaed;
  border-radius: 16px;
  font-size: 16px;
  background: #ffffff;
  transition: all 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #1a73e8;
  box-shadow: 0 0 0 4px rgba(26, 115, 232, 0.1);
  transform: translateY(-1px);
}

.form-input::placeholder {
  color: #9aa0a6;
}

.login-btn {
  width: 100%;
  padding: 16px;
  background: #1a73e8;
  color: white;
  border: none;
  border-radius: 16px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(26, 115, 232, 0.3);
}

.login-btn:hover:not(:disabled) {
  background: #1557b0;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26, 115, 232, 0.4);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.btn-icon {
  font-size: 18px;
}

.error-message,
.success-message {
  padding: 12px 16px;
  border-radius: 12px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.error-message {
  background: #fce8e6;
  color: #d93025;
  border: 1px solid #fad2cf;
}

.success-message {
  background: #e6f4ea;
  color: #137333;
  border: 1px solid #b7dfb9;
}

.error-icon,
.success-icon {
  font-size: 16px;
}

.demo-info {
  background: #f8f9fa;
  border: 1px solid #e8eaed;
  border-radius: 16px;
  padding: 20px;
  text-align: center;
}

.demo-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a73e8;
  margin: 0 0 16px 0;
}

.demo-accounts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.demo-account {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #e8eaed;
}

.demo-divider {
  height: 1px;
  background: #e8eaed;
  margin: 8px 0;
}

.account-label {
  font-weight: 500;
  color: #5f6368;
}

.account-value {
  font-weight: 600;
  color: #202124;
  font-family: 'Courier New', monospace;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-page {
    padding: 15px;
  }
  
  .login-card {
    padding: 30px 20px;
  }
  
  .logo-title {
    font-size: 28px;
  }
  
  .logo-icon {
    font-size: 40px;
  }
  
  .form-input {
    padding: 14px 14px 14px 44px;
    font-size: 15px;
  }
  
  .login-btn {
    padding: 14px;
    font-size: 15px;
  }
}
</style> 