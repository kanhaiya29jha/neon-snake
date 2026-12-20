/* Neon Snake - pure game logic (no DOM), so it can be unit-tested in Node. */
(function (root) {
  'use strict';

  var DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  function create(opts) {
    opts = opts || {};
    var s = {
      cols: opts.cols || 20,
      rows: opts.rows || 20,
      rng: opts.rng || Math.random,
      snake: [],
      dir: 'right',
      queue: [],          // buffered direction changes
      food: null,
      score: 0,
      level: 1,
      eaten: 0,
      alive: true
    };
    var cx = Math.floor(s.cols / 2), cy = Math.floor(s.rows / 2);
    s.snake = [{ x: cx, y: cy }, { x: cx - 1, y: cy }, { x: cx - 2, y: cy }];
    s.food = placeFood(s);
    return s;
  }

  function placeFood(s) {
    var free = [];
    for (var x = 0; x < s.cols; x++) {
      for (var y = 0; y < s.rows; y++) {
        if (!s.snake.some(function (p) { return p.x === x && p.y === y; })) free.push({ x: x, y: y });
      }
    }
    if (!free.length) return null; // board full = win
    return free[Math.floor(s.rng() * free.length)];
  }

  function opposite(a, b) {
    return DIRS[a].x + DIRS[b].x === 0 && DIRS[a].y + DIRS[b].y === 0;
  }

  // Buffer up to 2 turns so fast key presses are not lost, and block 180° reversals.
  function turn(s, name) {
    if (!DIRS[name]) return false;
    var last = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
    if (name === last || opposite(name, last)) return false;
    if (s.queue.length >= 2) return false;
    s.queue.push(name);
    return true;
  }

  function speedMs(level) {
    return Math.max(60, 150 - (level - 1) * 12);
  }

  function step(s) {
    if (!s.alive) return s;
    if (s.queue.length) s.dir = s.queue.shift();
    var d = DIRS[s.dir];
    var head = { x: s.snake[0].x + d.x, y: s.snake[0].y + d.y };

    // wall collision
    if (head.x < 0 || head.y < 0 || head.x >= s.cols || head.y >= s.rows) {
      s.alive = false; s.cause = 'wall'; return s;
    }
    var ate = s.food && head.x === s.food.x && head.y === s.food.y;
    // self collision (tail cell is free if not growing, since it moves away)
    var body = ate ? s.snake : s.snake.slice(0, -1);
    if (body.some(function (p) { return p.x === head.x && p.y === head.y; })) {
      s.alive = false; s.cause = 'self'; return s;
    }
    s.snake.unshift(head);
    if (ate) {
      s.eaten++;
      s.score += 10 * s.level;
      s.level = 1 + Math.floor(s.eaten / 5);
      s.food = placeFood(s);
      if (!s.food) { s.alive = false; s.cause = 'win'; }
    } else {
      s.snake.pop();
    }
    return s;
  }

  var api = { create: create, step: step, turn: turn, placeFood: placeFood, speedMs: speedMs, DIRS: DIRS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SnakeCore = api;
})(typeof window !== 'undefined' ? window : this);
