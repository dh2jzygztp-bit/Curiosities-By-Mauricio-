// node tools/thumb.js <w> <h> <out.png>
const {chromium}=require('playwright');const path=require('path');
(async()=>{const [w,h,out]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve(__dirname,'..','thumbnail.html')+`?w=${w}&h=${h}`);await p.waitForFunction(()=>window.done);
await (await p.$('canvas')).screenshot({path:out});await b.close();})();
