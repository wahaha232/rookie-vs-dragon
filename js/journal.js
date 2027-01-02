// 隊伍編制、地圖導航、圖鑑、故事紀錄、設定、二周目、冒險履歷、隊友閒聊
const closeKey = k => k === 'ok' || k === 'no' ? 1 : undefined;
const floorName = map => (FLOORS.find(f => f.map === map) || {}).f || '';

// ── 隊伍：出戰最多 4 人、後備、前後衛
async function partyMenu() {
  for (let i = 0; ;) {
    const ms = all();
    const off = panel(() => {
      win(8, 236, 464, 116);
      text('前衛：正常承受傷害，較容易被鎖定。', 24, 246, '#a0c8f8'); text('後衛：受到的物理傷害減少三成，較不容易被鎖定。', 24, 268, '#a0c8f8');
      text('魔法傷害不受前後排影響。主角必須出戰。', 24, 290, '#a0a0c8'); text('後備隊員也會得到一半的戰鬥 EXP。', 24, 312, '#a0a0c8');
    });
    i = await list({ x: 140, y: 8, w: 332, idx: i, title: `隊伍編制　出戰 ${G.party.length}/4`, items: ms.map(m => ({ t: actorName(m.id), r: `${G.party.includes(m) ? (m.row ? '後衛' : '前衛') : '後備'}　信任 ${m.id === 'hero' ? '-' : G.rel[m.id] || 0}`, icon: (x, y) => uctx.drawImage(person(m.id === 'hero' ? G.outfit : m.id, 'down'), 0, 2, 16, 14, x, y, 16, 14) })) });
    off();
    if (i < 0) return;
    const m = ms[i], on = G.party.includes(m);
    const ops = [['查看能力', () => showStatus(m)]];
    if (on) ops.push([m.row ? '移到前衛' : '移到後衛', () => { m.row = m.row ? 0 : 1; }]);
    if (on && m.id !== 'hero') ops.push(['改為後備', () => { G.party = G.party.filter(x => x !== m); G.reserve.push(m); }]);
    if (!on) ops.push(['加入出戰', async () => {
      if (G.party.length >= 4) { const k = await list({ x: 240, y: 60, w: 200, title: '和誰交換？', items: G.party.map(x => ({ t: actorName(x.id), off: x.id === 'hero' })), idx: 1 }); if (k < 0) return; G.reserve.push(G.party[k]); G.party[k] = m; } else G.party.push(m);
      G.reserve = G.reserve.filter(x => x !== m);
    }]);
    const k = await list({ x: 300, y: 60, w: 160, items: ops.map(o => o[0]) });
    if (k >= 0) await ops[k][1]();
  }
}

