// 人物（16x24 樣板＋配色）與怪物（程式繪製）。全部原創，沒有外部圖檔。
const BODY_DOWN = [
'................',
'.....oooooo.....',
'...oohhhhhhoo...',
'..ohhhHHHhhhho..',
'..ohhHHhhhhhho..',
'..ohhhhhhhhhho..',
'..ohhshhsshhho..',
'..ohsssssssSho..',
'..ossesssseSso..',
'..ossesssseSso..',
'...osssssssSo...',
'....ossssSSo....',
'...occwttwcCo...',
'..occcwttwccCo..',
'..occccttcccCo..',
'..oCcclccccCCo..',
'..osCcwLccccso..',
'..ossCccccCsso..',
'...oppppppppo...',
'...opppoopppo...',
'...oppPooppPo...',
'...oppo..oppo...',
'...obbo..obbo...',
'...oooo..oooo...'];
const BODY_SIDE = [
'................',
'.....oooooo.....',
'...oohhhhhhoo...',
'..ohhHHHhhhhho..',
'..ohHHhhhhhhho..',
'..ohhhhhhhhhho..',
'..oshshhhhhhho..',
'..osssshhhhhho..',
'..osesssshhhho..',
'..osesssSshhho..',
'..osssssSShho...',
'...oosssSoo.....',
'....otccccCo....',
'....otccccCo....',
'....occCccCo....',
'....ocCcccCo....',
'....oLCcccCo....',
'....oossccCo....',
'....opppppPo....',
'....opppppPo....',
'....oppppPPo....',
'.....opppPo.....',
'....obbbbbo.....',
'....ooooooo.....'];
const SIDE_STEP = ['...oppPopPPo....', '..oppo..oPPo....', '.obbo....obbo...', '.oooo....oooo...'];

const SKIN = { s: '#f8c898', S: '#d89868' };
const PEOPLE = {
  hero:   { h: '#5a3820', H: '#98643c', c: '#5898e0', C: '#3868b0', t: '#d83848', p: '#384060', P: '#282c48' },
  hero2:  { h: '#5a3820', H: '#98643c', c: '#383848', C: '#242430', t: '#f8c838', p: '#485878', P: '#303c54' },
  qa:     { h: '#402048', H: '#885098', c: '#48b890', C: '#28806c', t: '#f8f0d8', p: '#4c4c5c', P: '#343444', long: 1, glasses: 1 },
  recep:  { h: '#a85820', H: '#e09048', c: '#e87890', C: '#b84c68', t: '#fff8f0', p: '#584060', P: '#3c2c48', long: 1 },
  hr:     { h: '#202030', H: '#505078', c: '#f0e0b8', C: '#c8ac78', t: '#e88838', p: '#784838', P: '#543028', long: 1 },
  guard:  { h: '#a0a0a8', H: '#d8d8e0', c: '#485878', C: '#303c58', t: '#f8d048', p: '#282c40', P: '#1c1c2c', cap: '#283454' },
  boss:   { h: '#282830', H: '#585868', c: '#484858', C: '#303040', t: '#c83040', p: '#303040', P: '#202028', glasses: 1 },
  senior: { h: '#686058', H: '#a0988c', c: '#587848', C: '#3c5830', t: '#384828', p: '#485878', P: '#303c54', beard: 1 },
  kai:    { h: '#301c18', H: '#704030', c: '#f0a038', C: '#b87020', t: '#fff0c0', p: '#485068', P: '#303448' },
  mimi:   { h: '#c87848', H: '#f0b078', c: '#b890e0', C: '#8860b8', t: '#fff8ff', p: '#587090', P: '#3c4c68', long: 1 },
  clerk:  { h: '#803828', H: '#c06848', c: '#58b058', C: '#388038', t: '#f8f8f8', p: '#485068', P: '#303448', cap: '#388038' },
  gearman:{ h: '#282830', H: '#606070', c: '#6878a8', C: '#485480', t: '#f8d048', p: '#484858', P: '#303040', glasses: 1 },
  recycler:{ h: '#787878', H: '#b0b0b0', c: '#605040', C: '#443828', t: '#a08860', p: '#504838', P: '#383028', beard: 1, cap: '#504838' },
  lead:   { h: '#3c2818', H: '#705038', c: '#d8d8e0', C: '#a0a0b0', t: '#3058a0', p: '#484858', P: '#303040' },
  planlead:{ h: '#181828', H: '#484870', c: '#3878a0', C: '#205878', t: '#f8f0e0', p: '#303848', P: '#202838', long: 1 },
  pd:     { h: '#704018', H: '#b07838', c: '#f07848', C: '#c05028', t: '#f8e8a0', p: '#506080', P: '#384058', glasses: 1 },
  pm:     { h: '#301820', H: '#704050', c: '#e8e8f0', C: '#b0b0c8', t: '#8038a0', p: '#383848', P: '#242430', long: 1 },
  hrlead: { h: '#584040', H: '#988080', c: '#804860', C: '#583040', t: '#f8e0c0', p: '#403040', P: '#2c202c', glasses: 1 },
  admin:  { h: '#887060', H: '#c0a890', c: '#90b048', C: '#688030', t: '#f8f8e0', p: '#584838', P: '#3c3028' },
  fin:    { h: '#202028', H: '#585868', c: '#506878', C: '#384c58', t: '#e0c050', p: '#303840', P: '#20282c', long: 1, glasses: 1 },
  mkt:    { h: '#a03048', H: '#e06878', c: '#f8d058', C: '#c89c30', t: '#f8f8f8', p: '#604878', P: '#443058', long: 1 },
  cs:     { h: '#383028', H: '#786850', c: '#48a0a0', C: '#307070', t: '#f8f8f8', p: '#405060', P: '#2c3844' },
  sales:  { h: '#201810', H: '#685038', c: '#304880', C: '#203058', t: '#e04848', p: '#283050', P: '#1c2238' },
  arch:   { h: '#c8c8d0', H: '#f8f8f8', c: '#685088', C: '#483860', t: '#e8d8a8', p: '#383040', P: '#28202c', glasses: 1 },
  fang:   { h: '#505050', H: '#909090', c: '#406850', C: '#2c4838', t: '#c8b080', p: '#504838', P: '#383028', beard: 1 },
  cto:    { h: '#281830', H: '#685078', c: '#202838', C: '#141a28', t: '#48c0c8', p: '#202430', P: '#141820', long: 1 },
  gm:     { h: '#a8a8a8', H: '#e0e0e0', c: '#484850', C: '#303038', t: '#783040', p: '#383840', P: '#24242c' },
  nurse:  { h: '#684830', H: '#a88058', c: '#f0f8f8', C: '#b8d0d0', t: '#f08080', p: '#f0f0f8', P: '#c0c8d0', long: 1 },
  ops:    { h: '#181820', H: '#404050', c: '#383840', C: '#242428', t: '#48e078', p: '#586048', P: '#3c4430', beard: 1, cap: '#a03028' },
};

