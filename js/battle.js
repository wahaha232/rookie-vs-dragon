// 回合制戰鬥：先下全隊指令，再依速度行動
let B = null;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

const allyUnit = m => ({ ally: true, m, id: m.id, name: actorName(m.id), get row() { return m.row; }, get hp() { return m.hp; }, set hp(v) { m.hp = v; }, buf: {}, st: {}, guard: false });
// 一般怪物依章節變強；難度調整 HP 與攻擊；解謎削弱 Boss（旗標 weak_怪物ID）
function foeStats(id) {
  const m = MONSTERS[id], c = m.boss ? 0 : G.ch - (m.from || 1), [, , hp, atk] = DIFF[G.diff];
  const over = m.par ? 1 + .1 * Math.max(0, member('hero').lv - m.par) : 1;
  return { hp: Math.round(m.hp * over * (1 + .42 * c) * hp * (G.flags['weak_' + id] ? .85 : 1)), atk: m.atk * (1 + .2 * c) * atk, def: m.def + 2 * c, mdef: m.mdef + 2 * c, lv: m.lv + 2.5 * c, exp: Math.round(m.exp * (1 + .35 * c)) };
}
const faster = ms => ms && ms.map(m => m.charge && G.diff === 2 ? { ...m, every: m.every - 1 } : m); // 挑戰模式：Boss 更常蓄力
const foeUnit = (id, name) => ({ ...MONSTERS[id], ...foeStats(id), moves: faster(MONSTERS[id].moves), id, name, max: foeStats(id).hp, buf: {}, st: {}, flash: 0, gone: 0, turn: 0, phase: 0, used: {} });
const ST_MUL = { fatigue: { atk: .8, matk: .8, spd: .7 } };
const BUF_OF = { matk: 'atk', mdef: 'def' }; // 攻擊、防禦的強化與弱化對物理和魔法都有效
const stat = (u, k) => (u.ally ? stats(u.m)[k] : u[k] ?? u[BUF_OF[k]]) * ((u.buf[BUF_OF[k] || k] || {}).mul || 1) * (BUF_OF[k] && u.buf[k] ? u.buf[k].mul : 1) * (u.st.fatigue && ST_MUL.fatigue[k] || 1);
const alive = list => list.filter(u => u.hp > 0);

// 物理 = max(1, ATK × 倍率 - DEF × 0.6)；魔法 = max(1, MATK × 倍率 - MDEF × 0.6)；±10%，會心 5%（1.5 倍）
function calcDamage(a, d, pow, { pierce, weak, type = 'phys', crit: canCrit = true } = {}) {
  const mag = type === 'magic', res = weak ? 1.5 : d.ally ? 1 : d.res[type] ?? 1; // 技能弱點與類型抗性只取其一
  if (!res) return { v: 0, crit: false, res };
  if (a.ally) pow *= (G.scan[d.id] && ACTORS[a.id].passive.scanned) || 1;
  let v = Math.max(1, stat(a, mag ? 'matk' : 'atk') * pow - (pierce ? 0 : stat(d, mag ? 'mdef' : 'def') * .6)) * rnd(.9, 1.1);
  const crit = canCrit && Math.random() < .05 + (a.ally ? (ACTORS[a.id].passive.crit || 0) + gearFx(a.m, 'crit').reduce((x, y) => x + y, 0) + (a.buf.crit ? a.buf.crit.mul : 0) : 0);
  if (crit) v *= 1.5;
  v *= res;
  if (d.st.scape) v *= 1.3;
  if (d.guard) v *= .5;
  if (d.ally && d.row && !mag) v *= .7; // 後衛
  return { v: Math.min(9999, Math.max(1, Math.round(v) || 1)), crit, res };
}

async function bmsg(t, ms = 750) { B.msg = fillName(t); await wait(ms * SPEED[CFG.msg], true); }
function pop(u, txt, color) { B.pops.push({ u, txt: String(txt), color, t: 0 }); }
// 角色短句：戰鬥中顯示在訊息列
async function bark(id, kind, chance = 1) {
  const a = BARKS[id] && BARKS[id][kind];
  if (!a || Math.random() > chance) return;
  const line = `${actorName(id)}：「${pick(a)}」`;
  if (mode === 'battle') await bmsg(line, 900); else await say(actorName(id), pick(a));
}

