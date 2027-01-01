// 系統性互動（需要程式邏輯的）；純對話一律寫在 script/*.js，由 talk() 找出來播放
const floorOpen = f => !!f.map && (!f.need || !!G.flags[f.need]);
const TILE_EVENTS = { E: 'elevator', M: 'coffee', F: 'sofa' };
const STORY = {
  contact,
  async elevator() {
    const here = FLOORS.findIndex(f => f.map === G.map);
    const i = await list({ x: 120, y: 20, w: 300, rows: 12, idx: here, title: '電梯：要去幾樓？',
      items: FLOORS.map((f, i) => ({ t: `${f.f.padEnd(4)}${f.name}`, r: i === here ? '現在' : floorOpen(f) ? '' : '未開放', off: i !== here && !f.map })) });
    if (i < 0 || i === here) return;
    const f = FLOORS[i];
    if (!floorOpen(f)) return await talk('deny.' + f.need) || talk('deny.floor');
    await gotoMap(f.map);
    visitFloor();
    await talk('enter.' + f.map);
  },
  async chest(o) {
    const k = 'c_' + o.id;
    if (G.flags[k]) return talk('sys.empty');
    if (o.puzzle && !await playPuzzle(o.puzzle)) return; // 上鎖的箱子
    G.flags[k] = 1; bump('cnt', 'chest'); sfx('chest');
    if (o.hidden) await talk('sys.hidden');
    if (o.chest[0] !== 'exp') await CMD.give(...o.chest);
    toast(`發現寶箱　EXP +${GROWTH.chest}`);
    await award(o.chest[0] === 'exp' ? o.chest[1] : GROWTH.chest);
  },
  async look(ch) { // 每種東西第一次調查才有 EXP
    await talk('tile.' + ch);
    const k = 'l_' + G.map + ch;
    if (G.flags[k]) return;
    G.flags[k] = 1; bump('cnt', 'look');
    toast(`調查　EXP +${GROWTH.explore}`);
    await award(GROWTH.explore);
  },
  async coffee() { healAll(); sfx('heal'); await talk('sys.coffee'); }, // 完整恢復 HP、MP，但不能消除過勞
  async sofa() { // 員工休息區：免費恢復一半，並消除過勞
    if (await say('', '大廳的沙發。要坐下來休息一下嗎？', ['休息', '先不要'])) return;
    await fade(1);
    for (const m of all()) { const s = stats(m); m.hp = Math.min(s.hp, m.hp + Math.ceil(s.hp / 2)); m.mp = Math.min(s.mp, m.mp + Math.ceil(s.mp / 2)); m.tired = 0; }
    await fade(0); sfx('heal'); await talk('sys.sofa');
  },
  async clinic() { // 醫務室：付費，完整恢復並消除過勞
    await talk('sys.clinic');
    if (await say('nurse' in NPCS ? NPCS.nurse.name : '護理師', '全隊檢查一次是 40 SP，要看診嗎？', ['看診', '先不要'])) return;
    if (G.money < 40) return tell('SP 不足。護理師說：「那先去沙發躺一下，那裡免費。」');
    G.money -= 40; healAll(); all().forEach(m => { m.tired = 0; }); sfx('heal');
    await tell('全隊的 HP、MP 完全恢復，過勞也消除了！');
  },
  async seat() { // 自己的座位：少量恢復
    for (const m of all()) { const s = stats(m); m.hp = Math.min(s.hp, m.hp + Math.ceil(s.hp * .2)); m.mp = Math.min(s.mp, m.mp + Math.ceil(s.mp * .2)); }
    sfx('heal'); await tell('趴在桌上瞇了五分鐘。\n全隊恢復了少量 HP 與 MP。');
  },
};
function visitFloor() { if (!G.flags['v_' + G.map]) { G.flags['v_' + G.map] = 1; bump('cnt', 'floors'); } }
