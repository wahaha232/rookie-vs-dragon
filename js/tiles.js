// 地圖圖塊。字元 → { solid, wall(屬於牆面), draw(c, x, y) 畫在世界畫布 }
const r = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

const THEMES = {
  lobby:  { a: '#e8dcc0', b: '#d8c8a8', line: '#c0ac88', wall: '#b8c8d8', wallHi: '#e0ecf4', wallLo: '#7888a0', top: '#485068', rug: '#a83848', rugHi: '#d0606c' },
  office: { a: '#7088a8', b: '#687ea0', line: '#5c7090', wall: '#d8d0c0', wallHi: '#f4f0e4', wallLo: '#a09480', top: '#584c48', rug: '#486890', rugHi: '#6088b0' },
  qa:     { a: '#b8d0c0', b: '#a8c4b4', line: '#8cac9c', wall: '#e0e8e0', wallHi: '#f8fff8', wallLo: '#98b0a4', top: '#3c5850', rug: '#58907c', rugHi: '#78b09c' },
  server: { a: '#384058', b: '#323a50', line: '#242a3c', wall: '#505870', wallHi: '#707c98', wallLo: '#303648', top: '#181c2c', rug: '#585c38', rugHi: '#787c48' },
};

function floorTile(c, t, x, y, gx, gy) {
  r(c, (gx + gy) & 1 ? t.a : t.b, x, y, 16, 16);
  r(c, t.line, x, y + 15, 16, 1); r(c, t.line, x + 15, y, 1, 16);
  if (t === THEMES.office) for (let i = 0; i < 5; i++) r(c, t.line, x + (i * 7 + gx * 3) % 15, y + (i * 5 + gy) % 15, 1, 1);
  if (t === THEMES.server) { r(c, '#1c2030', x + 3, y + 5, 9, 1); r(c, '#1c2030', x + 3, y + 8, 9, 1); r(c, '#1c2030', x + 3, y + 11, 9, 1); }
  if (t === THEMES.lobby) r(c, '#f8f0dc', x + 2, y + 2, 4, 1);
}
function wallTile(c, t, x, y, face) {
  if (!face) { r(c, t.top, x, y, 16, 16); r(c, '#00000040', x, y + 14, 16, 2); return; }
  r(c, t.wall, x, y, 16, 16); r(c, t.wallHi, x, y, 16, 2); r(c, t.wallLo, x, y + 12, 16, 4); r(c, '#00000050', x, y + 15, 16, 1);
}

