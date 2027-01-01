// node tools/font.js <unifont_t-版本.bdf.gz> → data/font.js。只取遊戲用到的字；新增劇情用到新字時重跑
// 字型來源：https://ftp.gnu.org/gnu/unifont/（GNU Unifont 繁體中文字形版，SIL OFL 1.1，全文在 OFL-1.1.txt）
const fs = require('fs'), path = require('path'), zlib = require('zlib'), root = path.join(__dirname, '..');
const sources = ['js', 'data', 'script', 'lang'].flatMap(d => fs.readdirSync(path.join(root, d)).map(f => `${d}/${f}`)).filter(f => f !== 'data/font.js');
const usedChars = () => [...new Set([...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)), ...sources.flatMap(f => [...fs.readFileSync(path.join(root, f), 'utf8').replace(/(^|\s)\/\/ .*$/gm, '')])])].filter(c => c >= ' ').sort();
module.exports = usedChars;

if (require.main === module) {
  const bits = new Map();
  for (const m of zlib.gunzipSync(fs.readFileSync(process.argv[2])).toString('utf8').matchAll(/^ENCODING (\d+)\n[\s\S]*?^BBX (8|16) 16 0 -2\nBITMAP *\n([\dA-F\n]+?)\nENDCHAR/gm)) bits.set(String.fromCodePoint(m[1]), [+m[2], m[3].replaceAll('\n', '')]);
  const used = usedChars(), lost = used.filter(c => !bits.has(c));
  if (lost.length) throw Error('字型沒有這些字：' + lost.join(' '));
  const rows = [8, 16].map(w => { const cs = used.filter(c => bits.get(c)[0] === w); return `  [${w}, ${JSON.stringify(cs.join(''))},\n    '${Buffer.from(cs.map(c => bits.get(c)[1]).join(''), 'hex').toString('base64')}'],\n`; });
  fs.writeFileSync(path.join(root, 'data/font.js'), `// 由 tools/font.js 產生，請勿手動修改。取自 GNU Unifont 18.0.02（SIL Open Font License 1.1，見 OFL-1.1.txt）\n// [字寬, 收錄的字, 點陣（base64，每字 16 列）]\nconst FONT = [\n${rows.join('')}];\n`);
  console.log(`收錄 ${used.length} 個字`);
}