const sprCache = {};
// dir: down/up/left/right，frame: 0 站立、1 左腳、2 右腳
function person(id, dir, frame = 0) {
  const key = id + dir + frame;
  if (sprCache[key]) return sprCache[key];
  const p = PEOPLE[id], side = dir === 'left' || dir === 'right';
  let g = (side ? BODY_SIDE : BODY_DOWN).map(r => [...r]);
  const swap = (y0, y1, map) => { for (let y = y0; y <= y1; y++) g[y] = g[y].map(c => map[c] || c); };
  if (dir === 'up') {
    swap(6, 10, { s: 'h', S: 'h', e: 'h' });
    swap(12, 16, { t: 'c', w: 'c', l: 'c', L: 'c' });
  }
  if (p.beard && dir !== 'up') { swap(10, 10, { s: 'h', S: 'h' }); if (!side) g[10][7] = g[10][8] = 'S'; }
  if (p.glasses) {
    if (dir === 'down') { g[8][4] = g[8][6] = g[8][9] = g[8][11] = 'g'; g[7][5] = g[7][10] = g[8][7] = g[8][8] = 'g'; }
    if (side) { g[8][4] = g[7][3] = g[8][5] = g[8][6] = 'g'; }
  }
  if (p.long) {
    if (dir === 'down') for (let y = 9; y <= 14; y++) { g[y][2] = 'o'; g[y][3] = 'h'; g[y][12] = 'h'; g[y][13] = 'o'; }
    if (dir === 'up') for (let y = 9; y <= 12; y++) for (let x = 2; x <= 13; x++) g[y][x] = x === 2 || x === 13 || y === 12 ? 'o' : x === 5 ? 'H' : 'h';
    if (side) for (let y = 10; y <= 14; y++) { g[y][10] = g[y][11] = g[y][12] = 'h'; g[y][13] = 'o'; }
  }
  if (p.cap) {
    for (let y = 2; y <= 5; y++) g[y] = g[y].map(c => 'hH'.includes(c) ? 'k' : c);
    if (dir !== 'up') for (let x = side ? 1 : 3; x <= (side ? 8 : 12); x++) g[6][x] = 'o';
  }
  if (frame) {
    if (side) SIDE_STEP.forEach((r, i) => { g[20 + i] = [...r]; });
    else { // 抬起一隻腳
      const from = frame === 1 ? 0 : 8;
      for (let x = from; x < from + 8; x++) { for (let y = 20; y < 22; y++) g[y][x] = g[y + 2][x]; g[22][x] = g[23][x] = '.'; }
    }
  }
  const pal = { o: '#181020', e: '#201828', w: '#f8f8f8', l: '#f8d048', L: '#f8f8f8', b: '#402820', g: '#283048', k: p.cap, ...SKIN, ...p };
  const c = mkCtx(16, 24);
  g.forEach((row, y) => row.forEach((ch, x) => {
    if (ch === '.') return;
    c.fillStyle = pal[ch];
    c.fillRect(dir === 'right' ? 15 - x : x, y, 1, 1);
  }));
  return sprCache[key] = c.canvas;
}

