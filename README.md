# Neon Snake

A small browser-based Snake game built with AI-assisted "vibe coding" for the Capstone Project (Build & Host a Video Game).

## Play
Open `index.html` in any modern browser, or use the hosted link.

## Controls
- Arrow keys / WASD: move
- Space or P: pause / resume
- Phones: swipe on the board, or use the on-screen buttons

## Rules
Eat the pink food (+10 x level). Every 5 foods raises the level and the speed. Hitting a wall or your own tail ends the game. High score is saved in your browser.

## Files
- `index.html` - UI, rendering, input, sound
- `core.js` - pure game logic (no DOM)
- `test.js` - unit tests (`node test.js`)

## Hosting on GitHub Pages
1. Create a new public GitHub repository (e.g. `neon-snake`) and upload these files.
2. Go to Settings > Pages > Source: "Deploy from a branch" > `main` / `/ (root)` > Save.
3. After about a minute the game is live at `https://<your-username>.github.io/neon-snake/`.
