// 主選單：狀態／道具／技能／專精／裝備／任務／人際／榮譽／存檔
const helpPanel = ref => panel(() => { if (ref.t) { win(8, 318, 464, 34); fitText(ref.t, 22, 325, 436); } });
function drawParty() {
  win(140, 8, 332, 20 + G.party.length * 74);
  win(140, 318, 332, 34); text(`持有 ${G.money} SP`, 156, 325, '#f8d848'); textR(`第 ${G.ch} 章　${CHAPTERS[G.ch - 1].title}`, 458, 325, '#a0a0c8');
  G.party.forEach((m, i) => {
    const s = stats(m), y = 16 + i * 74;
    uctx.drawImage(person(m.id === 'hero' ? G.outfit : m.id, 'down'), 156, y + 6, 40, 60);
    text(actorName(m.id), 212, y, '#f8d848'); textR('Lv ' + m.lv, 458, y);
    text(m.id === 'hero' && G.title ? `「${TITLES[G.title].name}」` : ACTORS[m.id].title, 212, y + 18, '#a0c8f8');
    text('HP', 212, y + 36); bar(238, y + 42, 110, m.hp, s.hp, '#50d860'); textR(`${m.hp}/${s.hp}`, 458, y + 36);
    text('MP', 212, y + 54); bar(238, y + 60, 110, m.mp, s.mp, '#4890f8'); textR(`${m.mp}/${s.mp}`, 458, y + 54);
  });
}
async function statusMenu() {
  const k = await pickMember();
  if (k < 0) return;
  return showStatus(G.party[k]);
}
async function showStatus(m) {
  const s = stats(m), need = expNext(m.lv);
  const off = panel(() => {
    win(60, 30, 360, 300);
    uctx.drawImage(person(m.id === 'hero' ? G.outfit : m.id, 'down'), 80, 50, 64, 96);
    text(actorName(m.id), 164, 50, '#f8d848'); textR('Lv ' + m.lv, 400, 50);
    text(ACTORS[m.id].title, 164, 72, '#a0c8f8'); text(`階段：${stageOf(m.lv)}`, 164, 94);
    text(`試用期第 ${G.day} 天／90 天`, 164, 116, '#a0a0c8');
    STATS.forEach((k, i) => { text(STAT_NAME[k], 84, 154 + i * 17, '#a0c8f8'); textR(k === 'hp' || k === 'mp' ? `${m[k]}/${s[k]}` : s[k], 220, 154 + i * 17); });
    text('EXP', 244, 156, '#a0c8f8'); textR(need ? `${m.exp}/${need}` : '已滿級', 400, 156); bar(244, 180, 156, need ? m.exp : 1, need || 1, '#f8d848');
    text('下一級還要', 244, 192, '#a0c8f8'); textR(need ? need - m.exp : '-', 400, 192);
    text('累積 EXP', 244, 214, '#a0c8f8'); textR(m.total, 400, 214);
    if (m.id === 'hero') { text('技能點', 244, 236, '#a0c8f8'); textR(G.sp, 400, 236, '#f8d848'); }
    text(`${m.weapon ? ITEMS[m.weapon].name : '（無武器）'}／${m.armor ? ITEMS[m.armor].name : '（無防具）'}`, 84, 276); text(`配件　${[m.acc, m.acc2].map(a => a ? ITEMS[a].name : '（無）').join('、')}`, 84, 294);
    fitText(`被動　${ACTORS[m.id].passive.name}`, 244, 258, 166);
  });
  await new Promise(res => { const close = addUI({ draw() {}, key(k) { if (k === 'ok' || k === 'no') { close(); res(); } } }); });
  off();
}
async function specMenu() {
  const m = member('hero'), help = {}, off = helpPanel(help);
  for (let i = 0; ;) {
    i = await list({ x: 140, y: 8, w: 332, idx: i, title: `專精　剩餘技能點 ${G.sp}`, items: SPECS.map(s => ({ t: s.name, r: `${Object.keys(s.skills).filter(k => skillsOf(m).includes(k)).length}/${Object.keys(s.skills).length}` })), onMove: j => { help.t = SPECS[j].desc; } });
    if (i < 0) break;
    const sp = SPECS[i], ids = Object.keys(sp.skills);
    for (let j = 0; ;) {
      const has = id => skillsOf(m).includes(id);
      j = await list({ x: 140, y: 128, w: 332, idx: j, title: `${sp.name}　技能點 ${G.sp}`, items: ids.map(id => ({ t: SKILLS[id].name, icon: skillIcon(id), r: has(id) ? '等級 ' + skillRank(m, id) : whyNot(id, sp.skills[id]) ? '未解鎖' : '可學習' })), onMove: q => { help.t = SKILLS[ids[q]].desc; } });
      if (j < 0) break;
      const id = ids[j], why = whyNot(id, sp.skills[id]), up = has(id);
      if (why) { await tell(why + '。'); continue; }
      if (await say('', `要花 1 點技能點${up ? '強化' : '學習'}「${SKILLS[id].name}」嗎？\n${SKILLS[id].desc}`, ['好', '先不要']) === 0 && spendSp(id, sp.skills[id])) await tell(up ? `「${SKILLS[id].name}」強化到 ${skillRank(m, id)} 級了！` : `學會了「${SKILLS[id].name}」！`);
    }
  }
  off();
}
async function peopleMenu() {
  const met = Object.keys(NPCS).filter(metNpc);
  if (!met.length) return tell('還沒有認識任何人。');
  const ref = {}, off = panel(() => {
    const n = NPCS[ref.id];
    win(8, 236, 464, 116); text(n.title, 24, 246, '#a0c8f8');
    wrap(tr(n.trait) + (CFG.lang === 'zh' ? '' : ' ') + tr(n.past), 416).slice(0, 4).forEach((l, i) => text(l, 24, 266 + i * 20));
  });
  const mood = v => v >= 3 ? '很信任' : v > 0 ? '有好感' : v < 0 ? '有疙瘩' : '普通';
  await list({ x: 140, y: 8, w: 332, rows: 8, title: '人際', items: met.map(k => ({ t: NPCS[k].name, r: `${mood(G.rel[k] || 0)} ${G.rel[k] || 0}` })), onMove: i => { ref.id = met[i]; } });
  off();
}
const pickMember = () => G.party.length === 1 ? 0 : list({ x: 320, y: 120, w: 150, title: '選擇對象', items: G.party.map(m => ({ t: actorName(m.id), r: m.hp })) });

