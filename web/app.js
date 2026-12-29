
// NIGHT BITE
// AI-assisted browser interface
// Game rules are implemented in C.

let Module;
let game = 0;
let mode = 2;
let width = 20;
let height = 15;
let timer = null;
let paused = false;
let nextKey = 0;
let previousScore = 0;
let headAngle = -Math.PI / 2;
let previousHead = null;

const $ = id => document.getElementById(id);

const canvas = $("board");
const ctx = canvas.getContext("2d");

const CELL = 24;

const modes = [
    "",
    "CLASSIC",
    "MARKET TOUR",
    "RUSH HOUR",
    "STROLL"
];

const foods = [
    "Bubble Tea",
    "Fried Chicken",
    "Sweet Potato Balls",
    "Stinky Tofu",
    "Oyster Omelet",
    "Grilled Sausage"
];

const boosters = [
    "",
    "SPEED BOOST!",
    "REDUCE BOOST!",
    "EXTRA LIFE!"
];

// 載入 C 語言 WebAssembly

createNightBiteModule().then(module => {
    Module = module;
    $("status").textContent = "READY TO PLAY!";
    $("startBtn").disabled = false;
}).catch(error => {
    $("status").textContent = "Failed to load game.";
    console.error(error);
});

// 切換畫面

function showScreen(id) {
    $("menu").hidden = true;
    $("gameScreen").hidden = true;
    $("helpScreen").hidden = true;

    $(id).hidden = false;
}

// 選擇遊戲模式

document.querySelectorAll(".mode").forEach(button => {
    button.addEventListener("click", () => {
        mode = Number(button.dataset.mode);

        document.querySelectorAll(".mode").forEach(b => {
            b.classList.remove("selected");
        });

        button.classList.add("selected");
    });
});

// 開始遊戲

function startGame() {
    if (!Module) return;

    initAudio();

    width = Number($("width").value);
    height = Number($("height").value);

    if (!Number.isInteger(width) ||
        !Number.isInteger(height) ||
        width < 5 || width > 40 ||
        height < 5 || height > 30) {

        $("status").textContent =
            "Width: 5-40 / Height: 5-30";

        return;
    }

    stopGame();

    // 呼叫 C 語言 startGame()
    game = Module._startGame(width, height, mode);

    if (!game) {
        $("status").textContent =
            "Unable to create game.";
        showScreen("menu");
        return;
    }

    paused = false;
    nextKey = 0;
    previousScore = 0;
    headAngle = -Math.PI / 2;
    previousHead = null;

    canvas.width = width * CELL;
    canvas.height = height * CELL;

    ctx.imageSmoothingEnabled = false;

    $("modeName").textContent = modes[mode];
    $("pauseBtn").textContent = "PAUSE";
    $("overlay").hidden = true;

    $("booster").textContent =
        "Eat 3 foods to get a booster!";

    showScreen("gameScreen");

    updateStats();
    drawBoard();

    // 給玩家一點準備時間
    scheduleTick(800);
}

// 自動移動

let audioContext = null;

