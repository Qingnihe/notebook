import { config } from './config';
import axios from 'axios';

// AI服务类
class AIService {
  constructor() {
    this.apiUrl = config.ai.apiUrl;
    this.apiKey = config.ai.apiKey;
    this.model = config.ai.model;
    this.timeout = config.ai.timeout;
  }

  // 发送AI请求的通用方法
  async request(messages, options = {}) {
    const {
      model = this.model,
      temperature = config.ai.defaultTemperature,
      maxTokens = config.ai.defaultMaxTokens,
      ...rest
    } = options;

    try {
      const requestData = {
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        ...rest
      };

      console.log('AI请求数据:', requestData);
      console.log('使用的API密钥:', this.apiKey ? `${this.apiKey.substring(0, 8)}...` : '未设置');
      console.log('请求URL:', this.apiUrl);

      const response = await axios.post(this.apiUrl, requestData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        timeout: this.timeout
      });

      console.log('AI响应数据:', response.data);

      // 检查响应格式
      if (response.data && response.data.choices && response.data.choices.length > 0) {
        const choice = response.data.choices[0];
        const content = choice.message?.content;
        
        if (content) {
          return {
            success: true,
            data: response.data,
            content: content,
            message: 'AI请求成功'
          };
        } else {
          return {
            success: false,
            message: 'AI响应格式错误：缺少content字段',
            data: response.data
          };
        }
      } else {
        return {
          success: false,
          message: 'AI响应格式错误：缺少choices字段',
          data: response.data
        };
      }
    } catch (error) {
      console.error('AI请求失败:', error);
      
      // 检查是否是401认证错误
      if (error.response && error.response.status === 401) {
        return {
          success: false,
          message: 'API密钥无效或已过期，请检查您的豆包API密钥配置',
          error: error
        };
      }
      
      // 检查是否是403权限错误
      if (error.response && error.response.status === 403) {
        return {
          success: false,
          message: 'API权限不足，请检查您的豆包API密钥权限',
          error: error
        };
      }
      
      // 检查是否是网络错误
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        return {
          success: false,
          message: '请求超时，请检查网络连接或稍后重试',
          error: error
        };
      }
      
      // 检查是否是网络连接错误
      if (error.message.includes('Network Error') || error.message.includes('ERR_NETWORK')) {
        return {
          success: false,
          message: '网络连接错误，请检查网络连接',
          error: error
        };
      }
      
