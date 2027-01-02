// 介面：一疊 widget，最上層有 key() 的收按鍵。選單、對話都用 await 依序寫。
const UI = [];
const topWidget = () => UI.findLast(w => w.key);
function addUI(w) { UI.push(w); return () => { const i = UI.indexOf(w); if (i >= 0) UI.splice(i, 1); }; }
const panel = draw => addUI({ draw });

let skipWait = null, paused = false;
let waitGen = 0; // cleanUp() 會加 1：之前開始的等待全部作廢，中止的戰鬥或劇情才不會過一會兒又往下跑
function wait(ms, skippable) {
  return new Promise(res => {
    const gen = waitGen, done = () => { clearTimeout(t); if (skipWait === done) skipWait = null; if (gen === waitGen) res(); };
    const t = setTimeout(function end() { if (paused) setTimeout(end, 100); else done(); }, ms);
    if (skippable) skipWait = done;
  });
}

const FX = { fade: 0, target: 0, shake: 0, pic: null };
async function fade(v) { FX.target = v; await wait(280); FX.fade = v; }

// 清單選單；回傳索引，取消回傳 -1。項目 { t 文字, r 右側文字, off 不可選 }
function list({ x, y, w, rows = 8, items, idx = 0, cancel = true, title, onMove }) {
  if (!items.length) return Promise.resolve(-1); // 沒有東西可選，等於取消
  return new Promise(res => {
    let i = Math.min(idx, items.length - 1), top = 0;
    const n = Math.min(rows, items.length), h = n * 22 + 20 + (title ? 22 : 0);
    const mv = d => { sfx('move'); i = (i + d + items.length) % items.length; onMove && onMove(i); };
    const end = v => { close(); res(v); };
    const rowAt = (mx, my) => { const j = Math.floor((my - y - 9 - (title ? 22 : 0)) / 22); return mx >= x && mx < x + w && j >= 0 && j < n ? top + j : -1; };
    const close = addUI({
      hover(mx, my) { const j = rowAt(mx, my); if (j >= 0 && j !== i) { i = j; onMove && onMove(i); } return j >= 0; },
      click(mx, my) { if (this.hover(mx, my)) this.key('ok'); },
      key(k) {
        if (k === 'up') mv(-1);
        else if (k === 'down') mv(1);
        else if (k === 'ok') { if (!items[i].off) { sfx('ok'); end(i); } }
        else if (k === 'no' && cancel) { sfx('no'); end(-1); }
      },
      draw(time) {
        top = Math.max(Math.min(top, i), i - n + 1);
        win(x, y, w, h);
        let yy = y + 9;
        if (title) { fitText(title, x + 14, yy, w - 28, '#f8d848'); yy += 22; }
        for (let j = 0; j < n; j++) {
          const it = items[top + j], col = it.off || it.dim ? '#8080a0' : it.color || '#fff';
          if (it.icon) it.icon(x + 28, yy + j * 22 + 1);
          const tx = it.icon ? 50 : 28, rw = it.r !== undefined ? Math.min(textW(it.r), (w - tx) * .6) : 0;
          fitText(it.t ?? it, x + tx, yy + j * 22, w - tx - 14 - (rw && rw + 8), col);
          if (rw) fitText(it.r, x + w - 14 - rw, yy + j * 22, rw, col);
          if (top + j === i) text('►', x + 10 + (Math.sin(time * 8) > 0 ? 1 : 0), yy + j * 22, '#f8d848');
        }
        if (top > 0) text('▲', x + w - 12, y + 2, '#f8d848');
        if (top + n < items.length) text('▼', x + w - 12, y + h - 20, '#f8d848');
      },
    });
    onMove && onMove(i);
  });
}

const fillName = s => s.replaceAll('{名}', G ? G.name : '');
// 太長的字壓窄到 max 寬（英文介面常用）
function fitText(s, x, y, max, color) {
  const w = textW(s);
  if (w <= max) return text(s, x, y, color);
  uctx.save(); uctx.translate(x, 0); uctx.scale(max / w, 1); text(s, 0, y, color); uctx.restore();
}
// 翻譯後裁切到 max 寬
function cut(s, max, tail = '') { s = tr(String(s)); if (textW(s) <= max) return s; while (textW(s + tail) > max) s = s.slice(0, -1); return s.trim() + tail; }
// 對話框：打字機效果、自動分頁；有 opts 時最後一頁跳出選項並回傳索引
function say(name, msg, opts) {
  return new Promise(res => {
    const lines = wrap(fillName(tr(msg)), 392), label = name && fillName(tr(name));
    let page = 0, n = 0, asking = false;
    const cur = () => lines.slice(page * 3, page * 3 + 3), len = () => cur().join('').length, last = () => (page + 1) * 3 >= lines.length;
    backlog.push([label, lines.join('')]); if (backlog.length > 60) backlog.shift();
    const close = addUI({
      async key(k) {
        if (k !== 'ok' && k !== 'no' || asking) return;
        if (n < len()) { n = len(); return; }
        if (!last()) { page++; n = 0; return; }
        if (!opts) { close(); res(0); }
      },
      draw(time, dt) {
        if (held.includes('no') && held.ff > .5 && !(opts && last())) { n = len(); if (last()) { close(); res(0); return; } page++; n = 0; }
        n = Math.min(len(), n + dt * [25, 45, 90, 9999][CFG.text]);
        win(16, 252, 448, 94);
        if (label) { const w = textW(label) + 24; win(24, 228, w, 30); text(label, 36, 233, '#f8d848'); }
        let left = Math.floor(n);
        cur().forEach((l, j) => { text(l.slice(0, left), 34, 264 + j * 24); left = Math.max(0, left - l.length); });
        if (n >= len() && !(opts && last()) && Math.sin(time * 6) > 0) text('▼', 436, 322, '#f8d848');
        if (n >= len() && opts && last() && !asking) {
          asking = true;
          const w = Math.min(460, Math.max(...opts.map(o => textW(fillName(tr(o))))) + 48);
          list({ x: 464 - w, y: 246 - (opts.length * 22 + 20), w, items: opts.map(o => fillName(tr(o))), cancel: false }).then(i => { close(); res(i); });
        }
      },
    });
  });
}
const tell = msg => say('', msg);

