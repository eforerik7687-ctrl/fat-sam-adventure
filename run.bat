@echo off
echo 肥森大冒險 - 本地伺服器啟動中...
echo.

REM 檢查 Python 3
python --version >nul 2>&1
if %errorlevel% equ 0 (
    echo 使用 Python 啟動伺服器...
    echo 請在瀏覽器中開啟: http://localhost:8000
    echo 按 Ctrl+C 停止伺服器
    echo.
    python -m http.server 8000
    goto :end
)

REM 檢查 Node.js (npx serve)
npx --version >nul 2>&1
if %errorlevel% equ 0 (
    echo 使用 Node.js (serve) 啟動伺服器...
    echo 請在瀏覽器中開啟: http://localhost:3000
    echo 按 Ctrl+C 停止伺服器
    echo.
    npx serve .
    goto :end
)

REM 檢查 PHP
php --version >nul 2>&1
if %errorlevel% equ 0 (
    echo 使用 PHP 啟動伺服器...
    echo 請在瀏覽器中開啟: http://localhost:8080
    echo 按 Ctrl+C 停止伺服器
    echo.
    php -S localhost:8080
    goto :end
)

echo 錯誤: 未找到可用的伺服器程式
echo.
echo 請安裝以下任一程式:
echo 1. Python 3 (推薦)
echo 2. Node.js (npm install -g serve)
echo 3. PHP
echo.
echo 或直接雙擊 index.html 檔案
echo.
pause

:end