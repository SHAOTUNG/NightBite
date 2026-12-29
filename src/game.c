#include <stdio.h>
#include <stdlib.h>
#include "game.h"

const char *getFoodName(int foodType){
    if(foodType == 0){
        return "Bubble Tea";
    }
    else if(foodType == 1){
        return "Fried Chicken";
    }
    else if(foodType == 2){
        return "Sweet Potato Balls";
    }
    else if(foodType == 3){
        return "Stinky Tofu";
    }
    else if(foodType == 4){
        return "Oyster Omelet";
    }
    else if(foodType == 5){
        return "Grilled Sausage";
    }
    else{
        return "Unknown Food";
    }
    
}

void initGame(Game *game, int width, int height, GameMode mode){
    game->width = width;
    game->height = height;

    game->map = malloc(width * height * sizeof(char));

    if(game->map == NULL){
        printf("Memory allocation failed!\n");
        game->gameOver = 1;
        return;
    }

    game->mode = mode;
    game->score = 0;
    game->gameOver = 0;
    game->win = 0;

    //道具初始化
    game->booster = NONE;
    game->foodCount = 0;

    //遊戲模式
    if(game->mode == CLASSIC){
        game->speed = 300;
        game->lives = 1;
        game->obstacleCount = 0;
    }
    else if(game->mode == MARKET_TOUR){
        game->speed = 300;
        game->lives = 1;
        game->obstacleCount = 3;
    }
    else if(game->mode == RUSH_HOUR){
        game->speed = 200;
        game->lives = 1;
        game->obstacleCount = 5;
    }
    else if(game->mode == STROLL){
        game->speed = 400;
        game->lives = 3;
        game->obstacleCount = 0;
    }

    game->baseSpeed = game->speed;
    game->speedSteps = 0;

    initSnake(game);
    spawnObstacles(game);
    spawnFood(game);
}

void initSnake(Game *game){
    game->snake.length = INITIAL_LENGTH;
    game->snake.direction = RIGHT;
    int centerX = game->width / 2;
    int centerY = game->height / 2;
    
    for(int i = 0;i < game->snake.length;i++){
        game->snake.body[i].x = centerX - i;
        game->snake.body[i].y = centerY;
    }
}

void drawMap(const Game *game){
    printf("Score:%d\n", game->score);
    printf("Length:%d\n",game->snake.length);
    printf("Lives:%d\n",game->lives);
    printf("Speed:%d ms\n",game->speed);
    if(game->speedSteps > 0){
        printf("Speed Boost:%d steps left\n",game->speedSteps);
    }

    printf("Food:%s\n",getFoodName(game->foodType));
    for(int y = -1;y <= game->height;y++){
        for(int x = -1;x <= game->width;x++){
            if(y == -1||y == game->height||x == -1||x == game->width){
                printf("#");
            }
            else{
                printf("%c",game->map[y * game->width + x]);
            }
        }
        printf("\n");   
        }
}        

void spawnFood(Game *game){
    int overlap;
    do{
        overlap = 0;
        game->food.x = rand() % game->width;
        game->food.y = rand() % game->height;

        for(int i = 0;i < game->snake.length;i++){
            if(game->food.x == game->snake.body[i].x && game->food.y == game->snake.body[i].y){
                overlap = 1;
                break;
            }
        }

        for(int i = 0; i < game->obstacleCount; i++){
            if(game->food.x == game->obstacles[i].x && game->food.y == game->obstacles[i].y){
                overlap = 1;
                break;
            }
        }
    }while(overlap == 1);
    game->foodType = rand() % FOOD_TYPES;
}

void changeDirection(Game *game, char key){
    if(key == 'w'||key == 'W'){
        if(game->snake.direction != DOWN){
            game->snake.direction = UP;
        }
    }
    else if(key == 's'||key == 'S'){
        if(game->snake.direction != UP){
            game->snake.direction = DOWN;
        }
    }
    else if(key == 'a'||key == 'A'){
        if(game->snake.direction != RIGHT){
            game->snake.direction = LEFT;
        }
    }
    else if(key == 'd'||key == 'D'){
        if(game->snake.direction != LEFT){
            game->snake.direction = RIGHT;
        }
    }
}

