#ifndef GAME_H
#define GAME_H
#define MAX_SNAKE_LENGTH (MAX_W * MAX_H)
#define INITIAL_LENGTH 3
#define MIN_W 5
#define MAX_W 40
#define MIN_H 5
#define MAX_H 30
#define MAX_OBSTACLES 10
#define FOOD_TYPES 6

//位置
typedef struct{
    int x;
    int y;
}Point;

//方向（上下左右）
typedef enum {
    UP,
    DOWN,
    LEFT,
    RIGHT
} Direction;


//蛇
typedef struct{
    Point body[MAX_SNAKE_LENGTH];
    int length;
    Direction direction;
}Snake;

//模式
typedef enum {
    CLASSIC = 1,
    MARKET_TOUR,
    RUSH_HOUR,
    STROLL
} GameMode;

typedef enum{
    NONE,
    SPEED,
    REDUCE,
    LIFE
}BoosterType;

//遊戲結構
typedef struct{
    int width;
    int height;

    char *map;

    Snake snake;
    Point food;
    int foodType;
    Point obstacles[MAX_OBSTACLES];
    int obstacleCount;

    int score;
    GameMode mode;

    //道具系統
    BoosterType booster;
    int lives;
    int speed;
    int baseSpeed;
    int speedSteps;
    int foodCount;

    int gameOver;
    int win;
}Game;

//初始遊戲
void initGame(Game *game, int width, int height, GameMode mode);
void initSnake(Game *game);
void drawMap(const Game *game);
void spawnFood(Game *game);
void moveSnake(Game *game);
int checkCollision(const Game *game);
void changeDirection(Game *game, char key);
void spawnObstacles(Game *game);
void freeGame(Game *game);
void updateMap(Game *game);

#endif
