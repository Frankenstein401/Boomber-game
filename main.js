let activeBooms = [];
let dogsLive = [
  { x: 7, y: 1 },
  { x: 9, y: 6 },
];

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const img = new Image();
let health = 3;

const COLS = 11;
const ROWS = 9;
const SIZE = 40;

canvas.height = ROWS * SIZE;
canvas.width = COLS * SIZE;

/**
 * Keterangan:
 * 0: rumput
 * 1: tembok batu,
 * 2: tembok bata,
 * */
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

let player = {
  x: 1,
  y: 4,
};

const boom = {
  x: 5,
  y: 2,
};

const keyMap = {
  ArrowUp: { dx: 0, dy: -1 },
  ArrowDown: { dx: 0, dy: 1 },
  ArrowRight: { dx: 1, dy: 0 },
  ArrowLeft: { dx: -1, dy: 0 },
  w: { dx: 0, dy: -1 },
  s: { dx: 0, dy: 1 },
  d: { dx: 1, dy: 0 },
  a: { dx: -1, dy: 0 },
  W: { dx: 0, dy: -1 },
  S: { dx: 0, dy: 1 },
  D: { dx: 1, dy: 0 },
  A: { dx: -1, dy: 0 },
};

const assets = {
  rumput: new Image(),
  batu: new Image(),
  bata: new Image(),
  player: new Image(),
  boom: new Image(),
  dog: new Image(),
};

assets.rumput.src = "img/rumput.png";
assets.batu.src = "img/tembok-batu.png";
assets.bata.src = "img/tembok.png";
assets.player.src = "img/player.png";
assets.boom.src = "img/boom.png";
assets.dog.src = "img/asu.png";

function drawMap() {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const cell = BASE_MAP[row][col];
      let imgToDraw;

      if (cell === 0) imgToDraw = assets.rumput;
      else if (cell === 1) imgToDraw = assets.batu;
      else if (cell === 2) imgToDraw = assets.bata;

      if (imgToDraw) {
        ctx.drawImage(imgToDraw, col * SIZE, row * SIZE, SIZE, SIZE);
      }
    }
  }
}

function drawCharacter() {
  ctx.drawImage(
    assets.player,
    player.x * SIZE - 3,
    player.y * SIZE - 4,
    SIZE + 10,
    SIZE + 10,
  );
}

function drawBoom() {
  activeBooms.forEach((item) => {
    ctx.drawImage(assets.boom, item.x * SIZE, item.y * SIZE, SIZE, SIZE);
  });
}

function drawAsu() {
  dogsLive.forEach((item) => {
    ctx.drawImage(assets.dog, item.x * SIZE, item.y * SIZE, SIZE, SIZE);
  });
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawMap();
  drawCharacter();
  drawBoom();
  drawAsu();
}

assets.player.onload = () => render();
assets.boom.onload = () => render();
assets.dog.onload = () => render();

window.addEventListener("keydown", (e) => {
  const move = keyMap[e.key];

  if (move) {
    const newX = player.x + move.dx;
    const newY = player.y + move.dy;

    if (BASE_MAP[newY][newX] === 0) {
      player.x = newX;
      player.y = newY;
    }

    render();
  }

  if (e.key == "Enter") {
    const newBoom = { x: player.x, y: player.y };

    activeBooms.push(newBoom);
    render();

    // ... kode atasmu sudah oke ...

    if (e.key == "Enter") {
      const newBoom = { x: player.x, y: player.y };
      activeBooms.push(newBoom);
      render();

      setTimeout(() => {

        activeBooms.shift();
        render(); 

        const playerKenaBom =
          (player.x === newBoom.x && player.y === newBoom.y) || // Berdiri di atas bom
          (player.x === newBoom.x && player.y === newBoom.y - 1) || // Kena atas
          (player.x === newBoom.x && player.y === newBoom.y + 1) || // Kena bawah
          (player.x === newBoom.x - 1 && player.y === newBoom.y) || // Kena kiri
          (player.x === newBoom.x + 1 && player.y === newBoom.y); // Kena kanan

        if (playerKenaBom) {
          health -= 1;
          console.log("Health sekarang:", health);

          // Reset posisi player ke awal
          player.x = 1;
          player.y = 4;

          if (health === 0) {
            const gameOver = document.querySelector(".game-over");
            gameOver.classList.remove("hidden");

            const btnOver = document.querySelector(".btn-over");
            btnOver.onclick = () => window.location.reload();

            return;
          }
        }

        // --- Logika Hancurin Bata ---
        if (BASE_MAP[newBoom.y - 1][newBoom.x] === 2)
          BASE_MAP[newBoom.y - 1][newBoom.x] = 0;
        if (BASE_MAP[newBoom.y + 1][newBoom.x] === 2)
          BASE_MAP[newBoom.y + 1][newBoom.x] = 0;
        if (BASE_MAP[newBoom.y][newBoom.x - 1] === 2)
          BASE_MAP[newBoom.y][newBoom.x - 1] = 0;
        if (BASE_MAP[newBoom.y][newBoom.x + 1] === 2)
          BASE_MAP[newBoom.y][newBoom.x + 1] = 0;

        // --- Logika Hapus Anjing ---
        dogsLive = dogsLive.filter((asu) => {
          const dogBoom =
            (asu.x === newBoom.x && asu.y === newBoom.y) ||
            (asu.x === newBoom.x && asu.y === newBoom.y - 1) ||
            (asu.x === newBoom.x && asu.y === newBoom.y + 1) ||
            (asu.x === newBoom.x - 1 && asu.y === newBoom.y) ||
            (asu.x === newBoom.x + 1 && asu.y === newBoom.y);
          return !dogBoom;
        });

        render();
      }, 2000);
    }
  }
});
