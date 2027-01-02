// 地圖探索：格子移動、碰撞、互動、觸發點、場景切換（地圖怪物在 foes.js）
let mode = 'title', busy = false, pendingSave = false; // pendingSave：這段劇情結束後自動存檔
const P = { ox: 0, oy: 0, t: 1, steps: 0, fx: 0, fy: 0, fox: 0, foy: 0, fdir: 'down' }; // 主角移動動畫與跟隨夥伴
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const baked = {};
const curMap = () => MAPS[G.map];
const anyCond = str => str.split(' | ').some(s => cond(s));
const visible = o => !o.when || anyCond(o.when);
const objAt = (x, y) => curMap().objs.find(o => o.x === x && o.y === y && visible(o));
const objDir = {}; // NPC 被搭話後暫時面向玩家

const gateOpen = () => cond('m5>=2');
function solidAt(map, x, y) {
  const ch = tileAt(map, x, y);
  if (ch === 'H') return !gateOpen();
  return !!TILES[ch].solid || map.objs.some(o => o.x === x && o.y === y && visible(o));
}

// 劇情、戰鬥或選單中途出錯：收掉開著的視窗，戰鬥直接結束回到地圖，讓玩家可以繼續
function cleanUp() {
  waitGen++; UI.length = 0; keyCatcher = null; paused = false; FX.fade = FX.target = 0; FX.pic = null; FX.song = '';
  if (!B) return;
  B = null; mode = 'world';
  for (const m of G.party) if (m.hp <= 0) m.hp = 1;
  resetFoes(); grace = 2.5; // 剛才碰到的怪物先離開，避免馬上又出錯
}
// 執行一段劇情；期間不能走動
async function run(ev, arg) {
  if (busy) return;
  busy = true; held.length = 0;
  if (ev === 'bossfight') saveGame(AUTO); // Boss 前的檢查點
  try {
    try { await (STORY[ev] ? STORY[ev](arg) : talk(ev)); checkAchievements(); } catch (e) { console.error(e); cleanUp(); pendingSave = false; /* 劇情只做到一半，不蓋掉上一次的自動存檔 */ await tell('（程式發生例外：' + e.message + '）'); }
    if (pendingSave && mode === 'world') { pendingSave = false; toast(saveGame(AUTO) ? '已自動存檔' : '自動存檔失敗！請到「存檔」匯出備份'); }
  } finally { // 就算錯誤提示也失敗，仍然要能繼續操作
    busy = false; held.length = 0;
    grace = Math.max(grace, .6);
  }
}

function placePlayer(map, x, y, dir) {
  Object.assign(G, { map, x, y, dir });
  Object.assign(P, { ox: x, oy: y, t: 1, fx: x, fy: y, fox: x, foy: y, fdir: dir });
  for (const k in objDir) delete objDir[k];
  resetFoes(); reveal();
}
// 已探索區域：每列一個位元遮罩
function reveal() {
  const h = curMap().rows.length, s = G.seen[G.map] ||= Array(h).fill(0);
  for (let y = Math.max(0, G.y - 4); y <= Math.min(h - 1, G.y + 4); y++) for (let x = Math.max(0, G.x - 5); x <= G.x + 5; x++) s[y] |= 1 << x;
}
const isSeen = (map, x, y) => !!(G.seen[map] && G.seen[map][y] & 1 << x);
async function gotoMap(map) {
  await fade(1);
  const [x, y, dir] = MAPS[map].spawn;
  placePlayer(map, x, y, dir);
  G.spawn = { map, x, y, dir }; pendingSave = true;
  await fade(0);
}
async function respawn() {
  await fade(1);
  healAll();
  const s = G.spawn;
  placePlayer(s.map, s.x, s.y, s.dir);
  mode = 'world';
  await fade(0);
}

function tryMove(d) {
  G.dir = d;
  const nx = G.x + DIRS[d][0], ny = G.y + DIRS[d][1];
  if (solidAt(curMap(), nx, ny)) { if (tileAt(curMap(), nx, ny) === 'E') run('elevator'); return; }
  Object.assign(P, { fox: P.fx, foy: P.fy, fx: G.x, fy: G.y, ox: G.x, oy: G.y, t: 0 });
  P.fdir = P.fx > P.fox ? 'right' : P.fx < P.fox ? 'left' : P.fy > P.foy ? 'down' : P.fy < P.foy ? 'up' : P.fdir;
  G.x = nx; G.y = ny;
}
function onStep() {
  P.steps++; reveal();
  const m = curMap();
  const trig = (m.triggers || []).find(t => G.x >= t.x && G.x < t.x + t.w && G.y >= t.y && G.y < t.y + t.h && visible(t));
  if (trig) return run(trig.ev);
}

function interact() {
  const [dx, dy] = DIRS[G.dir], m = curMap();
  let x = G.x + dx, y = G.y + dy;
  if (TILES[tileAt(m, x, y)].counter && !objAt(x, y)) { x += dx; y += dy; } // 隔著櫃台說話
  const o = objAt(x, y) || m.objs.find(o => o.on && o.x === x && o.y === y && visible(o));
  if (o) {
    if (o.spr) { objDir[o.id] = OPP[G.dir]; }
    return run(o.ev, o);
  }
  const ch = tileAt(m, x, y);
  if (TILE_EVENTS[ch]) run(TILE_EVENTS[ch]);
  else if (TALK['tile.' + ch]) run('look', ch);
}

