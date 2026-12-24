// @ts-check
import { keyName } from '../../config/keys.js';

/** @import {LaneInput} from '../../ui/lane-input.js' */

/**
 * Lets the player use a keyboard.
 *
 * @param {LaneInput} input
 * @param {() => { lanes: string[]; star: string } | null} bindings Null: the
 *   keys are not for the game now.
 */
export function listenToKeys(input, bindings) {
  addEventListener('keydown', (event) => {
    const keys = bindings();
    if (!keys || (event.ctrlKey && !/^Control/.test(event.code)) || event.metaKey) return;
    const name = keyName(event);
    const lane = keys.lanes.indexOf(name);
    if (lane < 0 && name !== keys.star) return;
    event.preventDefault();
    if (event.repeat) return;
    input.handlers.device(true);
    if (name === keys.star) input.handlers.power();
    else input.press(event.code, lane, event.timeStamp);
  });
  addEventListener('keyup', (event) => input.lift(event.code));
}
