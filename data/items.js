// 物品。改數值、加物品都在這裡。
// type：weapon 武器｜armor 防具｜acc 配件｜use 消耗品｜key 任務物品｜col 收藏｜mat 回收材料（任務物品與收藏不可使用、販售）
// r 稀有度 0～3；price 買價（賣價固定是一半，sell 可另訂）；who 限定角色；from 取得方式；stat 能力加成
// fx 裝備特效：skill { 技能: 倍率 }、resist [免疫狀態]、crit 會心率、mpRegen 每回合恢復 MP
// 消耗品效果：hp／mp 恢復量、all 全隊、cure [解除的狀態]、revive 復原比例、buf { stat, mul }、crit、reveal 分析、escape 逃離、perm 永久提升；only: 'battle' 只能戰鬥用、'field' 只能平時用
const RARITY = [['普通', '#ffffff'], ['優良', '#80f890'], ['稀有', '#78b8f8'], ['傳說', '#f8b840']];
const ITEM_TABS = [['weapon', '武器'], ['armor', '防具'], ['acc', '配件'], ['use', '消耗品'], ['key', '任務物品'], ['col', '收藏寶物'], ['mat', '回收材料']];
const MAX_STACK = 99, NEG = ['fatigue', 'distract', 'scape', 'lock', 'panic'];
const ITEMS = {
  // ── 武器
  kb0:       { name: '普通辦公鍵盤', type: 'weapon', r: 0, price: 60, stat: { atk: 1, matk: 1 }, desc: '公司配發，空白鍵有點卡。', from: '初始裝備' },
  checklist: { name: '測試清單', type: 'weapon', r: 0, price: 60, who: ['qa'], stat: { atk: 2 }, desc: '每一格都要打勾才算過。', from: '曉晴的初始裝備' },
  toolkit:   { name: '伺服器維護工具', type: 'weapon', r: 1, price: 260, who: ['ops'], stat: { atk: 3, def: 1 }, desc: '螺絲起子上刻著前一個主人的縮寫。', from: '老陳的初始裝備' },
  kb1:       { name: '機械式鍵盤', type: 'weapon', r: 1, price: 300, stat: { atk: 4, matk: 2 }, fx: { skill: { debug: 1.15 } }, desc: '敲起來整層樓都聽得見。', from: '資訊設備室、12F 寶箱' },
  tablet:    { name: '測試平板', type: 'weapon', r: 1, price: 320, who: ['qa'], stat: { atk: 4, matk: 2, mp: 6 }, fx: { skill: { press: 1.2 } }, desc: '螢幕裂了一角，但是很耐操。', from: '10F 寶箱' },
  laptop:    { name: '專業工程筆電', type: 'weapon', r: 2, price: 500, stat: { atk: 2, matk: 6, mp: 10 }, fx: { crit: .03 }, desc: '風扇聲像要起飛，但是真的很快。', from: '資訊設備室、B1 寶箱' },
  kb2:       { name: '電競機械鍵盤', type: 'weapon', r: 2, price: 650, stat: { atk: 8, matk: 2, spd: 2 }, fx: { crit: .05 }, desc: 'RGB 燈光讓攻擊力看起來更高。', from: '資訊設備室' },
  controller:{ name: '自動化控制器', type: 'weapon', r: 2, price: 900, stat: { atk: 7, matk: 7, spd: 3 }, fx: { mpRegen: 2 }, desc: '按一下，剩下的它會做完。', from: '第四章' },
  station:   { name: '高效能工作站', type: 'weapon', r: 2, price: 1200, stat: { atk: 4, matk: 12, mp: 15 }, desc: '開機的時候，整層樓的燈會暗一下。', from: '資訊設備室' },
  terminal:  { name: '程式除錯終端機', type: 'weapon', r: 2, price: 1500, stat: { atk: 9, matk: 10 }, fx: { skill: { burst: 1.2, sysref: 1.2 } }, desc: '黑底綠字，懂的人就懂。', from: '第五章' },
  dragonkit: { name: '龍脈核心開發套件', type: 'weapon', r: 3, price: 4000, stat: { atk: 15, matk: 18, mp: 30 }, fx: { crit: .1, skill: { overload: 1.3 } }, desc: 'DRAGON 第一行程式誕生的那套設備。', from: '神祕回收商（第七章）' },
  // ── 防具
  uniform:   { name: '一般員工服', type: 'armor', r: 0, price: 60, stat: { def: 1, mdef: 1 }, desc: '燙過一次，從此沒有再燙過。', from: '初始裝備' },
  hoodie:    { name: '新人帽T', type: 'armor', r: 0, price: 80, stat: { def: 2, mdef: 2 }, desc: '報到禮，胸前印著公司標誌。', from: '報到' },
  jacket:    { name: '防護工作外套', type: 'armor', r: 1, price: 250, stat: { def: 5, mdef: 2, hp: 10 }, desc: '口袋很多，每個都裝著轉接頭。', from: '資訊設備室' },
  esdsuit:   { name: '防靜電工程服', type: 'armor', r: 2, price: 450, stat: { def: 4, mdef: 7, hp: 15 }, fx: { resist: ['lock'] }, desc: '機房專用，靜電和錯誤都不容易沾上。', from: '資訊設備室、魔像寶箱' },
  backpack:  { name: '強化防護背包', type: 'armor', r: 2, price: 700, stat: { def: 8, mdef: 5, hp: 25 }, desc: '裡面有兩台筆電，正面挨打都不怕。', from: '第三章' },
  engcoat:   { name: '專業工程師外套', type: 'armor', r: 2, price: 1100, stat: { def: 9, mdef: 9, hp: 30 }, fx: { mpRegen: 1 }, desc: '穿上之後，別人會多聽你說兩句。', from: '第五章' },
  dragonsuit:{ name: '龍脈防護裝', type: 'armor', r: 3, price: 4000, stat: { def: 15, mdef: 15, hp: 60 }, fx: { resist: ['fatigue', 'lock'] }, desc: '用淘汰的 DRAGON 外殼縫製而成。', from: '神祕回收商（第七章）' },
  // ── 配件
  headset:   { name: '降噪耳機', type: 'acc', r: 1, price: 200, stat: { def: 1, mdef: 2 }, fx: { resist: ['distract'] }, desc: '戴上之後，誰都打斷不了你。', from: '資訊設備室、永遠修不完的 Bug' },
  watch:     { name: '智慧手錶', type: 'acc', r: 1, price: 300, stat: { hp: 15, spd: 3 }, desc: '每小時提醒你站起來一次。', from: '資訊設備室' },
  wrist:     { name: '人體工學滑鼠', type: 'acc', r: 1, price: 240, stat: { atk: 2, matk: 1, spd: 1 }, desc: '手腕不痛，出手更快。', from: '12F 寶箱' },
  strap:     { name: '防靜電手環', type: 'acc', r: 1, price: 240, stat: { mdef: 4 }, fx: { resist: ['lock'] }, desc: '進機房必備，摸到什麼都不怕。', from: 'B1 寶箱' },
  mug:       { name: '專業咖啡杯', type: 'acc', r: 2, price: 500, stat: { hp: 20 }, fx: { mpRegen: 2 }, desc: '杯底寫著「先喝完再說」。', from: '1F 隱藏寶箱、福利中心' },
  vip:       { name: '高階識別證', type: 'acc', r: 2, price: 600, stat: { hp: 30, mp: 15, def: 3, mdef: 3 }, desc: '刷下去，連電梯的聲音都不一樣。', from: '福利中心' },
  glasses:   { name: '開發者眼鏡', type: 'acc', r: 2, price: 800, stat: { matk: 5, mp: 10 }, fx: { crit: .03 }, desc: '看得見多餘的空白。', from: '福利中心' },
  stamp:     { name: 'QA 合格章', type: 'acc', r: 2, nosell: 1, stat: { atk: 3, def: 3, mdef: 3 }, fx: { resist: ['scape'] }, desc: '許姐傳下來的印章。有憑有據，不用背鍋。', from: 'QA 的最後一次測試' },
  legend:    { name: '傳說級員工徽章', type: 'acc', r: 3, nosell: 1, stat: { hp: 50, mp: 30, atk: 5, matk: 5 }, fx: { resist: ['fatigue', 'panic'] }, desc: '據說只發過一次，得獎人隔天就離職了。', from: '第六章' },
  // ── HP 恢復
  aid1:      { name: '小型急救包', type: 'use', price: 50, hp: 30, desc: '恢復一名隊友 30 點 HP。' },
  aid2:      { name: '標準急救包', type: 'use', price: 100, hp: 60, desc: '恢復一名隊友 60 點 HP。' },
  bento:     { name: '員工便當', type: 'use', price: 80, hp: 80, only: 'field', desc: '恢復一名隊友 80 點 HP。要坐下來慢慢吃。' },
  aid3:      { name: '高級醫療箱', type: 'use', price: 180, hp: 120, desc: '恢復一名隊友 120 點 HP。' },
  aidall:    { name: '全隊醫療箱', type: 'use', price: 220, hp: 40, all: 1, desc: '恢復全隊 40 點 HP。' },
  aidmod:    { name: '緊急醫療模組', type: 'use', price: 480, hp: 100, all: 1, desc: '恢復全隊 100 點 HP。' },
  // ── MP 恢復
  coffee:    { name: '美式咖啡', type: 'use', price: 30, mp: 15, desc: '恢復一名隊友 15 點 MP。' },
  espresso:  { name: '濃縮咖啡', type: 'use', price: 60, mp: 30, desc: '恢復一名隊友 30 點 MP。' },
  energy:    { name: '能量飲料', type: 'use', price: 100, mp: 50, desc: '恢復一名隊友 50 點 MP。' },
  focus:     { name: '專注力補給包', type: 'use', price: 170, mp: 80, desc: '恢復一名隊友 80 點 MP。' },
  supply:    { name: '全隊補給箱', type: 'use', price: 250, mp: 30, all: 1, desc: '恢復全隊 30 點 MP。' },
  // ── 狀態解除
  rest:      { name: '休息券', type: 'use', price: 80, cure: ['fatigue'], only: 'battle', desc: '解除疲勞。背面印著「不得轉讓」。' },
  potion:    { name: '專注力藥劑', type: 'use', price: 60, cure: ['distract'], only: 'battle', desc: '解除分心。' },
  proof:     { name: '文件證據', type: 'use', price: 50, cure: ['scape'], only: 'battle', desc: '解除背鍋。「我有寄信，這是截圖。」' },
  fixkit:    { name: '系統修復工具', type: 'use', price: 120, cure: ['lock'], only: 'battle', desc: '解除系統鎖定。' },
  tea:       { name: '冷靜咖啡', type: 'use', price: 70, cure: ['panic'], only: 'battle', desc: '解除混亂。' },
  fullkit:   { name: '全效修復套件', type: 'use', price: 400, cure: NEG, hp: 60, only: 'battle', desc: '解除所有負面狀態，並恢復 60 點 HP。' },
  mint:      { name: '緊急復原套件', type: 'use', price: 500, revive: .3, desc: '讓倒下的隊友恢復 30% HP。' },
  // ── 戰鬥輔助
  amp:       { name: '攻擊增幅器', type: 'use', price: 90, buf: { stat: 'atk', mul: 1.2 }, only: 'battle', desc: 'ATK 提升 20%，持續 3 回合。' },
  techmod:   { name: '技術強化模組', type: 'use', price: 90, buf: { stat: 'matk', mul: 1.2 }, only: 'battle', desc: 'MATK 提升 20%，持續 3 回合。' },
  guardprog: { name: '防護程式', type: 'use', price: 90, buf: { stat: 'def', mul: 1.2 }, only: 'battle', desc: 'DEF、MDEF 提升 20%，持續 3 回合。' },
  speedup:   { name: '速度加速器', type: 'use', price: 90, buf: { stat: 'spd', mul: 1.3 }, only: 'battle', desc: 'SPD 提升 30%，持續 3 回合。' },
  critmod:   { name: '暴擊強化模組', type: 'use', price: 120, buf: { stat: 'crit', mul: .15 }, only: 'battle', desc: '會心率提升 15%，持續 3 回合。' },
  chip:      { name: '敵人分析晶片', type: 'use', price: 60, reveal: 1, all: 1, only: 'battle', desc: '揭露全體敵人的 HP、弱點與耐性。' },
  escape:    { name: '緊急逃生卡', type: 'use', price: 150, escape: 1, all: 1, only: 'battle', desc: '保證離開一般戰鬥。「抱歉，我有個會。」' },
  // ── 永久提升（每件用一次就沒了）
  permhp:    { name: '健康檢查報告', type: 'use', r: 2, nosell: 1, perm: { hp: 5 }, only: 'field', desc: '永久提升 HP 上限 5 點。難得沒有紅字。' },
  permmp:    { name: '冥想課程券', type: 'use', r: 2, nosell: 1, perm: { mp: 5 }, only: 'field', desc: '永久提升 MP 上限 5 點。' },
  permmatk:  { name: '演算法筆記', type: 'use', r: 2, nosell: 1, perm: { matk: 2 }, only: 'field', desc: '永久提升 MATK 2 點。字跡很像阿哲。' },
  permspd:   { name: '舊跑鞋', type: 'use', r: 2, nosell: 1, perm: { spd: 2 }, only: 'field', desc: '永久提升 SPD 2 點。趕末班車的必需品。' },
  // ── 任務物品
  badge:     { name: '員工識別證', type: 'key', desc: '開啟辦公樓層門禁。你的照片拍得有點緊張。' },
  card:      { name: '機房門禁卡', type: 'key', desc: '可搭電梯前往 B1 機房。' },
  pass:      { name: '電梯通行卡', type: 'key', ride: 1, desc: '在這裡選用，就能直接前往已解鎖的樓層。' },
  lunchbox:  { name: '神祕便當', type: 'key', desc: '便利貼上寫著「B1，記得吃」。' },
  report:    { name: '泛黃的測試報告', type: 'key', desc: '許姐十年前的測試報告，蓋著「退回」。' },
  dawn:      { name: '破曉計畫殘檔', type: 'key', desc: '十年前被刪除的分支 dawn-release。' },
  blueprint: { name: 'DRAGON 架構圖', type: 'key', desc: '完整的系統架構，含那條「暫時」的規則。' },
  // ── 收藏寶物
  usb:       { name: '未知 USB', type: 'col', r: 2, desc: '貼著「不要插」的貼紙。背面寫著 13F。', from: 'B1 隱藏寶箱' },
  duck:      { name: '除錯小黃鴨', type: 'col', r: 1, desc: '對著它解釋程式，就會發現哪裡寫錯了。', from: '10F 隱藏寶箱' },
  photo:     { name: '創業合照', type: 'col', r: 1, desc: '十四年前的大廳，十一個人笑得很開心。', from: '12F 隱藏寶箱' },
  medal:     { name: '金牌員工獎章', type: 'col', r: 2, desc: '背面刻著：「感謝你這一年的假日」。', from: '第四章' },
  backup:    { name: 'DRAGON 原始備份', type: 'col', r: 3, desc: '第一版 DRAGON，只有兩百行，非常乾淨。', from: '第五章' },
  // ── 回收材料（怪物掉落，賣給商店換 SP）。keep：至少要留下的數量
  part:      { name: '普通電子零件', type: 'mat', sell: 10, desc: '拆下來的小零件，可以賣給商店。' },
  board:     { name: '損壞電路板', type: 'mat', sell: 25, desc: '雖然壞了，上面的金屬還有價值。' },
  datachip:  { name: '稀有資料晶片', type: 'mat', sell: 60, desc: '資料已經清空，晶片本身很搶手。' },
  cpu:       { name: '高級處理器', type: 'mat', sell: 120, desc: '上一代的旗艦，這一代的鑰匙圈。' },
  shard:     { name: 'DRAGON 核心碎片', type: 'mat', r: 3, sell: 200, keep: 3, desc: '微微發光的碎片。最終決戰需要 3 個，多的才能賣。' },
};
// 賣價：預設買價一半；0 表示不能賣
const sellPrice = id => { const it = ITEMS[id]; return it.nosell || it.type === 'key' || it.type === 'col' ? 0 : it.sell ?? Math.floor((it.price || 0) / 2); };
