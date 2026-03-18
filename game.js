/* 肥森大冒險 - 遊戲核心邏輯 */

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // 遊戲狀態
        this.state = 'loading'; // loading, menu, playing, paused, gameover
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('fatSamHighScore')) || 0;
        this.gameSpeed = 3;
        this.baseSpeed = 3;

        // 遊戲元素
        this.player = null;
        this.obstacles = [];
        this.backgrounds = [];
        this.particles = [];

        // 時間控制
        this.lastTime = 0;
        this.deltaTime = 0;
        this.obstacleTimer = 0;
        this.obstacleInterval = 1500; // 障礙物生成間隔（毫秒）

        // 物理參數
        this.gravity = 0.5;
        this.jumpForce = -12;

        // 資源
        this.images = {};
        this.imagesLoaded = false;

        // 初始化
        this.init();
    }

    async init() {
        // 設定畫布尺寸
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // 載入資源
        await this.loadResources();

        // 初始化遊戲元素
        this.initPlayer();
        this.initBackgrounds();

        // 開始遊戲循環
        this.state = 'menu';
        this.lastTime = performance.now();
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    resizeCanvas() {
        // 設定畫布為全視窗大小
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;

        // 重新計算遊戲元素位置
        if (this.player) {
            this.player.x = this.canvas.width * 0.2;
            this.player.y = this.canvas.height / 2;
        }
    }

    async loadResources() {
        const imagePromises = [];

        // 玩家頭像
        const playerImg = new Image();
        playerImg.src = 'assets/player-head.png';
        imagePromises.push(new Promise((resolve, reject) => {
            playerImg.onload = resolve;
            playerImg.onerror = () => {
                console.warn('玩家頭像載入失敗，使用預設圖形');
                this.createDefaultPlayerImage();
                resolve();
            };
        }));
        this.images.player = playerImg;

        // 障礙物圖片（如果不存在則使用繪製的圖形）
        const obstacleTypes = ['奶茶杯', '雞腿', '課本堆', '路障'];
        obstacleTypes.forEach((type, index) => {
            const img = new Image();
            img.src = `assets/obstacle-${index + 1}.png`;
            imagePromises.push(new Promise((resolve) => {
                img.onload = resolve;
                img.onerror = () => {
                    console.warn(`障礙物圖片 ${type} 載入失敗，使用繪製圖形`);
                    resolve();
                };
            }));
            this.images[`obstacle${index}`] = img;
        });

        // 等待所有圖片載入
        await Promise.all(imagePromises);
        this.imagesLoaded = true;
    }

    createDefaultPlayerImage() {
        // 建立預設玩家圖形（彩色圓形）
        const canvas = document.createElement('canvas');
        canvas.width = 100;
        canvas.height = 100;
        const ctx = canvas.getContext('2d');

        // 繪製笑臉
        ctx.fillStyle = '#FF6B8B';
        ctx.beginPath();
        ctx.arc(50, 50, 40, 0, Math.PI * 2);
        ctx.fill();

        // 眼睛
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(35, 40, 8, 0, Math.PI * 2);
        ctx.arc(65, 40, 8, 0, Math.PI * 2);
        ctx.fill();

        // 瞳孔
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(35, 40, 4, 0, Math.PI * 2);
        ctx.arc(65, 40, 4, 0, Math.PI * 2);
        ctx.fill();

        // 嘴巴
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(50, 55, 20, 0.2, Math.PI - 0.2);
        ctx.stroke();

        this.images.player = canvas;
    }

    initPlayer() {
        this.player = {
            x: this.canvas.width * 0.2,
            y: this.canvas.height / 2,
            width: 80,
            height: 80,
            velocityY: 0,
            rotation: 0,
            rotationSpeed: 0,
            isAlive: true,
            floatOffset: 0,
            floatSpeed: 0.05,
            floatAmplitude: 5
        };
    }

    initBackgrounds() {
        this.backgrounds = [];
        // 建立多層背景產生視差效果
        for (let i = 0; i < 3; i++) {
            this.backgrounds.push({
                x: 0,
                y: 0,
                width: this.canvas.width,
                height: this.canvas.height,
                speed: this.gameSpeed * (i + 1) * 0.2,
                color: i === 0 ? '#87CEEB' : i === 1 ? '#98FB98' : '#FFFFFF'
            });
        }
    }

    gameLoop(currentTime) {
        this.deltaTime = (currentTime - this.lastTime) / 16.667; // 標準化到 60fps
        this.lastTime = currentTime;

        // 清除畫布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 繪製背景
        this.drawBackgrounds();

        // 更新遊戲狀態
        if (this.state === 'playing') {
            this.updateGame();
        }

        // 繪製遊戲元素
        this.drawPlayer();
        this.drawObstacles();
        this.drawParticles();

        // 繪製 UI 元素
        this.drawGameUI();

        // 繼續遊戲循環
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    drawBackgrounds() {
        this.backgrounds.forEach(bg => {
            this.ctx.fillStyle = bg.color;
            this.ctx.fillRect(bg.x, bg.y, bg.width, bg.height);

            // 繪製雲朵
            if (bg.color === '#87CEEB') {
                this.drawClouds(bg);
            }

            // 繪製草地
            if (bg.color === '#98FB98') {
                this.drawGrass(bg);
            }
        });
    }

    drawClouds(bg) {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';

        // 簡單的雲朵
        for (let i = 0; i < 5; i++) {
            const cloudX = (Date.now() * 0.01 + i * 200) % (this.canvas.width + 400) - 200;
            const cloudY = 50 + i * 80;

            this.ctx.beginPath();
            this.ctx.arc(cloudX, cloudY, 25, 0, Math.PI * 2);
            this.ctx.arc(cloudX + 20, cloudY - 10, 20, 0, Math.PI * 2);
            this.ctx.arc(cloudX + 35, cloudY, 25, 0, Math.PI * 2);
            this.ctx.arc(cloudX + 15, cloudY + 10, 18, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    drawGrass(bg) {
        const groundY = this.canvas.height - 50;
        this.ctx.fillStyle = '#7CFC00';
        this.ctx.fillRect(0, groundY, this.canvas.width, 50);

        // 草葉
        this.ctx.strokeStyle = '#228B22';
        this.ctx.lineWidth = 2;
        for (let x = 0; x < this.canvas.width; x += 15) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, groundY);
            this.ctx.quadraticCurveTo(x + 5, groundY - 20, x + 10, groundY);
            this.ctx.stroke();
        }
    }

    updateGame() {
        if (!this.player.isAlive) return;

        // 更新玩家
        this.updatePlayer();

        // 更新障礙物
        this.updateObstacles();

        // 更新粒子效果
        this.updateParticles();

        // 檢查碰撞
        this.checkCollisions();

        // 生成新障礙物
        this.generateObstacles();

        // 更新遊戲速度（隨分數增加）
        this.updateGameSpeed();
    }

    updatePlayer() {
        // 重力
        this.player.velocityY += this.gravity;
        this.player.y += this.player.velocityY;

        // 浮動效果
        this.player.floatOffset += this.player.floatSpeed;
        this.player.y += Math.sin(this.player.floatOffset) * this.player.floatAmplitude;

        // 旋轉效果（根據速度）
        this.player.rotationSpeed = this.player.velocityY * 0.05;
        this.player.rotation += this.player.rotationSpeed;

        // 邊界檢查
        const groundY = this.canvas.height - 50 - this.player.height / 2;
        const ceilingY = 0 + this.player.height / 2;

        if (this.player.y > groundY) {
            this.player.y = groundY;
            this.player.velocityY = 0;
            if (this.state === 'playing') {
                this.gameOver();
            }
        }

        if (this.player.y < ceilingY) {
            this.player.y = ceilingY;
            this.player.velocityY = 0;
        }
    }

    updateObstacles() {
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];

            // 移動障礙物
            obstacle.x -= this.gameSpeed;

            // 移除畫面外的障礙物
            if (obstacle.x + obstacle.width < 0) {
                this.obstacles.splice(i, 1);

                // 如果玩家還活著且通過障礙物，得分
                if (this.player.isAlive && !obstacle.passed) {
                    obstacle.passed = true;
                    this.score++;
                    window.audioManager.play('score');
                    window.audioManager.vibrate(30);

                    // 建立得分粒子
                    this.createScoreParticles(obstacle);
                }
            }
        }
    }

    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];

            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += particle.gravity;
            particle.life--;

            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    checkCollisions() {
        if (!this.player.isAlive) return;

        const playerBounds = {
            x: this.player.x - this.player.width / 2,
            y: this.player.y - this.player.height / 2,
            width: this.player.width,
            height: this.player.height
        };

        for (const obstacle of this.obstacles) {
            if (obstacle.passed) continue;

            const obstacleBounds = {
                x: obstacle.x,
                y: obstacle.y,
                width: obstacle.width,
                height: obstacle.height
            };

            // 簡單的矩形碰撞檢測
            if (this.rectCollision(playerBounds, obstacleBounds)) {
                this.gameOver();
                break;
            }
        }
    }

    rectCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    generateObstacles() {
        this.obstacleTimer += this.deltaTime * 16.667; // 轉換回毫秒

        if (this.obstacleTimer >= this.obstacleInterval) {
            this.obstacleTimer = 0;

            // 隨機障礙物高度和間隙
            const minGap = 180 - Math.min(this.score * 2, 60); // 隨分數增加難度
            const maxGap = 220 - Math.min(this.score * 2, 80);
            const gap = minGap + Math.random() * (maxGap - minGap);

            const obstacleHeight = 60 + Math.random() * 200;
            const obstacleTypes = ['奶茶杯', '雞腿', '課本堆', '路障'];
            const type = Math.floor(Math.random() * obstacleTypes.length);

            // 上障礙物
            this.obstacles.push({
                x: this.canvas.width,
                y: 0,
                width: 80,
                height: obstacleHeight,
                type: type,
                passed: false,
                color: this.getObstacleColor(type)
            });

            // 下障礙物
            this.obstacles.push({
                x: this.canvas.width,
                y: obstacleHeight + gap,
                width: 80,
                height: this.canvas.height - (obstacleHeight + gap),
                type: type,
                passed: false,
                color: this.getObstacleColor(type)
            });

            // 隨機調整生成間隔
            this.obstacleInterval = 1200 + Math.random() * 600 - Math.min(this.score * 20, 400);
        }
    }

    getObstacleColor(type) {
        const colors = [
            '#FFB6C1', // 奶茶杯 - 粉紅
            '#FFD700', // 雞腿 - 金色
            '#8B4513', // 課本堆 - 棕色
            '#FF4500'  // 路障 - 橙色
        ];
        return colors[type % colors.length];
    }

    updateGameSpeed() {
        this.gameSpeed = this.baseSpeed + Math.min(this.score * 0.05, 3);

        // 更新背景速度
        this.backgrounds.forEach((bg, i) => {
            bg.speed = this.gameSpeed * (i + 1) * 0.2;
        });
    }

    drawPlayer() {
        if (!this.player) return;

        this.ctx.save();
        this.ctx.translate(this.player.x, this.player.y);
        this.ctx.rotate(this.player.rotation);

        // 繪製玩家頭像
        if (this.imagesLoaded && this.images.player) {
            this.ctx.drawImage(
                this.images.player,
                -this.player.width / 2,
                -this.player.height / 2,
                this.player.width,
                this.player.height
            );
        } else {
            // 備用：繪製彩色圓形
            this.ctx.fillStyle = '#FF6B8B';
            this.ctx.beginPath();
            this.ctx.arc(0, 0, this.player.width / 2, 0, Math.PI * 2);
            this.ctx.fill();

            // 眼睛
            this.ctx.fillStyle = 'white';
            this.ctx.beginPath();
            this.ctx.arc(-15, -10, 8, 0, Math.PI * 2);
            this.ctx.arc(15, -10, 8, 0, Math.PI * 2);
            this.ctx.fill();

            // 瞳孔
            this.ctx.fillStyle = '#333';
            this.ctx.beginPath();
            this.ctx.arc(-15, -10, 4, 0, Math.PI * 2);
            this.ctx.arc(15, -10, 4, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // 白色描邊
        this.ctx.strokeStyle = 'white';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();

        this.ctx.restore();
    }

    drawObstacles() {
        this.obstacles.forEach(obstacle => {
            this.ctx.fillStyle = obstacle.color;
            this.ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);

            // 繪製障礙物裝飾
            this.drawObstacleDecoration(obstacle);
        });
    }

    drawObstacleDecoration(obstacle) {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';

        switch (obstacle.type) {
            case 0: // 奶茶杯
                this.ctx.fillRect(obstacle.x + 10, obstacle.y + 10, obstacle.width - 20, 20);
                this.ctx.fillStyle = '#FF69B4';
                this.ctx.fillRect(obstacle.x + 15, obstacle.y + 35, obstacle.width - 30, 10);
                break;
            case 1: // 雞腿
                this.ctx.beginPath();
                this.ctx.ellipse(
                    obstacle.x + obstacle.width / 2,
                    obstacle.y + obstacle.height / 2,
                    obstacle.width / 3,
                    obstacle.height / 3,
                    0, 0, Math.PI * 2
                );
                this.ctx.fill();
                break;
            case 2: // 課本堆
                for (let i = 0; i < 3; i++) {
                    this.ctx.strokeStyle = '#654321';
                    this.ctx.lineWidth = 2;
                    this.ctx.strokeRect(
                        obstacle.x + 5 + i * 3,
                        obstacle.y + 5 + i * 3,
                        obstacle.width - 10 - i * 6,
                        obstacle.height - 10 - i * 6
                    );
                }
                break;
            case 3: // 路障
                this.ctx.fillStyle = '#FF0000';
                this.ctx.beginPath();
                this.ctx.moveTo(obstacle.x, obstacle.y + obstacle.height);
                this.ctx.lineTo(obstacle.x + obstacle.width / 2, obstacle.y);
                this.ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height);
                this.ctx.closePath();
                this.ctx.fill();
                break;
        }
    }

    drawParticles() {
        this.particles.forEach(particle => {
            this.ctx.globalAlpha = particle.life / 100;
            this.ctx.fillStyle = particle.color;
            this.ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
            this.ctx.globalAlpha = 1;
        });
    }

    drawGameUI() {
        // 在遊戲中才顯示分數
        if (this.state === 'playing') {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.font = 'bold 48px "Comic Neue", cursive';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(this.score.toString(), this.canvas.width / 2, 80);

            // 分數陰影
            this.ctx.fillStyle = '#FFD166';
            this.ctx.fillText(this.score.toString(), this.canvas.width / 2 + 3, 83);
        }
    }

    createScoreParticles(obstacle) {
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: obstacle.x + obstacle.width / 2,
                y: obstacle.y + obstacle.height / 2,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8 - 4,
                gravity: 0.1,
                size: 10 + Math.random() * 10,
                color: '#FFD700',
                life: 50 + Math.random() * 50
            });
        }
    }

    jump() {
        if (!this.player.isAlive) return;

        this.player.velocityY = this.jumpForce;
        window.audioManager.play('jump');
        window.audioManager.vibrate(20);

        // 建立跳躍粒子
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: this.player.x,
                y: this.player.y + this.player.height / 2,
                vx: (Math.random() - 0.5) * 4,
                vy: Math.random() * 2 + 2,
                gravity: 0.2,
                size: 5 + Math.random() * 5,
                color: '#4a90e2',
                life: 30 + Math.random() * 20
            });
        }
    }

    gameOver() {
        if (!this.player.isAlive) return;

        this.player.isAlive = false;
        this.state = 'gameover';
        window.audioManager.play('hit');
        window.audioManager.vibrate([100, 50, 100]);

        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('fatSamHighScore', this.highScore);
        }

        // 建立死亡粒子效果
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: this.player.x,
                y: this.player.y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10 - 5,
                gravity: 0.2,
                size: 8 + Math.random() * 12,
                color: '#FF6B8B',
                life: 80 + Math.random() * 70
            });
        }
    }

    startGame() {
        this.state = 'playing';
        this.score = 0;
        this.gameSpeed = this.baseSpeed;
        this.obstacles = [];
        this.particles = [];
        this.obstacleTimer = 0;

        this.initPlayer();
        this.initBackgrounds();
    }

    pauseGame() {
        if (this.state === 'playing') {
            this.state = 'paused';
        }
    }

    resumeGame() {
        if (this.state === 'paused') {
            this.state = 'playing';
            this.lastTime = performance.now();
        }
    }

    resetGame() {
        this.startGame();
    }

    // 公開方法供 UI 調用
    getScore() { return this.score; }
    getHighScore() { return this.highScore; }
    getState() { return this.state; }
    setState(state) { this.state = state; }
}

// 建立全域遊戲實例
window.game = new Game();