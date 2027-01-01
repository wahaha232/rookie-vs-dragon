// node tools/build.js → dist/（靜態網站）與 office-hero-saga-web.zip（itch.io 用，根目錄就是 index.html）。零套件
const fs = require('fs'), path = require('path'), zlib = require('zlib'), vm = require('vm');
const root = path.join(__dirname, '..'), dist = path.join(root, 'dist');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), files = [...html.matchAll(/^  '([\w./]+\.js)',$/gm)].map(m => m[1]);
// 連續且同資料夾的檔案併成一包，載入順序不變
const packs = [];
for (const f of files) { const d = f.split('/')[0], last = packs[packs.length - 1]; if (last && last.d === d) last.files.push(f); else packs.push({ d, files: [f] }); }
fs.rmSync(dist, { recursive: true, force: true }); fs.mkdirSync(path.join(dist, 'assets'), { recursive: true });
const out = {};
packs.forEach((p, i) => { const code = p.files.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n'); new vm.Script(code, { filename: p.d }); out[`assets/${i}-${p.d}.js`] = code; });
out['index.html'] = html.replace(/const FILES = \[[\s\S]*?\];/, `const FILES = [\n${Object.keys(out).map(f => `  '${f}',\n`).join('')}];`);
out['OFL-1.1.txt'] = fs.readFileSync(path.join(root, 'OFL-1.1.txt'), 'utf8'); // 字型授權全文要隨遊戲附上
for (const f of fs.readdirSync(path.join(root, 'audio')).filter(f => f.endsWith('.mp3'))) out['audio/' + f] = fs.readFileSync(path.join(root, 'audio', f));
fs.mkdirSync(path.join(dist, 'audio'));
for (const f in out) fs.writeFileSync(path.join(dist, f), out[f]);

const zip = entries => { // 最小 ZIP：deflate，檔名 ASCII
  const body = [], dir = []; let at = 0;
  for (const [name, data] of entries) {
    const raw = Buffer.from(data), z = zlib.deflateRawSync(raw, { level: 9 }), h = Buffer.alloc(26);
    h.writeUInt16LE(20, 0); h.writeUInt16LE(8, 4); h.writeUInt16LE(0x21, 8); h.writeUInt32LE(zlib.crc32(raw), 10); h.writeUInt32LE(z.length, 14); h.writeUInt32LE(raw.length, 18); h.writeUInt16LE(name.length, 22);
    body.push(Buffer.from('PK\x03\x04'), h, Buffer.from(name), z);
    const tail = Buffer.alloc(14); tail.writeUInt32LE(at, 10);
    dir.push(Buffer.from('PK\x01\x02'), Buffer.from([20, 0]), h, tail, Buffer.from(name));
    at += 30 + name.length + z.length;
  }
  const d = Buffer.concat(dir), e = Buffer.alloc(18); e.writeUInt16LE(entries.length, 4); e.writeUInt16LE(entries.length, 6); e.writeUInt32LE(d.length, 8); e.writeUInt32LE(at, 12);
  return Buffer.concat([...body, d, Buffer.from('PK\x05\x06'), e]);
};
const z = zip(Object.entries(out)); fs.writeFileSync(path.join(root, 'office-hero-saga-web.zip'), z);
console.log(`dist：${Object.keys(out).length} 個檔案　ZIP：${Math.round(z.length / 1024)} KB`);
