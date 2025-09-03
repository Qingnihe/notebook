<template>
  <div class="notes-page">
    <div class="notes-container">
      <!-- 侧边栏 -->
      <aside class="sidebar">
        <div class="sidebar-header">
          <h2 class="sidebar-title">我的笔记</h2>
          <button @click="createNote" class="create-btn">
            <span class="btn-icon">➕</span>
            新建
          </button>
        </div>
        
        <div class="search-container">
          <div class="search-wrapper">
            <span class="search-icon">🔍</span>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索笔记..."
              class="search-input"
            />
          </div>
        </div>
        
        <div class="notes-list">
          <div
            v-for="note in filteredNotes"
            :key="note.id"
            @click="selectNote(note)"
            :class="['note-item', { active: selectedNote?.id === note.id }]"
          >
            <div class="note-header">
              <h3 class="note-title">{{ note.title || '无标题笔记' }}</h3>
              <span class="note-date">{{ formatDate(note.updatedAt) }}</span>
            </div>
            <p class="note-preview">{{ getNotePreview(note.content) }}</p>
            <div class="note-meta">
              <span class="char-count">{{ note.content?.length || 0 }} 字符</span>
            </div>
          </div>
          
          <div v-if="filteredNotes.length === 0" class="empty-state">
            <div class="empty-icon">📝</div>
            <p class="empty-text">暂无笔记</p>
            <button @click="createNote" class="empty-btn">创建第一篇笔记</button>
          </div>
        </div>
      </aside>
      
      <!-- 编辑器区域 -->
      <main class="editor-area">
        <div v-if="selectedNote" class="editor-container">
          <div class="editor-header">
            <input
              v-model="selectedNote.title"
              type="text"
              placeholder="笔记标题..."
              class="title-input"
              @blur="saveNote"
            />
            <div class="editor-actions">
              <button @click="deleteNote" class="action-btn delete-btn" title="删除笔记">
                <span class="action-icon">🗑️</span>
                <span class="action-text">删除</span>
              </button>
            </div>
          </div>
          
          <div class="editor-content">
            <textarea
              v-model="selectedNote.content"
              placeholder="开始编写您的笔记..."
              class="content-textarea"
              @input="autoSave"
            ></textarea>
          </div>
          
          <div class="editor-footer">
            <span class="save-status">{{ saveStatus }}</span>
            <span class="char-count">{{ selectedNote.content?.length || 0 }} 字符</span>
          </div>
        </div>
        
        <div v-else class="welcome-screen">
          <div class="welcome-content">
            <div class="welcome-icon">📝</div>
            <h2 class="welcome-title">欢迎使用智能笔记</h2>
            <p class="welcome-subtitle">点击左侧"新建"按钮开始创建您的第一篇笔记</p>
            <button @click="createNote" class="welcome-btn">开始写作</button>
          </div>
        </div>
      </main>
      
      <!-- AI工具栏 - 移到右侧 -->
      <aside class="ai-sidebar" v-if="selectedNote">
        <AIToolbar
          :content="selectedNote.content"
          @apply-content="applyAIContent"
          @apply-title="applyAITitle"
          @show-message="showMessage"
        />
      </aside>
    </div>
  </div>
</template>

<script>
import AIToolbar from '@/components/AIToolbar.vue';
import { notesService } from '@/services';