async function mainMenu() {
  if (busy) return;
  busy = true; held.length = 0;
  const off = panel(drawParty);
  const menus = { 狀態: statusMenu, 隊伍: partyMenu, 道具: itemMenu, 技能: skillMenu, 專精: specMenu, 裝備: equipMenu, 任務: questMenu, 地圖: mapMenu, 人際: peopleMenu, 圖鑑: dexMenu, 榮譽: honorMenu, 紀錄: recapMenu, 存檔: saveMenu, 讀檔: loadMenu, 設定: settingsMenu }, names = [...Object.keys(menus), '回標題'];
  for (let i = 0; i >= 0;) {
    i = await list({ x: 8, y: 8, w: 128, rows: 15, idx: i, items: names.map(n => n === '專精' && G.sp ? { t: n, r: '●' } : n) });
    const res = menus[names[i]] && await menus[names[i]]();
    if (res === 'ride') { off(); busy = false; return run('elevator'); }
    if (names[i] === '讀檔' && res) { off(); return enterGame(res); }
    if (names[i] === '回標題' && await say('', '要回到標題畫面嗎？\n沒有存檔的進度會消失。', ['取消', '回標題']) === 1) { off(); busy = false; return title(); }
  }
  off(); busy = false;
}

// 16x16 圖示
const ICONS = {
  weapon: [[1, 5, 14, 7, 1], [2, 6, 12, 5, 2], [3, 7, 2, 1, 0], [6, 7, 2, 1, 0], [9, 7, 2, 1, 0], [12, 7, 1, 1, 0], [4, 9, 8, 1, 0]],
  acc: [[4, 2, 8, 2, 1], [2, 4, 3, 8, 1], [11, 4, 3, 8, 1], [4, 12, 8, 2, 1], [6, 1, 4, 4, 2]], use: [[4, 3, 8, 12, 1], [5, 5, 6, 6, 2], [6, 1, 4, 2, 0]],
  armor: [[4, 2, 8, 13, 1], [1, 3, 3, 7, 1], [12, 3, 3, 7, 1], [7, 2, 2, 13, 2], [5, 8, 1, 2, 0], [10, 8, 1, 2, 0]], mat: [[2, 2, 12, 12, 1], [5, 5, 6, 6, 2], [0, 4, 2, 2, 0], [0, 9, 2, 2, 0], [14, 4, 2, 2, 0], [14, 9, 2, 2, 0]],
  key: [[3, 1, 10, 14, 0], [5, 4, 6, 1, 1], [5, 7, 6, 1, 1], [5, 10, 4, 1, 1]], col: [[6, 1, 4, 14, 1], [1, 5, 14, 5, 1], [4, 3, 8, 9, 2], [3, 12, 3, 3, 1], [10, 12, 3, 3, 1]],
  dmg: [[2, 2, 4, 4, 2], [5, 5, 4, 4, 1], [8, 8, 4, 4, 1], [11, 11, 3, 3, 1]], heal: [[6, 2, 4, 12, 1], [2, 6, 12, 4, 1]], buff: [[7, 1, 2, 3, 2], [5, 4, 6, 3, 1], [3, 7, 10, 3, 1], [6, 10, 4, 5, 1]], debuff: [[6, 1, 4, 5, 1], [3, 6, 10, 3, 1], [5, 9, 6, 3, 1], [7, 12, 2, 3, 2]],
};
const icon = (k, c1, c2 = '#fff') => (x, y) => ICONS[k].forEach(([a, b, w, h, c]) => r(uctx, ['#f8f8f8', c1, c2][c], x + a, y + b, w, h));
const itemIcon = id => { const it = ITEMS[id]; return icon(it.type, it.r !== undefined ? ['#9098a8', '#48b860', '#4888e0', '#f0a020'][it.r] : it.type === 'use' ? (it.mp ? '#4888e0' : it.hp ? '#c07040' : '#50c8b0') : '#3868b0', it.mp ? '#a8d8f8' : '#f8e8b0'); };
const skillIcon = id => { const s = SKILLS[id]; return icon({ mp: 'heal', cure: 'heal' }[s.kind] || s.kind, { dmg: s.ult ? '#f05030' : '#f0a030', heal: '#48d070', mp: '#4890f8', cure: '#50d8c8', buff: '#f8c040', debuff: '#9080f0' }[s.kind], '#fff8c0'); };
const gearText = (it, id) => [statText(Object.fromEntries(Object.keys(it.stat).map(k => [k, gearStat(id, k)]))), G.up[id] && `${tr('強化')}+${G.up[id]}`, it.fx && it.fx.crit && `${tr('會心')}+${Math.round(it.fx.crit * 100)}%`, it.fx && it.fx.mpRegen && `${tr('每回合 MP')}+${it.fx.mpRegen}`, it.fx && it.fx.resist && tr('免疫') + ' ' + it.fx.resist.map(s => tr(STATUS[s].name)).join('、'), it.fx && it.fx.skill && Object.entries(it.fx.skill).map(([k, v]) => `${tr(SKILLS[k].name)}+${Math.round((v - 1) * 100)}%`).join(' ')].filter(Boolean).join('　');
const canWear = (m, id) => !id || !ITEMS[id].who || ITEMS[id].who.includes(m.id);
const slotFor = id => ({ weapon: 'weapon', armor: 'armor', acc: 'acc' })[ITEMS[id].type];
// 商店用：每位隊友換上後的能力差異
function compareGear(id) {
  if (!ITEMS[id].stat) return;
  win(8, 104, 204, 8 + G.party.length * 37); // 放在商品清單左邊，四人也不會碰到下方說明
  G.party.forEach((m, i) => {
    const a = stats(m), b = stats({ ...m, [slotFor(id)]: id }), y = 109 + i * 37, d = STATS.filter(k => a[k] !== b[k]);
    text(actorName(m.id), 20, y, '#f8d848');
    fitText(!canWear(m, id) ? '無法裝備' : d.map(k => `${STAT_NAME[k]}${b[k] > a[k] ? '+' : ''}${b[k] - a[k]}`).join(' ') || '沒有變化', 20, y + 17, 182, '#80f890');
  });
}
function itemInfo(id, y = 262) {
  const it = ITEMS[id];
  const who = it.who ? '限 ' + it.who.map(w => w === 'hero' ? G.name : ACTORS[w].name).join('、') : '', cost = it.price && it.stat ? `買 ${it.price}／賣 ${sellPrice(id)}` : '', room = s => s ? 424 - textW(s) : 432; // 左邊的字讓出右邊的位置
  win(8, y, 464, 90);
  fitText(it.desc, 24, y + 10, room(who));
  if (it.stat) fitText(tr('效果：') + gearText(it, id), 24, y + 32, 432, '#80f890');
  if (it.r !== undefined) fitText(it.from ? `稀有度：${RARITY[it.r][0]}　取得：${it.from}` : RARITY[it.r][0], 24, y + 56, room(cost), RARITY[it.r][1]);
  else text(it.type === 'key' ? '任務物品，不可販售或丟棄。' : it.type === 'mat' ? `回收價 ${it.sell} SP` : { battle: '只能在戰鬥中使用。', field: '只能在平時使用。' }[it.only] || '平時與戰鬥中都可以使用。', 24, y + 56, '#a0a0c8');
  if (who) textR(who, 456, y + 10, '#f8b070');
  if (cost) textR(cost, 456, y + 56, '#a0a0c8');
}

