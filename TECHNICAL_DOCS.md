# 项目技术文档

## 目录结构

```
agent-full-stack/
├── frontend/                    # React 前端
│   ├── src/
│   │   ├── components/         # React 组件
│   │   │   ├── Board/          # 看板相关组件
│   │   │   │   ├── Board.tsx          # 主看板容器（DnD上下文）
│   │   │   │   ├── Column.tsx         # 列组件（Drop Zone）
│   │   │   │   ├── TaskCard.tsx       # 任务卡片（Draggable）
│   │   │   │   └── CreateTaskForm.tsx # 创建任务表单
│   │   │   ├── common/         # 通用组件
│   │   │   │   ├── Button.tsx         # 按钮组件
│   │   │   │   ├── Modal.tsx          # 模态框组件
│   │   │   │   └── Loading.tsx        # 加载动画
│   │   │   └── Layout/
│   │   │       └── Header.tsx         # 页面头部
│   │   ├── hooks/              # 自定义 Hooks
│   │   │   └── useTasks.ts            # 任务管理 Hook
│   │   ├── services/           # API 服务层
│   │   │   └── api.ts                 # API 请求封装
│   │   ├── types/              # TypeScript 类型
│   │   │   └── task.ts
│   │   ├── utils/              # 工具函数
│   │   │   └── constants.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── backend/                     # FastAPI 后端
│   ├── app/
│   │   ├── main.py             # 应用入口
│   │   ├── database.py         # 数据库配置
│   │   ├── config.py           # 配置管理
│   │   ├── models/             # SQLAlchemy 模型
│   │   │   └── task.py
│   │   ├── schemas/            # Pydantic 模式
│   │   │   └── task.py
│   │   ├── routers/            # API 路由
│   │   │   └── tasks.py
│   │   └── crud/               # CRUD 操作
│   │       └── task.py
│   ├── Dockerfile
│   └── requirements.txt
│
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI
├── docker-compose.yml          # Docker 编排
├── .gitignore
├── README.md
└── REQUIREMENTS.md             # 需求文档
```

## 技术栈详情

### 前端技术栈
- **React 18**: 现代化 UI 框架
- **TypeScript**: 类型安全
- **Vite**: 快速构建工具
- **Tailwind CSS**: 实用优先的 CSS 框架
- **React DnD**: 拖拽功能库
- **Axios**: HTTP 客户端

### 后端技术栈
- **FastAPI**: 高性能 Web 框架
- **SQLAlchemy**: ORM 数据库操作
- **Pydantic**: 数据验证
- **PyMySQL**: MySQL 驱动
- **Uvicorn**: ASGI 服务器

### 数据库
- **MySQL 8.0**: 关系型数据库
- **字符集**: utf8mb4
- **排序规则**: utf8mb4_unicode_ci

## 组件说明

### 前端组件

#### Board.tsx
- **职责**: 看板主容器，管理全局拖拽状态
- **状态管理**: 使用 `useTasks` Hook
- **拖拽处理**: 实现复杂的跨列拖拽逻辑

#### Column.tsx
- **职责**: 单个状态列（Todo/Doing/Done）
- **Drop Zone**: 接收拖拽任务
- **创建任务**: 内置创建表单

#### TaskCard.tsx
- **职责**: 单个任务卡片展示
- **可拖拽**: 使用 `useDrag` Hook
- **操作**: 编辑、删除（带确认）
- **双击编辑**: 快捷操作

#### useTasks Hook
- **功能**: 封装所有任务相关操作
- **乐观更新**: 立即更新 UI，失败时回滚
- **API 调用**: 统一的错误处理

### 后端模块

#### models/task.py
- **SQLAlchemy 模型**: 定义数据库表结构
- **字段**: id, title, description, status, position, created_at, updated_at
- **索引**: status + position 复合索引

#### schemas/task.py
- **Pydantic 模式**: 请求/响应验证
- **类型**: TaskCreate, TaskUpdate, TaskResponse, TaskReorderRequest

#### crud/task.py
- **CRUD 操作**: 增删改查的具体实现
- **位置管理**: 自动处理 position 字段
- **批量更新**: 高效的重排序操作

#### routers/tasks.py
- **REST API**: 6 个端点
- **健康检查**: `/api/health`
- **任务管理**: GET/POST/PATCH/DELETE
- **批量重排序**: `/api/tasks/reorder`

## API 文档

### 端点列表

