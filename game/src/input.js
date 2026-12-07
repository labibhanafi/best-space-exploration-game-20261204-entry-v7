// input.js — keyboard and mouse state for the survey deck. `held` is the set
// of keys currently down; `pressed` collects edge-triggered keys for one
// frame; the mouse carries canvas-space position and click edges. The game
// loop reads these and clears the edges each frame.

export const input = {
  held: new Set(),
  pressed: new Set(),
  mouse: { x: 0, y: 0, down: false, clicked: false },
  anyInput: false, // set on the first real key/mouse event (kills the autopilot)
};

export function bindInput(canvas) {
  const toCanvas = (ev) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - r.left) / r.width) * canvas.width,
      y: ((ev.clientY - r.top) / r.height) * canvas.height,
    };
  };
  window.addEventListener('keydown', (ev) => {
    if (['ArrowUp', 'ArrowDown', 'Space'].includes(ev.code)) ev.preventDefault();
    if (!input.held.has(ev.code)) input.pressed.add(ev.code);
    input.held.add(ev.code);
    input.anyInput = true;
  });
  window.addEventListener('keyup', (ev) => input.held.delete(ev.code));
  canvas.addEventListener('mousemove', (ev) => {
    const p = toCanvas(ev);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
  });
  canvas.addEventListener('mousedown', (ev) => {
    const p = toCanvas(ev);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.down = true;
    input.mouse.clicked = true;
    input.anyInput = true;
  });
  window.addEventListener('mouseup', () => { input.mouse.down = false; });
}

export function endFrame() {
  input.pressed.clear();
  input.mouse.clicked = false;
}

export function key(code) {
  return input.held.has(code);
}

export function tapped(code) {
  return input.pressed.has(code);
}
