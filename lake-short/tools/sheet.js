// node tools/sheet.js out.png t1 t2 ... — contact sheet of frames (270x480 each)
const { chromium } = require('playwright'); const path=require('path');
(async()=>{const [o,...ts]=process.argv.slice(2);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
pg.on('pageerror',e=>console.error('PAGEERROR',e.message));
await pg.goto('file://'+path.resolve('index.html')+'?render=1');await pg.waitForFunction(()=>window.ready===true);
const imgs=[];for(const t of ts){await pg.evaluate(t=>window.renderAt(t),+t);imgs.push((await pg.screenshot({type:'jpeg',quality:80})).toString('base64'));}
const cols=Math.min(6,imgs.length),rows=Math.ceil(imgs.length/cols);
const p2=await b.newPage({viewport:{width:270*cols,height:480*rows}});
await p2.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},270px);background:#000">${imgs.map((d,i)=>`<div style="position:relative"><img src="data:image/jpeg;base64,${d}" width=270 height=480><span style="position:absolute;top:2px;left:4px;color:#0f0;font:bold 18px monospace;background:#000">${ts[i]}</span></div>`).join('')}</body>`);
await p2.screenshot({path:o});await b.close();})();
