// 遊戲狀態 G（純資料，可直接轉 JSON 存檔）與角色數值計算
let G = null;
const SAVE_VERSION = 1, SAVE_SLOTS = 3, AUTO = 3; // 第 4 格是自動存檔

const blankGame = name => ({ v: SAVE_VERSION, name, map: 'lobby', x: 12, y: 12, dir: 'up', flags: {}, quests: {}, items: {}, rel: {}, lean: {}, cnt: {}, got: {}, talk: {}, ach: {}, scan: {}, title: null, outfit: 'hero', outfits: ['hero'], sp: 0, money: START_MONEY, paid: {}, stock: {}, ch: 1, day: 1, kills: 0, time: 0,
    spawn: { map: 'lobby', x: 12, y: 3, dir: 'down' }, party: [], reserve: [], seen: {}, dex: {}, up: {}, track: '', choices: {}, diff: 1, ng: 0, date: '' });
function newGame(name, diff = 1) {
  G = { ...blankGame(name), diff };
  joinParty('hero', 1);
}
const all = () => [...G.party, ...G.reserve]; // 出戰＋後備

const STATS = ['hp', 'mp', 'atk', 'def', 'matk', 'mdef', 'spd'], STAT_NAME = { hp: 'HP', mp: 'MP', atk: 'ATK', def: 'DEF', matk: 'MATK', mdef: 'MDEF', spd: 'SPD' };
const SLOTS = ['weapon', 'armor', 'acc', 'acc2'];
// 裝備特殊效果：取出全身裝備的某一種 fx
const gearFx = (m, k) => SLOTS.map(s => m[s] && ITEMS[m[s]].fx && ITEMS[m[s]].fx[k]).filter(Boolean);
const actorName = id => id === 'hero' ? G.name : ACTORS[id].name;
const member = id => all().find(m => m.id === id);

// 強化：每級讓裝備原有的攻防能力提升兩成（至少 1 點）。同名裝備共用強化等級
const UP_STATS = ['atk', 'def', 'matk', 'mdef'];
function gearStat(id, k) {
  const v = ITEMS[id].stat[k] || 0, up = G.up[id] || 0;
  return v && up && UP_STATS.includes(k) ? v + Math.max(up, Math.round(v * .2 * up)) : v;
}
function stats(m) {
  const a = ACTORS[m.id], s = {};
  for (const k of STATS) {
    s[k] = Math.floor(a.base[k] + a.grow[k] * (m.lv - 1));
    s[k] += m.perm[k] || 0;
    if (m.id === 'hero' && G.title) s[k] += (TITLES[G.title].stat || {})[k] || 0;
    for (const slot of SLOTS) if (m[slot]) s[k] += gearStat(m[slot], k);
  }
  return s;
}
function joinParty(id, lv) {
  const m = { id, lv, exp: 0, total: 0, hp: 0, mp: 0, weapon: null, armor: null, acc: null, acc2: null, row: ACTORS[id].row || 0, tired: 0, perm: {}, extra: [], skills: {} };
  Object.assign(m, ACTORS[id].equip);
  (G.party.length < 4 ? G.party : G.reserve).push(m);
  healMember(m);
}
function healMember(m) { const s = stats(m); m.hp = s.hp; m.mp = s.mp; }
const healAll = () => all().forEach(healMember);
const clampMember = m => { const s = stats(m); m.hp = Math.min(m.hp, s.hp); m.mp = Math.min(m.mp, s.mp); };

function addItem(id, n = 1) {
  G.items[id] = Math.min(MAX_STACK, (G.items[id] || 0) + n);
  if (G.items[id] <= 0) delete G.items[id];
  if (n > 0 && !G.got[id]) { // 取得紀錄（成就用）
    G.got[id] = 1;
    if (ITEMS[id].type === 'col') bump('cnt', 'col');
    if (ITEMS[id].type === 'weapon' && ITEMS[id].r >= 2) bump('cnt', 'rare');
  }
}
const itemList = (...types) => Object.keys(ITEMS).filter(id => G.items[id] && types.includes(ITEMS[id].type)); // 依資料順序，永遠是整理好的