async function hit(a, d, pow, opt = {}) {
  const { v, crit, res } = calcDamage(a, d, pow, opt), magic = opt.type === 'magic';
  d.hp = Math.max(0, d.hp - v);
  d.guard = false; // 防禦只擋下一次傷害
  d.flash = 1; sfx(magic ? 'magic' : 'hit');
  if (d.ally) FX.shake = .25;
  if (res > 1 && a.ally) bump('cnt', 'weak');
  pop(d, (crit ? '★' : '') + (v || '無效') + (res > 1 ? '!' : ''), d.ally ? (magic ? '#e080f8' : '#f87060') : res < 1 ? '#9098b0' : magic ? '#70d8f8' : res > 1 ? '#f8d848' : '#fff');
  B.fx.push({ u: d, kind: opt.fx || (magic ? 'data' : 'slash'), t: 0 });
  await bmsg(`${crit ? '會心一擊！' : ''}${res > 1 ? '擊中弱點！' : res < 1 ? '效果不佳……' : ''}${d.name}受到 ${v} 點${magic ? '魔法' : '物理'}傷害！`);
  if (d.hp <= 0) {
    if (d.ally) { d.st = {}; d.m.tired = 1; B.fallen = true; await bark(d.id, 'down'); await bmsg(`${d.name}累倒了……`); }
    else if (!d.boss) await bmsg(`${d.name}被修復了！`);
  } else if (d.ally && v > stats(d.m).hp * .25) await bark(d.id, 'hurt', .3);
  if (!d.ally && d.hp > 0) await checkPhase(d);
}

// Boss 階段轉換
async function checkPhase(f) {
  const p = f.phases && f.phases[f.phase];
  if (!p || f.hp > f.max * p.at) return;
  f.phase++;
  Object.assign(f, { moves: faster(p.moves) || f.moves, weak: p.weak || f.weak, res: p.res || f.res, turn: 0, charged: false });
  if (p.atk) f.atk *= p.atk;
  FX.shake = .5; f.flash = 1;
  await bmsg(`${f.name}的樣子改變了！`, 900);
  await tell(p.line);
}

async function setBuf(u, k, mul, turns, fx) {
  u.buf[k] = { mul, turns };
  B.fx.push({ u, kind: fx || (mul > 1 ? 'up' : 'down'), t: 0 });
  await bmsg(`${u.name}的${k === 'atk' ? '攻擊力' : '防禦力'}${mul > 1 ? '提升' : '下降'}了！`);
}
async function setStatus(u, id) {
  if (u.hp <= 0) return;
  if (u.ally && gearFx(u.m, 'resist').some(r => r.includes(id))) return bmsg(`${u.name}的裝備擋住了「${STATUS[id].name}」！`);
  if (u.boss && Math.random() < .5) return bmsg(`${u.name}不受影響。`, 500);
  u.st[id] = STATUS[id].turns;
  await bmsg(`${u.name}陷入「${STATUS[id].name}」狀態！`);
}

const ENEMY_X = { 1: [105], 2: [62, 150], 3: [40, 105, 170] };
// 畫面一直畫不出來時，主迴圈會用 abortBattle 中止戰鬥，由 run() 收尾
function battle(ids, opt) {
  return Promise.race([new Promise((_, no) => { abortBattle = no; }), fight(ids, opt)]);
}
let abortBattle = null;
async function fight(ids, { flee = true } = {}) {
  const count = {}, dup = id => ids.filter(i => i === id).length > 1;
  B = { party: G.party.map(allyUnit), foes: ids.map(id => foeUnit(id, MONSTERS[id].name + (dup(id) ? 'ABC'[count[id] = (count[id] ?? -1) + 1] : ''))), msg: '', pops: [], fx: [], fallen: false, bg: curMap().bg, sel: null, act: null, flee, order: [] };
  for (const id of ids) G.dex[id] ||= { kills: 0 };
  for (const u of B.party) if (u.m.tired) { u.st.fatigue = STATUS.fatigue.turns; u.m.tired = 0; }
  await fade(1); mode = 'battle'; await fade(0);
  await bmsg(`${[...new Set(ids)].map(i => MONSTERS[i].name).join('和')}出現了！`, 1100);
  const boss = B.foes[0].boss && BOSS_LINES[ids[0]];
  if (boss) await tell(boss.start); else await bark(pick(alive(B.party)).id, 'start', .35);
  let result;
  while (!result) {
    await substitute(); rollOrder();
    const cmds = await chooseCommands();
    result = await playRound(cmds);
  }
  if (result === 'win') { if (boss) await tell(boss.win); await victory(); }
  else if (result === 'lose') { sfx('lose'); if (boss) await tell(boss.lose); await bmsg('全隊都累倒了……', 1200); await card(['先休息一下', '沒有人是靠硬撐修好 Bug 的。', '（回到最近的檢查點，經驗值與進度不會減少）']); await talk('sys.lose'); }
  for (const m of G.party) if (result !== 'lose' && m.hp <= 0) m.hp = 1;
  if (result === 'lose') await respawn();
  else { await fade(1); mode = 'world'; await fade(0); }
  B = null;
  checkAchievements();
  return result;
}

