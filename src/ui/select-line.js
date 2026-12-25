// @ts-check

/**
 * Selects one line in a text box, and brings it into view.
 *
 * @param {HTMLTextAreaElement} box
 * @param {number} line From 1.
 * @param {{ lineHeight: number; above: number }} layout In pixels. above: how
 *   much to show before the end of the line.
 */
export function selectLine(box, line, { lineHeight, above }) {
  const lines = box.value.split('\n');
  const number = Math.min(line, lines.length);
  const start = lines.slice(0, number - 1).reduce((sum, { length }) => sum + length + 1, 0);
  box.focus();
  box.setSelectionRange(start, start + lines[number - 1].length);
  box.scrollTop = Math.max(0, number * lineHeight - above);
}