// 使用消耗品，成功才扣數量並回傳訊息；沒有效果回傳 null。unit 是戰鬥單位（平時沒有）
function useItemOn(id, m, unit) {
  const it = ITEMS[id];
  if (!G.items[id] || it.type !== 'use' || it.only === (unit ? 'field' : 'battle')) return null;
  const units = unit ? B.party : [], msgs = [];
  for (const t of it.all ? G.party : [m]) {
    const s = stats(t), nm = actorName(t.id), u = units.find(x => x.m === t);
    if (it.revive) { if (t.hp <= 0) { t.hp = Math.ceil(s.hp * it.revive); msgs.push(`${nm}重新振作起來了！`); } continue; }
    if (t.hp <= 0) continue;
    for (const k of ['hp', 'mp']) { const v = Math.min(it[k] || 0, s[k] - t[k]); if (v > 0) { t[k] += v; msgs.push(`${nm}恢復了 ${v} 點 ${k.toUpperCase()}！`); } }
    if (it.cure && u) { const had = it.cure.filter(c => u.st[c]); had.forEach(c => delete u.st[c]); if (had.length) msgs.push(`${nm}的「${had.map(c => STATUS[c].name).join('、')}」解除了！`); }
    if (it.buf && u) { u.buf[it.buf.stat] = { mul: it.buf.mul, turns: 3 }; msgs.push(`${nm}的能力提升了！`); }
    if (it.perm) for (const k in it.perm) { t.perm[k] = (t.perm[k] || 0) + it.perm[k]; msgs.push(`${nm}的 ${STAT_NAME[k]} 永久提升了 ${it.perm[k]} 點！`); }
  }
  if (it.reveal) { B.foes.forEach(f => { G.scan[f.id] = 1; }); msgs.push('敵人的資訊全部揭露了！'); }
  if (it.escape) { if (!B.flee) return null; B.escaped = true; msgs.push('「抱歉，我有個會。」'); }
  if (!msgs.length) return null;
  addItem(id, -1);
  return it.all && msgs.length > 1 ? '全隊都恢復了！' : msgs.join('');
}

// ── 檢查存檔與通關紀錄（自己的舊存檔、玩家匯入的檔案都經過這裡）
const isNum = v => typeof v === 'number' && isFinite(v);
// 範圍內的整數；不是數字就用預設值 d
const intIn = (v, min, max, d = min) => isNum(v) ? Math.min(max, Math.max(min, Math.floor(v))) : d;
const BIG = 1e9;
// 逐項檢查物件：fix(值, 名稱) 回傳修正後的值，回傳 undefined 就丟掉這一項
function fixMap(o, fix) {
  const out = {};
  if (isObj(o)) for (const k of Object.keys(o)) { const v = k === '__proto__' ? undefined : fix(o[k], k); if (v !== undefined) out[k] = v; }
  return out;
}
const fixMarks = (o, table) => fixMap(o, (v, k) => v && (!table || has(table, k)) ? 1 : undefined); // 有發生過就是 1
const fixCounts = o => fixMap(o, v => isNum(v) ? intIn(v, 0, BIG) : undefined);
const fixList = (a, good) => Array.isArray(a) ? [...new Set(a)].filter(good) : [];
const fixAch = o => fixMap(o, (v, k) => v && has(ACHIEVEMENTS, k) ? { ch: intIn(v.ch, 1, CHAPTERS.length), date: typeof v.date === 'string' ? v.date : '' } : undefined);
const fixDex = o => fixMap(o, (v, k) => isObj(v) && has(MONSTERS, k) ? { kills: intIn(v.kills, 0, BIG) } : undefined);
const fixOutfits = a => { const l = fixList(a, k => has(PEOPLE, k)); return l.includes('hero') ? l : ['hero', ...l]; };
const fixTitle = t => has(TITLES, t) ? t : null;
const isGear = (id, type) => has(ITEMS, id) && ITEMS[id].type === type;
const validPos = p => isObj(p) && has(MAPS, p.map) && has(DIRS, p.dir) && Number.isInteger(p.x) && Number.isInteger(p.y) && !!(MAPS[p.map].rows[p.y] || '')[p.x];

