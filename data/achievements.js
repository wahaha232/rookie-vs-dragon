// 成就。when 用和劇本相同的條件語法（見 README），每次事件或戰鬥結束時自動檢查。
// cat：0 職業 1 團隊 2 生存 3 探索 4 傳奇；hidden 未解鎖時不顯示條件；reward：exp／sp 技能點／money 薪資點數／items／title 稱號／outfit 服裝
const ACH_CATS = [['職業', '#58a0f0'], ['團隊', '#58c878'], ['生存', '#f0a040'], ['探索', '#b080e8'], ['傳奇', '#f05060']];
const ACHIEVEMENTS = {
  firstbug: { cat: 0, name: '第一滴血', desc: '修好了人生中第一個正式環境的 Bug。', how: '首次修復 Bug', when: 'cnt.bug>=1', reward: { sp: 1 } },
  weak:     { cat: 0, name: '對症下藥', desc: '不同的問題，要用不同的方法。', how: '擊中弱點 8 次', when: 'cnt.weak>=8', reward: { sp: 1, title: 'debugger' } },
  hunter:   { cat: 0, name: 'Bug 獵人', desc: '看到紅字不再心跳加速了。', how: '累計修復 15 個問題', when: 'cnt.bug>=15', reward: { sp: 1, title: 'hunter' } },
  git:      { cat: 0, name: 'Git 時光旅行者', desc: '人生不能重來，但是程式可以。', how: '在「十年前的程式碼」中成功還原版本', when: '+gitback', reward: { items: { energy: 2 } } },
  root:     { cat: 0, name: '根本原因', desc: '不再只修症狀，而是找到源頭。', how: '在「永遠修不完的 Bug」中找出源頭', when: '+n6root', reward: { sp: 1 } },
  team:     { cat: 1, name: '不是一個人', desc: '第一次有人說「我跟你一起查」。', how: '有夥伴加入隊伍', when: '+qaJoin', reward: { items: { mint: 1 } } },
  fire:     { cat: 1, name: '團隊救火英雄', desc: '和隊友一起，把十幾年的債還了一筆。', how: '與夥伴一同擊敗技術債魔像', when: '+bossDown party.qa>=1', reward: { sp: 1, title: 'fire' } },
  trustqa:  { cat: 1, name: 'QA 的信任', desc: '「不通過」這三個字，終於有用了。', how: '完成「QA 的最後一次測試」', when: 'n10=done', reward: { sp: 1, title: 'tested' } },
  coord:    { cat: 1, name: '跨部門協調高手', desc: '三個部門在同一份文件上簽名。', how: '完成「一場有結論的會議」', when: 'ch2_3=done', reward: { sp: 1, title: 'coord' } },
  lunch:    { cat: 2, name: '午休守護者', desc: '十二點整，沒有人在開會。', how: '成功保住大家的午休時間', when: '+n1saved', reward: { title: 'lunch', items: { bento: 1 } } },
  overtime: { cat: 2, name: '加班新鮮人', desc: '第一次看見公司夜裡的樣子。加班單記得填。', how: '首次因任務延後下班', when: '+overtime', reward: { money: 150 } },
  ontime:   { cat: 2, name: '準時下班傳說', desc: '打卡機響起的時候，大廳的人都轉頭看你。', how: '完成第一章後，沒有加班就從大門下班', when: '+ontime', reward: { sp: 1, title: 'ontime' } },
  meeting:  { cat: 2, name: '會議倖存者', desc: '走進去的時候是早上，走出來的時候還是早上。', how: '完成「永遠開不完的會議」', when: 'n2=done', reward: { title: 'meeting' } },
  noblame:  { cat: 2, name: '不背鍋勇者', desc: '你帶來的是時間表，不是名字。', how: '在事故會議中化解責任轉嫁', when: '+noblame', reward: { sp: 1, title: 'noblame' } },
  chest:    { cat: 3, name: '開箱工程師', desc: '公司裡的箱子比想像中多。', how: '打開 8 個箱子', when: 'cnt.chest>=8', reward: { sp: 1 } },
  floors:   { cat: 3, name: '電梯常客', desc: '已經知道哪一台電梯比較快了。', how: '造訪 4 個樓層', when: 'cnt.floors>=4', reward: { items: { energy: 2 } } },
  look:     { cat: 3, name: '好奇心', desc: '連盆栽是塑膠的都發現了。', how: '調查 10 種不同的東西', when: 'cnt.look>=10', reward: { outfit: 'hero2' } },
  archive:  { cat: 3, name: '技術債考古學家', desc: '在機房深處，找到十年前的字跡。', how: '找到 DRAGON 的歷史資料', when: '+archive', reward: { exp: 30, title: 'archive' } },
  collect:  { cat: 3, name: '收藏家', desc: '抽屜裡開始有了故事。', how: '取得 2 種收藏寶物', when: 'cnt.col>=2', reward: { sp: 1 } },
  rare:     { cat: 3, name: '好設備帶你上天堂', desc: '風扇聲是工程師的浪漫。', how: '取得稀有以上的武器', when: 'cnt.rare>=1', reward: { money: 100 } },
  shop:     { cat: 2, name: '精打細算', desc: '知道回收商比垃圾桶更懂得珍惜。', how: '靠販售賺到 200 SP', when: 'cnt.sold>=200', reward: { items: { supply: 1 } } },
  bento:    { cat: 3, hidden: 1, name: '星期三的便當', desc: '有些關心，不會寫上名字。', how: '把神祕便當送到對的人手上', when: 'n4=done', reward: { items: { bento: 2 } } },
  clean:    { cat: 4, hidden: 1, name: '零事故上線', desc: '魔像倒下的時候，沒有人倒下。', how: '擊敗技術債魔像，且全程無人倒下', when: '+golemClean', reward: { sp: 1 } },
  dragon:   { cat: 4, name: '屠龍工程師', desc: '十四年的「暫時」，到今天為止。', how: '擊敗 DRAGON 核心', when: '+dragonDown', reward: { sp: 3, title: 'dragon' } },
  endA:     { cat: 4, hidden: 1, name: '真正的勇者', desc: '勇者從來不是一個人。', how: '達成結局 A', when: '+endA', reward: { title: 'hero' } },
  endB:     { cat: 4, hidden: 1, name: '技術救世主', desc: '系統沒有倒下，那你呢？', how: '達成結局 B', when: '+endB', reward: { title: 'savior' } },
  endC:     { cat: 4, hidden: 1, name: '反向升遷', desc: '往外走，也是一種往上走。', how: '達成結局 C', when: '+endC', reward: { title: 'free' } },
  endD:     { cat: 4, hidden: 1, name: '新任惡龍', desc: '你成為了當初討厭的那種大人。', how: '達成結局 D', when: '+endD', reward: { title: 'evil' } },
};
// 稱號：stat 是裝備時主角的小幅加成，沒有 stat 的純展示
const TITLES = {
  debugger: { name: 'Debug 大師', stat: { atk: 2 } }, hunter: { name: 'Bug 終結者', stat: { atk: 1, spd: 1 } }, fire: { name: '救火隊員', stat: { hp: 10 } },
  tested: { name: '測試過的人', stat: { def: 2 } }, coord: { name: '跨部門協調高手', stat: { mp: 8 } }, lunch: { name: '午休守護者', stat: { hp: 6, mp: 3 } },
  ontime: { name: '準時下班的人', stat: { spd: 3 } }, meeting: { name: '會議倖存者', stat: { def: 1, hp: 5 } }, noblame: { name: '不背鍋勇者', stat: { def: 3 } },
  archive: { name: '考古學家' }, dragon: { name: 'DRAGON 終結者', stat: { atk: 4 } }, hero: { name: '真正的勇者' }, savior: { name: '技術救世主' }, free: { name: '自由人' }, evil: { name: '新任惡龍' },
};
// 榮譽等級：成就數量＋劇情條件，不看角色等級
const RANKS = [
  { name: '實習菜鳥', need: 0, when: '' }, { name: '正式員工', need: 5, when: 'm3=done' }, { name: '資深專員', need: 11, when: 'm5=done' },
  { name: '部門菁英', need: 16, when: 'ch4_3=done' }, { name: '傳奇勇者', need: 20, when: '+dragonDown' },
];

