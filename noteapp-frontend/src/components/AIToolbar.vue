<template>
  <div class="ai-toolbar sidebar-mode">
    <div class="toolbar-header">
      <h4 class="toolbar-title">AI 助手</h4>
    </div>
    
    <div class="toolbar-content">
        <div class="tool-section">
          <h5 class="section-title">内容分析</h5>
          <div class="tool-buttons">
            <button 
              @click="analyzeContent" 
              :disabled="loading || !hasContent"
              class="tool-btn"
            >
              <span class="icon">📊</span>
              分析内容
            </button>
            <button 
              @click="generateTitle" 
              :disabled="loading || !hasContent"
              class="tool-btn"
            >
              <span class="icon">📝</span>
              生成标题
            </button>
          </div>
        </div>
        
        <div class="tool-section">
          <h5 class="section-title">内容优化</h5>
          <div class="tool-buttons">
            <button 
              @click="expandContent" 
              :disabled="loading || !hasContent"
              class="tool-btn"
            >
              <span class="icon">📈</span>
              内容扩展
            </button>
            <button 
              @click="correctText" 
              :disabled="loading || !hasContent"
              class="tool-btn"
            >
              <span class="icon">✅</span>
              文本纠错
            </button>
          </div>
        </div>
        
        <div class="tool-section">
          <h5 class="section-title">翻译工具</h5>
          <div class="tool-buttons">
            <button 
              @click="translateToEnglish" 
              :disabled="loading || !hasContent"
              class="tool-btn"
            >
              <span class="icon">🌐</span>
              翻译英文
            </button>
            <button 
              @click="translateToChinese" 
              :disabled="loading || !hasContent"
              class="tool-btn"
            >
              <span class="icon">🇨🇳</span>
              翻译中文
            </button>
          </div>
        </div>
        
        <div class="tool-section">
          <h5 class="section-title">快速问答</h5>
          <div class="qa-input">
            <textarea 
              v-model="qaQuestion" 
              placeholder="输入您的问题..."
              :disabled="loading"
              class="question-input"
              rows="3"
            ></textarea>
            <button 
              @click="askQuestion" 
              :disabled="loading || !qaQuestion.trim()"
              class="ask-btn"
            >
              提问
            </button>
          </div>
        </div>
        
        <div class="tool-section">
          <h5 class="section-title">系统</h5>
          <div class="tool-buttons">
            <button 
              @click="testConnection" 
              :disabled="loading"
              class="tool-btn"
            >
              <span class="icon">🔧</span>
              测试连接
            </button>
            <button 
              @click="showConfig" 
              class="tool-btn"
            >
              <span class="icon">⚙️</span>
              查看配置
            </button>
          </div>
        </div>
      </div>
    
    <!-- AI结果展示区域 -->
    <transition name="slide">
      <div v-if="aiResult" class="ai-result">
        <div class="result-header">
          <h5 class="result-title">AI 分析结果</h5>
          <button @click="closeResult" class="close-btn">×</button>
        </div>
        <div class="result-content">
          <div v-if="loading" class="loading">
            <div class="loading-spinner"></div>
            <div class="loading-text">
              <span class="loading-main">AI正在分析中，请稍候...</span>
              <span class="loading-tip">这可能需要几秒钟时间</span>
            </div>
          </div>
          <div v-else class="result-text" v-html="formatResult(aiResult)"></div>
        </div>
        <div class="result-actions">
          <button @click="applyResult" class="apply-btn">应用结果</button>
          <button @click="copyResult" class="copy-btn">复制结果</button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import aiService from '@/services/aiService';

