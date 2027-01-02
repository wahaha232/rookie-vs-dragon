// 商店。stock：[物品, 庫存（0＝不限）, 解鎖條件]；when 商店開放條件；貨幣只有 SP（薪資點數）
const SHOPS = {
  store:   { name: '員工便利商店', clerk: '店員 小涼', place: '1F 大廳', when: '', hi: '歡迎光臨！今天的便當，還有兩個是熱的。',
    stock: [['aid1', 0], ['coffee', 0], ['bento', 0], ['espresso', 0, 'm1=done'], ['aid2', 0, 'm3=done'], ['energy', 0, 'm4=done'], ['aid3', 10, 'm5=done'], ['aidall', 5, 'm5=done'], ['focus', 10, 'ch>=3'], ['supply', 5, 'ch>=2'], ['aidmod', 5, 'ch>=4']] },
  gear:    { name: '資訊設備室', clerk: '設備管理員 阿豪', place: '1F 大廳', when: '+badge', hi: '要領新設備？先填三張單。……開玩笑的，付 SP 就好。',
    stock: [['kb1', 2], ['jacket', 2], ['headset', 2], ['laptop', 1, 'm3=done'], ['watch', 2, 'm3=done'], ['esdsuit', 2, 'm4=done'], ['kb2', 1, 'm5=done'], ['station', 1, 'ch>=3'], ['backpack', 2, 'ch>=3'], ['engcoat', 2, 'ch>=5'], ['part', 0, 'ch>=5'], ['board', 0, 'ch>=5'], ['datachip', 0, 'ch>=5']], prices: { part: 20, board: 50, datachip: 120 } }, // 強化材料：打折後仍要高於賣價
  admin:   { name: '行政用品室', clerk: '行政 趙姐', place: '3F 行政總務部', when: 'ch>=2', hi: '要什麼自己拿，拿了要登記，登記了要還。',
    stock: [['proof', 0], ['potion', 0], ['rest', 10], ['tea', 0], ['fixkit', 10], ['escape', 5], ['chip', 0], ['pass', 1, 'ch>=3']], prices: { pass: 200 } },
  welfare: { name: '員工福利中心', clerk: '人資主管 彭麗華', place: '2F 人資部', when: 'ch>=3', hi: '依照規定，每人限購。依照規定，不能退換。',
    stock: [['mug', 1], ['vip', 1, 'rank>=2'], ['glasses', 1, 'ch2_3=done'], ['fullkit', 3], ['mint', 3], ['permhp', 1], ['permmp', 1]], prices: { permhp: 600, permmp: 600 } },
  recycle: { name: '神祕回收商', clerk: '？？？', place: 'B1 機房角落', when: 'cnt.col>=2 | ch>=5', hi: '噓。……你也喜歡收集別人不要的東西？',
    stock: [['proof', 0], ['rest', 5], ['potion', 0], ['chip', 0], ['amp', 5], ['techmod', 5], ['guardprog', 5], ['escape', 2], ['mint', 1], ['permmatk', 1], ['terminal', 1, 'ch>=5'], ['dragonkit', 1, 'ch>=7'], ['dragonsuit', 1, 'ch>=7']], prices: { permmatk: 600 } },
};
// 員工折扣：條件成立後全部商店打折
const DISCOUNT = { when: 'n1=done', rate: .8, text: '員工團購折扣 8 折' };
const START_MONEY = 300;
// 薪資：每筆只發一次。join 由人資報到時發，其餘在章節進行到該天時發
const PAYDAYS = { join: [0, 300, '入職補助'], d30: [30, 500, '第 30 天薪資'], d60: [60, 600, '第 60 天薪資'], d90: [90, 800, '第 90 天薪資'] };
const BOSS_BONUS = 300;