// 本回合的行動順序：SPD ±10%，下指令前就決定，畫面上方會預告
function rollOrder() {
  const us = [...alive(B.party), ...alive(B.foes)];
  for (const u of us) u.o = stat(u, 'spd') * rnd(.9, 1.1);
  B.order = us.sort((a, b) => b.o - a.o);
}
const bench = () => G.reserve.filter(m => m.hp > 0);
function swapIn(u, m) {
  const n = allyUnit(m); n.o = u.o;
  B.party[B.party.indexOf(u)] = n;
  G.party[G.party.indexOf(u.m)] = m; G.reserve[G.reserve.indexOf(m)] = u.m;
  return n;
}
// 有人倒下時，回合開始可以讓後備隊員上場（不花行動）
async function substitute() {
  for (const u of B.party.filter(u => u.hp <= 0 && u.id !== 'hero')) {
    if (!bench().length) return;
    B.msg = '';
    const i = await list({ x: 76, y: 200, w: 250, title: `${u.name}倒下了，由誰上場？`, items: [...bench().map(m => ({ t: actorName(m.id), r: m.hp })), '先不要'] });
    if (i >= 0 && i < bench().length) { const n = swapIn(u, bench()[i]); await bmsg(`${n.name}上場支援！`); }
  }
}
async function chooseCommands() {
  const us = alive(B.party), cmds = [];
  B.msg = '';
  for (let i = 0; i < us.length;) {
    B.act = us[i];
    const c = await memberCommand(us[i], i > 0);
    B.sel = null;
    if (!c) { cmds.pop(); i--; continue; }
    cmds.push(c);
    if (c.type === 'flee') break;
    i++;
  }
  B.act = null;
  return cmds;
}
async function pickTarget(units) {
  const i = await list({ x: 76, y: 250 - Math.max(0, units.length - 3) * 22, w: 250, items: units.map(u => u.ally ? { t: u.name, r: u.hp } : foeLabel(u)), onMove: i => { B.sel = units[i]; } });
  B.sel = null;
  return i < 0 ? null : units[i];
}
const BOX = { x: -68, y: 154, w: 140 };
const foeLabel = f => G.scan[f.id] ? { t: f.name, r: Math.ceil(f.hp) } : f.name;
async function memberCommand(u, canBack) {
  let idx = 0;
  for (;;) {
    idx = await list({ ...BOX, title: u.name, idx: Math.max(0, idx), items: ['攻擊', '技能', '道具', '防禦', '分析', { t: '替換', off: u.id === 'hero' || !bench().length }, { t: '逃跑', off: !B.flee }], cancel: canBack, rows: 7 });
    if (idx < 0) return null;
    if (idx === 0) { const t = await pickTarget(alive(B.foes)); if (t) return { u, type: 'attack', t }; }
    if (idx === 1 && u.st.lock) { await tell(`${u.name}的帳號被鎖定，現在不能使用技能。`); continue; }
    if (idx === 1) {
      const ids = skillsOf(u.m);
      const off = panel(() => B.help && helpBox(B.help));
      const k = await list({ x: 76, y: 184, w: 262, rows: 6, title: `技能　MP ${u.m.mp}/${stats(u.m).mp}`, items: ids.map(s => ({ t: SKILLS[s].name, r: SKILLS[s].mp, icon: skillIcon(s), dim: u.m.mp < SKILLS[s].mp })), onMove: i => { const s = SKILLS[ids[i]]; B.help = skillLine(s, u.m.mp < s.mp); } });
      off();
      if (k < 0) continue;
      const s = SKILLS[ids[k]];
      if (u.m.mp < s.mp) { B.msg = ''; await tell('專注力（MP）不足，無法使用。'); continue; }
      if (s.target !== 'one') return { u, type: 'skill', s: ids[k] };
      const t = await pickTarget(s.kind === 'heal' ? alive(B.party) : alive(B.foes));
      if (t) return { u, type: 'skill', s: ids[k], t };
    }
    if (idx === 2) {
      const ids = itemList('use').filter(i => ITEMS[i].only !== 'field');
      if (!ids.length) { B.msg = '沒有可以使用的道具。'; continue; }
      const off = panel(() => B.help && helpBox(B.help));
      const k = await list({ x: 76, y: 206, w: 236, rows: 5, items: ids.map(s => ({ t: ITEMS[s].name, r: '×' + G.items[s], icon: itemIcon(s) })), onMove: i => { B.help = ITEMS[ids[i]].desc; } });
      off();
      if (k < 0) continue;
      if (ITEMS[ids[k]].escape && !B.flee) { await tell('這場戰鬥沒有辦法逃走。'); continue; }
      const t = ITEMS[ids[k]].all ? u : await pickTarget(B.party);
      if (t) return { u, type: 'item', i: ids[k], t };
    }
    if (idx === 3) return { u, type: 'guard' };
    if (idx === 4) { const t = await pickTarget(alive(B.foes)); if (t) return { u, type: 'scan', t }; }
    if (idx === 5) { const ms = bench(), i = await list({ x: 76, y: 220, w: 250, title: '由誰上場？', items: ms.map(m => ({ t: actorName(m.id), r: m.hp })) }); if (i >= 0) return { u, type: 'swap', m: ms[i] }; }
    if (idx === 6) return { u, type: 'flee' };
  }
}
const resText = f => ['phys', 'magic'].map(t => (t === 'phys' ? '物理' : '魔法') + ({ 0: '無效', .5: '有耐性', 1.5: '是弱點' }[f.res[t]] || '普通')).join('、');
const helpBox = t => { const l = wrap(t, 424); win(8, 8, 464, 14 + l.length * 20); l.forEach((s, i) => text(s, 22, 14 + i * 20)); };
const skillLine = (s, low) => tr(`［${typeOf(s)}・${rangeOf(s)}］`) + (low ? tr('MP 不足！') : '') + tr(s.desc);
const typeOf = s => ({ phys: '物理', magic: '魔法' }[s.type] || '輔助');
const rangeOf = s => ({ dmg: '敵方', debuff: '敵方' }[s.kind] || '我方') + (s.target === 'all' ? '全體' : '單體');

