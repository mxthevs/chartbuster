// @ts-check
// Which lanes the player holds down, and the touches and mouse that do it. The keys are in screens/play/keyboard.js.

/**
 * @typedef {object} InputHandlers
 * @property {(lane: number, timeStamp: number) => void} tap TimeStamp: when it
 *   happened, as in performance.now().
 * @property {(lane: number) => void} release
 * @property {() => void} power
 * @property {(keyboard: boolean) => void} device Tells whether the player uses
 *   a keyboard, each time they do something.
 */

export class LaneInput {
  /**
   * The lane that each pointer and each key holds down.
   *
   * @type {Map<number | string, number>}
   */
  down = new Map();

  /** @param {InputHandlers} handlers */
  constructor(handlers) {
    this.handlers = handlers;
  }

  /** @param {number} lane */
  isHeld = (lane) => {
    for (const held of this.down.values()) if (held === lane) return true;
    return false;
  };

  /** Forgets what is held down. */
  clear() {
    this.down.clear();
  }

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {(x: number, y: number) => number | null} laneAt Null: that is where
   *   star power starts.
   */
  listenToPointers(canvas, laneAt) {
    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (event.pointerType === 'touch') this.handlers.device(false);
      const { left, top } = canvas.getBoundingClientRect();
      const lane = laneAt(event.clientX - left, event.clientY - top);
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // the finger is up already
      }
      if (lane == null) this.handlers.power();
      else this.press(event.pointerId, lane, event.timeStamp);
    });
    for (const end of /** @type {const} */ (['pointerup', 'pointercancel', 'lostpointercapture'])) {
      canvas.addEventListener(end, (event) => this.lift(event.pointerId));
    }
    // no scrolling, zooming or menu
    canvas.addEventListener('touchstart', (event) => event.preventDefault(), { passive: false });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  /**
   * @param {number | string} id Of the pointer or the key.
   * @param {number} lane
   * @param {number} timeStamp
   */
  press(id, lane, timeStamp) {
    this.down.set(id, lane);
    this.handlers.tap(lane, timeStamp);
  }

  /** @param {number | string} id */
  lift(id) {
    const lane = this.down.get(id);
    if (lane == null) return;
    this.down.delete(id);
    if (!this.isHeld(lane)) this.handlers.release(lane);
  }
}
