// 解謎小遊戲。回傳 true 成功、false 失敗或放棄
// click(x, y) 把滑鼠位置換成按鍵，可以回傳一串按鍵
const waitKey = (draw, key, click) => new Promise(res => { const close = addUI({ draw, ...(click && { click(x, y) { for (const k of [click(x, y) || []].flat()) this.key(k); } }), key(k) { const v = key(k); if (v !== undefined) { close(); res(v); } } }); });
function puzzleFrame(p, left) {
  win(20, 16, 440, 328); textC(p.name, 240, 26, '#f8d848');
  wrap(p.intro, 388).forEach((l, i) => text(l, 36, 48 + i * 20));
  if (left !== undefined) textR(`剩餘 ${left} 次`, 444, 26, '#f8b070');
  wrap('提示：' + tr(p.hint), 388).slice(0, 3).forEach((l, i) => text(l, 36, 264 + i * 20, '#80f890'));
  text('Enter 確定　Esc 放棄', 36, 322, '#a0a0c8');
}
const codeMarks = (g, code) => { const a = [...g].filter((c, i) => c === code[i]).length, all = [...new Set(g)].reduce((n, c) => n + Math.min([...g].filter(x => x === c).length, [...code].filter(x => x === c).length), 0); return [a, all - a]; };
const PUZZLE = {
  async code(p) {
    const d = [0, 0, 0, 0], log = []; let at = 0;
    while (log.length < p.tries) {
      const k = await waitKey(() => {
        puzzleFrame(p, p.tries - log.length);
        d.forEach((v, i) => { win(48 + i * 42, 92, 38, 44); textC(v, 67 + i * 42, 100, i === at ? '#f8d848' : '#fff', 24); if (i === at) { textC('▲', 67 + i * 42, 74, '#f8d848'); textC('▼', 67 + i * 42, 138, '#f8d848'); } });
        log.slice(-7).forEach((g, i) => text(`${g}  ${'●'.repeat(codeMarks(g, p.code)[0])}${'○'.repeat(codeMarks(g, p.code)[1])}`, 260, 84 + i * 22));
      }, k => {
        if (k === 'left' || k === 'right') at = (at + (k === 'left' ? 3 : 1)) % 4;
        else if (k === 'up' || k === 'down') d[at] = (d[at] + (k === 'up' ? 1 : 9)) % 10;
        else return k;
      }, (x, y) => { const i = Math.floor((x - 48) / 42); if (i < 0 || i > 3 || y < 70 || y > 156) return y > 200 ? 'ok' : []; at = i; return y < 114 ? 'up' : 'down'; });
      if (k === 'no') return false;
      log.push(d.join(''));
      if (d.join('') === p.code) return true;
      sfx('no');
    }
    return false;
  },
  async pick(p) {
    for (let n = p.tries; n > 0;) {
      const off = panel(() => puzzleFrame(p, n));
      const i = await list({ x: 32, y: 90, w: 416, items: p.lines }); off();
      if (i < 0) return false;
      if (i === p.ans) return true;
      sfx('fail'); if (--n) await tell('不是這一行。再想想看。');
    }
    return false;
  },
  async order(p) {
    for (let n = p.tries; n > 0;) {
      const got = [], off = panel(() => { puzzleFrame(p, n); got.forEach((g, i) => fitText(`${i + 1}. ${tr(p.items[g])}`, 270, 100 + i * 24, 176, '#f8d848')); });
      while (got.length < p.items.length) {
        const i = await list({ x: 32, y: 84, w: 220, title: '下一個是？', items: p.items.map((t, j) => ({ t, off: got.includes(j) })), idx: Math.max(0, p.items.findIndex((_, j) => !got.includes(j))) });
        if (i < 0) { if (!got.length) { off(); return false; } got.pop(); } else got.push(i);
      }
      off();
      if (got.every((g, i) => g === p.ans[i])) return true;
      sfx('fail'); if (--n) await tell('順序不對，系統又停了下來。再試一次。');
    }
    return false;
  },
  async dial(p) {
    const v = p.ans.map(() => 0); let at = 0;
    for (let n = p.tries; n > 0;) {
      const k = await waitKey(() => {
        puzzleFrame(p, n);
        p.knobs.forEach((t, i) => { const y = 92 + i * 34; text(t, 48, y, i === at ? '#f8d848' : '#fff'); bar(150, y + 6, 200, v[i], 10, '#48c0f8'); textR(`◄ ${v[i]} ►`, 440, y, i === at ? '#f8d848' : '#fff'); });
      }, k => {
        if (k === 'up' || k === 'down') at = (at + (k === 'up' ? v.length - 1 : 1)) % v.length;
        else if (k === 'left' || k === 'right') v[at] = Math.max(0, Math.min(10, v[at] + (k === 'left' ? -1 : 1)));
        else return k;
      }, (x, y) => { const i = Math.floor((y - 86) / 34); if (i < 0 || i >= v.length) return 'ok'; at = i; return x < 390 ? 'left' : 'right'; });
      if (k === 'no') return false;
      if (v.every((x, i) => x === p.ans[i])) return true;
      sfx('fail'); if (--n) await tell('系統晃了一下，又回到原來的樣子。數字還不對。');
    }
    return false;
  },
  async pipe(p) { // 接頭：I 直線、L 轉彎、T 三叉；rot 每次順時針 90 度
    const w = p.grid[0].length, h = p.grid.length, cell = p.grid.map((r, y) => [...r].map((t, x) => ({ t, rot: (x * 3 + y * 5 + 1) % 4 }))), at = [0, 0];
    for (;;) {
      const k = await waitKey(() => {
        puzzleFrame(p); const lit = pipeLit(cell);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const X = 150 + x * 44, Y = 78 + y * 44, on = lit.has(x + ',' + y), col = on ? '#50f8a0' : '#6878a0';
          r(uctx, '#202850', X, Y, 42, 42); if (at[0] === x && at[1] === y) { uctx.strokeStyle = '#f8d848'; uctx.lineWidth = 2; uctx.strokeRect(X + 1, Y + 1, 40, 40); }
          r(uctx, col, X + 16, Y + 16, 10, 10);
          for (const d of pipeEnds(cell[y][x])) r(uctx, col, X + [16, 26, 16, 0][d], Y + [0, 16, 26, 16][d], d % 2 ? 16 : 10, d % 2 ? 10 : 16);
        }
        text('來源', 104, 92, '#50f8a0'); text('主機', 330, 226, '#50f8a0');
      }, k => {
        const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[k];
        if (d) { at[0] = (at[0] + d[0] + w) % w; at[1] = (at[1] + d[1] + h) % h; } else return k;
      }, (x, y) => { const a = Math.floor((x - 150) / 44), b = Math.floor((y - 78) / 44); if (a < 0 || b < 0 || a >= w || b >= h) return; at[0] = a; at[1] = b; return 'ok'; });
      if (k === 'no') return false;
      cell[at[1]][at[0]].rot = (cell[at[1]][at[0]].rot + 1) % 4; sfx('move');
      if (pipeLit(cell).has((w - 1) + ',' + (h - 1))) { await wait(300); return true; }
    }
  },
};
const pipeEnds = c => ({ I: [0, 2], L: [0, 1], T: [0, 1, 3] })[c.t].map(d => (d + c.rot) % 4); // 0 上 1 右 2 下 3 左
function pipeLit(cell) {
  const lit = new Set(['0,0']), q = [[0, 0]];
  while (q.length) {
    const [x, y] = q.pop();
    for (const d of pipeEnds(cell[y][x])) {
      const nx = x + [0, 1, 0, -1][d], ny = y + [-1, 0, 1, 0][d], n = cell[ny] && cell[ny][nx];
      if (n && !lit.has(nx + ',' + ny) && pipeEnds(n).includes((d + 2) % 4)) { lit.add(nx + ',' + ny); q.push([nx, ny]); }
    }
  }
  return lit;
}
async function playPuzzle(id) {
  const p = PUZZLES[id], k = 'pz_' + id;
  if (G.flags[k]) return true;
  if (!await PUZZLE[p.kind](p)) {
    all().forEach(m => { m.mp = Math.max(0, m.mp - 5); });
    await tell('解謎失敗了……大家的專注力下降了 5 點。整理一下，可以再試一次。');
    return false;
  }
  G.flags[k] = 1; bump('cnt', 'puzzle'); sfx('chest');
  await tell(`【解謎成功】${p.name}！\n獲得 ${GROWTH.puzzle} EXP！`);
  await award(GROWTH.puzzle);
  return true;
}
