import { chromium } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import lighthouse from 'lighthouse';
const server=http.createServer((req,res)=>{
 const name=req.url.endsWith('/')?req.url+'index.html':req.url;
 if(!/^\/(base|fast|memo)p?\/(assets\/[\w.-]+\.(js|css)|index.html|waypoint.png)$/.test(name)||!fs.existsSync('.'+name)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html','png':'image/png'})[name.split('.').pop()]);
 res.end(fs.readFileSync('.'+name));
}).listen(4961,'127.0.0.1');
const browser=await chromium.launch({channel:'chrome',args:['--remote-debugging-port=4962']});
try {
for (const name of ['base','memo','fast']) {
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.on('pageerror',e=>console.error(e.message));
 await p.goto('http://127.0.0.1:4961/'+name+'/#/explorer');
 await p.waitForSelector('tbody button',{timeout:6000});
 await p.waitForTimeout(850);
 const cdp=await p.context().newCDPSession(p);
 await cdp.send('Performance.enable');
 const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.filter(m=>['Nodes','JSHeapUsedSize','LayoutDuration','ScriptDuration'].includes(m.name)).map(m=>[m.name,m.value]));
 const before=await metrics();
 const result=await p.evaluate(async()=>{
   const buttons=document.querySelectorAll('tbody button');
   const timings=[];
   
   for(let i=0;i<21;i++){
     const start=performance.now();
     buttons[i%2].click();
     await Promise.resolve();
     document.querySelector('.scrollbox').getBoundingClientRect();
     timings.push(performance.now()-start);
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   }
   return {rows:buttons.length,timings};
 });
 result.before=before;result.after=await metrics();
 console.log(name,result);
 fs.writeFileSync(name+'-prod.json',JSON.stringify(result,null,2));
 await p.screenshot({path:name+'-prod.png'});
 await p.locator('.scrollbox').evaluate(e=>e.scrollTop=e.scrollHeight);
 await p.waitForTimeout(250);
 console.log('last',await p.locator('tbody button').last().textContent());
 await p.locator('.tools select').selectOption('FAKE');
 await p.waitForTimeout(200);
 console.log(await p.locator('.tools strong').textContent());
 await p.close();
}
} finally {await browser.close();server.close()}
