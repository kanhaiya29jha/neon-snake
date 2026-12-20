// Run with: node test.js
const C = require('./core.js');
let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('PASS  ' + name); }
  catch (e) { fail++; console.log('FAIL  ' + name + ' -> ' + e.message); }
}
function eq(a, b, m) { if (a !== b) throw new Error((m || '') + ' expected ' + b + ' got ' + a); }

t('T1 snake starts with length 3 and alive', () => {
  const s = C.create(); eq(s.snake.length, 3); eq(s.alive, true);
});
t('T2 moves one cell right per step', () => {
  const s = C.create(); const x = s.snake[0].x; C.step(s); eq(s.snake[0].x, x + 1);
});
t('T3 cannot reverse 180 degrees', () => {
  const s = C.create(); eq(C.turn(s, 'left'), false); C.step(s); eq(s.alive, true);
});
t('T4 rapid double turn (up then left) is buffered, no self-kill', () => {
  const s = C.create(); C.turn(s, 'up'); C.turn(s, 'left');
  C.step(s); C.step(s); eq(s.alive, true); eq(s.dir, 'left');
});
t('T5 eating food grows snake and adds score', () => {
  const s = C.create(); s.food = { x: s.snake[0].x + 1, y: s.snake[0].y };
  C.step(s); eq(s.snake.length, 4); eq(s.score, 10);
});
t('T6 hitting wall ends game', () => {
  const s = C.create({ cols: 6, rows: 6 }); s.food = { x: 0, y: 0 };
  for (let i = 0; i < 10; i++) C.step(s);
  eq(s.alive, false); eq(s.cause, 'wall');
});
t('T7 hitting itself ends game', () => {
  const s = C.create(); s.snake = [
    { x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }, { x: 6, y: 4 }, { x: 5, y: 4 }];
  s.dir = 'up'; s.food = { x: 0, y: 0 };
  C.turn(s, 'right'); C.step(s); // head to (6,5) = body
  eq(s.alive, false); eq(s.cause, 'self');
});
t('T8 moving into the cell the tail just left is allowed', () => {
  const s = C.create(); s.food = { x: 0, y: 0 };
  s.snake = [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }]; // 2x2 loop
  s.dir = 'up'; C.turn(s, 'right'); C.step(s); // head -> (6,5) which is the tail
  eq(s.alive, true);
});
t('T9 food never spawns on the snake (500 samples)', () => {
  const s = C.create();
  for (let i = 0; i < 500; i++) {
    const f = C.placeFood(s);
    if (s.snake.some(p => p.x === f.x && p.y === f.y)) throw new Error('overlap');
  }
});
t('T10 level rises every 5 foods and speed increases', () => {
  const s = C.create({ cols: 40, rows: 40 });
  for (let i = 0; i < 5; i++) {
    s.food = { x: s.snake[0].x + 1, y: s.snake[0].y }; C.step(s);
  }
  eq(s.level, 2); if (!(C.speedMs(2) < C.speedMs(1))) throw new Error('not faster');
});
t('T11 speed never drops below 60ms', () => { eq(C.speedMs(99), 60); });
t('T12 invalid direction name is rejected', () => {
  const s = C.create(); eq(C.turn(s, 'diagonal'), false);
});
t('T13 stepping after death does nothing', () => {
  const s = C.create(); s.alive = false; const h = s.snake[0].x; C.step(s); eq(s.snake[0].x, h);
});
t('T14 full board counts as win', () => {
  const s = C.create({ cols: 4, rows: 1 });
  s.snake = [{ x: 2, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 0 }]; s.dir = 'right'; s.food = { x: 3, y: 0 };
  C.step(s); eq(s.cause, 'win');
});
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
