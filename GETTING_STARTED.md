# 🚀 快速开始指南

## 📋 前置要求

确保您的系统已安装：
- Docker (版本 20.10+)
- Docker Compose (版本 2.0+)

验证安装：
```bash
docker --version
docker compose version
```

---

## ⚡ 一键启动

### 方法 1: 标准启动
```bash
# 克隆或下载项目后，进入项目目录
cd agent-full-stack

# 启动所有服务（首次启动会自动构建镜像）
docker compose up -d --build

# 查看服务状态
docker compose ps

# 查看日志
docker compose logs -f
```

### 方法 2: 使用测试脚本验证
```bash
# 启动服务
docker compose up -d --build

# 运行自动化测试（验证所有功能）
./test.sh
```

---

## 🌐 访问地址

启动成功后，访问以下地址：

| 服务 | 地址 | 说明 |
|------|------|------|
| **前端页面** | http://localhost:3000 | 主应用界面 |
| **API 文档** | http://localhost:8001/docs | Swagger UI（交互式 API 文档）|
| **健康检查** | http://localhost:8001/api/health | 后端健康状态 |

---

## 🎮 功能使用指南

### 1. 创建任务
1. 访问 http://localhost:3000
2. 在任意列（Todo / In Progress / Done）点击 **"+ Add Task"** 按钮
3. 输入任务标题（必填）
4. 输入任务描述（可选）
5. 点击 **"Add Task"** 按钮

### 2. 编辑任务
**方法 1**: 双击任务卡片  
**方法 2**: 点击卡片右上角的 ✏️ 编辑图标

在弹出的对话框中：
- 修改标题
- 修改描述
- 点击 **"Save"** 保存

### 3. 删除任务
1. 点击任务卡片右上角的 🗑️ 删除图标
2. 在确认对话框中点击 **"Delete"**

### 4. 拖拽排序
**同列内排序**:
- 按住任务卡片
- 上下拖动到目标位置
- 释放鼠标

**跨列移动**:
- 按住任务卡片
- 拖动到目标列
- 释放鼠标（状态自动更新）

### 5. 数据持久化
- 所有操作自动保存到数据库
- 刷新页面，数据保持不变
- 重启容器，数据依然存在

---

## 🔧 常用命令

### 服务管理
```bash
# 启动服务
docker compose up -d

# 停止服务（保留数据）
docker compose down

# 停止服务（删除数据）
docker compose down -v

# 重启服务
docker compose restart

# 重启单个服务
docker compose restart backend
docker compose restart frontend
docker compose restart db
```

### 日志查看
```bash
# 查看所有服务日志
docker compose logs

# 实时查看日志
docker compose logs -f

# 查看特定服务日志
docker compose logs backend
docker compose logs frontend
docker compose logs db

# 查看最近 50 条日志
docker compose logs --tail 50
```

### 服务状态
```bash
# 查看服务状态
docker compose ps

# 查看服务详细信息
docker compose ps -a

# 查看资源使用情况
docker stats
```

---

## 🧪 测试和验证

### 自动化测试
```bash
./test.sh
```

测试内容包括：
- ✅ 服务状态检查
- ✅ 后端健康检查
- ✅ 获取任务列表
- ✅ 创建任务
- ✅ 更新任务
- ✅ 前端可访问性

### 手动测试 API

**获取所有任务**:
```bash
curl http://localhost:8001/api/tasks | jq .
```

**创建任务**:
```bash
curl -X POST http://localhost:8001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "我的新任务",
    "description": "任务描述",
    "status": "todo"
  }' | jq .
```

**更新任务**:
```bash
curl -X PATCH http://localhost:8001/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "done"}' | jq .
```

**删除任务**:
```bash
curl -X DELETE http://localhost:8001/api/tasks/1
```

---

## 🐛 故障排查

### 问题 1: 端口被占用
**错误信息**: `Bind for 0.0.0.0:3000 failed: port is already allocated`

**解决方案**:
```bash
# 查看端口占用
sudo lsof -i :3000
sudo lsof -i :8001

# 停止占用端口的进程，或修改 docker-compose.yml 中的端口映射
```

### 问题 2: 前端无法连接后端
**症状**: 前端页面显示，但无法加载任务

**检查步骤**:
1. 确认后端正常运行: `curl http://localhost:8001/api/health`
2. 检查 CORS 配置
3. 查看浏览器控制台错误
4. 查看后端日志: `docker compose logs backend`

### 问题 3: 数据库连接失败
**错误信息**: `database: disconnected`

**解决方案**:
```bash
# 查看数据库日志
docker compose logs db

# 重启数据库
docker compose restart db

# 等待数据库健康检查通过
docker compose ps
```

### 问题 4: 构建失败
**解决方案**:
```bash
# 清理旧镜像和容器
docker compose down -v
docker system prune -a

# 重新构建
docker compose up -d --build
```

---

## 💾 数据管理

### 备份数据库
```bash
# 导出数据库
docker exec kanban-db mysqldump -u kanban -pkanban123 kanban_db > backup.sql

# 查看备份文件
ls -lh backup.sql
```

### 恢复数据库
```bash
# 导入数据库
docker exec -i kanban-db mysql -u kanban -pkanban123 kanban_db < backup.sql
```

### 清空所有任务
```bash
# 方法 1: 重新创建容器
docker compose down -v
docker compose up -d

# 方法 2: 使用 API 删除（需要脚本）
curl http://localhost:8001/api/tasks | jq -r '.[].id' | \
  while read id; do curl -X DELETE http://localhost:8001/api/tasks/$id; done
```

---

## 🔒 安全建议

### 生产环境配置

1. **修改默认密码**
   编辑 `docker-compose.yml`:
   ```yaml
   environment:
     MYSQL_ROOT_PASSWORD: your-secure-password
     MYSQL_PASSWORD: your-secure-password
   ```

2. **添加 HTTPS**
   使用 Nginx 反向代理添加 SSL 证书

3. **限制端口访问**
   只暴露前端端口 3000，后端和数据库仅内网访问

4. **环境变量隔离**
   使用 `.env` 文件管理敏感信息

---

## 📚 更多资源

- **技术文档**: 查看 `TECHNICAL_DOCS.md`
- **需求文档**: 查看 `REQUIREMENTS.md`
- **项目总结**: 查看 `PROJECT_SUMMARY.md`
- **验收报告**: 查看 `ACCEPTANCE_REPORT.md`

---

## 💬 获取帮助

遇到问题？尝试以下方法：

1. **查看日志**
   ```bash
   docker compose logs -f
   ```

2. **检查服务状态**
   ```bash
   docker compose ps
   ```

3. **运行测试脚本**
   ```bash
   ./test.sh
   ```

4. **查看 API 文档**
   访问: http://localhost:8001/docs

5. **提交 Issue**
   在 GitHub 仓库提交问题

---

## 🎉 开始使用

现在您已经了解了所有基础知识，开始使用吧！

```bash
# 一键启动
docker compose up -d --build

# 运行测试
./test.sh

# 访问应用
open http://localhost:3000
```

祝您使用愉快！ 🚀
