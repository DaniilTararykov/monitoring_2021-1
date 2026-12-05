const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1358}});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800);
await p.pdf({path:process.argv[3],width:'1920px',height:'1358px',printBackground:true});
const n=await p.$$eval('section',e=>e.length);
for(let i=0;i<n;i++){await p.evaluate(i=>window.scrollTo(0,i*1358),i);await p.screenshot({path:process.argv[4]+'/s'+(i+1)+'.png'});}
await b.close();})();