async function playRound(cmds) {
  for (const c of cmds) if (c.type === 'guard') c.u.guard = true;
  if (cmds.some(c => c.type === 'flee')) {
    await bmsg('大家決定先去開個會……');
    const d = stat(B.party[0], 'spd') - Math.max(...alive(B.foes).map(f => f.spd));
    if (Math.random() < Math.min(.95, Math.max(.35, .65 + d * .03))) { await bmsg('順利脫身了！'); return 'flee'; }
    await bmsg('但是被叫了回來！');
    cmds = [];
  }
  const turns = [...cmds.map(c => ({ u: c.u, c })), ...alive(B.foes).map(u => ({ u }))];
  turns.sort((a, b) => b.u.o - a.u.o);
  for (const { u, c } of turns) {
    if (u.hp <= 0) continue;
    B.act = u;
    if (u.st.distract && Math.random() < .35) await bmsg(`${u.name}分心了，沒有動作！`);
    else if (u.ally && u.st.panic && Math.random() < .5) { const d = pick([...alive(B.party), ...alive(B.foes)]); await bmsg(`${u.name}慌了手腳，胡亂出手！`); await hit(u, d, 1); }
    else await (u.ally ? allyAct(c) : foeAct(u));
    B.act = null;
    if (B.escaped) return 'flee';
    if (!alive(B.foes).length) return 'win';
    if (!alive(B.party).length) return 'lose';
  }
  for (const u of [...alive(B.party), ...alive(B.foes)]) {
    if (u.st.fatigue) { const v = Math.min(u.hp - 1, Math.ceil((u.ally ? stats(u.m).hp : u.max) * (u.boss ? .01 : .04))); if (v > 0) { u.hp -= v; pop(u, v, '#a0a0c8'); } }
    if (u.st.dot) { const v = Math.min(u.hp - 1, Math.ceil(u.max * (u.boss ? .02 : .08))); if (v > 0) { u.hp -= v; pop(u, v, '#58c8f8'); } }
    if (u.ally) {
      const s = stats(u.m), ps = ACTORS[u.id].passive;
      u.m.mp = Math.min(s.mp, u.m.mp + (ps.mpRegen || 0) + gearFx(u.m, 'mpRegen').reduce((x, y) => x + y, 0));
      if (ps.hpRegen) u.hp = Math.min(s.hp, u.hp + Math.ceil(s.hp * ps.hpRegen));
    }
    for (const k in u.buf) if (--u.buf[k].turns <= 0) delete u.buf[k];
    for (const k in u.st) if (--u.st[k] <= 0) { delete u.st[k]; await bmsg(`${u.name}的「${STATUS[k].name}」解除了。`, 450); }
  }
}

