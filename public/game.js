const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const finalScoreEl = document.getElementById('final-score');
const leaderboardEl = document.getElementById('leaderboard-list');
const gameOverEl = document.getElementById('game-over');



// Game objects
let player = { x: 400, y: 500, width: 40, height: 40, speed: 5 };
let asteroids = [];
let powerUps = [];
let score = 0;
let gameRunning = true;

// Controls
const keys = {};
window.addEventListener('keydown', (e) => keys[e.key] = true);
window.addEventListener('keyup', (e) => keys[e.key] = false);

// Spawning
function spawnAsteroid() {
  const size = Math.random() * 40 + 20;
  asteroids.push({
    x: Math.random() * (canvas.width - size),
    y: -size,
    width: size,
    height: size,
    speed: Math.random() * 3 + 1
  });
}

function spawnPowerUp() {
  powerUps.push({
    x: Math.random() * (canvas.width - 20),
    y: -20,
    width: 20,
    height: 20,
    speed: 2
  });
}

// Collision detection
function collides(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && 
         a.y < b.y + b.height && a.y + a.height > b.y;
}

// Game loop
function update() {
  if (!gameRunning) return;

  // Player movement
  if (keys['ArrowLeft'] || keys['a']) player.x -= player.speed;
  if (keys['ArrowRight'] || keys['d']) player.x += player.speed;
  if (keys['ArrowUp'] || keys['w']) player.y -= player.speed;
  if (keys['ArrowDown'] || keys['s']) player.y += player.speed;
  player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));

  // Spawn objects
  if (Math.random() < 0.02) spawnAsteroid();
  if (Math.random() < 0.005) spawnPowerUp();

  // Update asteroids
  asteroids = asteroids.filter(a => a.y < canvas.height);
  asteroids.forEach(a => {
    a.y += a.speed;
    if (collides(player, a)) {
      gameOver();
      document.getElementById('hitSound')?.play();
    }
  });

  // Update power-ups
  powerUps = powerUps.filter(p => p.y < canvas.height);
  powerUps.forEach((p, i) => {
    p.y += p.speed;
    if (collides(player, p)) {
      score += 50;
      player.speed = 8; // Temporary boost
      setTimeout(() => player.speed = 5, 5000); // Reset after 5s
      powerUps.splice(i, 1);
      document.getElementById('powerUpSound')?.play();
    }
  });

  // Draw
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Player (spaceship)
  ctx.fillStyle = 'cyan';
  ctx.fillRect(player.x, player.y, player.width, player.height);
  
  // Asteroids
  ctx.fillStyle = 'gray';
  asteroids.forEach(a => ctx.fillRect(a.x, a.y, a.width, a.height));
  
  // Power-ups
  ctx.fillStyle = 'yellow';
  powerUps.forEach(p => ctx.fillRect(p.x, p.y, p.width, p.height));

  score += 1; // Increment score over time
  scoreEl.innerText = score;
  requestAnimationFrame(update);
}

function gameOver() {
  gameRunning = false;
  finalScoreEl.innerText = score;
  gameOverEl.style.display = 'block';
}

function restartGame() {
  player = { x: 400, y: 500, width: 40, height: 40, speed: 5 };
  asteroids = [];
  powerUps = [];
  score = 0;
  gameRunning = true;
  gameOverEl.style.display = 'none';
  update();
}

function submitScore() {
  const name = document.getElementById('player-name').value.trim();
  if (name) {
    fetch('/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, score })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) updateLeaderboard(data.leaderboard);
      restartGame();
    });
  }
}

function updateLeaderboard(data) {
  leaderboardEl.innerHTML = data.map((entry, i) => 
    `${i + 1}. ${entry.name}: ${entry.score}`).join('<br>');
}

// Initial setup
fetch('/leaderboard')
  .then(res => res.json())
  .then(updateLeaderboard);
update();