export default {
  name: 'NotesList',
  components: {
    AIToolbar
  },
  data() {
    return {
      notes: [],
      selectedNote: null,
      searchQuery: '',
      saveStatus: '已保存',
      saveTimeout: null
    };
  },
  computed: {
    filteredNotes() {
      if (!this.searchQuery.trim()) {
        return this.notes;
      }
      const query = this.searchQuery.toLowerCase();
      return this.notes.filter(note => 
        note.title?.toLowerCase().includes(query) ||
        note.content?.toLowerCase().includes(query)
      );
    }
  },
  async mounted() {
    console.log('NotesList组件已挂载');
    await this.loadNotes();
  },
  methods: {
    async loadNotes() {
      try {
        const response = await notesService.list();
        console.log('加载笔记响应:', response);
        // 检查响应格式
        if (response && Array.isArray(response)) {
          this.notes = response;
        } else if (response && response.data && Array.isArray(response.data)) {
          this.notes = response.data;
        } else {
          this.notes = [];
        }
        
        if (this.notes.length > 0 && !this.selectedNote) {
          this.selectNote(this.notes[0]);
        }
      } catch (error) {
        console.error('加载笔记失败:', error);
        this.notes = [];
      }
    },
    
    async createNote() {
      try {
        const response = await notesService.create({
          title: '新笔记',
          content: ''
        });
        
        console.log('创建笔记响应:', response);
        let newNote;
        
        if (response && response.data) {
          newNote = response.data;
        } else if (response && response.id) {
          newNote = response;
        } else {
          // 如果后端没有返回数据，创建一个本地笔记对象
          newNote = {
            id: Date.now().toString(),
            title: '新笔记',
            content: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
        }
        
        this.notes.unshift(newNote);
        this.selectNote(newNote);
      } catch (error) {
        console.error('创建笔记失败:', error);
        // 创建本地笔记作为备选方案
        const newNote = {
          id: Date.now().toString(),
          title: '新笔记',
          content: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        this.notes.unshift(newNote);
        this.selectNote(newNote);
      }
    },
    
    selectNote(note) {
      this.selectedNote = { ...note };
    },
    
    async saveNote() {
      if (!this.selectedNote) return;
      
      try {
        const response = await notesService.update(this.selectedNote.id, {
          title: this.selectedNote.title,
          content: this.selectedNote.content
        });
        
        console.log('保存笔记响应:', response);
        const index = this.notes.findIndex(n => n.id === this.selectedNote.id);
        if (index !== -1) {
          this.notes[index] = { ...this.selectedNote };
        }
        this.saveStatus = '已保存';
      } catch (error) {
        console.error('保存笔记失败:', error);
        // 即使保存失败，也更新本地状态
        const index = this.notes.findIndex(n => n.id === this.selectedNote.id);
        if (index !== -1) {
          this.notes[index] = { ...this.selectedNote };
        }
        this.saveStatus = '保存失败';
      }
    },
    
    async deleteNote() {
      if (!this.selectedNote) return;
      
      if (!confirm('确定要删除这篇笔记吗？')) return;
      
      try {
        const response = await notesService.remove(this.selectedNote.id);
        console.log('删除笔记响应:', response);
        const index = this.notes.findIndex(n => n.id === this.selectedNote.id);
        if (index !== -1) {
          this.notes.splice(index, 1);
        }
        this.selectedNote = this.notes.length > 0 ? this.notes[0] : null;
      } catch (error) {
        console.error('删除笔记失败:', error);
      }
    },
    
    autoSave() {
      this.saveStatus = '保存中...';
      
      if (this.saveTimeout) {
        clearTimeout(this.saveTimeout);
      }
      
      this.saveTimeout = setTimeout(() => {
        this.saveNote();
      }, 1000);
    },
    
    applyAIContent(result) {
      if (this.selectedNote) {
        this.selectedNote.content = result;
        this.autoSave();
      }
    },

    // 应用到标题
    applyAITitle(result) {
      if (this.selectedNote) {
        this.selectedNote.title = result;
        this.autoSave();
      }
    },
    
    showMessage(message) {
      // 可以添加一个消息提示组件
      console.log(message);
    },
    
    formatDate(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    },
    
    getNotePreview(content) {
      if (!content) return '暂无内容';
      return content.length > 100 ? content.substring(0, 100) + '...' : content;
    }
  }
};
</script>

<style scoped>
.notes-page {
  height: calc(100vh - 110px);
  background: #fafafa;
  overflow: hidden;
}

.notes-container {
  display: flex;
  height: 100%;
  gap: 0;
  max-width: 100%;
  background: #ffffff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border-radius: 12px;
  margin: 16px;
  overflow: hidden;
}

/* 侧边栏样式 */
.sidebar {
  width: 320px;
  min-width: 320px;
  background: #ffffff;
  border-right: 1px solid #e8eaed;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.sidebar-header {
  padding: 24px 28px 20px;
  border-bottom: 1px solid #e8eaed;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fafbfc;
}

.sidebar-title {
  font-size: 22px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
  letter-spacing: -0.5px;
}

.create-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background: linear-gradient(135deg, #1a73e8 0%, #4285f4 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(26, 115, 232, 0.25);
}

.create-btn:hover {
  background: linear-gradient(135deg, #1557b0 0%, #3367d6 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26, 115, 232, 0.35);
}

.create-btn:active {
  transform: translateY(0);
}

.btn-icon {
  font-size: 16px;
}

.search-container {
  padding: 20px 28px 16px;
  border-bottom: 1px solid #e8eaed;
  background: #ffffff;
}

.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 14px;
  font-size: 16px;
  color: #9aa0a6;
  z-index: 1;
}

.search-input {
  width: 100%;
  padding: 12px 12px 12px 40px;
  border: 2px solid #e8eaed;
  border-radius: 12px;
  font-size: 14px;
  background: #ffffff;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 500;
}

.search-input:focus {
  outline: none;
  border-color: #1a73e8;
  box-shadow: 0 0 0 4px rgba(26, 115, 232, 0.1);
  background: #ffffff;
}

.search-input::placeholder {
  color: #9aa0a6;
  font-weight: 400;
}

.notes-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px 0;
  background: #ffffff;
}

.notes-list::-webkit-scrollbar {
  width: 6px;
}

.notes-list::-webkit-scrollbar-track {
  background: #f1f3f4;
  border-radius: 3px;
}

.notes-list::-webkit-scrollbar-thumb {
  background: #dadce0;
  border-radius: 3px;
}

.notes-list::-webkit-scrollbar-thumb:hover {
  background: #bdc1c6;
}

.note-item {
  padding: 20px 28px;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 2px solid transparent;
  margin: 0 12px 12px 12px;
  background: #ffffff;
  position: relative;
  overflow: hidden;
}

.note-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #1a73e8, #4285f4);
  transform: scaleX(0);
  transition: transform 0.3s ease;
}

