const { chromium } = require('playwright'); const path=require('path');
(async()=>{const [w,h,o]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('pageerror',e=>console.error('PAGEERROR',e.message));
await p.goto('file://'+path.resolve('thumbnail.html')+`?w=${w}&h=${h}`);await p.waitForFunction(()=>window.ready===true);
await p.screenshot({path:o});await b.close();})();