const TILES = {
  '#': { solid: 1, wall: 1 },
  '.': {}, ',': {}, // , ＝怪物活動區，外觀與一般地板相同
  '~': { draw: (c, x, y, t) => { r(c, t.rug, x, y, 16, 16); for (let i = 0; i < 4; i++) r(c, t.rugHi, x + 2 + i * 4, y + 2 + (i % 2) * 8, 2, 2); } },
  h: { draw: (c, x, y) => { r(c, '#00000038', x + 3, y + 12, 10, 3); r(c, '#282c3c', x + 3, y + 5, 10, 8); r(c, '#485070', x + 4, y + 5, 8, 6); r(c, '#6c78a0', x + 4, y + 5, 8, 1); } },
  w: { solid: 1, wall: 1, draw: (c, x, y) => { r(c, '#485878', x + 1, y + 1, 14, 10); r(c, '#78b8f0', x + 2, y + 2, 12, 8); r(c, '#a8dcf8', x + 2, y + 2, 12, 3); r(c, '#f8f8f8', x + 4, y + 4, 4, 1); r(c, '#485878', x + 8, y + 2, 1, 8); } },
  B: { solid: 1, wall: 1, draw: (c, x, y) => { r(c, '#787888', x, y + 1, 16, 10); r(c, '#f8f8f8', x + 1, y + 2, 14, 8); r(c, '#d84040', x + 3, y + 4, 6, 1); r(c, '#3868d0', x + 3, y + 6, 9, 1); r(c, '#30a058', x + 3, y + 8, 5, 1); r(c, '#f8d848', x + 11, y + 3, 3, 3); } },
  E: { solid: 1, wall: 1, draw: (c, x, y) => { r(c, '#484c5c', x, y, 16, 16); r(c, '#a8b0c0', x + 1, y + 3, 14, 13); r(c, '#d0d8e4', x + 2, y + 3, 5, 13); r(c, '#383c4c', x + 7, y + 3, 1, 13); r(c, '#201818', x + 4, y, 8, 3); r(c, '#f8a030', x + 6, y + 1, 4, 1); } },
  G: { solid: 1, draw: (c, x, y) => { r(c, '#485878', x, y, 16, 16); r(c, '#a8dcf8', x + 1, y + 1, 14, 14); r(c, '#e0f8f8', x + 3, y + 2, 3, 12); r(c, '#c0c8d0', x + 12, y + 5, 2, 6); } },
  H: { solid: 1, wall: 1, draw: (c, x, y) => { r(c, '#282c38', x, y, 16, 16); for (let i = 0; i < 4; i++) r(c, i % 2 ? '#e8b828' : '#181818', x, y + i * 4, 16, 3); r(c, '#d83030', x + 6, y + 6, 4, 4); } },
  D: { solid: 1, draw: (c, x, y) => { r(c, '#00000040', x, y + 13, 16, 3); r(c, '#a87848', x, y + 3, 16, 9); r(c, '#d0a068', x, y + 3, 16, 2); r(c, '#684420', x, y + 11, 16, 3); r(c, '#202430', x + 3, y - 5, 10, 9); r(c, '#305890', x + 4, y - 4, 8, 6); r(c, '#70e0a0', x + 5, y - 3, 4, 1); r(c, '#f0e080', x + 5, y - 1, 6, 1); r(c, '#484c5c', x + 7, y + 4, 2, 1); r(c, '#e0e0e8', x + 3, y + 6, 9, 3); r(c, '#9098a8', x + 4, y + 7, 7, 1); } },
  Q: { solid: 1, draw: (c, x, y, t, gx) => { r(c, '#00000040', x, y + 13, 16, 3); r(c, '#c8d0d8', x, y + 2, 16, 10); r(c, '#f0f4f8', x, y + 2, 16, 2); r(c, '#788490', x, y + 11, 16, 3); if (gx & 1) { r(c, '#202430', x + 2, y - 4, 12, 9); r(c, '#902030', x + 3, y - 3, 10, 6); r(c, '#f8f8f8', x + 7, y - 2, 2, 3); r(c, '#f8f8f8', x + 7, y + 2, 2, 1); } else for (let i = 0; i < 3; i++) { r(c, '#202430', x + 1 + i * 5, y + 3, 4, 7); r(c, ['#48c080', '#4890e0', '#e0b040'][i], x + 2 + i * 5, y + 4, 2, 4); } } },
  T: { solid: 1, draw: (c, x, y) => { r(c, '#00000040', x, y + 13, 16, 3); r(c, '#b88858', x, y, 16, 12); r(c, '#d8b080', x, y, 16, 2); r(c, '#785028', x, y + 11, 16, 3); r(c, '#f8f8f0', x + 4, y + 4, 6, 5); r(c, '#a0a8b8', x + 5, y + 5, 4, 1); } },
  R: { solid: 1, counter: 1, draw: (c, x, y) => { r(c, '#00000040', x, y + 14, 16, 2); r(c, '#f0e8d8', x, y - 3, 16, 7); r(c, '#fffcf4', x, y - 3, 16, 2); r(c, '#986840', x, y + 4, 16, 10); r(c, '#785028', x, y + 12, 16, 2); r(c, '#c09060', x + 1, y + 5, 14, 1); } },
  F: { solid: 1, draw: (c, x, y) => { r(c, '#00000040', x + 1, y + 13, 14, 3); r(c, '#305878', x, y, 16, 14); r(c, '#4880a8', x + 2, y + 2, 12, 9); r(c, '#70a8d0', x + 2, y + 2, 12, 2); } },
  t: { solid: 1, draw: (c, x, y) => { r(c, '#00000040', x, y + 12, 16, 3); r(c, '#604028', x, y + 2, 16, 11); r(c, '#90684a', x, y + 2, 16, 8); r(c, '#f8f8f8', x + 5, y + 4, 4, 4); } },
  P: { solid: 1, draw: (c, x, y) => { r(c, '#00000040', x + 2, y + 13, 12, 3); r(c, '#a85830', x + 4, y + 8, 8, 7); r(c, '#d07848', x + 3, y + 7, 10, 2); r(c, '#206838', x + 2, y - 4, 12, 9); r(c, '#38a050', x + 3, y - 6, 4, 9); r(c, '#38a050', x + 9, y - 5, 4, 8); r(c, '#70d070', x + 4, y - 6, 2, 4); r(c, '#70d070', x + 10, y - 4, 2, 3); r(c, '#185028', x + 7, y - 3, 2, 10); } },
  K: { solid: 1, draw: (c, x, y) => { r(c, '#583820', x, y - 8, 16, 24); r(c, '#805430', x + 1, y - 8, 14, 2); for (let j = 0; j < 3; j++) { r(c, '#301c10', x + 1, y - 5 + j * 7, 14, 6); for (let i = 0; i < 6; i++) r(c, ['#d04848', '#4878d0', '#e0c050', '#48a068', '#b070c0', '#e8e0d0'][(i * 5 + j * 2) % 6], x + 2 + i * 2, y - 4 + j * 7 + (i % 3 === 2 ? 1 : 0), 2, i % 3 === 2 ? 4 : 5); } } },
  V: { solid: 1, draw: (c, x, y) => { r(c, '#882030', x, y - 8, 16, 24); r(c, '#d03848', x + 1, y - 7, 14, 21); r(c, '#183048', x + 2, y - 5, 9, 13); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) r(c, ['#f8d048', '#48c0f0', '#60d070'][(i + j) % 3], x + 3 + i * 3, y - 4 + j * 4, 2, 3); r(c, '#f8f8f8', x + 12, y - 2, 2, 3); r(c, '#301018', x + 3, y + 10, 8, 3); } },
  I: { solid: 1, draw: (c, x, y) => { r(c, '#586878', x + 1, y - 10, 14, 26); r(c, '#d8e4ec', x + 2, y - 9, 12, 23); r(c, '#f8fcff', x + 2, y - 9, 3, 23); r(c, '#8898a8', x + 2, y - 1, 12, 1); r(c, '#586878', x + 11, y - 6, 1, 4); r(c, '#586878', x + 11, y + 2, 1, 6); r(c, '#f8e060', x + 5, y + 3, 4, 4); } },
  M: { solid: 1, draw: (c, x, y) => { r(c, '#684420', x, y + 6, 16, 10); r(c, '#a87848', x, y + 5, 16, 3); r(c, '#282c38', x + 2, y - 6, 12, 12); r(c, '#586078', x + 3, y - 5, 10, 3); r(c, '#f84840', x + 11, y - 1, 2, 2); r(c, '#f8f8f8', x + 5, y + 1, 5, 4); r(c, '#603818', x + 6, y + 1, 3, 1); } },
  S: { solid: 1, draw: (c, x, y, t, gx, gy, time) => { r(c, '#0c0e18', x, y - 10, 16, 26); r(c, '#404860', x, y - 10, 16, 3); r(c, '#586480', x + 1, y - 10, 14, 1); for (let j = 0; j < 5; j++) { r(c, '#242a3c', x + 1, y - 6 + j * 4, 14, 3); for (let i = 0; i < 3; i++) { const on = (Math.sin(time * 3 + gx * 7 + gy * 13 + i * 5 + j * 11) > -.2); r(c, on ? ['#40f080', '#40c0f8', '#f8c040'][(i + j + gx) % 3] : '#182030', x + 3 + i * 3, y - 5 + j * 4, 2, 1); } } } },
  X: { solid: 1, draw: (c, x, y, t, gx, gy, time) => { r(c, '#080410', x, y - 14, 16, 30); const v = Math.floor(130 + 110 * Math.sin(time * 2)); r(c, `rgb(${v},16,40)`, x + 3, y - 10, 10, 20); r(c, '#f8c060', x + 6, y - 6 + Math.sin(time * 3) * 3, 4, 6); r(c, '#302858', x, y - 14, 16, 3); r(c, '#302858', x, y + 12, 16, 4); } },
};

const tileAt = (map, x, y) => (map.rows[y] && map.rows[y][x]) || '#';
// 背景（地板、牆、地毯）一次畫好；家具每格依 y 軸排序另外畫
function bakeMap(map) {
  const t = THEMES[map.theme], w = map.rows[0].length, h = map.rows.length, c = mkCtx(w * 16, h * 16);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = tileAt(map, x, y), d = TILES[ch], above = TILES[tileAt(map, x, y - 1)];
    if (d.wall) wallTile(c, t, x * 16, y * 16, y + 1 < h && !TILES[tileAt(map, x, y + 1)].wall && !'KMVSXI'.includes(tileAt(map, x, y + 1)));
    else if ('KMVSXI'.includes(ch) && above.wall) wallTile(c, t, x * 16, y * 16, true);
    else { floorTile(c, t, x * 16, y * 16, x, y); if (above.wall) r(c, '#00000030', x * 16, y * 16, 16, 4); }
    if (d.draw && (d.wall || !d.solid)) d.draw(c, x * 16, y * 16, t, x, y, 0);
  }
  return c.canvas;
}
