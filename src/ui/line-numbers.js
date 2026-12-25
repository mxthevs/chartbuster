// @ts-check

/**
 * Shows a number beside each line of a text box. The box has to be in an
 * element with the class "numbered", and its lines must not wrap.
 *
 * @param {HTMLTextAreaElement} box
 * @returns {(badLine?: number) => void} Counts the lines again, and marks the
 *   one with a mistake. Call it after every change of the text.
 */
export function addLineNumbers(box) {
  const column = document.createElement('div');
  const numbers = document.createElement('pre');
  column.className = 'numbers';
  column.ariaHidden = 'true'; // a screen reader would read them all before the text
  column.append(numbers);
  box.before(column);
  const follow = () => {
    numbers.style.transform = `translateY(${-box.scrollTop}px)`;
  };
  box.addEventListener('scroll', follow, { passive: true });
  let shown = '';
  return (badLine = 0) => {
    const count = box.value.split('\n').length;
    const lines = Array.from({ length: count }, (_, index) => {
      const line = index + 1;
      return line === badLine ? `<b>${line}</b>` : line;
    });
    const html = lines.join('\n');
    if (html !== shown) numbers.innerHTML = html;
    shown = html;
    box.parentElement?.style.setProperty('--digits', String(Math.max(2, String(count).length)));
    follow();
  };
}
