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

// 檢查並修正存檔（自己的舊存檔、玩家匯入的檔案都經過這裡）。壞掉或版本太新回傳 null
// 之後格式有變時：SAVE_VERSION 加 1，並在 MIGRATE 補上「舊版號: 把 g 改成下一版」
const MIGRATE = {};
function fixSave(raw) {
  if (!raw || typeof raw !== 'object' || !Number.isInteger(raw.v) || raw.v > SAVE_VERSION) return null;
  let g = JSON.parse(JSON.stringify(raw));
  while (g.v < SAVE_VERSION) { if (!MIGRATE[g.v]) return null; MIGRATE[g.v](g); g.v++; }
  const base = blankGame(String(g.name || '').slice(0, 10) || '阿新'), out = { ...base };
  for (const k in base) if (k !== 'name' && k in g && (base[k] === null || typeof g[k] === typeof base[k] && Array.isArray(g[k]) === Array.isArray(base[k]))) out[k] = g[k];
  if ('end' in g && ENDINGS[g.end]) out.end = g.end;
  const row = MAPS[out.map] && MAPS[out.map].rows[out.y], num = v => typeof v === 'number' && isFinite(v);
  if (!row || !row[out.x] || !DIRS[out.dir] || !MAPS[(out.spawn || {}).map] || !CHAPTERS[out.ch - 1] || !DIFF[out.diff] || ![out.money, out.sp, out.time, out.day].every(num)) return null;
  for (const id in out.items) if (!ITEMS[id] || !Number.isInteger(out.items[id]) || out.items[id] < 1) delete out.items[id]; else out.items[id] = Math.min(MAX_STACK, out.items[id]);
  for (const id in out.quests) if (!QUESTS[id] || !Number.isInteger(out.quests[id])) delete out.quests[id];
  const ok = m => m && ACTORS[m.id] && Number.isInteger(m.lv) && m.lv >= 1 && m.lv <= GROWTH.maxLv && [m.hp, m.mp, m.exp, m.total].every(num) && SLOTS.every(s => !m[s] || ITEMS[m[s]]) && Array.isArray(m.extra) && m.extra.every(s => SKILLS[s]) && m.skills && Object.keys(m.skills).every(s => SKILLS[s]) && m.perm;
  if (!out.party.length || out.party.length > 4 || out.party[0].id !== 'hero' || ![...out.party, ...out.reserve].every(ok)) return null;
  if (!PEOPLE[out.outfit]) out.outfit = 'hero';
  if (out.title && !TITLES[out.title]) out.title = null;
  return out;
}
const storageOk = () => { try { localStorage.setItem('rookie_dragon_test', '1'); localStorage.removeItem('rookie_dragon_test'); return true; } catch (e) { return false; } };
const SAVE_TAG = 'rookie-vs-dragon'; // 改名前的代號，不可更改，否則舊存檔讀不到
const exportText = () => JSON.stringify({ game: SAVE_TAG, v: SAVE_VERSION, save: G, clear: clears() });
// 回傳 { save, clear } 或錯誤訊息
function parseImport(txt) {
  let d; try { d = JSON.parse(txt); } catch (e) { return '這不是正確的 JSON 檔案。'; }
  if (!d || d.game !== SAVE_TAG) return '這不是《職場勇者傳》的存檔。';
  if (d.v > SAVE_VERSION) return '這份存檔來自較新的遊戲版本，請先更新遊戲。';
  const save = fixSave(d.save); return save ? { save, clear: d.clear } : '存檔內容已經損壞，無法匯入。';
}
const slotKey = i => 'rookie_dragon_save_' + (i + 1);
function saveGame(i) {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  G.date = `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  try { localStorage.setItem(slotKey(i), JSON.stringify(G)); return true; } catch (e) { console.error(e); return false; }
}
function readSave(i) {
  try {
    return fixSave(JSON.parse(localStorage.getItem(slotKey(i))));
  } catch (e) { return null; }
}
// 主線完成度（百分比）
const progressOf = g => { const m = Object.keys(QUESTS).filter(q => QUESTS[q].type === '主線'); return Math.round(m.filter(q => g.quests[q] >= QUESTS[q].steps.length).length / m.length * 100); };
const playTime = s => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`;