export default {
  name: 'AIToolbar',
  props: {
    content: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      isExpanded: true, // 始终展开
      loading: false,
      aiResult: null,
      qaQuestion: '',
      resultType: 'content' // 默认结果类型是正文内容
    };
  },
  computed: {
    hasContent() {
      return this.content && this.content.trim().length > 0;
    }
  },
  methods: {
    async analyzeContent() {
      if (!this.hasContent) return;
      
      this.loading = true;
      this.aiResult = null;
      
      try {
        const response = await aiService.analyzeNote(this.content);
        
        if (response.success && response.content) {
          this.aiResult = response.content;
        } else {
          this.aiResult = response.message || 'AI服务暂时不可用，请稍后再试。';
        }
      } catch (error) {
        console.error('内容分析错误:', error);
        this.aiResult = '分析过程中发生错误，请重试。';
      } finally {
        this.loading = false;
      }
    },
    
    async generateTitle() {
      this.resultType = 'title';
      if (!this.hasContent) return;
      
      this.loading = true;
      this.aiResult = null;
      
      try {
        const response = await aiService.generateTitle(this.content);
        
        if (response.success && response.content) {
          this.aiResult = response.content;
        } else {
          this.aiResult = response.message || 'AI服务暂时不可用，请稍后再试。';
        }
      } catch (error) {
        console.error('标题生成错误:', error);
        this.aiResult = '标题生成过程中发生错误，请重试。';
      } finally {
        this.loading = false;
      }
    },
    
    async expandContent() {
      if (!this.hasContent) return;
      
      this.loading = true;
      this.aiResult = null;
      
      try {
        const response = await aiService.expandContent(this.content, 'general');
        
        if (response.success && response.content) {
          this.aiResult = response.content;
        } else {
          this.aiResult = response.message || 'AI服务暂时不可用，请稍后再试。';
        }
      } catch (error) {
        console.error('内容扩展错误:', error);
        this.aiResult = '内容扩展过程中发生错误，请重试。';
      } finally {
        this.loading = false;
      }
    },
    
    async correctText() {
      if (!this.hasContent) return;
      
      this.loading = true;
      this.aiResult = null;
      
      try {
        const response = await aiService.correctText(this.content);
        
        if (response.success && response.content) {
          this.aiResult = response.content;
        } else {
          this.aiResult = response.message || 'AI服务暂时不可用，请稍后再试。';
        }
      } catch (error) {
        console.error('文本纠错错误:', error);
        this.aiResult = '文本纠错过程中发生错误，请重试。';
      } finally {
        this.loading = false;
      }
    },
    
    async translateToEnglish() {
      if (!this.hasContent) return;
      
      this.loading = true;
      this.aiResult = null;
      
      try {
        const response = await aiService.translate(this.content, '英文');
        
        if (response.success && response.content) {
          this.aiResult = response.content;
        } else {
          this.aiResult = response.message || 'AI服务暂时不可用，请稍后再试。';
        }
      } catch (error) {
        console.error('翻译错误:', error);
        this.aiResult = '翻译过程中发生错误，请重试。';
      } finally {
        this.loading = false;
      }
    },
    
    async translateToChinese() {
      if (!this.hasContent) return;
      
      this.loading = true;
      this.aiResult = null;
      
      try {
        const response = await aiService.translate(this.content, '中文');
        
        if (response.success && response.content) {
          this.aiResult = response.content;
        } else {
          this.aiResult = response.message || 'AI服务暂时不可用，请稍后再试。';
        }
      } catch (error) {
        console.error('翻译错误:', error);
        this.aiResult = '翻译过程中发生错误，请重试。';
      } finally {
        this.loading = false;
      }
    },
    
    async askQuestion() {
      if (!this.qaQuestion.trim() || this.loading) return;
      
      this.loading = true;
      this.aiResult = null;
      
      try {
        const response = await aiService.qa(this.qaQuestion, this.content);
        
        if (response.success && response.content) {
          this.aiResult = response.content;
        } else {
          this.aiResult = response.message || 'AI服务暂时不可用，请稍后再试。';
        }
      } catch (error) {
        console.error('问答错误:', error);
        this.aiResult = '问答过程中发生错误，请重试。';
      } finally {
        this.loading = false;
        this.qaQuestion = '';
      }
    },
    
    async testConnection() {
      this.loading = true;
      this.aiResult = null;
      
      try {
        const response = await aiService.testConnection();
        
        if (response.success && response.content) {
          this.aiResult = `✅ 连接测试成功！\n\nAI回复：${response.content}`;
        } else {
          this.aiResult = `❌ 连接测试失败：${response.message}`;
        }
      } catch (error) {
        console.error('连接测试错误:', error);
        this.aiResult = '❌ 连接测试过程中发生错误，请重试。';
      } finally {
        this.loading = false;
      }
    },
    
    showConfig() {
      const config = aiService.getConfigInfo();
      this.aiResult = `🔧 API配置信息：\n\n` +
        `API地址：${config.apiUrl}\n` +
        `模型：${config.model}\n` +
        `API密钥：${config.apiKey}\n` +
        `超时时间：${config.timeout}ms`;
    },
    
    closeResult() {
      this.aiResult = null;
    },
    
     applyResult() {
      if (this.aiResult) {
        if (this.resultType === 'title') {
          this.$emit('apply-title', this.aiResult); // 应用到标题
        } else {
          this.$emit('apply-content', this.aiResult); // 应用到正文
        }
        this.closeResult();
      }
    },
    
    copyResult() {
      if (this.aiResult) {
        navigator.clipboard.writeText(this.aiResult).then(() => {
          this.$emit('show-message', '结果已复制到剪贴板');
        }).catch(() => {
          this.$emit('show-message', '复制失败，请手动复制');
        });
      }
    },
    
    formatResult(result) {
      return result.replace(/\n/g, '<br>');
    }
  }
};
</script>

