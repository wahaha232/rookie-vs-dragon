// 劇本引擎。劇本在 script/*.js，是純文字，格式說明見 README。
const SCRIPT = {}, TALK = {}; // SCRIPT[對話 ID]；TALK[觸發對象] = 依檔案順序排列的對話

function addScript(src) {
  let node = null, q = null;
  for (const raw of src.split('\n')) {
    const s = raw.trim();
    if (!s || s.startsWith('//')) continue;
    if (s[0] === '=') {
      const m = s.match(/^=(\S+)(?:\s+@(\S+))?(?:\s+\[(.*)\])?$/);
      if (!m || SCRIPT[m[1]]) throw Error('劇本標頭有誤或 ID 重複：' + s);
      node = SCRIPT[m[1]] = { id: m[1], on: m[2], when: m[3] || '', body: [] };
      if (m[2]) (TALK[m[2]] ||= []).push(node);
      q = null; continue;
    }
    if (s[0] === '*') {
      const m = s.match(/^\*\s*(.+?)(?:\s*<(.*)>)?$/);
      if (!q) throw Error('選項前面沒有問句：' + node.id + ' ' + s);
      q.opts.push({ t: m[1], eff: m[2] || '', body: [] });
      continue;
    }
    if (!/^\s{2}/.test(raw)) q = null;
    const to = q ? q.opts[q.opts.length - 1].body : node.body;
    if (s[0] === '!') { const [cmd, ...args] = s.slice(1).split(/\s+/); to.push({ cmd, args }); }
    else if (s[0] === '>') to.push({ goto: s.slice(1).trim() });
    else {
      const m = s.match(/^(\??)([\w*-]+):\s*(.+)$/);
      if (!m) throw Error('看不懂的劇本：' + node.id + ' ' + s);
      const st = { who: m[2], t: m[3].replaceAll('|', '\n') };
      if (m[1]) { st.opts = []; if (q) throw Error('選項裡不能再放問句，請用 > 跳到另一段：' + node.id); q = st; }
      to.push(st);
    }
  }
}

// 條件：以空白分隔、全部成立才算。例：m1=2　n1=none/done/failed　+旗標　-旗標　rel.qa>=2　item.card>=1　ch=1　map=rd　party.qa>=1
function condValue(k) {
  const [a, b] = k.split('.');
  if (b) return a === 'item' ? G.items[b] || 0 : a === 'party' ? (member(b) ? 1 : 0) : (G[a] && G[a][b]) || 0;
  if (QUESTS[a]) return G.quests[a] === undefined ? 'none' : G.quests[a] < 0 ? 'failed' : questDone(a) ? 'done' : G.quests[a];
  return a === 'ending' ? endingOf(G) : a === 'rank' ? rankOf() : G[a];
}
function cond(str, first) {
  return !str || str.split(/\s+/).every(tk => {
    if (tk === 'new') return first;
    if (tk[0] === '+') return !!G.flags[tk.slice(1)];
    if (tk[0] === '-') return !G.flags[tk.slice(1)];
    const m = tk.match(/^([\w.]+?)(>=|<=|=)(\w+)$/);
    if (!m) throw Error('看不懂的條件：' + tk);
    let v = condValue(m[1]);
    if (m[2] === '=') return String(v) === m[3];
    if (v === 'done') v = 99;
    return typeof v === 'number' && (m[2] === '>=' ? v >= +m[3] : v <= +m[3]);
  });
}

const leads = (body, q, deep = 0) => body.some(s => s.cmd === 'quest' && s.args[0] === q || s.goto && SCRIPT[s.goto] && deep < 5 && leads(SCRIPT[s.goto].body, q, deep + 1) || (s.opts || []).some(o => leads(o.body, q, deep)));
const movesMain = d => { const m = d.when.match(/(?:^| )(m\d|ch\d_\d)=\d/); return !!m && (d.main ??= leads(d.body, m[1])); };
// 找出對象目前該說的話：取第一個符合條件的；若有多段條件相同，輪流說
function pickTalk(on) {
  const n = G.talk[on] || 0, ok = (TALK[on] || []).filter(d => cond(d.when, !n));
  if (!ok.length) return null;
  // 前面章節的舊台詞（ID 以 ch1. 等開頭）排到最後，有新的就不再說
  const old = d => { const m = d.id.match(/^ch(\d)\./); return m && +m[1] < G.ch; }, now = ok.filter(d => !old(d)), use = now.length ? now : ok;
  const main = use.find(movesMain); // 會推進主線的對話優先，婉拒過的支線邀請不會擋路
  if (main) return main;
  const same = use.filter(d => d.when === use[0].when);
  return same[n % same.length];
}
async function talk(on) {
  const d = pickTalk(on);
  if (!d) return false;
  await playNode(d.id);
  G.talk[on] = (G.talk[on] || 0) + 1;
  return true;
}
const playNode = id => { if (!SCRIPT[id]) throw Error('對話不存在：' + id); return playBody(SCRIPT[id].body, id); };

