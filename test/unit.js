// 系統測試：存檔、獎勵、等級、商店、傷害、怪物、解謎、隊伍、二周目、滑鼠
const tick = () => new Promise(r => setImmediate(r));
// 用真正的介面元件操作：依序送出按鍵
async function keys(p, ks) { let done = false, v; p.then(x => { done = true; v = x; }); for (const k of ks) { await tick(); if (done) break; const w = topWidget(); if (w) w.key(k); } for (let i = 0; i < 9 && !done; i++) await tick(); return [done, v]; }
const fresh = () => { newGame('測試員'); mode = 'world'; busy = false; placePlayer('lobby', 12, 12, 'up'); };
const T = {
  存讀檔往返與匯出匯入() {
    fresh(); G.quests.m1 = 3; addItem('bento', 3); joinParty('qa', 2); G.flags.badge = 1; G.end = 'A';
    assert(saveGame(0)); assert.equal(JSON.stringify(readSave(0)), JSON.stringify(G));
    const r = parseImport(exportText()); assert.equal(JSON.stringify(r.save), JSON.stringify(G));
    for (const bad of ['', '{}', '[]', 'null', '{"game":"x"}', JSON.stringify({ game: SAVE_TAG, v: 99 }), JSON.stringify({ game: SAVE_TAG, v: 1, save: { v: 1 } })]) assert.equal(typeof parseImport(bad), 'string', bad);
    const t = f => { const g = JSON.parse(JSON.stringify(G)); f(g); return fixSave(g); };
    for (const f of [g => { g.map = 'nope'; }, g => { g.x = 999; }, g => { g.y = -1; }, g => { g.party = []; }, g => { g.party[0].id = 'x'; }, g => { g.party[0].lv = 999; }, g => { g.ch = 9; }, g => { g.v = 2; }, g => { g.party[1].extra = ['zz']; }]) assert.equal(t(f), null, String(f));
    const g = t(g => { g.items.fake = 3; g.items.bento = 1e9; g.evil = 1; delete g.choices; }); assert(!g.items.fake && g.items.bento === MAX_STACK && !('evil' in g) && g.choices);
  },
  內心話只有一層括號() { assert.equal(thought('要走嗎？'), '（要走嗎？）'); assert.equal(thought('（要走嗎？）'), '（要走嗎？）'); assert.equal(thought('(Leave?)'), '(Leave?)'); assert.equal(thought('（嘆氣）走吧。'), '（（嘆氣）走吧。）'); },
  讀檔先停在最新存檔() { assert.equal(newest([null, null, null, null]), 0); assert.equal(newest([null, { date: '2027/01/01 10:00' }, { date: '2026/12/31 23:59' }, { date: '2027/01/01 10:00' }]), 3); assert.equal(newest([{ date: '2027/01/02 00:00' }, null, null, { date: '2027/01/01 10:00' }]), 0); },
  儲存被擋時不假裝成功() { const old = localStorage.setItem, oe = console.error; console.error = () => {}; localStorage.setItem = () => { throw Error('quota'); }; assert.equal(saveGame(0), false); assert.equal(storageOk(), false); localStorage.setItem = old; console.error = oe; assert(storageOk()); },
  async 任務獎勵只發一次() { fresh(); await questStart('m1'); await questFinish('m1'); const a = G.money, e = G.party[0].total; await questFinish('m1'); await questNext('m1'); assert.equal(G.money, a); assert.equal(G.party[0].total, e); await CMD.pay('d30'); const b = G.money; await CMD.pay('d30'); assert.equal(G.money, b); },
  等級上限() { fresh(); const m = G.party[0]; gainExp(m, 1e7); assert.equal(m.lv, GROWTH.maxLv); assert.equal(m.exp, 0); assert.equal(gainExp(m, 999), null); assert.equal(G.sp, GROWTH.maxLv - 1); },
  商店買賣與庫存() {
    fresh(); G.money = 1000; assert(buy('store', 'aid1', 3)); assert.equal(G.money, 850); assert(!buy('store', 'aid1', -1) && !buy('store', 'aid1', 1.5) && !buy('store', 'aid1', 999));
    assert(sell('aid1', 3)); assert.equal(G.money, 925); assert(!sell('aid1', 1)); assert(!buy('gear', 'station', 1), '未解鎖不能買');
    G.items.shard = 3; assert(!sell('shard', 1)); G.flags.badge = 1; G.money = 9999; assert(buy('gear', 'kb1', 2) && !buy('gear', 'kb1', 1), '庫存');
  },
  裝備強化() { fresh(); G.money = 9999; addItem('kb1'); Object.assign(G.items, { part: 50, board: 50, datachip: 9 }); const a = gearStat('kb1', 'atk'); for (let i = 0; i < 3; i++) assert(enhance('kb1')); assert(!enhance('kb1')); assert(gearStat('kb1', 'atk') > a); },
  雙傷害() {
    fresh(); mode = 'battle'; const u = allyUnit(G.party[0]), avg = (id, type) => { const f = foeUnit(id, id); let n = 0; for (let i = 0; i < 400; i++) n += calcDamage(u, f, 1, { type, crit: false }).v; return n / 400; };
    gainExp(G.party[0], 3000); assert(avg('memo', 'magic') > avg('memo', 'phys') * 1.5); assert(avg('popup', 'phys') > avg('popup', 'magic') * 1.5); assert.equal(calcDamage(u, foeUnit('ghost', 'g'), 9, { type: 'phys' }).v, 0);
    const back = allyUnit(G.party[0]), foe = foeUnit('clock', 'c'); let a = 0, b = 0; for (let i = 0; i < 400; i++) { G.party[0].row = 0; a += calcDamage(foe, back, 2, { crit: false }).v; G.party[0].row = 1; b += calcDamage(foe, back, 2, { crit: false }).v; } assert(b < a * .8, '後衛減傷');
  },
  怪物生成與移動() {
    for (const map in MAPS) if (MAPS[map].foes) { fresh(); G.quests = { m3: 2, m4: 2, m5: 4 }; G.ch = 4; const [x, y] = MAPS[map].spawn; placePlayer(map, x, y, 'down'); for (let i = 0; i < 30; i++) spawnFoe(); assert(foes.length && foes.length <= MAPS[map].foes.max, map); busy = false; for (let i = 0; i < 600; i++) { for (const f of foes) { if (f.t < 1) f.t = 1; else foeStep(f); assert(isZone(f.x, f.y), map + ' 怪物走出活動區'); } } }
  },
  async 解謎真的解得開() {
    addUI = REAL.addUI; list = REAL.list;
    for (const id in PUZZLES) {
      const p = PUZZLES[id], go = REAL.puzzle[p.kind]; let ks = [];
      if (p.kind === 'code') [...p.code].forEach((c, i) => { ks.push(...Array(+c).fill('up'), i < 3 ? 'right' : 'ok'); });
      if (p.kind === 'pick') ks = [...Array(p.ans).fill('down'), 'ok'];
      if (p.kind === 'order') { const got = []; for (const a of p.ans) { let at = p.items.findIndex((_, j) => !got.includes(j)); while (at !== a) { ks.push('down'); at = (at + 1) % p.items.length; } ks.push('ok'); got.push(a); } }
      if (p.kind === 'dial') p.ans.forEach((a, i) => ks.push(...Array(a).fill('right'), i < p.ans.length - 1 ? 'down' : 'ok'));
      if (p.kind === 'pipe') { // 隨機走訪加轉動，能通就代表有解
        const w = p.grid[0].length, h = p.grid.length; let best = null;
        for (let n = 0; n < 60000 && !best; n++) { const cell = p.grid.map(r => [...r].map(t => ({ t, rot: Math.floor(Math.random() * 4) }))); if (pipeLit(cell).has((w - 1) + ',' + (h - 1))) best = cell; }
        assert(best, id + ' 無解'); let x = 0, y = 0;
        for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { while (x < a) { ks.push('right'); x++; } while (x > a) { ks.push('left'); x--; } while (y < b) { ks.push('down'); y++; } ks.push(...Array((best[b][a].rot - (a * 3 + b * 5 + 1) % 4 + 4) % 4).fill('ok')); }
      }
      assert.deepEqual([...await keys(go(p), ks)], [true, true], id + ' 照答案操作卻沒有成功');
      UI.length = 0; const [d, v] = await keys(go(p), ['no', 'no', 'no']); assert(d && v === false, id + ' 不能放棄'); UI.length = 0;
    }
  },
  async 滑鼠選單() {
    UI.length = 0; const p = list({ x: 10, y: 10, w: 100, items: ['甲', { t: '乙', off: 1 }, '丙'] }), w = topWidget(); let v; p.then(x => { v = x; });
    w.click(20, 19 + 22 + 5); await tick(); assert.equal(v, undefined, '停用的項目不能點'); w.click(300, 30); await tick(); assert.equal(v, undefined); w.click(20, 19 + 44 + 5); await tick(); assert.equal(v, 2); assert.equal(UI.length, 0);
  },
  async 隊伍替換與後備() {
    fresh(); for (const k of ['qa', 'senior', 'ops']) joinParty(k, 5); const ops = member('ops'); G.party = G.party.filter(m => m !== ops); G.reserve = [ops];
    B = { party: G.party.map(allyUnit), foes: [foeUnit('bug', 'b')], flee: true, pops: [], fx: [], order: [] }; G.party[1].hp = 0; list = async () => 0;
    await substitute(); assert(G.party.includes(ops) && G.reserve[0].id === 'qa'); assert.equal(B.party[1].id, 'ops'); B = null;
  },
  async 二周目保留收藏() {
    fresh(); addItem('duck'); G.ach.x = 1; recordClear('B'); list = async o => o.items.length - 1; await newGamePlus('二號', 2); assert(G.items.duck && G.ng >= 1 && G.diff === 2 && G.party[0].lv === 1 && !G.quests.m1); assert(clears().ends.B);
  },
  章節旗標與樓層() { fresh(); assert(!floorOpen(FLOORS.find(f => f.map === 'exec'))); G.flags.ch7 = 1; assert(floorOpen(FLOORS.find(f => f.map === 'exec'))); },
};
async function units() { for (const k in T) { try { await T[k](); console.log('　✓ ' + k); } catch (e) { e.message = k + '：' + e.message; throw e; } } }
