// 音樂與音效：audio/ 有音檔就播音檔，其餘（和載入失敗時）用 WebAudio 即時合成。合成的旋律為原創
const SND = { ac: null, song: '', i: 0, next: 0, g: {} };
// [每拍秒數, 主旋律, 低音]；音名＋八度，- 延長、. 休止
const SONGS = {
  title: [.2, 'E4 - G4 - B4 - A4 G4 E4 - - - D4 - E4 - G4 - B4 - D5 - B4 A4 G4 - - - . . . . C5 - B4 - A4 - G4 - E4 - G4 - A4 - - - B4 - A4 G4 E4 - D4 - E4 - - - . . . .', 'E2 . E3 . E2 . E3 . C2 . C3 . C2 . C3 . G2 . G3 . G2 . G3 . D2 . D3 . D2 . D3 .'],
  office: [.19, 'C4 . E4 . G4 . E4 . A4 - G4 . E4 . . . D4 . F4 . A4 . F4 . G4 - E4 . C4 . . . E4 . G4 . C5 . G4 . A4 - B4 . C5 . . . B4 . A4 . G4 . F4 . E4 - D4 . C4 . . .', 'C3 . G3 . C3 . G3 . F2 . C3 . F2 . C3 . D3 . A3 . G2 . D3 . C3 . G3 . C3 . G2 .'],
  server: [.24, 'A3 - - . C4 - . . B3 - - . E3 - . . A3 - - . D4 - . . C4 - B3 . A3 - . . F4 - - . E4 - . . D4 - C4 . B3 - . . A3 - C4 . B3 - G#3 . A3 - - - . . . .', 'A1 . . A2 . . A1 . F1 . . F2 . . F1 . D2 . . D3 . . D2 . E1 . . E2 . . E1 .'],
  battle: [.125, 'A4 . A4 C5 . A4 G4 . A4 . E4 . G4 A4 . . D5 . D5 F5 . D5 C5 . D5 . A4 . C5 D5 . . E5 . D5 . C5 . B4 . C5 . B4 . A4 . G4 . F4 . A4 . C5 . F5 . E5 - D5 . B4 - G#4 .', 'A2 A2 A3 A2 A2 A2 A3 A2 D2 D2 D3 D2 D2 D2 D3 D2 C2 C2 C3 C2 G2 G2 G3 G2 F2 F2 F3 F2 E2 E2 E3 E2'],
  boss: [.115, 'E4 . E4 F4 E4 . D#4 . E4 . G4 . A#4 . A4 . E4 . E4 F4 E4 . B4 . A#4 - A4 - G4 - F4 - E5 . D5 . C5 . B4 . C5 . B4 . A4 . G#4 . A4 . C5 . E5 . G5 . F#5 - D#5 - B4 - - -', 'E2 E2 E3 E2 F2 E2 E3 D#2 E2 E2 E3 E2 A#2 A2 G2 F2 A2 A2 A3 A2 F2 F2 F3 F2 C2 C2 C3 C2 B1 B1 B2 B1'],
  end: [.26, 'G4 - E4 - C4 - D4 E4 G4 - - - A4 - G4 - E4 - C4 - D4 - E4 - D4 - - - . . . . G4 - C5 - B4 - A4 G4 E4 - - - F4 - E4 - D4 - B3 - C4 - - - . . . .', 'C2 G2 E3 G2 A1 E2 C3 E2 F2 C3 A2 C3 G1 D2 B2 D2'],
};
const SFX = { move: [[880, .03]], ok: [[660, .04], [990, .05]], no: [[440, .05], [330, .06]], hit: [[180, .05, 'sawtooth'], [90, .09, 'sawtooth']], magic: [[520, .05], [780, .05], [1170, .09]], heal: [[523, .07], [659, .07], [784, .12]], chest: [[523, .07], [659, .07], [784, .07], [1047, .16]],
  level: [[523, .09], [523, .09], [523, .09], [698, .2], [880, .28]], win: [[587, .1], [587, .1], [587, .1], [784, .3], [740, .1], [784, .32]], lose: [[392, .2], [349, .2], [311, .2], [262, .45]], alert: [[1200, .05], [900, .08]], toast: [[784, .08], [988, .08], [1319, .18]], fail: [[200, .12, 'sawtooth'], [150, .2, 'sawtooth']] };