async function allyAct({ u, type, t, s, i, m }) {
  const foe = () => t && t.hp > 0 ? t : alive(B.foes)[0]; // 目標已倒下就改打下一隻
  if (type === 'guard') { await bark(u.id, 'guard', .3); return bmsg(`${u.name}穩住陣腳，準備防禦。`); }
  if (type === 'attack') { await bark(u.id, 'attack', .15); await bmsg(`${u.name}發動攻擊！`, 450); return hit(u, foe(), 1); }
  if (type === 'swap') { if (!bench().includes(m)) return; const n = swapIn(u, m); return bmsg(`${u.name}退到後方，換${n.name}上場！`); }
  if (type === 'scan') {
    const f = foe(); G.scan[f.id] = 1;
    await bmsg(`${u.name}仔細觀察${f.name}……`, 600);
    return tell([`【${tr(f.name)}】HP ${f.hp}/${f.max}　${tr('弱點')}：${tr(SKILLS[f.weak].name)}`, tr(resText(f)), tr(f.ai)].join('\n'));
  }
  if (type === 'item') {
    await bmsg(`${u.name}使用了${ITEMS[i].name}！`, 500);
    const msg = useItemOn(i, t.m, t);
    if (msg) sfx('heal');
    if (msg) for (const d of ITEMS[i].all ? alive(B.party) : [t]) B.fx.push({ u: d, kind: 'green', t: 0 });
    return bmsg(msg || '但是沒有效果。');
  }
  const k = SKILLS[s], rank = skillRank(u.m, s), gear = gearFx(u.m, 'skill').reduce((x, o) => x * (o[s] || 1), 1), pow = (k.pow || 0) * (1 + .2 * (rank - 1)) * gear;
  u.m.mp -= k.mp;
  await bark(u.id, 'skill', .15);
  await bmsg(`${u.name}使出「${k.name}」！`, 550);
  if (k.ult) { B.ult = { t: 0, fx: k.fx }; FX.shake = .5; await wait(700, true); }
  if (k.kind === 'dmg') {
    for (const f of k.target === 'all' ? alive(B.foes) : [foe()]) {
      for (let n = 0; n < (k.hits || 1) && f.hp > 0; n++) await hit(u, f, pow, { pierce: k.pierce, weak: f.weak === s, fx: k.fx, type: k.type, crit: k.crit });
      if (k.reveal) { G.scan[f.id] = 1; if (f.hp > 0) await bmsg(`看穿了！弱點是「${SKILLS[f.weak].name}」。`, 900); }
      if (k.st) await setStatus(f, k.st);
    }
  } else if (k.kind === 'heal') {
    sfx('heal');
    for (const d of k.target === 'all' ? alive(B.party) : [t && t.hp > 0 ? t : u]) {
      const v = Math.min(Math.round(pow * rnd(.9, 1.1)), stats(d.m).hp - d.hp);
      d.hp += v; pop(d, '+' + v, '#80f890'); B.fx.push({ u: d, kind: k.fx, t: 0 });
      if (k.stat) d.buf[k.stat] = { mul: k.mul, turns: k.turns };
      if (k.cure) NEG.forEach(c => delete d.st[c]);
      await bmsg(`${d.name}恢復了 ${v} 點 HP！${k.cure ? '狀態也恢復正常了！' : ''}`);
    }
  } else if (k.kind === 'mp') {
    for (const d of alive(B.party)) { const v = Math.min(Math.round(pow), stats(d.m).mp - d.m.mp); d.m.mp += v; pop(d, '+' + v, '#78b8f8'); B.fx.push({ u: d, kind: k.fx, t: 0 }); }
    await bmsg('全隊的專注力恢復了！');
  } else if (k.kind === 'cure') {
    for (const d of alive(B.party)) { NEG.forEach(c => delete d.st[c]); B.fx.push({ u: d, kind: k.fx, t: 0 }); }
    await bmsg('全隊的負面狀態都解除了！');
  } else {
    for (const d of k.kind === 'buff' ? alive(B.party) : k.target === 'all' ? alive(B.foes) : [foe()]) {
      await setBuf(d, k.stat, k.mul, k.turns + rank - 1, k.fx);
      if (!d.ally && d.weak === s) await hit(u, d, 1.2, { weak: true, fx: k.fx });
      if (k.st && d.hp > 0) await setStatus(d, k.st);
    }
    // 弱點是強化技能的 Boss：團隊一起出手
    if (k.kind === 'buff') for (const f of alive(B.foes)) if (f.weak === s) await hit(u, f, 1.5, { weak: true, fx: k.fx });
  }
}

function chooseMove(u) {
  u.turn++;
  if (u.charged) { u.charged = false; return u.big; }
  const due = u.moves.find(m => m.every && u.turn % m.every === 0) || u.moves.find((m, i) => m.below && !u.used[i] && u.hp < u.max * m.below && (u.used[i] = 1));
  if (due) return due;
  const pool = u.moves.filter(m => m.w);
  let n = Math.random() * pool.reduce((a, m) => a + m.w, 0);
  return pool.find(m => (n -= m.w) < 0) || pool[0];
}
const pickVictim = () => pick(alive(B.party).flatMap(u => u.row ? [u] : [u, u])); // 前衛被鎖定的機率是兩倍
async function foeAct(u) {
  const mv = chooseMove(u), big = mv === u.big;
  await bmsg(big ? mv.t : `${u.name}${mv.t}${/[！……]$/.test(mv.t) ? '' : '！'}`, big ? 1000 : 650);
  if (mv.charge) { u.charged = true; return bmsg('下一擊會很重，最好先防禦！', 1100); }
  if (mv.guard) { u.guard = true; return; }
  if (mv.heal) { const v = Math.min(u.max - u.hp, Math.round(u.max * mv.heal)); u.hp += v; pop(u, '+' + v, '#80f890'); return bmsg(`${u.name}恢復了 ${v} 點 HP！`); }
  for (const d of mv.all ? alive(B.party) : [pickVictim()]) {
    await hit(u, d, mv.pow, { type: mv.m ? 'magic' : 'phys' });
    if (mv.st) await setStatus(d, mv.st);
  }
}

