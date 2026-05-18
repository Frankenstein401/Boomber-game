const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const COLS = 11;
const ROWS = 9;
const SIZE = 40;

canvas.height = ROWS * SIZE;
canvas.width = COLS * SIZE;

const assets = {
  rumput: new Image(),
  tembokBatu: new Image(),
  tembokBata: new Image(),
  player: new Image(),
  dog: new Image(),
  boom: new Image(),
};

const player = {
  x: 1,
  y: 4,
};

let activeBooms = [];
let dogLive = [
  { x: 7, y: 1 },
  { x: 9, y: 6 },
];
let health = 3;
let score = 0;

const keyMap = {
  ArrowUp: { dx: 0, dy: -1 },
  ArrowDown: { dx: 0, dy: 1 },
  ArrowRight: { dx: 1, dy: 0 },
  ArrowLeft: { dx: -1, dy: 0 },
  W: { dx: 0, dy: -1 },
  S: { dx: 0, dy: 1 },
  D: { dx: 1, dy: 0 },
  A: { dx: -1, dy: 0 },
  w: { dx: 0, dy: -1 },
  s: { dx: 0, dy: 1 },
  d: { dx: 1, dy: 0 },
  a: { dx: -1, dy: 0 },
};

assets.rumput.src = "image/rumput.png";
assets.tembokBata.src = "image/batu-bata.png";
assets.tembokBatu.src = "image/tembok-batu.png";
assets.player.src = "image/character.png";
assets.dog.src = "image/dog.png";
assets.boom.src = "image/boom.png";

/**
 * Keterangan
 * 0: Rumput
 * 1: Tembok batu
 * 2: Tembok bata
 */
let BASE_MAP = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 2, 0, 2, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  [1, 2, 2, 0, 2, 2, 2, 2, 2, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 2, 2, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  [1, 2, 0, 2, 0, 2, 0, 2, 0, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

function drawMap() {
  for (let rows = 0; rows < ROWS; rows++) {
    for (let cols = 0; cols < COLS; cols++) {
      const cell = BASE_MAP[rows][cols];
      let mapRender;

      if (cell === 0) mapRender = assets.rumput;
      else if (cell === 1) mapRender = assets.tembokBatu;
      else if (cell === 2) mapRender = assets.tembokBata;

      if (mapRender) {
        ctx.drawImage(mapRender, cols * SIZE, rows * SIZE, SIZE, SIZE);
      }
    }
  }
}

function drawPlayer() {
  ctx.drawImage(assets.player, player.x * SIZE, player.y * SIZE, SIZE, SIZE);
}

function drawDog() {
  dogLive.forEach((item) => {
    ctx.drawImage(assets.dog, item.x * SIZE, item.y * SIZE, SIZE, SIZE);
  });
}

function drawBoom() {
  activeBooms.forEach((item) => {
    ctx.drawImage(assets.boom, item.x * SIZE, item.y * SIZE, SIZE, SIZE);
  });
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawMap();
  drawPlayer();
  drawDog();
  drawBoom();

  requestAnimationFrame(render);
}

assets.player.onload = () => render();
assets.dog.onload = () => render();
assets.boom.onload = () => render();

window.addEventListener("keydown", (e) => {
  const move = keyMap[e.key];

  if (move) {
    const newPositionX = player.x + move.dx;
    const newPositionY = player.y + move.dy;

    if (BASE_MAP[newPositionY][newPositionX] === 0) {
      player.x = newPositionX;
      player.y = newPositionY;
    }

    render();
  }

  if (e.key == "Enter") {
    const newBoom = { x: player.x, y: player.y };

    activeBooms.push(newBoom);
    render();

    setTimeout(() => {
      activeBooms.shift();
      render();

      if (BASE_MAP[newBoom.y - 1][newBoom.x] === 2)
        BASE_MAP[newBoom.y - 1][newBoom.x] = 0;
      if (BASE_MAP[newBoom.y + 1][newBoom.x] === 2)
        BASE_MAP[newBoom.y + 1][newBoom.x] = 0;
      if (BASE_MAP[newBoom.y][newBoom.x - 1] === 2)
        BASE_MAP[newBoom.y][newBoom.x - 1] = 0;
      if (BASE_MAP[newBoom.y][newBoom.x + 1] === 2)
        BASE_MAP[newBoom.y][newBoom.x + 1] = 0;
      render();

      dogLive = dogLive.filter((dog) => {
        const BoomDog =
          (dog.x === newBoom.x && dog.y === newBoom.y) ||
          (dog.x === newBoom.x && dog.y === newBoom.y - 1) ||
          (dog.x === newBoom.x && dog.y === newBoom.y + 1) ||
          (dog.x === newBoom.x - 1 && dog.y === newBoom.y) ||
          (dog.x === newBoom.x + 1 && dog.y === newBoom.y);

        if (BoomDog) {
          score++;
          const scoreText = document.getElementById("score");
          scoreText.innerHTML = score;
        }

        return !BoomDog;
      });

      if (dogLive.length <= 0) {
        const winning = document.querySelector(".game-over");
        winning.classList.remove("hidden");

        const announcment = document.getElementById("announcment");
        announcment.innerHTML = "You Win";

        const playAgain = document.getElementById("play-button");
        playAgain.addEventListener("click", () => {
          window.location.reload();
        });
      }

      const playerBoom =
        (player.x === newBoom.x && player.y === newBoom.y) ||
        (player.x === newBoom.x && player.y === newBoom.y - 1) ||
        (player.x === newBoom.x && player.y === newBoom.y + 1) ||
        (player.x === newBoom.x - 1 && player.y === newBoom.y) ||
        (player.x === newBoom.x + 1 && player.y === newBoom.y);

      if (playerBoom) {
        health -= 1;

        // Balik keposisi awal
        player.x = 1;
        player.y = 4;

        const heartLive = document.getElementById("health");
        if (health >= 0) {
          heartLive.innerHTML = "❤︎".repeat(health);
        }

        if (health === 0) {
          const gameOver = document.querySelector(".game-over");
          gameOver.classList.remove("hidden");

          const playAgain = document.getElementById("play-button");
          playAgain.addEventListener("click", () => {
            window.location.reload();
          });
        }
      }

      render();
    }, 2000);
  }
});
