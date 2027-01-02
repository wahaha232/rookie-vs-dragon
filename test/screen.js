// 排版檢查：不開瀏覽器，隨機操作所有選單、商店、謎題與戰鬥，每按一鍵就重畫一次，
// 找出超出視窗或畫面的文字、被壓得太窄的文字，以及英文介面裡還沒翻譯的字
globalThis.screens = (() => {
const ctx = (w, h) => new Proxy({ canvas: { width: w, height: h } }, {
  get: (o, k) => k in o ? o[k] : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'measureText' ? s => ({ width: s.length * 8 }) : () => ({ addColorStop() {} }),
  set: (o, k, v) => { o[k] = v; return true; },
});
mkCtx = ctx; wctx = ctx(W, H); uctx = ctx(UW, UH); scr = ctx(1280, 720);
glyph = (ch, c, size) => ({ c: {}, w: (fontAt.has(ch) ? FONT[fontAt.get(ch)[0]][0] : 16) * size / 16 }); // 實際字型的寬度
wait = async () => {}; fade = async v => { FX.fade = FX.target = v; };
title = async () => {}; enterGame = async () => {}; exportSave = async () => {}; importSave = async () => {}; applyScale = () => {};
document.hasFocus = () => true; document.getElementById = () => ({ style: {}, requestFullscreen: async () => {} });
const seen = new Map(), note = (why, s) => { const k = `[${CFG.lang}] ${why}：${s}`; if (!seen.has(k)) seen.set(k, where); };
let wins = [], texts = [], where = '', shots = 0;
win = (x, y, w, h) => { wins.push([x, y, w, h]); texts = texts.filter(t => t[0] >= x + w || t[0] + t[2] <= x || t[1] >= y + h || t[1] + 14 <= y); /* 被新視窗蓋住的不算 */ if (x < -UX || y < 0 || x + w > UW - UX || y + h > UH) note('視窗超出畫面', [x, y, w, h].join()); };
const textAt = (s, x, y, size) => {
  s = tr(String(s)); if (CFG.lang === 'en' && CJK.test(s.replaceAll('　', '')) && !/中文|語言/.test(s)) note('沒有翻譯', s);
  if (/undefined|NaN|\[object/.test(s)) note('內容有誤', s);
  if (where.startsWith('通知 ') && s.endsWith('…')) note('成就通知被截斷', s);
  if (where.startsWith('通知 ') && s !== '►' && [...s].length < 3) note('成就通知只剩一兩個字換行', s);
  const w = [...s].reduce((n, c) => n + glyph(c, 0, size).w, 0), box = wins.findLast(b => x >= b[0] && x < b[0] + b[2] && y >= b[1] - 4 && y < b[1] + b[3]);
  if (x < -UX || x + w > UW - UX || y + size > UH + 2) note('文字超出畫面', s); else if (box && !(B && B.pops.some(p => tr(p.txt) === s)) /* 飄浮的傷害數字本來就疊在視窗上 */ && (x + w > box[0] + box[2] - 1 || y + size > box[1] + box[3] + 2)) note(`文字超出視窗 ${Math.round(x + w - box[0] - box[2])}px`, s);
};
const apart = (s, x, y, w) => { // 同一畫面上的字不可以疊在一起
  s = tr(String(s)).trim(); if (!s || B && B.pops.some(p => tr(p.txt) === s)) return;
  const hit = texts.find(t => x < t[0] + t[2] - 1 && t[0] < x + w - 1 && Math.abs(t[1] - y) < 12);
  if (hit && hit[3] !== s) note('文字重疊', `${hit[3]}／${s}`); texts.push([x, y, w, s]);
};
text = (s, x, y, color, size = 16) => { textAt(s, x, y, size); if (size === 16) apart(s, x, y, textW(s)); };
fitText = (s, x, y, max) => { const w = textW(s); apart(s, x, y, Math.min(w, max)); if (max < w * .5) note(`壓得太窄 ${Math.round(max / w * 100)}%`, tr(String(s))); textAt(w > max ? '' : s, x, y, 16); if (w > max && CFG.lang === 'en' && CJK.test(tr(String(s)))) note('沒有翻譯', tr(String(s))); };
function shot(lang) {
  if (CFG.lang !== lang) { CFG.lang = lang; trCache.clear(); }
  shots++; wins = []; texts = [];
  if (mode === 'battle') drawBattle(shots / 9, .05); else if (mode === 'world') { drawWorld(shots / 9); drawHud(); }
  for (const w of [...UI]) w.draw(shots / 9, 9);
  drawToasts(.05);
}
const turn = () => new Promise(r => setImmediate(r)), pick = a => a[Math.floor(Math.random() * a.length)];
// 隨機按鍵直到流程結束；超過次數就一直按取消離開
async function monkey(name, lang, go, n = 250) {
  where = name; let done = false, err; go().then(() => { done = true; }, e => { done = true; err = e; });
  for (let i = 0; !done; i++) {
    await turn(); await turn(); if (done) break;
    shot(lang); if (keyCatcher) { keyCatcher('KeyK'); continue; }
    const w = topWidget(); if (w) w.key(i > n ? (i % 11 === 0 ? 'down' /* 停在不能選的項目時要能離開 */ : i % 400 < 200 === i % 7 > 0 ? 'no' : 'ok') : pick(['ok', 'ok', 'ok', 'down', 'down', 'up', 'left', 'right', 'no']));
    if (i > n + 4000) throw Error(`${name} 沒有辦法離開`);
  }
  if (err) { err.message = `${name}（${lang}）：${err.message}`; throw err; }
}
function rich() { // 後期、東西齊全的狀態
  newGame(CFG.lang === 'zh' ? '測試員六個字' : 'Alexandria'); mode = 'world'; busy = false; placePlayer('lobby', 12, 12, 'up');
  for (const id of ['qa', 'ops', 'senior']) joinParty(id, 15);
  gainExp(G.party[0], 6000); G.sp = 9; G.money = 9999; G.day = 61; G.ch = 7; G.end = 'A'; G.title = 'hero';
  for (const id in ITEMS) addItem(id, ITEMS[id].type === 'use' ? 9 : 1);
  for (const q in QUESTS) G.quests[q] = pick([0, 1, 1, 9]);
  const on = (o, v = 1) => Object.fromEntries(Object.keys(o).map(k => [k, v]));
  G.ach = on(ACHIEVEMENTS, { ch: 3, date: '2026/9/7' }); for (const k in MAPS) { placePlayer(k, ...MAPS[k].spawn, 'down'); reveal(); } placePlayer('lobby', 12, 12, 'up'); for (const k in MONSTERS) G.dex[k] = { kills: 3 }; G.scan = on(MONSTERS); G.talk = on(NPCS); G.flags = Object.fromEntries(SECRETS.map(s => [s[1], 1]).filter(s => typeof s[0] === 'string')); healAll();
}
return async function (lang, rounds = 3) {
  {
    CFG.lang = lang; trCache.clear();
    for (let r = 0; r < rounds; r++) {
      for (const [m, go] of Object.entries({ statusMenu, partyMenu, itemMenu, skillMenu, specMenu, equipMenu, questMenu, mapMenu, peopleMenu, dexMenu, honorMenu, recapMenu, saveMenu, loadMenu, settingsMenu, helpScreen, resumeScreen })) { rich(); await monkey(m, lang, go); UI.length = 0; }
      for (const s in SHOPS) { rich(); await monkey('商店 ' + s, lang, () => openShop(s)); UI.length = 0; }
      for (const p in PUZZLES) { rich(); await monkey('謎題 ' + p, lang, () => playPuzzle(p), 80); UI.length = 0; }
      for (const id in MONSTERS) { rich(); await monkey('戰鬥 ' + id, lang, () => battle(MONSTERS[id].boss ? [id] : [id, 'bug']), 400); UI.length = 0; }
    }
    // 每個任務的日誌、每張地圖的 HUD、所有對話選項
    for (const id in MAPS) { rich(); const [x, y] = MAPS[id].spawn; placePlayer(id, x, y, 'down'); where = 'HUD ' + id; shot(lang); }
    for (const id in ACHIEVEMENTS) { const a = ACHIEVEMENTS[id]; rich(); where = '通知 ' + id; toasts.length = 0; toasts.push({ t: 1, head: '恭喜！獲得新成就！', name: a.name, desc: a.desc, rew: rewardText(a.reward), cat: a.cat }); shot(lang); toasts.length = 0; }
    // 隊友閒聊：走真正的計時流程再畫出來
    for (let i = 0; i < 80; i++) { rich(); where = '隊友閒聊'; banter = null; banterT = 0; P.t = .5; banterTick(.01); if (!banter) throw Error('隊友閒聊沒有出現'); const t = banter.t; shot(lang); banterTick(1); if (banter.t !== t) throw Error('閒聊台詞被改掉'); banterTick(9); if (banter) throw Error('閒聊沒有消失'); }
    // 購買畫面的視窗不可以互相遮住；開著選單時通知要等一下
    for (const s in SHOPS) {
      rich(); where = '購買 ' + s; let end = false; buyMenu(s).then(() => { end = true; }); toasts.length = 0; toast('已自動存檔');
      for (let i = 0; i < SHOPS[s].stock.length; i++) {
        await turn(); shot(lang);
        wins.forEach((a, j) => wins.slice(j + 1).forEach(b => { if (a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]) note('視窗互相遮住', `${a}／${b}`); }));
        topWidget().key('down');
      }
      if (toasts[0].t) note('通知擋住選單', s);
      topWidget().key('no'); await turn(); await turn(); if (!end) throw Error('購買畫面沒有關閉'); UI.length = 0; shot(lang);
      if (!toasts[0].t) note('通知沒有補顯示', s); toasts.length = 0;
    }
    const opts = b => b.flatMap(s => (s.opts || []).flatMap(o => [o.t, ...opts(o.body)]));
    for (const id in SCRIPT) for (const o of opts(SCRIPT[id].body)) { where = id; if (textW(fillName(tr(o))) * .65 > 400) note('選項太長', tr(o)); }
  }
  UI.length = 0; if (await Promise.race([list({ x: 0, y: 0, w: 100, items: [] }), turn()]) !== -1 || UI.length) throw Error('空的清單要直接返回');
  if (seen.size) { console.error([...seen].map(([k, v]) => `${k}　（${v}）`).join('\n')); throw Error(`排版檢查 ${seen.size} 個問題`); }
  console.log(`排版檢查通過（${lang}）：${shots} 個畫面`);
};
})();