async function itemMenu() {
  for (let tab = 0; ;) {
    tab = await list({ x: 140, y: 8, w: 130, idx: tab, items: ITEM_TABS.map(([, n]) => n) });
    if (tab < 0) return;
    for (let i = 0; ;) {
      const ids = itemList(ITEM_TABS[tab][0]), ref = {};
      if (!ids.length) { await tell(`沒有${ITEM_TABS[tab][1]}。`); break; }
      const off = panel(() => itemInfo(ref.id));
      i = await list({ x: 140, y: 8, w: 332, rows: 9, idx: i, title: ITEM_TABS[tab][1], items: ids.map(id => ({ t: ITEMS[id].name, r: '×' + G.items[id], icon: itemIcon(id), color: RARITY[ITEMS[id].r || 0][1] })), onMove: k => { ref.id = ids[k]; } });
      off();
      if (i < 0) break;
      const id = ids[i], type = ITEMS[id].type;
      if (type === 'use') {
        if (ITEMS[id].only === 'battle') { await tell('這個只能在戰鬥中使用。'); continue; }
        const k = ITEMS[id].all ? 0 : await pickMember();
        if (k >= 0) await tell(useItemOn(id, G.party[k]) || '現在用不到。');
      } else if (slotFor(id)) {
        const k = await pickMember();
        if (k < 0) continue;
        const m = G.party[k];
        if (!canWear(m, id)) { await tell(`${actorName(m.id)}不能使用這個裝備。`); continue; }
        let slot = slotFor(id);
        if (slot === 'acc') { const n = await list({ x: 200, y: 150, w: 270, title: '裝在哪一格？', items: ['acc', 'acc2'].map((s, n) => ({ t: '配件 ' + (n + 1), r: m[s] ? ITEMS[m[s]].name : '（無）' })) }); if (n < 0) continue; slot = ['acc', 'acc2'][n]; }
        equip(m, slot, id);
        await tell(`${actorName(m.id)}裝備了「${ITEMS[id].name}」！`);
      } else if (ITEMS[id].ride) return 'ride';
      else await tell(type === 'key' ? '這是重要物品，先收好。' : '放在抽屜裡，偶爾拿出來看看。');
    }
  }
}