const speakerName = w => w === 'me' || w === 'me*' ? '{名}' : w === '-' ? '' : w in NPCS ? NPCS[w].name : SPEAKERS[w];
const thought = s => /^[（(][^]*[）)]$/.test(s) ? s : `（${s}）`; // 劇本已自己寫括號的就不再加一層
async function playBody(body, node) { // 回傳 false 表示這段到此為止
  for (const st of body) {
    if (st.cmd) { if (await CMD[st.cmd](...st.args) === false) return false; }
    else if (st.goto) { await (st.goto[0] === '@' ? talk(st.goto.slice(1)) : playNode(st.goto)); return false; } // @對象：依條件挑一段
    else {
      const i = await say(speakerName(st.who), st.who === 'me*' ? thought(tr(st.t)) : st.t, st.opts && st.opts.map(o => o.t));
      if (!st.opts) continue;
      const o = st.opts[i];
      effect(o.eff);
      if (o.eff && node) G.choices[node] = [st.t, o.t]; // 劇情回顧用
      if (await playBody(o.body, node) === false) return false;
    }
  }
  return true;
}

const bump = (group, k, n = 1) => { G[group][k] = (G[group][k] || 0) + Number(n); };
// 選項效果：rel.qa+1 信任　lean.team 傾向+1　+旗標
function effect(str) {
  for (const tk of str.split(/\s+/).filter(Boolean)) {
    const m = tk.match(/^(rel|lean)\.(\w+?)([+-]\d+)?$/);
    if (m) bump(m[1], m[2], m[3] || 1);
    else if (tk[0] === '+') G.flags[tk.slice(1)] = 1;
    else throw Error('看不懂的效果：' + tk);
  }
}

// 劇本指令（! 開頭）
const CMD = {
  async give(id, n = 1) { addItem(id, +n); await tell(`獲得了「${ITEMS[id].name}」${n > 1 ? ' ×' + n : ''}！`); },
  take(id, n = 1) { addItem(id, -n); },
  flag(f) { G.flags[f] = 1; },
  rel(k, n) { bump('rel', k, n); },
  lean(k) { bump('lean', k); },
  quest: id => G.quests[id] === undefined ? questStart(id) : questNext(id),
  done: id => questFinish(id),
  async fail(id) { await questFail(id); },
  async check(id, ...flags) { if (flags.every(f => G.flags[f])) await questNext(id); }, // 線索都齊了就推進任務
  async learn(who, s) { const m = member(who); if (m && !skillsOf(m).includes(s)) { m.extra.push(s); await tell(`${actorName(who)}學會了「${SKILLS[s].name}」！`); await bark(who, 'learn'); } },
  async battle(ids) { return await battle(ids.split(','), { flee: false }) === 'win'; },
  async join(id) {
    if (member(id)) return;
    joinParty(id, Math.max(2, member('hero').lv));
    P.fx = P.fox = G.x; P.fy = P.foy = G.y;
    await tell(`「${ACTORS[id].name}」加入了隊伍！`);
  },
  async leave(id) { G.party = G.party.filter(m => m.id !== id); G.reserve = G.reserve.filter(m => m.id !== id); await tell(`「${ACTORS[id].name}」暫時離開了隊伍。`); },
  heal() { healAll(); all().forEach(m => { m.tired = 0; }); },
  async fangcome() { if (cond('n15=done')) { G.flags.weak_dragon = 1; await playNode('ch7.fang.help'); } },
  async gate() { if (cond('m5=2') && !G.flags.gateSeen) { G.flags.gateSeen = 1; await playNode('ch1.gate'); } },
  async second() { if (!G.flags.pz_bug) return await playNode('ch1.desk.second') ; }, // 先看懂程式就少打一場
  puzzle: id => playPuzzle(id), // 失敗回傳 false，中止這段對話
  day(n) { G.day = Math.max(G.day, +n); },
  song(id) { FX.song = id || ''; },
  async warp(map) { await gotoMap(map); visitFloor(); },
  async pay(id) { const n = pay(id); if (n) await tell(`【${PAYDAYS[id][2]}】收到 ${n} SP（薪資點數）！`); },
  shop: id => openShop(id),
  rest: () => STORY.seat(),
  async shake() { FX.shake = .7; await wait(500); },
  async pic(id) { await fade(1); FX.pic = id || null; await fade(0); },
  async chapter(n) { G.ch = +n; G.day = CHAPTERS[n - 1].days[0]; for (let i = 2; i <= n; i++) G.flags['ch' + i] = 1; healAll(); pendingSave = true; await card([`第${'一二三四五六七'[n - 1]}章`, CHAPTERS[n - 1].title, `試用期第 ${G.day} 天`]); for (const k in PAYDAYS) if (PAYDAYS[k][0] && G.day >= PAYDAYS[k][0]) await CMD.pay(k); },
  async card(...lines) { await card(lines.map(l => l.replaceAll('_', ' '))); },
  async ending() {
    const e = endingOf(G);
    G.flags['end' + e] = 1; G.end = e; FX.song = 'end'; checkAchievements();
    await playNode('end.' + e);
    await resumeScreen(); recordClear(e); pendingSave = true; FX.song = '';
  },
};

// 全螢幕字卡，按確定繼續
async function card(lines) {
  await fade(1);
  const off = panel(() => {
    uctx.fillStyle = '#080818'; uctx.fillRect(-UX, 0, UW, UH);
    lines.forEach((l, i) => { const s = fillName(tr(l)); textC(s, 240, 180 - lines.length * 16 + i * 34, i ? '#fff' : '#f8d848', i < 2 && textW(s, 32) <= 600 ? 32 : 16); });
  });
  await fade(0);
  await new Promise(res => { const close = addUI({ draw() {}, key(k) { if (k === 'ok') { close(); res(); } } }); });
  await fade(1); off(); await fade(0);
}
