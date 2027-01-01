// 不開瀏覽器載入真正的遊戲程式（main.js 除外），回傳 eval 函式
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
module.exports = (...more) => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), store = {};
  const files = [...html.matchAll(/^  '([\w./]+\.js)',$/gm)].map(m => m[1]).filter(f => f !== 'js/main.js');
  const ctx = vm.createContext({ console, setImmediate, setTimeout, clearTimeout, assert, process, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }, document: {} });
  for (const f of [...files, ...more]) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  return src => vm.runInContext(src, ctx);
};
