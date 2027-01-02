// 成就通知與「榮譽紀錄」選單
function toast(t) { sfx('toast'); toasts.push({ t: 0, small: t }); }
function drawToasts(dt) { // 只畫不擋操作，一次顯示一則
  const a = toasts[0];
  if (!a || mode === 'title' || mode === 'world' && UI.length) return; // 開著選單、解謎或對話時先等，不擋畫面
  a.t += dt;
  const life = a.small ? 1.6 : 4.2, k = Math.min(1, a.t * 5, (life - a.t) * 5), w = a.small ? textW(a.small) + 28 : 300;
  if (a.t >= life) { toasts.shift(); return; }
  const x = 480 - (w + 8) * k;
  if (a.small) { win(x, 44, w, 28); text(a.small, x + 14, 48, '#80f890'); return; }
  const desc = wrapTidy(a.desc, 228), rew = a.rew ? wrapTidy('獎勵：' + (textW('獎勵：' + a.rew) > 264 ? a.rew.replace(/(、|, )(?=[^、,]*$)/, '$1\n') : a.rew), 264) : [], ry = 90 + desc.length * 18; // 長文字換行，框跟著長高（獎勵放不下時最後一項另起一行）；寬度留一格給行尾標點
  win(x, 44, w, 52 + desc.length * 18 + (rew.length && 4 + rew.length * 18));
  medal(x + 12, 54, a.cat, true);
  fitText(a.head, x + 52, 50, 236, '#f8d848'); fitText(a.name, x + 52, 70, 236);
  desc.forEach((l, i) => text(l, x + 52, 88 + i * 18, '#a0a0c8'));
  rew.forEach((l, i) => text(l, x + 14, ry + i * 18, '#80f890'));
}
// 像素獎章，顏色代表分類
function medal(x, y, cat, got) {
  const c = uctx, col = got ? ACH_CATS[cat][1] : '#484868', gold = got ? '#f8d848' : '#686880';
  r(c, col, x + 4, y, 8, 12); r(c, col, x + 18, y, 8, 12); r(c, '#00000060', x + 8, y, 4, 12);
  r(c, gold, x + 9, y + 10, 12, 20); r(c, gold, x + 5, y + 14, 20, 12);
  r(c, got ? '#f8f8c0' : '#8080a0', x + 9, y + 13, 5, 4); r(c, col, x + 12, y + 17, 6, 6);
}

async function honorMenu() {
  const total = achIds().length, got = () => Object.keys(G.ach).length;
  for (let i = 0; i >= 0;) {
    const off = panel(() => {
      win(140, 8, 332, 110);
      text('榮譽等級', 156, 20, '#a0c8f8'); fitText(RANKS[rankOf()].name, 240, 20, 88, '#f8d848');
      text('目前稱號', 156, 42, '#a0c8f8'); text(G.title ? TITLES[G.title].name : '（無）', 268, 42);
      text(`成就 ${got()}/${total}（${Math.floor(got() / total * 100)}%）`, 156, 64); bar(156, 88, 300, got(), total, '#f8d848');
      RANKS.forEach((_, k) => medal(330 + k * 27, 14, 4, k <= rankOf()));
    });
    i = await list({ x: 140, y: 124, w: 332, idx: i, title: '榮譽紀錄', items: [...ACH_CATS.map(([n], c) => ({ t: n + '成就', r: `${achIds().filter(a => ACHIEVEMENTS[a].cat === c && G.ach[a]).length}/${achIds().filter(a => ACHIEVEMENTS[a].cat === c).length}` })), '更換稱號'] });
    off();
    if (i >= 0 && i < 5) await achList(i);
    if (i === 5) await titleMenu();
  }
}
async function achList(cat) {
  const ids = achIds().filter(a => ACHIEVEMENTS[a].cat === cat), ref = {};
  const off = panel(() => {
    const a = ACHIEVEMENTS[ref.id], g = G.ach[ref.id], secret = a.hidden && !g;
    win(8, 204, 464, 148); medal(22, 218, cat, g);
    text(secret ? '？？？？？' : a.name, 64, 218, g ? '#f8d848' : '#fff'); textR(g ? `第 ${g.ch} 章　${g.date}` : '未解鎖', 456, 218, '#a0a0c8');
    wrap(secret ? '這是隱藏成就，繼續探索就會遇到。' : a.desc, 380).forEach((l, k) => text(l, 64, 240 + k * 20));
    fitText('條件：' + (secret ? '？？？' : a.how), 24, 284, 432, '#a0c8f8');
    wrap('獎勵：' + (secret ? '？？？' : rewardText(a.reward)), 430).slice(0, 2).forEach((l, k) => text(l, 24, 306 + k * 20, '#80f890'));
  });
  await list({ x: 140, y: 8, w: 332, rows: 7, title: ACH_CATS[cat][0] + '成就', items: ids.map(a => ({ t: ACHIEVEMENTS[a].hidden && !G.ach[a] ? '？？？？？' : ACHIEVEMENTS[a].name, r: G.ach[a] ? '★' : '-' })), onMove: k => { ref.id = ids[k]; } });
  off();
}
async function titleMenu() {
  const ids = [null, ...achIds().filter(a => G.ach[a] && ACHIEVEMENTS[a].reward.title).map(a => ACHIEVEMENTS[a].reward.title)];
  const i = await list({ x: 140, y: 8, w: 332, rows: 12, idx: Math.max(0, ids.indexOf(G.title)), title: '選擇稱號', items: ids.map(t => t ? { t: TITLES[t].name, r: TITLES[t].stat ? statText(TITLES[t].stat) : '展示用' } : '不使用稱號') });
  if (i >= 0) { G.title = ids[i]; clampMember(member('hero')); }
}
