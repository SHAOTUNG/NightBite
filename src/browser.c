
#include <stdlib.h>
#include <time.h>
#include <emscripten.h>
#include "game.h"

// 建立遊戲
EMSCRIPTEN_KEEPALIVE
Game *startGame(int width, int height, int mode){
    if(width < MIN_W || width > MAX_W ||
       height < MIN_H || height > MAX_H ||
       mode < CLASSIC || mode > STROLL){
        return NULL;
    }

    Game *game = calloc(1, sizeof(Game));

    if(game == NULL){
        return NULL;
    }

    srand(time(NULL));
    initGame(game, width, height, (GameMode)mode);

    if(game->map == NULL){
        free(game);
        return NULL;
    }

    updateMap(game);
    return game;
}

// 讓蛇移動一次
EMSCRIPTEN_KEEPALIVE
void stepGame(Game *game, int key){
    if(game == NULL || game->gameOver){
        return;
    }

    changeDirection(game, (char)key);
    moveSnake(game);

    if(!game->gameOver || game->win){
        updateMap(game);
    }
}

// 取得地圖格子的內容
EMSCRIPTEN_KEEPALIVE
int getCell(Game *game, int x, int y){
    if(x < 0 || x >= game->width ||
       y < 0 || y >= game->height){
        return ' ';
    }

    return game->map[y * game->width + x];
}

// 取得遊戲資訊
EMSCRIPTEN_KEEPALIVE
int getScore(Game *game){
    return game->score;
}

EMSCRIPTEN_KEEPALIVE
int getLength(Game *game){
    return game->snake.length;
}

EMSCRIPTEN_KEEPALIVE
int getLives(Game *game){
    return game->lives;
}

EMSCRIPTEN_KEEPALIVE
int getSpeed(Game *game){
    return game->speed;
}

EMSCRIPTEN_KEEPALIVE
int getFoodType(Game *game){
    return game->foodType;
}

EMSCRIPTEN_KEEPALIVE
int getBooster(Game *game){
    return game->booster;
}

EMSCRIPTEN_KEEPALIVE
int getSpeedSteps(Game *game){
    return game->speedSteps;
}

EMSCRIPTEN_KEEPALIVE
int getGameOver(Game *game){
    return game->gameOver;
}

EMSCRIPTEN_KEEPALIVE
int getWin(Game *game){
    return game->win;
}

// 釋放遊戲記憶體
EMSCRIPTEN_KEEPALIVE
void endGame(Game *game){
    if(game != NULL){
        freeGame(game);
        free(game);
    }
}