| 方法 | 路径 | 功能 | 请求体 |
|------|------|------|--------|
| GET | `/api/health` | 健康检查 | - |
| GET | `/api/tasks` | 获取所有任务 | - |
| POST | `/api/tasks` | 创建任务 | `{title, description, status}` |
| PATCH | `/api/tasks/{id}` | 更新任务 | `{title?, description?, status?}` |
| DELETE | `/api/tasks/{id}` | 删除任务 | - |
| POST | `/api/tasks/reorder` | 批量重排序 | `{tasks: [{id, status, position}]}` |

### 交互式 API 文档
启动后访问：`http://localhost:8000/docs`

## 数据库设计

### tasks 表

```sql
CREATE TABLE tasks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status ENUM('todo', 'doing', 'done') NOT NULL DEFAULT 'todo',
    position INT NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status_position (status, position)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## 拖拽实现原理

### 同列排序
1. 用户拖拽任务到新位置
2. 计算新的 position 值
3. 更新该列所有任务的 position
4. 调用 `/api/tasks/reorder`

### 跨列移动
1. 用户拖拽任务到不同列
2. 更新任务的 status 和 position
3. 重新计算源列和目标列的所有 position
4. 批量更新到后端

### 乐观更新
- 立即更新 UI（流畅体验）
- 异步发送请求到后端
- 失败时回滚到之前状态

## Docker 部署

### 服务架构
```
frontend:3000 (Nginx) → backend:8000 (FastAPI) → db:3306 (MySQL)
```

### 启动流程
1. **数据库启动**: MySQL 容器启动并健康检查
2. **后端启动**: 等待数据库就绪，自动创建表
3. **前端启动**: Nginx 提供静态文件服务

### 环境变量
- `DATABASE_URL`: 后端数据库连接字符串
- `VITE_API_URL`: 前端 API 地址（构建时注入）

## 开发指南

### 本地开发（不使用 Docker）

#### 后端开发
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

#### 前端开发
```bash
cd frontend
npm install
npm run dev
```

### 生产部署（Docker）
```bash
docker compose up -d --build
```

### 查看日志
```bash
docker compose logs -f
```

### 停止服务
```bash
docker compose down
# 删除数据库数据
docker compose down -v
```

## 性能优化

### 前端优化
1. **代码分割**: Vite 自动分割
2. **懒加载**: 按需加载组件
3. **乐观更新**: 减少感知延迟
4. **虚拟滚动**: 大量任务时使用（可扩展）

### 后端优化
1. **数据库索引**: status + position 复合索引
2. **连接池**: SQLAlchemy 连接池
3. **批量操作**: 重排序时使用单次事务

### 网络优化
1. **Gzip 压缩**: Nginx 启用
2. **静态资源缓存**: 1 年缓存期
3. **HTTP/2**: Nginx 支持

## 扩展建议

### 功能扩展
- [ ] 用户认证（JWT）
- [ ] 任务标签/分类
- [ ] 任务优先级
- [ ] 任务评论
- [ ] 实时协作（WebSocket）
- [ ] 任务搜索/过滤
- [ ] 任务历史记录

### 技术扩展
- [ ] Redis 缓存
- [ ] Elasticsearch 搜索
- [ ] 单元测试（Jest + Pytest）
- [ ] E2E 测试（Playwright）
- [ ] 监控告警（Prometheus + Grafana）
- [ ] CI/CD Pipeline

## 故障排查

### 常见问题

#### 前端无法连接后端
- 检查 CORS 配置
- 确认后端服务已启动
- 查看浏览器控制台错误

#### 数据库连接失败
- 检查 MySQL 是否已启动
- 验证连接字符串
- 查看后端日志

#### 拖拽不工作
- 确认安装了 react-dnd
- 检查 DndProvider 是否包裹组件
- 查看浏览器控制台错误

### 日志查看
```bash
# 查看所有服务日志
docker compose logs

# 查看特定服务
docker compose logs backend
docker compose logs frontend
docker compose logs db
```

## 测试

### 功能测试清单
- [x] 创建任务（三列均可）
- [x] 编辑任务（双击或按钮）
- [x] 删除任务（带确认）
- [x] 同列拖拽排序
- [x] 跨列拖拽移动
- [x] 刷新页面数据保持
- [x] 响应式布局
- [x] 错误处理

### API 测试
访问 `http://localhost:8000/docs` 使用 Swagger UI 测试所有接口

## 维护指南

### 更新依赖
```bash
# 前端
cd frontend
npm update

# 后端
cd backend
pip list --outdated
pip install --upgrade <package>
```

### 数据备份
```bash
# 导出数据库
docker exec kanban-db mysqldump -u kanban -pkanban123 kanban_db > backup.sql

# 恢复数据库
docker exec -i kanban-db mysql -u kanban -pkanban123 kanban_db < backup.sql
```

## 许可证
MIT License
