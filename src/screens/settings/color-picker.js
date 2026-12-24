// Colour picker, the same on every system. It opens inside the page, so the preview stays in sight.
// new Picker(host, { value, name, swatches, change(hex), close(focus) })
export class Picker {
  constructor(host, o) {
    Object.assign(this, { host, o, was: o.value, h: 0, s: 0, v: 0 });
    const $ = (this.$ = (c) => host.querySelector(c));
    host.className = 'picker';
    host.innerHTML = `<div class="sv" tabindex="0" role="slider" aria-label="Strength and brightness. Arrow keys move, Shift moves further." aria-valuemin="0" aria-valuemax="100"><i></i></div>
      <input type="range" class="hue" id="pk-hue" min="0" max="359" step="1" aria-label="Hue">
      <div class="hexrow"><i class="now"></i><label for="pk-hex">Hex</label><input type="text" id="pk-hex" class="hex" maxlength="24" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-describedby="pk-msg"><button class="back">Put back</button><button class="done">Done</button></div>
      <p class="pmsg" id="pk-msg" role="status"></p><div class="sws"><span>In this look</span>${o.swatches.map((c) => `<button data-c="${c}" style="background:${c}" aria-label="Use ${c}"></button>`).join('')}</div>`;
    const sv = $('.sv');
    const at = (e) => {
      const r = sv.getBoundingClientRect();
      const k = (x) => Math.max(0, Math.min(1, x));
      this.s = k((e.clientX - r.left) / r.width);
      this.v = 1 - k((e.clientY - r.top) / r.height);
      this.emit();
    };
    sv.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault();
      sv.focus();
      try {
        sv.setPointerCapture(e.pointerId);
      } catch {}
      this.drag = e.pointerId;
      at(e);
    });
    sv.addEventListener('pointermove', (e) => {
      if (this.drag === e.pointerId) at(e);
    });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      sv.addEventListener(n, () => (this.drag = null));
    }
    sv.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!d) return;
      e.preventDefault();
      const st = e.shiftKey ? 0.1 : 0.01;
      this.s = Math.max(0, Math.min(1, this.s + d[0] * st));
      this.v = Math.max(0, Math.min(1, this.v + d[1] * st));
      this.emit();
    });
    $('.hue').oninput = (e) => {
      this.h = +e.target.value;
      this.emit();
    };
    const hex = $('.hex');
    hex.oninput = () => {
      const c = Picker.hex(hex.value);
      this.say(
        c || /^#?[0-9a-f]{0,5}$/i.test(hex.value.trim())
          ? ''
          : 'Use 3 or 6 of the digits 0 to 9 and A to F, like #23b551.',
      );
      if (c) this.take(c, true);
    };
    hex.onblur = () => {
      hex.value = this.value;
      this.say('');
    };
    host.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      e.preventDefault();
      if (b.dataset.c) this.take(b.dataset.c);
      else if (b.className === 'back') this.take(this.was);
      else this.o.close(true);
    });
    host.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        this.take(this.was);
        this.o.close(true);
      } else if (e.key === 'Enter' && e.target === hex) {
        e.preventDefault();
        if (Picker.hex(hex.value)) this.o.close(true);
        else this.say('That is not a hex colour yet. It should look like #23b551.');
      }
    });
    this.read(o.value);
    this.value = o.value;
    this.paint();
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      hex.focus({ preventScroll: true });
      hex.select();
    } // ready to type or paste; on a phone this would open the keyboard
    host.scrollIntoView({ block: 'nearest' });
  }
  static hex(s) {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s.trim());
    return m ? '#' + (m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]).toLowerCase() : null;
  }
  static toHex(h, s, v) {
    return (
      '#' +
      [5, 3, 1]
        .map((n) => {
          const k = (n + h / 60) % 6;
          return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))))
            .toString(16)
            .padStart(2, '0');
        })
        .join('')
    );
  }
  read(c) {
    // greys keep the last hue, and black the last strength, so the handles do not jump
    const n = parseInt(c.slice(1), 16);
    const r = (n >> 16) / 255;
    const g = ((n >> 8) & 255) / 255;
    const b = (n & 255) / 255;
    const v = Math.max(r, g, b);
    const d = v - Math.min(r, g, b);
    this.v = v;
    if (v) this.s = d / v;
    if (d) this.h = 60 * (v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4);
  }
  take(c, typing) {
    this.read(c);
    this.value = c;
    this.paint(typing);
    this.o.change(c);
  }
  emit() {
    this.value = Picker.toHex(this.h, this.s, this.v);
    this.say('');
    this.paint();
    this.o.change(this.value);
  }
  say(t) {
    this.$('.pmsg').textContent = t;
  }
  paint(typing) {
    const sv = this.$('.sv');
    const i = sv.firstElementChild;
    sv.style.setProperty('--hue', `hsl(${this.h} 100% 50%)`);
    i.style.left = this.s * 100 + '%';
    i.style.top = (1 - this.v) * 100 + '%';
    i.style.background = this.value;
    sv.setAttribute('aria-valuenow', Math.round(this.v * 100));
    sv.setAttribute('aria-valuetext', `Strength ${Math.round(this.s * 100)}%, brightness ${Math.round(this.v * 100)}%`);
    this.$('.hue').value = Math.min(359, Math.round(this.h));
    this.$('.now').style.background = `linear-gradient(90deg, ${this.was} 50%, ${this.value} 50%)`;
    if (!typing) this.$('.hex').value = this.value;
  }
}
