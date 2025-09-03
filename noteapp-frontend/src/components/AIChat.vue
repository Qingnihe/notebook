<template>
  <div class="ai-chat">
    <div class="chat-header">
      <h3>AI 助手</h3>
      <button @click="clearChat" class="clear-btn" :disabled="loading">
        清空对话
      </button>
    </div>

    <div class="chat-messages" ref="messagesContainer">
      <div 
        v-for="(message, index) in messages" 
        :key="index" 
        :class="['message', message.role]"
      >
        <div class="message-avatar">
          <span v-if="message.role === 'user'">👤</span>
          <span v-else>🤖</span>
        </div>
        <div class="message-content">
          <div class="message-text" v-html="formatMessage(message.content)"></div>
          <div class="message-time">{{ formatTime(message.timestamp) }}</div>
        </div>
      </div>
      
      <div v-if="loading" class="message assistant">
        <div class="message-avatar">🤖</div>
        <div class="message-content">
          <div class="loading-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    </div>

    <div class="chat-input">
      <div class="input-container">
        <textarea
          v-model="inputMessage"
          @keydown.enter.prevent="sendMessage"
          placeholder="输入您的问题..."
          :disabled="loading"
          rows="3"
          class="message-input"
        ></textarea>
        <button 
          @click="sendMessage" 
          :disabled="loading || !inputMessage.trim()"
          class="send-btn"
        >
          <span v-if="loading">发送中...</span>
          <span v-else>发送</span>
        </button>
      </div>
      
      <div class="quick-actions">
        <button 
          v-for="action in quickActions" 
          :key="action.label"
          @click="useQuickAction(action)"
          :disabled="loading"
          class="quick-action-btn"
        >
          {{ action.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import aiService from '@/services/aiService';

export default {
  name: 'AIChat',
  data() {
    return {
      messages: [],
      inputMessage: '',
      loading: false,
      quickActions: [
        { label: '分析笔记', action: 'analyze' },
        { label: '生成标题', action: 'title' },
        { label: '内容扩展', action: 'expand' },
        { label: '文本纠错', action: 'correct' },
        { label: '翻译', action: 'translate' }
      ]
    };
  },
  mounted() {
    this.addWelcomeMessage();
  },
  methods: {
    addWelcomeMessage() {
      this.messages.push({
        role: 'assistant',
        content: '你好！我是AI助手，可以帮助你分析笔记、生成标题、扩展内容等。有什么我可以帮助你的吗？',
        timestamp: new Date()
      });
    },
    
    async sendMessage() {
      if (!this.inputMessage.trim() || this.loading) return;
      
      const userMessage = this.inputMessage.trim();
      this.inputMessage = '';
      
      // 添加用户消息
      this.messages.push({
        role: 'user',
        content: userMessage,
        timestamp: new Date()
      });
      
      this.loading = true;
      this.scrollToBottom();
      
      try {
        const response = await aiService.chat(userMessage);
        
        if (response.success && response.data) {
          const aiContent = response.data.choices?.[0]?.message?.content || '抱歉，我没有得到有效的回复。';
          this.messages.push({
            role: 'assistant',
            content: aiContent,
            timestamp: new Date()
          });
        } else {
          this.messages.push({
            role: 'assistant',
            content: '抱歉，AI服务暂时不可用，请稍后再试。',
            timestamp: new Date()
          });
        }
      } catch (error) {
        console.error('AI聊天错误:', error);
        this.messages.push({
          role: 'assistant',
          content: '抱歉，发生了错误，请稍后再试。',
          timestamp: new Date()
        });
      } finally {
        this.loading = false;
        this.scrollToBottom();
      }
    },
    
    async useQuickAction(action) {
      if (this.loading) return;
      
      let prompt = '';
      let systemPrompt = '';
      
      switch (action.action) {
        case 'analyze':
          prompt = '请分析以下笔记内容，提供摘要、关键词和分类建议：';
          systemPrompt = '你是一个专业的笔记分析助手。';
          break;
        case 'title':
          prompt = '请为以下笔记内容生成一个简洁的标题：';
          systemPrompt = '你是一个专业的标题生成助手。';
          break;
        case 'expand':
          prompt = '请对以下笔记内容进行扩展和补充：';
          systemPrompt = '你是一个内容扩展助手。';
          break;
        case 'correct':
          prompt = '请检查并纠正以下文本中的错误：';
          systemPrompt = '你是一个文本纠错助手。';
          break;
        case 'translate':
          prompt = '请将以下文本翻译成英文：';
          systemPrompt = '你是一个翻译助手。';
          break;
      }
      
      this.inputMessage = prompt;
      this.$nextTick(() => {
        this.sendMessage();
      });
    },
    
    clearChat() {
      this.messages = [];
      this.addWelcomeMessage();
    },
    
    scrollToBottom() {
      this.$nextTick(() => {
        const container = this.$refs.messagesContainer;
        if (container) {
          container.scrollTop = container.scrollHeight;
        }
      });
    },
    
    formatMessage(content) {
      // 简单的markdown格式化
      return content
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>');
    },
    
    formatTime(timestamp) {
      return new Date(timestamp).toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }
};
</script>

<style scoped>
.ai-chat {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
  border-radius: 8px;
  overflow: hidden;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fff;
  border-bottom: 1px solid #e9ecef;
}

.chat-header h3 {
  margin: 0;
  color: #333;
  font-size: 18px;
}

.clear-btn {
  padding: 6px 12px;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.clear-btn:hover:not(:disabled) {
  background: #5a6268;
}

.clear-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message {
  display: flex;
  gap: 12px;
  max-width: 80%;
}

.message.user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message.assistant {
  align-self: flex-start;
}

.message-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e9ecef;
  font-size: 16px;
  flex-shrink: 0;
}

.message-content {
  background: white;
  padding: 12px 16px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  max-width: calc(100% - 44px);
}

.message.user .message-content {
  background: #007bff;
  color: white;
}

.message-text {
  line-height: 1.5;
  word-wrap: break-word;
}

.message-time {
  font-size: 11px;
  color: #6c757d;
  margin-top: 4px;
  opacity: 0.8;
}

.message.user .message-time {
  color: rgba(255, 255, 255, 0.8);
}

.loading-indicator {
  display: flex;
  gap: 4px;
  align-items: center;
}

.loading-indicator span {
  width: 8px;
  height: 8px;
  background: #007bff;
  border-radius: 50%;
  animation: bounce 1.4s ease-in-out infinite both;
}

.loading-indicator span:nth-child(1) { animation-delay: -0.32s; }
.loading-indicator span:nth-child(2) { animation-delay: -0.16s; }

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

.chat-input {
  padding: 20px;
  background: white;
  border-top: 1px solid #e9ecef;
}

.input-container {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.message-input {
  flex: 1;
  padding: 12px;
  border: 1px solid #ced4da;
  border-radius: 8px;
  resize: none;
  font-family: inherit;
  font-size: 14px;
}

.message-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.send-btn {
  padding: 12px 24px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  white-space: nowrap;
}

.send-btn:hover:not(:disabled) {
  background: #0056b3;
}

.send-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.quick-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.quick-action-btn {
  padding: 6px 12px;
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 16px;
  cursor: pointer;
  font-size: 12px;
  color: #495057;
}

.quick-action-btn:hover:not(:disabled) {
  background: #e9ecef;
  border-color: #adb5bd;
}

.quick-action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
