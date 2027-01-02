// node test/run.js [check|unit|screen|play] [-v]　不開瀏覽器，用真正的遊戲程式檢查資料、系統，並從報到玩到結局
const fs = require('fs'), path = require('path'), boot = require('./boot.js');
const { fork } = require('child_process'), PARTS = 5;
const root = path.join(__dirname, '..'), only = process.argv[2] && process.argv[2][0] !== '-' ? process.argv[2] : '', verbose = process.argv.includes('-v');
const src = ['js', 'script', 'data'].flatMap(d => fs.readdirSync(path.join(root, d)).map(f => fs.readFileSync(path.join(root, d, f), 'utf8'))).join('\n');
process.on('unhandledRejection', e => { console.error('沒有處理的 Promise rejection：', e); process.exit(1); });
(async () => {
  if (!only || only === 'check') {
    const run = boot('test/check.js');
    run('checkAll()'); run('flagCheck')(src);
    const bad = run('bad'); if (bad.length) { console.error(bad.join('\n')); throw Error(`靜態檢查 ${bad.length} 個問題`); }
    const have = new Set(run('FONT').flatMap(f => [...f[1]])), lost = require('../tools/font.js')().filter(c => !have.has(c));
    if (lost.length) throw Error('字型沒有收錄這些字，請重跑 tools/font.js：' + lost.join(' '));
    const clips = src.match(/for \(const id of \[([^\]]+)\]\) \{ const a = CLIPS/)[1].match(/\w+/g).filter(id => !fs.existsSync(path.join(root, 'audio', id + '.mp3')));
    if (clips.length) throw Error('缺少音檔：' + clips.join(' '));
    console.log('靜態檢查通過：' + run('`${Object.keys(SCRIPT).length} 段對話、${Object.keys(QUESTS).length} 個任務、${Object.keys(MAPS).length} 張地圖`'));
  }
  if (!only || only === 'unit') { await boot('test/bot.js', 'test/unit.js')('units()'); await require('./main.js')(); }
  if (only === 'screenpart') return boot('test/screen.js')(`screens('${process.argv[3]}', ${+process.env.N || 3})`);
  if (!only || only === 'screen') await Promise.all(['zh', 'en'].map(l => new Promise((ok, no) => fork(__filename, ['screenpart', l]).on('exit', c => c ? no(Error('排版檢查失敗')) : ok()))));
  if (only === 'part') { const miss = await boot('test/bot.js')(`playAll(${verbose}, ${+process.argv[3]}, ${PARTS})`); process.send([...miss]); return; }
  if (!only || only === 'play') { // 各種玩法分給幾個程序同時跑
    const miss = await Promise.all(Array.from({ length: PARTS }, (_, i) => new Promise((ok, no) => { let m; fork(__filename, ['part', i]).on('message', x => { m = x; }).on('exit', c => c ? no(Error('試玩失敗')) : ok(m)); })));
    const never = miss[0].filter(t => miss.every(m => m.includes(t)));
    console.log(`沒選過的選項 ${never.length} 個` + (verbose ? '\n' + never.join('\n') : ''));
  }
  console.log('OK');
})().catch(e => { console.error(e); process.exit(1); });
