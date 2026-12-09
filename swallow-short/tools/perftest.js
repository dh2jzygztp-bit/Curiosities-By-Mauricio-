const { chromium } = require('playwright'); const { serve } = require('./serve');
(async()=>{ const srv=await serve(); const port=srv.address().port;
 const b=await chromium.launch({args:process.argv[2]?process.argv[2].split(' '):[]}); const p=await b.newPage({viewport:{width:1080,height:1920}});
 p.on('console',m=>console.log('console:',m.text())); p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://127.0.0.1:${port}/tools/perftest.html`); await p.waitForFunction(()=>window.ready===true,{timeout:20000});
 console.log(await p.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2');const d=gl.getExtension('WEBGL_debug_renderer_info');return d?gl.getParameter(d.UNMASKED_RENDERER_WEBGL):'?';}));
 let t0=Date.now(); for(let f=0;f<10;f++){await p.evaluate(t=>window.renderAt(t),f/30); await p.screenshot({type:'jpeg',quality:92});} console.log('ms/frame',(Date.now()-t0)/10);
 await p.screenshot({path:'out/perftest.jpg',type:'jpeg'}); await b.close(); srv.close(); })();
