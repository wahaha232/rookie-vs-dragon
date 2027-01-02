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
  設定有問題時用預設值() {
    const put = v => { localStorage.setItem(CFG_KEY, typeof v === 'string' ? v : JSON.stringify(v)); return normalizeConfig(readJson(CFG_KEY)); };
    const mine = { lang: 'en', bgm: 0, sfx: 10, text: 3, anim: 2, msg: 0, scale: 3, mini: 0, keys: { up: 'KeyI', ok: 'Space' } };
    assert.equal(JSON.stringify(put(mine)), JSON.stringify(mine), '正常設定不能被改掉');
    assert.equal(JSON.stringify(put({ bgm: 7 })), JSON.stringify({ ...CFG_DEFAULT, bgm: 7 }), '舊設定缺少的欄位補上預設值');
    for (const bad of ['', '{壞掉', 'null', '[1,2]', '5', '"abc"']) assert.equal(JSON.stringify(put(bad)), JSON.stringify(CFG_DEFAULT), bad);
    for (const keys of [null, [], 'KeyA', 3]) { const c = put({ ...mine, keys }); assert.equal(JSON.stringify(c), JSON.stringify({ ...mine, keys: {} })); const old = CFG; CFG = c; assert.equal(keyOf('ArrowUp'), 'up'); CFG = old; }
    assert.equal(JSON.stringify(put({ ...mine, keys: { up: 'KeyI', down: null, left: 5, right: '', ok: {}, hack: 'KeyQ' } }).keys), '{"up":"KeyI"}');
    const wrong = { lang: ['fr', null, 1], bgm: [-1, 11, 1.5, '4', null, {}], sfx: [99, true], text: [4, -1], anim: [3, 'x'], msg: [3, []], scale: [4, null], mini: [2, '1'] };
    for (const k in wrong) for (const v of wrong[k]) assert.equal(JSON.stringify(put({ ...mine, [k]: v })), JSON.stringify({ ...mine, [k]: CFG_DEFAULT[k] }), `${k}=${JSON.stringify(v)}`);
    assert.equal(KEY_ACTS.join(), Object.keys(KEY_ACT).join()); assert(!Object.keys(CFG_DEFAULT.keys).length); localStorage.removeItem(CFG_KEY);
  },
  存檔欄位型別錯誤() {
    fresh(); joinParty('qa', 3); Object.assign(G.items, { bento: 2 }); G.flags.badge = 1; G.quests.m1 = 1; G.cnt.bug = 4; G.dex.bug = { kills: 3 }; G.got.bento = 1;
    const copy = f => { const g = JSON.parse(JSON.stringify(G)); f(g); return g; }, blank = blankGame('x');
    for (const k of ['flags', 'quests', 'items', 'rel', 'lean', 'cnt', 'got', 'talk', 'ach', 'scan', 'paid', 'stock', 'seen', 'dex', 'up', 'choices']) for (const v of [null, [], 'x', 7, undefined]) { const g = fixSave(copy(g => { g[k] = v; })); assert(g, k); assert.equal(JSON.stringify(g[k]), '{}', `${k}=${JSON.stringify(v)}`); assert.equal(g.party.length, 2); }
    for (const [k, v] of [['seen', { lobby: null, nope: [1] }], ['dex', { bug: null, nope: { kills: 1 } }], ['stock', { store: null, nope: {} }], ['choices', { a: null, b: ['x'], c: [1, 2] }], ['flags', { a: null, b: 0, c: false }], ['cnt', { bug: '3', up: null }], ['scan', { nope: 1 }], ['got', { constructor: 1 }], ['ach', { nope: {} }], ['paid', { nope: 1 }], ['quests', { nope: 1, m1: 1.5, m2: -9 }]]) assert.equal(JSON.stringify(fixSave(copy(g => { g[k] = v; }))[k]), '{}', k);
    for (const [k, v, want] of [['outfits', null, ['hero']], ['outfits', ['nope', 3], ['hero']], ['outfit', 'nope', 'hero'], ['outfit', null, 'hero'], ['title', 'nope', null], ['title', {}, null], ['track', 'nope', ''], ['date', 5, ''], ['name', null, '阿新'], ['diff', 9, 1], ['diff', 'length', 1], ['spawn', null, blank.spawn], ['spawn', { map: 'lobby', x: null, y: 2, dir: 'up' }, blank.spawn], ['day', null, 1], ['time', 'x', 0], ['ng', {}, 0]]) assert.equal(JSON.stringify(fixSave(copy(g => { g[k] = v; }))[k]), JSON.stringify(want), k);
    assert.equal(fixSave(copy(g => { g.quests.m1 = 999; })).quests.m1, QUESTS.m1.steps.length); assert.equal(fixSave(copy(g => { g.quests.m1 = -1; })).quests.m1, -1, '失敗的任務要保留');
    const seen = fixSave(copy(g => { g.seen.lobby = [7, null, 'x']; })).seen.lobby; assert.equal(seen.length, MAPS.lobby.rows.length); assert.equal(seen[0], 7); assert(seen.every(Number.isInteger));
  },
  隊員資料錯誤() {
    fresh(); joinParty('qa', 3); const ops = G.party.pop(); G.reserve = [ops];
    const t = f => { const g = JSON.parse(JSON.stringify(G)); f(g, g.party[0]); return fixSave(g); };
    for (const v of [null, {}, 'x', 5, [], [null], ['hero'], [{}]]) assert.equal(t(g => { g.party = v; }), null, 'party ' + JSON.stringify(v));
    for (const v of [[null], ['qa'], [{ id: 'constructor', lv: 1 }]]) assert.equal(t(g => { g.reserve = v; }), null, 'reserve ' + JSON.stringify(v));
    for (const v of [null, {}, 'x']) assert.equal(JSON.stringify(t(g => { g.reserve = v; }).reserve), '[]');
    assert.equal(t(g => { g.reserve = [JSON.parse(JSON.stringify(g.party[0]))]; }), null, '同一個人不能出現兩次');
    for (const f of [(g, m) => { m.skills = { nope: 1 }; }, (g, m) => { m.skills = { constructor: 1 }; }, (g, m) => { m.skills = null; }, (g, m) => { m.extra = 'x'; }, (g, m) => { m.lv = '3'; }, (g, m) => { m.lv = 0; }]) assert.equal(t(f), null, String(f));
    for (const v of ['nope', 'bento', 'uniform', 'constructor', 5, {}]) assert.equal(t((g, m) => { m.weapon = v; }).party[0].weapon, null, '武器欄 ' + JSON.stringify(v));
    const bad = t((g, m) => { Object.assign(g, { money: -5, sp: -1, kills: 1e99 }); Object.assign(m, { hp: 1e6, mp: -3, exp: 1e6, total: null, row: 'x', tired: null, perm: { hp: 'x', nope: 3, atk: 1e9, def: 2 }, evil: 1 }); g.up = { kb0: 99, kb1: 0, nope: 2 }; }), m = bad.party[0];
    assert.deepEqual([bad.money, bad.sp, bad.kills, m.mp, m.total, m.row, m.tired, JSON.stringify(m.perm), 'evil' in m, JSON.stringify(bad.up)], [0, 0, 1e9, 0, 0, 1, 0, '{"atk":999,"def":2}', false, '{"kb0":3}']);
    assert.equal(m.exp, expNext(1) - 1); const now = G; G = bad; assert.equal(m.hp, stats(m).hp); G = now;
    assert(t((g, m) => { m.hp = null; m.perm = null; }).party[0].hp > 0);
    G = null; assert(fixSave(JSON.parse(JSON.stringify(now)))); assert.equal(G, null, '檢查存檔不能動到目前的遊戲'); G = now;
  },
  async 匯入損壞的檔案() {
    fresh(); G.money = 777; recordClear('A'); const txt = exportText(), oe = console.error, say0 = say, ls = list, ce = document.createElement; console.error = () => {};
    let file; document.createElement = () => ({ files: [file], click() { this.onchange(); } }); // 假的檔案選擇視窗
    try {
      for (let i = 1; i < txt.length; i += 97) assert.equal(typeof parseImport(txt.slice(0, i)), 'string');
      for (const save of [null, [], 5, 'x', { v: 1 }, { v: '1' }, { ...G, party: null }]) assert.equal(typeof parseImport(JSON.stringify({ game: SAVE_TAG, v: 1, save })), 'string');
      for (const clear of [null, [], 5, {}, { n: 9, ends: {}, col: 3 }, { ...clears(), gear: null }]) { const r = parseImport(JSON.stringify({ game: SAVE_TAG, v: 1, save: G, clear })); assert.equal(r.clear, null); assert.equal(r.save.money, 777); }
      const said = []; say = async (n, t) => { said.push(t); return 0; }; list = async () => 1; localStorage.removeItem(slotKey(1));
      file = { size: 10, text: async () => { throw Error('讀取失敗'); } }; await importSave(); assert.equal(said.pop(), '無法讀取這個檔案。'); assert.equal(localStorage.getItem(slotKey(1)), null);
      file = { size: 10, text: async () => txt.slice(0, 50) }; await importSave(); assert.equal(said.length, 1); assert.equal(localStorage.getItem(slotKey(1)), null, '壞檔案不能寫進欄位');
      file = { size: 10, text: async () => txt }; await importSave(); assert.equal(readSave(1).money, 777);
    } finally { console.error = oe; say = say0; list = ls; document.createElement = ce; }
  },
  讀不出來的存檔會先備份() {
    fresh(); const broken = '{"v":1,"name":"舊進度"'; localStorage.setItem(slotKey(2), broken); assert.equal(readSave(2), null); assert.equal(localStorage.getItem(slotKey(2)), broken, '讀取時不能動到原本的資料');
    assert(saveGame(2)); assert(readSave(2)); assert.equal(localStorage.getItem(slotKey(2) + BAK), broken);
    G.money = 5; assert(saveGame(2)); assert.equal(localStorage.getItem(slotKey(2) + BAK), broken, '正常存檔不會蓋掉備份');
    const set = localStorage.setItem, oe = console.error; console.error = () => {}; localStorage.setItem(slotKey(2), broken); localStorage.setItem = (k, v) => { if (k.endsWith(BAK)) throw Error('quota'); set(k, v); };
    try { assert.equal(saveGame(2), false); assert.equal(localStorage.getItem(slotKey(2)), broken, '備份失敗就不能覆蓋'); } finally { localStorage.setItem = set; console.error = oe; }
    localStorage.removeItem(slotKey(2)); localStorage.removeItem(slotKey(2) + BAK);
  },
  async 通關紀錄型別錯誤() {
    const ls = list, blank = JSON.stringify(normalizeClear({}));
    for (const v of ['null', '[]', '5', '{壞掉']) { localStorage.setItem(CLEAR_KEY, v); assert.equal(JSON.stringify(clears()), blank, v); }
    for (const v of [null, {}, 'duck', 3, [null, 'nope', 5, {}, 'constructor']]) for (const k of ['col', 'gear', 'outfits']) {
      localStorage.setItem(CLEAR_KEY, JSON.stringify({ ends: { A: 1 }, n: 1, [k]: v })); const c = clears(); assert.equal(JSON.stringify(c[k]), k === 'outfits' ? '["hero"]' : '[]', k + JSON.stringify(v)); assert(c.ends.A && c.n === 1);
      list = async o => o.items.length - 1; await newGamePlus('二號', 1); assert(G.party.length === 1 && fixSave(G), '二周目要能開始');
    }
    const c = normalizeClear({ ends: { A: 1, Z: 1 }, n: 'x', col: ['duck', 'duck', 'bento'], gear: ['kb1', 'duck'], ach: null, dex: { bug: 5 }, title: 'nope' });
    assert.deepEqual([c.n, Object.keys(c.ends).join(), c.col.join(), c.gear.join(), JSON.stringify(c.ach), JSON.stringify(c.dex), c.title], [1, 'A', 'duck', 'kb1', '{}', '{}', null]);
    list = ls; localStorage.removeItem(CLEAR_KEY);
  },
  獎勵文字中英文都通順() {
    const old = CFG.lang;
    try {
      for (const [lang, want] of [['zh', '獎勵：技能點 3、稱號「DRAGON 終結者」'], ['en', 'Reward: Skill points +3, Title: DRAGON Terminator']]) {
        CFG.lang = lang; trCache.clear(); assert.equal(tr('獎勵：' + rewardText(ACHIEVEMENTS.dragon.reward)), want);
      }
    } finally { CFG.lang = old; trCache.clear(); }
  },
  匯入的信任度與傾向要合理() {
    fresh(); G.rel = { qa: 5, boss: -2, senior: 1e300, nobody: 9 }; G.lean = { team: 7, self: -1e300, hacker: 3, solo: 'x' }; const g = fixSave(JSON.parse(JSON.stringify(G)));
    assert.deepEqual({ ...g.rel }, { qa: 5, boss: -2, senior: 999 }); assert.deepEqual({ ...g.lean }, { team: 7, self: -999 });
  },
  通關紀錄合併不會遺失() {
    const a = normalizeClear({ n: 1, ends: { A: 1 }, ach: { dragon: { ch: 7, date: '舊' } }, got: { kb1: 1 }, dex: { bug: { kills: 9 } }, scan: { bug: 1 }, title: 'dragon', gear: ['kb1'], outfits: [], col: [] });
    const b = normalizeClear({ n: 2, ends: { B: 1, C: 1 }, ach: { firstbug: { ch: 1, date: '新' } }, got: { kb2: 1 }, dex: { bug: { kills: 3 }, memo: { kills: 2 } }, scan: { memo: 1 }, title: null, gear: ['kb2', 'kb1'], outfits: [], col: ['medal'] });
    for (const c of [mergeClear(a, b), mergeClear(b, a)]) {
      assert.equal(c.n, 3, '三種結局至少通關三次'); assert.equal(Object.keys(c.ends).sort().join(), 'A,B,C'); assert.equal(Object.keys(c.ach).sort().join(), 'dragon,firstbug'); assert.equal(Object.keys(c.got).sort().join(), 'kb1,kb2');
      assert.equal(c.dex.bug.kills, 9); assert.equal(c.dex.memo.kills, 2); assert.equal(Object.keys(c.scan).length, 2); assert.equal(c.title, 'dragon'); assert.equal([...c.gear].sort().join(), 'kb1,kb2'); assert.equal(c.col.join(), 'medal');
    }
  },
  async 防禦從回合一開始就有效() {
    fresh(); const say0 = bmsg, act0 = foeAct; bmsg = async () => {}; let seen = null;
    try { B = { party: [allyUnit(G.party[0])], foes: [foeUnit('bug', 'b')], pops: [], fx: [] }; B.party[0].o = 1; B.foes[0].o = 99; foeAct = async () => { seen = B.party[0].guard; }; await playRound([{ u: B.party[0], type: 'guard' }]); assert.equal(seen, true, '敵人先動也擋得到'); } finally { bmsg = say0; foeAct = act0; B = null; }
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
  async 獎章與回收商() {
    const say0 = say, said = []; say = async (n, t) => { said.push(t); return 0; };
    try {
      fresh(); await questStart('ch4_3'); await questFinish('ch4_3'); assert.equal(G.items.medal, 1); assert(said.some(t => t.includes('金牌員工獎章')));
      const seen = () => visible(MAPS.server.objs.find(o => o.id === 'recycler')), open = () => anyCond(SHOPS.recycle.when);
      fresh(); G.ch = 4; assert(!seen() && !open()); G.cnt.col = 2; assert(seen() && open()); G.cnt.col = 0; G.ch = 5; assert(seen() && open(), '第五章一定開門');
    } finally { say = say0; }
  },
  async 第五章商店提示() {
    const say0 = say; let said = []; say = async (n, t) => { said.push(t); return 0; };
    const enter = async map => { said = []; await talk('enter.' + map); return said.some(t => t.includes('強化材料')) && said.some(t => t.includes('回收商')); };
    try {
      for (const map of ['hr2', 'rd', 'lobby']) {
        const ready = ch => { fresh(); G.ch = ch; Object.assign(G.flags, { e_rd: 1, ev1: 1, ev2: 1, ev3: 1, ev6: 1, ev7: 1, ev8: 1, ev10: 1 }); };
        ready(4); assert(!await enter(map), map + ' 第四章還沒開賣，不能提示');
        for (const ch of [5, 7]) { ready(ch); assert(await enter(map), map + ' 要提示'); for (const again of ['hr2', 'rd', 'lobby']) assert(!await enter(again), '只提示一次'); }
      }
      for (const m of ['part', 'board', 'datachip']) assert(SHOPS.gear.stock.some(([id, , when]) => id === m && when === 'ch>=5'), '提示要和開賣時間一致');
    } finally { say = say0; }
  },
  材料買賣不能套利() {
    fresh(); G.money = 9999; G.ch = 4; assert(!buy('gear', 'part', 1), '第五章才開賣'); G.ch = 5; for (const d of [0, 1]) { if (d) { G.quests.n1 = QUESTS.n1.steps.length; assert(discount() < 1); } for (const s in SHOPS) for (const [id] of SHOPS[s].stock) assert(buyPrice(s, id) > sellPrice(id), id + ' 可以買低賣高'); }
    addItem('kb1'); for (const [id, n] of [['part', 12], ['board', 6], ['datachip', 1]]) assert(buy('gear', id, n)); for (let i = 0; i < 3; i++) assert(enhance('kb1'), '只靠買的材料就能強化到最高'); assert(!G.items.part && !G.items.board && !G.items.datachip);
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
  async 戰鬥中途出錯會回到地圖() {
    const cc = chooseCommands, vic = victory, say0 = say, oe = console.error, said = []; console.error = () => {}; say = async (n, t) => { said.push(t); return 0; };
    const begin = () => { fresh(); placePlayer('server', ...MAPS.server.spawn.slice(0, 2), 'down'); foes = []; for (let i = 0; i < 50 && !foes.length; i++) spawnFoe(); assert(foes.length); saveGame(AUTO); said.length = 0; return foes[0]; };
    const safe = why => { assert.equal(mode, 'world', why); assert.equal(B, null); assert.equal(busy, false); assert.equal(UI.length, 0); assert(!paused && !FX.fade && !FX.pic); assert(grace >= 2.5 && foes.every(f => dist(f, G) >= 6), '附近不能有怪物'); assert(G.party.every(m => m.hp > 0)); assert.equal(said.filter(t => t.includes('程式發生例外')).length, 1); assert(fixSave(G)); };
    try {
      for (const [why, set] of [['下指令時', () => { chooseCommands = async () => { G.party[0].hp = 0; UI.push({ draw() {} }); paused = true; throw Error('壞了'); }; }], ['勝利結算時', () => { chooseCommands = cc; victory = async () => { throw Error('壞了'); }; }], ['畫面畫不出來', () => { victory = vic; chooseCommands = () => { setImmediate(() => abortBattle(Error('畫面壞了'))); return new Promise(() => {}); }; }]]) {
        const f = begin(), money = G.money, auto = localStorage.getItem(slotKey(AUTO)); gainExp(G.party[0], 3000); healAll(); pendingSave = true; set(); await run('contact', f); safe(why); assert.equal(G.money, money); assert.equal(localStorage.getItem(slotKey(AUTO)), auto, '不能蓋掉自動存檔'); assert.equal(pendingSave, false);
      }
      // 劇情裡的戰鬥出錯：劇情停在原地，不會當成打贏；修好之後可以重打
      begin(); const body = [{ cmd: 'battle', args: ['bug'] }, { cmd: 'flag', args: ['won'] }]; STORY.testFight = () => playBody(body);
      chooseCommands = async () => { throw Error('壞了'); }; await run('testFight'); safe('劇情戰鬥'); assert(!G.flags.won);
      chooseCommands = cc; gainExp(G.party[0], 3000); healAll(); await run('testFight'); assert(G.flags.won && mode === 'world' && B === null);
      fresh(); FX.fade = FX.target = 1; FX.pic = 'bug'; STORY.testFight = () => { throw Error('壞了'); }; await run('testFight'); assert(!FX.fade && !FX.pic && !busy && mode === 'world', '一般劇情出錯也不會留在黑畫面');
    } finally { chooseCommands = cc; victory = vic; say = say0; console.error = oe; delete STORY.testFight; pendingSave = false; paused = false; }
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
