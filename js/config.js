// 玩家設定（獨立於存檔）、語系。翻譯資料在 lang/*.js
const CFG_KEY = 'rookie_dragon_config', CLEAR_KEY = 'rookie_dragon_clear';
const CFG_DEFAULT = { lang: 'zh', bgm: 4, sfx: 6, text: 1, anim: 1, msg: 1, scale: 0, mini: 1, keys: {} };
const KEY_ACTS = ['up', 'down', 'left', 'right', 'ok', 'no'];
const CFG_MAX = { bgm: 10, sfx: 10, text: 3, anim: 2, msg: 2, scale: 3, mini: 1 }; // 都是 0 到上限的整數
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const has = (table, k) => typeof k === 'string' && Object.hasOwn(table, k); // 避免 constructor 這類內建名稱被當成資料
// 讀出一個物件；沒有資料、JSON 損壞或不是物件時回傳空物件
function readJson(k) {
  try { const v = JSON.parse(localStorage.getItem(k)); return isObj(v) ? v : {}; } catch (e) { return {}; }
}
// 逐欄檢查，有問題的欄位用預設值，其他欄位保留玩家的設定
function normalizeConfig(raw) {
  const src = isObj(raw) ? raw : {}, out = { ...CFG_DEFAULT, keys: {} };
  if (src.lang === 'zh' || src.lang === 'en') out.lang = src.lang;
  for (const k in CFG_MAX) if (Number.isInteger(src[k]) && src[k] >= 0 && src[k] <= CFG_MAX[k]) out[k] = src[k];
  if (isObj(src.keys)) for (const k of KEY_ACTS) if (typeof src.keys[k] === 'string' && /^\w{1,30}$/.test(src.keys[k])) out.keys[k] = src.keys[k];
  return out;
}
const writeJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { console.error(e); return false; } };
let CFG = normalizeConfig(readJson(CFG_KEY));
const saveCfg = () => writeJson(CFG_KEY, CFG);
const SPEED = [1.6, 1, .5]; // 慢、普通、快：等待時間的倍率

// ── 語系：程式與資料都寫中文，畫字時才翻譯。DICT 是整句對照，PATS 是含 {0} {1} 的句型
const DICT = {}, PATS = [], trCache = new Map(), MISSING = new Set();
const CJK = /[\u3000-\u9fff\uff01-\uff5e]/;
function addLang(o) {
  for (const [k, v] of Object.entries(o)) {
    if (!/\{\d\}/.test(k)) { DICT[k] = v; continue; }
    const order = [...k.matchAll(/\{(\d)\}/g)].map(m => +m[1]);
    PATS.push({ k, v, order, re: new RegExp('^' + k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '([\\s\\S]+?)') + '$') });
  }
  PATS.sort((a, b) => b.k.replace(/\{\d\}/g, '').length - a.k.replace(/\{\d\}/g, '').length); // 固定文字多的先比
}
// 依資料 ID 翻譯：langData(ITEMS, { kb0: '鍵盤|說明|來源' })，順序＝該筆資料裡的中文欄位由上到下，數量不符會直接報錯
const langFields = (e, skip) => typeof e === 'string' ? (CJK.test(e) ? [e] : []) : e && typeof e === 'object' ? Object.keys(e).filter(k => !skip.includes(k)).flatMap(k => langFields(e[k], skip)) : [];
function langData(table, o, skip = []) {
  for (const id in o) {
    const zh = langFields(table[id], skip), en = o[id].split('|');
    if (zh.length !== en.length) throw Error(`英文資料 ${id}：${en.length} 段，中文 ${zh.length} 段`);
    zh.forEach((z, i) => { DICT[z] = en[i]; });
  }
}
// 劇本翻譯：同一個對話 ID 底下，一行對一句，順序是台詞、選項、選項內的台詞（由上到下）
const scriptStrings = body => body.flatMap(s => s.t === undefined ? [] : [s.t, ...(s.opts || []).flatMap(o => [o.t, ...scriptStrings(o.body)])]);
const EN_IDS = new Set();
function addEnglish(src) {
  let id = null, lines = [];
  const flush = () => {
    if (!id) return;
    const zh = SCRIPT[id] && scriptStrings(SCRIPT[id].body);
    if (!zh || zh.length !== lines.length) throw Error(`英文劇本 ${id}：${lines.length} 行，中文 ${zh ? zh.length : '不存在'} 行`);
    zh.forEach((z, i) => { DICT[z] = lines[i].replaceAll('|', '\n'); }); EN_IDS.add(id);
  };
  for (const raw of src.split('\n')) {
    const s = raw.trim();
    if (!s || s.startsWith('//')) continue;
    if (s[0] === '=') { flush(); id = s.slice(1); lines = []; } else lines.push(s);
  }
  flush();
}
function tr(s) {
  if (CFG.lang === 'zh' || !CJK.test(s)) return s;
  if (trCache.has(s)) return trCache.get(s);
  const v = translate(s);
  if (trCache.size > 5000) trCache.clear();
  trCache.set(s, v);
  return v;
}
function translate(s) {
  if (DICT[s] !== undefined) return DICT[s];
  if (s.includes('\n')) return s.split('\n').map(tr).join('\n');
  for (const p of PATS) {
    const m = s.match(p.re);
    if (m) return p.v.replace(/\{(\d)\}/g, (_, n) => tr(m[p.order.indexOf(+n) + 1].trim()));
  }
  for (const [sep, to] of [['　', '  '], ['、', ', '], ['，', ', '], ['／', '/']]) if (s.includes(sep)) return s.split(sep).map(tr).join(to);
  if (!(G && s.includes(G.name))) MISSING.add(s);
  return s;
}