async function skillMenu() {
  const help = {};
  const k = await pickMember();
  if (k < 0) return;
  const off = helpPanel(help), m = G.party[k];
  for (let i = 0; ;) {
    const ids = skillsOf(m);
    i = await list({ x: 140, y: 8, w: 332, rows: 12, idx: i, title: `${actorName(m.id)}的技能　MP ${m.mp}`, items: ids.map(s => ({ t: SKILLS[s].name, r: 'MP ' + SKILLS[s].mp, icon: skillIcon(s) })), onMove: j => { help.t = skillLine(SKILLS[ids[j]]); } });
    if (i < 0) break;
    const s = SKILLS[ids[i]];
    if (s.kind !== 'heal' || s.target === 'all') { await tell('這個技能只能在戰鬥中使用。'); continue; }
    if (m.mp < s.mp) { await tell('MP 不夠。'); continue; }
    const j = await pickMember();
    if (j < 0) continue;
    const t = G.party[j], v = Math.min(Math.round(s.pow * (1 + .2 * (skillRank(m, ids[i]) - 1))), stats(t).hp - t.hp);
    if (v <= 0) { await tell('現在用不到。'); continue; }
    m.mp -= s.mp; t.hp += v;
    await tell(`${actorName(t.id)}恢復了 ${v} 點 HP！`);
  }
  off();
}

