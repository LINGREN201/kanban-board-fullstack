# 看板任务管理系统 - 需求文档

## 1. 项目概述

### 1.1 项目目标
构建一个类似 Trello 的看板任务管理系统，支持任务的拖拽排序、跨列移动及数据持久化。

### 1.2 技术栈
- **前端**: React 18 + TypeScript + Vite + Tailwind CSS + React DnD
- **后端**: FastAPI + SQLAlchemy + Pydantic
- **数据库**: MySQL 8.0 (utf8mb4)
- **部署**: Docker + Docker Compose

## 2. 功能需求

### 2.1 核心功能
1. **任务创建**: 在 Todo/Doing/Done 任意列创建新任务
2. **任务编辑**: 支持编辑任务标题和描述（双击卡片或点击编辑按钮）
3. **任务删除**: 点击删除按钮删除任务（需确认）
4. **拖拽排序**: 在同一列内拖拽任务改变顺序
5. **跨列移动**: 拖拽任务到不同状态列，自动更新状态
6. **数据持久化**: 所有操作实时同步到数据库，刷新页面后数据保持不变

### 2.2 UI/UX 要求
1. 商业级界面设计，使用 Tailwind CSS
2. 流畅的拖拽动画效果
3. 清晰的视觉反馈（Hover、Active 状态）
4. 响应式布局，适配不同屏幕尺寸
5. 加载状态提示
6. 错误提示（Toast）

## 3. 非功能需求

### 3.1 性能要求
- API 响应时间 < 200ms
- 前端首屏加载 < 2s
- 拖拽操作流畅无卡顿（60fps）

### 3.2 可用性要求
- `docker compose up` 一键启动
- 支持热重载开发环境
- 完整的错误处理机制

### 3.3 可维护性要求
- 代码模块化，职责清晰
- TypeScript 类型安全
- 组件可复用
- 代码注释完整

## 4. 数据模型

### 4.1 Task 实体
```typescript
interface Task {
  id: number;
  title: string;
  description: string;
  status: 'todo' | 'doing' | 'done';
  position: number;
  created_at: string;
  updated_at: string;
}
```

## 5. API 接口规范

| 方法 | 路径 | 功能 |
|------|------|------|
| GET | /api/health | 健康检查 |
| GET | /api/tasks | 获取所有任务 |
| POST | /api/tasks | 创建任务 |
| PATCH | /api/tasks/{id} | 更新任务 |
| DELETE | /api/tasks/{id} | 删除任务 |
| POST | /api/tasks/reorder | 批量更新排序 |

## 6. 验收标准

### 6.1 功能验收
- [x] `docker compose up -d --build` 一键启动成功
- [x] 前端 `localhost:3000` 正常显示
- [x] 后端 `localhost:8000/docs` Swagger 文档可访问
- [x] 健康检查接口返回 200
- [x] 可在三列任意位置创建任务
- [x] 可编辑任务
- [x] 可删除任务
- [x] 可在同列内拖拽排序
- [x] 可跨列拖拽移动
- [x] 刷新页面数据保持

### 6.2 代码质量验收
- [x] 代码结构清晰
- [x] 组件职责单一
- [x] 类型定义完整
- [x] 错误处理完善
- [x] UI 美观、交互流畅

## 7. 交付物清单
1. 完整的前端代码（含 Dockerfile）
2. 完整的后端代码（含 Dockerfile）
3. docker-compose.yml 配置
4. README.md 使用说明
5. 功能演示视频

## 8. 开发里程碑
- Phase 1: 环境搭建（30分钟）
- Phase 2: 后端开发（1小时）
- Phase 3: 前端开发（2小时）
- Phase 4: 集成测试（30分钟）
- Phase 5: 优化交付（30分钟）
