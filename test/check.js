// 靜態檢查：地圖、資料引用、劇本（ID、跳轉、條件、效果、指令）、任務入口、佔位文字、翻譯
let bad = [];
const need = (ok, msg) => { if (!ok) bad.push(msg); };
const condIds = s => s.split(' | ').flatMap(x => x.split(/\s+/)).filter(Boolean);
const KNOWN_FLAGS = new Set();
function eachStep(body, f) { for (const st of body) { f(st); for (const o of st.opts || []) { f(o); eachStep(o.body, f); } } }

// 所有劇情與資料都要有英文
function englishCheck() {
  for (const id in SCRIPT) need(EN_IDS.has(id) || !scriptStrings(SCRIPT[id].body).length, '對話沒有英文：' + id);
  const old = CFG.lang; CFG.lang = 'en'; MISSING.clear(); trCache.clear();
  const walk = v => { if (typeof v === 'string') tr(v); else if (typeof v === 'function') { if (!v.length) walk(v()); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  [ACTORS, ITEMS, SKILLS, STATUS, SPECS, GROWTH, RARITY, ITEM_TABS, SHOPS, DISCOUNT, PAYDAYS, MONSTERS, FLOORS, SPEAKERS, CHAPTERS, ENDINGS, BARKS, BOSS_LINES, ACH_CATS, ACHIEVEMENTS, TITLES, RANKS, PUZZLES, BANTER, SECRETS].forEach(walk);
  for (const n of Object.values(NPCS)) walk([n.name, n.title, n.trait, n.past]); for (const m of Object.values(MAPS)) walk(m.name);
  for (const q of Object.values(QUESTS)) walk([q.name, q.type, q.place, q.intro, q.when, q.steps, q.eff]);
  for (const s of MISSING) need(false, '資料沒有英文：' + s);
  CFG.lang = old; trCache.clear();
}
function checkAll() {
  newGame('Alex'); englishCheck();
  newGame('測試員');
  const evs = {};
  for (const [id, m] of Object.entries(MAPS)) {
    m.rows.forEach((row, y) => { need(row.length === m.rows[0].length, `${id} 第 ${y} 列長度不對`); for (const ch of row) need(TILES[ch], `${id} 未知圖塊 ${ch}`); });
    need(m.rows[0].length <= 31, id + ' 太寬，迷霧位元不夠');
    const seen = new Set();
    for (const o of m.objs) {
      evs[o.ev] = 1;
      need(STORY[o.ev] || TALK[o.ev], `${id}/${o.id} 沒有事件或對話：${o.ev}`);
      need(!seen.has(o.id), `${id} 物件 ID 重複 ${o.id}`); seen.add(o.id);
      if (o.chest) { need(o.chest[0] === 'exp' || ITEMS[o.chest[0]], `${id}/${o.id} 寶箱物品 ${o.chest[0]}`); need(!o.puzzle || PUZZLES[o.puzzle], '謎題 ' + o.puzzle); }
      if (o.spr) need(PEOPLE[o.spr], '人物圖 ' + o.spr);
      const ch = m.rows[o.y] && m.rows[o.y][o.x];
      need(ch && (o.on || o.hidden ? TILES[ch].solid : !TILES[ch].solid), `${id}/${o.id} 位置不對（${ch}）`);
      for (const c of [o.mark, o.when]) if (c) try { anyCond(c); condIds(c).forEach(k => checkCond(k, `${id}/${o.id}`)); } catch (e) { bad.push(`${id}/${o.id} ${e.message}`); }
      need(reachable(m, o), `${id}/${o.id} 走不到`);
    }
    for (const t of m.triggers || []) need(STORY[t.ev] || TALK[t.ev], '觸發點 ' + t.ev);
    for (const [ids] of (m.foes || { pool: [] }).pool) for (const e of ids) need(MONSTERS[e] && MON_ART[e], '怪物 ' + e);
  }
  const chests = Object.values(MAPS).flatMap(m => m.objs.filter(o => o.chest).map(o => o.id));
  need(new Set(chests).size === chests.length, '寶箱 ID 重複：' + chests.filter((c, i) => chests.indexOf(c) !== i));
  for (const f of FLOORS) { need(!f.map || MAPS[f.map], '樓層 ' + f.map); need(!f.need || TALK['deny.' + f.need] || TALK['deny.floor'], f.need); }
  for (const id in MONSTERS) { const m = MONSTERS[id]; need(MON_ART[id], '怪物圖 ' + id); need(SKILLS[m.weak], id); for (const [d] of m.drop) need(ITEMS[d], id + ' 掉落 ' + d); for (const p of m.phases || []) need(!p.weak || SKILLS[p.weak], id + ' 階段弱點'); if (m.boss && id !== 'dragon') need(BOSS_LINES[id], 'Boss 台詞 ' + id); }
  for (const a of Object.values(ACTORS)) for (const [, s] of a.skills) need(SKILLS[s], s);
  for (const s of Object.values(SHOPS)) { cond(s.when); for (const [i, , c] of s.stock) { need(ITEMS[i], s.name + i); cond(c); } }
  for (const b of BANTER) { cond(b.when); need(ACTORS[b.who] && (!b.with || ACTORS[b.with]), '閒聊 ' + b.t); }
  for (const s of SECRETS) cond(s[1]);

  // 劇本
  const quests = {};
  for (const n of Object.values(SCRIPT)) {
    try { for (const c of n.when.split(/\s+/).filter(Boolean)) { cond(c, true); checkCond(c, n.id); } } catch (e) { bad.push(n.id + ' ' + e.message); }
    need(n.body.length, n.id + ' 是空的');
    eachStep(n.body, st => {
      if (st.t !== undefined) {
        need(!/TODO|待補|佔位|placeholder|XXX|undefined/i.test(st.t.replace('寫滿 TODO', '')), `${n.id} 佔位文字：${st.t}`);
        if (st.who) need(speakerName(st.who) !== undefined, `${n.id} 不認識的說話者 ${st.who}`);
        if (st.opts) need(st.opts.length > 1, n.id + ' 只有一個選項');
      }
      if (st.eff !== undefined) { const g = G; G = JSON.parse(JSON.stringify(G)); try { effect(st.eff); for (const k of Object.keys(G.rel)) need(NPCS[k], `${n.id} 信任對象 ${k}`); for (const k of Object.keys(G.lean)) need(['team', 'solo', 'self', 'power'].includes(k), `${n.id} 傾向 ${k}`); } catch (e) { bad.push(n.id + ' ' + e.message); } G = g; }
      if (st.goto && st.goto[0] === '@') evs[st.goto.slice(1)] = 1;
      else if (st.goto) need(SCRIPT[st.goto], `${n.id} 跳到不存在的 ${st.goto}`);
      if (st.cmd) {
        const [a, b] = st.args, ok = { give: () => ITEMS[a], take: () => ITEMS[a], rel: () => NPCS[a], lean: () => 1, quest: () => QUESTS[a], done: () => QUESTS[a], fail: () => QUESTS[a] && SCRIPT[a + '.fail'], check: () => QUESTS[a], learn: () => ACTORS[a] && SKILLS[b], battle: () => a.split(',').every(x => MONSTERS[x]) && a.split(',').length <= 3, join: () => ACTORS[a], leave: () => ACTORS[a], puzzle: () => PUZZLES[a], song: () => !a || SONGS[a], warp: () => MAPS[a], pay: () => PAYDAYS[a], shop: () => SHOPS[a], pic: () => !a || MON_ART[a], chapter: () => CHAPTERS[a - 1], day: () => +a > 0 }[st.cmd];
        need(CMD[st.cmd], `${n.id} 沒有這個指令 ${st.cmd}`); need(!ok || ok(), `${n.id} 指令參數 !${st.cmd} ${st.args}`);
        if (st.cmd === 'quest') (quests[a] ||= []).push(n.id);
      }
    });
  }
  for (const q in QUESTS) { need(quests[q], '任務沒有入口 ' + q); if (QUESTS[q].type !== '主線') need(SCRIPT[q + '.fail'], q + ' 缺少失敗台詞'); for (const i in QUESTS[q].reward.items || {}) need(ITEMS[i], q + i); need(!QUESTS[q].giver || NPCS[QUESTS[q].giver] || SPEAKERS[QUESTS[q].giver], q + ' 委託人'); }
  // 每個觸發對象都真的存在
  const on = new Set([...Object.keys(evs), ...Object.keys(MAPS).map(m => 'enter.' + m), ...Object.keys(TILES).map(c => 'tile.' + c)]);
  for (const k in TALK) need(on.has(k) || /^(sys|deny)\.|^opening$/.test(k), '沒有人會觸發的對話 @' + k);
  for (const k of Object.keys(NPCS)) need(TALK[k] || k === 'nurse', 'NPC 沒有台詞 ' + k);
  // 對話遮蔽：同一對象前面有「無條件」的段落，後面就永遠說不到
  for (const k in TALK) { const i = TALK[k].findIndex(d => !d.when && !/^ch\d\./.test(d.id)); if (i >= 0) for (const d of TALK[k].slice(i + 1)) need(!d.when, `${d.id} 被 ${TALK[k][i].id} 擋住，永遠說不到`); }
  return bad;
}
function checkCond(tk, where) {
  const m = tk.match(/^([\w.]+?)(>=|<=|=)(\w+)$/), f = tk.match(/^[+-](\w+)$/);
  if (f) { if (!/^c_|^pz_|^v_|^ch\d$|^end|^weak_/.test(f[1])) KNOWN_FLAGS.add(f[1] + '｜' + where); return; }
  if (!m) return;
  const [a, b] = m[1].split('.');
  need(b ? ['item', 'party', 'rel', 'lean', 'cnt'].includes(a) : QUESTS[a] || ['ch', 'day', 'map', 'rank', 'kills', 'ending', 'money', 'end'].includes(a), `${where} 條件 ${tk}`);
}
// 每個被檢查的旗標，都要有地方會設定
function flagCheck(allSrc) {
  for (const s of KNOWN_FLAGS) { const [f, where] = s.split('｜'); need(new RegExp(`!flag ${f}\\b|<[^>]*\\+${f}\\b|flags\\.${f}\\s*=|flags\\[`).test(allSrc) && (new RegExp(`!flag ${f}\\b|<[^>]*\\+${f}\\b|flags\\.${f} = `).test(allSrc) || ['badge', 'card', 'qaOpen'].includes(f)), `${where} 的旗標 ${f} 沒有地方設定`); }
}
function reachable(m, o) {
  const solid = (x, y) => { const ch = m.rows[y] && m.rows[y][x]; return !ch || TILES[ch].solid && ch !== 'H' || m.objs.some(p => p.x === x && p.y === y && !p.when); };
  const q = [m.spawn.slice(0, 2)], seen = new Set([q[0].join()]);
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of Object.values(DIRS)) {
      const a = x + dx, b = y + dy;
      if (a === o.x && b === o.y) return true;
      const ch = m.rows[b] && m.rows[b][a];
      if (ch && TILES[ch].counter && a + dx === o.x && b + dy === o.y) return true;
      if (!solid(a, b) && !seen.has(a + ',' + b)) { seen.add(a + ',' + b); q.push([a, b]); }
    }
  }
  return false;
}