<style scoped>
.ai-toolbar {
  background: #ffffff;
  border: 1px solid #e8eaed;
  border-radius: 16px;
  margin-bottom: 16px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
  position: relative;
  z-index: 10;
}

.toolbar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e8eaed;
}

.toolbar-title {
  margin: 0;
  color: #202124;
  font-size: 16px;
  font-weight: 600;
}

.toggle-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #1a73e8;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.toggle-btn:hover {
  background: #1557b0;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(26, 115, 232, 0.3);
}

.toggle-icon {
  font-size: 14px;
  font-weight: bold;
}

.toolbar-content {
  padding: 20px;
}

.tool-section {
  margin-bottom: 24px;
}

.tool-section:last-child {
  margin-bottom: 0;
}

.section-title {
  margin: 0 0 12px 0;
  color: #202124;
  font-size: 14px;
  font-weight: 600;
}

.tool-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tool-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background: #ffffff;
  border: 1px solid #e8eaed;
  border-radius: 8px;
  cursor: pointer;
  font-size: 12px;
  color: #5f6368;
  transition: all 0.3s ease;
  font-weight: 500;
}

.tool-btn:hover:not(:disabled) {
  background: #f8f9fa;
  border-color: #1a73e8;
  color: #1a73e8;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(26, 115, 232, 0.15);
}

.tool-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.tool-btn .icon {
  font-size: 14px;
}

.qa-input {
  display: flex;
  gap: 8px;
}

.question-input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #e8eaed;
  border-radius: 8px;
  font-size: 12px;
  background: #ffffff;
  transition: all 0.3s ease;
}

.question-input:focus {
  outline: none;
  border-color: #1a73e8;
  box-shadow: 0 0 0 3px rgba(26, 115, 232, 0.1);
}

.question-input:disabled {
  background: #f8f9fa;
  color: #9aa0a6;
}

.ask-btn {
  padding: 10px 16px;
  background: #1a73e8;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  transition: all 0.3s ease;
}

.ask-btn:hover:not(:disabled) {
  background: #1557b0;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(26, 115, 232, 0.3);
}

.ask-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

/* 过渡动画 */
.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
}

.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  max-height: 500px;
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.slide-enter-to,
.slide-leave-from {
  opacity: 1;
  transform: translateY(0);
}

/* AI结果区域 */
.ai-result {
  border-top: 1px solid #e8eaed;
  background: #f8f9fa;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #e8eaed;
  border-bottom: 1px solid #dadce0;
}

.result-title {
  margin: 0;
  color: #202124;
  font-size: 14px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #5f6368;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: #dadce0;
  color: #202124;
}

.result-content {
  padding: 20px;
  min-height: 120px;
  max-height: 300px;
  overflow-y: auto;
}

.loading {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #5f6368;
}

.loading-spinner {
  width: 24px;
  height: 24px;
  border: 2px solid #e8eaed;
  border-top: 2px solid #1a73e8;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.loading-main {
  font-size: 14px;
  font-weight: 500;
}

.loading-tip {
  font-size: 12px;
  opacity: 0.7;
}

.result-text {
  line-height: 1.6;
  color: #202124;
  font-size: 14px;
}