// ── 地圖導航
// 任務標記：物件的 mark 條件裡有提到該任務
const markFor = (o, q) => !!q && !!o.mark && o.mark.split(' | ').some(s => s.split(/\s+/).some(t => t.replace(/[<>=].*/, '') === q) && cond(s));
const objsOn = map => MAPS[map].objs.filter(o => o.mark && visible(o) && anyCond(o.mark));
function questFloor(q) {
  const maps = Object.keys(MAPS).filter(m => objsOn(m).some(o => markFor(o, q)));
  return maps.includes(G.map) ? floorName(G.map) : maps.length ? floorName(maps[0]) : '';
}
const MAP_COL = { '#': '#485078', w: '#485078', B: '#485078', E: '#f8a030', H: '#d83030', G: '#a8dcf8', S: '#282c50', X: '#c02038' };
function drawMap(map, x0, y0, s, full) {
  const m = MAPS[map], q = trackedQuest();
  m.rows.forEach((row, y) => [...row].forEach((ch, x) => { r(uctx, isSeen(map, x, y) ? MAP_COL[ch] || (TILES[ch].solid ? '#605878' : '#a8b0d0') : '#0c0c20', x0 + x * s, y0 + y * s, s, s); }));
  for (const o of m.objs) {
    if (!visible(o)) continue;
    const mk = o.mark && anyCond(o.mark), tk = markFor(o, q);
    if (!mk && !isSeen(map, o.x, o.y)) continue; // 任務目標穿透迷霧，其他的要走過才看得到
    if (o.hidden && !G.flags['c_' + o.id]) continue;
    const col = tk ? '#f84040' : mk ? '#f8d848' : o.spr ? '#58d868' : o.chest && full && !G.flags['c_' + o.id] ? '#c08040' : '';
    if (col) r(uctx, col, x0 + o.x * s, y0 + o.y * s, s, s);
  }
  if (G.map === map) {
    r(uctx, '#fff', x0 + G.x * s, y0 + G.y * s, s, s);
    if (full) { const [dx, dy] = DIRS[G.dir]; r(uctx, '#f8f060', x0 + G.x * s + s / 2 - 1 + dx * s * .7, y0 + G.y * s + s / 2 - 1 + dy * s * .7, 3, 3); }
  }
}
function miniMap(right, y, s) {
  const m = curMap(), w = m.rows[0].length * s, h = m.rows.length * s;
  r(uctx, '#f8f8f8', right - w - 4, y - 1, w + 4, h + 4); r(uctx, '#000', right - w - 3, y, w + 2, h + 2);
  drawMap(G.map, right - w - 2, y + 1, s);
}
const seenRate = map => { let n = 0, t = 0; MAPS[map].rows.forEach((row, y) => [...row].forEach((ch, x) => { if (!TILES[ch].wall) { t++; n += isSeen(map, x, y); } })); return Math.round(n / t * 100); };
async function mapMenu() {
  const ref = {}, off = panel(() => {
    const f = FLOORS[ref.i]; win(204, 8, 268, 344);
    if (!f.map || !G.seen[f.map]) { textC(f.name, 338, 20, '#f8d848'); textC(f.map ? '還沒有去過這裡。' : '這一層目前沒有開放。', 338, 160, '#a0a0c8'); return; }
    const m = MAPS[f.map], s = Math.min(9, Math.floor(248 / m.rows[0].length)), hid = m.objs.filter(o => o.hidden);
    textC(m.name, 338, 20, '#f8d848');
    drawMap(f.map, 338 - m.rows[0].length * s / 2, 46, s, true);
    text(`探索度 ${seenRate(f.map)}%`, 220, 262); text(`寶箱 ${m.objs.filter(o => o.chest && G.flags['c_' + o.id]).length}/${m.objs.filter(o => o.chest).length}`, 350, 262); text(`隱藏地點 ${hid.filter(o => G.flags['c_' + o.id]).length}/${hid.length}`, 220, 282);
    [['#fff', '自己'], ['#58d868', '人物'], ['#f8d848', '委託'], ['#f84040', '追蹤目標'], ['#c08040', '寶箱'], ['#f8a030', '電梯']].forEach(([c, t], i) => { r(uctx, c, 222 + (i % 3) * 82, 311 + (i / 3 | 0) * 20, 8, 8); fitText(t, 234 + (i % 3) * 82, 306 + (i / 3 | 0) * 20, 68); });
  });
  await list({ x: 8, y: 8, w: 192, rows: 14, idx: FLOORS.findIndex(f => f.map === G.map), title: '公司總部樓層總覽', onMove: i => { ref.i = i; },
    items: FLOORS.map(f => ({ t: f.f + ' ' + tr(f.name), r: f.map === G.map ? '●' : f.map && objsOn(f.map).length && floorOpen(f) ? '！' : '', dim: !f.map || !floorOpen(f) })) });
  off();
}

