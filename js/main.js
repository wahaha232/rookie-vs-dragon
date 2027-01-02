// 進入點：標題畫面與主迴圈
async function title() {
  for (;;) { try { return await titleMenu(); } catch (e) { await recover(e); } } // 出錯就說明原因，再回到標題
}
let logo = true; // 標題大字只在主選單顯示，開子選單時收起來，不會被視窗壓到
async function titleMenu() {
  mode = 'title'; FX.pic = null; busy = true; FX.fade = FX.target = 0;
  if (!storageOk()) await tell('注意：這個瀏覽器目前不允許儲存資料（可能是無痕模式或網站設定）。\n可以照常遊玩，但離開前請到「存檔」匯出備份。');
  for (let i = [...slots(), AUTO].some(readSave) ? 1 : 0; ;) {
    const has = [...slots(), AUTO].some(readSave), cl = clears();
    const acts = [['新遊戲', 1], ['繼續遊戲', has], ['二周目', cl.n > 0], ['匯入存檔', 1], ['設定', 1], ['操作說明', 1]].filter(a => a[0] !== '二周目' || a[1]);
    logo = true;
    i = await list({ x: 170, y: 352 - acts.length * 22 - 20, w: 140, cancel: false, idx: i, items: acts.map(([t, on]) => ({ t, off: !on })) });
    const a = acts[i][0]; logo = false;
    if (a === '設定') { await settingsMenu(); continue; }
    if (a === '操作說明') { await helpScreen(); continue; }
    if (a === '匯入存檔') { await importSave(); continue; }
    if (a === '繼續遊戲') { const g = await loadMenu(); if (!g) continue; return enterGame(g); }
    const d = await list({ x: 120, y: 120, w: 240, idx: 1, title: '選擇難度（之後可以在設定更改）', items: DIFF.map(x => x[0]) });
    if (d < 0) continue;
    const name = await askName();
    if (a === '二周目') await newGamePlus(name, d); else newGame(name, d);
    await enterGame(G); visitFloor();
    return run('opening');
  }
}
async function enterGame(g) {
  await fade(1); G = g; FX.song = FX.pic = ''; backlog.length = 0;
  if (questDone('ch4_3') && !G.got.medal) { addItem('medal'); toast('獲得了「金牌員工獎章」！'); } // 舊存檔補發
  placePlayer(G.map, G.x, G.y, G.dir); mode = 'world'; await fade(0); busy = false;
}

const stars = Array.from({ length: 50 }, (_, i) => [(i * 73) % W, (i * 41) % 110, i % 3]);
function drawTitle(time) {
  const c = wctx;
  for (let y = 0; y < H; y += 4) r(c, `rgb(${10 + y / 6 | 0},${8 + y / 14 | 0},${40 + y / 5 | 0})`, 0, y, W, 4);
  for (const [x, y, k] of stars) if (Math.sin(time * 2 + x) > -.5) r(c, ['#fff', '#a0a0e0', '#f8e8a0'][k], x, y, 1, 1);
  const d = monster('dragon');
  c.globalAlpha = .85; c.drawImage(d, W / 2 - 80 | 0, 50 + Math.round(Math.sin(time) * 2)); c.globalAlpha = 1;
  for (let i = 0; i < 18; i++) { // 城市天際線
    const bw = 18 + (i * 7) % 14, x = i * 26 - 6, h = 30 + (i * 29) % 46; r(c, '#0c0c20', x, H - h - 30, bw, h + 30);
    for (let j = 0; j < h / 7; j++) for (let k = 0; k < bw / 6 - 1; k++) if ((i * 5 + j * 3 + k * 7) % 4 === 0) r(c, '#f8d870', x + 3 + k * 6, H - h - 25 + j * 8, 2, 3);
  }
  r(c, '#181830', 0, H - 22, W, 22); r(c, '#303058', 0, H - 22, W, 2);
  c.drawImage(person('hero', 'up'), (W / 2 | 0) - 84, H - 64, 32, 48); c.drawImage(person('qa', 'up'), (W / 2 | 0) + 52, H - 64, 32, 48);
  if (!logo) return;
  const s = CFG.lang === 'zh' ? '職場勇者傳' : 'Office Hero Saga', z = 48, x = 240 - textW(s, z) / 2;
  for (const [dx, dy, col] of [[-2, 0, '#400818'], [2, 0, '#400818'], [0, -2, '#400818'], [0, 4, '#400818'], [0, 2, '#b83018'], [0, 0, '#f8d848']]) text(s, x + dx, 22 + dy, col, z, null);
  textC(CFG.lang === 'zh' ? 'Office Hero Saga' : 'A 16-Bit Office RPG', 240, 78, '#f8f8f8');
}

