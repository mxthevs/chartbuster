// @ts-check

/**
 * An element of index.html. The type tells the type checker what it is, and is
 * checked here too.
 *
 * @template {HTMLElement} [T=HTMLElement] Default is `HTMLElement`
 * @param {string} id
 * @param {new () => T} [type] Such as HTMLButtonElement.
 * @returns {T}
 */
export function $(id, type) {
  const found = document.getElementById(id);
  if (!(found instanceof (type ?? HTMLElement))) throw new Error(`index.html has no such element: ${id}`);
  return /** @type {T} */ (found);
}

/**
 * The button that an event happened on, if any.
 *
 * @param {Event} event
 */
export function clickedButton({ target }) {
  return target instanceof Element ? target.closest('button') : null;
}
