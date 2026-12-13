// → ii_state.md#file
// @role: InputState — THE ONE canonical pointer. finalPointer is computed the same way every time so nothing has to decide for itself which pointer is the real one
export const InputState = {
  mouseX: 0, mouseY: 0,
  isPointerDown: false, pointerButton: 0,
  isHolding: false, holdTime: 0,
  touchCount: 0,
  spDrag: false, zmDrag: false,
  panPadActive: false, panPadDir: { x: 0, y: 0 }, panPadPower: 0,
  panLocked: false,    // → ii_state.md#inputstate

  finalPointerX: 0, finalPointerY: 0
};