.result-actions {
  display: flex;
  gap: 8px;
  padding: 16px 20px;
  background: #e8eaed;
  border-top: 1px solid #dadce0;
}

.apply-btn, .copy-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.apply-btn {
  background: #34a853;
  color: white;
}

.apply-btn:hover {
  background: #2d8745;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(52, 168, 83, 0.3);
}

.copy-btn {
  background: #5f6368;
  color: white;
}

.copy-btn:hover {
  background: #4a4d51;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(95, 99, 104, 0.3);
}

/* 侧边栏模式样式 */
.ai-toolbar.sidebar-mode {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-left: 1px solid #e8eaed;
  overflow: hidden;
}

.sidebar-mode .toolbar-header {
  padding: 24px 28px 20px;
  border-bottom: 1px solid #e8eaed;
  background: #fafbfc;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sidebar-mode .toolbar-title {
  margin: 0;
  color: #1a1a1a;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.sidebar-mode .toggle-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background: linear-gradient(135deg, #1a73e8 0%, #4285f4 100%);
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(26, 115, 232, 0.25);
}

.sidebar-mode .toggle-btn:hover {
  background: linear-gradient(135deg, #1557b0 0%, #3367d6 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26, 115, 232, 0.35);
}

.sidebar-mode .toggle-icon {
  font-size: 16px;
  font-weight: bold;
}

.sidebar-mode .toolbar-content {
  flex: 1;
  padding: 24px 28px;
  overflow-y: auto;
  background: #ffffff;
}

.sidebar-mode .toolbar-content::-webkit-scrollbar {
  width: 6px;
}

.sidebar-mode .toolbar-content::-webkit-scrollbar-track {
  background: #f1f3f4;
  border-radius: 3px;
}

.sidebar-mode .toolbar-content::-webkit-scrollbar-thumb {
  background: #dadce0;
  border-radius: 3px;
}

.sidebar-mode .toolbar-content::-webkit-scrollbar-thumb:hover {
  background: #bdc1c6;
}

.sidebar-mode .tool-section {
  margin-bottom: 32px;
  padding: 20px;
  background: #fafbfc;
  border-radius: 12px;
  border: 1px solid #e8eaed;
}

.sidebar-mode .tool-section:last-child {
  margin-bottom: 0;
}

.sidebar-mode .section-title {
  margin: 0 0 16px 0;
  color: #1a1a1a;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.3px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.sidebar-mode .section-title::before {
  content: '';
  width: 4px;
  height: 16px;
  background: linear-gradient(135deg, #1a73e8, #4285f4);
  border-radius: 2px;
}

.sidebar-mode .tool-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.sidebar-mode .tool-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  background: #ffffff;
  border: 2px solid #e8eaed;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  color: #5f6368;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 600;
  min-width: 120px;
  justify-content: center;
}

.sidebar-mode .tool-btn:hover:not(:disabled) {
  background: #f8f9fa;
  border-color: #1a73e8;
  color: #1a73e8;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(26, 115, 232, 0.15);
}

.sidebar-mode .tool-btn:active:not(:disabled) {
  transform: translateY(0);
}

.sidebar-mode .tool-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  background: #f1f3f4;
  border-color: #dadce0;
  color: #9aa0a6;
}

.sidebar-mode .tool-btn .icon {
  font-size: 16px;
}

.sidebar-mode .qa-input {
  display: flex;
  gap: 12px;
  flex-direction: column;
}

.sidebar-mode .question-input {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e8eaed;
  border-radius: 10px;
  font-size: 14px;
  background: #ffffff;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 500;
  resize: vertical;
  min-height: 80px;
}

.sidebar-mode .question-input:focus {
  outline: none;
  border-color: #1a73e8;
  box-shadow: 0 0 0 4px rgba(26, 115, 232, 0.1);
}

.sidebar-mode .question-input:disabled {
  background: #f8f9fa;
  color: #9aa0a6;
}

.sidebar-mode .question-input::placeholder {
  color: #9aa0a6;
  font-weight: 400;
}

.sidebar-mode .ask-btn {
  padding: 12px 20px;
  background: linear-gradient(135deg, #1a73e8 0%, #4285f4 100%);
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(26, 115, 232, 0.25);
  align-self: flex-end;
}

.sidebar-mode .ask-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #1557b0 0%, #3367d6 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26, 115, 232, 0.35);
}

