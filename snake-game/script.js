const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const gameOverScreen = document.getElementById('game-over-screen');
const startScreen = document.getElementById('start-screen');
const restartBtn = document.getElementById('restart-btn');
const startBtn = document.getElementById('start-btn');

// Mobile controls
const upBtn = document.getElementById('up-btn');
const downBtn = document.getElementById('down-btn');
const leftBtn = document.getElementById('left-btn');
const rightBtn = document.getElementById('right-btn');

const gridSize = 20;
let tileCount = canvas.width / gridSize;

// Game state
let snake = [];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('neonSnakeHighScore') || 0;
let gameLoop;
let isGameOver = false;
let gameStarted = false;

highScoreElement.textContent = highScore;

// Resize canvas for mobile if needed
function resizeCanvas() {
    if (window.innerWidth < 600) {
        canvas.width = 300;
        canvas.height = 300;
        tileCount = canvas.width / gridSize;
    } else {
        canvas.width = 400;
        canvas.height = 400;
        tileCount = canvas.width / gridSize;
    }
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function initGame() {
    snake = [
        { x: Math.floor(tileCount / 2), y: Math.floor(tileCount / 2) }
    ];
    dx = 1;
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    isGameOver = false;
    spawnFood();
    gameOverScreen.classList.add('hidden');
    startScreen.classList.add('hidden');
    gameStarted = true;
    
    if(gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(update, 100);
}

function update() {
    if (isGameOver) return;
    
    // Prevent snake from reversing direction in a single frame tick
    let nextX = snake[0].x + dx;
    let nextY = snake[0].y + dy;
    
    // Quick reverse check (prevent death by reversing)
    if (snake.length > 1 && nextX === snake[1].x && nextY === snake[1].y) {
        // Continue moving in the old direction instead
        nextX = snake[0].x + (snake[0].x - snake[1].x);
        nextY = snake[0].y + (snake[0].y - snake[1].y);
        // Update dx dy to match
        dx = nextX - snake[0].x;
        dy = nextY - snake[0].y;
    }
    
    moveSnake(nextX, nextY);
    checkCollision();
    clearCanvas();
    drawFood();
    drawSnake();
}

function clearCanvas() {
    ctx.fillStyle = '#050508';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((segment, index) => {
        // Head is slightly brighter
        if (index === 0) {
            ctx.fillStyle = '#00ffcc';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00ffcc';
        } else {
            ctx.fillStyle = 'rgba(0, 255, 204, 0.8)';
            ctx.shadowBlur = 5;
            ctx.shadowColor = '#00ffcc';
        }
        
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
        
        // Reset shadow for performance
        ctx.shadowBlur = 0;
    });
}

function drawFood() {
    ctx.fillStyle = '#ff0055';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff0055';
    
    // Draw food with a slight padding
    ctx.fillRect(food.x * gridSize + 2, food.y * gridSize + 2, gridSize - 4, gridSize - 4);
    
    ctx.shadowBlur = 0;
}

function moveSnake(nx, ny) {
    const head = { x: nx, y: ny };
    snake.unshift(head);
    
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        spawnFood();
    } else {
        snake.pop();
    }
}

function spawnFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // Check if food spawns on snake
    if (snake.some(segment => segment.x === food.x && segment.y === food.y)) {
        spawnFood();
    }
}

function checkCollision() {
    const head = snake[0];
    
    // Wall collision
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
    }
    
    // Self collision
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
        }
    }
}

function gameOver() {
    isGameOver = true;
    clearInterval(gameLoop);
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('neonSnakeHighScore', highScore);
        highScoreElement.textContent = highScore;
    }
    
    gameOverScreen.classList.remove('hidden');
}

function handleInput(e) {
    // Prevent default scrolling for arrow keys
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].indexOf(e.code) > -1) {
        e.preventDefault();
    }
    
    if (!gameStarted) return;
    
    if ((e.key === 'ArrowUp' || e.key === 'w') && dy !== 1) {
        dx = 0; dy = -1;
    }
    if ((e.key === 'ArrowDown' || e.key === 's') && dy !== -1) {
        dx = 0; dy = 1;
    }
    if ((e.key === 'ArrowLeft' || e.key === 'a') && dx !== 1) {
        dx = -1; dy = 0;
    }
    if ((e.key === 'ArrowRight' || e.key === 'd') && dx !== -1) {
        dx = 1; dy = 0;
    }
}

// Event Listeners
window.addEventListener('keydown', handleInput);
startBtn.addEventListener('click', initGame);
restartBtn.addEventListener('click', initGame);

// Mobile control listeners
upBtn.addEventListener('click', () => { if(dy !== 1 && gameStarted) { dx = 0; dy = -1; }});
downBtn.addEventListener('click', () => { if(dy !== -1 && gameStarted) { dx = 0; dy = 1; }});
leftBtn.addEventListener('click', () => { if(dx !== 1 && gameStarted) { dx = -1; dy = 0; }});
rightBtn.addEventListener('click', () => { if(dx !== -1 && gameStarted) { dx = 1; dy = 0; }});