const INK = '#181020';
const MON_ART = {
  bug() {
    const p = new Px(52, 44), leg = '#306028';
    for (const [x, d] of [[10, -7], [17, -4], [34, 4], [41, 7]]) { p.line(x, 32, x + d, 37, leg, 3); p.line(x + d, 37, x + d * 1.3, 41, leg, 3); }
    p.line(18, 14, 12, 4, leg, 2); p.line(33, 14, 39, 4, leg, 2);
    p.ell(12, 4, 3, 3, ['#a02030', '#e84850', '#f89890']); p.ell(40, 4, 3, 3, ['#a02030', '#e84850', '#f89890']);
    p.ell(26, 25, 21, 14, ['#206030', '#309040', '#58c050', '#98e868', '#d8f8a0']);
    p.ell(9, 24, 3, 4, '#287838'); p.ell(43, 25, 3, 4, '#206030'); p.ell(26, 14, 4, 2, '#70d058');
    p.ell(19, 22, 6, 7, '#f8f8f8'); p.ell(33, 22, 6, 7, '#f8f8f8');
    p.ell(21, 23, 3, 4, INK); p.ell(31, 23, 3, 4, INK);
    p.rect(20, 20, 2, 2, '#fff'); p.rect(30, 20, 2, 2, '#fff');
    p.poly([[18, 31], [34, 31], [31, 36], [21, 36]], '#601828'); p.rect(20, 31, 3, 2, '#fff'); p.rect(29, 31, 3, 2, '#fff');
    p.outline(INK); return p;
  },
  popup() {
    const p = new Px(60, 54), arm = '#686880';
    p.line(7, 26, 2, 34, arm, 3); p.line(50, 26, 55, 18, arm, 3);
    p.ell(3, 36, 3, 3, '#f8f8f8'); p.ell(56, 16, 3, 3, '#f8f8f8');
    p.line(21, 42, 19, 49, arm, 3); p.line(36, 42, 38, 49, arm, 3); p.rect(14, 49, 9, 3, '#a03030'); p.rect(37, 49, 9, 3, '#a03030');
    p.box(8, 4, 44, 39, ['#686878', '#d0d0d8', '#f8f8f8']);
    p.rect(10, 6, 40, 8, (x) => x < 24 ? '#2038a0' : x < 38 ? '#3058c8' : '#4880e8');
    p.rect(13, 9, 10, 2, '#fff'); p.box(42, 7, 7, 6, ['#801818', '#d83838', '#f88878']); p.line(44, 8, 46, 10, '#fff'); p.line(46, 8, 44, 10, '#fff');
    p.ell(21, 23, 7, 7, ['#901820', '#d83040', '#f87068']); p.ell(39, 23, 7, 7, ['#901820', '#d83040', '#f87068']);
    for (const x of [21, 39]) { p.line(x - 3, 20, x + 2, 25, '#fff', 2); p.line(x + 2, 20, x - 3, 25, '#fff', 2); }
    p.line(13, 15, 26, 18, INK, 2); p.line(46, 15, 33, 18, INK, 2);
    p.rect(17, 33, 26, 7, '#481020'); for (let x = 18; x < 42; x += 5) { p.rect(x, 33, 3, 3, '#fff'); p.rect(x + 2, 37, 3, 3, '#fff'); }
    p.outline(INK); return p;
  },
  merge() {
    const p = new Px(56, 60), A = ['#186080', '#2898b8', '#60d0e0', '#b8f8f8'], B = ['#782068', '#b83890', '#e870b8', '#f8c0e0'];
    for (let y = 3; y < 56; y++) {
      const hw = y < 24 ? 21 * Math.sqrt(Math.max(0, 1 - ((24 - y) / 22) ** 2)) : 21 + (y - 24) * .1;
      for (let x = Math.ceil(28 - hw); x <= 28 + hw; x++) {
        if (y > 47 + 6 * Math.sin(x * .62)) continue;
        const split = 28 + [0, 1, 2, 3, 2, 1, 0, -1, -2, -3, -2, -1][y % 12];
        const l = (1 - ((x - 28) / 21 * .5 + (y - 28) / 28 * .6)) / 2 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5) * .18;
        p.set(x, y, Math.abs(x - split) < 1 ? '#f8f8f8' : (x < split ? A : B)[Math.max(0, Math.min(3, Math.floor(l * 4)))]);
      }
    }
    p.ell(18, 22, 5, 7, INK); p.ell(38, 22, 5, 7, INK);
    p.rect(17, 19, 3, 4, '#f8f060'); p.rect(37, 21, 3, 4, '#f8f060');
    for (let i = 0; i < 5; i++) { p.line(16 + i * 5, 35 + (i % 2) * 3, 21 + i * 5, 35 + ((i + 1) % 2) * 3, INK, 2); }
    for (const o of [0, 5]) { p.line(5 + o, 40, 1 + o, 44, '#f8f8f8', 2); p.line(1 + o, 44, 5 + o, 48, '#f8f8f8', 2); p.line(45 + o, 40, 49 + o, 44, '#f8f8f8', 2); p.line(49 + o, 44, 45 + o, 48, '#f8f8f8', 2); }
    p.outline(INK); return p;
  },
  clock() {
    const p = new Px(56, 62), G = ['#886010', '#d0a020', '#f8d850', '#f8f8b0'];
    p.line(16, 48, 11, 57, '#705018', 4); p.line(37, 48, 42, 57, '#705018', 4);
    p.ell(13, 11, 9, 8, G); p.ell(43, 11, 9, 8, G); p.rect(26, 2, 4, 10, '#a07818'); p.rect(23, 1, 10, 4, '#d0a020');
    p.ell(28, 32, 23, 22, ['#701020', '#b02030', '#e04848', '#f89080']);
    p.ell(28, 32, 18, 17, '#a07818'); p.ell(28, 32, 17, 16, '#f8f0d8');
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.rect(27 + Math.cos(a) * 14, 31 + Math.sin(a) * 13, 2, 2, i % 3 ? '#a89878' : INK); }
    p.ell(21, 28, 4, 5, '#fff'); p.ell(35, 28, 4, 5, '#fff'); p.rect(21, 28, 3, 4, '#c01828'); p.rect(33, 28, 3, 4, '#c01828');
    p.line(15, 20, 24, 25, INK, 3); p.line(40, 20, 31, 25, INK, 3);
    p.poly([[19, 38], [37, 38], [33, 44], [23, 44]], '#601020'); for (let x = 21; x < 35; x += 4) p.rect(x, 38, 2, 2, '#fff');
    p.line(28, 32, 28, 21, '#303048', 2); p.line(28, 32, 36, 35, '#303048', 2); p.ell(28, 32, 2, 2, '#c01828');
    p.outline(INK); return p;
  },
  debt() {
    const p = new Px(112, 104);
    const S = ['#38343c', '#686068', '#989098'], B = ['#4c3828', '#80603c', '#b08c58'], D = ['#28283c', '#484c68', '#7078a0'];
    const vents = (x, y, w, n) => { for (let i = 0; i < n; i++) p.rect(x, y + i * 3, w, 1, '#201820'); };
    // 腿
    p.box(28, 80, 20, 20, S); p.box(64, 80, 20, 20, B); p.box(24, 92, 26, 10, D); p.box(62, 92, 26, 10, S);
    // 手臂：疊起來的舊設備
    p.box(6, 30, 20, 16, B); p.box(4, 46, 18, 16, D); p.box(0, 60, 26, 22, S); p.box(86, 30, 20, 16, S); p.box(90, 46, 18, 16, B); p.box(86, 60, 26, 22, D);
    for (const x of [3, 10, 17]) p.box(x, 76, 6, 9, S); for (const x of [89, 96, 103]) p.box(x, 76, 6, 9, D);
    vents(5, 65, 14, 3); vents(92, 65, 14, 3);
    // 身體
    p.box(24, 34, 32, 26, D); p.box(56, 34, 32, 26, S); p.box(28, 58, 26, 24, B); p.box(54, 58, 30, 24, D);
    p.box(16, 24, 26, 14, S); p.box(70, 24, 26, 14, B);
    vents(60, 62, 18, 5); p.rect(30, 38, 20, 4, '#181828'); p.rect(30, 46, 20, 4, '#181828');
    for (let i = 0; i < 5; i++) { p.rect(32 + i * 4, 39, 2, 2, ['#f84840', '#f8c030', '#40e060'][i % 3]); p.rect(32 + i * 4, 47, 2, 2, ['#40e060', '#f84840', '#f84840'][i % 3]); }
    // 頭：舊 CRT 螢幕
    p.box(36, 2, 40, 32, ['#686048', '#b0a480', '#e0d8b0']); p.rect(40, 6, 32, 21, '#082010');
    for (let y = 7; y < 27; y += 2) p.rect(41, y, 30, 1, '#0c3018');
    p.poly([[44, 10], [54, 14], [54, 18], [45, 16]], '#60f880'); p.poly([[68, 10], [58, 14], [58, 18], [67, 16]], '#60f880');
    for (let i = 0; i < 6; i++) p.rect(46 + i * 4, 21 + (i % 2) * 2, 3, 2, '#60f880');
    p.rect(66, 30, 4, 2, '#f84840'); p.rect(40, 30, 12, 1, '#686048');
    // TODO 便利貼、裂縫、膠帶、外露線材
    const note = (x, y, c) => { p.rect(x, y, 10, 10, c); p.rect(x + 2, y + 2, 6, 1, '#806010'); p.rect(x + 2, y + 5, 5, 1, '#806010'); p.rect(x + 2, y + 7, 3, 1, '#806010'); };
    note(33, 64, '#f8e060'); note(74, 42, '#f8a0b0'); note(8, 33, '#a0e8f0'); note(76, 26, '#f8e060'); note(96, 49, '#f8e060');
    for (const [x, y] of [[62, 38], [46, 62], [20, 28]]) { p.line(x, y, x + 4, y + 5, '#181018'); p.line(x + 4, y + 5, x + 1, y + 10, '#181018'); p.line(x + 4, y + 5, x + 8, y + 8, '#181018'); }
    p.rect(50, 54, 14, 5, '#c8c0b0'); p.line(51, 55, 62, 57, '#908878');
    p.line(26, 40, 12, 52, '#d83838', 2); p.line(88, 44, 98, 40, '#3880e0', 2); p.line(56, 78, 50, 92, '#e0b030', 2); p.line(48, 34, 56, 40, '#30a050', 2);
    p.outline(INK); return p;
  },
  mail() {
    const p = new Px(56, 46);
    p.poly([[4, 18], [0, 4], [14, 14]], '#a0b8e0'); p.poly([[50, 18], [55, 4], [41, 14]], '#a0b8e0');
    p.box(6, 12, 44, 28, ['#8890a8', '#e0e4f0', '#ffffff']); p.poly([[7, 13], [49, 13], [28, 30]], '#c0c8dc'); p.line(7, 13, 28, 30, '#707890', 1); p.line(49, 13, 28, 30, '#707890', 1);
    p.ell(19, 24, 4, 5, INK); p.ell(37, 24, 4, 5, INK); p.rect(18, 21, 2, 2, '#fff'); p.rect(36, 21, 2, 2, '#fff');
    p.ell(46, 11, 8, 7, ['#901020', '#e03040', '#f88080']); p.rect(41, 9, 3, 1, '#fff'); p.rect(45, 9, 3, 1, '#fff'); p.rect(49, 9, 2, 1, '#fff'); p.rect(41, 11, 10, 2, '#fff');
    p.poly([[22, 34], [34, 34], [31, 38], [25, 38]], '#601828'); p.outline(INK); return p;
  },
  meeting() {
    const p = new Px(64, 56), P = ['#502068', '#8038a0', '#b068d0', '#e0a8f0'];
    for (let i = 0; i < 6; i++) { const x = 8 + i * 9; p.line(32, 32, x, 44 + (i % 2) * 4, P[1], 5); p.line(x, 44 + (i % 2) * 4, x + (i < 3 ? -4 : 5), 50, P[2], 4); }
    p.ell(32, 22, 20, 19, P); p.ell(25, 22, 5, 6, '#fff'); p.ell(39, 22, 5, 6, '#fff'); p.rect(25, 22, 3, 4, INK); p.rect(37, 22, 3, 4, INK); p.line(19, 14, 29, 15, INK, 2); p.line(45, 14, 36, 15, INK, 2);
    p.line(28, 33, 36, 33, INK, 2); p.box(0, 36, 12, 15, ['#a0a0a0', '#f0f0f0', '#fff']); for (let i = 0; i < 4; i++) p.rect(2, 39 + i * 3, 7, 1, '#4060b0');
    p.box(52, 38, 10, 10, ['#503018', '#f8f8f8', '#fff']); p.rect(54, 40, 6, 2, '#603818'); p.outline(INK); return p;
  },
  memo() {
    const p = new Px(48, 58), Y = ['#a07810', '#e0b828', '#f8e060', '#fff8b0'];
    p.poly([[6, 4], [42, 2], [44, 38], [34, 52], [26, 44], [18, 54], [12, 44], [4, 48]], (x, y) => Y[Math.min(3, Math.floor((90 - x - y + (BAYER[(y & 3) * 4 + (x & 3)] - 8)) / 24))] || Y[0]);
    p.rect(16, 0, 16, 7, '#c8d8e0'); for (let i = 0; i < 3; i++) p.line(11, 12 + i * 4, 36 - i * 5, 11 + i * 4, '#907020');
    p.ell(17, 28, 4, 5, INK); p.ell(32, 27, 4, 5, INK); p.rect(17, 26, 2, 2, '#f84040'); p.rect(31, 25, 2, 2, '#f84040'); p.ell(25, 37, 5, 4, '#402008'); p.outline(INK); return p;
  },
  morph() {
    const p = new Px(104, 92), hue = (x, y) => { const k = Math.floor((x + y * .6) / 13) % 5, d = BAYER[(y & 3) * 4 + (x & 3)] / 16 > (y / 92); return [['#c03868', '#f07098'], ['#c08020', '#f8c850'], ['#309050', '#68d880'], ['#2870b8', '#60b0f0'], ['#7840b0', '#b080e8']][k][d ? 1 : 0]; };
    for (let a = 0; a < 15; a += .12) { const rr = 17 - a * 1.05; p.rect(86 + Math.cos(a) * rr - 2, 52 + Math.sin(a) * rr - 2, 5, 5, hue(86 + a * 4, 50)); }
    p.ell(54, 48, 34, 22, hue); p.poly([[24, 30], [40, 8], [60, 12], [84, 34]], hue); p.ell(24, 46, 21, 17, hue);
    p.ell(20, 40, 11, 11, '#f8f8e0'); p.ell(20, 40, 8, 8, '#f0b040'); p.ell(17, 41, 4, 5, INK); p.rect(15, 38, 2, 2, '#fff');
    p.line(4, 54, 30, 58, INK, 2); for (const [x, y] of [[36, 64], [62, 66]]) { p.line(x, y, x - 4, y + 16, '#486878', 6); p.rect(x - 12, y + 16, 9, 5, '#486878'); p.rect(x, y + 16, 8, 5, '#486878'); }
    p.line(4, 54, 0, 70, '#f05870', 2); p.box(0, 68, 18, 20, ['#a0a0a0', '#f8f8f8', '#fff']); for (let i = 0; i < 5; i++) p.rect(3, 71 + i * 3, i % 2 ? 8 : 12, 1, i % 2 ? '#d03040' : '#4060a0');
    p.outline(INK); return p;
  },
  hydra() {
    const p = new Px(120, 100), G1 = ['#184828', '#287848', '#48b068', '#90e890'];
    p.ell(60, 82, 34, 17, G1); p.ell(60, 86, 20, 11, ['#809040', '#c0c860', '#e8f0a0']);
    const hs = [[10, 42], [22, 22], [38, 10], [60, 6], [82, 10], [98, 22], [110, 42], [34, 40], [86, 40]];
    for (const [x, y] of hs) for (let t = 0; t <= 1; t += .03) { const q = Math.sin(t * Math.PI) * (x < 60 ? -7 : 7); p.ell(60 + (x - 60) * t + q, 76 + (y - 76) * t, 4.5 - t, 4.5 - t, G1); }
    hs.forEach(([x, y], i) => { p.ell(x, y, 9, 7, i === 3 ? ['#802020', '#c84038', '#f88868'] : G1); p.ell(x - 4, y - 1, 2.5, 3, '#f8f060'); p.ell(x + 4, y - 1, 2.5, 3, '#f8f060'); p.rect(x - 4, y - 1, 1, 2, INK); p.rect(x + 4, y - 1, 1, 2, INK); p.rect(x - 5, y + 4, 10, 2, '#501020'); p.rect(x - 4, y + 4, 1, 2, '#fff'); p.rect(x + 3, y + 4, 1, 2, '#fff'); });
    p.outline(INK); return p;
  },
  reaper() {
    const p = new Px(104, 110), C = ['#181428', '#302848', '#504070'];
    p.poly([[52, 10], [78, 34], [88, 100], [74, 92], [64, 104], [52, 94], [40, 104], [30, 92], [16, 100], [26, 34]], (x, y) => C[Math.max(0, Math.min(2, Math.floor((110 - y - x * .4 + BAYER[(y & 3) * 4 + (x & 3)]) / 42)))]);
    p.ell(52, 30, 17, 17, '#080410'); p.ell(52, 32, 13, 13, ['#a09078', '#e8e0c8', '#fffff0']); p.ell(46, 31, 4, 4, INK); p.ell(58, 31, 4, 4, INK); p.rect(45, 30, 2, 2, '#f83040'); p.rect(57, 30, 2, 2, '#f83040'); for (let i = 0; i < 5; i++) p.rect(45 + i * 3, 39, 2, 4, INK);
    p.line(86, 14, 90, 106, '#684420', 3); p.poly([[88, 12], [60, 2], [30, 6], [58, 9], [84, 22]], '#c8d0e0'); p.line(32, 6, 60, 3, '#fff'); p.ell(84, 58, 4, 4, '#e8e0c8');
    p.box(36, 56, 32, 30, ['#a0a0a0', '#f8f8f0', '#fff']); p.rect(36, 56, 32, 8, '#c82838'); p.line(44, 68, 60, 82, '#c82838', 3); p.line(60, 68, 44, 82, '#c82838', 3);
    p.outline('#080410'); return p;
  },
  blame() {
    const p = new Px(100, 104), B2 = ['#282830', '#484858', '#707088', '#a0a0b8'];
    p.ell(50, 74, 30, 28, B2); p.rect(46, 48, 8, 54, '#a82838'); p.poly([[50, 48], [40, 46], [46, 60]], '#f0f0f0'); p.poly([[50, 48], [60, 46], [54, 60]], '#f0f0f0');
    const face = (x, y, c, m) => { p.ell(x, y, 15, 17, c); p.ell(x - 5, y - 2, 3, 3, INK); p.ell(x + 5, y - 2, 3, 3, INK); m > 0 ? p.line(x - 5, y + 8, x + 5, y + 8, INK, 2) : p.ell(x, y + 8, 4, 3, INK); };
    face(24, 30, ['#985868', '#e098a0', '#f8d0d0'], 0); face(76, 30, ['#406890', '#80b0d8', '#c8e8f8'], 0); face(50, 24, ['#a09070', '#f0e0c0', '#fff8e8'], 1);
    for (const [x, y, d] of [[22, 70, -1], [78, 70, 1], [26, 88, -1], [74, 88, 1]]) { p.line(x, y, x + d * 16, y - 8, B2[2], 5); p.rect(x + d * 18 - 3, y - 12, 7, 7, '#f8c898'); p.rect(x + d * 18 + (d > 0 ? 3 : -8), y - 11, 6, 2, '#f8c898'); }
    p.outline(INK); return p;
  },
  alarm() {
    const p = new Px(120, 100), R2 = ['#581018', '#a02028', '#e04038', '#f89060'];
    p.poly([[60, 2], [84, 30], [100, 34], [118, 96], [2, 96], [20, 34], [36, 30]], (x, y) => R2[Math.max(0, Math.min(3, Math.floor((y < 40 ? 3 : 2) - (x + BAYER[(y & 3) * 4 + (x & 3)]) / 60 + .6)))]);
    for (let i = 0; i < 9; i++) { const x = 14 + (i % 5) * 23 - (i > 4 ? -10 : 0), y = i > 4 ? 70 : 88; p.poly([[x, y - 11], [x + 9, y + 5], [x - 9, y + 5]], '#f8d040'); p.rect(x - 1, y - 5, 2, 5, INK); p.rect(x - 1, y + 2, 2, 2, INK); }
    p.ell(60, 12, 12, 11, ['#a02020', '#f84040', '#ffc0b0']); p.rect(48, 20, 24, 5, '#383848');
    p.ell(40, 42, 11, 10, '#fff'); p.ell(80, 42, 11, 10, '#fff'); p.ell(43, 43, 5, 6, INK); p.ell(77, 43, 5, 6, INK); p.line(26, 30, 50, 36, INK, 3); p.line(94, 30, 70, 36, INK, 3);
    p.poly([[38, 56], [82, 56], [74, 68], [46, 68]], '#300810'); for (let x = 42; x < 78; x += 7) p.poly([[x, 56], [x + 5, 56], [x + 2, 62]], '#fff');
    p.outline(INK); return p;
  },
  ghost() {
    const p = new Px(76, 90), V = ['#4860a0', '#88a8e0', '#c8e0f8', '#f8ffff'];
    for (let y = 4; y < 84; y++) { const hw = y < 32 ? 26 * Math.sqrt(Math.max(0, 1 - ((32 - y) / 30) ** 2)) : 26 + (y - 32) * .12; for (let x = Math.ceil(38 - hw); x <= 38 + hw; x++) if (y < 74 + 8 * Math.sin(x * .42)) p.set(x, y, V[Math.max(0, Math.min(3, Math.floor((1.25 - (x - 12) / 60 - y / 130 + BAYER[(y & 3) * 4 + (x & 3)] / 60) * 2.6)))]); }
    p.poly([[14, 24], [18, 8], [38, 1], [58, 8], [62, 24], [50, 15], [40, 22], [28, 15]], '#5a3820');
    p.ell(28, 32, 6, 6, '#383058'); p.ell(48, 32, 6, 6, '#383058'); p.ell(28, 31, 4, 4, '#f8f8f8'); p.ell(48, 31, 4, 4, '#f8f8f8'); p.rect(28, 31, 2, 2, INK); p.rect(47, 31, 2, 2, INK);
    p.line(32, 46, 44, 46, INK, 2); p.poly([[35, 52], [41, 52], [43, 70], [38, 76], [33, 70]], '#d83848'); p.box(52, 56, 14, 12, ['#a0a0b0', '#f8f8f8', '#fff']); p.rect(54, 57, 10, 3, '#603818');
    p.outline('#283060'); return p;
  },
  dragon() {
    const p = new Px(160, 136);
    const tex = (pal) => (x, y) => { // 機櫃鱗片，零星亮著指示燈
      const ix = x >> 2, iy = y >> 2, n = (ix * 37 + iy * 91 + ix * iy * 13) % 29;
      if ((y & 3) === 3 || ((x + (iy & 1) * 2) & 3) === 3) return pal[0];
      if (n === 3 && (x & 3) < 2 && (y & 3) < 2) return '#f84048';
      if (n === 11 && (x & 3) < 2 && (y & 3) < 2) return '#48f0c0';
      return pal[1 + ((y & 3) === 0 ? 1 : 0)];
    };
    const body = tex(['#181430', '#302c58', '#504c88']), lite = tex(['#28204c', '#484080', '#7870b8']), horn = ['#585068', '#a098a8', '#e8e0d8'];
    // 角
    p.poly([[50, 42], [34, 30], [22, 12], [20, 0], [36, 16], [62, 32]], (x, y) => horn[((x + y) >> 2) % 3]);
    p.poly([[36, 56], [18, 50], [4, 36], [20, 42], [42, 46]], (x, y) => horn[((x + y) >> 2) % 3]);
    // 側鰭＝線材
    for (let i = 0; i < 6; i++) { p.line(40, 62 + i * 4, 6 + i * 3, 66 + i * 9, ['#d83848', '#3880e0', '#e0b030'][i % 3], 2); p.rect(4 + i * 3, 65 + i * 9, 5, 4, '#c8c8d0'); }
    // 頭骨、臉頰
    p.poly([[80, 20], [62, 26], [46, 40], [36, 58], [34, 76], [42, 92], [56, 104], [80, 108]], body);
    p.poly([[80, 24], [72, 30], [68, 52], [64, 80], [80, 86]], lite);
    // 眉骨與眼
    p.poly([[38, 52], [66, 62], [70, 70], [42, 62]], '#100c20');
    p.poly([[43, 60], [66, 67], [64, 74], [50, 71]], '#f83030'); p.poly([[49, 63], [62, 67], [61, 71], [53, 69]], '#f8c040'); p.rect(56, 65, 2, 6, '#200008');
    p.poly([[34, 44], [70, 58], [72, 64], [38, 54]], lite);
    // 吻部
    p.poly([[80, 70], [66, 76], [54, 92], [54, 106], [62, 112], [80, 114]], lite);
    p.poly([[70, 86], [64, 90], [64, 95], [72, 92]], '#080410');
    // 口與利牙
    p.poly([[80, 108], [60, 106], [46, 98], [50, 116], [62, 130], [80, 134]], body);
    p.poly([[80, 110], [60, 108], [52, 106], [58, 118], [68, 124], [80, 126]], '#500818');
    p.poly([[80, 118], [70, 117], [66, 121], [72, 125], [80, 126]], '#f86030');
    for (const x of [54, 61, 68, 75]) p.poly([[x, 107], [x + 5, 108], [x + 2, 117]], '#f8f0e0');
    for (const x of [60, 68, 75]) p.poly([[x, 124], [x + 4, 125], [x + 2, 117]], '#d8d0c0');
    p.mirror(); p.outline('#080410'); return p;
  },
};
function monster(id) { return sprCache['m_' + id] ||= MON_ART[id]().canvas(); }

// 地圖上的小怪物：把戰鬥圖縮成一半，補上外框
function miniMonster(id) {
  return sprCache['mini_' + id] ||= (() => {
    const src = MON_ART[id](), w = Math.ceil(src.w / 2), h = Math.ceil(src.h / 2), p = new Px(w + 2, h + 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => src.get(x * 2 + i, y * 2 + j)).filter(Boolean), body = px.filter(c => c !== INK);
      if (px.length >= 2) p.set(x + 1, y + 1, body[0] || INK);
    }
    p.outline(INK);
    return p.canvas();
  })();
}
