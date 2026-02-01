export function createKeyboard() {
  const state = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false,
  };

  function setKey(code, pressed) {
    switch (code) {
      case "KeyW":
        state.forward = pressed;
        break;
      case "KeyS":
        state.backward = pressed;
        break;
      case "KeyA":
        state.left = pressed;
        break;
      case "KeyD":
        state.right = pressed;
        break;
      case "Space":
        state.up = pressed;
        break;
      case "ShiftLeft":
      case "ShiftRight":
        state.down = pressed;
        break;
      default:
        break;
    }
  }

  window.addEventListener("keydown", (event) => setKey(event.code, true));
  window.addEventListener("keyup", (event) => setKey(event.code, false));

  return state;
}
