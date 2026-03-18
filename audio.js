/* 肥森大冒險 - 音效管理模組 */

class AudioManager {
    constructor() {
        this.sounds = {};
        this.muted = false;
        this.volume = 0.7;
        this.audioContext = null;
        this.init();
    }

    init() {
        // 初始化 Web Audio API
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API 不支援，音效將使用 HTML5 Audio:', e);
        }

        // 預載音效
        this.loadSounds();

        // 檢查 localStorage 中的音效設定
        const savedMute = localStorage.getItem('fatSamMuted');
        if (savedMute !== null) {
            this.muted = savedMute === 'true';
            this.updateMuteState();
        }
    }

    loadSounds() {
        // 定義音效檔案
        const soundFiles = {
            jump: 'assets/jump.mp3',
            score: 'assets/score.mp3',
            hit: 'assets/hit.mp3'
        };

        // 使用 HTML5 Audio 作為備案
        Object.entries(soundFiles).forEach(([name, src]) => {
            const audio = new Audio();
            audio.src = src;
            audio.preload = 'auto';
            audio.volume = this.volume;

            // 監聽載入錯誤
            audio.addEventListener('error', (e) => {
                console.error(`音效載入失敗: ${src}`, e);
            });

            this.sounds[name] = audio;
        });
    }

    play(name) {
        if (this.muted || !this.sounds[name]) return;

        try {
            // 複製音效以避免重疊播放問題
            const sound = this.sounds[name].cloneNode();
            sound.volume = this.volume;

            // 嘗試播放
            const playPromise = sound.play();

            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    // iOS 等裝置需要使用者互動才能播放音效
                    console.warn(`音效播放失敗 (${name}):`, error);

                    // 嘗試重新初始化音效上下文
                    if (error.name === 'NotAllowedError') {
                        this.handleAudioContextResume();
                    }
                });
            }
        } catch (error) {
            console.warn(`播放音效時發生錯誤 (${name}):`, error);
        }
    }

    handleAudioContextResume() {
        // 嘗試恢復音訊上下文（需要使用者互動）
        if (this.audioContext && this.audioContext.state === 'suspended') {
            document.addEventListener('click', () => {
                this.audioContext.resume().then(() => {
                    console.log('音訊上下文已恢復');
                });
            }, { once: true });
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        this.updateMuteState();

        // 儲存設定
        localStorage.setItem('fatSamMuted', this.muted);

        // 如果取消靜音，播放測試音效
        if (!this.muted) {
            this.play('jump');
        }

        return this.muted;
    }

    updateMuteState() {
        // 更新所有音效的靜音狀態
        Object.values(this.sounds).forEach(sound => {
            sound.muted = this.muted;
        });

        // 更新 UI 圖示
        const soundIcon = document.querySelector('.sound-icon');
        if (soundIcon) {
            soundIcon.textContent = this.muted ? '🔇' : '🔊';
        }
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        Object.values(this.sounds).forEach(sound => {
            sound.volume = this.volume;
        });
    }

    // 振動回饋（如果瀏覽器支援）
    vibrate(pattern = 50) {
        if ('vibrate' in navigator) {
            try {
                navigator.vibrate(pattern);
            } catch (e) {
                console.warn('振動 API 錯誤:', e);
            }
        }
    }
}

// 建立全域音效管理器實例
window.audioManager = new AudioManager();