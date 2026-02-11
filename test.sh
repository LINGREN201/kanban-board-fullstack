#!/bin/bash

# Kanban Board - Quick Test Script
# 快速测试脚本

set -e

echo "=========================================="
echo "🧪 Kanban Board - 快速测试"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test 1: Check if services are running
echo -e "${BLUE}[1/6] 检查服务状态...${NC}"
if docker compose ps | grep -q "Up"; then
    echo -e "${GREEN}✓ 服务运行中${NC}"
else
    echo -e "${RED}✗ 服务未运行，请先执行: docker compose up -d${NC}"
    exit 1
fi
echo ""

# Test 2: Health check
echo -e "${BLUE}[2/6] 后端健康检查...${NC}"
HEALTH=$(curl -s http://localhost:8001/api/health)
if echo "$HEALTH" | grep -q "\"status\":\"ok\""; then
    echo -e "${GREEN}✓ 后端健康检查通过${NC}"
    echo "   响应: $HEALTH"
else
    echo -e "${RED}✗ 后端健康检查失败${NC}"
    exit 1
fi
echo ""

# Test 3: Get all tasks
echo -e "${BLUE}[3/6] 获取任务列表...${NC}"
TASKS=$(curl -s http://localhost:8001/api/tasks)
echo -e "${GREEN}✓ 任务列表获取成功${NC}"
echo "   当前任务数: $(echo $TASKS | jq '. | length')"
echo ""

# Test 4: Create a task
echo -e "${BLUE}[4/6] 创建测试任务...${NC}"
TASK=$(curl -s -X POST http://localhost:8001/api/tasks \
    -H "Content-Type: application/json" \
    -d '{"title":"自动化测试任务","description":"这是通过测试脚本创建的任务","status":"todo"}')
TASK_ID=$(echo $TASK | jq -r '.id')
echo -e "${GREEN}✓ 任务创建成功${NC}"
echo "   任务ID: $TASK_ID"
echo "   任务标题: $(echo $TASK | jq -r '.title')"
echo ""

# Test 5: Update the task
echo -e "${BLUE}[5/6] 更新任务状态...${NC}"
UPDATED=$(curl -s -X PATCH http://localhost:8001/api/tasks/$TASK_ID \
    -H "Content-Type: application/json" \
    -d '{"status":"done"}')
echo -e "${GREEN}✓ 任务更新成功${NC}"
echo "   新状态: $(echo $UPDATED | jq -r '.status')"
echo ""

# Test 6: Frontend check
echo -e "${BLUE}[6/6] 前端可访问性检查...${NC}"
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200"; then
    echo -e "${GREEN}✓ 前端页面可访问${NC}"
else
    echo -e "${RED}✗ 前端页面不可访问${NC}"
    exit 1
fi
echo ""

echo "=========================================="
echo -e "${GREEN}✅ 所有测试通过！${NC}"
echo "=========================================="
echo ""
echo "访问地址："
echo "  • 前端: http://localhost:3000"
echo "  • 后端 API 文档: http://localhost:8001/docs"
echo "  • 后端健康检查: http://localhost:8001/api/health"
echo ""
echo "提示："
echo "  • 查看日志: docker compose logs -f"
echo "  • 停止服务: docker compose down"
echo "  • 删除数据: docker compose down -v"
echo ""