// ── 圖鑑：遭遇 → 名稱與圖像；擊敗 → 能力與掉落；分析 → 弱點與技能
const DEX_GEAR = [['weapon', '武器'], ['armor', '防具'], ['acc', '配件'], ['col', '收藏寶物']];
async function dexMenu() {
  for (let i = 0; i >= 0;) {
    const mon = Object.keys(MONSTERS), rate = a => `${a.filter(Boolean).length}/${a.length}`, gear = t => Object.keys(ITEMS).filter(k => ITEMS[k].type === t);
    const every = [...mon.map(k => G.dex[k]), ...DEX_GEAR.flatMap(([t]) => gear(t).map(k => G.got[k]))];
    i = await list({ x: 140, y: 8, w: 332, idx: i, title: `圖鑑　完成率 ${Math.round(every.filter(Boolean).length / every.length * 100)}%`, items: [{ t: '怪物圖鑑', r: rate(mon.map(k => G.dex[k])) }, ...DEX_GEAR.map(([t, n]) => ({ t: n, r: rate(gear(t).map(k => G.got[k])) }))] });
    if (i === 0) await monsterDex(mon);
    if (i > 0) {
      const ids = gear(DEX_GEAR[i - 1][0]), ref = {}, off = panel(() => { if (G.got[ref.id]) itemInfo(ref.id); });
      await list({ x: 140, y: 8, w: 332, rows: 10, title: DEX_GEAR[i - 1][1], items: ids.map(k => G.got[k] ? { t: ITEMS[k].name, icon: itemIcon(k), color: RARITY[ITEMS[k].r || 0][1] } : { t: '？？？？', dim: 1 }), onMove: k => { ref.id = ids[k]; } });
      off();
    }
  }
}
const resWord = v => ({ 0: '無效', .5: '耐性', 1.5: '弱點' })[v] || '普通';
async function monsterDex(ids) {
  const ref = {}, off = panel(() => {
    const k = ref.id, d = G.dex[k], m = MONSTERS[k]; win(176, 8, 376, 344);
    if (!d) { textC('？？？？', 364, 150, '#8080a0'); textC(m.boss ? '尚未遭遇的 Boss' : '尚未遭遇', 364, 176, '#8080a0'); return; }
    const im = monster(k), s = Math.min(1, 100 / im.height, 120 / im.width); uctx.drawImage(im, 250 - im.width * s / 2, 74 - im.height * s / 2, im.width * s, im.height * s);
    fitText(m.name, 322, 20, 216, '#f8d848'); text(`等級 ${m.lv}`, 322, 42); text(`擊敗 ${d.kills || 0} 次`, 322, 64); text('樓層', 322, 86, '#a0c8f8'); fitText(m.boss ? `第 ${m.ch || 1} 章` : dexFloors(k) || '-', 362, 86, 176);
    const sc = G.scan[k], kd = d.kills > 0 || sc, q = v => kd ? v : '？';
    wrap(m.about, 348).slice(0, 2).forEach((l, i) => text(l, 190, 130 + i * 20));
    [['HP', m.hp], ['ATK', m.atk], ['DEF', m.def], ['MATK', m.matk ?? m.atk], ['MDEF', m.mdef], ['SPD', m.spd]].forEach(([n, v], i) => { const x = 190 + (i % 3) * 118, y = 176 + (i / 3 | 0) * 20; text(n, x, y, '#a0c8f8'); textR(q(v), x + 78, y); });
    fitText(`物理：${q(resWord(m.res.phys))}　魔法：${q(resWord(m.res.magic))}`, 190, 222, 348);
    fitText(sc ? `弱點技能：${SKILLS[m.weak].name}` : '弱點技能：？（使用「分析」）', 190, 244, 348, '#80f890');
    wrap(sc ? '招式：' + [...new Set(m.moves.map(x => tr(x.t)))].slice(0, 3).join('／') : '招式：？', 348).slice(0, 3).forEach((l, i) => text(l, 190, 266 + i * 18, '#f8b070'));
    fitText(kd ? '掉落：' + (m.drop || []).map(x => tr(ITEMS[x[0]].name)).join('、') : '掉落：？', 190, 324, 348);
  });
  await list({ x: 8, y: 8, w: 164, rows: 14, title: '怪物圖鑑', items: ids.map(k => G.dex[k] ? { t: MONSTERS[k].name, color: MONSTERS[k].boss ? '#f8a080' : '#fff' } : { t: '？？？？', dim: 1 }), onMove: i => { ref.id = ids[i]; } });
  off();
}
const dexFloors = k => Object.keys(MAPS).filter(m => MAPS[m].foes && MAPS[m].foes.pool.some(p => p[0].includes(k))).map(floorName).join('、');

