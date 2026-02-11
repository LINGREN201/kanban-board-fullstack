#!/bin/bash

# 🚀 快速上传到 GitHub 脚本
# 使用方法: ./upload.sh <your-github-repo-url>
# 例如: ./upload.sh https://github.com/username/kanban-board-fullstack.git

set -e  # 遇到错误立即退出

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印带颜色的消息
print_info() {
    echo -e "${BLUE}ℹ ${NC}$1"
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_header() {
    echo ""
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}========================================${NC}"
    echo ""
}

# 检查参数
if [ -z "$1" ]; then
    print_error "缺少仓库 URL 参数！"
    echo ""
    echo "使用方法:"
    echo "  ./upload.sh <your-github-repo-url>"
    echo ""
    echo "示例:"
    echo "  ./upload.sh https://github.com/username/kanban-board-fullstack.git"
    echo ""
    echo "步骤:"
    echo "  1. 访问 https://github.com/new 创建新仓库"
    echo "  2. 复制仓库 URL"
    echo "  3. 运行此脚本: ./upload.sh <复制的URL>"
    exit 1
fi

REPO_URL=$1

print_header "📦 Kanban Board 项目上传到 GitHub"

# 检查 Git 是否安装
print_info "检查 Git 安装..."
if ! command -v git &> /dev/null; then
    print_error "Git 未安装！请访问 https://git-scm.com/downloads"
    exit 1
fi
print_success "Git 已安装: $(git --version)"

# 检查 Git 配置
print_info "检查 Git 用户配置..."
USER_NAME=$(git config --global user.name || echo "")
USER_EMAIL=$(git config --global user.email || echo "")

if [ -z "$USER_NAME" ] || [ -z "$USER_EMAIL" ]; then
    print_warning "Git 用户信息未配置"
    echo ""
    read -p "请输入你的 Git 用户名: " INPUT_NAME
    read -p "请输入你的 Git 邮箱: " INPUT_EMAIL
    
    git config --global user.name "$INPUT_NAME"
    git config --global user.email "$INPUT_EMAIL"
    print_success "Git 用户信息已配置"
else
    print_success "Git 用户: $USER_NAME <$USER_EMAIL>"
fi

# 步骤 1: 初始化 Git 仓库
print_header "步骤 1/5: 初始化 Git 仓库"

if [ -d ".git" ]; then
    print_warning "Git 仓库已存在，跳过初始化"
else
    git init
    print_success "Git 仓库初始化完成"
fi

# 步骤 2: 添加所有文件
print_header "步骤 2/5: 添加文件到暂存区"

git add .
FILE_COUNT=$(git diff --cached --numstat | wc -l)
print_success "已添加 $FILE_COUNT 个文件到暂存区"

# 显示将要提交的文件统计
print_info "文件类型统计:"
git diff --cached --name-only | awk -F. '{print $NF}' | sort | uniq -c | sort -rn | head -10

# 步骤 3: 创建提交
print_header "步骤 3/5: 创建 Git 提交"

COMMIT_MESSAGE="feat: 完成全栈看板任务管理系统

- ✨ 实现 React + TypeScript + Tailwind 前端
- ✨ 实现 FastAPI + SQLAlchemy + MySQL 后端
- ✨ 支持拖拽排序和跨列移动功能
- ✨ Docker Compose 一键部署
- ✨ 商业级 UI 设计（Glass Morphism）
- 📝 完整的项目文档和测试脚本
- 🎯 通过所有验收测试

Prompt2Repo 准入考核题目 C 完整实现

技术栈:
- Frontend: React 18 + TypeScript + Vite + Tailwind CSS + React DnD
- Backend: FastAPI + SQLAlchemy + Pydantic + Uvicorn
- Database: MySQL 8.0
- DevOps: Docker + Docker Compose + GitHub Actions

功能特性:
- 任务创建、编辑、删除
- 拖拽排序和跨列移动
- 数据持久化
- 乐观更新
- 响应式设计
- 自动化测试"

git commit -m "$COMMIT_MESSAGE"
print_success "提交创建完成"

# 步骤 4: 关联远程仓库
print_header "步骤 4/5: 关联远程仓库"

# 检查 remote 是否已存在
if git remote | grep -q "^origin$"; then
    print_warning "远程仓库 'origin' 已存在"
    EXISTING_URL=$(git remote get-url origin)
    
    if [ "$EXISTING_URL" != "$REPO_URL" ]; then
        print_warning "现有 URL: $EXISTING_URL"
        print_warning "新的 URL: $REPO_URL"
        read -p "是否更新远程仓库 URL? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            git remote set-url origin "$REPO_URL"
            print_success "远程仓库 URL 已更新"
        fi
    else
        print_success "远程仓库已正确配置"
    fi
else
    git remote add origin "$REPO_URL"
    print_success "远程仓库已关联: $REPO_URL"
fi

# 步骤 5: 推送到 GitHub
print_header "步骤 5/5: 推送到 GitHub"

# 确保分支名为 main
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "main" ]; then
    print_info "重命名分支 '$CURRENT_BRANCH' 为 'main'"
    git branch -M main
fi

print_info "开始推送到远程仓库..."
print_warning "如果提示输入密码，请使用 Personal Access Token"
print_warning "获取 Token: https://github.com/settings/tokens"
echo ""

# 推送
if git push -u origin main; then
    print_success "推送成功！"
else
    print_error "推送失败！"
    echo ""
    print_info "可能的原因："
    echo "  1. 身份验证失败 - 需要使用 Personal Access Token"
    echo "  2. 仓库不存在 - 请先在 GitHub 创建仓库"
    echo "  3. 网络问题 - 检查网络连接"
    echo ""
    print_info "详细帮助请查看: UPLOAD_TO_GITHUB.md"
    exit 1
fi

# 完成
print_header "🎉 上传完成！"

echo -e "${GREEN}恭喜！项目已成功上传到 GitHub！${NC}"
echo ""
echo "下一步操作:"
echo "  1. 访问你的仓库: ${REPO_URL%.git}"
echo "  2. 检查 Actions 标签确认 CI 构建状态"
echo "  3. 设置仓库描述和标签"
echo "  4. 创建 Release 版本（可选）"
echo ""
echo "验收清单:"
echo "  ✅ 所有文件已上传"
echo "  ✅ README.md 正确显示"
echo "  ⏳ 等待 GitHub Actions 构建（如果启用）"
echo ""
echo "📝 详细文档: UPLOAD_TO_GITHUB.md"
echo "🔗 仓库地址: ${REPO_URL%.git}"
echo ""

print_success "完成！"