// ── 執行期錯誤。啟動時的錯誤由 index.html 的 BOOT.fail 顯示
const errSeen = new Set();
function logError(e) { // 同一個錯誤只記錄一次；第一次出現回傳 true
  const k = String(e && e.stack || e);
  if (errSeen.has(k)) return false;
  errSeen.add(k); console.error(e); return true;
}
async function recover(e) { // 標題或選單出錯：說明原因後讓玩家繼續
  logError(e); cleanUp();
  try { await tell('（程式發生例外：' + (e && e.message || e) + '）'); } finally { busy = false; }
}
function onStray(ev) { // 沒有人處理的錯誤與 Promise rejection
  ev.preventDefault();
  if (logError(ev.error || ev.reason || ev.message)) toast('程式發生例外，建議先存檔');
}

const MAX_FAILS = 60; // 連續這麼多格出錯（約一秒），就顯示提示並改成每秒只試一次
let lastT = 0, fails = 0;
function frame(ms) {
  // 先排下一格：就算這一格出錯，遊戲也不會整個停住
  if (fails < MAX_FAILS) requestAnimationFrame(frame); else setTimeout(() => requestAnimationFrame(frame), 1000);
  try {
    step(ms);
    if (fails >= MAX_FAILS) BOOT.stuck(false);
    fails = 0;
  } catch (e) {
    logError(e);
    if (++fails !== MAX_FAILS) return;
    if (mode === 'battle') { fails = 0; abortBattle(e); } else BOOT.stuck(true); // 戰鬥畫不出來就回地圖
  }
}
function step(ms) {
  const time = ms / 1000, dt = Math.min(.05, time - lastT);
  lastT = time;
  pollPad(); audioTick(); held.ff = (held.ff || 0) + dt;
  if (mode === 'world' && !paused) updateWorld(dt);
  uctx.clearRect(-UX, 0, UW, UH);
  if (mode === 'title') drawTitle(time);
  else if (mode === 'battle') drawBattle(time, dt);
  else { drawWorld(time); drawHud(); }
  if (FX.pic) {
    r(wctx, '#000000c0', 0, 0, W, H);
    const s = monster(FX.pic); wctx.drawImage(s, Math.round((W - s.width) / 2), 8 + Math.round(Math.sin(time * 1.5) * 2));
  }
  for (const w of [...UI]) w.draw(time, dt);
  drawToasts(dt);

  FX.fade += Math.sign(FX.target - FX.fade) * Math.min(Math.abs(FX.target - FX.fade), dt * 4);
  FX.shake = Math.max(0, FX.shake - dt);
  const sh = FX.shake > 0 ? Math.round(Math.sin(time * 70) * 9) : 0;
  scr.fillStyle = '#000'; scr.fillRect(0, 0, 1280, 720);
  scr.drawImage(wctx.canvas, sh, 0, W * 3, 720);
  scr.drawImage(uctx.canvas, 0, 0, 1280, 720);
  FX.flash = Math.max(0, (FX.flash || 0) - dt * 3);
  if (FX.flash > 0) { scr.fillStyle = `rgba(255,255,255,${FX.flash * .8})`; scr.fillRect(0, 0, 1280, 720); }
  if (FX.fade > 0) { scr.fillStyle = `rgba(0,0,0,${FX.fade})`; scr.fillRect(0, 0, 1280, 720); }
}

function onKey(k) {
  const w = topWidget();
  if (w) return w.key(k);
  if (mode !== 'world' || busy || P.t < 1) return;
  if (k === 'ok') interact();
  if (k === 'no') mainMenu().catch(recover);
}

// 離開或重新整理：能存就存，正在對話或戰鬥時請瀏覽器先詢問
addEventListener('pagehide', () => { if (mode === 'world' && !busy && !topWidget()) saveGame(AUTO); });
addEventListener('beforeunload', e => { if (mode !== 'title' && (busy || topWidget())) e.preventDefault(); });

// 先把怪物圖畫好再開始，之後遊玩不會停頓；進度顯示在 index.html 的載入畫面
(async () => {
  initGfx();
  const ids = Object.keys(MONSTERS);
  for (const [i, id] of ids.entries()) { monster(id); BOOT.progress(.6 + .4 * (i + 1) / ids.length); await new Promise(r => setTimeout(r)); }
  initInput(); applyScale(); document.title = tr('職場勇者傳');
  if (!BOOT.done()) return; // 有檔案載入失敗：停在錯誤說明，不開始遊戲
  addEventListener('error', onStray); addEventListener('unhandledrejection', onStray);
  requestAnimationFrame(frame);
  title().catch(logError); // 不等它結束：標題會一直開到玩家開始遊戲
})().catch(e => BOOT.fail(e));
