/* 肥森大冒險 - 主入口點 */

// 等待 DOM 完全載入
document.addEventListener('DOMContentLoaded', () => {
    console.log('肥森大冒險遊戲載入中...');

    // 初始化全域物件（由其他模組建立）
    // window.game, window.audioManager, window.uiManager 會在各自模組中建立

    // 檢查 PWA 支援
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js')
                .then(registration => {
                    console.log('ServiceWorker 註冊成功:', registration.scope);
                })
                .catch(error => {
                    console.log('ServiceWorker 註冊失敗:', error);
                });
        });
    }

    // 防止瀏覽器預設行為
    document.addEventListener('touchmove', (e) => {
        if (e.scale !== 1) {
            e.preventDefault(); // 防止雙指縮放
        }
    }, { passive: false });

    document.addEventListener('gesturestart', (e) => {
        e.preventDefault(); // 防止手勢
    });

    // 處理 iOS 的橡皮筋效果
    document.body.addEventListener('touchmove', (e) => {
        if (window.game && window.game.getState() === 'playing') {
            e.preventDefault(); // 遊戲中禁止滾動
        }
    }, { passive: false });

    // 處理視窗失焦時暫停遊戲
    window.addEventListener('blur', () => {
        if (window.game && window.game.getState() === 'playing') {
            window.game.pauseGame();
            if (window.uiManager) {
                window.uiManager.showScreen('pause');
            }
        }
    });

    // 處理視窗聚焦時更新時間
    window.addEventListener('focus', () => {
        if (window.game) {
            window.game.lastTime = performance.now();
        }
    });

    // 遊戲就緒
    setTimeout(() => {
        console.log('肥森大冒險準備就緒！');

        // 更新遊戲狀態顯示
        if (window.uiManager) {
            window.uiManager.updateHighScoreDisplay();
        }
    }, 2000);

    // 監聽遊戲狀態變化
    setInterval(() => {
        if (window.game && window.uiManager) {
            const state = window.game.getState();

            // 遊戲結束時自動顯示遊戲結束畫面
            if (state === 'gameover' &&
                !window.uiManager.screens.gameOver.classList.contains('hidden')) {
                window.uiManager.showGameOver();
            }

            // 暫停時更新分數顯示
            if (state === 'paused') {
                const pauseScore = document.getElementById('pauseScore');
                if (pauseScore) {
                    pauseScore.textContent = window.game.getScore();
                }
            }
        }
    }, 100);
});

// 處理安裝提示（PWA）
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    // 防止 Chrome 自動顯示安裝提示
    e.preventDefault();
    // 儲存事件以便稍後使用
    deferredPrompt = e;

    // 可以在此顯示自訂的安裝按鈕
    console.log('PWA 安裝提示已準備好');
});

// 分享功能（如果支援）
if (navigator.share) {
    const shareButton = document.createElement('button');
    shareButton.className = 'btn share-btn';
    shareButton.innerHTML = '📱 分享遊戲';
    shareButton.addEventListener('click', async () => {
        try {
            await navigator.share({
                title: '肥森大冒險',
                text: '快來玩肥森大冒險！幫肥森飛起來！',
                url: window.location.href,
            });
        } catch (err) {
            console.log('分享取消或失敗:', err);
        }
    });

    // 將分享按鈕加入到遊戲結束畫面
    document.addEventListener('DOMContentLoaded', () => {
        const actionButtons = document.querySelector('.action-buttons');
        if (actionButtons && navigator.share) {
            actionButtons.appendChild(shareButton);
        }
    });
}

// 錯誤處理
window.addEventListener('error', (event) => {
    console.error('遊戲錯誤:', event.error);

    // 顯示錯誤訊息（開發階段）
    if (window.uiManager && window.uiManager.elements.resultMessage) {
        window.uiManager.elements.resultMessage.textContent =
            '遊戲發生錯誤，請重新整理頁面。';
    }
});

// 離線支援
window.addEventListener('online', () => {
    console.log('恢復連線');
});

window.addEventListener('offline', () => {
    console.log('失去連線，遊戲繼續但分數可能無法儲存');

    if (window.uiManager && window.uiManager.elements.resultMessage) {
        window.uiManager.elements.resultMessage.textContent =
            '網路已斷線，遊戲繼續但分數可能無法儲存。';
    }
});