#!/bin/bash

# 医疗设备边缘检定监控CLI - 快速演示脚本

echo "======================================"
echo "医疗设备边缘检定监控CLI - 功能演示"
echo "======================================"
echo ""

# 进入项目目录
cd "$(dirname "$0")/.." || exit 1

# 确保已编译
if [ ! -f "dist/index.js" ]; then
  echo "正在编译TypeScript..."
  npm run build
fi

echo "1. 显示设备列表（紧凑模式）"
echo "------------------------------------"
node dist/index.js list --compact
echo ""

echo "2. 显示设备统计"
echo "------------------------------------"
node dist/index.js stats
echo ""

echo "3. 显示告警设备（超期+即将到期）"
echo "------------------------------------"
node dist/index.js alert
echo ""

echo "4. 显示设备详情"
echo "------------------------------------"
node dist/index.js detail DEV001
echo ""

echo "5. 生成HTML Dashboard（不打开浏览器）"
echo "------------------------------------"
node dist/index.js dashboard --output demo-dashboard.html --no-open
echo ""

echo "======================================"
echo "演示完成！"
echo "======================================"
echo ""
echo "更多命令："
echo "  node dist/index.js list --help"
echo "  node dist/index.js add --help"
echo "  node dist/index.js export --help"