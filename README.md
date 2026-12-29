
# NIGHT BITE

A Taiwan night market themed Snake game with four game modes, three boosters, pixel art, and retro sound effects.

![NIGHT BITE](web/assets/market.png)

## Team

| Student ID | Contribution (parts worked on) |
| --- | --- |
| E34141719 | Game concept; C game development with AI guidance; map system; collision detection; booster system; browser integration; gameplay testing; GitHub management; documentation |

## Links

- **Playable game (itch.io):** Coming soon
- **10-minute code walkthrough video:** Coming soon
- **1-minute showcase video:** Coming soon

## About the Game

NIGHT BITE is a Snake game inspired by Taiwanese night markets. Players control a hungry snake to collect traditional Taiwanese street food, avoid obstacles, and receive special boosters. The game includes four different modes with different speeds, obstacles, and starting lives. The core game logic is written in C, while the browser version provides pixel art, automatic movement, and retro sound effects through WebAssembly and JavaScript.

## How to Build and Run

- **Language:** C
- **Compiler / tools:** GCC or Clang, Emscripten, VS Code
- **Platform tested on:** macOS

### Terminal Version

**Build**

    gcc src/main.c src/game.c -o nightbite

**Run**

    ./nightbite

### Browser Version

The C game engine is compiled into WebAssembly using Emscripten.

The compiled game.js and game.wasm files are included in the repository.

To run the browser version, install Node.js and npm, then execute the following command from the project root:

    npx --yes http-server web -p 8080 -c-1

Open the following address in a modern web browser:

    http://localhost:8080

## Controls

### Browser Version

| Key | Action |
| --- | --- |
| W / Up Arrow | Move up |
| A / Left Arrow | Move left |
| S / Down Arrow | Move down |
| D / Right Arrow | Move right |
| Space | Pause or resume |

- Start Game: Start a new game.
- Play Again: Restart the game.
- Main Menu: Return to the main menu.
- On-screen direction buttons are also available.

### Terminal Version

- W / A / S / D: Move the snake, followed by Enter.
- Q: Exit the current game, followed by Enter.

## Features

### Basic Part

**Map System**

- Customizable map width from 5 to 40 cells.
- Customizable map height from 5 to 30 cells.
- A two-dimensional grid stored in dynamically allocated memory.
- Random food and obstacle generation using rand().
- Initial snake length of three cells.
- The snake grows by one cell after collecting food.
- Collision detection for walls, obstacles, and the snake's own body.
- The player wins by filling all available cells.
- The game ends when all lives are lost.
- Replay and quit functions.

**Booster System**

A random booster is activated after every three foods collected, unless the game has already been won.

| Booster | Effect |
| --- | --- |
| Speed Booster | Reduces the movement interval by 50 ms for 10 steps. |
| Size Reducer | Reduces the snake length by two, with a minimum length of three. |
| Extra Life | Adds one extra life. |

**Functions and Pointers**

- The main function is organized using separate functions.
- Structures are used to manage game data.
- Pointers are used to access and modify game data.
- The map is allocated using malloc() and released using free().

### Extra Part

**1. Four Game Modes**

Different game modes are implemented using C structures and conditional statements.

| Mode | Movement Interval | Starting Lives | Obstacles |
| --- | --- | --- | --- |
| Classic | 300 ms | 1 | 0 |
| Market Tour | 300 ms | 1 | 3 |
| Rush Hour | 200 ms | 1 | 5 |
| Stroll | 400 ms | 3 | 0 |

**2. Taiwanese Street Food**

Six different types of Taiwanese street food are included:

- Bubble Tea
- Fried Chicken
- Sweet Potato Balls
- Stinky Tofu
- Oyster Omelet
- Grilled Sausage

Food types are randomly selected using C. Their pixel art is drawn using HTML5 Canvas and JavaScript.

**3. Browser-Based Gameplay**

Emscripten is used to compile the C game engine into WebAssembly. HTML, CSS, and JavaScript provide the browser interface, player input, automatic movement, and game status display.

**4. Night Market Pixel Art**

HTML5 Canvas is used to draw the snake, wooden crates, stone tiles, and Taiwanese street food.

The snake's head rotates according to its movement direction, and its body segments are visually connected.

**5. Retro Sound Effects**

The Web Audio API generates electronic sound effects for:

- Collecting food
- Receiving boosters
- Collisions
- Winning the game

**6. Pause and Replay**

JavaScript controls the game timer, allowing players to pause, resume, restart, and return to the main menu.

## Tools and Libraries Used

- C standard library: Game logic, random numbers, input, output, and dynamic memory allocation.
- Emscripten: Compiling C into WebAssembly.
- WebAssembly: Running the C game engine in a web browser.
- HTML5: Browser interface.
- CSS: Visual design and layout.
- JavaScript: Browser interaction and automatic movement.
- HTML5 Canvas: Pixel art and game graphics.
- Web Audio API: Game sound effects.
- Node.js and http-server: Local browser testing.
- Visual Studio Code: Code development.
- Git and GitHub: Version control and project management.
- Space Grotesk: Game title font.

## Use of Generative AI

OpenAI ChatGPT was used as a learning and development assistant during this project.

AI assistance included:

- Explaining C programming concepts.
- Providing step-by-step coding guidance and code suggestions.
- Helping debug and improve the core C game logic.
- Assisting with functions, pointers, and dynamic memory allocation.
- Generating the WebAssembly browser interface.
- Generating HTML, CSS, and JavaScript code.
- Designing pixel art and game sound effects.
- Providing GitHub version control guidance.
- Drafting and organizing the README.

I implemented and revised the core C game with AI guidance. I integrated the AI-assisted browser interface and manually tested the game during development.

The AI-assisted code was reviewed through step-by-step explanations, debugging, and gameplay testing.

## Notes

This is an individual project developed for the 115-1 Program Design (I) Final Project at National Cheng Kung University.

The core game rules are implemented in C. JavaScript is used for browser interaction, graphics, timing, and sound effects.

The Space Grotesk font is licensed under the SIL Open Font License 1.1. The license is included in web/assets/OFL.txt.

GitHub Repository:
https://github.com/SHAOTUNG/NightBite
