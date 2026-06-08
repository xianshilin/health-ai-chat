# 健康AI聊天助手

基于 Vue 3 + Node.js + Express + MySQL 构建的健康AI聊天辅助系统，支持病例上传、智能诊断、多轮对话等功能。

## 项目结构

```
.
├── backend/              # 后端服务 (Node.js + Express)
│   ├── server.js         # 主入口文件
│   ├── services/         # 业务逻辑服务
│   │   ├── aiService.js      # AI接口服务
│   │   ├── authService.js    # 认证服务
│   │   ├── chatHistoryService.js  # 聊天历史服务
│   │   ├── healthRecordService.js # 健康记录服务
│   │   └── fileReaderService.js  # 文件内容解析服务
│   ├── database/         # 数据库相关
│   │   ├── db.js         # 数据库连接配置
│   │   └── init.sql      # 数据库初始化脚本
│   ├── uploads/          # 文件上传目录
│   ├── Dockerfile        # 后端Docker构建文件
│   ├── .dockerignore     # Docker忽略文件
│   └── package.json      # 后端依赖配置
├── frontend/             # 前端应用 (Vue 3 + Vite)
│   ├── src/              # 源代码目录
│   │   ├── App.vue       # 主组件
│   │   ├── api.js        # API请求封装
│   │   ├── main.js       # 应用入口
│   │   ├── style.css     # 全局样式
│   │   └── components/   # 组件目录
│   ├── Dockerfile        # 前端Docker构建文件
│   ├── nginx.conf        # Nginx配置文件
│   ├── vite.config.js    # Vite配置
│   └── package.json      # 前端依赖配置
├── docker-compose.yml    # Docker Compose编排配置
├── .env.example          # 环境变量示例文件
└── .gitignore            # Git忽略配置
```

## 功能特性

- 🔐 **用户认证**: 注册/登录系统，JWT 令牌认证
- 💬 **AI智能对话**: 基于豆包AI的智能健康问答
- 📄 **文件解析**: 支持 Word(docx)、PDF、Excel(xlsx)、文本文件内容提取
- 🏥 **病例诊断**: 上传病例文件，自动解析并生成健康诊断建议
- 📊 **健康记录**: 个人健康信息管理和分析
- 💾 **对话历史**: 保存所有对话记录，支持随时查阅
- 🐳 **容器化部署**: 支持 Docker Compose 一键部署

## 快速开始

### 方式一：Docker Compose 部署（推荐）

#### 前置条件
- Docker 20.10+
- Docker Compose 2.0+

#### 部署步骤

1. **克隆项目**
```bash
git clone <your-repo-url>
cd ai健康聊天网站
```

2. **配置环境变量**
```bash
cp .env.example .env
```

编辑 `.env` 文件，修改以下配置：
```env
# MySQL 数据库密码（务必修改为强密码）
MYSQL_ROOT_PASSWORD=your_secure_password_here

# JWT密钥（生产环境务必修改）
JWT_SECRET=your_long_random_string_here

# 豆包AI API密钥
DOUBAN_API_KEY=your_douban_api_key_here
```

3. **启动服务**
```bash
docker-compose up -d --build
```

4. **访问应用**
- 前端界面: http://localhost:8080
- 后端API: http://localhost:5001
- 数据库: localhost:3307 (外部访问)

5. **停止服务**
```bash
docker-compose down
```

### 方式二：本地开发运行

#### 前置条件
- Node.js 18+
- MySQL 8.0+

#### 后端启动

```bash
cd backend
npm install
cp .env.example .env
# 编辑 .env 配置数据库连接和AI密钥
npm start
```

后端服务将在 http://localhost:5000 启动

#### 前端启动

```bash
cd frontend
npm install
npm run dev
```

前端服务将在 http://localhost:5173 启动

## 环境变量说明

### 后端环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `PORT` | 后端服务端口 | 5000 |
| `DB_HOST` | 数据库主机 | localhost |
| `DB_PORT` | 数据库端口 | 3306 |
| `DB_USER` | 数据库用户名 | root |
| `DB_PASSWORD` | 数据库密码 | 123456 |
| `DB_NAME` | 数据库名 | health_ai |
| `JWT_SECRET` | JWT签名密钥 | health-ai-secret-key |
| `DOUBAN_API_KEY` | 豆包AI API密钥 | - |
| `DOUBAN_API_URL` | 豆包AI API地址 | - |
| `CORS_ORIGIN` | 允许的CORS源（逗号分隔） | - |

### Docker Compose 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `MYSQL_ROOT_PASSWORD` | MySQL root用户密码 | 123456 |
| `MYSQL_DATABASE` | 数据库名 | health_ai |
| `MYSQL_USER` | MySQL普通用户名 | health_ai |
| `MYSQL_PASSWORD` | MySQL普通用户密码 | health_ai_password |
| `JWT_SECRET` | JWT签名密钥 | health-ai-production-secret-key-change-me |
| `DOUBAN_API_KEY` | 豆包AI API密钥 | - |
| `DOUBAN_API_URL` | 豆包AI API地址 | - |
| `CORS_ORIGIN` | 允许的CORS源 | http://localhost,http://localhost:8080 |
| `VITE_API_BASE_URL` | 前端API基础地址 | http://localhost:5001 |

## API接口文档

### 认证接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/me` | 获取当前用户信息 |
| POST | `/api/auth/logout` | 用户登出 |

