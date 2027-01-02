// 商店：購買、販售、數量確認、庫存
const discount = () => cond(DISCOUNT.when) ? DISCOUNT.rate : 1;
const buyPrice = (shop, id) => Math.ceil(((SHOPS[shop].prices || {})[id] ?? ITEMS[id].price) * discount());
const stockLeft = (shop, [id, qty]) => qty ? qty - ((G.stock[shop] || {})[id] || 0) : Infinity;
const canSell = id => sellPrice(id) > 0 ? (G.items[id] || 0) - (ITEMS[id].keep || 0) : 0;

// 交易本體（不含畫面），回傳是否成功
function buy(shop, id, n) {
  const row = SHOPS[shop].stock.find(s => s[0] === id), cost = buyPrice(shop, id) * n;
  if (!row || !Number.isInteger(n) || n < 1 || !cond(row[2]) || n > stockLeft(shop, row) || cost > G.money || (G.items[id] || 0) + n > MAX_STACK) return false;
  G.money -= cost;
  (G.stock[shop] ||= {})[id] = (G.stock[shop][id] || 0) + n;
  addItem(id, n);
  return true;
}
function sell(id, n) {
  if (!Number.isInteger(n) || n < 1 || n > canSell(id)) return false;
  addItem(id, -n);
  G.money += sellPrice(id) * n;
  bump('cnt', 'sold', sellPrice(id) * n);
  return true;
}
function pay(id) {
  if (G.paid[id]) return 0;
  G.paid[id] = 1; G.money += PAYDAYS[id][1];
  return PAYDAYS[id][1];
}

// 選數量：左右 ±1、上下 ±10；回傳 0 表示取消
function askCount(name, max, price, sign) {
  return new Promise(res => {
    let n = 1;
    const close = addUI({
      click(x, y) { this.key(y > 138 && y < 168 ? (x < 240 ? 'left' : 'right') : 'ok'); },
      key(k) {
        n = Math.max(1, Math.min(max, n + ({ right: 1, left: -1, up: 10, down: -10 }[k] || 0)));
        if (k === 'ok' || k === 'no') { close(); res(k === 'ok' ? n : 0); }
      },
      draw() {
        win(110, 110, 260, 120);
        textC(name, 240, 120, '#f8d848'); textC(`◄  ${n}  ►`, 240, 144, '#fff');
        text('合計', 130, 170, '#a0c8f8'); textR(`${price * n} SP`, 350, 170);
        text(sign < 0 ? '購買後剩餘' : '販售後持有', 130, 192, '#a0c8f8'); textR(`${G.money + sign * price * n} SP`, 350, 192, '#80f890');
      },
    });
  });
}

