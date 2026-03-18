/* 肥森大冒險 - 使用者介面管理 */

class UIManager {
    constructor() {
        this.game = window.game;
        this.audioManager = window.audioManager;

        // 取得 UI 元素
        this.screens = {
            start: document.getElementById('startScreen'),
            gameUI: document.getElementById('gameUIScreen'),
            gameOver: document.getElementById('gameOverScreen'),
            pause: document.getElementById('pauseScreen'),
            loading: document.getElementById('loadingScreen')
        };

        this.elements = {
            startButton: document.getElementById('startButton'),
            restartButton: document.getElementById('restartButton'),
            homeButton: document.getElementById('homeButton'),
            pauseButton: document.getElementById('pauseButton'),
            resumeButton: document.getElementById('resumeButton'),
            quitButton: document.getElementById('quitButton'),
            soundToggle: document.getElementById('soundToggle'),
            aboutButton: document.getElementById('aboutButton'),
            howToPlayButton: document.getElementById('howToPlayButton'),
            closeAboutButton: document.getElementById('closeAboutButton'),
            closeHowToButton: document.getElementById('closeHowToButton'),
            aboutModal: document.getElementById('aboutModal'),
            howToModal: document.getElementById('howToModal'),
            currentScore: document.getElementById('currentScore'),
            finalScore: document.getElementById('finalScore'),
            highScoreStart: document.getElementById('highScoreStart'),
            highScoreEnd: document.getElementById('highScoreEnd'),
            pauseScore: document.getElementById('pauseScore'),
            funnyTip: document.getElementById('funnyTip'),
            resultMessage: document.getElementById('resultMessage'),
            previewHead: document.getElementById('previewHead')
        };

        // 搞笑提示語
        this.funnyTips = [
            "肥森說：『我要飛得更高！』",
            "小心！前方有奶茶杯！",
            "雞腿攻擊！快閃開！",
            "課本堆擋路，肥森快衝！",
            "肥森的飛行日誌：今天又胖了 0.5 公斤",
            "朋友說：『肥森你飛起來好像氣球』",
            "溫馨提示：飛行時請勿飲食",
            "肥森的秘密：其實我會輕功",
            "警告：飛行高度過高，小心撞到天花板",
            "肥森的名言：『與其走路，不如飛行！』"
        ];

        this.resultMessages = [
            { min: 0, max: 5, messages: ["再接再厲！肥森需要更多練習！", "沒關係，第一次飛行總是比較辛苦！"] },
            { min: 6, max: 15, messages: ["不錯喔！肥森越來越會飛了！", "保持這個節奏！"] },
            { min: 16, max: 30, messages: ["太厲害了！肥森是飛行高手！", "朋友們都驚呆了！"] },
            { min: 31, max: 50, messages: ["飛行大師！肥森可以參加奧運了！", "這分數太狂了！"] },
            { min: 51, max: 999, messages: ["傳奇飛行員！肥森要飛出宇宙了！", "神級操作！請收下我的膝蓋！"] }
        ];

        this.init();
    }

    init() {
        // 綁定事件
        this.bindEvents();

        // 初始化 UI 狀態
        this.updateHighScoreDisplay();
        this.showScreen('start');

        // 隨機顯示搞笑提示
        this.showRandomFunnyTip();

        // 隱藏載入畫面
        setTimeout(() => {
            this.hideScreen('loading');
        }, 1500);

        // 初始化玩家頭像預覽
        this.initPlayerPreview();
    }

