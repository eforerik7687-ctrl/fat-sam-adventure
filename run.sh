#!/bin/bash

echo "肥森大冒險 - 本地伺服器啟動中..."
echo ""

# 檢查 Python 3
if command -v python3 &> /dev/null; then
    echo "使用 Python 3 啟動伺服器..."
    echo "請在瀏覽器中開啟: http://localhost:8000"
    echo "按 Ctrl+C 停止伺服器"
    echo ""
    python3 -m http.server 8000
    exit 0
fi

# 檢查 Python 2
if command -v python &> /dev/null; then
    echo "使用 Python 2 啟動伺服器..."
    echo "請在瀏覽器中開啟: http://localhost:8000"
    echo "按 Ctrl+C 停止伺服器"
    echo ""
    python -m SimpleHTTPServer 8000
    exit 0
fi

# 檢查 Node.js (npx serve)
if command -v npx &> /dev/null; then
    echo "使用 Node.js (serve) 啟動伺服器..."
    echo "請在瀏覽器中開啟: http://localhost:3000"
    echo "按 Ctrl+C 停止伺服器"
    echo ""
    npx serve .
    exit 0
fi

# 檢查 PHP
if command -v php &> /dev/null; then
    echo "使用 PHP 啟動伺服器..."
    echo "請在瀏覽器中開啟: http://localhost:8080"
    echo "按 Ctrl+C 停止伺服器"
    echo ""
    php -S localhost:8080
    exit 0
fi

echo "錯誤: 未找到可用的伺服器程式"
echo ""
echo "請安裝以下任一程式:"
echo "1. Python 3 (推薦)"
echo "2. Node.js (npm install -g serve)"
echo "3. PHP"
echo ""
echo "或直接開啟 index.html 檔案"
echo ""
read -p "按 Enter 鍵繼續..."