// usage: node render.js page.html out.pdf shotsDir width height
const {chromium}=require('playwright');
(async()=>{const [html,pdf,shots,W,H]=process.argv.slice(2);const w=+W,h=+H;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:w,height:h}});
await p.goto('file://'+html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1200);
await p.pdf({path:pdf,width:w+'px',height:h+'px',printBackground:true});
require('fs').mkdirSync(shots,{recursive:true});
const n=await p.$$eval('section',e=>e.length);
for(let i=0;i<n;i++){await p.evaluate(([i,h])=>window.scrollTo(0,i*h),[i,h]);await p.waitForTimeout(150);await p.screenshot({path:shots+'/s'+String(i+1).padStart(2,'0')+'.png'});}
await b.close();console.log(n,'pages');})();
