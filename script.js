const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("overlay");
const playAgainBtn = document.getElementById("play-again");
const finalScore = document.getElementById("final-score");

const eatSound = document.getElementById("eat-sound");
const gameoverSound = document.getElementById("gameover-sound");

const box = 20;
let snake, food, obstacles, score, d, game, speed, highScore;

highScore = localStorage.getItem("highScore") || 0;

function initGame() {
  snake = [{ x: 9 * box, y: 10 * box }];
  food = randomFood();
  obstacles = [];
  score = 0;
  d = undefined;
  speed = 150;

  updateScore();
  overlay.classList.remove("show");
  canvas.style.opacity = "1";

  if (game) clearInterval(game);
  game = setInterval(draw, speed);
}

document.addEventListener("keydown", direction);
playAgainBtn.addEventListener("click", initGame);

function direction(event) {
  if (event.keyCode == 37 && d !== "RIGHT") d = "LEFT";
  else if (event.keyCode == 38 && d !== "DOWN") d = "UP";
  else if (event.keyCode == 39 && d !== "LEFT") d = "RIGHT";
  else if (event.keyCode == 40 && d !== "UP") d = "DOWN";
}

function draw() {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw snake
  for (let i = 0; i < snake.length; i++) {
    ctx.fillStyle = i === 0 ? "#0f0" : "#0a0";
    ctx.fillRect(snake[i].x, snake[i].y, box, box);
  }

  // Draw food
  if (food.type === "normal") ctx.fillStyle = "red";
  if (food.type === "golden") ctx.fillStyle = "gold";
  if (food.type === "poison") ctx.fillStyle = "purple";
  ctx.fillRect(food.x, food.y, box, box);

  // Draw obstacles
  ctx.fillStyle = "gray";
  for (let obs of obstacles) {
    ctx.fillRect(obs.x, obs.y, box, box);
  }

  // Snake position
  let snakeX = snake[0].x;
  let snakeY = snake[0].y;

  if (d === "LEFT") snakeX -= box;
  if (d === "UP") snakeY -= box;
  if (d === "RIGHT") snakeX += box;
  if (d === "DOWN") snakeY += box;

  // Eat food
  if (snakeX === food.x && snakeY === food.y) {
    eatSound.play();
    if (food.type === "normal") score += 1;
    if (food.type === "golden") score += 5;
    if (food.type === "poison") {
      score = Math.max(0, score - 2);
      snake.pop(); // shorten snake
    }

    // Update high score
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore);
    }
    updateScore();

    // New food
    food = randomFood();

    // Add obstacles every 7 points
    if (score % 7 === 0) {
      obstacles.push({
        x: Math.floor(Math.random() * 19) * box,
        y: Math.floor(Math.random() * 19) * box,
      });
    }

    // Speed up
    if (score % 5 === 0 && speed > 50) {
      clearInterval(game);
      speed -= 10;
      game = setInterval(draw, speed);
    }
  } else {
    snake.pop();
  }

  // New head
  const newHead = { x: snakeX, y: snakeY };

  // Game Over
  if (
    snakeX < 0 ||
    snakeY < 0 ||
    snakeX >= canvas.width ||
    snakeY >= canvas.height ||
    collision(newHead, snake) ||
    collision(newHead, obstacles)
  ) {
    clearInterval(game);
    gameoverSound.play();
    gameOver();
    return;
  }

  snake.unshift(newHead);
}

function collision(head, array) {
  for (let i = 0; i < array.length; i++) {
    if (head.x === array[i].x && head.y === array[i].y) return true;
  }
  return false;
}

function gameOver() {
  canvas.style.opacity = "0.3";
  finalScore.innerText = `Your Score: ${score}\nHigh Score: ${highScore}`;
  overlay.classList.add("show");
}

function updateScore() {
  document.getElementById("score").innerText =
    "Score: " + score + " | High Score: " + highScore;
}

function randomFood() {
  const rand = Math.random();
  if (rand < 0.7) return { x: randX(), y: randY(), type: "normal" };
  else if (rand < 0.9) return { x: randX(), y: randY(), type: "golden" };
  else return { x: randX(), y: randY(), type: "poison" };
}

function randX() {
  return Math.floor(Math.random() * 19) * box;
}
function randY() {
  return Math.floor(Math.random() * 19) * box;
}

// Start game
initGame();
