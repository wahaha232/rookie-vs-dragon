// EXP、等級、技能點。EXP 只從這裡發，任務／寶箱／調查／成就各自有紀錄，不會重複領
const expNext = lv => lv >= GROWTH.maxLv ? 0 : GROWTH.need(lv);
const stageOf = lv => GROWTH.stages.find(([n]) => lv >= n)[1];

// m.exp＝目前等級累積的 EXP，m.total＝總 EXP。回傳升級前後差異，沒升級回傳 null
function gainExp(m, exp) {
  exp = Math.max(0, Math.round(exp));
  m.total += exp;
  if (m.lv >= GROWTH.maxLv) return null;
  m.exp += exp;
  const from = m.lv, a = stats(m), known = skillsOf(m);
  while (m.lv < GROWTH.maxLv && m.exp >= expNext(m.lv)) { m.exp -= expNext(m.lv); m.lv++; if (m.id === 'hero') G.sp++; }
  if (m.lv >= GROWTH.maxLv) m.exp = 0;
  if (m.lv === from) return null;
  const b = stats(m);
  if (m.hp > 0) m.hp = Math.min(b.hp, m.hp + Math.ceil(b.hp * .4)); // 升級恢復部分 HP、MP
  m.mp = Math.min(b.mp, m.mp + Math.ceil(b.mp * .4));
  return { m, from, to: m.lv, a, b, learned: skillsOf(m).filter(s => !known.includes(s)) };
}

async function award(exp, members = all()) {
  for (const up of members.map(m => gainExp(m, exp)).filter(Boolean)) await levelUp(up);
}
async function levelUp({ m, from, to, a, b, learned }) {
  sfx('level');
  const off = panel(() => {
    win(110, 20, 260, 222);
    textC('LEVEL UP！', 240, 28, '#f8d848', 24);
    textC(`${actorName(m.id)}　Lv ${from} → ${to}　${stageOf(to)}`, 240, 58);
    STATS.forEach((k, i) => {
      text(STAT_NAME[k], 140, 80 + i * 18, '#a0c8f8'); textR(a[k], 230, 80 + i * 18); text('→', 242, 80 + i * 18); textR(b[k], 310, 80 + i * 18, b[k] > a[k] ? '#80f890' : '#fff');
    });
    if (m.id === 'hero') textC(`技能點 +${to - from}（目前 ${G.sp}）`, 240, 210, '#f8d848');
  });
  await tell(learned.length ? `${actorName(m.id)}升級了！\n學會了「${learned.map(s => SKILLS[s].name).join('」「')}」！` : m.id === 'hero' ? `${actorName(m.id)}升級了！\n可以到選單「專精」使用技能點。` : `${actorName(m.id)}升級了！`);
  off();
}

// 主角技能存在 m.skills = { 技能: 強化等級 }；夥伴依等級自動學會，extra 是劇情學會的
function skillsOf(m) {
  const auto = ACTORS[m.id].skills.filter(([lv]) => m.lv >= lv).map(([, id]) => id);
  return [...new Set([...auto, ...Object.keys(m.skills), ...m.extra])];
}
const skillRank = (m, s) => m.skills[s] || 1;
// 不用花點數學的技能（升級自動學會）還沒到等級時，顯示需要的等級
const autoLv = id => (ACTORS.hero.skills.find(([, s]) => s === id) || [])[0];
// 能不能點：回傳 '' 表示可以，否則是原因
function whyNot(id, req) {
  const m = member('hero'), has = skillsOf(m).includes(id);
  if (has && skillRank(m, id) >= 3) return '已經強化到最高';
  if (!has && !req.sp) return `升到 Lv ${autoLv(id)} 自動學會`;
  if (!has && req.lv && m.lv < req.lv) return `需要 Lv ${req.lv}`;
  if (!has && req.pre && !skillsOf(m).includes(req.pre)) return `需要先學會「${SKILLS[req.pre].name}」`;
  return G.sp < 1 ? '技能點不足' : '';
}
function spendSp(id, req) {
  if (whyNot(id, req)) return false;
  const m = member('hero');
  m.skills[id] = skillsOf(m).includes(id) ? skillRank(m, id) + 1 : 1;
  G.sp--;
  return true;
}