// 啟用音效
function initAudio() {
    if (!audioContext) {
        audioContext = new AudioContext();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}

// 產生電子音
function playTone(frequency, duration, delay = 0) {
    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = audioContext.currentTime + delay;

    oscillator.type = "square";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.05, start);
    gain.gain.exponentialRampToValueAtTime(
        0.001, start + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(start);
    oscillator.stop(start + duration);
}

// 遊戲事件音效
function playSound(type) {
    // 吃到食物
    if (type === "eat") {
        playTone(523, 0.08);
        playTone(784, 0.12, 0.08);
    }

    // 獲得獎勵
    else if (type === "booster") {
        playTone(523, 0.1);
        playTone(659, 0.1, 0.1);
        playTone(784, 0.1, 0.2);
        playTone(1047, 0.2, 0.3);
    }

    // 碰撞
    else if (type === "collision") {
        playTone(220, 0.15);
        playTone(110, 0.25, 0.15);
    }

    // 遊戲勝利
    else if (type === "win") {
        playTone(523, 0.15);
        playTone(659, 0.15, 0.15);
        playTone(784, 0.15, 0.3);
        playTone(1047, 0.4, 0.45);
    }
}


function scheduleTick(delay) {
    clearTimeout(timer);

    if (!game || paused) return;

    timer = setTimeout(tick, delay);
}


function tick() {
    if (!game || paused) return;

    // 記錄移動前的分數與生命
    const oldScore = Module._getScore(game);
    const oldLives = Module._getLives(game);

    // 呼叫 C 語言控制蛇移動
    Module._stepGame(game, nextKey);
    nextKey = 0;

    // 取得移動後的分數與生命
    const newScore = Module._getScore(game);
    const newLives = Module._getLives(game);

    // 遊戲勝利音效
    if (Module._getWin(game)) {
        playSound("win");
    }

    // 碰撞音效
    else if (newLives < oldLives) {
        playSound("collision");
    }

    // 吃到食物的音效
    else if (newScore > oldScore) {
        if (newScore % 3 === 0) {
            playSound("booster");
        } else {
            playSound("eat");
        }
    }

    updateStats();
    drawBoard();

    if (Module._getGameOver(game)) {
        finishGame();
        return;
    }

    const speed = Module._getSpeed(game);
    scheduleTick(speed);
}


// 更新遊戲資訊

function updateStats() {
    const score = Module._getScore(game);
    const length = Module._getLength(game);
    const lives = Module._getLives(game);
    const speed = Module._getSpeed(game);
    const foodType = Module._getFoodType(game);
    const booster = Module._getBooster(game);
    const steps = Module._getSpeedSteps(game);

    $("score").textContent = score;
    $("length").textContent = length;
    $("lives").textContent = lives;
    $("speed").textContent = speed + " ms";

    $("foodName").textContent =
        foods[foodType] || "Unknown";

    if (score !== previousScore) {
        if (score % 3 === 0 && booster > 0 &&
            !Module._getWin(game)) {

            $("booster").textContent =
                boosters[booster];
        } else {
            $("booster").textContent =
                "Delicious! Keep eating!";
        }
    }

    if (steps > 0) {
        $("booster").textContent =
            "SPEED BOOST: " + steps + " steps left";
    } else if (
        $("booster").textContent.startsWith("SPEED BOOST:")
    ) {
        $("booster").textContent = "Speed back to normal!";
    }

    previousScore = score;
}


// 繪製遊戲地圖
function drawBoard() {
    const foodType = Module._getFoodType(game);
    const cells = [];

    for (let y = 0; y < height; y++) {
        cells[y] = [];

        for (let x = 0; x < width; x++) {
            cells[y][x] = String.fromCharCode(
                Module._getCell(game, x, y)
            );

            const px = x * CELL;
            const py = y * CELL;


            // 夜市石磚地板
            ctx.fillStyle = (x + y) % 2 === 0
                ? "#30343d"
                : "#373b44";

            ctx.fillRect(px, py, CELL, CELL);

            // 石磚接縫
            pixel(px, py, CELL, 1, "#202630");
            pixel(px, py, 1, CELL, "#202630");

            // 石磚高光
            pixel(px + 2, py + 2, 20, 1, "#49464a");

            // 石磚細節
            if ((x * 3 + y * 7) % 5 === 0) {
                pixel(px + 5, py + 15, 5, 2, "#41434b");
                pixel(px + 16, py + 8, 3, 2, "#292e36");
            }

            // 夜市燈光反射
            if ((x + y) % 4 === 0) {
                pixel(px + 3, py + 3, 18, 2, "#51463f");
            }

        }
    }

    function isSnake(x, y) {
        const cell = cells[y]?.[x];
        return cell === "@" || cell === "o";
    }

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const px = x * CELL;
            const py = y * CELL;
            const cell = cells[y][x];

            if (isSnake(x, y)) {
                drawBody(px, py);


                if (isSnake(x + 1, y)) {
                    pixel(px + 18, py + 4, 6, 16, "#79bc54");
                }

                if (isSnake(x - 1, y)) {
                    pixel(px, py + 4, 6, 16, "#79bc54");
                }

                if (isSnake(x, y + 1)) {
                    pixel(px + 4, py + 18, 16, 6, "#79bc54");
                }

                if (isSnake(x, y - 1)) {
                    pixel(px + 4, py, 16, 6, "#79bc54");
                }

            } else if (cell === "X") {
                drawObstacle(px, py);
            } else if (cell === "*") {
                drawFood(px, py, foodType);
            }
        }
    }

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (cells[y][x] === "@") {

                // 根據蛇頭實際移動方向旋轉
                if (previousHead !== null) {
                    const dx = x - previousHead.x;
                    const dy = y - previousHead.y;

                    if (dx === 1) {
                        headAngle = -Math.PI / 2;
                    } else if (dx === -1) {
                        headAngle = Math.PI / 2;
                    } else if (dy === -1) {
                        headAngle = Math.PI;
                    } else if (dy === 1) {
                        headAngle = 0;
                    }
                }

                previousHead = { x: x, y: y };

                // 旋轉蛇頭
                ctx.save();

                ctx.translate(
                    x * CELL + CELL / 2,
                    y * CELL + CELL / 2
                );

                ctx.rotate(headAngle);

                drawHead(-CELL / 2, -CELL / 2);

                ctx.restore();

            }
        }
    }
}



