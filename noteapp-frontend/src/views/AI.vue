<template>
  <div class="ai-page">
    <div class="page-header">
      <div class="header-content">
        <div class="header-icon">🤖</div>
        <div class="header-text">
          <h1 class="page-title">AI 智能助手</h1>
          <p class="page-subtitle">与AI对话，总结和分析您的所有笔记</p>
        </div>
      </div>
    </div>

    <div class="chat-section">
      <div class="chat-container">
        <div class="chat-messages" ref="messagesContainer">
          <div
            v-for="(message, index) in messages"
            :key="index"
            :class="['message', message.role]"
          >
            <div class="message-avatar">
              <span v-if="message.role === 'user'" class="user-avatar">👤</span>
              <span v-else class="ai-avatar">🤖</span>
            </div>
            <div class="message-content">
              <div class="message-text" v-html="formatMessage(message.content)"></div>
              <div class="message-time">{{ formatTime(message.timestamp) }}</div>
            </div>
          </div>
          
          <div v-if="isLoading" class="message ai">
            <div class="message-avatar">
              <span class="ai-avatar">🤖</span>
            </div>
            <div class="message-content">
              <div class="loading-indicator">
                <div class="loading-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <div class="loading-text">AI正在思考中...</div>
              </div>
            </div>
          </div>
        </div>

        <div class="chat-input-area">
          <div class="input-container">
            <textarea
              v-model="userInput"
              @keydown.enter.prevent="sendMessage"
              placeholder="输入您的问题，例如：总结我所有的笔记、分析我的写作风格、查找特定主题的笔记..."
              class="chat-input"
              rows="3"
            ></textarea>
            <button 
              @click="sendMessage" 
              :disabled="isLoading || !userInput.trim()"
              class="send-btn"
            >
              <span class="send-icon">📤</span>
            </button>
          </div>
          
          <div class="quick-actions">
            <button @click="testConnection" class="quick-btn test-btn" :disabled="isLoading">
              🔧 测试连接
            </button>
            <button @click="askToSummarize" class="quick-btn" :disabled="isLoading">
              📊 总结所有笔记
            </button>
            <button @click="askToAnalyze" class="quick-btn" :disabled="isLoading">
              🔍 分析写作风格
            </button>
            <button @click="askToFind" class="quick-btn" :disabled="isLoading">
              🔎 查找主题笔记
            </button>
            <button @click="askToOrganize" class="quick-btn" :disabled="isLoading">
              📁 整理笔记建议
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import aiService from '@/services/aiService';
import { notesService } from '@/services';

export default {
  name: 'AI',
  data() {
    return {
      messages: [
        {
          role: 'assistant',
          content: '您好！我是您的AI智能助手。我可以帮助您总结和分析所有笔记，提供写作建议，查找特定内容，以及更多功能。请告诉我您需要什么帮助？',
          timestamp: new Date()
        }
      ],
      userInput: '',
      isLoading: false
    };
  },
  mounted() {
    this.scrollToBottom();
  },
  updated() {
    this.scrollToBottom();
  },
  methods: {
    async sendMessage() {
      if (!this.userInput.trim() || this.isLoading) return;
      
      const userMessage = this.userInput.trim();
      this.messages.push({
        role: 'user',
        content: userMessage,
        timestamp: new Date()
      });
      
      this.userInput = '';
      this.isLoading = true;
      
      try {
        // 获取所有笔记内容
        console.log('开始获取笔记数据...');
        const notesResponse = await notesService.list();
        console.log('笔记服务响应:', notesResponse);
        
        let notes = [];
        
        // 处理不同的响应格式
        if (notesResponse && Array.isArray(notesResponse)) {
          notes = notesResponse;
        } else if (notesResponse && notesResponse.data && Array.isArray(notesResponse.data)) {
          notes = notesResponse.data;
        } else if (notesResponse && notesResponse.code === 200 && Array.isArray(notesResponse.data)) {
          notes = notesResponse.data;
        } else {
          console.warn('笔记数据格式异常:', notesResponse);
          notes = [];
        }
        
        console.log('处理后的笔记数据:', notes);
        
        // 构建笔记上下文
        let notesContext = '';
        if (notes.length > 0) {
          notesContext = notes.map(note => 
            `标题：${note.title || '无标题'}\n内容：${note.content || '无内容'}`
          ).join('\n\n');
        } else {
          notesContext = '用户目前还没有创建任何笔记。';
        }
        
        console.log('构建的笔记上下文长度:', notesContext.length);
        
        const systemPrompt = `你是一个专业的笔记分析助手。用户的所有笔记内容如下：

${notesContext}

请根据用户的问题，基于以上笔记内容进行分析和回答。如果用户询问的内容在笔记中没有相关信息，请诚实地说明。如果用户还没有创建笔记，请鼓励他们开始创建笔记。`;

        console.log('发送AI请求...');
        const response = await aiService.request([
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ]);
        
        console.log('AI响应:', response);
        
        if (response.success) {
          this.messages.push({
            role: 'assistant',
            content: response.content,
            timestamp: new Date()
          });
        } else {
          this.messages.push({
            role: 'assistant',
            content: response.message || '抱歉，我遇到了一些问题。请稍后再试。',
            timestamp: new Date()
          });
        }
      } catch (error) {
        console.error('AI请求失败:', error);
        this.messages.push({
          role: 'assistant',
          content: '抱歉，我遇到了一些问题。请稍后再试。',
          timestamp: new Date()
        });
      } finally {
        this.isLoading = false;
      }
    },
    
    async askToSummarize() {
      this.userInput = '请总结我所有的笔记内容，包括主要主题、关键信息和重要观点。';
      await this.sendMessage();
    },
    
    async askToAnalyze() {
      this.userInput = '请分析我的写作风格，包括常用词汇、句式结构、主题偏好等。';
      await this.sendMessage();
    },
    
    async askToFind() {
      this.userInput = '请帮我查找所有与特定主题相关的笔记内容。';
      await this.sendMessage();
    },
    
    async askToOrganize() {
      this.userInput = '请为我的笔记提供整理建议，包括分类方法、标签建议等。';
      await this.sendMessage();
    },

    async testConnection() {
      this.messages.push({
        role: 'user',
        content: '测试AI服务连接。',
        timestamp: new Date()
      });
      this.isLoading = true;
      try {
        const response = await aiService.request([{ role: 'user', content: '测试连接' }]);
        if (response.success) {
          this.messages.push({
            role: 'assistant',
            content: `连接成功！AI服务响应：${response.content}`,
            timestamp: new Date()
          });
        } else {
          this.messages.push({
            role: 'assistant',
            content: `连接失败。AI服务响应：${response.message || '未知错误'}`,
            timestamp: new Date()
          });
        }
      } catch (error) {
        console.error('AI服务连接测试失败:', error);
        this.messages.push({
          role: 'assistant',
          content: `连接失败。请检查AI服务配置。`,
          timestamp: new Date()
        });
      } finally {
        this.isLoading = false;
      }
    },
    
    formatMessage(content) {
      // 简单的消息格式化，支持换行
      return content.replace(/\n/g, '<br>');
    },
    
    formatTime(timestamp) {
      return timestamp.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    },
    
    scrollToBottom() {
      this.$nextTick(() => {
        if (this.$refs.messagesContainer) {
          this.$refs.messagesContainer.scrollTop = this.$refs.messagesContainer.scrollHeight;
        }
      });
    }
  }
};
</script>