void moveSnake(Game *game){
    Snake oldSnake = game->snake;
    //儲存原本的蛇尾
    Point tail = game->snake.body[game->snake.length - 1];

    //移動蛇身
    for(int i = game->snake.length - 1; i > 0; i--){
        game->snake.body[i] = game->snake.body[i - 1];
    }
    //移動蛇頭
    if(game->snake.direction == UP){
        game->snake.body[0].y--;
    }
    else if(game->snake.direction == DOWN){
        game->snake.body[0].y++;
    }
    else if(game->snake.direction == LEFT){
        game->snake.body[0].x--;
    }
    else if(game->snake.direction == RIGHT){
        game->snake.body[0].x++;
    }

    //判斷碰撞
    if(checkCollision(game) == 1){
        game->lives--;
        if(game->lives > 0){
            game->snake = oldSnake;

            if(game->snake.body[0].x > game->snake.body[1].x){
                game->snake.direction = RIGHT;
            }
            else if(game->snake.body[0].x < game->snake.body[1].x){
                game->snake.direction = LEFT;
            }
            else if(game->snake.body[0].y > game->snake.body[1].y){
                game->snake.direction = DOWN;
            }
            else if(game->snake.body[0].y < game->snake.body[1].y){
                game->snake.direction = UP;
            }

            printf("Extra life used!\n");
        }
        else{
            game->gameOver = 1;
        }
        return;
    }

    if(game->speedSteps > 0){
        game->speedSteps--;

        if(game->speedSteps == 0){
            game->speed = game->baseSpeed;
            printf("Speed back to normal!\n");
        }
    }

    //判斷是否吃到食物
    if(game->snake.body[0].x == game->food.x && game->snake.body[0].y == game->food.y){
        printf("You ate %s!\n",getFoodName(game->foodType));
        game->snake.body[game->snake.length] = tail;
        game->snake.length++;
        game->score++;
        game->foodCount++;

        if(game->snake.length == game->width * game->height - game->obstacleCount){
            game->win = 1;
            game->gameOver = 1;
            return;
        }

        //隨機抽取道具
        if(game->foodCount % 3 == 0){
            game->booster = rand() % 3 + 1;
            if(game->booster == SPEED){
                game->speed = game->baseSpeed - 50;
                game->speedSteps = 10;
                
                printf("Speed Booster!\n");
            }
            else if(game->booster == REDUCE){
                game->snake.length -= 2;
                if(game->snake.length < INITIAL_LENGTH){
                    game->snake.length = INITIAL_LENGTH;
                }
                printf("Reduce Booster!\n");
            }
            else if(game->booster == LIFE){
                game->lives++;
                printf("Life Booster!\n");
            }
        }

        // 產生新食物
        spawnFood(game);
    }
}

int checkCollision(const Game *game){
    int headX = game->snake.body[0].x;
    int headY = game->snake.body[0].y;

    //判斷有沒有撞到牆
    if(headX < 0 || headX >= game->width || headY < 0 || headY >= game->height){
        return 1;
    }

    //判斷有沒有撞到自己
    for(int i = 1; i < game->snake.length; i++){
        if(headX == game->snake.body[i].x && headY == game->snake.body[i].y){
            return 1;
        }
    }

    // 判斷是否撞到障礙物
    for(int i = 0; i < game->obstacleCount; i++){
        if(headX == game->obstacles[i].x &&
            headY == game->obstacles[i].y){
            return 1;
        }
    }
    return 0;
}

void spawnObstacles(Game *game){
    
    for(int i = 0; i < game->obstacleCount; i++){
        int overlap;
        do{
            overlap = 0;

            game->obstacles[i].x = rand() % game->width;
            game->obstacles[i].y = rand() % game->height;

            //避免跟蛇身重疊
            for(int j = 0; j < game->snake.length; j++){
                if(game->obstacles[i].x == game->snake.body[j].x && game->obstacles[i].y == game->snake.body[j].y){
                    overlap = 1;
                    break;
                }
            }

            //避免障礙物彼次重疊
            for(int j = 0; j < i; j++){
                if(game->obstacles[i].x == game->obstacles[j].x && game->obstacles[i].y == game->obstacles[j].y){
                    overlap = 1;
                    break;
                }
            }

            //避免擋道蛇頭正前方
            if(game->obstacles[i].x == game->snake.body[0].x + 1 && game->obstacles[i].y == game->snake.body[0].y){
                overlap = 1;
            }
        }while(overlap == 1);
    }
}

void freeGame(Game *game){
    free(game->map);
    game->map = NULL;
}

void updateMap(Game *game){

    //清空地圖
    for(int i = 0;i < game->width * game->height;i++){
        game->map[i] = ' ';
    }

    //放置障礙物
    for(int i = 0;i< game->obstacleCount;i++){
        int x = game->obstacles[i].x;
        int y = game->obstacles[i].y;

        game->map[y * game->width + x] = 'X';
    }

    //放食物
    int foodX = game->food.x;
    int foodY = game->food.y;

    game->map[foodY * game->width + foodX] = '*';

    //放蛇
    for(int i = 0;i < game->snake.length;i++){
        int x = game->snake.body[i].x;
        int y = game->snake.body[i].y;

        if(i == 0){
            game->map[y * game->width + x] = '@';
        }
        else{
            game->map[y * game->width + x] = 'o';
        }
    }
}