// ── 故事紀錄
async function scrollText(title, lines) {
  if (!lines.length) lines = ['還沒有紀錄。'];
  const rows = lines.flatMap(l => wrap(typeof l === 'string' ? l : l.t, 404).map(t => ({ t, c: l.c }))), n = 14; let top = 0;
  await waitKey(() => {
    win(8, 8, 464, 344); text(title, 24, 18, '#f8d848');
    rows.slice(top, top + n).forEach((l, i) => text(l.t, 30, 44 + i * 21, l.c));
    if (top + n < rows.length) text('▼', 440, 328, '#f8d848'); if (top) text('▲', 440, 18, '#f8d848');
  }, k => { if (k === 'down') top = Math.min(Math.max(0, rows.length - n), top + 3); else if (k === 'up') top = Math.max(0, top - 3); else return closeKey(k); });
}
const clears = () => normalizeClear(readJson(CLEAR_KEY));
async function recapMenu() {
  const H = '#a0c8f8', done = t => Object.keys(G.quests).filter(q => t(QUESTS[q]) && questDone(q));
  const pages = {
    章節進度: () => CHAPTERS.filter(c => c.no <= G.ch).flatMap(c => [{ t: `第 ${c.no} 章　${c.title}${c.quests.every(questDone) ? '（完成）' : '（進行中）'}`, c: '#f8d848' }, ...(c.quests.every(questDone) ? [c.summary] : []), ...c.quests.filter(questDone).map(q => '・' + tr(QUESTS[q].name))]),
    已認識的角色: () => Object.keys(NPCS).filter(metNpc).map(k => tr(NPCS[k].name) + '　' + tr(NPCS[k].title)),
    'DRAGON 的秘密': () => SECRETS.filter(s => cond(s[1])).map(s => '・' + tr(s[0])),
    重要選擇: () => Object.values(G.choices).flatMap(([q, a]) => [{ t: fillName(tr(q)), c: H }, '→ ' + fillName(tr(a))]),
    已完成支線: () => done(q => q.type !== '主線').map(q => `${tr('［' + QUESTS[q].type + '］')}${tr(QUESTS[q].name)}`),
    結局紀錄: () => 'ABCD'.split('').map(e => clears().ends[e] ? `結局 ${e}　${tr(ENDINGS[e].title)}` : `結局 ${e}　？？？？`),
    對話紀錄: () => backlog.flatMap(([n, t]) => [...(n ? [{ t: n, c: '#f8d848' }] : []), t]),
  };
  for (let i = 0; ;) {
    i = await list({ x: 140, y: 8, w: 332, idx: i, title: '故事紀錄', items: Object.keys(pages) });
    if (i < 0) return;
    const k = Object.keys(pages)[i]; await scrollText(k, pages[k]());
  }
}
const metNpc = k => !!G.talk[k] || (k === 'qa' && !!G.flags.qaJoin);
const backlog = []; // 最近的對話，不存檔