<style scoped>
.ai-page {
  min-height: 100vh;
  background: #ffffff;
  padding: 20px;
}

.page-header {
  background: #ffffff;
  border: 1px solid #e8eaed;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  font-size: 32px;
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.header-text {
  flex: 1;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #202124;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 16px;
  color: #5f6368;
  margin: 0;
}

.chat-section {
  background: #ffffff;
  border: 1px solid #e8eaed;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 200px);
}

.chat-messages {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background: #fafbfc;
}

.message {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  animation: fadeIn 0.3s ease-in;
}

.message.user {
  flex-direction: row-reverse;
}

.message-avatar {
  flex-shrink: 0;
}

.user-avatar, .ai-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.user-avatar {
  background: #1a73e8;
  color: white;
}

.ai-avatar {
  background: #34a853;
  color: white;
}

.message-content {
  flex: 1;
  max-width: 70%;
}

.message.user .message-content {
  text-align: right;
}

.message-text {
  background: white;
  padding: 16px 20px;
  border-radius: 18px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  line-height: 1.6;
  color: #202124;
}

.message.user .message-text {
  background: #1a73e8;
  color: white;
}

.message-time {
  font-size: 12px;
  color: #9aa0a6;
  margin-top: 8px;
}

.message.user .message-time {
  text-align: right;
}

.loading-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.loading-dots {
  display: flex;
  gap: 4px;
}

.loading-dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #1a73e8;
  animation: bounce 1.4s infinite ease-in-out;
}

.loading-dots span:nth-child(1) { animation-delay: -0.32s; }
.loading-dots span:nth-child(2) { animation-delay: -0.16s; }

.loading-text {
  font-size: 14px;
  color: #5f6368;
}

.chat-input-area {
  padding: 24px;
  background: white;
  border-top: 1px solid #e8eaed;
}

.input-container {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.chat-input {
  flex: 1;
  padding: 16px 20px;
  border: 2px solid #e8eaed;
  border-radius: 24px;
  font-size: 16px;
  line-height: 1.5;
  resize: none;
  outline: none;
  transition: border-color 0.2s ease;
}

.chat-input:focus {
  border-color: #1a73e8;
}

.send-btn {
  width: 48px;
  height: 48px;
  border: none;
  border-radius: 50%;
  background: #1a73e8;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.send-btn:hover:not(:disabled) {
  background: #1557b0;
  transform: scale(1.05);
}

.send-btn:disabled {
  background: #dadce0;
  cursor: not-allowed;
}

.send-icon {
  font-size: 18px;
}

.quick-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.quick-btn {
  padding: 8px 16px;
  border: 1px solid #e8eaed;
  border-radius: 20px;
  background: white;
  color: #5f6368;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.quick-btn:hover:not(:disabled) {
  background: #f8f9fa;
  border-color: #1a73e8;
  color: #1a73e8;
}

.quick-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.test-btn {
  background: #4285f4; /* Google blue */
  color: white;
}

.test-btn:hover:not(:disabled) {
  background: #3367d6;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

@media (max-width: 768px) {
  .ai-page {
    padding: 12px;
  }
  
  .page-header {
    padding: 16px;
  }
  
  .header-content {
    flex-direction: column;
    text-align: center;
  }
  
  .message-content {
    max-width: 85%;
  }
  
  .quick-actions {
    justify-content: center;
  }
}
</style>