function equip(m, slot, id) {
  if (!canWear(m, id)) return;
  if (m[slot]) addItem(m[slot]);
  m[slot] = id;
  if (id) addItem(id, -1);
  clampMember(m);
}
const statText = st => Object.entries(st).map(([k, v]) => `${STAT_NAME[k]}+${v}`).join(' ');
async function equipMenu() {
  const k = await pickMember();
  if (k < 0) return;
  const m = G.party[k], nm = id => id ? ITEMS[id].name : '（無）', names = ['武器', '防具', '配件 1', '配件 2'];
  // 下方顯示目前能力；挑選時顯示換上後的差異
  let trial = null;
  const off = panel(() => {
    const now = stats(m), t = trial ? stats({ ...m, [trial.slot]: trial.id }) : now;
    win(140, 212, 332, 50);
    STATS.forEach((s, i) => { const x = 150 + i * 46; text(STAT_NAME[s], x, 218, '#a0c8f8'); text(t[s], x, 238, t[s] > now[s] ? '#80f890' : t[s] < now[s] ? '#f88070' : '#fff'); });
    const id = trial ? trial.id : trial;
    if (id) itemInfo(id);
  });
  for (let i = 0; ;) {
    trial = null;
    i = await list({ x: 140, y: 8, w: 332, idx: i, title: `${actorName(m.id)}的裝備`, items: [...SLOTS.map((s, n) => ({ t: names[n], r: nm(m[s]) })), ...(m.id === 'hero' && G.outfits.length > 1 ? [{ t: '服裝', r: OUTFITS[G.outfit] }] : [])], onMove: n => { trial = n < 4 && m[SLOTS[n]] ? { slot: SLOTS[n], id: m[SLOTS[n]] } : null; } });
    if (i < 0) break;
    if (i === 4) { const o = await list({ x: 140, y: 100, w: 332, items: G.outfits.map(k => OUTFITS[k]) }); if (o >= 0) G.outfit = G.outfits[o]; continue; }
    const slot = SLOTS[i], ids = [...itemList(['weapon', 'armor', 'acc', 'acc'][i]).filter(id => canWear(m, id)), null];
    const j = await list({ x: 140, y: 8, w: 332, rows: 6, title: '更換' + names[i], items: ids.map(id => id ? { t: nm(id), r: '×' + G.items[id], icon: itemIcon(id), color: RARITY[ITEMS[id].r][1] } : '卸下'), onMove: q => { trial = { slot, id: ids[q] }; } });
    if (j >= 0) equip(m, slot, ids[j]);
  }
  off();
}