// ── 設定
const DIFF = [['故事', '敵人較弱，適合專心看劇情', .7, .7], ['標準', '建議的平衡', 1, 1], ['挑戰', '敵人更強，Boss 更常蓄力', 1.25, 1.2]];
const SCALES = ['自動', '854×480', '1280×720', '1920×1080'];
function applyScale() { const b = document.getElementById('box'), w = [0, 854, 1280, 1920][CFG.scale]; b.style.width = w ? `min(${w}px,100vw,177.778vh)` : ''; }
async function settingsMenu() {
  const help = {}, off = helpPanel(help), cyc = (k, n, f) => () => { CFG[k] = (CFG[k] + 1) % n; f && f(); }, lv = ['慢', '普通', '快', '立即'];
  for (let i = 0; i >= 0;) {
    const rows = [
      ['語言 Language', CFG.lang === 'zh' ? '中文' : 'English', () => { CFG.lang = CFG.lang === 'zh' ? 'en' : 'zh'; document.title = tr('職場勇者傳'); }, '中文／English'],
      ['音樂音量', CFG.bgm, cyc('bgm', 11, applyVolume), '0～10，按確定增加'], ['音效音量', CFG.sfx, cyc('sfx', 11, applyVolume), '0～10，按確定增加'],
      ['對話速度', lv[CFG.text], cyc('text', 4), '文字出現的速度'], ['戰鬥動畫', lv[CFG.anim], cyc('anim', 3), '攻擊與技能特效的速度'], ['戰鬥訊息', lv[CFG.msg], cyc('msg', 3), '戰鬥訊息停留的時間'],
      ...(G ? [['難度', DIFF[G.diff][0], () => { G.diff = (G.diff + 1) % 3; }, DIFF[G.diff][1]]] : []),
      ['畫面大小', SCALES[CFG.scale], cyc('scale', 4, applyScale), '視窗模式下的顯示大小'],
      ['顯示模式', document.fullscreenElement ? '全螢幕' : '視窗', async () => { try { await (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()); } catch (e) { await tell('瀏覽器不允許切換全螢幕。'); } }, '全螢幕／視窗'],
      ['小地圖', CFG.mini ? '顯示' : '隱藏', cyc('mini', 2), '遊戲中也可以按 M 切換'],
      ['按鍵設定', '', keyMenu, '更改方向、確定、取消的按鍵'], ['操作說明', '', helpScreen, '查看所有操作'], ['恢復預設設定', '', async () => { if (await say('', '要把所有設定恢復成預設值嗎？\n存檔不會受影響。', ['取消', '恢復']) === 1) { CFG = { ...CFG_DEFAULT, keys: {} }; applyVolume(); applyScale(); } }, '音量、速度、按鍵全部還原'],
      ['刪除所有資料', '', async () => { if (await say('', '要刪除所有存檔和通關紀錄嗎？\n刪除之後無法復原。', ['取消', '刪除']) === 1 && await say('', '真的確定嗎？', ['取消', '確定刪除']) === 1) { for (const s of [0, 1, 2, 3]) { localStorage.removeItem(slotKey(s)); localStorage.removeItem(slotKey(s) + BAK); } localStorage.removeItem(CLEAR_KEY); await tell('資料已經全部刪除。'); } }, '刪除前會再確認兩次'],
    ];
    i = await list({ x: 140, y: 8, w: 332, rows: 12, idx: i, title: '設定', items: rows.map(x => ({ t: x[0], r: x[1] })), onMove: j => { help.t = rows[j][3]; } });
    if (i >= 0) { await rows[i][2](); saveCfg(); }
  }
  off();
}
const KEY_ACT = { up: '上', down: '下', left: '左', right: '右', ok: '確定', no: '取消／選單' };
async function keyMenu() {
  for (let i = 0; ;) {
    const ks = Object.keys(KEY_ACT);
    i = await list({ x: 140, y: 60, w: 332, idx: i, title: '按鍵設定', items: [...ks.map(k => ({ t: KEY_ACT[k], r: CFG.keys[k] ? CFG.keys[k].replace(/^Key/, '') : '預設' })), '全部還原'] });
    if (i < 0) return;
    if (i === ks.length) { CFG.keys = {}; continue; }
    const off = panel(() => { win(110, 140, 260, 60); textC('請按下新的按鍵……', 240, 160, '#f8d848'); });
    const code = await new Promise(res => { keyCatcher = res; }); keyCatcher = null; off();
    for (const k of ks) if (CFG.keys[k] === code) delete CFG.keys[k];
    CFG.keys[ks[i]] = code;
  }
}
const helpScreen = () => scrollText('操作說明', ['方向鍵／WASD：移動與選擇', 'Enter／E／空白鍵／Z：確定、對話、調查', 'Esc／X：取消、開啟選單', '滑鼠：左鍵選擇與確定，右鍵取消或開啟選單，滾輪捲動', '按住 X：快轉已經看過的對話', 'P：暫停遊戲　M：顯示或隱藏小地圖', '也支援標準手把：方向鍵、A 確定、B 取消、Start 暫停', '', '戰鬥：速度（SPD）高的先行動，畫面上方會顯示本回合的順序。', '看到敵人「蓄力」，就先防禦。', '「防禦」從回合一開始就有效，不受行動順序影響，會擋下一次傷害。', '「分析」可以看出弱點，資料會記錄在圖鑑裡。', '戰鬥中倒下的人會「過勞」，下一場戰鬥會帶著疲勞開始。到大廳沙發或醫務室休息就會恢復。', '', '走進電梯會自動存檔；Boss 戰之前也會。']);