// 像素繪圖工具

function pixel(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

// 繪製蛇頭


function drawHead(x, y) {
    // 深綠色外框
    pixel(x + 4, y + 1, 16, 22, "#365e40");
    pixel(x + 1, y + 4, 22, 16, "#365e40");

    // 綠色頭部
    pixel(x + 5, y + 3, 14, 18, "#8acb65");
    pixel(x + 3, y + 6, 18, 12, "#8acb65");

    // 淺黃色臉部
    pixel(x + 5, y + 11, 14, 9, "#d9e6a0");

    // 頭部斑紋
    pixel(x + 10, y + 4, 5, 3, "#498c59");

    // 大眼睛
    pixel(x + 5, y + 7, 5, 7, "#17252b");
    pixel(x + 14, y + 7, 5, 7, "#17252b");

    // 眼睛高光
    pixel(x + 6, y + 8, 2, 2, "#ffffff");
    pixel(x + 15, y + 8, 2, 2, "#ffffff");

    // 粉紅色腮紅
    pixel(x + 3, y + 15, 5, 2, "#efa394");
    pixel(x + 16, y + 15, 5, 2, "#efa394");

    // 微笑
    pixel(x + 9, y + 16, 2, 2, "#436d37");
    pixel(x + 11, y + 18, 3, 2, "#436d37");
    pixel(x + 14, y + 16, 2, 2, "#436d37");
}


// 繪製蛇身



function drawBody(x, y) {
    // 深綠色外框
    pixel(x + 2, y + 2, 20, 20, "#365e40");

    // 綠色身體
    pixel(x + 4, y + 4, 16, 16, "#79bc54");

    // 淺綠色高光
    pixel(x + 5, y + 5, 10, 3, "#a4d969");

    // 深綠色斑紋
    pixel(x + 9, y + 10, 7, 6, "#498c59");
    pixel(x + 11, y + 9, 3, 8, "#498c59");
}



// 繪製夜市木箱障礙物


function drawObstacle(x, y) {
    // 木箱陰影
    pixel(x + 3, y + 4, 20, 20, "#17232b");

    // 深色外框
    pixel(x + 1, y + 1, 22, 22, "#593823");

    // 木板
    pixel(x + 3, y + 3, 18, 18, "#b7814d");

    // 木板高光
    pixel(x + 3, y + 3, 18, 3, "#edbd7b");
    pixel(x + 3, y + 3, 3, 18, "#d9a366");

    // 木板接縫
    pixel(x + 6, y + 8, 12, 2, "#805334");
    pixel(x + 6, y + 14, 12, 2, "#805334");

    // 木箱兩側支架
    pixel(x + 4, y + 4, 3, 16, "#d9a366");
    pixel(x + 17, y + 4, 3, 16, "#986138");

    // 底部陰影
    pixel(x + 3, y + 19, 18, 2, "#70472f");

    // 四角鐵釘
    pixel(x + 4, y + 4, 2, 2, "#49362b");
    pixel(x + 18, y + 4, 2, 2, "#49362b");
    pixel(x + 4, y + 18, 2, 2, "#49362b");
    pixel(x + 18, y + 18, 2, 2, "#49362b");
}


// 繪製六種夜市食物


function drawFood(x, y, type) {

    // 珍珠奶茶
    if (type === 0) {
        pixel(x + 5, y + 6, 14, 16, "#694b38");
        pixel(x + 7, y + 8, 10, 12, "#d9a46c");
        pixel(x + 7, y + 8, 3, 8, "#f5d2a0");
        pixel(x + 4, y + 5, 16, 3, "#fff0d2");
        pixel(x + 14, y + 1, 3, 5, "#ef7969");
        pixel(x + 8, y + 15, 3, 3, "#493126");
        pixel(x + 13, y + 17, 3, 3, "#493126");
        pixel(x + 11, y + 12, 3, 3, "#493126");
    }

    // 鹽酥雞
    else if (type === 1) {
        pixel(x + 3, y + 10, 18, 12, "#a17a54");
        pixel(x + 5, y + 12, 14, 8, "#f5dfbc");
        pixel(x + 4, y + 5, 8, 8, "#d58a39");
        pixel(x + 12, y + 3, 8, 9, "#e9a33d");
        pixel(x + 8, y + 8, 9, 7, "#f0b84d");
        pixel(x + 6, y + 6, 4, 2, "#ffe19a");
        pixel(x + 14, y + 4, 4, 2, "#ffe19a");
        pixel(x + 5, y + 9, 3, 3, "#548f45");
        pixel(x + 15, y + 12, 3, 3, "#76b65a");
    }

    // 地瓜球
    else if (type === 2) {
        const balls = [[3, 4], [13, 3], [8, 13]];

        for (const ball of balls) {
            const bx = x + ball[0];
            const by = y + ball[1];

            pixel(bx + 1, by, 6, 8, "#bc792d");
            pixel(bx, by + 1, 8, 6, "#bc792d");
            pixel(bx + 1, by + 1, 6, 6, "#ffc75c");
            pixel(bx + 2, by + 2, 3, 2, "#fff0b2");
            pixel(bx + 3, by + 6, 4, 1, "#df9636");
        }
    }

    // 臭豆腐
    else if (type === 3) {
        pixel(x + 2, y + 8, 20, 13, "#a4a8a1");
        pixel(x + 4, y + 7, 16, 12, "#f3e8d4");
        pixel(x + 4, y + 4, 8, 10, "#ad6b2d");
        pixel(x + 5, y + 5, 6, 6, "#e9b657");
        pixel(x + 6, y + 6, 2, 2, "#ffe29b");
        pixel(x + 13, y + 7, 8, 10, "#ad6b2d");
        pixel(x + 14, y + 8, 6, 6, "#e9b657");
        pixel(x + 15, y + 9, 2, 2, "#ffe29b");
        pixel(x + 5, y + 16, 12, 3, "#9bc96d");
        pixel(x + 8, y + 15, 5, 2, "#d8e8a1");
    }

    // 蚵仔煎
    else if (type === 4) {
        pixel(x + 4, y + 3, 16, 18, "#d6d9d2");
        pixel(x + 2, y + 6, 20, 12, "#d6d9d2");
        pixel(x + 5, y + 5, 14, 14, "#d6a044");
        pixel(x + 6, y + 6, 12, 12, "#f4d17c");
        pixel(x + 6, y + 9, 5, 4, "#a9b5b5");
        pixel(x + 13, y + 12, 5, 4, "#8e9d9d");
        pixel(x + 7, y + 15, 5, 2, "#71a454");
        pixel(x + 8, y + 7, 8, 2, "#c85438");
        pixel(x + 11, y + 9, 7, 2, "#d86a46");
    }

    // 烤香腸
    else if (type === 5) {
        pixel(x + 11, y + 2, 2, 21, "#e5bf86");
        pixel(x + 7, y + 2, 10, 17, "#79352b");
        pixel(x + 5, y + 5, 14, 11, "#79352b");
        pixel(x + 7, y + 4, 10, 13, "#d76348");
        pixel(x + 8, y + 4, 3, 12, "#ed8961");
        pixel(x + 7, y + 7, 10, 2, "#963e30");
        pixel(x + 7, y + 12, 10, 2, "#963e30");
    }
}

// 鍵盤方向控制

function setDirection(key) {
    if (!game || paused ||
        Module._getGameOver(game)) {
        return;
    }

    // 一次移動只接受一個方向
    if (nextKey === 0) {
        nextKey = key.charCodeAt(0);
    }
}

document.addEventListener("keydown", event => {
    if ($("gameScreen").hidden) return;

    const keys = {
        ArrowUp: "w",
        ArrowDown: "s",
        ArrowLeft: "a",
        ArrowRight: "d",
        w: "w",
        a: "a",
        s: "s",
        d: "d"
    };

    const key = keys[event.key] ||
        keys[event.key.toLowerCase()];

    if (key) {
        event.preventDefault();

        if (!event.repeat) {
            setDirection(key);
        }
    }

    if (event.code === "Space" &&
        event.target.tagName !== "BUTTON") {
        event.preventDefault();

        if (!event.repeat) {
            togglePause();
        }
    }
});

// 網頁方向按鈕

document.querySelectorAll("[data-key]").forEach(button => {
    button.addEventListener("click", () => {
        setDirection(button.dataset.key);
    });
});

// 暫停遊戲

function togglePause() {
    if (!game || Module._getGameOver(game)) {
        return;
    }

    paused = !paused;

    if (paused) {
        clearTimeout(timer);
        $("pauseBtn").textContent = "RESUME";
    } else {
        $("pauseBtn").textContent = "PAUSE";
        scheduleTick(Module._getSpeed(game));
    }
}

// 遊戲結束

function finishGame() {
    clearTimeout(timer);

    const win = Module._getWin(game);
    const score = Module._getScore(game);

    $("resultTitle").textContent =
        win ? "YOU WIN!" : "GAME OVER";

    $("resultText").textContent =
        "Final Score: " + score;

    $("overlay").hidden = false;
}

// 釋放 C 語言記憶體

function stopGame() {
    clearTimeout(timer);

    if (game) {
        Module._endGame(game);
        game = 0;
    }

    paused = false;
    nextKey = 0;
}

// 回到主選單

function returnMenu() {
    stopGame();

    $("status").textContent = "READY TO PLAY!";
    showScreen("menu");
}

// 按鈕功能

$("startBtn").addEventListener("click", startGame);
$("replayBtn").addEventListener("click", startGame);
$("pauseBtn").addEventListener("click", togglePause);

$("menuBtn").addEventListener("click", returnMenu);
$("resultMenuBtn").addEventListener("click", returnMenu);

$("helpBtn").addEventListener("click", () => {
    showScreen("helpScreen");
});

$("backBtn").addEventListener("click", () => {
    showScreen("menu");
});

window.addEventListener("pagehide", stopGame);
