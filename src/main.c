#include <stdio.h>
#include "game.h"
#include <stdlib.h>
#include <time.h>

void showMenu(int mode){
    printf("======================\n");
    printf("    NIGHT BITE\n");
    printf("TAIWAN NIGHT MARKET\n");
    printf("======================\n");

    printf("Current Mode: ");

    if (mode == 1){
        printf("Classic\n");
    }
    else if (mode == 2){
        printf("Market Tour\n");
    }
    else if (mode == 3){
        printf("Rush Hour\n");
    }
    else if (mode == 4){
        printf("Stroll\n");
    }
    printf("\n");

    printf("1. Start Game\n");
    printf("2. Game Mode\n");
    printf("3. How to Play\n");
    printf("4. Exit\n");
    printf("======================\n");
}

int chooseMode(void){
    int mode;

    printf("\n===== GAME MODE =====\n");
    printf("1. Classic\n");
    printf("2. Market Tour\n");
    printf("3. Rush Hour\n");
    printf("4. Stroll\n");

    printf("Choose your mode: ");
    if(scanf("%d", &mode) != 1){
        printf("Please enter a number.\n");
        return 0;
    }


    if (mode == 1){
        printf("Classic selected!\n");
    }
    else if (mode == 2){
        printf("Market Tour selected!\n");
    }
    else if (mode == 3){
        printf("Rush Hour selected!\n");
    }
    else if (mode == 4){
        printf("Stroll selected!\n");
    }
    else{
        printf("Invalid mode!\n");
        mode = MARKET_TOUR;
    }
    return mode;
}

int setMapSize(int *width, int *height){
    printf("\n===== MAP SETTINGS =====\n");

    printf("Enter map width (5-40): ");
    if (scanf("%d", width) != 1){
        return 0;
    }

    while (*width < MIN_W || *width > MAX_W){
        printf("Invalid width! Enter again: ");
        if (scanf("%d", width) != 1){
            return 0;
        }
    }

    printf("Enter map height (5-30): ");
    if(scanf("%d", height) != 1){
        return 0;
    }

    while (*height < MIN_H || *height > MAX_H){
        printf("Invalid height! Enter again: ");
        if(scanf("%d", height) != 1){
            return 0;
        }
    }
    printf("Map size: %d x %d\n", *width, *height);
    return 1;
}

//顯示遊戲說明
void showInstructions(void){
    printf("\n===== HOW TO PLAY =====\n");
    printf("Use WASD to move.\n");
    printf("Press Q to quit.\n");
    printf("Eat food to grow.\n");
    printf("Avoid walls and obstacles.\n");
    printf("Get a booster every 3 foods.\n");
    printf("Fill the map to win!\n");
}

//執行遊戲
int playGame(int width, int height, int mode){
    printf("Game Start!\n");

    char replay;
    do{
        Game game = {0};
        initGame(&game, width, height, (GameMode)mode);

        if(game.map == NULL){
            return 1;
        }

        while (game.gameOver == 0){
            updateMap(&game);
            drawMap(&game);
            char key;
            printf("Enter direction (W/A/S/D/Q): ");

            if(scanf(" %c", &key) != 1){
                break;
            }
            if(key == 'q' || key == 'Q'){
                break;
            }

            if(key != 'w' && key !='W' &&
               key != 'a' && key !='A' &&
               key != 's' && key !='S' &&
               key != 'd' && key !='D'){
                printf("Invalid direction!\n");
                continue;
            }

                changeDirection(&game, key);
                moveSnake(&game);
        }

        if(game.win == 1){
            printf("\nYOU WIN!\n");
        }
        else if(game.gameOver == 1){
            printf("\nGAME OVER!\n");
        }
        else{
            printf("\nGame exited.\n");
        }
        printf("Final Score: %d\n", game.score);
        printf("Final Length: %d\n", game.snake.length);

        freeGame(&game);
        
        printf("Play again? (Y/N): ");

        if(scanf(" %c", &replay) != 1){
            break;
        }
    }while(replay == 'y' || replay == 'Y');

    return 0;

}

int main(void){
srand(time(NULL));
int choice = 0;
int mode = MARKET_TOUR;
int width;
int height;

while(choice != 4){
    
    showMenu(mode);

    printf("Enter your choice: ");
    if(scanf("%d", &choice) != 1){
        printf("Please enter a number.\n");
        return 0;
    }

    if(choice == 1){
        if(setMapSize(&width, &height) == 0){
            return 0;
        }
        if(playGame(width,height,mode) == 1){
            return 1;
        }
    }
    else if(choice == 2){
        mode = chooseMode();
        if(mode == 0){
            return 0;
        }
    }
    else if(choice == 3){
        showInstructions();
    }
    else if(choice == 4){
        printf("Goodbye!\n");
    }
    else{
        printf("Invalid choice!");
    }
    printf("\n");
    }

    return 0;
}