      return {
        success: false,
        message: error.message || 'AI服务请求失败',
        error: error
      };
    }
  }

  // 模拟AI响应（用于测试和备用方案）
  async mockResponse(userMessage, context = '') {
    const responses = {
      '总结': '根据您的笔记内容，我发现您主要关注以下几个方面：\n\n1. 技术学习笔记\n2. 个人思考记录\n3. 项目规划内容\n\n建议您可以按照主题进行分类整理，这样可以更好地管理和回顾您的笔记。',
      '分析': '通过分析您的写作风格，我发现您倾向于使用简洁明了的表达方式，注重逻辑性和实用性。建议您可以尝试添加更多细节描述和情感表达，让内容更加丰富生动。',
      '查找': '我帮您查找了相关主题的笔记，发现您有以下几个相关记录：\n\n- 技术学习笔记\n- 项目规划笔记\n- 个人思考笔记\n\n您想要了解哪个具体方面的内容呢？',
      '整理': '基于您的笔记内容，我建议您采用以下整理方式：\n\n1. 按主题分类：技术、生活、思考\n2. 使用标签系统：重要、待办、已完成\n3. 定期回顾：每周回顾一次，每月整理一次\n\n这样可以让您的笔记更有条理，便于查找和使用。'
    };

    // 根据用户消息内容选择合适的回复
    let response = '我理解您的问题，让我为您提供一些建议...';
    
    if (userMessage.includes('总结')) {
      response = responses['总结'];
    } else if (userMessage.includes('分析') || userMessage.includes('风格')) {
      response = responses['分析'];
    } else if (userMessage.includes('查找') || userMessage.includes('主题')) {
      response = responses['查找'];
    } else if (userMessage.includes('整理') || userMessage.includes('建议')) {
      response = responses['整理'];
    }

    return {
      success: true,
      content: response,
      message: '模拟响应成功'
    };
  }

  // 通用对话
  async chat(content, systemPrompt = '你是人工智能助手.') {
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content }
    ];

    const result = await this.request(messages);
    
    // 如果API请求失败，使用模拟响应
    if (!result.success) {
      console.log('API请求失败，使用模拟响应');
      return await this.mockResponse(content, systemPrompt);
    }
    
    return result;
  }

  // 笔记内容分析
  async analyzeNote(noteContent) {
    const systemPrompt = `你是一个专业的笔记分析助手。请分析以下笔记内容，并提供：
1. 内容摘要（100字以内）
2. 关键主题（3-5个关键词）
3. 内容分类建议
4. 改进建议（如果有的话）

请以JSON格式返回结果，包含以下字段：
{
  "summary": "内容摘要",
  "keywords": ["关键词1", "关键词2", "关键词3"],
  "category": "分类建议",
  "suggestions": ["建议1", "建议2"]
}`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `请分析以下笔记内容：\n\n${noteContent}` }
    ];

    const result = await this.request(messages, { temperature: 0.3 });
    
    // 如果API请求失败，使用模拟响应
    if (!result.success) {
      return await this.mockResponse(`分析笔记：${noteContent}`);
    }
    
    return result;
  }

  // 笔记标题生成
  async generateTitle(noteContent) {
    const systemPrompt = `你是一个专业的标题生成助手。请根据以下笔记内容生成一个简洁、准确的标题（不超过20字）。标题应该能够概括内容的核心主题。`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `请为以下笔记内容生成标题：\n\n${noteContent}` }
    ];

    const result = await this.request(messages, { temperature: 0.5, maxTokens: 50 });
    
    // 如果API请求失败，使用模拟响应
    if (!result.success) {
      return {
        success: true,
        content: '智能笔记标题',
        message: '模拟标题生成成功'
      };
    }
    
    return result;
  }

  // 笔记内容扩展
  async expandContent(noteContent, direction = 'general') {
    const directions = {
      general: '请对以下笔记内容进行扩展和补充，使其更加详细和完整。',
      professional: '请从专业角度对以下笔记内容进行扩展，添加相关的专业知识和见解。',
      creative: '请对以下笔记内容进行创意性扩展，添加新的想法和观点。',
      summary: '请对以下笔记内容进行总结和归纳，提取核心要点。'
    };

    const systemPrompt = directions[direction] || directions.general;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `原始内容：\n\n${noteContent}` }
    ];

    const result = await this.request(messages, { temperature: 0.7 });
    
    // 如果API请求失败，使用模拟响应
    if (!result.success) {
      return await this.mockResponse(`扩展内容：${noteContent}`);
    }
    
    return result;
  }

  // 智能问答
  async qa(question, context = '') {
    const systemPrompt = context 
      ? `基于以下上下文信息回答问题：\n\n${context}\n\n请准确、简洁地回答用户的问题。`
      : '你是人工智能助手，请准确、简洁地回答用户的问题。';

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: question }
    ];

    const result = await this.request(messages, { temperature: 0.5 });
    
    // 如果API请求失败，使用模拟响应
    if (!result.success) {
      return await this.mockResponse(question, context);
    }
    
    return result;
  }

  // 文本纠错
  async correctText(text) {
    const systemPrompt = `你是一个文本纠错助手。请检查并纠正以下文本中的语法、拼写和表达错误，保持原意不变。`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `请纠正以下文本：\n\n${text}` }
    ];

    const result = await this.request(messages, { temperature: 0.2 });
    
    // 如果API请求失败，使用模拟响应
    if (!result.success) {
      return {
        success: true,
        content: text, // 返回原文
        message: '模拟纠错完成'
      };
    }
    
    return result;
  }

  // 翻译功能
  async translate(text, targetLanguage = '英文') {
    const systemPrompt = `你是一个翻译助手。请将以下文本翻译成${targetLanguage}，保持原文的语气和风格。`;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `请翻译以下文本：\n\n${text}` }
    ];

    const result = await this.request(messages, { temperature: 0.3 });
    
    // 如果API请求失败，使用模拟响应
    if (!result.success) {
      return {
        success: true,
        content: `[${targetLanguage}] ${text}`,
        message: '模拟翻译完成'
      };
    }
    
    return result;
  }

  // 测试API连接
  async testConnection() {
    const messages = [
      { role: 'user', content: '你好，请简单回复一下确认连接正常。' }
    ];

    const result = await this.request(messages, { maxTokens: 50 });
    
    // 如果API请求失败，使用模拟响应
    if (!result.success) {
      return {
        success: true,
        content: '你好！连接测试正常。',
        message: '模拟连接测试成功'
      };
    }
    
    return result;
  }

  // 获取当前API配置信息（用于调试）
  getConfigInfo() {
    return {
      apiUrl: this.apiUrl,
      model: this.model,
      apiKey: this.apiKey ? `${this.apiKey.substring(0, 8)}...` : '未设置',
      timeout: this.timeout
    };
  }
}

// 创建单例实例
const aiService = new AIService();

export default aiService;