// 等級高出怪物太多時 EXP 遞減，避免靠刷小怪升級
const foeExp = f => f.boss ? f.exp : Math.max(2, Math.round(f.exp * Math.max(.2, 1 - .25 * Math.max(0, member('hero').lv - f.lv - 2))));
async function victory() {
  const exp = B.foes.reduce((a, f) => a + foeExp(f), 0);
  B.msg = ''; B.won = true;
  bump('cnt', 'bug', B.foes.length); sfx('win');
  for (const f of B.foes) G.dex[f.id].kills++;
  if (G.map === 'server' && G.quests.n6 === 0) G.kills += B.foes.length;
  if (B.foes[0].id === 'debt' && !B.fallen) G.flags.golemClean = 1;
  await bark(pick(alive(B.party)).id, 'win', .5);
  B.msg = '';
  let t = `問題解決了！　獲得 ${exp} EXP！`;
  for (const f of B.foes) for (const [it, p] of f.drop || []) if (Math.random() < p) { addItem(it); t += `\n撿到了「${ITEMS[it].name}」！`; }
  if (B.foes[0].boss) { G.money += BOSS_BONUS; t += `\n獲得特別獎金 ${BOSS_BONUS} SP！`; }
  await tell(t);
  await award(exp, G.party.filter(m => m.hp > 0));
  await award(exp / 2, bench());
}

const bgCache = {};
function battleBg(kind) {
  if (bgCache[kind]) return bgCache[kind];
  const c = mkCtx(W, H), hz = 84, srv = kind === 'server', t = srv ? THEMES.server : THEMES.office;
  if (srv) {
    for (let y = 0; y < hz; y++) r(c, `rgb(${12 + y / 5 | 0},${14 + y / 4 | 0},${30 + y / 2 | 0})`, 0, y, W, 1);
    for (let i = 0; i < 12; i++) {
      const x = i * 38 - 8; r(c, '#0a0c16', x, 8, 32, hz - 8); r(c, '#38405c', x, 8, 32, 3); r(c, '#282e44', x, 8, 2, hz - 8);
      for (let j = 0; j < 9; j++) { r(c, '#1c2236', x + 4, 15 + j * 7, 24, 5); for (let k = 0; k < 4; k++) r(c, ['#40f080', '#40c0f8', '#f8c040', '#182030', '#182030'][(i * 3 + j * 7 + k * 5) % 5], x + 6 + k * 4, 17 + j * 7, 2, 1); }
    }
  } else {
    r(c, t.wall, 0, 0, W, hz); r(c, t.wallHi, 0, 0, W, 3); r(c, t.wallLo, 0, hz - 8, W, 8);
    for (let i = 0; i < 6; i++) { const x = -12 + i * 78; r(c, '#485878', x, 12, 62, 50); r(c, '#78b8f0', x + 3, 15, 56, 44); r(c, '#a8dcf8', x + 3, 15, 56, 14);
      for (let j = 0; j < 5; j++) { const h = 10 + (i * 7 + j * 13) % 22; r(c, '#5888b8', x + 4 + j * 11, 59 - h, 9, h); for (let k = 3; k < h - 2; k += 4) r(c, '#f8e8a0', x + 6 + j * 11, 59 - h + k, 2, 1); } r(c, '#485878', x + 30, 15, 2, 44); }
  }
  for (let y = hz; y < H; y++) {
    const z = 1000 / (y - hz + 12), row = Math.floor(z / 8);
    for (let x = 0; x < W; x += 2) r(c, (Math.floor((x - W / 2) * z / 900 + 50) + row) & 1 ? t.a : t.b, x, y, 2, 1);
  }
  r(c, '#00000050', 0, hz, W, 3);
  return bgCache[kind] = c.canvas;
}

