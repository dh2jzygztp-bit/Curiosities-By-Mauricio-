const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1600,height:1600}});
  await p.goto('file://' + __dirname + '/logo.html'); await p.waitForFunction('window.done===true', null, {timeout:20000});
  await (await p.$('#c')).screenshot({path: __dirname + '/logo.png'});
  // circle-crop preview as YouTube shows it
  await p.evaluate(()=>{document.getElementById('c').style.borderRadius='50%'});
  await (await p.$('#c')).screenshot({path: __dirname + '/preview-circle.png', omitBackground:true});
  await b.close();
})();