const Q_TABS = [['主線', q => QUESTS[q].type === '主線' && questActive(q)], ['支線', q => QUESTS[q].type === '支線' && questActive(q)], ['人物', q => QUESTS[q].type === '人物' && questActive(q)], ['隱藏', q => QUESTS[q].type === '隱藏' && questActive(q)], ['已完成', questDone], ['失敗', questFailed]];
const giverName = q => q.giver in NPCS ? NPCS[q.giver].name : q.giver;
async function questMenu() {
  for (let tab = 0; ;) {
    const ids = t => Object.keys(G.quests).filter(Q_TABS[t][1]);
    tab = await list({ x: 140, y: 8, w: 332, idx: tab, title: '任務日誌', items: Q_TABS.map(([n], t) => ({ t: n, r: ids(t).length, dim: !ids(t).length })) });
    if (tab < 0) return;
    for (let i = 0; ;) {
      const qs = ids(tab), ref = {};
      if (!qs.length) { await tell('這一類目前沒有任務。'); break; }
      const off = panel(() => {
        const id = ref.id, q = QUESTS[id], act = questActive(id), rw = [`EXP ${q.reward.exp || 0}`, `${questPay(id)} SP`, ...Object.entries(q.reward.items || {}).map(([k, n]) => `${tr(ITEMS[k].name)}×${n}`)].join('、');
        win(8, 166, 464, 186);
        fitText(`${tr('委託')}：${tr(giverName(q))}　${tr('地點')}：${tr(q.place)}`, 24, 176, 432, '#a0c8f8');
        wrap(q.intro, 416).slice(0, 2).forEach((l, k) => text(l, 24, 196 + k * 20));
        wrap(act ? `${tr('目標')}（${G.quests[id] + 1}/${q.steps.length}）：${tr(questText(id))}` : questDone(id) ? '這個任務已經完成了。' : '這個任務沒有完成。', 416).slice(0, 2).forEach((l, k) => text(l, 24, 238 + k * 20, '#f8d848'));
        fitText(`${tr('獎勵')}：${rw}`, 24, 282, 432, '#80f890'); fitText(`${tr('前置')}：${tr(q.when)}`, 24, 304, 432, '#a0a0c8');
        fitText(act ? (trackedQuest() === id ? '正在追蹤這個任務' : '按確定可以追蹤或放棄') : q.eff, 24, 326, 432, '#f8b070');
      });
      i = await list({ x: 140, y: 8, w: 332, rows: 5, idx: i, title: Q_TABS[tab][0], items: qs.map(q => ({ t: QUESTS[q].name, r: trackedQuest() === q ? '★' : '' })), onMove: j => { ref.id = qs[j]; } });
      if (i < 0) { off(); break; }
      const id = qs[i];
      if (questActive(id)) {
        const k = await list({ x: 300, y: 60, w: 160, items: ['追蹤', { t: '放棄', off: QUESTS[id].type === '主線' }] });
        if (k === 0) G.track = id;
        if (k === 1 && await say('', `要放棄「${QUESTS[id].name}」嗎？\n放棄之後就不能再接了。`, ['繼續任務', '放棄']) === 1) await questFail(id);
      }
      off();
    }
  }
}

