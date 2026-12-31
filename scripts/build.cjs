// The unpacked extension ships ready to load. Rebuild after changing the reader.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8');
const template = read('reader.js');
if (template.split('/*CSS*/').length !== 2) throw Error('Expected a single CSS marker');
const output = '// Generated from src/reader.js and src/reader.css by scripts/build.cjs\n' +
  template.replace('/*CSS*/', () => JSON.stringify(read('reader.css')));
fs.writeFileSync(path.join(__dirname, '..', 'extension', 'reader.js'), output);
