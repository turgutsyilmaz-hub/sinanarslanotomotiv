// content.json içeriğinden sayfaları yeniden üretir:  node tools/build.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const T = require(path.join(root, 'assets', 'template.js'));
const content = JSON.parse(fs.readFileSync(path.join(root, 'content.json'), 'utf8'));
for (const [file, text] of Object.entries(T.files(content))) {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), text);
  console.log('yazıldı', file, text.length);
}