const slots = () => Array.from({ length: SAVE_SLOTS }, (_, i) => i);
// 存檔列表：下方顯示時間、章節、等級、進度
// 讀檔時游標先停在最新的一份
const newest = gs => gs.reduce((b, g, k) => g && (!gs[b] || (g.date || '') >= (gs[b].date || '')) ? k : b, 0);
async function slotList(title, auto) {
  const gs = [...slots(), ...(auto ? [AUTO] : [])].map(readSave), ref = {};
  const off = panel(() => {
    const g = gs[ref.i]; win(40, 200, 400, 120);
    if (!g) return textC('沒有資料', 240, 250, '#8080a0');
    uctx.drawImage(person(g.outfit, 'down'), 60, 216, 48, 72);
    text(`${g.name}　Lv ${g.party[0].lv}`, 124, 212, '#f8d848'); text(`${tr('第 ' + g.ch + ' 章')}　${tr(CHAPTERS[g.ch - 1].title)}`, 124, 234);
    text(MAPS[g.map].name, 124, 256, '#a0c8f8'); text(`${tr('主線進度')} ${progressOf(g)}%　${tr('時間')} ${playTime(g.time)}`, 124, 278); text(g.date || '', 124, 298, '#a0a0c8');
  });
  const i = await list({ x: 40, y: 60, w: 400, title, idx: auto ? newest(gs) : 0, onMove: k => { ref.i = k; }, items: gs.map((g, k) => ({ t: k === AUTO ? '自動存檔' : `存檔 ${k + 1}`, r: g ? g.date || g.name : '（空白）', off: auto && !g })) });
  off();
  return i;
}
// 備份：匯出目前進度成 JSON 檔、從檔案匯入到指定欄位
async function exportSave() {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportText()], { type: 'application/json' }));
  a.download = `office-hero-saga-ch${G.ch}-day${G.day}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  await tell('已匯出存檔檔案，請到瀏覽器的下載資料夾確認。\n清除瀏覽器資料或換電腦時，可以用它還原進度。');
}
const pickFile = () => new Promise(res => { const el = document.createElement('input'); el.type = 'file'; el.accept = '.json,application/json'; el.onchange = () => res(el.files[0]); el.oncancel = () => res(null); el.click(); });
async function importSave() {
  const f = await pickFile(); held.length = 0;
  if (!f) return;
  const r = f.size > 2e6 ? '檔案太大，不是遊戲存檔。' : parseImport(await f.text());
  if (typeof r === 'string') return tell(r);
  const i = await slotList('匯入到哪一格？');
  if (i < 0 || readSave(i) && await say('', '這個欄位已經有進度，要覆蓋嗎？', ['取消', '覆蓋']) !== 1) return;
  const c = clears(), d = r.clear;
  if (d && d.ends && d.n > c.n && ['ach', 'got', 'dex', 'scan', 'outfits', 'col', 'gear'].every(k => d[k] && typeof d[k] === 'object') && [...d.col, ...d.gear].every(k => ITEMS[k])) writeJson(CLEAR_KEY, { ...d, ends: { ...c.ends, ...d.ends } });
  await tell(writeJson(slotKey(i), r.save) ? '匯入完成！可以從「讀檔」或「繼續遊戲」開始。' : SAVE_FAIL);
}
const SAVE_FAIL = '存檔失敗！瀏覽器不允許儲存，或空間已滿。\n請用「匯出存檔」把進度存成檔案。';
async function saveMenu() {
  const k = await list({ x: 140, y: 60, w: 260, title: '存檔', items: ['存到欄位', '匯出存檔（JSON 檔）', '匯入存檔（JSON 檔）'] });
  if (k < 0) return;
  if (k) return k === 1 ? exportSave() : importSave();
  const i = await slotList('要存在哪裡？');
  if (i < 0) return;
  if (readSave(i) && await say('', '這個欄位已經有進度，要覆蓋嗎？', ['取消', '覆蓋']) !== 1) return;
  await tell(saveGame(i) ? '進度已存檔。記得，人也需要存檔。' : SAVE_FAIL);
}
async function loadMenu() {
  const i = await slotList('讀取哪一份進度？', true);
  if (i < 0) return null;
  if (mode === 'world' && await say('', '要讀取這份進度嗎？\n目前沒有存檔的部分會消失。', ['取消', '讀取']) !== 1) return null;
  return readSave(i);
}