.note-item:hover {
  background: #f8f9fa;
  border-color: #e8eaed;
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.note-item:hover::before {
  transform: scaleX(1);
}

.note-item.active {
  background: #e8f0fe;
  border-color: #1a73e8;
  box-shadow: 0 4px 16px rgba(26, 115, 232, 0.15);
  transform: translateY(-1px);
}

.note-item.active::before {
  transform: scaleX(1);
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.note-title {
  font-size: 17px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.3;
}

.note-date {
  font-size: 12px;
  color: #9aa0a6;
  white-space: nowrap;
  margin-left: 12px;
  font-weight: 500;
  background: #f1f3f4;
  padding: 4px 8px;
  border-radius: 6px;
}

.note-preview {
  font-size: 14px;
  color: #5f6368;
  margin: 0 0 12px 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-weight: 400;
}

.note-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.char-count {
  font-size: 12px;
  color: #9aa0a6;
  font-weight: 500;
  background: #f1f3f4;
  padding: 4px 8px;
  border-radius: 6px;
}

.empty-state {
  text-align: center;
  padding: 60px 28px;
  color: #9aa0a6;
}

.empty-icon {
  font-size: 56px;
  margin-bottom: 20px;
  opacity: 0.6;
}

.empty-text {
  font-size: 18px;
  margin-bottom: 24px;
  font-weight: 500;
  color: #5f6368;
}

.empty-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #1a73e8 0%, #4285f4 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(26, 115, 232, 0.25);
}

.empty-btn:hover {
  background: linear-gradient(135deg, #1557b0 0%, #3367d6 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(26, 115, 232, 0.35);
}

/* 编辑器区域样式 */
.editor-area {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  position: relative;
}

.editor-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.editor-header {
  padding: 24px 32px 20px;
  border-bottom: 1px solid #e8eaed;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fafbfc;
}

.title-input {
  flex: 1;
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
  border: none;
  outline: none;
  background: transparent;
  padding: 0;
  letter-spacing: -0.5px;
  line-height: 1.2;
}

.title-input::placeholder {
  color: #9aa0a6;
  font-weight: 400;
}

.editor-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: transparent;
  border: 2px solid #e8eaed;
  border-radius: 10px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  color: #5f6368;
}

.action-btn:hover {
  background: #f8f9fa;
  border-color: #dadce0;
  transform: translateY(-1px);
}

.delete-btn {
  color: #ea4335;
  border-color: #ea4335;
  background: #fef7f7;
}

.delete-btn:hover {
  background: #fce8e6;
  border-color: #ea4335;
  transform: translateY(-1px);
}

.action-icon {
  font-size: 16px;
}

.action-text {
  font-weight: 600;
}

.editor-content {
  flex: 1;
  padding: 32px;
  overflow: visible;
  background: #ffffff;
}

.content-textarea {
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  resize: none;
  font-size: 16px;
  line-height: 1.7;
  color: #1a1a1a;
  background: transparent;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-weight: 400;
  letter-spacing: 0.2px;
}

.content-textarea::placeholder {
  color: #9aa0a6;
  font-weight: 400;
}

.editor-footer {
  padding: 20px 32px;
  border-top: 1px solid #e8eaed;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fafbfc;
}

.save-status {
  font-size: 14px;
  color: #5f6368;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
}

.save-status::before {
  content: '💾';
  font-size: 16px;
}

.welcome-screen {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
}

.welcome-content {
  text-align: center;
  max-width: 480px;
  padding: 60px 32px;
}

.welcome-icon {
  font-size: 72px;
  margin-bottom: 32px;
  opacity: 0.7;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.welcome-title {
  font-size: 32px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 20px 0;
  letter-spacing: -1px;
}

.welcome-subtitle {
  font-size: 18px;
  color: #5f6368;
  margin: 0 0 40px 0;
  line-height: 1.6;
  font-weight: 400;
}

.welcome-btn {
  padding: 16px 32px;
  background: linear-gradient(135deg, #1a73e8 0%, #4285f4 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 16px rgba(26, 115, 232, 0.3);
}

.welcome-btn:hover {
  background: linear-gradient(135deg, #1557b0 0%, #3367d6 100%);
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(26, 115, 232, 0.4);
}

/* AI侧边栏样式 */
.ai-sidebar {
  width: 320px;
  min-width: 320px;
  background: #ffffff;
  border-left: 1px solid #e8eaed;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  position: relative;
}

.ai-sidebar::-webkit-scrollbar {
  width: 6px;
}

.ai-sidebar::-webkit-scrollbar-track {
  background: #f1f3f4;
  border-radius: 3px;
}

.ai-sidebar::-webkit-scrollbar-thumb {
  background: #dadce0;
  border-radius: 3px;
}

.ai-sidebar::-webkit-scrollbar-thumb:hover {
  background: #bdc1c6;
}

/* 响应式设计 */
@media (max-width: 1600px) {
  .sidebar {
    width: 300px;
    min-width: 300px;
  }
  
  .ai-sidebar {
    width: 300px;
    min-width: 300px;
  }
}

@media (max-width: 1400px) {
  .sidebar {
    width: 280px;
    min-width: 280px;
  }
  
  .ai-sidebar {
    width: 280px;
    min-width: 280px;
  }
  
  .sidebar-header,
  .search-container,
  .note-item {
    padding-left: 24px;
    padding-right: 24px;
  }
  
  .editor-header,
  .editor-content,
  .editor-footer {
    padding-left: 28px;
    padding-right: 28px;
  }
}

@media (max-width: 1200px) {
  .sidebar {
    width: 260px;
    min-width: 260px;
  }
  
  .ai-sidebar {
    width: 260px;
    min-width: 260px;
  }
  
  .sidebar-header,
  .search-container,
  .note-item {
    padding-left: 20px;
    padding-right: 20px;
  }
  
  .editor-header,
  .editor-content,
  .editor-footer {
    padding-left: 24px;
    padding-right: 24px;
  }
}

@media (max-width: 768px) {
  .notes-container {
    flex-direction: column;
    margin: 8px;
    border-radius: 8px;
  }
  
  .sidebar {
    width: 100%;
    height: 240px;
    border-right: none;
    border-bottom: 1px solid #e8eaed;
  }
  
  .ai-sidebar {
    width: 100%;
    height: 320px;
    border-left: none;
    border-top: 1px solid #e8eaed;
  }
  
  .sidebar-header {
    padding: 20px 24px 16px;
  }
  
  .search-container {
    padding: 16px 24px 12px;
  }
  
  .notes-list {
    padding: 8px 0;
  }
  
  .note-item {
    padding: 16px 24px;
    margin: 0 8px 8px 8px;
    border-radius: 12px;
  }
  
  .editor-header {
    padding: 20px 24px 16px;
  }
  
  .editor-content {
    padding: 24px;
  }
  
  .editor-footer {
    padding: 16px 24px;
  }
  
  .welcome-content {
    padding: 40px 24px;
  }
  
  .welcome-title {
    font-size: 28px;
  }
  
  .welcome-subtitle {
    font-size: 16px;
  }
  
  .title-input {
    font-size: 24px;
  }
}

@media (max-width: 480px) {
  .notes-container {
    margin: 4px;
    border-radius: 6px;
  }
  
  .sidebar-header {
    padding: 16px 20px 12px;
  }
  
  .search-container {
    padding: 12px 20px 8px;
  }
  
  .note-item {
    padding: 12px 20px;
    margin: 0 4px 6px 4px;
  }
  
  .editor-header {
    padding: 16px 20px 12px;
  }
  
  .editor-content {
    padding: 20px;
  }
  
  .editor-footer {
    padding: 12px 20px;
  }
  
  .welcome-content {
    padding: 32px 20px;
  }
  
  .welcome-title {
    font-size: 24px;
  }
  
  .title-input {
    font-size: 20px;
  }
}
</style>


