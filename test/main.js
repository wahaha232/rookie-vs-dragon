// 啟動、主迴圈與沒人處理的錯誤：載入真正的 index.html（BOOT）與 js/main.js，只把瀏覽器功能換成假的
const fs = require('fs'), path = require('path'), assert = require('assert'), boot = require('./boot.js');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const turn = async (n = 20) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };

// before：在 main.js 執行前先跑的程式
async function start(before = '') {
  const run = boot();
  run(`
    var el = { textContent: '', shown: true, style: {}, querySelector: () => ({ style: {} }), remove() { this.shown = false; } };
    document.getElementById = id => id === 'load' ? el : { append(x) { x.shown = true; } };
    var on = {}, frames = [], timers = [], logs = [], said = [];
    var addEventListener = (k, f) => { (on[k] ||= []).push(f); }, requestAnimationFrame = f => { frames.push(f); };
    var fire = (k, e) => { let stopped = false; e.preventDefault = () => { stopped = true; }; for (const f of on[k] || []) f(e); return stopped; };
    console = { log() {}, error: e => { logs.push(String(e && e.message || e)); } };
  `);
  run(read('index.html').match(/const BOOT = [\s\S]*?(?=const FILES)/)[0]);
  run(`
    initGfx = initInput = applyScale = pollPad = audioTick = sfx = () => {}; monster = () => ({}); fade = async () => {};
    say = async (n, t) => { said.push(t); return 0; }; list = () => new Promise(() => {});
    uctx = wctx = scr = { canvas: {}, clearRect() {}, fillRect() {}, drawImage() {} }; drawToasts = drawWorld = drawHud = () => {};
    ${before}
  `);
  run(read('js/main.js')); run('drawTitle = () => {};');
  for (let i = 0; i < 400 && run('BOOT.state') === 'loading'; i++) await new Promise(r => setTimeout(r, 2));
  await turn();
  return run;
}
// 跑一格畫面；每次只會排下一格，改用計時器時由 timers 收著
const tick = (run, n = 1) => run(`for (let i = 0; i < ${n}; i++) { const f = frames.shift(); if (!f) break; f(i * 16); }`);