    bindEvents() {
        // 遊戲控制按鈕
        this.elements.startButton.addEventListener('click', () => this.startGame());
        this.elements.restartButton.addEventListener('click', () => this.restartGame());
        this.elements.homeButton.addEventListener('click', () => this.goHome());
        this.elements.pauseButton.addEventListener('click', () => this.togglePause());
        this.elements.resumeButton.addEventListener('click', () => this.resumeGame());
        this.elements.quitButton.addEventListener('click', () => this.quitGame());
        this.elements.soundToggle.addEventListener('click', () => this.toggleSound());

        // 模態框控制
        this.elements.aboutButton.addEventListener('click', () => this.showModal('about'));
        this.elements.howToPlayButton.addEventListener('click', () => this.showModal('howTo'));
        this.elements.closeAboutButton.addEventListener('click', () => this.hideModal('about'));
        this.elements.closeHowToButton.addEventListener('click', () => this.hideModal('howTo'));

        // 遊戲控制（點擊/鍵盤）
        document.addEventListener('click', (e) => this.handleGameInput(e));
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));

        // 觸控事件（防止雙擊縮放）
        document.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.handleGameInput(e);
        }, { passive: false });

        // 點擊模態框外部關閉
        window.addEventListener('click', (e) => {
            if (e.target === this.elements.aboutModal) {
                this.hideModal('about');
            }
            if (e.target === this.elements.howToModal) {
                this.hideModal('howTo');
            }
        });

        // 更新遊戲分數顯示
        setInterval(() => this.updateGameUI(), 100);
    }

    initPlayerPreview() {
        // 確保玩家頭像預覽圖載入正確
        const img = this.elements.previewHead;
        img.onerror = () => {
            console.warn('玩家頭像預覽載入失敗，使用預設圖示');
            img.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><circle cx="50" cy="50" r="45" fill="%23FF6B8B"/><circle cx="35" cy="40" r="8" fill="white"/><circle cx="65" cy="40" r="8" fill="white"/><circle cx="35" cy="40" r="4" fill="black"/><circle cx="65" cy="40" r="4" fill="black"/><path d="M35,65 Q50,75 65,65" stroke="black" stroke-width="3" fill="none"/></svg>';
        };
    }

    handleGameInput(e) {
        // 防止點擊按鈕時觸發遊戲控制
        if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
            return;
        }

        // 根據遊戲狀態處理輸入
        const state = this.game.getState();

        switch (state) {
            case 'menu':
                this.startGame();
                break;
            case 'playing':
                this.game.jump();
                break;
            case 'gameover':
                // 點擊遊戲結束畫面重新開始
                this.restartGame();
                break;
            case 'paused':
                // 點擊暫停畫面繼續遊戲
                this.resumeGame();
                break;
        }
    }

    handleKeyDown(e) {
        // 空白鍵控制
        if (e.code === 'Space' || e.key === ' ') {
            e.preventDefault();

            const state = this.game.getState();
            if (state === 'playing') {
                this.game.jump();
            } else if (state === 'menu') {
                this.startGame();
            } else if (state === 'gameover') {
                this.restartGame();
            } else if (state === 'paused') {
                this.resumeGame();
            }
        }

        // P 鍵暫停
        if (e.code === 'KeyP' || e.key === 'p') {
            e.preventDefault();
            this.togglePause();
        }

        // ESC 鍵返回主畫面
        if (e.code === 'Escape' || e.key === 'Escape') {
            if (this.game.getState() === 'playing' || this.game.getState() === 'paused') {
                this.goHome();
            }
        }
    }

    handleKeyUp(e) {
        // 防止空白鍵捲動頁面
        if (e.code === 'Space' || e.key === ' ') {
            e.preventDefault();
        }
    }

    startGame() {
        this.game.startGame();
        this.showScreen('gameUI');
        this.hideScreen('start');
        this.hideScreen('gameOver');
        this.hideScreen('pause');

        // 更新分數顯示
        this.updateScoreDisplay();
    }

    restartGame() {
        this.game.resetGame();
        this.showScreen('gameUI');
        this.hideScreen('gameOver');
        this.hideScreen('pause');

        // 更新分數顯示
        this.updateScoreDisplay();
    }

    goHome() {
        this.game.setState('menu');
        this.showScreen('start');
        this.hideScreen('gameUI');
        this.hideScreen('gameOver');
        this.hideScreen('pause');

        // 更新最高分顯示
        this.updateHighScoreDisplay();

        // 顯示新的搞笑提示
        this.showRandomFunnyTip();
    }

    togglePause() {
        if (this.game.getState() === 'playing') {
            this.game.pauseGame();
            this.showScreen('pause');
            this.elements.pauseScore.textContent = this.game.getScore();
        } else if (this.game.getState() === 'paused') {
            this.resumeGame();
        }
    }

    resumeGame() {
        this.game.resumeGame();
        this.hideScreen('pause');
    }

    quitGame() {
        this.goHome();
    }

    toggleSound() {
        const muted = this.audioManager.toggleMute();

        // 更新按鈕樣式
        const button = this.elements.soundToggle;
        if (muted) {
            button.classList.add('muted');
        } else {
            button.classList.remove('muted');
        }
    }

    showScreen(screenName) {
        // 隱藏所有畫面
        Object.values(this.screens).forEach(screen => {
            if (screen) screen.classList.add('hidden');
        });

        // 顯示指定畫面
        if (this.screens[screenName]) {
            this.screens[screenName].classList.remove('hidden');
        }
    }

    hideScreen(screenName) {
        if (this.screens[screenName]) {
            this.screens[screenName].classList.add('hidden');
        }
    }

    showModal(modalName) {
        if (modalName === 'about' && this.elements.aboutModal) {
            this.elements.aboutModal.classList.remove('hidden');
        } else if (modalName === 'howTo' && this.elements.howToModal) {
            this.elements.howToModal.classList.remove('hidden');
        }
    }

    hideModal(modalName) {
        if (modalName === 'about' && this.elements.aboutModal) {
            this.elements.aboutModal.classList.add('hidden');
        } else if (modalName === 'howTo' && this.elements.howToModal) {
            this.elements.howToModal.classList.add('hidden');
        }
    }

    updateGameUI() {
        const state = this.game.getState();

        // 更新當前分數顯示
        if (state === 'playing' || state === 'paused') {
            this.elements.currentScore.textContent = this.game.getScore();
        }

        // 遊戲結束時更新分數
        if (state === 'gameover' && !this.screens.gameOver.classList.contains('hidden')) {
            this.updateGameOverScreen();
        }
    }

    updateScoreDisplay() {
        this.elements.currentScore.textContent = '0';
    }

    updateGameOverScreen() {
        const score = this.game.getScore();
        const highScore = this.game.getHighScore();

        this.elements.finalScore.textContent = score;
        this.elements.highScoreEnd.textContent = highScore;

        // 顯示結果訊息
        this.showResultMessage(score);
    }

    updateHighScoreDisplay() {
        const highScore = this.game.getHighScore();
        this.elements.highScoreStart.textContent = highScore;
        this.elements.highScoreEnd.textContent = highScore;
    }

    showRandomFunnyTip() {
        if (!this.elements.funnyTip) return;

        const randomIndex = Math.floor(Math.random() * this.funnyTips.length);
        this.elements.funnyTip.textContent = this.funnyTips[randomIndex];
    }

    showResultMessage(score) {
        if (!this.elements.resultMessage) return;

        let message = "再試一次，你會更厲害！";

        for (const range of this.resultMessages) {
            if (score >= range.min && score <= range.max) {
                const randomIndex = Math.floor(Math.random() * range.messages.length);
                message = range.messages[randomIndex];
                break;
            }
        }

        this.elements.resultMessage.textContent = message;
    }

    // 公開方法供其他模組調用
    showGameOver() {
        this.showScreen('gameOver');
        this.updateGameOverScreen();
    }
}

// 初始化 UI 管理器
document.addEventListener('DOMContentLoaded', () => {
    window.uiManager = new UIManager();
});

// 監聽遊戲狀態變化
setInterval(() => {
    if (window.game && window.uiManager) {
        const state = window.game.getState();
        const uiManager = window.uiManager;

        // 自動顯示遊戲結束畫面
        if (state === 'gameover' && !uiManager.screens.gameOver.classList.contains('hidden')) {
            uiManager.showGameOver();
        }
    }
}, 100);