### 聊天接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/chats` | 获取聊天列表 |
| POST | `/api/chats` | 创建新对话 |
| GET | `/api/chats/:chatId` | 获取对话详情 |
| DELETE | `/api/chats/:chatId` | 删除对话 |
| POST | `/api/chat` | 发送消息（普通模式） |
| POST | `/api/chat/stream` | 发送消息（流式响应） |

### 文件上传与诊断接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/upload` | 上传文件并进行AI诊断（流式响应） |

### 健康记录接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health-record` | 获取用户健康记录 |
| POST | `/api/health-record` | 更新用户健康记录 |
| POST | `/api/health-record/diagnose` | 基于健康记录进行AI诊断 |

### 系统接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health` | 后端健康检查 |

## 数据库表结构

### users（用户表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT (PK) | 用户ID |
| username | VARCHAR(50) | 用户名（唯一） |
| email | VARCHAR(100) | 邮箱（唯一） |
| password | VARCHAR(255) | 密码（bcrypt加密） |
| nickname | VARCHAR(50) | 昵称 |
| avatar_url | VARCHAR(255) | 头像URL |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### chat_history（聊天历史表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT (PK) | 聊天ID |
| user_id | INT (FK) | 用户ID |
| chat_title | VARCHAR(100) | 对话标题 |
| last_message | TEXT | 最后一条消息 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### chat_messages（消息表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT (PK) | 消息ID |
| chat_id | INT (FK) | 聊天ID |
| role | ENUM('user','assistant') | 角色 |
| content | TEXT | 消息内容 |
| timestamp | TIMESTAMP | 消息时间 |

### health_records（健康记录表）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT (PK) | 记录ID |
| user_id | INT (FK) | 用户ID（唯一） |
| height | DECIMAL(5,2) | 身高(cm) |
| weight | DECIMAL(5,2) | 体重(kg) |
| blood_type | VARCHAR(10) | 血型 |
| blood_pressure_systolic | INT | 收缩压(mmHg) |
| blood_pressure_diastolic | INT | 舒张压(mmHg) |
| heart_rate | INT | 心率(次/分) |
| body_temperature | DECIMAL(4,1) | 体温(°C) |
| allergies | TEXT | 过敏史 |
| chronic_diseases | TEXT | 慢性病 |
| medications | TEXT | 用药情况 |
| surgery_history | TEXT | 手术史 |
| family_medical_history | TEXT | 家族病史 |
| lifestyle | TEXT | 生活习惯 |
| symptoms | TEXT | 当前症状 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

## Docker镜像与服务说明

### 服务列表

1. **mysql** - MySQL 8.0 数据库服务
   - 镜像: `mysql:8.0`
   - 端口: 3307:3306 (主机:容器)
   - 数据持久化: `mysql-data` volume
   - 自动初始化: 通过 `init.sql` 自动创建数据库和表

2. **backend** - Node.js Express 后端服务
   - 基础镜像: `node:18-alpine` (多阶段构建)
   - 端口: 5001:5000 (主机:容器)
   - 文件持久化: `backend-uploads` volume 用于上传文件
   - 健康依赖: 等待 MySQL 服务健康后启动

3. **frontend** - Nginx 前端静态服务
   - 基础镜像: `nginx:alpine`
   - 构建阶段: `node:18-alpine` 进行 Vite 构建
   - 端口: 8080:80 (主机:容器)
   - API代理: 通过Nginx反代 `/api` 到后端容器

### Docker 常用命令

```bash
# 查看服务状态
docker-compose ps

# 查看服务日志
docker-compose logs -f
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mysql

# 进入容器
docker exec -it health-ai-backend sh
docker exec -it health-ai-mysql mysql -u root -p

# 清理所有容器和数据（注意：会删除数据库数据）
docker-compose down -v

# 重新构建并启动
docker-compose up -d --build --force-recreate

# 只重新构建某个服务
docker-compose build backend
docker-compose up -d backend
```

## GitHub 部署建议

### GitHub Actions 自动构建示例

可在 `.github/workflows/docker.yml` 中添加以下工作流：

```yaml
name: Docker Build and Push

on:
  push:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build Backend
        run: docker build -t health-ai-backend ./backend
      
      - name: Build Frontend
        run: docker build -t health-ai-frontend ./frontend
```

### .gitignore 已包含的忽略项

- `node_modules/` - Node依赖
- `dist/` - 构建产物
- `.env` - 敏感环境变量
- `*.log` - 日志文件
- `backend/uploads/` - 上传文件
- `docker-volume/` - Docker卷数据

## 常见问题

### Q1: Docker启动后无法连接数据库？

A: 检查以下几点：
1. 确保 MySQL 容器健康状态为 healthy: `docker-compose ps`
2. 查看 MySQL 日志: `docker-compose logs mysql`
3. 确认 `.env` 中的数据库密码配置正确

### Q2: 文件上传后无法解析内容？

A: 确保后端容器内已安装必要的依赖：
- mammoth (docx解析)
- pdf-parse (PDF解析)
- xlsx (Excel解析)

这些依赖已包含在 `backend/package.json` 中，正常构建后会自动安装。

### Q3: AI对话无响应？

A: 检查以下几点：
1. 确认 `DOUBAN_API_KEY` 环境变量已正确配置
2. 检查豆包AI服务是否可访问
3. 查看后端日志: `docker-compose logs -f backend`

### Q4: 如何修改前端端口？

A: 修改 `docker-compose.yml` 中 frontend 服务的端口映射：
```yaml
ports:
  - "80:80"  # 将主机端口80映射到容器80
```

## 许可证

MIT License
