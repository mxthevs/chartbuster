// @ts-check

/** How long the button says what happened, in milliseconds. */
const SHOWN = 1400;

/**
 * Copies text, and says on the button whether that worked.
 *
 * @param {HTMLElement} button
 * @param {string} text
 */
export async function copyText(button, text) {
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Copying is blocked here';
  }
  await new Promise((done) => setTimeout(done, SHOWN));
  button.textContent = label;
}
