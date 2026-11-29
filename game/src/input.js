// input.js — keyboard state for two local players on one keyboard,
// plus edge-triggered menu keys. One job: turn key events into input objects.

export const P1_KEYS = {
  left: "KeyA", right: "KeyD", jump: "KeyW", down: "KeyS",
  light: "KeyF", heavy: "KeyG", special: "KeyH", block: "KeyS", dash: "KeyE",
};
export const P2_KEYS = {
  left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", down: "ArrowDown",
  light: "KeyK", heavy: "KeyL", special: "Semicolon", block: "ArrowDown", dash: "KeyM",
};

export function makeKeyboard() {
  const down = new Set();
  const pressed = new Set();
  const onDown = (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) e.preventDefault();
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
  };
  const onUp = (e) => down.delete(e.code);
  window.addEventListener("keydown", onDown);
  window.addEventListener("keyup", onUp);
  return {
    isDown: (code) => down.has(code),
    wasPressed: (code) => pressed.has(code),
    endFrame: () => pressed.clear(),
    dispose: () => { window.removeEventListener("keydown", onDown); window.removeEventListener("keyup", onUp); },
  };
}

export function readPlayerInput(kb, keys) {
  return {
    left: kb.isDown(keys.left), right: kb.isDown(keys.right),
    jump: kb.wasPressed(keys.jump), down: kb.isDown(keys.down),
    block: kb.isDown(keys.block) && !kb.isDown(keys.light) && !kb.isDown(keys.heavy),
    light: kb.wasPressed(keys.light), heavy: kb.wasPressed(keys.heavy),
    special: kb.wasPressed(keys.special), dash: kb.isDown(keys.dash),
  };
}

export const EMPTY_INPUT = Object.freeze({
  left: false, right: false, jump: false, down: false, block: false,
  light: false, heavy: false, special: false, dash: false,
});