const foePos = f => { const i = B.foes.indexOf(f); return [ENEMY_X[B.foes.length][i], 148 + (i % 2) * 6]; };
const allyPos = u => { const i = B.party.indexOf(u), n = B.party.length; return n < 3 ? [236 + i * 34 - (B.act === u ? 10 : 0), 100 + i * 14] : [222 + (i % 2) * 40 - (B.act === u ? 10 : 0), 48 + i * 16]; };
function drawBattle(time, dt) {
  const c = wctx;
  c.drawImage(battleBg(B.bg), 0, 0);
  c.save(); c.translate(BX, 0);
  for (const f of B.foes) {
    if (f.hp <= 0) f.gone = Math.min(1, f.gone + dt * 2.5);
    if (f.gone >= 1) continue;
    const s = monster(f.id), [x, y] = foePos(f);
    f.flash = Math.max(0, f.flash - dt * 3);
    const dx = f.flash > 0 ? Math.sin(time * 60) * 4 * f.flash : B.act === f ? 8 : 0, bob = Math.round(Math.sin(time * 2.5 + x) * 1.5);
    const sx = Math.round(x - s.width / 2 + dx), sy = y - s.height + bob;
    c.fillStyle = '#00000050'; c.beginPath(); c.ellipse(x, y, s.width * .42, 5, 0, 0, 7); c.fill();
    c.globalAlpha = 1 - f.gone;
    if (f.charged && Math.sin(time * 10) > 0) c.filter = 'brightness(1.6) saturate(1.6)';
    if (f.flash > .6) c.filter = 'brightness(3)';
    c.drawImage(s, sx, sy);
    c.filter = 'none'; c.globalAlpha = 1;
    if (B.sel === f) { const b = sy - 10 + Math.round(Math.sin(time * 8) * 2); r(c, '#181020', x - 5, b, 11, 3); r(c, '#f8d848', x - 4, b, 9, 2); r(c, '#f8d848', x - 2, b + 2, 5, 2); r(c, '#f8d848', x, b + 4, 1, 2); }
  }
  B.party.forEach((u, i) => {
    const [x0, y] = allyPos(u), x = x0 + (u.row ? 14 : 0);
    u.flash = Math.max(0, (u.flash || 0) - dt * 3);
    c.fillStyle = '#00000050'; c.beginPath(); c.ellipse(x + 16, y + 46, 13, 4, 0, 0, 7); c.fill();
    const im = person(u.id === 'hero' ? G.outfit : u.id, 'left', B.act === u && B.msg ? 1 : 0);
    if (u.hp <= 0) { c.save(); c.translate(x - 8, y + 48); c.rotate(-Math.PI / 2); c.drawImage(im, 0, 0, 32, 48); c.restore(); }
    else if (!(u.flash > 0 && Math.sin(time * 50) > 0)) c.drawImage(im, x, y, 32, 48);
    if (u.guard) { c.strokeStyle = '#a0e0f8'; c.strokeRect(x - 2.5, y - 2.5, 36, 52); }
    if (B.sel === u) r(c, '#f8d848', x + 12, y - 8, 8, 4);
  });
  B.fx = B.fx.filter(e => (e.t += dt * 2.4 / SPEED[CFG.anim]) < 1);
  for (const e of B.fx) drawFx(c, e);
  if (B.ult && (B.ult.t += dt * 1.3) < 1) drawUlt(c, B.ult);
  c.restore();
  // 狀態與訊息
  const n = B.party.length, rh = n > 2 ? 34 : 46, top = 346 - n * rh;
  win(408, top, 142, n * rh + 8);
  B.party.forEach((u, i) => {
    const s = stats(u.m), y = top + 7 + i * rh, low = u.hp < s.hp * .3;
    const sts = Object.keys(u.st).slice(0, 3), sx = (rh > 40 ? 540 : 512) - sts.length * 17, room = Math.min(90, sx - 424); // 狀態最多三個，名字讓位
    fitText(cut(u.name, room / .6), 420, y - 1, room, u.hp <= 0 ? '#f86050' : low ? '#f8d848' : '#fff');
    sts.forEach((k, j) => text(tr(STATUS[k].name)[0], sx + j * 17, y - 1, STATUS[k].color));
    if (rh > 40) {
      textR(u.hp, 540, y + 12, '#fff'); bar(420, y + 20, 84, u.hp, s.hp, low ? '#f85040' : '#50d860');
      textR(u.m.mp, 540, y + 27, '#a0c8f8'); bar(420, y + 34, 84, u.m.mp, s.mp, '#4890f8');
    } else { bar(420, y + 17, 58, u.hp, s.hp, low ? '#f85040' : '#50d860'); bar(482, y + 17, 58, u.m.mp, s.mp, '#4890f8'); textR(u.hp, 540, y - 1); }
  });
  if (!B.won && B.order.length) { // 行動順序預告
    const os = B.order.filter(u => u.hp > 0), cell = Math.min(54, 400 / os.length);
    win(-68, 44, 60 + os.length * cell, 28); fitText('順序', -58, 49, 32, '#a0c8f8');
    os.forEach((u, i) => { const x = -20 + i * cell; if (B.act === u) r(uctx, '#404888', x - 2, 49, cell - 4, 17); fitText(cut(u.name, (cell - 8) / (CFG.lang === 'en' ? .7 : .9)), x, 49, cell - 8, u.ally ? '#90d0f8' : u.charged ? '#f8d848' : '#f89080'); });
  }
  for (const f of B.foes) if (G.scan[f.id] && f.hp > 0) { const [x, y] = foePos(f); bar(x * 1.5 - 30, y * 1.5 + 6, 60, f.hp, f.max, '#f86050'); }
  for (const f of alive(B.foes)) { const [x, y] = foePos(f); Object.keys(f.st).forEach((k, j) => fitText(cut(STATUS[k].name, 48), x * 1.5 - 30 + j * 36, y * 1.5 + 12, 34, STATUS[k].color)); }
  if (B.won) textC('勝　利', 240, 60, '#f8d848', 48);
  if (B.msg) { win(8, 8, 464, 34); const w = textW(B.msg); w > 440 ? fitText(B.msg, 20, 15, 440) : textC(B.msg, 240, 15); }
  for (const p of B.pops) {
    p.t += dt;
    const [x, y] = p.u.ally ? allyPos(p.u).map((v, i) => v + (i ? 6 : 16)) : foePos(p.u).map((v, i) => i ? v - 44 : v);
    textC(p.txt, x * 1.5, y * 1.5 - Math.sin(Math.min(1, p.t * 2) * Math.PI / 2) * 24, p.color, 32);
  }
  B.pops = B.pops.filter(p => p.t < .9);
}