function updateWorld(dt) {
  if (!busy && !topWidget()) { G.time += dt; banterTick(dt); }
  if (P.t < 1) {
    P.t += dt * 6.5;
    if (P.t >= 1) { P.t = 1; onStep(); }
  }
  updateFoes(dt);
  if (P.t >= 1 && !busy && !topWidget() && held.length) { const d = held.findLast(k => DIRS[k]); if (d) tryMove(d); }
}

function drawWorld(time) {
  const c = wctx, m = curMap(), mw = m.rows[0].length * 16, mh = m.rows.length * 16;
  const lerp = (a, b) => (a + (b - a) * Math.min(1, P.t)) * 16;
  const px = lerp(P.ox, G.x), py = lerp(P.oy, G.y);
  const cam = (p, size, view) => size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, p + 8 - view / 2));
  const cx = Math.round(cam(px, mw, W)), cy = Math.round(cam(py, mh, H));
  r(c, '#000', 0, 0, W, H);
  c.drawImage(baked[G.map] ||= bakeMap(m), -cx, -cy);
  if (G.map === 'server' && gateOpen()) for (const gx of [13, 14]) floorTile(c, THEMES.server, gx * 16 - cx, 8 * 16 - cy, gx, 8);

  const sprites = [], walk = P.t < 1 ? 1 + ((P.steps + (P.t > .5 ? 1 : 0)) & 1) : 0;
  sprites.push({ y: py + .2, d: () => c.drawImage(person(G.outfit, G.dir, walk), Math.round(px) - cx, Math.round(py) - 9 - cy) });
  for (const f of foes) sprites.push(foeSprite(f, cx, cy, time));
  if (G.party.length > 1) {
    const fx = lerp(P.fox, P.fx), fy = lerp(P.foy, P.fy);
    sprites.push({ y: fy + .1, d: () => c.drawImage(person(G.party[1].id, P.fdir, walk), Math.round(fx) - cx, Math.round(fy) - 9 - cy) });
  }
  for (const o of m.objs) {
    if (!visible(o)) continue;
    const ox = o.x * 16 - cx, oy = o.y * 16 - cy;
    if (ox < -60 || oy < -40 || ox > W + 60 || oy > H + 90) continue;
    sprites.push({ y: o.y * 16 + .15, d: () => {
      if (o.spr && member(o.id)) TILES.D.draw(c, ox, oy); // 已經同行的夥伴，原地只剩下座位
      else if (o.spr) { r(c, '#00000040', ox + 3, oy + 13, 10, 2); c.drawImage(person(o.spr, objDir[o.id] || o.dir || 'down'), ox, oy - 9); }
      if (o.chest && !o.hidden) drawChest(c, ox, oy, G.flags['c_' + o.id], o.kind === 'rare');
      if (o.mon) { const s = monster(o.mon); c.drawImage(s, Math.round(ox + (o.ox || 8) - s.width / 2), oy + 16 - s.height + Math.round(Math.sin(time * 2))); }
      if (o.alarm && Math.sin(time * 7) > 0) { r(c, '#f83030', ox + 2, oy - 8, 12, 3); r(c, '#f89080', ox + 4, oy - 7, 8, 1); }
      if (o.mark && anyCond(o.mark)) { const tk = markFor(o, trackedQuest()); const b = oy - (o.spr ? 22 : 24) + Math.round(Math.sin(time * 5)); r(c, '#181020', ox + 4, b, 8, 12); r(c, tk ? '#f8d848' : '#c8d0e0', ox + 5, b + 1, 6, 10); r(c, '#c02020', ox + 7, b + 2, 2, 5); r(c, '#c02020', ox + 7, b + 8, 2, 2); }
    } });
  }
  for (let y = Math.max(0, cy >> 4); y <= Math.min(m.rows.length - 1, ((cy + H) >> 4) + 1); y++)
    for (let x = Math.max(0, cx >> 4); x <= Math.min(m.rows[0].length - 1, (cx + W) >> 4); x++) {
      const d = TILES[tileAt(m, x, y)];
      if (d.solid && !d.wall && d.draw) sprites.push({ y: y * 16, d: () => d.draw(c, x * 16 - cx, y * 16 - cy, THEMES[m.theme], x, y, time) });
    }
  sprites.sort((a, b) => a.y - b.y).forEach(s => s.d());
}
function drawChest(c, x, y, open, rare) {
  r(c, '#00000040', x + 1, y + 13, 14, 3);
  r(c, '#402810', x + 1, y + 2, 14, 12); r(c, rare ? '#3868c0' : '#b07838', x + 2, y + 3, 12, 10); r(c, rare ? '#78b8f8' : '#e0b060', x + 2, y + 3, 12, 2);
  if (open) { r(c, '#201008', x + 3, y + 4, 10, 4); } else { r(c, '#704818', x + 2, y + 7, 12, 1); r(c, '#f8e060', x + 7, y + 6, 3, 4); }
}
function drawHud() {
  if (busy || topWidget()) return;
  textR(`第 ${G.day} 天`, 472 + UX, 8);
  if (CFG.mini) miniMap(472 + UX, 28, 2);
  drawBanter();
  const m = curMap().name;
  win(8 - UX, 8, textW(m) + 24, 30); text(m, 20 - UX, 13);
  const obj = currentObjective();
  if (obj) { const f = questFloor(trackedQuest()), t = (f && f !== floorName(G.map) ? `［${f}］` : '') + tr(obj), w = Math.min(624, textW(t) + 40); win(8 - UX, 322, w, 30); text('►', 18 - UX, 327, '#f8d848'); fitText(t, 34 - UX, 327, w - 38); }
}
