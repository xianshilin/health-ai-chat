require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createAiService } = require('./services/aiService');
const { pool, initDatabase } = require('./database/db');
const authService = require('./services/authService');
const chatHistoryService = require('./services/chatHistoryService');
const healthRecordService = require('./services/healthRecordService');
const fileReaderService = require('./services/fileReaderService');

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024
  }
});

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'health-ai-secret-key';

// 解析CORS允许的源
function getCorsOrigins() {
  const envOrigins = process.env.CORS_ORIGIN;
  const defaultOrigins = ['http://localhost:5173', 'http://localhost:5174'];
  if (envOrigins) {
    return envOrigins.split(',').map(o => o.trim()).concat(defaultOrigins);
  }
  return defaultOrigins;
}

app.use(cors({
  origin: function (origin, callback) {
    const allowedOrigins = getCorsOrigins();
    if (!origin || allowedOrigins.indexOf(origin) !== -1 || allowedOrigins.indexOf('*') !== -1) {
      callback(null, true);
    } else {
      callback(null, true); // 开发环境放宽限制
    }
  },
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));

const aiService = createAiService();

async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: '未授权，请先登录' });
  }

  jwt.verify(token, JWT_SECRET, async (err, user) => {
    if (err) {
      return res.status(403).json({ error: '无效的token' });
    }

    const userData = await authService.getUserById(user.id);
    if (!userData) {
      return res.status(403).json({ error: '用户不存在' });
    }

    req.user = userData;
    next();
  });
}

