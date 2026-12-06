// node tools/shot.js page.html out.png [w h]  — or index.html?t=SEC
const { chromium } = require('playwright'); const path=require('path');
(async()=>{const [p,o,w,h]=process.argv.slice(2);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:+(w||1080),height:+(h||1920)}});
pg.on('pageerror',e=>console.error('PAGEERROR',e.message));pg.on('console',m=>{if(m.type()==='error')console.error('CONSOLE',m.text())});
const [f,q]=p.split('?');await pg.goto('file://'+path.resolve(f)+(q?'?'+q:''));await pg.waitForTimeout(400);
await pg.screenshot({path:o});await b.close();})();