// 技能特效：全部用小方塊畫。kind 對應 SKILLS 的 fx
function drawFx(c, { u, kind, t }) {
  const [x, y] = u.ally ? allyPos(u).map((v, i) => v + (i ? 24 : 16)) : foePos(u).map((v, i) => i ? v - monster(u.id).height / 2 : v);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, rx = x - 20 + (i * 37) % 40;
    if (kind === 'slash') { if (i / 12 < t * 2 && i / 12 > t * 2 - 1) r(c, '#fff', x - 20 + i * 4, y - 20 + i * 4, 4, 3); }
    else if (kind === 'pixel') r(c, ['#f8f060', '#f88040', '#fff'][i % 3], x + Math.cos(a) * t * 36, y + Math.sin(a) * t * 32, 5 - t * 4, 5 - t * 4);
    else if (kind === 'code') { r(c, ['#50f880', '#c0ffc8'][i % 2], x - 24 + (i % 4) * 12, y - 28 + Math.floor(i / 4) * 16 + t * 14, 3 + (i * 5) % 7, 2); r(c, '#208040', x - 24 + (i % 4) * 12, y - 32 + Math.floor(i / 4) * 16 + t * 14, 2, 2); }
    else if (kind === 'data') r(c, ['#58c8f8', '#b0e8ff'][i % 2], x - 30 + ((i * 9 + t * 80) % 60), y - 18 + (i * 11) % 36, 7, 2);
    else if (kind === 'bolt') { const zx = (i % 2 ? 7 : -7) * (1 - t); r(c, ['#f8f860', '#fff'][i % 2], x + zx + Math.sin(t * 20 + i) * 3, y - 40 + i * 6, 5, 6); }
    else if (kind === 'green') { const hy = y + 22 - t * 44 - (i * 13) % 16; r(c, '#80f890', rx - 2, hy, 5, 1); r(c, '#80f890', rx, hy - 2, 1, 5); }
    else if (kind === 'shield') { const k = 22 + Math.sin(t * 6) * 2; r(c, ['#90e0f8', '#4890e0'][i % 2], x + Math.cos(a) * k, y + Math.sin(a) * k * 1.2, 4, 4); }
    else if (kind === 'scan') { if (!i) { r(c, '#50f8c0', x - 26, y - 26 + t * 52, 52, 2); r(c, '#50f8c050', x - 26, y - 34 + t * 52, 52, 8); } }
    else r(c, kind === 'up' ? '#f8c040' : '#8090f8', x - 20 + i * 4, kind === 'up' ? y + 20 - t * 40 + (i % 3) * 6 : y - 20 + t * 40 - (i % 3) * 6, 2, 5);
  }
}
// 終極技能：約 0.7 秒的全螢幕效果，按確定可略過
function drawUlt(c, { t, fx }) {
  const col = { bolt: ['#f8f860', '#ffffff'], pixel: ['#f88040', '#f8f060'], shield: ['#90e0f8', '#80f890'] }[fx];
  r(c, `rgba(8,8,32,${.7 * (1 - Math.abs(t * 2 - 1))})`, -BX, 0, W, H);
  for (let i = 0; i < 90; i++) { const a = i * 2.4, d = ((i * 17) % 60 + t * 220) % 220; r(c, col[i % 2], 150 + Math.cos(a) * d, 110 + Math.sin(a) * d * .7, 2 + d / 30, 2 + d / 30); }
}
