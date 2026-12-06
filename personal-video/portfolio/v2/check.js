const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for (const [f,w,h] of [['a',1920,1358],['b',1240,1754],['c',1600,2000],['d',1920,1080],['e',1080,1350],['f',1600,1600],['c2',1600,2000],['d2',1920,1080],['b2',1240,1754],['ads',1080,1920],['ads2',1080,1920]]){
 const p=await b.newPage({viewport:{width:w,height:h}});await p.goto('file://'+process.argv[2]+'/'+f+'.html');await p.waitForTimeout(600);
 const r=await p.$$eval('.ph',e=>e.map(x=>[x.style.backgroundImage.match(/\d{4}/)?.[0],x.dataset.check,x.offsetWidth+'x'+x.offsetHeight]));
 const bad=r.filter(x=>x[1]!=='head-in');console.log(f,r.length,'cells; not head-in:',JSON.stringify(bad));await p.close();}
await b.close();})();