async function openShop(id) {
  const s = SHOPS[id];
  if (!anyCond(s.when)) return tell('現在沒有營業。');
  await say(s.clerk, s.hi);
  const head = panel(() => {
    win(8, 8, 200, 92); text(s.name, 22, 18, '#f8d848'); text(s.clerk, 22, 40, '#a0c8f8');
    text(`持有 ${G.money} SP`, 22, 62); if (discount() < 1) { win(216, 8, 256, 30); text(DISCOUNT.text, 230, 14, '#80f890'); }
  });
  for (let i = 0; i >= 0;) {
    i = await list({ x: 8, y: 106, w: 120, idx: i, items: id === 'gear' ? ['購買', '販售', '強化', '離開'] : ['購買', '販售', '離開'] });
    if (i === 0) await buyMenu(id);
    if (i === 1) await sellMenu();
    if (i === 2 && id === 'gear') { await enhanceMenu(); continue; }
    if (i >= 2) break;
  }
  head();
  await say(s.clerk, '謝謝惠顧。');
}
async function buyMenu(shop) {
  for (let i = 0; ;) {
    const ref = {}, rows = SHOPS[shop].stock, open = x => cond(x[2]);
    const off = panel(() => { if (ref.row && open(ref.row)) { itemInfo(ref.row[0]); compareGear(ref.row[0]); } else if (ref.row) { win(8, 262, 464, 40); text('商品尚未開放，隨著工作進展會陸續上架。', 24, 272, '#a0a0c8'); } });
    i = await list({ x: 216, y: 42, w: 256, rows: 7, idx: i, title: '購買', onMove: k => { ref.row = rows[k]; },
      items: rows.map(x => { const left = stockLeft(shop, x); return open(x) ? { t: ITEMS[x[0]].name, r: left < 1 ? '售完' : buyPrice(shop, x[0]), icon: itemIcon(x[0]), dim: left < 1 || buyPrice(shop, x[0]) > G.money } : { t: '？？？？', r: '未開放', off: 1 }; }) });
    off();
    if (i < 0) return;
    const [id] = rows[i], price = buyPrice(shop, id), left = stockLeft(shop, rows[i]);
    if (left < 1) { await tell('這個商品已經賣完了。'); continue; }
    if (price > G.money) { await tell(`SP 不足。還差 ${price - G.money} SP。`); continue; }
    const max = Math.min(left, Math.floor(G.money / price), MAX_STACK - (G.items[id] || 0));
    if (max < 1) { await tell('身上放不下更多了。'); continue; }
    const n = await askCount(ITEMS[id].name, max, price, -1);
    if (n && buy(shop, id, n)) await tell(`買了「${ITEMS[id].name}」×${n}！${ITEMS[id].stat ? '\n記得到選單的「裝備」換上。' : ''}`);
  }
}
// 裝備強化：最多 3 級，花 SP 與回收材料。同名裝備共用等級
const upCost = id => { const n = (G.up[id] || 0) + 1, r = ITEMS[id].r; return { sp: 80 * n * (r + 1), items: [['part', 2 * n], ...(n + r >= 2 ? [['board', n]] : []), ...(n === 3 ? [['datachip', 1]] : [])] }; };
function enhance(id) {
  const c = upCost(id);
  if ((G.up[id] || 0) >= 3 || G.money < c.sp || c.items.some(([k, n]) => (G.items[k] || 0) < n)) return false;
  G.money -= c.sp; for (const [k, n] of c.items) addItem(k, -n);
  G.up[id] = (G.up[id] || 0) + 1;
  return true;
}
async function enhanceMenu() {
  for (let i = 0; ;) {
    const ids = [...new Set([...itemList('weapon', 'armor', 'acc'), ...all().flatMap(m => SLOTS.map(s => m[s]))])].filter(k => k && UP_STATS.some(s => ITEMS[k].stat[s])), ref = {};
    const off = panel(() => { itemInfo(ref.id); const c = upCost(ref.id); win(8, 218, 464, 40); fitText((G.up[ref.id] || 0) >= 3 ? '已經強化到最高' : `${tr('費用')}：${c.sp} SP、` + c.items.map(([k, n]) => `${tr(ITEMS[k].name)} ${G.items[k] || 0}/${n}`).join('、'), 22, 228, 436, '#f8b070'); });
    i = await list({ x: 216, y: 42, w: 256, rows: 6, idx: i, title: '強化', onMove: k => { ref.id = ids[k]; }, items: ids.map(id => ({ t: ITEMS[id].name, r: '+' + (G.up[id] || 0), icon: itemIcon(id) })) });
    off();
    if (i < 0) return;
    if ((G.up[ids[i]] || 0) >= 3) { await tell('這件裝備已經強化到最高了。'); continue; }
    if (enhance(ids[i])) { sfx('level'); bump('cnt', 'up'); await tell(`「${ITEMS[ids[i]].name}」強化到 +${G.up[ids[i]]} 了！`); } else await tell('SP 或材料不足。打倒怪物可以撿到材料。');
  }
}
async function sellMenu() {
  for (let i = 0; ;) {
    const ids = Object.keys(ITEMS).filter(id => G.items[id] && !['key', 'col'].includes(ITEMS[id].type)), ref = {};
    if (!ids.length) return tell('沒有可以賣的東西。');
    const off = panel(() => itemInfo(ref.id));
    i = await list({ x: 216, y: 42, w: 256, rows: 7, idx: i, title: '販售', onMove: k => { ref.id = ids[k]; }, items: ids.map(id => ({ t: `${ITEMS[id].name}×${G.items[id]}`, r: canSell(id) > 0 ? sellPrice(id) : '不可售', icon: itemIcon(id), dim: canSell(id) < 1 })) });
    off();
    if (i < 0) return;
    const id = ids[i], max = canSell(id);
    if (max < 1) { await tell(ITEMS[id].keep ? `這是主線需要的材料，至少要留下 ${ITEMS[id].keep} 個。` : '這個不能賣。'); continue; }
    const n = await askCount(ITEMS[id].name, max, sellPrice(id), 1);
    if (n && sell(id, n)) await tell(`賣出「${ITEMS[id].name}」×${n}，獲得 ${sellPrice(id) * n} SP。`);
  }
}
