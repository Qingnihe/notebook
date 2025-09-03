<template>
  <div id="app">
    <!-- 顶部导航栏 -->
    <nav v-if="showNav" class="top-nav">
      <div class="nav-container">
        <div class="nav-brand">
          <router-link to="/home" class="brand-link">
            <span class="brand-icon">📝</span>
            <span class="brand-text">智能笔记</span>
          </router-link>
        </div>
        
        <div class="nav-menu">
          <router-link to="/home" class="nav-link" active-class="active">
            <span class="nav-icon">📋</span>
            笔记
          </router-link>
          <router-link to="/ai" class="nav-link" active-class="active">
            <span class="nav-icon">🤖</span>
            AI助手
          </router-link>
        </div>
        
        <div class="nav-actions">
          <button @click="logout" class="nav-btn logout-btn">
            <span class="btn-icon">🚪</span>
            退出
          </button>
        </div>
      </div>
    </nav>
    
    <!-- 主内容区域 -->
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script>
export default {
  name: 'App',
  computed: {
    showNav() {
      return this.$route.path !== '/';
    }
  },
  methods: {
    logout() {
      // 清除认证信息
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_info');
      
      // 跳转到登录页
      this.$router.push('/');
    }
  }
};
</script>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: #ffffff;
  color: #333;
  line-height: 1.6;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 顶部导航栏样式 */
.top-nav {
  background: #ffffff;
  border-bottom: 1px solid #e8eaed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 70px;
}

.nav-brand {
  display: flex;
  align-items: center;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: #333;
  font-weight: 700;
  font-size: 20px;
  transition: all 0.3s ease;
}

.brand-link:hover {
  transform: translateY(-1px);
  color: #1a73e8;
}

.brand-icon {
  font-size: 28px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.brand-text {
  background: linear-gradient(135deg, #1a73e8, #4285f4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-menu {
  display: flex;
  gap: 30px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: #5f6368;
  font-weight: 500;
  padding: 10px 16px;
  border-radius: 12px;
  transition: all 0.3s ease;
  position: relative;
}

.nav-link:hover {
  color: #1a73e8;
  background: #f8f9fa;
  transform: translateY(-1px);
}

.nav-link.active {
  color: #1a73e8;
  background: #e8f0fe;
  box-shadow: 0 2px 8px rgba(26, 115, 232, 0.15);
}

.nav-icon {
  font-size: 18px;
}

.nav-actions {
  display: flex;
  gap: 12px;
}

.nav-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: none;
  border-radius: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
}

.logout-btn {
  background: #f8f9fa;
  color: #5f6368;
  border: 1px solid #dadce0;
}

.logout-btn:hover {
  background: #f1f3f4;
  color: #202124;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.btn-icon {
  font-size: 16px;
}

/* 主内容区域 */
.main-content {
  flex: 1;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

/* 通用按钮样式 */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border: none;
  border-radius: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  font-size: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.btn-primary {
  background: #1a73e8;
  color: white;
}

.btn-primary:hover {
  background: #1557b0;
}

.btn-secondary {
  background: #ffffff;
  color: #5f6368;
  border: 1px solid #dadce0;
}

.btn-secondary:hover {
  background: #f8f9fa;
  border-color: #1a73e8;
  color: #1a73e8;
}

.btn-success {
  background: #34a853;
  color: white;
}

.btn-success:hover {
  background: #2d8745;
}

.btn-danger {
  background: #ea4335;
  color: white;
}

.btn-danger:hover {
  background: #d93025;
}

/* 通用输入框样式 */
.input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e8eaed;
  border-radius: 12px;
  font-size: 14px;
  background: #ffffff;
  transition: all 0.3s ease;
}

.input:focus {
  outline: none;
  border-color: #1a73e8;
  box-shadow: 0 0 0 3px rgba(26, 115, 232, 0.1);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .nav-container {
    padding: 0 15px;
    height: 60px;
  }
  
  .brand-text {
    display: none;
  }
  
  .nav-menu {
    gap: 15px;
  }
  
  .nav-link {
    padding: 8px 12px;
    font-size: 13px;
  }
  
  .nav-link span:not(.nav-icon) {
    display: none;
  }
  
  .main-content {
    padding: 15px;
  }
}

@media (max-width: 480px) {
  .nav-container {
    padding: 0 10px;
  }
  
  .nav-actions {
    gap: 8px;
  }
  
  .nav-btn {
    padding: 8px 12px;
    font-size: 12px;
  }
  
  .btn-icon {
    font-size: 14px;
  }
}
</style>
