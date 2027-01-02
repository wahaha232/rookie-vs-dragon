// 畫面底層（16:9，1280x720）：世界畫布 427x240（放大 3 倍）＋介面畫布 640x360（放大 2 倍）＋點陣文字
// 選單、對話與戰鬥以中央 480x360 為座標範圍；UX、BX 是左右多出來的寬度（介面、世界座標）
const W = 427, H = 240, UW = 640, UH = 360, UX = 80, BX = 53, TILE = 16;
let scr, wctx, uctx;

function mkCtx(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingEnabled = false;
  return x;
}
function initGfx() {
  scr = document.getElementById('game').getContext('2d');
  scr.imageSmoothingEnabled = false;
  wctx = mkCtx(W, H);
  uctx = mkCtx(UW, UH); uctx.translate(UX, 0);
}

// 點陣字：16 像素的 GNU Unifont（data/font.js），size 只能是 16 的倍數，放大才會清晰
const glyphs = new Map(), fontAt = new Map(FONT.flatMap((f, n) => [...f[1]].map((ch, i) => [ch, [n, i]]))), fontBits = [];
function glyph(ch, color, size) {
  const key = ch + color + size;
  let g = glyphs.get(key);
  if (g) return g;
  const c = mkCtx(size + 6, size + 6), at = fontAt.get(ch), k = size / 16;
  c.fillStyle = color;
  if (at) {
    const [n, i] = at, w = FONT[n][0], b = fontBits[n] ||= atob(FONT[n][2]), wide = w / 8;
    for (let y = 0; y < 16; y++) for (let x = 0; x < w; x++) if (b.charCodeAt((i * 16 + y) * wide + (x >> 3)) >> (7 - x % 8) & 1) c.fillRect(1 + x * k, y * k + (k > 1 ? 0 : 2), k + (k > 1), k); // 放大的字加粗 1 點，才夠醒目
    g = { c: c.canvas, w: w * k };
  } else { // 沒收錄的字（玩家自己取的名字）改用系統字型，去掉反鋸齒
    c.font = `${size}px MingLiU, "Microsoft JhengHei", monospace`;
    c.textBaseline = 'middle';
    c.fillText(ch, 1, size / 2 + 2);
    const im = c.getImageData(0, 0, size + 6, size + 6);
    for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 95 ? 255 : 0;
    c.putImageData(im, 0, 0);
    g = { c: c.canvas, w: Math.round(c.measureText(ch).width) };
  }
  glyphs.set(key, g);
  return g;
}
function textW(s, size = 16) { let w = 0; for (const ch of tr(String(s))) w += glyph(ch, '#fff', size).w; return w; }
function text(s, x, y, color = '#fff', size = 16, shadow = '#000') {
  let cx = Math.round(x);
  y = Math.round(y);
  for (const ch of tr(String(s))) {
    const g = glyph(ch, color, size);
    if (shadow) uctx.drawImage(glyph(ch, shadow, size).c, cx + 1, y + 1);
    uctx.drawImage(g.c, cx, y);
    cx += g.w;
  }
}
function textC(s, x, y, color, size) { text(s, x - textW(s, size) / 2, y, color, size); }
function textR(s, x, y, color, size) { s = String(s); text(s, x - textW(s, size), y, color, size); }

function wrap(s, width) {
  const out = [];
  for (const para of tr(s).split('\n')) {
    let line = '', w = 0;
    for (const ch of para) {
      const cw = glyph(ch, '#fff', 16).w;
      if (w + cw > width && ch.charCodeAt(0) < 0x3000) { // 英文在空白處換行
        if (ch === ' ') { out.push(line); line = ''; w = 0; continue; }
        const at = line.lastIndexOf(' ');
        if (at > 0) { out.push(line.slice(0, at)); line = line.slice(at + 1); w = textW(line); }
      }
      if (w + cw > width && !'，。！？、」』）…：；'.includes(ch)) { out.push(line); line = ''; w = 0; }
      line += ch; w += cw;
    }
    out.push(line);
  }
  return out;
}

// 最後一行只剩一兩個字時，縮窄一點重新換行
function wrapTidy(s, width) {
  const first = wrap(s, width);
  for (let w = width, l = first; w > width / 2; w -= 8, l = wrap(s, w)) if (l.length < 2 || [...l.at(-1)].length > 2) return l;
  return first;
}
// 經典 RPG 視窗
function win(x, y, w, h) {
  uctx.fillStyle = '#000'; uctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  uctx.fillStyle = '#fff'; uctx.fillRect(x + 3, y + 2, w - 6, h - 4); uctx.fillRect(x + 2, y + 3, w - 4, h - 6);
  uctx.fillStyle = '#101038'; uctx.fillRect(x + 5, y + 4, w - 10, h - 8); uctx.fillRect(x + 4, y + 5, w - 8, h - 10);
}
function bar(x, y, w, v, max, color) {
  uctx.fillStyle = '#000'; uctx.fillRect(x, y, w, 6);
  uctx.fillStyle = '#404068'; uctx.fillRect(x + 1, y + 1, w - 2, 4);
  uctx.fillStyle = color; uctx.fillRect(x + 1, y + 1, Math.ceil((w - 2) * Math.max(0, v) / max), 4);
}

// 像素繪圖緩衝：怪物都用它畫，不需要任何圖檔
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.d[y * this.w + x] = typeof c === 'function' ? c(x, y) : c;
  }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.d[y * this.w + x]; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  // 立體方塊：上左亮、下右暗
  box(x, y, w, h, [dk, md, lt]) {
    this.rect(x, y, w, h, md); this.rect(x, y, w, 2, lt); this.rect(x, y, 2, h, lt);
    this.rect(x, y + h - 2, w, 2, dk); this.rect(x + w - 2, y, 2, h, dk);
  }
  // 橢圓；ramp 由暗到亮，左上打光並以 Bayer 抖色
  ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) continue;
      if (typeof ramp === 'string') { this.set(x, y, ramp); continue; }
      const l = (1 - (nx * .55 + ny * .75)) / 2 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5) * .16;
      this.set(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))]);
    }
  }
  poly(pts, c) {
    const ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
        if ((y0 <= y + .5) !== (y1 <= y + .5)) xs.push(x0 + (y + .5 - y0) * (x1 - x0) / (y1 - y0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.set(x, y, c);
    }
  }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, c);
  }
  mirror() { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w / 2; x++) this.d[y * this.w + this.w - 1 - x] = this.d[y * this.w + x]; }
  outline(c) {
    const o = this.d.slice();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) o[y * this.w + x] = c;
    this.d = o;
  }
  canvas() {
    const c = mkCtx(this.w, this.h);
    this.d.forEach((v, i) => { if (v) { c.fillStyle = v; c.fillRect(i % this.w, Math.floor(i / this.w), 1, 1); } });
    return c.canvas;
  }
}
