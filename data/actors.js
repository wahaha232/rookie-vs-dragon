// 角色、技能、專精。想調整數值或加技能，改這裡就好。道具裝備在 data/items.js
const GROWTH = { maxLv: 20, need: lv => 100 + (lv - 1) * 50, // 升到下一級需要的 EXP
  stages: [[18, '傳奇工程師'], [14, '技術專家'], [9, '資深工程師'], [5, '獨立工程師'], [1, '職場菜鳥']],
  explore: 5, chest: 10, puzzle: 20 }; // 首次調查、首次開箱、解謎的 EXP
// skills：[學習等級, 技能]，等級節點 1／3／5／8／12／16。passive：被動技能
const ACTORS = {
  hero:   { name: '主角', title: '初級研發工程師', base: { hp: 100, mp: 30, atk: 10, def: 5, spd: 10, matk: 10, mdef: 5 }, grow: { hp: 10, mp: 5, atk: 2, def: 1, spd: 0, matk: 2, mdef: 1 }, equip: { weapon: 'kb0', armor: 'uniform' },
    passive: { name: '新人的好奇心', desc: '對分析過的敵人，傷害提升一成', scanned: 1.1 }, skills: [[1, 'debug'], [1, 'log'], [3, 'patch'], [5, 'burst'], [8, 'sysref'], [16, 'overload']] },
  qa:     { name: '林曉晴', title: 'QA 測試工程師', row: 1, base: { hp: 85, mp: 36, atk: 9, def: 4, spd: 13, matk: 8, mdef: 6 }, grow: { hp: 9, mp: 5, atk: 1.9, def: .9, spd: 0, matk: 1.7, mdef: 1.1 }, equip: { weapon: 'checklist', armor: 'uniform' },
    passive: { name: '凡事留底', desc: '每回合恢復 2 點專注力', mpRegen: 2 }, skills: [[1, 'scan'], [1, 'press'], [3, 'regress'], [5, 'verify'], [16, 'final']] },
  senior: { name: '阿哲', title: '資深研發工程師', base: { hp: 110, mp: 28, atk: 12, def: 6, spd: 8, matk: 10, mdef: 5 }, grow: { hp: 10, mp: 4, atk: 2.2, def: 1.1, spd: 0, matk: 1.8, mdef: 0.9 }, equip: { weapon: 'kb0', armor: 'uniform' },
    passive: { name: '踩過的坑', desc: '會心一擊率提升 10%', crit: .1 }, skills: [[1, 'review'], [3, 'shield'], [5, 'collapse'], [8, 'mentor'], [16, 'legacy']] },
  ops:    { name: '老陳', title: 'DevOps 工程師', base: { hp: 120, mp: 30, atk: 11, def: 7, spd: 9, matk: 9, mdef: 6 }, grow: { hp: 11, mp: 4, atk: 2, def: 1.2, spd: 0, matk: 1.8, mdef: 1 }, equip: { weapon: 'toolkit', armor: 'uniform' },
    passive: { name: '高可用性', desc: '每回合恢復 3% HP', hpRegen: .03 }, skills: [[1, 'reboot'], [3, 'git'], [5, 'deploy'], [8, 'alloc'], [16, 'global']] },
};