const T = {
  async 正常啟動() {
    const run = await start(); assert.equal(run('BOOT.state'), 'ready'); assert.equal(run('mode'), 'title'); assert.equal(run('el.shown'), false); tick(run, 5); assert.equal(run('frames.length'), 1); assert.equal(run('logs.length'), 0);
  },
  async 啟動途中出錯會顯示說明() {
    const run = await start(`initGfx = () => { throw Error('沒有畫布'); };`);
    assert.equal(run('BOOT.state'), 'failed'); assert(run('el.shown') && run('el.textContent').includes('遊戲無法啟動') && run('el.textContent').includes('沒有畫布')); assert.equal(run('frames.length'), 0);
  },
  async 檔案載入失敗時不會繼續開始() {
    const run = await start(`fire('error', { target: { src: 'js/x.js' } });`); await new Promise(r => setTimeout(r, 300));
    assert.equal(run('BOOT.state'), 'failed'); assert(run('el.shown') && run('el.textContent').includes('js/x.js')); assert.equal(run('frames.length'), 0);
  },
  async 載入時的rejection也會顯示() {
    const run = await start(`fire('unhandledrejection', { reason: Error('載入中斷') });`); assert.equal(run('BOOT.state'), 'failed'); assert(run('el.textContent').includes('載入中斷'));
  },
  async 標題出錯會說明並回到標題() {
    const run = await start(`var n = 0; list = () => n++ < 2 ? Promise.reject(Error('標題壞了')) : new Promise(() => {});`);
    assert.equal(run('BOOT.state'), 'ready'); assert.equal(run('n'), 3, '兩次失敗後第三次正常'); assert.equal(run('said.length'), 2); assert(run('said[0]').includes('標題壞了')); assert.equal(run('mode'), 'title'); assert.equal(run('busy'), true);
  },
  async 舊存檔會補發獎章一次() {
    const run = await start(); run(`newGame('測試員'); G.quests.ch4_3 = 1; G.ch = 7; var s = JSON.stringify(G); enterGame(fixSave(JSON.parse(s)));`); await turn(); assert.equal(run('G.items.medal'), 1); assert.equal(run('G.cnt.col'), 1); assert.equal(run('toasts.length'), 1);
    run('enterGame(fixSave(JSON.parse(JSON.stringify(G))))'); await turn(); assert.equal(run('G.items.medal'), 1); run(`newGame('新人'); enterGame(G)`); await turn(); assert.equal(run('G.items.medal'), undefined);
  },
  async 標題大字只在主選單顯示() {
    const run = await start(`var seen = [], step1 = 0; settingsMenu = async () => { seen.push('設定' + logo); }; list = o => { seen.push((o.items.at(-1).t === '操作說明' ? '主選單' : '其他') + logo); step1++; return step1 === 1 ? Promise.resolve(o.items.findIndex(x => x.t === '設定')) : step1 === 2 ? Promise.resolve(0) : step1 === 3 ? Promise.resolve(-1) : new Promise(() => {}); };`);
    assert.equal(run('seen.join()'), '主選單true,設定false,主選單true,其他false,主選單true');
  },
  async 選單出錯不會卡住() {
    const run = await start(); run(`mode = 'world'; busy = false; newGame('測試員'); UI.length = 0; list = async () => { throw Error('選單壞了'); }; onKey('no');`); await turn();
    assert.equal(run('busy'), false); assert.equal(run('UI.length'), 0); assert(run('said.at(-1)').includes('選單壞了'));
  },
  async 主迴圈同一個錯誤只記錄一次並能恢復() {
    const run = await start(); run(`setTimeout = (f, ms) => { timers.push([f, ms]); }; var bad = true; drawTitle = () => { if (bad) { const e = Error('畫面壞了'); e.stack = 'same'; throw e; } };`);
    tick(run, 59); assert.equal(run('logs.join()'), '畫面壞了'); assert.equal(run('el.shown'), false, '偶爾出錯不跳提示'); assert.equal(run('frames.length'), 1);
    tick(run, 2); assert(run('el.shown') && run('el.textContent').includes('正在嘗試恢復')); assert.equal(run('BOOT.state'), 'ready');
    assert.equal(run('frames.length'), 0); assert.equal(run('timers.length'), 1); assert.equal(run('timers[0][1]'), 1000, '改成每秒一次');
    for (let i = 0; i < 5; i++) { run('timers.shift()[0]()'); tick(run); } assert.equal(run('logs.length'), 1); assert.equal(run('timers.length + frames.length'), 1, '不能越排越多');
    run('bad = false; timers.shift()[0]()'); tick(run); assert.equal(run('el.shown'), false, '恢復後收起提示'); run('timers.length && timers.shift()[0]()'); tick(run, 3); assert.equal(run('frames.length'), 1); assert.equal(run('timers.length'), 0);
  },
  async 戰鬥畫面一直出錯會回到地圖() {
    const run = await start(); run(`UI.length = 0; newGame('測試員'); mode = 'world'; busy = false; placePlayer('lobby', 12, 12, 'up'); updateWorld = () => {}; bmsg = async () => {}; bark = async () => {}; drawBattle = () => { throw Error('戰鬥畫面壞了'); }; frames.length = 1; fails = 0;`);
    run(`STORY.t = () => battle(['bug'], { flee: false }); run('t'); 0`); await turn(); assert.equal(run('mode'), 'battle');
    tick(run, 60); await turn(); assert.equal(run('mode'), 'world'); assert.equal(run('B'), null); assert.equal(run('busy'), false); assert(run('said.at(-1)').includes('戰鬥畫面壞了')); assert.equal(run('el.shown'), false); tick(run, 3); assert.equal(run('fails'), 0); assert.equal(run('frames.length'), 1);
  },
  async 中止的戰鬥不會再往下跑() {
    const ready = `UI.length = 0; newGame('測試員'); mode = 'world'; busy = false; placePlayer('lobby', 12, 12, 'up'); bmsg = bark = async () => {}; substitute = async () => {}; chooseCommands = async () => []; STORY.t = () => battle(['bug'], { flee: false });`, later = () => new Promise(r => setTimeout(r, 150));
    // 「全隊累倒」的過場到一半時中止：不能再播戰敗對話、也不能把玩家傳回檢查點
    let run = await start(); run(`${ready} var talked = []; talk = async id => { talked.push(id); }; playRound = async () => 'lose'; card = () => wait(60); run('t'); 0`); await turn(); assert.equal(run('mode'), 'battle');
    run(`abortBattle(Error('中止')); 0`); await turn(); assert.equal(run('busy'), false); await later(); assert.equal(run('talked.join()'), ''); assert.equal(run('[G.x, G.y].join()'), '12,12');
    // 結束的淡出到一半時中止，馬上又開始另一場：舊的那場不能把新的關掉
    run = await start(); run(`${ready} var n = 0; victory = async () => { fade = () => wait(60); }; playRound = () => n++ ? new Promise(() => {}) : Promise.resolve('win'); run('t'); 0`); await turn();
    run(`abortBattle(Error('中止')); 0`); await turn(); run(`fade = async () => {}; run('t'); 0`); await turn(); assert.equal(run('mode'), 'battle'); await later(); assert.equal(run('mode'), 'battle'); assert(run('!!B && busy'));
  },
  async 連錯誤提示都失敗也能繼續操作() {
    const run = await start(); run(`UI.length = 0; newGame('測試員'); mode = 'world'; busy = false; tell = async () => { throw Error('提示壞了'); }; STORY.t = async () => { throw Error('劇情壞了'); }; run('t').catch(() => {}); 0`.replace('tell = ', 'say = ')); await turn(); assert.equal(run('busy'), false);
    run(`busy = true; recover(Error('選單壞了')).catch(() => {}); 0`); await turn(); assert.equal(run('busy'), false);
  },
  async 一格出錯下一格照常() {
    const run = await start(); run(`var c = 0; drawTitle = () => { if (c++ === 0) throw Error('一次'); };`); tick(run, 3); assert.equal(run('c'), 3); assert.equal(run('fails'), 0);
  },
  async 沒人處理的錯誤只提醒一次() {
    const run = await start(); run(`var e1 = Error('漏接'), e2 = Error('按鍵');`);
    assert.equal(run(`fire('unhandledrejection', { reason: e1 })`), true); run(`fire('unhandledrejection', { reason: e1 })`); assert.equal(run('logs.join()'), '漏接'); assert.equal(run('toasts.length'), 1);
    run(`fire('error', { error: e2, message: 'x', target: {} })`); assert.equal(run('logs.length'), 2); run(`fire('unhandledrejection', { reason: undefined })`); assert.equal(run('BOOT.state'), 'ready');
  },
};
module.exports = async () => { for (const k in T) { try { await T[k](); console.log('　✓ ' + k); } catch (e) { e.message = k + '：' + e.message; throw e; } } };
