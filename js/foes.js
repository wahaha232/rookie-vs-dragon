// 地圖上看得見的怪物：生成、移動性格、追逐、接觸觸發戰鬥、重生
let foes = [], respawnIn = 0, grace = 0; // grace：剛離開戰鬥或對話時的保護秒數
const isZone = (x, y) => tileAt(curMap(), x, y) === ',' && !solidAt(curMap(), x, y);
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

function resetFoes() {
  foes = []; grace = 1;
  const c = curMap().foes;
  if (!c) return;
  while (foes.length < c.min && spawnFoe());
  respawnIn = rnd(...c.every);
}
function spawnFoe() {
  const c = curMap().foes, spots = [];
  if (!c || !cond(c.when) || foes.length >= c.max) return false;
  curMap().rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (isZone(x, y) && dist({ x, y }, G) >= 6 && !foes.some(f => dist(f, { x, y }) < 3)) spots.push([x, y]);
  }));
  if (!spots.length) return false;
  const [x, y] = pick(spots);
  let n = Math.random() * c.pool.reduce((a, p) => a + p[1], 0);
  const ids = c.pool.find(p => (n -= p[1]) < 0)[0], cfg = MONSTERS[ids[0]].map;
  foes.push({ ids, cfg, x, y, ox: x, oy: y, t: 1, rest: rnd(.3, 1.5), home: { x, y }, dir: pick(Object.keys(DIRS)), alert: 0 });
  return true;
}

function updateFoes(dt) {
  const c = curMap().foes;
  if (busy || topWidget() || !c) return; // 對話、選單、劇情中怪物完全暫停
  grace = Math.max(0, grace - dt);
  respawnIn -= dt;
  if (respawnIn <= 0) { spawnFoe(); respawnIn = rnd(...c.every); }
  for (const f of foes) {
    f.alert = Math.max(0, f.alert - dt);
    if (f.t < 1) f.t = Math.min(1, f.t + dt * f.cfg.spd);
    else if ((f.rest -= dt) <= 0) foeStep(f);
  }
  if (grace > 0) return;
  const at = (o, a, b, t) => (o[a] + (o[b] - o[a]) * t), px = P.ox + (G.x - P.ox) * P.t, py = P.oy + (G.y - P.oy) * P.t;
  const hit = foes.find(f => Math.hypot(at(f, 'ox', 'x', f.t) - px, at(f, 'oy', 'y', f.t) - py) < .7);
  if (hit) run('contact', hit);
}

function foeStep(f) {
  const { ai, range = 4, see = 0 } = f.cfg;
  const open = d => { const x = f.x + DIRS[d][0], y = f.y + DIRS[d][1]; return isZone(x, y) && dist({ x, y }, f.home) <= range && !foes.some(o => o !== f && o.x === x && o.y === y); };
  const go = d => { f.ox = f.x; f.oy = f.y; f.x += DIRS[d][0]; f.y += DIRS[d][1]; f.t = 0; f.dir = d; };
  const dirs = Object.keys(DIRS).filter(open);
  if (ai === 'chase') {
    if (dist(f, G) <= see && grace <= 0) {
      if (!f.chasing) { f.chasing = true; f.alert = .6; f.rest = .45; return; } // 先冒出驚嘆號，玩家有時間反應
      const d = dirs.sort((a, b) => stepDist(f, a) - stepDist(f, b))[0];
      if (d && stepDist(f, d) < dist(f, G)) { go(d); return; }
      f.rest = .3; return;
    }
    f.chasing = false;
    if (dirs.length) go(pick(dirs));
    f.rest = rnd(1.5, 3.5);
  } else if (ai === 'patrol') { // 沿著同一方向走到底才轉彎
    if (!open(f.dir)) { f.rest = .5; if (dirs.length) f.dir = pick(dirs.filter(d => d !== OPP[f.dir]).concat(dirs.length === 1 ? dirs : [])) || dirs[0]; return; }
    go(f.dir);
  } else { // wander
    if (dirs.length) go(pick(dirs));
    f.rest = rnd(.8, 2.5);
  }
}
const stepDist = (f, d) => dist({ x: f.x + DIRS[d][0], y: f.y + DIRS[d][1] }, G);

async function contact(f) {
  sfx('alert');
  FX.flash = 1; FX.shake = .2;
  await wait(350);
  const res = await battle(f.ids);
  if (res === 'lose') return; // 已回到檢查點，地圖怪物重新生成
  foes = foes.filter(o => o !== f); // 打贏消失；逃跑成功也讓牠離開，避免立刻再碰到
  respawnIn = Math.max(respawnIn, rnd(...curMap().foes.every));
  grace = 2.5;
}

function foeSprite(f, cx, cy, time) {
  const x = (f.ox + (f.x - f.ox) * f.t) * 16 - cx, y = (f.oy + (f.y - f.oy) * f.t) * 16 - cy, s = miniMonster(f.ids[0]);
  const bob = f.t < 1 ? Math.round(Math.abs(Math.sin(f.t * Math.PI)) * 3) : Math.round(Math.sin(time * 3 + f.home.x) * .8);
  return { y: y + cy + .12, d: () => {
    r(wctx, '#00000040', Math.round(x) + 2, Math.round(y) + 13, 12, 3);
    if (f.ids.length > 1) wctx.drawImage(miniMonster(f.ids[1]), Math.round(x + 14 - s.width / 2), Math.round(y + 12 - s.height - bob));
    wctx.drawImage(s, Math.round(x + 8 - s.width / 2), Math.round(y + 16 - s.height - bob));
    if (f.alert > 0) { r(wctx, '#181020', Math.round(x) + 5, Math.round(y) - 22, 6, 11); r(wctx, '#f84040', Math.round(x) + 7, Math.round(y) - 21, 2, 6); r(wctx, '#f84040', Math.round(x) + 7, Math.round(y) - 14, 2, 2); }
  } };
}
