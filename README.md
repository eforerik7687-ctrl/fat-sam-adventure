# 肥森大冒險

一個搞笑風格的 Flappy Bird 類型網頁遊戲，專為手機設計，朋友間惡搞必備！

![遊戲預覽](https://img.shields.io/badge/遊戲風格-搞笑、可愛、惡搞-brightgreen)
![技術](https://img.shields.io/badge/技術-HTML5、CSS3、JavaScript-blue)
![支援平台](https://img.shields.io/badge/平台-手機優先、響應式設計-orange)
![授權](https://img.shields.io/badge/授權-MIT-green)

## 🎮 遊戲介紹

幫肥森飛起來！躲避各種搞笑障礙物（奶茶杯、雞腿、課本堆、路障），挑戰最高分數！

### 遊戲特色
- 📱 **手機優先設計**：專為手機直向畫面優化
- 🎨 **搞笑風格**：肥森頭像角色 + 幽默中文文案
- 🎵 **音效系統**：飛躍、得分、碰撞音效
- 💾 **本地儲存**：自動保存最高分記錄
- 🔧 **素材可替換**：輕鬆更換角色頭像
- ⚡ **快速載入**：純前端技術，無需後端
- 📲 **PWA 支援**：可加入手機主畫面

## 🚀 快速開始

### 1. 下載專案
```bash
git clone https://github.com/你的帳號/fat-sam-adventure.git
cd fat-sam-adventure
```

### 2. 準備素材
1. 將你的角色頭像圖片命名為 `player-head.png`
2. 放入 `assets/` 資料夾中
3. 可選：準備音效檔案（jump.mp3, score.mp3, hit.mp3）

### 3. 本地執行
#### 方法一：直接開啟（最簡單）
直接雙擊 `index.html` 檔案，或在瀏覽器中開啟。

#### 方法二：使用本地伺服器（推薦）
```bash
# 使用 Python 快速啟動伺服器
python -m http.server 8000
# 或使用 Node.js
npx serve .
```

然後在瀏覽器中開啟：http://localhost:8000

### 4. 自訂遊戲
- 更換角色：替換 `assets/player-head.png`
- 修改障礙物：編輯 `game.js` 中的 `getObstacleColor` 和 `drawObstacleDecoration` 函數
- 調整難度：修改 `game.js` 中的 `gravity`、`jumpForce`、`baseSpeed` 參數
- 更換文案：編輯 `ui.js` 中的 `funnyTips` 和 `resultMessages` 陣列

## 📱 手機遊玩

### 最佳體驗
1. 使用手機瀏覽器開啟遊戲網址
2. 點擊「分享」按鈕，選擇「加入主畫面」
3. 遊戲會像原生 App 一樣安裝到手機

### 操作方式
- **手機**：輕觸螢幕讓肥森向上飛
- **電腦**：滑鼠點擊或按空白鍵
- **暫停**：點擊暫停按鈕或按 P 鍵

## 🎯 遊戲玩法

1. **點擊/輕觸**讓肥森向上飛
2. **躲避**各種搞笑障礙物
3. **穿過**障礙物間隙獲得 1 分
4. **挑戰**最高分數
5. **分享**成績給朋友

## 🛠️ 技術架構

```
fat-sam-adventure/
├── index.html          # 主 HTML 檔案
├── style.css           # 樣式表
├── main.js             # 主入口點
├── game.js             # 遊戲核心邏輯
├── ui.js               # 使用者介面管理
├── audio.js            # 音效管理
├── manifest.json       # PWA 設定
├── sw.js              # Service Worker
├── README.md          # 說明文件
└── assets/            # 資源檔案
    ├── player-head.png # 玩家頭像
    ├── jump.mp3       # 跳躍音效
    ├── score.mp3      # 得分音效
    └── hit.mp3        # 碰撞音效
```

### 技術特色
- **Canvas 繪圖**：高效能遊戲渲染
- **模組化設計**：易於維護和擴展
- **響應式設計**：自動適應各種螢幕尺寸
- **本地儲存**：使用 localStorage 保存遊戲數據
- **PWA 技術**：離線可用、主畫面安裝
- **觸控優化**：專為手機觸控設計

## 🌐 部署到網路

### GitHub Pages（最簡單）
1. 上傳專案到 GitHub 倉庫
2. 開啟倉庫設定 → Pages
3. 選擇分支（通常是 main）和資料夾（通常是 /root）
4. 等待幾分鐘，訪問生成的網址

### Netlify
1. 註冊 Netlify 帳號
2. 拖放專案資料夾到 Netlify 網站
3. 自動部署完成

### Vercel
1. 註冊 Vercel 帳號
2. 連接 GitHub 倉庫
3. 點擊部署按鈕

## 📝 素材準備

### 必要素材
1. **玩家頭像** (`player-head.png`)
   - 建議尺寸：至少 200x200 像素
   - 建議格式：PNG（支援透明背景）
   - 位置：`assets/player-head.png`

### 建議素材
1. **音效檔案**（可選）
   - `jump.mp3` - 跳躍音效（約 0.3 秒）
   - `score.mp3` - 得分音效（約 0.5 秒）
   - `hit.mp3` - 碰撞音效（約 0.8 秒）
   - 位置：`assets/` 資料夾

2. **圖示**（可選）
   - `icon-192.png` - 192x192 圖示
   - `icon-512.png` - 512x512 圖示
   - 位置：`assets/` 資料夾

### 免費資源推薦
- [Pixabay](https://pixabay.com/) - 免費圖片和音效
- [Freesound](https://freesound.org/) - 免費音效
- [Flaticon](https://www.flaticon.com/) - 免費圖示

## 🔧 常見問題

### Q: 遊戲在手機上卡頓怎麼辦？
A: 請確保：
1. 使用最新版瀏覽器
2. 關閉其他背景應用程式
3. 檢查手機效能模式

### Q: 音效無法播放？
A: iOS Safari 需要使用者互動才能播放音效：
1. 點擊遊戲畫面任意處
2. 檢查瀏覽器是否靜音
3. 重新整理頁面

### Q: 如何重置最高分？
A: 瀏覽器開發者工具 → Application → Local Storage → 刪除 `fatSamHighScore`

### Q: 遊戲無法安裝到手機主畫面？
A: 請確保：
1. 使用 HTTPS 連線
2. 等待 Service Worker 註冊完成
3. 重新整理頁面後再試

## 📄 授權

本專案採用 MIT 授權 - 詳見 [LICENSE](LICENSE) 檔案

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request！

### 開發指引
1. Fork 本專案
2. 建立功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 開啟 Pull Request

## 📞 聯絡

如有問題或建議，請：
- 提交 GitHub Issue
- 或聯絡專案維護者

---

**祝你玩得開心！肥森需要你的幫助！** 🎮✨

> 遊戲靈感來自 Flappy Bird，但我們加入了更多搞笑元素和朋友間的惡搞趣味！