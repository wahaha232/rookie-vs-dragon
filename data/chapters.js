// 七章主線大綱。台詞在 script/ch1.js ～ ch7.js，任務在 data/quests.js
const SPEAKERS = { unknown: '？？？', dragon: 'DRAGON', clerk: '店員 小涼', gearman: '設備管理員 阿豪', recycler: '？？？' };
const CHAPTERS = [
  { no: 1, title: '新人報到', days: [1, 1], quests: ['m1', 'm2', 'm3', 'm4', 'm5'], boss: 'debt', playable: true, summary: '報到、認識同事、修好第一個 Bug，並在機房發現 DRAGON 會自己做決定，還把「維護者」指派給了今天報到的主角。' },
  { no: 2, title: '消失的需求文件', days: [2, 14], quests: ['ch2_1', 'ch2_2', 'ch2_3'], boss: 'morph', summary: '規格書裡有兩條互相矛盾的需求。追查七個版本之後發現，改掉需求的不是人，而是沒有人決定的那三十天。' },
  { no: 3, title: 'Bug 地獄', days: [15, 30], quests: ['ch3_1', 'ch3_2', 'ch3_3'], boss: 'hydra', summary: '一夜之間冒出 312 個錯誤，全都來自同一條規則。十年前的備份裡，藏著「破曉計畫」這個名字。' },
  { no: 4, title: '跨部門戰爭', days: [31, 45], quests: ['ch4_1', 'ch4_2', 'ch4_3'], boss: 'reaper', summary: '兩週要做完六週的工作。主角第一次負責分配人力，決定誰做什麼、砍掉什麼、跟誰說不。' },
  { no: 5, title: '老鳥的秘密', days: [46, 60], quests: ['ch5_1', 'ch5_2', 'ch5_3'], boss: 'blame', summary: '十年前的重構失敗不是技術問題。上線被提前、報告被退回、回滾程式被刪，最後由一個人背下全部責任。' },
  { no: 6, title: '公司危機', days: [61, 80], quests: ['ch6_1', 'ch6_2', 'ch6_3'], boss: 'alarm', summary: '季末結算，DRAGON 一次替所有人做完了決定。十九個小時內，必須在有限的人力裡把公司救回來。' },
  { no: 7, title: '職場勇者傳', days: [81, 90], quests: ['ch7_1', 'ch7_2'], boss: 'dragon', summary: '要拿掉那條規則，就得有人重新面對三千零六件沒有做的決定。最後的選擇，由一路走來的你決定。' },
];

// 依一路上的選擇決定結局。傾向 lean：team 團隊、solo 獨自承擔、self 守住自己、power 追求權力
const ENDINGS = {
  A: { title: '真正的勇者', need: '團隊傾向最高，且至少 3 位角色信任度達 3' },
  B: { title: '技術救世主', need: '獨自承擔傾向最高；或團隊傾向最高但信任不足' },
  C: { title: '下一站人生', need: '守住自己的傾向高於團隊，且為最高' },
  D: { title: '新任惡龍', need: '追求權力的傾向高於團隊，且為最高' },
};
const LEAN_WEIGHT = { team: 1, self: 1, power: 1.5, solo: 2 }; // 「獨自承擔」「追求權力」的選項比較少，權重較高才公平
function endingOf(g) {
  const v = k => (g.lean[k] || 0) * LEAN_WEIGHT[k], top = Math.max(...['team', 'solo', 'self', 'power'].map(v));
  if (v('power') === top && top > v('team')) return 'D';
  if (v('self') === top && top > v('team')) return 'C';
  if (v('team') === top && Object.values(g.rel).filter(n => n >= 3).length >= 3) return 'A';
  return 'B';
}