// 音檔用 <audio> 播放：直接雙擊 index.html 時，瀏覽器不准 fetch。floor 是辦公室環境音
const CLIPS = {};
function clipLoad() {
  if (typeof Audio === 'undefined') return;
  for (const id of ['office', 'boss', 'floor', 'magic', 'chest']) { const a = CLIPS[id] = new Audio(`audio/${id}.mp3`); a.preload = 'auto'; a.loop = !(id in SFX); a.onerror = () => { delete CLIPS[id]; }; }
}
const clipVol = k => (CFG[k] / 10) ** 1.5;
function clipTick(s) { // 只讓現在該響的循環音檔響；探索曲會接著上次的位置播
  const on = document.hidden || paused ? [] : [s, mode === 'world' && s === 'office' ? 'floor' : ''];
  for (const id of ['office', 'boss', 'floor']) {
    const a = CLIPS[id]; if (!a) continue;
    a.volume = clipVol(id === 'floor' ? 'sfx' : 'bgm') * (id === 'floor' ? 1 : .7);
    if (on.includes(id)) { if (a.paused) a.play().catch(() => {}); } else if (!a.paused) { a.pause(); if (id === 'boss' && s !== 'boss') a.currentTime = 0; }
  }
}
const freq = n => { const m = n.match(/^([A-G]#?)(\d)$/); return 440 * 2 ** ((['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].indexOf(m[1]) + 12 * (+m[2] + 1) - 69) / 12); };

function audioStart() { // 瀏覽器規定要有按鍵之後才能發聲
  if (SND.ac || typeof AudioContext === 'undefined') return;
  SND.ac = new AudioContext();
  for (const k of ['bgm', 'sfx']) { SND.g[k] = SND.ac.createGain(); SND.g[k].connect(SND.ac.destination); }
  applyVolume(); clipLoad();
  document.addEventListener('visibilitychange', () => clipTick(songNow())); // 切到別的分頁時主迴圈會停，音檔要自己停
}
function applyVolume() { if (SND.ac) for (const k of ['bgm', 'sfx']) SND.g[k].gain.value = (CFG[k] / 10) ** 1.5 * (k === 'bgm' ? .5 : .8); }
function tone(f, at, len, type, out, vol) {
  const o = SND.ac.createOscillator(), g = SND.ac.createGain();
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, at); g.gain.linearRampToValueAtTime(0.0001, at + len);
  o.connect(g); g.connect(out); o.start(at); o.stop(at + len);
}
function sfx(id) {
  if (!SND.ac || !CFG.sfx) return;
  if (CLIPS[id]) { const a = CLIPS[id].cloneNode(); a.volume = clipVol('sfx'); a.play().catch(() => {}); return; }
  let t = SND.ac.currentTime;
  for (const [f, len, type] of SFX[id]) { tone(f, t, len * 1.3, type || 'square', SND.g.sfx, .22); t += len; }
}
function songNow() {
  if (mode === 'title') return 'title';
  if (mode === 'battle' && B) return B.won ? '' : B.foes[0].boss ? 'boss' : 'battle';
  if (FX.song) return FX.song;
  return G && G.map === 'server' ? 'server' : 'office';
}
function audioTick() { // 每個畫面排入接下來 0.2 秒的音符
  const ac = SND.ac;
  if (!ac || ac.state !== 'running') return;
  const s = songNow();
  if (s !== SND.song) { SND.song = s; SND.i = 0; SND.next = ac.currentTime + .05; }
  clipTick(s);
  if (!s || CLIPS[s]) return;
  if (SND.next < ac.currentTime) SND.next = ac.currentTime + .02;
  const [beat, lead, bass] = SONGS[s], A = lead.split(' '), Bs = bass.split(' ');
  while (SND.next < ac.currentTime + .2) {
    const a = A[SND.i % A.length], b = Bs[SND.i % Bs.length];
    if (/[A-G]/.test(a)) { let n = 1; while (A[(SND.i + n) % A.length] === '-' && n < 8) n++; tone(freq(a), SND.next, beat * n * .95, 'square', SND.g.bgm, .16); }
    if (/[A-G]/.test(b)) tone(freq(b), SND.next, beat * .9, 'triangle', SND.g.bgm, .34);
    SND.i++; SND.next += beat;
  }
}