// ── 通關：冒險履歷與二周目
async function resumeScreen() {
  const q = t => Object.keys(G.quests).filter(k => t(QUESTS[k]) && questDone(k)).length, e = G.end;
  const rows = [['修復的 Bug', G.cnt.bug || 0], ['擊敗的怪物種類', Object.values(G.dex).filter(d => d.kills).length], ['完成主線', q(x => x.type === '主線')], ['完成支線', q(x => x.type !== '主線')], ['解開的謎題', G.cnt.puzzle || 0], ['收集的寶物', G.cnt.col || 0], ['獲得成就', `${Object.keys(G.ach).length}/${achIds().length}`], ['榮譽等級', RANKS[rankOf()].name], ['總遊戲時間', playTime(G.time)]];
  await fade(1);
  const off = panel(() => {
    uctx.fillStyle = '#080818'; uctx.fillRect(-UX, 0, UW, UH); win(20, 12, 440, 336);
    textC('員工冒險履歷', 240, 20, '#f8d848', 32); uctx.drawImage(person(G.outfit, 'down'), 40, 58, 64, 96);
    text(G.name, 124, 62, '#f8d848'); text(`Lv ${member('hero').lv}　${stageOf(member('hero').lv)}`, 124, 84); text(G.title ? `「${TITLES[G.title].name}」` : '初級研發工程師', 124, 106, '#a0c8f8'); text(`結局 ${e}　${ENDINGS[e].title}`, 124, 128, '#f8a080');
    rows.forEach(([t, v], i) => { const x = 40 + (i % 2) * 206, y = 168 + (i >> 1) * 24; fitText(t, x, y, 182 - textW(v), '#a0c8f8'); textR(v, x + 190, y); });
    const c = Object.values(G.choices).slice(-2); c.forEach(([, a], i) => fitText('「' + fillName(tr(a)) + '」', 40, 292 + i * 20, 400, '#a0a0c8'));
  });
  await fade(0); await waitKey(() => {}, closeKey); await fade(1); off(); await fade(0);
}
function recordClear(e) {
  const c = clears(); c.ends[e] = 1; c.n++;
  writeJson(CLEAR_KEY, { ...c, ach: G.ach, got: G.got, dex: G.dex, scan: G.scan, outfits: G.outfits, title: G.title, col: itemList('col'), gear: [...new Set([...itemList('weapon', 'armor', 'acc'), ...all().flatMap(m => SLOTS.map(s => m[s]))])].filter(k => k && !ITEMS[k].nosell && ITEMS[k].r >= 1) });
}
// 二周目：圖鑑、成就、稱號、收藏一定保留；裝備最多帶 3 件
async function newGamePlus(name, diff) {
  const c = clears(); newGame(name, diff);
  Object.assign(G, { ng: c.n, ach: c.ach, got: c.got, dex: c.dex, scan: c.scan, outfits: c.outfits, title: c.title });
  for (const k of c.col) G.items[k] = 1;
  G.cnt.col = c.col.length;
  const took = [];
  while (took.length < 3 && c.gear.length > took.length) {
    const ids = c.gear.filter(k => !took.includes(k)), i = await list({ x: 110, y: 40, w: 300, rows: 10, title: `要帶走哪些裝備？（${took.length}/3）`, items: [...ids.map(k => ({ t: ITEMS[k].name, icon: itemIcon(k) })), '這樣就好'] });
    if (i < 0 || i === ids.length) break;
    took.push(ids[i]); addItem(ids[i]);
  }
}

// ── 隊友閒聊：走動一陣子後出現，不擋操作
let banter = null, banterT = 20;
function banterTick(dt) {
  if (banter && (banter.age += dt) > 4.5) banter = null;
  if (P.t >= 1 || banter || (banterT -= dt) > 0) return; // 只在走動時倒數
  banterT = rnd(25, 45);
  const has = id => G.party.some(m => m.id === id), ok = BANTER.filter(b => has(b.who) && (!b.with || has(b.with)) && cond(b.when));
  if (ok.length) banter = { ...pick(ok), age: 0 };
}
function drawBanter() {
  if (!banter) return;
  const l = wrap(banter.t, 392); win(8, 290 - l.length * 20, 464, 30 + l.length * 20);
  text(actorName(banter.who), 24, 296 - l.length * 20, '#f8d848'); l.forEach((s, i) => text(s, 24, 316 - l.length * 20 + i * 20));
}