// 主角的四種專精。有寫 sp 的要花技能點學習（lv 需要等級、pre 前置技能），其餘升級自動學會；都可強化到 3 級，每次 1 SP
const SPECS = [
  { name: 'Debug 專精', desc: '單體傷害與終極爆發', skills: { debug: {}, burst: {}, overload: {} } },
  { name: '系統架構專精', desc: '看穿防禦、攻擊全體', skills: { log: {}, arch: { sp: 1, lv: 5, pre: 'log' }, sysref: {} } },
  { name: '團隊協作專精', desc: '恢復與強化隊友', skills: { patch: {}, doc: { sp: 1, lv: 3 }, standup: { sp: 1, lv: 8, pre: 'doc' } } },
  { name: '職場生存專精', desc: '削弱敵人、保護自己', skills: { confirm: { sp: 1 }, sayno: { sp: 1, lv: 3, pre: 'confirm' }, ontime: { sp: 1, lv: 8, pre: 'sayno' } } },
];
// kind：dmg 傷害｜heal 恢復 HP｜mp 恢復專注力｜cure 解除狀態｜buff 我方強化｜debuff 敵方弱化
// type 傷害類型：phys 物理（ATK 對 DEF）｜magic 魔法（MATK 對 MDEF），沒寫就是輔助技能；crit: false 可關閉會心一擊
// target：one｜all；st 附加狀態、cure 同時解除狀態、hits 連擊、pierce 無視防禦、reveal 揭露弱點、ult 終極技能（全螢幕特效）
// fx 動畫：code 程式碼、data 資料流、bolt 電流、pixel 像素爆炸、green 綠色資料流、shield 防護罩、scan 掃描線
const SKILLS = {
  // 主角
  debug:    { name: 'Debug 衝擊', type: 'phys', mp: 4, kind: 'dmg', target: 'one', pow: 1.8, fx: 'pixel', desc: '找出問題點，對單一敵人造成大傷害。' },
  burst:    { name: '程式碼爆擊', type: 'magic', mp: 10, kind: 'dmg', target: 'one', pow: 2.7, fx: 'code', desc: '一口氣寫完整段程式，對單一敵人造成極大傷害。' },
  overload: { name: '核心超載', type: 'magic', mp: 30, kind: 'dmg', target: 'all', pow: 3, fx: 'bolt', ult: 1, desc: '【終極】專注力全開，對全體敵人造成毀滅性傷害。' },
  log:      { name: 'Log 掃描', mp: 4, kind: 'debuff', target: 'one', stat: 'def', mul: .4, turns: 3, fx: 'scan', desc: '從紀錄裡看穿破綻，大幅降低單一敵人防禦力。' },
  arch:     { name: '架構分析', type: 'magic', mp: 7, kind: 'dmg', target: 'one', pow: 1.6, pierce: 1, fx: 'data', desc: '直指架構弱點，無視防禦攻擊單一敵人。' },
  sysref:   { name: '系統重構', type: 'magic', mp: 15, kind: 'dmg', target: 'all', pow: 1.9, fx: 'code', desc: '整個重寫，對全體敵人造成大傷害。' },
  patch:    { name: '程式修復', mp: 5, kind: 'heal', target: 'one', pow: 50, fx: 'green', desc: '先止血再說，恢復一名隊友 HP。' },
  doc:      { name: '文件紀錄', mp: 6, kind: 'buff', target: 'all', stat: 'def', mul: 1.6, turns: 3, fx: 'shield', desc: '留下完整紀錄，提升全隊防禦力。' },
  standup:  { name: '站立會議', mp: 8, kind: 'buff', target: 'all', stat: 'atk', mul: 1.35, turns: 3, fx: 'data', desc: '五分鐘對齊目標，提升全隊攻擊力。' },
  confirm:  { name: '需求確認', mp: 5, kind: 'debuff', target: 'all', stat: 'atk', mul: .7, turns: 3, fx: 'scan', desc: '釐清需求，降低全體敵人攻擊力。' },
  sayno:    { name: '婉轉拒絕', mp: 6, kind: 'debuff', target: 'one', stat: 'atk', mul: .6, turns: 2, st: 'distract', fx: 'shield', desc: '「目前人力不足」，削弱單一敵人並使其分心。' },
  ontime:   { name: '準時下班', mp: 12, kind: 'heal', target: 'all', pow: 45, cure: 1, fx: 'green', desc: '時間到就走，恢復全隊 HP 並解除負面狀態。' },
  // QA
  scan:     { name: 'Bug 掃描', type: 'phys', mp: 4, kind: 'dmg', target: 'one', pow: 1.2, pierce: 1, reveal: 1, fx: 'scan', desc: '無視防禦攻擊，並揭露單一敵人的 HP 與弱點。' },
  press:    { name: '壓力測試', type: 'phys', mp: 7, kind: 'dmg', target: 'one', pow: .9, hits: 3, fx: 'bolt', desc: '連續灌入流量，對單一敵人攻擊 3 次。' },
  regress:  { name: '回歸測試', mp: 7, kind: 'debuff', target: 'all', stat: 'atk', mul: .75, turns: 3, st: 'scape', fx: 'scan', desc: '舊問題一起查，降低全體敵人攻擊並使其更易受傷。' },
  verify:   { name: '品質驗證', mp: 6, kind: 'cure', target: 'all', fx: 'green', desc: '逐項確認，解除全隊負面狀態。' },
  final:    { name: '全面測試', type: 'magic', mp: 24, kind: 'dmg', target: 'all', pow: 2.3, st: 'scape', fx: 'pixel', ult: 1, desc: '【終極】最後一輪測試，重創全體敵人並使其更易受傷。' },
  // 阿哲
  review:   { name: 'Code Review', mp: 5, kind: 'debuff', target: 'one', stat: 'atk', mul: .55, turns: 3, fx: 'code', desc: '「這段誰寫的？」大幅降低單一敵人攻擊力。' },
  collapse: { name: '架構崩解', type: 'phys', mp: 12, kind: 'dmg', target: 'one', pow: 2.9, fx: 'pixel', desc: '知道從哪裡拆最快，對單一敵人造成極大傷害。' },
  shield:   { name: '技術屏障', mp: 8, kind: 'buff', target: 'all', stat: 'def', mul: 1.8, turns: 3, fx: 'shield', desc: '先接住例外，大幅提升全隊防禦力。' },
  mentor:   { name: '經驗傳承', mp: 8, kind: 'buff', target: 'all', stat: 'atk', mul: 1.4, turns: 3, fx: 'data', desc: '一句冷笑話，提升全隊攻擊力。' },
  legacy:   { name: 'Legacy Destroyer', type: 'phys', mp: 30, kind: 'dmg', target: 'all', pow: 3.1, fx: 'bolt', ult: 1, desc: '【終極】親手刪掉十年前的自己，重創全體敵人。' },
  // 老陳
  reboot:   { name: '系統重啟', mp: 7, kind: 'heal', target: 'one', pow: 70, fx: 'green', desc: '關掉再打開，恢復一名隊友大量 HP。' },
  git:      { name: 'Git 回滾', mp: 6, kind: 'heal', target: 'one', pow: 30, cure: 1, fx: 'green', desc: '回到穩定版本，恢復 HP 並解除負面狀態。' },
  deploy:   { name: '自動化部署', type: 'magic', mp: 9, kind: 'dmg', target: 'all', pow: 1, st: 'dot', fx: 'data', desc: '攻擊全體敵人，並在之後數回合持續造成傷害。' },
  alloc:    { name: '資源調度', mp: 10, kind: 'mp', target: 'all', pow: 15, fx: 'data', desc: '重新分配資源，恢復全隊專注力。' },
  global:   { name: '全域更新', mp: 28, kind: 'heal', target: 'all', pow: 120, cure: 1, stat: 'def', mul: 1.5, turns: 3, fx: 'shield', ult: 1, desc: '【終極】恢復全隊 HP、解除狀態並提升防禦力。' },
};
// 狀態：敵我共用。解除方式：回合結束、對應道具（data/items.js 的 cure）、解除類技能，戰鬥結束也會消失
const STATUS = {
  fatigue:  { name: '疲勞', turns: 3, color: '#a0a0c8', desc: '攻擊力與速度下降，每回合損失少量 HP' },
  distract: { name: '分心', turns: 2, color: '#f8d848', desc: '有時會無法行動' },
  scape:    { name: '背鍋', turns: 3, color: '#f08050', desc: '受到的傷害增加三成' },
  lock:     { name: '鎖定', turns: 2, color: '#c088f8', desc: '無法使用技能' },
  panic:    { name: '混亂', turns: 2, color: '#f870b0', desc: '有時會攻擊到自己人' },
  dot:      { name: '部署中', turns: 3, color: '#58c8f8', desc: '每回合持續受到傷害' },
};
