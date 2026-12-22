const fs=require('node:fs');const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
fs.writeFileSync(path.join(__dirname,'index.html'),read('template.html').replace('/* ENGINE */',read('engine.js')));
