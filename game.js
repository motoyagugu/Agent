(function () {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const highScoreEl = document.getElementById("high-score");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayMessage = document.getElementById("overlay-message");
  const startBtn = document.getElementById("start-btn");

  const GRID = 20;
  const COLS = canvas.width / GRID;
  const ROWS = canvas.height / GRID;
  const BASE_INTERVAL = 150;
  const MIN_INTERVAL = 60;

  let snake, direction, nextDirection, food, score, highScore, gameLoop, alive;

  highScore = parseInt(localStorage.getItem("snakeHighScore") || "0", 10);
  highScoreEl.textContent = highScore;

  function init() {
    const startX = Math.floor(COLS / 2);
    const startY = Math.floor(ROWS / 2);
    snake = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY },
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    alive = true;
    scoreEl.textContent = score;
    placeFood();
  }

  function placeFood() {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS),
      };
    } while (snake.some(function (s) { return s.x === pos.x && s.y === pos.y; }));
    food = pos;
  }

  function interval() {
    return Math.max(MIN_INTERVAL, BASE_INTERVAL - score * 3);
  }

  function update() {
    direction = nextDirection;

    var head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y,
    };

    // Wall collision
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
      return gameOver();
    }

    // Self collision
    if (snake.some(function (s) { return s.x === head.x && s.y === head.y; })) {
      return gameOver();
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score++;
      scoreEl.textContent = score;
      placeFood();
      // Restart loop with faster speed
      clearInterval(gameLoop);
      gameLoop = setInterval(function () { update(); draw(); }, interval());
    } else {
      snake.pop();
    }
  }

  function draw() {
    // Background
    ctx.fillStyle = "#0f3460";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid lines (subtle)
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 0.5;
    for (var i = 0; i < COLS; i++) {
      ctx.beginPath();
      ctx.moveTo(i * GRID, 0);
      ctx.lineTo(i * GRID, canvas.height);
      ctx.stroke();
    }
    for (var j = 0; j < ROWS; j++) {
      ctx.beginPath();
      ctx.moveTo(0, j * GRID);
      ctx.lineTo(canvas.width, j * GRID);
      ctx.stroke();
    }

    // Snake
    snake.forEach(function (seg, idx) {
      var brightness = 1 - idx * 0.03;
      if (brightness < 0.4) brightness = 0.4;
      ctx.fillStyle =
        idx === 0
          ? "#00e676"
          : "rgba(0, 230, 118, " + brightness + ")";
      ctx.shadowColor = idx === 0 ? "#00e676" : "transparent";
      ctx.shadowBlur = idx === 0 ? 8 : 0;
      roundRect(
        ctx,
        seg.x * GRID + 1,
        seg.y * GRID + 1,
        GRID - 2,
        GRID - 2,
        4
      );
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Food
    ctx.fillStyle = "#ff1744";
    ctx.shadowColor = "#ff1744";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(
      food.x * GRID + GRID / 2,
      food.y * GRID + GRID / 2,
      GRID / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function gameOver() {
    alive = false;
    clearInterval(gameLoop);
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("snakeHighScore", String(highScore));
      highScoreEl.textContent = highScore;
    }
    overlayTitle.textContent = "Game Over";
    overlayMessage.innerHTML =
      "Score: <strong>" + score + "</strong><br>Press the button or Enter to play again.";
    startBtn.textContent = "Play Again";
    overlay.classList.add("visible");
  }

  function startGame() {
    overlay.classList.remove("visible");
    init();
    draw();
    gameLoop = setInterval(function () { update(); draw(); }, interval());
  }

  // Controls
  document.addEventListener("keydown", function (e) {
    var key = e.key;

    // Start / restart on Enter
    if ((key === "Enter" || key === " ") && !alive) {
      e.preventDefault();
      startGame();
      return;
    }

    if (!alive) return;

    switch (key) {
      case "ArrowUp":
      case "w":
      case "W":
        if (direction.y === 0) nextDirection = { x: 0, y: -1 };
        e.preventDefault();
        break;
      case "ArrowDown":
      case "s":
      case "S":
        if (direction.y === 0) nextDirection = { x: 0, y: 1 };
        e.preventDefault();
        break;
      case "ArrowLeft":
      case "a":
      case "A":
        if (direction.x === 0) nextDirection = { x: -1, y: 0 };
        e.preventDefault();
        break;
      case "ArrowRight":
      case "d":
      case "D":
        if (direction.x === 0) nextDirection = { x: 1, y: 0 };
        e.preventDefault();
        break;
    }
  });

  startBtn.addEventListener("click", startGame);

  // Initial draw
  init();
  draw();
})();