// 一位隊員。是誰、等級、學會的技能猜不出來，有錯就回傳 null；其他欄位可以修正
function fixMember(m) {
  if (!isObj(m) || !has(ACTORS, m.id) || !Number.isInteger(m.lv) || m.lv < 1 || m.lv > GROWTH.maxLv) return null;
  if (!Array.isArray(m.extra) || !m.extra.every(s => has(SKILLS, s)) || !isObj(m.skills) || !Object.keys(m.skills).every(s => has(SKILLS, s))) return null;
  const out = { id: m.id, lv: m.lv, exp: intIn(m.exp, 0, Math.max(0, expNext(m.lv) - 1)), total: intIn(m.total, 0, BIG), hp: intIn(m.hp, 0, BIG, BIG), mp: intIn(m.mp, 0, BIG, BIG) };
  for (const s of SLOTS) out[s] = isGear(m[s], s === 'acc2' ? 'acc' : s) ? m[s] : null;
  return Object.assign(out, { row: m.row ? 1 : 0, tired: m.tired ? 1 : 0, perm: fixMap(m.perm, (v, k) => STATS.includes(k) && isNum(v) ? intIn(v, 0, 999) : undefined), extra: [...new Set(m.extra)], skills: fixMap(m.skills, v => intIn(v, 1, 3)) });
}

