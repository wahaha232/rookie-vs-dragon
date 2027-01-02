// 自動玩家：跟著地圖上的任務標記走，用真正的移動、互動、遇敵與戰鬥程式玩完整個遊戲
const stMap = new Map(); // 選項文字 → 劇本物件
for (const n of Object.values(SCRIPT)) eachOpt(n.body);
function eachOpt(body) { for (const s of body) if (s.opts) { stMap.set(s.opts.map(o => o.t).join('/'), s); s.opts.forEach(o => eachOpt(o.body)); } }
const bot = { lean: 'team', sides: false, random: false, goal: null, said: new Set(), log: [], boss: {}, lose: 0, win: 0, rounds: 0, heal: 0 };
console.error = (...a) => { throw a[0] instanceof Error ? a[0] : Error(a.join(' ')); };

// 介面全部換成自動操作
const REAL = { puzzle: { ...PUZZLE }, list, addUI, shop: openShop };
wait = async () => {}; fade = async v => { FX.fade = FX.target = v; };
addUI = w => { if (w.key) Promise.resolve().then(() => w.key('ok')); return () => {}; };
const bodyScore = (b, d = 0) => b.reduce((n, s) => n + (s.cmd === 'chapter' || s.cmd === 'ending' ? 30 : s.cmd === 'quest' ? (isMain(s.args[0]) || bot.sides ? 20 : -20) : s.cmd === 'fail' ? -50 : s.goto && SCRIPT[s.goto] && d < 4 ? bodyScore(SCRIPT[s.goto].body, d + 1) / 2 : 0), 0);
say = async (n, t, opts) => {
  assert(typeof t === 'string' && t && !/undefined|NaN|\[object/.test(t), '台詞有誤：' + t);
  if (!opts) return 0;
  const st = stMap.get(opts.join('/'));
  if (!st) return 0;
  const i = bot.random ? Math.floor(Math.random() * opts.length) : (() => {
    const sc = st.opts.map(o => bodyScore(o.body) + (o.eff.includes('lean.' + bot.lean) ? 9 : 0) + (o.eff.match(/rel\.\w+\+\d/g) || []).reduce((a, x) => a + +x.slice(-1), 0) + Math.random());
    return sc.indexOf(Math.max(...sc));
  })();
  bot.said.add(st.opts[i].t);
  return i;
};
list = async o => o.title && o.title.includes('電梯') ? FLOORS.findIndex(f => f.map === bot.goal) : 0;
openShop = async () => {};
for (const k in PUZZLE) PUZZLE[k] = async () => true;

// 普通玩家的打法：看到蓄力就防禦、快倒才補血、會用弱點與強弱化
chooseCommands = async () => {
  bot.rounds++; assert(bot.rounds < 400, '戰鬥打不完');
  const fs = alive(B.foes), boss = fs[0].boss, us = alive(B.party); let healed = 0; const put = {};
  const low = us.filter(a => a.hp < stats(a.m).hp * .45).sort((a, b) => a.hp - b.hp), dead = B.party.find(a => a.hp <= 0);
  return us.map(u => {
    const can = s => skillsOf(u.m).includes(s) && u.m.mp >= SKILLS[s].mp && !u.st.lock, sk = skillsOf(u.m).filter(can);
    if (fs.some(f => f.charged)) return { u, type: 'guard' };
    if (dead && G.items.mint && !healed++) return { u, type: 'item', i: 'mint', t: dead };
    if (low.length > healed) {
      const s = (low.length > 1 && sk.find(s => SKILLS[s].kind === 'heal' && SKILLS[s].target === 'all')) || sk.find(s => SKILLS[s].kind === 'heal');
      const it = ['aid3', 'aid2', 'aid1'].find(i => G.items[i] > (put[i] || 0));
      if (s) { healed++; return { u, type: 'skill', s, t: low[0] }; }
      if (it && (boss || low[0].hp < 30)) { healed++; put[it] = (put[it] || 0) + 1; return { u, type: 'item', i: it, t: low[0] }; }
    }
    if (boss && u.m.mp < 10) { const i = ['focus', 'energy', 'espresso', 'coffee'].find(i => G.items[i] > (put[i] || 0)); if (i) { put[i] = (put[i] || 0) + 1; return { u, type: 'item', i, t: u }; } }
    if (boss) for (const s of sk) {
      const k = SKILLS[s], on = k.kind === 'buff' ? us[0].buf[k.stat] : k.kind === 'debuff' ? fs[0].buf[k.stat] : 1;
      if (!on && !put[k.kind + k.stat]) { put[k.kind + k.stat] = 1; return { u, type: 'skill', s, t: fs[0] }; }
    }
    const t = [...fs].sort((a, b) => a.hp - b.hp)[0];
    let best = { u, type: 'attack', t }, v = est(u, t, 1, {});
    if (boss || u.m.mp > stats(u.m).mp * .35) for (const s of sk) { const k = SKILLS[s]; if (k.kind !== 'dmg') continue; const e = (k.target === 'all' ? fs : [t]).reduce((a, f) => a + Math.min(f.hp, est(u, f, k.pow * (k.hits || 1) * (1 + .2 * (skillRank(u.m, s) - 1)), { ...k, weak: f.weak === s })), 0); if (e > v * 1.25) { v = e; best = { u, type: 'skill', s, t }; } }
    return best;
  });
};
const est = (u, f, pow, { type = 'phys', pierce, weak }) => Math.max(1, stat(u, type === 'magic' ? 'matk' : 'atk') * pow - (pierce ? 0 : stat(f, type === 'magic' ? 'mdef' : 'def') * .6)) * (weak ? 1.5 : f.res[type] ?? 1);
const realBattle = battle;
battle = async (ids, o) => {
  bot.rounds = 0; const lv = member('hero').lv, res = await realBattle(ids, o);
  bot[res === 'lose' ? 'lose' : 'win']++;
  if (MONSTERS[ids[0]].boss) { const b = bot.boss[ids[0]] ||= { n: 0, lv }; b.n++; b.lv = lv; b.r = bot.rounds; if (res === 'win') b.ok = 1; }
  bot.fights = (bot.fights || []).concat([[G.ch, res, bot.rounds, lv, ids.join('+')]]);
  return res;
};

const idle = async () => { let n = 0; while (busy) { await new Promise(r => setImmediate(r)); assert(++n < 50000, '事件卡住 ' + G.map); } };
function pathTo(test) {
  const m = curMap(), key = (x, y) => x + y * 64, prev = new Map([[key(G.x, G.y), null]]), q = [[G.x, G.y]];
  for (let h = 0; h < q.length; h++) {
    const [x, y] = q[h];
    for (const d in DIRS) { const [dx, dy] = DIRS[d]; if (test(x + dx, y + dy, x, y, d)) { const p = []; let k = [x, y]; while (prev.get(key(...k))) { p.unshift(k); k = prev.get(key(...k)); } return { p, d }; } }
    for (const d in DIRS) { const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; if (!solidAt(m, nx, ny) && !prev.has(key(nx, ny))) { prev.set(key(nx, ny), [x, y]); q.push([nx, ny]); } }
  }
  return null;
}
async function walk(test, what) {
  for (let tries = 0; tries < 80; tries++) {
    const r = pathTo(test); assert(r, '走不到：' + G.map + ' ' + what);
    const map = G.map, ch = G.ch; let ok = true;
    for (const [x, y] of r.p) {
      const d = Object.keys(DIRS).find(k => G.x + DIRS[k][0] === x && G.y + DIRS[k][1] === y);
      if (!d) { ok = false; break; }
      tryMove(d); for (let n = 0; (P.t < 1 || busy) && n < 99; n++) { updateWorld(.05); await idle(); }
      if (G.map !== map || G.x !== x || G.y !== y) { ok = false; break; }
    }
    if (ok) { G.dir = r.d; return true; }
    if (G.ch !== ch || G.end) return false;
    if (G.map !== map) return false;
  }
  assert(false, '一直走不到 ' + what);
}
async function tile(ch) { if (await walk((x, y) => tileAt(curMap(), x, y) === ch, ch)) { interact(); await idle(); } }
async function ride(map) { for (let i = 0; i < 9 && G.map !== map; i++) { bot.goal = map; await tile('E'); } assert.equal(G.map, map, '搭電梯失敗'); }
async function use(o) {
  const ok = await walk((tx, ty, x, y, d) => (tx === o.x && ty === o.y) || (TILES[tileAt(curMap(), tx, ty)].counter && tx + DIRS[d][0] === o.x && ty + DIRS[d][1] === o.y), o.id);
  if (ok && visible(o)) { interact(); await idle(); }
}
// 補給：花技能點、買裝備、穿上最好的、補血
const WISH = { team: ['doc', 'standup', 'burst', 'confirm', 'patch', 'debug'], solo: ['debug', 'burst', 'arch', 'sysref'], self: ['confirm', 'sayno', 'ontime', 'burst'], power: ['arch', 'sysref', 'burst', 'overload'] };
const score = (m, id) => { const s = ITEMS[id].stat; return (s.atk || 0) * 1.2 + (s.matk || 0) * 1.3 + (s.def || 0) * 1.2 + (s.mdef || 0) * 1.1 + (s.hp || 0) / 8 + (s.mp || 0) / 8 + (s.spd || 0) / 2; };
function dress() {
  for (const m of all()) for (const sl of SLOTS) for (const id of itemList(sl.replace('2', ''))) if (canWear(m, id) && (!m[sl] || score(m, id) > score(m, m[sl]))) equip(m, sl, id);
}
function shopping() {
  if (G.flags.badge) for (const [id, , c] of SHOPS.gear.stock) if (ITEMS[id].stat && cond(c)) for (const m of all()) { const sl = slotFor(id); if (canWear(m, id) && G.money >= buyPrice('gear', id) + 150 && score(m, id) > (m[sl] ? score(m, m[sl]) : 0) + 2 && buy('gear', id, 1)) { equip(m, sl, id); } }
  dress();
  for (const id of ['part', 'board', 'datachip', 'cpu']) if (canSell(id) > 0) sell(id, canSell(id));
  for (const [id, n] of [['aid2', 5], ['energy', 3], ['aid1', 4], ['mint', 0]]) { const r = SHOPS.store.stock.find(s => s[0] === id); while (r && cond(r[2]) && (G.items[id] || 0) < n && G.money > 200 + buyPrice('store', id)) if (!buy('store', id, 1)) break; }
}
function spend() { while (G.sp > 0) { const all = SPECS.flatMap(s => Object.entries(s.skills)); const id = WISH[bot.lean].find(w => !whyNot(w, all.find(a => a[0] === w)[1])); if (!id || !spendSp(id, all.find(a => a[0] === id)[1])) break; } }
async function upkeep() {
  spend(); dress();
  if (G.party.some(m => m.hp < stats(m).hp * .55 || m.mp < stats(m).mp * .4)) { bot.heal++; if (!curMap().rows.some(r => r.includes('M'))) await ride('rd'); await tile('M'); }
}
const isMain = q => QUESTS[q] && QUESTS[q].type === '主線';
const clauseMain = c => { const ids = c.split(/\s+/).map(t => t.replace(/[<>=].*/, '')); return ids.some(isMain) && !ids.some(i => QUESTS[i] && !isMain(i)); };
function targets() {
  const out = [];
  for (const f of FLOORS) if (floorOpen(f) && (f.map !== 'rd' || G.flags.badge)) for (const o of MAPS[f.map].objs) {
    if (!visible(o)) continue;
    const cs = (o.mark || '').split(' | ').filter(c => c && cond(c)), main = cs.some(clauseMain);
    if (main || bot.sides && (cs.length || o.chest && !o.hidden && !G.flags['c_' + o.id])) out.push({ map: f.map, o, main });
  }
  // 先做支線與同層，再做主線（主線優先度低，才走得完支線）
  const rank = t => (t.main ? 10 : 0) + (t.map === G.map ? 0 : 1) + (t.o.ev === 'bossfight' ? 5 : 0);
  return out.sort((a, b) => rank(a) - rank(b));
}
const stateKey = () => JSON.stringify([G.quests, G.ch, Object.keys(G.flags).length, G.kills]);
async function playGame(opt) {
  Object.assign(bot, { lean: 'team', sides: false, random: false, lose: 0, win: 0, boss: {}, fights: [], heal: 0, log: [] }, opt);
  localStorage.setItem(CLEAR_KEY, localStorage.getItem(CLEAR_KEY) || '{}');
  newGame('測試員', opt.diff ?? 1); mode = 'world'; busy = false; placePlayer(G.map, G.x, G.y, G.dir); visitFloor();
  await run('opening'); await idle();
  const tried = new Map(); let ch = 0;
  for (let n = 0; !G.end; n++) {
    assert(n < 1500, '主線走不完：' + currentObjective());
    if (ch !== G.ch) { ch = G.ch; }
    assert.equal(JSON.stringify(fixSave(G)), JSON.stringify(G), '正常的進度被存檔檢查改掉了');
    shopping(); await upkeep(); if (G.end) break;
    const key = stateKey(), t = targets().find(t => (tried.get(t.o.id + key) || 0) < (t.main ? 60 : 2)); // 亂選可能一直選「再想一下」，主線多給幾次
    if (!t) { // 卡住：把所有看得到的東西都看過一遍前，先打怪（任務需要擊敗數）
      if (G.quests.n6 === 0 && G.kills < 5) { await ride('server'); for (let i = 0; i < 5; i++) { foes = []; spawnFoe(); if (foes[0]) { await run('contact', foes[0]); await idle(); } } continue; }
      assert(false, '沒有標記可走，目標：' + currentObjective() + ' ' + JSON.stringify(G.quests));
    }
    tried.set(t.o.id + key, (tried.get(t.o.id + key) || 0) + 1);
    if (bot.trace) console.log(G.ch, G.map, '→', t.map, t.o.id, currentObjective().slice(0, 24));
    assert(currentObjective() || G.end, '沒有目標提示 ' + key);
    if (G.map !== t.map) await ride(t.map);
    if (visible(t.o)) await use(t.o);
  }
  return bot;
}
async function playAll(verbose, part = 0, parts = 1) {
  const N = +(process.env.N || 3), all = { team: 'A', solo: 'B', self: 'C', power: 'D' }, ends = {}, modes = [];
  for (const sides of [true, false]) for (const lean in all) for (let i = 0; i < N; i++) modes.push({ sides, lean });
  for (let i = 0; i < N * 2; i++) modes.push({ random: true, sides: i % 2 > 0, lean: 'team' });
  const names = [...new Set(modes.map(m => m.sides + m.lean + m.random))], agg = {};
  for (const m of modes.filter(m => names.indexOf(m.sides + m.lean + m.random) % parts === part)) {
    const b = await playGame(m), k = (m.sides ? '全支線' : '只主線') + (m.random ? '・亂選' : '・' + m.lean);
    const a = agg[k] ||= { n: 0, ends: {}, lose: 0, win: 0, boss: {}, lv: 0, q: 0, left: new Set() };
    a.n++; a.ends[G.end] = (a.ends[G.end] || 0) + 1; a.lose += b.lose; a.win += b.win; a.lv += member('hero').lv;
    ends[G.end] = 1;
    for (const q in QUESTS) if (questDone(q)) a.q++; else a.left.add(q);
    for (const id in b.boss) { const x = a.boss[id] ||= { n: 0, k: 0, r: 0, lv: 0 }; x.n += b.boss[id].n; x.k++; x.r += b.boss[id].r; x.lv += b.boss[id].lv; }
    for (const q in QUESTS) assert(!isMain(q) || questDone(q), '主線沒完成 ' + q);
    if (!m.random) assert.equal(G.end, all[m.lean], k + ' 的結局不對：' + JSON.stringify([G.lean, G.rel]));
    assert(JSON.stringify(readSave(AUTO)).length > 100);
  }
  for (const k in agg) {
    const a = agg[k], f = x => (x / a.n).toFixed(1);
    console.log(`${k}：結局 ${JSON.stringify(a.ends)}　全滅 ${f(a.lose)}　戰鬥 ${f(a.win)}　最後等級 ${f(a.lv)}　任務 ${f(a.q)}/${Object.keys(QUESTS).length}`);
    console.log('　 ' + Object.entries(a.boss).map(([id, x]) => `${id} ${(x.n / x.k).toFixed(1)}次 ${(x.r / x.k).toFixed(0)}回 Lv${(x.lv / x.k).toFixed(0)}`).join('｜'));
    if (k.startsWith('全支線') && !k.includes('亂') ) { console.log('　 沒完成：' + [...a.left].join(' ')); }
  }
  const miss = [...stMap.values()].flatMap(s => s.opts.map(o => o.t)).filter(t => !bot.said.has(t));
  return miss;
}
