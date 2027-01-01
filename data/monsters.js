// 怪物。lv 用來遞減 EXP（等級高太多就拿得少）。drop：[[物品, 機率]]。moves：w 權重、pow 倍率、all 打全隊、st 附加狀態、guard 自己防禦、heal 自我恢復比例、charge 蓄力
//   every: n 每 n 回合必用；below: 血量低於比例時必用一次；ai：「分析」時顯示的行動模式
// map：地圖上的移動性格 { ai: wander 只在座位附近晃／patrol 沿走廊直線巡邏／chase 平常待機，發現玩家就追, spd 每秒格數, range 離出生點最遠幾格, see 偵測距離 }
// def／mdef 物理／魔法防禦；res 傷害倍率 { phys, magic }：0.5 耐性、1.5 弱點、0 免疫（沒寫就是 1）；weak：特別怕的技能，固定 1.5 倍，不再乘 res
// moves 裡 m: 1 表示魔法攻擊（打 MDEF），沒寫是物理
// par：只走主線時遇到這個 Boss 的等級；主角每高一級，Boss 的 HP 多一成
// phases：Boss 階段 { at 血量比例, line 台詞, atk 攻擊倍率, weak／res 新弱點, moves 新招式 }
const MONSTERS = {
  bug:   { about: '沒有人處理的小錯誤黏成一團。數量比想像中多。', name: 'Bug 史萊姆', lv: 1, hp: 34, atk: 15, def: 3, mdef: 2, res: {}, spd: 7, exp: 12, weak: 'debug', drop: [['part', .7], ['aid1', .2]], map: { ai: 'wander', spd: 1.4, range: 2 }, ai: '平常只會亂撞，受傷後會躲回快取裡防禦。',
    moves: [{ t: '撲了過來', w: 4, pow: 1 }, { t: '觸發了無法重現的錯誤', m: 1, w: 1, pow: .8, st: 'distract' }, { t: '躲回快取裡', below: .4, guard: 1 }] },
  popup: { about: '一直跳出來的錯誤訊息，其實很怕別人真的讀它。', name: '錯誤視窗怪', lv: 2, hp: 52, atk: 18, def: 5, mdef: 11, res: { phys: 1.5, magic: .5 }, spd: 8, exp: 18, weak: 'log', drop: [['board', .6], ['potion', .25]], map: { ai: 'patrol', spd: 2, range: 9 }, ai: '每三回合就跳出滿版警告，讓全隊分心。',
    moves: [{ t: '跳出警告', w: 3, pow: 1 }, { t: '要求你按下「確定」', w: 1, pow: 1.3 }, { t: '跳出滿版警告', m: 1, every: 3, pow: .6, all: 1, st: 'distract' }] },
  merge: { about: '兩個人同時改了同一行，誰也不讓誰。', name: 'Merge Conflict 幽靈', lv: 3, hp: 62, atk: 21, def: 5, mdef: 5, res: {}, spd: 14, exp: 24, weak: 'press', drop: [['board', .5], ['proof', .25], ['datachip', .2]], map: { ai: 'chase', spd: 3.4, see: 5, range: 7 }, ai: '速度快，喜歡把責任推給別人，讓人背鍋。',
    moves: [{ t: '把兩邊的程式碼攪在一起', w: 3, pow: 1 }, { t: '說：「是你覆蓋我的」', m: 1, w: 2, pow: .7, st: 'scape' }, { t: '製造滿地衝突標記', m: 1, w: 1, pow: .7, all: 1 }] },
  clock: { about: '時間到了就會響。沒有人記得是誰設定的。', name: 'Deadline 時鐘怪', lv: 4, hp: 88, atk: 21, def: 4, mdef: 12, res: { magic: .5 }, spd: 11, exp: 32, weak: 'confirm', drop: [['datachip', .5], ['rest', .25], ['cpu', .1]], map: { ai: 'chase', spd: 4.4, see: 6, range: 8 }, ai: '倒數三回合後發動重擊，記得在那之前防禦。',
    moves: [{ t: '滴答作響地逼近', w: 3, pow: 1 }, { t: '要求大家今晚留下來', w: 1, pow: .6, st: 'fatigue' }, { t: '鈴聲大作：「時間到！」', every: 4, pow: 1.9 }] },

  // 第二章以後才出現（from：首次登場章節，之後依章節變強）
  mail:  { about: '「請見附件」。附件裡寫著「請見前信」。', name: '未讀郵件怪', from: 2, lv: 7, hp: 92, atk: 28, def: 6, mdef: 10, res: {}, spd: 13, exp: 34, weak: 'doc', drop: [['part', .6], ['coffee', .3], ['proof', .2]], map: { ai: 'patrol', spd: 2.6, range: 9 }, ai: '會副本給所有人，同時打擊全隊。',
    moves: [{ t: '寄出急件', w: 3, pow: 1 }, { t: '按下「全部回覆」', m: 1, every: 3, pow: .7, all: 1 }, { t: '說：「如信所示」', m: 1, w: 1, pow: .8, st: 'scape' }] },
  memo:  { about: '寫著「急」的便條紙。背面寫著「不急」。', name: '便條紙幽魂', from: 2, lv: 6, hp: 74, atk: 26, def: 4, mdef: 6, res: { phys: .5, magic: 1.5 }, spd: 16, exp: 30, weak: 'confirm', drop: [['part', .7], ['potion', .25]], map: { ai: 'wander', spd: 1.8, range: 3 }, ai: '紙很薄，物理攻擊會被它飄開。',
    moves: [{ t: '貼上你的額頭', w: 3, pow: .9 }, { t: '寫上新的待辦事項', m: 1, w: 2, pow: .8, st: 'distract' }] },
  meeting: { about: '八隻手，每一隻都在做筆記，沒有一份相同。', name: '會議章魚', from: 3, lv: 9, hp: 150, atk: 32, def: 9, mdef: 9, res: {}, spd: 9, exp: 46, weak: 'standup', drop: [['board', .6], ['datachip', .3], ['rest', .2]], map: { ai: 'chase', spd: 2.8, see: 5, range: 7 }, ai: '抓住人就不放，打久了全隊都會疲勞。',
    moves: [{ t: '用觸手把大家留下來', w: 3, pow: .9, st: 'fatigue' }, { t: '說：「再補充一點」', w: 2, pow: 1.1 }, { t: '宣布延長半小時', m: 1, every: 4, pow: .8, all: 1 }] },

  // ── Boss（固定劇情觸發）
  debt:  { about: '「之後再改」堆了十幾年，終於站了起來。', name: '技術債魔像', lv: 6, hp: 330, atk: 26, def: 10, mdef: 5, res: { phys: .5, magic: 1.5 }, spd: 9, exp: 150, drop: [['shard', 1]], weak: 'burst', boss: 1, par: 4, ai: '「蓄力」之後會連本帶利打全隊，看到就先防禦。',
    moves: [{ t: '揮下十年份的舊設備', w: 4, pow: 1 }, { t: '灑出寫滿 TODO 的便利貼', w: 2, pow: .65, all: 1 }, { t: '開始累積技術債的利息……', every: 4, charge: 1 }],
    big: { t: '連本帶利，一次討回！', pow: 1.7, all: 1 },
    phases: [
      { at: .65, line: '便利貼一張張掉落，露出更舊的一層：「已知問題，不影響展示」', moves: [{ t: '揮下十年份的舊設備', w: 3, pow: 1 }, { t: '翻出沒有人認領的舊帳', m: 1, w: 2, pow: .8, st: 'scape' }, { t: '用膠帶補住裂縫', w: 1, heal: .04 }, { t: '開始累積技術債的利息……', every: 4, charge: 1 }] },
      { at: .3, atk: 1.15, res: { phys: 1.5, magic: 1.5 }, line: '魔像的核心露了出來，上面刻著：「暫時先這樣」', moves: [{ t: '不顧一切地砸下來', w: 3, pow: 1.1 }, { t: '散發出陳年的疲憊', m: 1, w: 2, pow: .5, all: 1, st: 'fatigue' }, { t: '開始累積技術債的利息……', every: 3, charge: 1 }] },
    ] },
  // 第二章以後
  morph:  { about: '每次看到它，都和上次講的不太一樣。', name: '需求變色龍', ch: 2, lv: 8, hp: 640, atk: 32, def: 11, mdef: 11, res: {}, spd: 12, exp: 160, drop: [['shard', 1], ['cpu', .5]], weak: 'confirm', boss: 1, par: 6, ai: '每個階段弱點都會改變。', moves: [{ t: '換了一種說法', w: 3, pow: 1 }, { t: '說：「很簡單，改一下就好」', m: 1, w: 2, pow: .7, all: 1, st: 'fatigue' }, { t: '深吸一口氣，準備全部推翻……', every: 4, charge: 1 }], big: { t: '「還是改回第一版好了！」', pow: 1.7, all: 1 }, phases: [{ at: .6, weak: 'log', line: '它變了顏色：「跟上次講的有一點點不一樣。」' }, { at: .3, weak: 'debug', atk: 1.1, line: '它又變了顏色：「其實我們也還沒決定。」' }] },
  hydra:  { about: '修好一個又長出兩個，因為根還在。', name: 'Bug 九頭蛇', ch: 3, lv: 10, hp: 1200, atk: 36, def: 10, mdef: 14, res: { phys: 1.5 }, spd: 11, exp: 170, drop: [['shard', 1], ['cpu', .5]], weak: 'regress', boss: 1, par: 8, ai: '會長出新的頭恢復 HP，要連續攻擊壓制。', moves: [{ t: '九個頭輪流咬過來', w: 3, pow: .7, all: 1 }, { t: '咬住不放', w: 3, pow: 1.1 }, { t: '長出一個新的頭', every: 4, heal: .05 }], phases: [{ at: .5, atk: 1.1, line: '「修好了！又壞了！」斷掉的頭同時長了回來。' }, { at: .2, line: '九個頭終於看向同一個方向：它們都來自同一條規則。' }] },
  reaper: { about: '它手上的日期，永遠比你記得的早一天。', name: 'Deadline 收割者', ch: 4, lv: 12, hp: 1180, atk: 41, def: 14, mdef: 12, res: {}, spd: 13, exp: 180, drop: [['shard', 1], ['cpu', .5]], weak: 'sayno', boss: 1, par: 9, ai: '倒數歸零時收割全隊，用婉轉拒絕可以拖住它。', moves: [{ t: '揮動寫著日期的鐮刀', w: 3, pow: 1 }, { t: '低聲說：「別人都做得到」', w: 2, pow: .6, st: 'scape' }, { t: '舉起鐮刀，開始倒數……', every: 4, charge: 1 }], big: { t: '「期限到了。」', pow: 1.9, all: 1 }, phases: [{ at: .5, atk: 1.1, line: '日曆被撕掉一頁：「提前一週。」' }, { at: .25, atk: 1.15, line: '日曆只剩最後一頁：「今天。」' }] },
  blame:  { about: '會變成任何人的臉，就是不會變成自己的。', name: '推卸責任變形怪', ch: 5, lv: 14, hp: 1380, atk: 45, def: 12, mdef: 18, res: { magic: .5 }, spd: 14, exp: 190, drop: [['shard', 1], ['cpu', .5]], weak: 'doc', boss: 1, par: 10, ai: '不斷讓人背鍋，記得解除狀態。', moves: [{ t: '指著你：「我有寄信給你喔」', w: 3, pow: .9, st: 'scape' }, { t: '換上熟悉的臉', w: 2, pow: .9, m: 1, st: 'panic' }, { t: '躲到別人身後', w: 1, guard: 1 }], phases: [{ at: .5, line: '它換成王經理的臉：「我也是為了大家好。」' }, { at: .2, atk: 1.15, line: '面具掉光了，它開始害怕。' }] },
  alarm:  { about: '所有警報都標示「嚴重」，於是沒有一個嚴重。', name: '雪崩警報巨獸', ch: 6, lv: 16, hp: 1650, atk: 50, def: 18, mdef: 12, res: { phys: .5 }, spd: 15, exp: 200, drop: [['shard', 1], ['cpu', .5]], weak: 'deploy', boss: 1, par: 12, ai: '警報會讓全隊分心，先隔離再處理。', moves: [{ t: '三百個警報一起響', m: 1, w: 3, pow: .7, all: 1, st: 'distract' }, { t: '切斷一條線路', w: 2, pow: 1.1, st: 'lock' }, { t: '警報聲越來越密……', every: 4, charge: 1 }], big: { t: '雪崩！', pow: 1.8, all: 1 }, phases: [{ at: .5, atk: 1.1, line: '備援也亮起紅燈。' }, { at: .25, line: '警報一個接一個停了，只剩最大聲的那個。' }] },
  dragon: { about: '十四年份沒有人做的決定，聚成了一條龍。', name: 'DRAGON 核心', ch: 7, lv: 19, hp: 2400, atk: 56, def: 22, mdef: 22, res: { phys: .5, magic: .5 }, spd: 16, exp: 300, drop: [['shard', 1], ['cpu', .5]], weak: 'burst', boss: 1, par: 13, ai: '三個階段：自動預設、歷史包袱、無人負責。', moves: [{ t: '套用預設值', w: 3, pow: 1 }, { t: '將逾期事項全部結案', m: 1, w: 2, pow: .7, all: 1 }, { t: '讀取十四年份的紀錄……', every: 4, charge: 1 }], big: { t: '「逾期未決。自動執行。」', pow: 1.8, all: 1 }, phases: [
    { at: .66, weak: 'sysref', line: '「第二階段：歷史包袱。這些，都是你們留下的。」', moves: [{ t: '翻出陳年的註解', w: 3, pow: 1, st: 'fatigue' }, { t: '把歷史全部倒出來', m: 1, w: 2, pow: .8, all: 1 }, { t: '讀取十四年份的紀錄……', every: 4, charge: 1 }] },
    { at: .33, atk: 1.15, weak: 'standup', res: {}, line: '「第三階段：無人負責。告訴我，這是誰的工作？」', moves: [{ t: '問：「誰負責？」', m: 1, w: 3, pow: .9, all: 1, st: 'scape' }, { t: '收回所有人的權限', w: 2, pow: 1, all: 1, m: 1, st: 'lock' }, { t: '讀取十四年份的紀錄……', every: 3, charge: 1 }] }] },
  ghost:  { about: '深夜還亮著的那盞燈，坐著一個很像你的人。', name: '加班幽靈', ch: 6, lv: 17, hp: 1500, atk: 52, def: 8, mdef: 8, res: { phys: 0 }, spd: 18, exp: 200, drop: [['shard', 1], ['cpu', .5]], weak: 'ontime', boss: 1, par: 15, ai: '長得跟你一模一樣。', moves: [{ t: '說：「再一下就好」', w: 3, pow: 1, st: 'fatigue' }, { t: '打開另一個分頁', w: 2, pow: 1.3 }], phases: [{ at: .4, line: '它抬起頭，黑眼圈跟你的一樣深：「你也還沒走啊。」' }] },
};
