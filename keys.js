// Keyboard bindings. A key is stored as a name: a letter or digit by what is printed on it, anything else by its position.
export const Keys = {
  // three lanes for Easy and Medium, five for Hard and Expert, and star power for both
  fresh: () => ({ 3: ['a', 's', 'j'], 5: ['a', 's', 'd', 'j', 'k'], star: 'Space' }),
  names: { 3: ['Left lane', 'Middle lane', 'Right lane'], 5: ['Lane 1', 'Lane 2', 'Lane 3', 'Lane 4', 'Lane 5'] },
  name(e) {
    // works with Shift, Caps Lock, AZERTY and non-Latin layouts
    if (/^[a-z]$/i.test(e.key)) return e.key.toLowerCase();
    const m = /^(?:Key([A-Z])|Digit(\d))$/.exec(e.code);
    return m ? (m[1] || m[2]).toLowerCase() : e.code || e.key;
  },
  label(k) {
    const L = {
      Space: 'Space',
      ArrowLeft: '←',
      ArrowRight: '→',
      ArrowUp: '↑',
      ArrowDown: '↓',
      Semicolon: ';',
      Quote: "'",
      Comma: ',',
      Period: '.',
      Slash: '/',
      Backslash: '\\',
      BracketLeft: '[',
      BracketRight: ']',
      Minus: '-',
      Equal: '=',
      Backquote: '`',
    };
    return (
      L[k] ||
      (k.length === 1
        ? k.toUpperCase()
        : k
            .replace(/^Numpad(\d)$/, 'Num $1')
            .replace(/^(Shift|Control|Alt)(Left|Right)$/, '$2 $1')
            .replace(/([a-z])([A-Z])/g, '$1 $2'))
    );
  },
  allowed: (k) => !!k && !/^(Escape|Tab|Enter|NumpadEnter|Meta.*|F\d+|CapsLock|Dead|Unidentified|ContextMenu)$/.test(k),
  clean(v) {
    // also upgrades the older [left, middle, right, star] form
    const d = Keys.fresh(),
      ok = (a, n) =>
        Array.isArray(a) &&
        a.length === n &&
        new Set(a).size === n &&
        a.every((k) => typeof k === 'string' && Keys.allowed(k));
    if (ok(v, 4)) {
      d[3] = v.slice(0, 3);
      d.star = v[3];
      if (d[5].includes(d.star)) d[5][d[5].indexOf(d.star)] = ['Space', 'l', ';'].find((k) => k !== d.star);
      return d;
    }
    return v && ok(v[3], 3) && ok(v[5], 5) && ok([v.star], 1) && ![...v[3], ...v[5]].includes(v.star)
      ? { 3: [...v[3]], 5: [...v[5]], star: v.star }
      : d;
  },
  set(b, group, i, k) {
    // returns a message; a key already in use swaps places
    if (group === 'star') {
      const was = b.star;
      b.star = k;
      for (const g of [3, 5]) {
        const n = b[g].indexOf(k);
        if (n >= 0) b[g][n] = was;
      }
      return '';
    }
    if (k === b.star) return 'That key is star power. Change star power first.';
    const n = b[group].indexOf(k);
    if (n >= 0) b[group][n] = b[group][i];
    b[group][i] = k;
    return n >= 0 && n !== i ? `Swapped with ${Keys.names[group][n].toLowerCase()}.` : '';
  },
};