const achIds = () => Object.keys(ACHIEVEMENTS);
const rankOf = () => { let i = 0; const n = Object.keys(G.ach).length; RANKS.forEach((r, k) => { if (n >= r.need && cond(r.when)) i = k; }); return i; };
const toasts = [];
// 檢查並發獎。解鎖紀錄與發獎同時寫入，所以不會重複領取
function checkAchievements() {
  for (const id of achIds()) {
    const a = ACHIEVEMENTS[id];
    if (G.ach[id] || !cond(a.when)) continue;
    const before = rankOf(), d = new Date();
    G.ach[id] = { ch: G.ch, date: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}` };
    const w = a.reward;
    if (w.sp) G.sp += w.sp;
    if (w.money) G.money += w.money;
    if (w.exp) all().forEach(m => { const u = gainExp(m, w.exp); if (u) toasts.push({ t: 0, cat: 0, head: 'LEVEL UP！', name: `${tr(actorName(m.id))} Lv ${u.to}`, desc: '', rew: '' }); });
    for (const k in w.items || {}) addItem(k, w.items[k]);
    if (w.outfit) G.outfits.push(w.outfit);
    toasts.push({ t: 0, cat: a.cat, head: '恭喜！獲得新成就！', name: a.name, desc: a.desc, rew: rewardText(w) });
    if (rankOf() > before) toasts.push({ t: 0, cat: 4, head: '榮譽等級提升！', name: RANKS[rankOf()].name, desc: '新的識別證還是同一張照片。', rew: '' });
  }
}
const rewardText = w => [w.exp && `EXP ${w.exp}`, w.sp && `技能點 ${w.sp}`, w.money && `${w.money} SP`, ...Object.entries(w.items || {}).map(([k, n]) => `${ITEMS[k].name}×${n}`), w.title && `稱號「${TITLES[w.title].name}」`, w.outfit && `服裝「${OUTFITS[w.outfit]}」`].filter(Boolean).map(tr).join(tr('、')); // 逐項翻譯，整串一起翻英文順序會錯
const OUTFITS = { hero: '藍襯衫', hero2: '黑色帽T' };
