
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

function scheduleTick(delay) {
    clearTimeout(timer);

    if (!game || paused) return;

    timer = setTimeout(tick, delay);
}

function tick() {
    if (!game || paused) return;

    // 呼叫 C 語言 moveSnake()
    // 每次只送出一個方向指令
    Module._stepGame(game, nextKey);
    nextKey = 0;

    updateStats();
    drawBoard();

    if (Module._getGameOver(game)) {
        finishGame();
        return;
    }

    // 使用 C 語言提供的速度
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

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {

            const px = x * CELL;
            const py = y * CELL;

            // 夜市地板
            ctx.fillStyle = (x + y) % 2 === 0
                ? "#243440"
                : "#293b47";

            ctx.fillRect(px, py, CELL, CELL);

            ctx.strokeStyle = "#344651";
            ctx.strokeRect(px, py, CELL, CELL);

            // 讀取 C 語言的地圖
            const cell = String.fromCharCode(
                Module._getCell(game, x, y)
            );

            if (cell === "@") {
                drawHead(px, py);
            } else if (cell === "o") {
                drawBody(px, py);
            } else if (cell === "X") {
                drawObstacle(px, py);
            } else if (cell === "*") {
                drawFood(px, py, foodType);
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
    pixel(x+5, y+2, 14, 20, "#79bc54");
    pixel(x+2, y+5, 20, 14, "#79bc54");
    pixel(x+5, y+5, 14, 14, "#b5ed79");

    // 眼睛
    pixel(x+7, y+7, 3, 4, "#17252b");
    pixel(x+15, y+7, 3, 4, "#17252b");

    // 腮紅
    pixel(x+4, y+13, 4, 2, "#efa394");
    pixel(x+16, y+13, 4, 2, "#efa394");

    // 嘴巴
    pixel(x+10, y+15, 4, 2, "#436d37");
}

// 繪製蛇身

function drawBody(x, y) {
    pixel(x+2, y+2, 20, 20, "#467b3d");
    pixel(x+4, y+4, 16, 16, "#79bc54");
    pixel(x+6, y+6, 10, 4, "#a4d969");
}

// 繪製夜市木箱障礙物

function drawObstacle(x, y) {
    pixel(x+2, y+2, 20, 20, "#70472f");
    pixel(x+4, y+4, 16, 16, "#b7814d");

    pixel(x+4, y+8, 16, 2, "#805334");
    pixel(x+4, y+14, 16, 2, "#805334");

    pixel(x+5, y+4, 3, 16, "#d9a366");
    pixel(x+16, y+4, 3, 16, "#d9a366");
}

// 繪製六種夜市食物

function drawFood(x, y, type) {

    // 珍珠奶茶
    if (type === 0) {
        pixel(x+6, y+7, 12, 14, "#e7b57c");
        pixel(x+4, y+5, 16, 3, "#fff0c7");
        pixel(x+14, y+1, 3, 6, "#ef7969");
        pixel(x+8, y+16, 3, 3, "#54372c");
        pixel(x+13, y+17, 3, 3, "#54372c");
    }

    // 鹽酥雞
    else if (type === 1) {
        pixel(x+4, y+11, 16, 10, "#e6c7a2");
        pixel(x+5, y+5, 7, 8, "#d58a39");
        pixel(x+12, y+3, 7, 9, "#f0b84d");
        pixel(x+8, y+9, 8, 6, "#e4a344");
        pixel(x+5, y+7, 3, 2, "#7eaf56");
    }

    // 地瓜球
    else if (type === 2) {
        pixel(x+4, y+5, 7, 7, "#e9a63d");
        pixel(x+13, y+4, 7, 7, "#ffc75c");
        pixel(x+8, y+13, 8, 8, "#edb94a");
        pixel(x+6, y+6, 3, 2, "#ffe29b");
        pixel(x+15, y+5, 3, 2, "#ffe29b");
    }

    // 臭豆腐
    else if (type === 3) {
        pixel(x+3, y+7, 18, 13, "#d4d0ba");
        pixel(x+5, y+5, 7, 8, "#dba343");
        pixel(x+13, y+8, 7, 8, "#c78b36");
        pixel(x+7, y+6, 3, 2, "#f7ce75");
        pixel(x+6, y+16, 10, 3, "#9cc66c");
    }

    // 蚵仔煎
    else if (type === 4) {
        pixel(x+3, y+6, 18, 14, "#e6ddd0");
        pixel(x+5, y+7, 14, 11, "#efc461");
        pixel(x+8, y+9, 4, 4, "#a9b5b5");
        pixel(x+14, y+13, 3, 3, "#8e9d9d");
        pixel(x+6, y+15, 5, 2, "#71a454");
        pixel(x+10, y+8, 7, 2, "#d86a46");
    }

    // 烤香腸
    else if (type === 5) {
        pixel(x+10, y+3, 3, 19, "#e5bf86");
        pixel(x+6, y+3, 12, 15, "#b94b39");
        pixel(x+8, y+2, 8, 17, "#d76348");
        pixel(x+8, y+6, 8, 2, "#80362e");
        pixel(x+8, y+11, 8, 2, "#80362e");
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