// 輸入：用 e.code 判斷，中文輸入法開著也能操作
const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Enter: 'ok', KeyE: 'ok', Space: 'ok', KeyZ: 'ok', NumpadEnter: 'ok', Escape: 'no', KeyX: 'no', Backspace: 'no' };
// 自訂按鍵（CFG.keys = { 動作: e.code }）優先，預設鍵仍然可用
const keyOf = code => Object.keys(CFG.keys).find(a => CFG.keys[a] === code) || KEYS[code];
let keyCatcher = null;
function togglePause() {
  if (mode === 'title') return;
  if (paused) return;
  paused = true; held.length = 0;
  const close = addUI({ draw() { uctx.fillStyle = '#000000a0'; uctx.fillRect(-UX, 0, UW, UH); win(150, 140, 180, 70); textC('暫停中', 240, 150, '#f8d848', 32); textC('按確定繼續', 240, 184); }, key(k) { if (k === 'ok' || k === 'no') { close(); paused = false; } } });
}
const held = [];
function press(k) { // 鍵盤與手把共用
  if (!held.includes(k) && k !== 'ok') { held.push(k); if (k === 'no') held.ff = 0; }
  if (skipWait && k === 'ok' && !paused) return skipWait();
  onKey(k);
}
const release = k => { const i = held.indexOf(k); if (i >= 0) held.splice(i, 1); };
// 標準手把：十字鍵或左搖桿、A 確定、B 取消、Start 暫停
const padOld = {};
function pollPad() {
  const p = typeof navigator !== 'undefined' && navigator.getGamepads && [...navigator.getGamepads()].find(Boolean);
  if (!p) return;
  const b = i => p.buttons[i] && p.buttons[i].pressed, now = { up: b(12) || p.axes[1] < -.5, down: b(13) || p.axes[1] > .5, left: b(14) || p.axes[0] < -.5, right: b(15) || p.axes[0] > .5, ok: b(0), no: b(1), pause: b(9) };
  for (const k in now) { if (now[k] && !padOld[k]) k === 'pause' ? togglePause() : press(k); if (!now[k] && padOld[k]) release(k); padOld[k] = now[k]; }
}
// 滑鼠：左鍵確定或選擇、右鍵取消或開選單、滾輪上下。只操作介面，走路用鍵盤
function initMouse() {
  const el = document.getElementById('game'), pos = e => { const b = el.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * UW - UX, (e.clientY - b.top) / b.height * UH]; };
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('pointerdown', e => {
    audioStart();
    if (keyCatcher || e.button > 2 || e.button === 1) return;
    const w = topWidget();
    if (e.button === 2) return onKey('no');
    if (skipWait && !paused) return skipWait();
    if (w && w.click) return w.click(...pos(e));
    onKey('ok');
  });
  el.addEventListener('pointermove', e => { const w = topWidget(), on = w && w.hover && w.hover(...pos(e)); el.style.cursor = on ? 'pointer' : 'default'; });
  el.addEventListener('wheel', e => { e.preventDefault(); const w = topWidget(); if (w) w.key(e.deltaY < 0 ? 'up' : 'down'); }, { passive: false });
}
function initInput() {
  initMouse();
  addEventListener('keydown', e => {
    if (e.target.id === 'name' || e.ctrlKey || e.altKey || e.metaKey) return;
    audioStart();
    if (keyCatcher) { e.preventDefault(); return keyCatcher(e.code); }
    if (e.code === 'KeyP' && !e.repeat) return togglePause();
    if (e.code === 'KeyM' && mode === 'world') { CFG.mini = CFG.mini ? 0 : 1; saveCfg(); return; }
    const k = keyOf(e.code);
    if (!k) return;
    e.preventDefault();
    const dir = k !== 'ok' && k !== 'no';
    if (e.repeat && !(dir && topWidget())) return;
    press(k);
  });
  addEventListener('keyup', e => { release(keyOf(e.code)); });
  addEventListener('blur', () => { held.length = 0; if (mode !== 'title' && !topWidget() && !document.hasFocus()) togglePause(); });
}

function askName() {
  return new Promise(res => {
    const el = document.getElementById('name');
    const zh = CFG.lang === 'zh', max = zh ? 6 : 10, def = zh ? '阿新' : 'Alex'; // 英文字只有半形寬
    el.maxLength = max; el.value = def; el.style.display = 'block'; el.focus(); el.select();
    const off = panel(() => { win(110, 120, 260, 120); textC('請輸入主角姓名', 240, 138, '#f8d848'); textC(`最多 ${max} 個字，按 Enter 確定`, 240, 212, '#a0a0c8'); });
    const offKey = addUI({ draw() { win(180, 246, 120, 34); textC('確定', 240, 254); }, key() {}, hover: (x, y) => x > 180 && x < 300 && y > 246 && y < 280, click(x, y) { if (this.hover(x, y)) done(); } });
    const done = () => { const v = el.value.trim().slice(0, max) || def; el.onkeydown = null; el.style.display = 'none'; el.blur(); off(); offKey(); res(v); };
    el.onkeydown = e => {
      if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
      e.preventDefault(); e.stopPropagation(); done();
    };
  });
}