.sidebar-mode .ask-btn:active:not(:disabled) {
  transform: translateY(0);
}

.sidebar-mode .ask-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

/* 加载状态 */
.sidebar-mode .loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  color: #5f6368;
  font-weight: 500;
}

.sidebar-mode .loading::before {
  content: '';
  width: 20px;
  height: 20px;
  border: 2px solid #e8eaed;
  border-top: 2px solid #1a73e8;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-right: 12px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* AI结果区域 */
.sidebar-mode .ai-result {
  border-top: 1px solid #e8eaed;
  background: #f8f9fa;
  margin-top: 20px;
  border-radius: 12px;
  overflow: hidden;
}

.sidebar-mode .result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #e8f0fe;
  border-bottom: 1px solid #dadce0;
}

.sidebar-mode .result-title {
  margin: 0;
  color: #1a1a1a;
  font-size: 15px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
}

.sidebar-mode .result-title::before {
  content: '🤖';
  font-size: 16px;
}

.sidebar-mode .result-content {
  padding: 20px;
  background: #ffffff;
  font-size: 14px;
  line-height: 1.6;
  color: #1a1a1a;
  max-height: 300px;
  overflow-y: auto;
}

.sidebar-mode .result-content::-webkit-scrollbar {
  width: 6px;
}

.sidebar-mode .result-content::-webkit-scrollbar-track {
  background: #f1f3f4;
  border-radius: 3px;
}

.sidebar-mode .result-content::-webkit-scrollbar-thumb {
  background: #dadce0;
  border-radius: 3px;
}

.sidebar-mode .result-content::-webkit-scrollbar-thumb:hover {
  background: #bdc1c6;
}

.sidebar-mode .result-actions {
  padding: 16px 20px;
  background: #f8f9fa;
  border-top: 1px solid #e8eaed;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.sidebar-mode .result-btn {
  padding: 8px 16px;
  border: 2px solid #e8eaed;
  border-radius: 8px;
  background: #ffffff;
  color: #5f6368;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.sidebar-mode .result-btn:hover {
  background: #f8f9fa;
  border-color: #1a73e8;
  color: #1a73e8;
  transform: translateY(-1px);
}

.sidebar-mode .result-btn.primary {
  background: linear-gradient(135deg, #1a73e8 0%, #4285f4 100%);
  color: white;
  border-color: #1a73e8;
}

.sidebar-mode .result-btn.primary:hover {
  background: linear-gradient(135deg, #1557b0 0%, #3367d6 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(26, 115, 232, 0.25);
}

/* 响应式设计 */
@media (max-width: 1600px) {
  .sidebar-mode .toolbar-content {
    padding: 20px 24px;
  }
  
  .sidebar-mode .tool-section {
    padding: 16px;
  }
  
  .sidebar-mode .tool-btn {
    min-width: 100px;
    padding: 10px 14px;
  }
}

@media (max-width: 1400px) {
  .sidebar-mode .toolbar-header {
    padding: 20px 24px 16px;
  }
  
  .sidebar-mode .toolbar-content {
    padding: 16px 20px;
  }
  
  .sidebar-mode .tool-section {
    padding: 12px;
    margin-bottom: 24px;
  }
  
  .sidebar-mode .tool-btn {
    min-width: 90px;
    padding: 8px 12px;
    font-size: 12px;
  }
}

@media (max-width: 768px) {
  .sidebar-mode .toolbar-header {
    padding: 16px 20px 12px;
  }
  
  .sidebar-mode .toolbar-content {
    padding: 12px 16px;
  }
  
  .sidebar-mode .tool-section {
    padding: 12px;
    margin-bottom: 16px;
  }
  
  .sidebar-mode .tool-buttons {
    gap: 8px;
  }
  
  .sidebar-mode .tool-btn {
    min-width: 80px;
    padding: 8px 10px;
    font-size: 11px;
  }
  
  .sidebar-mode .question-input {
    min-height: 60px;
    font-size: 13px;
  }
  
  .sidebar-mode .ask-btn {
    padding: 10px 16px;
    font-size: 13px;
  }
}
</style>