// 回傳檢查過的存檔；版本太新或重要資料猜不出來時回傳 null（原本的資料仍留在瀏覽器裡）
// 之後格式有變時：SAVE_VERSION 加 1，並在 MIGRATE 補上「舊版號: 把 g 改成下一版」
const MIGRATE = {};
function fixSave(raw) {
  if (!isObj(raw) || !Number.isInteger(raw.v) || raw.v > SAVE_VERSION) return null;
  const g = JSON.parse(JSON.stringify(raw));
  while (g.v < SAVE_VERSION) { if (!MIGRATE[g.v]) return null; MIGRATE[g.v](g); g.v++; }
  if (!validPos(g) || !Number.isInteger(g.ch) || !CHAPTERS[g.ch - 1]) return null;
  if (!Array.isArray(g.party) || !g.party.length || g.party.length > 4) return null;
  const party = g.party.map(fixMember), reserve = (Array.isArray(g.reserve) ? g.reserve : []).map(fixMember);
  const ids = [...party, ...reserve].map(m => m && m.id);
  if (ids.includes(null) || new Set(ids).size !== ids.length || ids[0] !== 'hero') return null;

  const base = blankGame((typeof g.name === 'string' ? g.name : '').slice(0, 10) || '阿新'), out = { ...base, party, reserve };
  for (const k of ['map', 'x', 'y', 'dir', 'ch']) out[k] = g[k];
  for (const k of ['sp', 'money', 'kills', 'ng']) out[k] = intIn(g[k], 0, BIG, base[k]);
  out.day = intIn(g.day, 1, BIG);
  out.time = isNum(g.time) ? Math.max(0, g.time) : 0;
  out.diff = Number.isInteger(g.diff) && DIFF[g.diff] ? g.diff : base.diff;
  if (validPos(g.spawn)) out.spawn = { map: g.spawn.map, x: g.spawn.x, y: g.spawn.y, dir: g.spawn.dir };

  out.flags = fixMarks(g.flags);
  out.quests = fixMap(g.quests, (v, k) => has(QUESTS, k) && Number.isInteger(v) && v >= -1 ? Math.min(v, QUESTS[k].steps.length) : undefined); // -1 是失敗
  out.items = fixMap(g.items, (v, k) => has(ITEMS, k) && Number.isInteger(v) && v >= 1 ? Math.min(MAX_STACK, v) : undefined);
  const points = good => (v, k) => good(k) && isNum(v) ? intIn(v, -999, 999) : undefined;
  out.rel = fixMap(g.rel, points(k => has(NPCS, k))); out.lean = fixMap(g.lean, points(k => ['team', 'self', 'power', 'solo'].includes(k)));
  for (const k of ['cnt', 'talk']) out[k] = fixCounts(g[k]);
  out.got = fixMarks(g.got, ITEMS); out.scan = fixMarks(g.scan, MONSTERS); out.paid = fixMarks(g.paid, PAYDAYS);
  out.ach = fixAch(g.ach); out.dex = fixDex(g.dex);
  out.stock = fixMap(g.stock, (v, k) => has(SHOPS, k) && isObj(v) ? fixCounts(v) : undefined);
  out.seen = fixMap(g.seen, (v, k) => has(MAPS, k) && Array.isArray(v) ? MAPS[k].rows.map((_, y) => Number.isInteger(v[y]) ? v[y] : 0) : undefined);
  out.up = fixMap(g.up, (v, k) => has(ITEMS, k) && Number.isInteger(v) && v >= 1 ? Math.min(3, v) : undefined);
  out.choices = fixMap(g.choices, v => Array.isArray(v) && v.length === 2 && v.every(s => typeof s === 'string') ? v : undefined);

  out.title = fixTitle(g.title); out.outfits = fixOutfits(g.outfits);
  if (has(PEOPLE, g.outfit)) out.outfit = g.outfit;
  if (has(QUESTS, g.track)) out.track = g.track;
  if (typeof g.date === 'string') out.date = g.date;
  if (has(ENDINGS, g.end)) out.end = g.end;

  const old = G; G = out; // stats() 會看目前遊戲的稱號與裝備強化，所以先換成這一份，算完再換回來
  try { [...party, ...reserve].forEach(clampMember); } finally { G = old; }
  return out;
}
// 通關紀錄（二周目用）。有問題的項目丟掉，其他保留
function normalizeClear(raw) {
  const c = isObj(raw) ? raw : {}, ends = fixMarks(c.ends, ENDINGS);
  return { ends, n: Math.max(intIn(c.n, 0, BIG), Object.keys(ends).length), ach: fixAch(c.ach), got: fixMarks(c.got, ITEMS), dex: fixDex(c.dex), scan: fixMarks(c.scan, MONSTERS), outfits: fixOutfits(c.outfits), title: fixTitle(c.title),
    col: fixList(c.col, k => isGear(k, 'col')), gear: fixList(c.gear, k => ['weapon', 'armor', 'acc'].some(t => isGear(k, t))) };
}
// 合併兩份通關紀錄：有過的都留著，次數取大的；稱號與成就日期以通關次數多的那份為準，一樣多就用 a
function mergeClear(a, b) {
  const [lo, hi] = b.n > a.n ? [a, b] : [b, a], out = { n: hi.n, title: hi.title || lo.title };
  for (const k of ['ends', 'ach', 'got', 'scan']) out[k] = { ...lo[k], ...hi[k] };
  for (const k of ['outfits', 'col', 'gear']) out[k] = [...lo[k], ...hi[k]];
  out.dex = fixMap({ ...lo.dex, ...hi.dex }, (_, k) => ({ kills: Math.max(lo.dex[k]?.kills || 0, hi.dex[k]?.kills || 0) }));
  return normalizeClear(out); // 去掉重複
}
// 匯入的通關紀錄欄位型別不對就整份不用
const clearComplete = c => isObj(c) && ['ends', 'ach', 'got', 'dex', 'scan'].every(k => isObj(c[k])) && ['outfits', 'col', 'gear'].every(k => Array.isArray(c[k]));
const storageOk = () => { try { localStorage.setItem('rookie_dragon_test', '1'); localStorage.removeItem('rookie_dragon_test'); return true; } catch (e) { return false; } };
const SAVE_TAG = 'rookie-vs-dragon'; // 改名前的代號，不可更改，否則舊存檔讀不到
const exportText = () => JSON.stringify({ game: SAVE_TAG, v: SAVE_VERSION, save: G, clear: clears() });
// 回傳 { save, clear } 或錯誤訊息
function parseImport(txt) {
  let d; try { d = JSON.parse(txt); } catch (e) { return '這不是正確的 JSON 檔案。'; }
  if (!d || d.game !== SAVE_TAG) return '這不是《職場勇者傳》的存檔。';
  if (d.v > SAVE_VERSION) return '這份存檔來自較新的遊戲版本，請先更新遊戲。';
  let save = null; try { save = fixSave(d.save); } catch (e) { console.error(e); }
  return save ? { save, clear: clearComplete(d.clear) ? normalizeClear(d.clear) : null } : '存檔內容已經損壞，無法匯入。';
}
const slotKey = i => 'rookie_dragon_save_' + (i + 1);
// 欄位裡有讀不出來的資料（損壞或來自較新版本）時，覆蓋之前先另存一份。備份失敗回傳 false
const BAK = '_bak';
function keepBroken(i) {
  try { const raw = localStorage.getItem(slotKey(i)); if (raw && !readSave(i)) localStorage.setItem(slotKey(i) + BAK, raw); return true; } catch (e) { console.error(e); return false; }
}
function saveGame(i) {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  G.date = `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  return keepBroken(i) && writeJson(slotKey(i), G);
}
function readSave(i) {
  try {
    return fixSave(JSON.parse(localStorage.getItem(slotKey(i))));
  } catch (e) { return null; }
}
// 主線完成度（百分比）
const progressOf = g => { const m = Object.keys(QUESTS).filter(q => QUESTS[q].type === '主線'); return Math.round(m.filter(q => g.quests[q] >= QUESTS[q].steps.length).length / m.length * 100); };
const playTime = s => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`;