app.post('/api/upload', authenticateToken, upload.array('files', 10), async (req, res) => {
  console.log('=== 文件上传请求 ===');
  console.log('用户信息:', req.user);
  
  try {
    console.log('req.files:', req.files);
    
    let filesArray = [];
    if (req.files) {
      if (Array.isArray(req.files)) {
        filesArray = req.files;
      } else if (typeof req.files === 'object') {
        filesArray = Object.values(req.files).flat();
      }
    }
    
    console.log('文件数量:', filesArray.length);
    
    if (filesArray.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: '请选择要上传的文件' 
      });
    }

    // 创建新的聊天会话
    const chat = await chatHistoryService.createChat(req.user.id);
    console.log('创建新聊天, chat ID:', chat.id);

    // 读取所有文件内容
    let allFileContents = [];
    for (const file of filesArray) {
      const result = await fileReaderService.readFileContent(file.path, file.mimetype, file.originalname);
      if (result.success) {
        allFileContents.push({
          filename: file.originalname,
          content: result.content,
          fileType: result.fileType
        });
      }
    }

    // 构建诊断提示词
    let prompt = '请帮我分析以下病例或健康检查报告，提供专业的健康建议。\n\n';
    allFileContents.forEach((item, index) => {
      prompt += `--- 文件 ${index + 1}: ${item.filename} ---\n`;
      prompt += `${item.content}\n\n`;
    });

    // 添加用户消息到聊天记录
    await chatHistoryService.addMessage(chat.id, 'user', prompt);

    // 设置流式响应头
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // 调用AI进行诊断分析（流式响应）
    let fullResponse = '';
    
    aiService.streamChat(prompt, [], (chunk) => {
      fullResponse += chunk.content;
      res.write(`data: ${JSON.stringify(chunk)}\n\n`);
    }).then(async () => {
      // 添加AI回复到聊天记录
      await chatHistoryService.addMessage(chat.id, 'assistant', fullResponse);
      await chatHistoryService.updateChat(chat.id, { last_message: `病例诊断 (${filesArray.length}个文件)` });
      
      res.write(`data: ${JSON.stringify({ type: 'chatId', chatId: chat.id })}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
    }).catch(async (error) => {
      console.error('AI流式服务调用失败:', error);
      res.write(`data: ${JSON.stringify({ error: 'AI服务调用失败，请稍后重试' })}\n\n`);
      res.end();
    });
    
  } catch (error) {
    console.error('文件处理错误:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || '文件处理失败' 
    });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ error: '请填写完整的注册信息' });
    }

    const user = await authService.register(username, email, password);
    res.status(201).json({ message: '注册成功', user });
  } catch (error) {
    console.error('注册失败:', error);
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: '请填写邮箱和密码' });
    }

    const user = await authService.login(email, password);
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '24h' });

    res.json({ 
      message: '登录成功', 
      user,
      token 
    });
  } catch (error) {
    console.error('登录失败:', error);
    res.status(401).json({ error: error.message });
  }
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
  res.json({ message: '退出登录成功' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '健康AI聊天助手后端服务运行正常' });
});

app.get('/api/chats', authenticateToken, async (req, res) => {
  try {
    const chats = await chatHistoryService.getChatsByUserId(req.user.id);
    res.json(chats);
  } catch (error) {
    console.error('获取聊天列表失败:', error);
    res.status(500).json({ error: '获取聊天列表失败' });
  }
});

app.post('/api/chats', authenticateToken, async (req, res) => {
  try {
    console.log('收到创建聊天请求, 用户ID:', req.user.id);
    const chat = await chatHistoryService.createChat(req.user.id);
    console.log('创建聊天成功, chat ID:', chat.id);
    res.status(201).json(chat);
  } catch (error) {
    console.error('创建聊天失败:', error);
    res.status(500).json({ error: '创建聊天失败' });
  }
});

app.get('/api/chats/:chatId', authenticateToken, async (req, res) => {
  try {
    const chat = await chatHistoryService.getChatById(req.params.chatId);
    if (!chat) {
      return res.status(404).json({ error: '聊天不存在' });
    }

    if (chat.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权访问此聊天' });
    }

    const messages = await chatHistoryService.getMessagesByChatId(req.params.chatId);
    res.json({ chat, messages });
  } catch (error) {
    console.error('获取聊天详情失败:', error);
    res.status(500).json({ error: '获取聊天详情失败' });
  }
});

app.delete('/api/chats/:chatId', authenticateToken, async (req, res) => {
  try {
    const chat = await chatHistoryService.getChatById(req.params.chatId);
    if (!chat) {
      return res.status(404).json({ error: '聊天不存在' });
    }

    if (chat.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权删除此聊天' });
    }

    await chatHistoryService.deleteChat(req.params.chatId);
    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除聊天失败:', error);
    res.status(500).json({ error: '删除聊天失败' });
  }
});

app.post('/api/chat', authenticateToken, async (req, res) => {
  const { message, history, chatId } = req.body;
  if (!message) {
    return res.status(400).json({ error: '缺少消息内容' });
  }

  try {
    const response = await aiService.chat(message, history);
    
    if (chatId) {
      await chatHistoryService.addMessage(chatId, 'user', message);
      await chatHistoryService.addMessage(chatId, 'assistant', response.content);
      await chatHistoryService.updateChat(chatId, { last_message: message });
    }

    res.json(response);
  } catch (error) {
    console.error('AI服务调用失败:', error);
    const errorMessage = error.response?.data?.error?.message || error.message || 'AI服务调用失败，请稍后重试';
    res.status(error.response?.status || 500).json({ error: errorMessage });
  }
});

app.post('/api/chat/stream', authenticateToken, async (req, res) => {
  const { message, history, chatId } = req.body;
  if (!message) {
    return res.status(400).json({ error: '缺少消息内容' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  let fullResponse = '';

  aiService.streamChat(message, history || [], (chunk) => {
    fullResponse += chunk.content;
    res.write(`data: ${JSON.stringify(chunk)}\n\n`);
  }).then(async () => {
    if (chatId) {
      await chatHistoryService.addMessage(chatId, 'user', message);
      await chatHistoryService.addMessage(chatId, 'assistant', fullResponse);
      await chatHistoryService.updateChat(chatId, { last_message: message });
    }
    res.write('data: [DONE]\n\n');
    res.end();
  }).catch(async (error) => {
    console.error('AI流式服务调用失败:', error);
    res.write(`data: ${JSON.stringify({ error: 'AI服务调用失败，请稍后重试' })}\n\n`);
    res.end();
  });
});

app.get('/api/health-record', authenticateToken, async (req, res) => {
  try {
    const record = await healthRecordService.getHealthRecordByUserId(req.user.id);
    res.json(record || {});
  } catch (error) {
    console.error('获取健康记录失败:', error);
    res.status(500).json({ error: '获取健康记录失败' });
  }
});

app.post('/api/health-record', authenticateToken, async (req, res) => {
  try {
    const record = await healthRecordService.upsertHealthRecord(req.user.id, req.body);
    res.json(record);
  } catch (error) {
    console.error('保存健康记录失败:', error);
    res.status(500).json({ error: '保存健康记录失败' });
  }
});

app.post('/api/health-record/diagnose', authenticateToken, async (req, res) => {
  try {
    const record = await healthRecordService.getHealthRecordByUserId(req.user.id);
    
    if (!record) {
      return res.status(400).json({ error: '请先完善健康记录' });
    }

    const healthInfo = `用户健康记录：
身高：${record.height || '未填写'}cm
体重：${record.weight || '未填写'}kg
血型：${record.blood_type || '未填写'}
血压：${record.blood_pressure_systolic || '未填写'}/${record.blood_pressure_diastolic || '未填写'}mmHg
心率：${record.heart_rate || '未填写'}次/分钟
体温：${record.body_temperature || '未填写'}°C
过敏史：${record.allergies || '无'}
慢性病：${record.chronic_diseases || '无'}
用药情况：${record.medications || '无'}
手术史：${record.surgery_history || '无'}
家族病史：${record.family_medical_history || '无'}
生活习惯：${record.lifestyle || '未填写'}
当前症状：${record.symptoms || '未填写'}

请根据以上健康信息进行诊断分析，并给出健康建议。`;

    const chat = await chatHistoryService.createChat(req.user.id);
    
    await chatHistoryService.addMessage(chat.id, 'user', healthInfo);
    
    const response = await aiService.chat(healthInfo, []);
    
    await chatHistoryService.addMessage(chat.id, 'assistant', response.content);
    await chatHistoryService.updateChat(chat.id, { last_message: '健康记录诊断' });

    res.json({ chatId: chat.id, response: response.content });
  } catch (error) {
    console.error('诊断失败:', error);
    res.status(500).json({ error: '诊断失败' });
  }
});

async function waitForDatabase(maxRetries = 10, delay = 3000) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`尝试连接数据库 (第 ${attempt}/${maxRetries} 次)...`);
      await initDatabase();
      console.log('数据库连接成功！');
      return true;
    } catch (error) {
      console.warn(`数据库连接失败 (第 ${attempt}/${maxRetries} 次): ${error.message}`);
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  return false;
}

async function startServer() {
  const dbReady = await waitForDatabase();
  if (!dbReady) {
    console.warn('数据库连接失败，部分功能可能受限，但服务仍将启动...');
  }
  
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`服务器运行在 http://0.0.0.0:${PORT}`);
  });
}

startServer();
