import { chromium } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import lighthouse from 'lighthouse';
const server=http.createServer((req,res)=>{
 const name=req.url.endsWith('/')?req.url+'index.html':req.url;
 if(!/^\/(base|fast)p?\/(assets\/[\w.-]+\.(js|css)|index.html|waypoint.png)$/.test(name)||!fs.existsSync('.'+name)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html','png':'image/png'})[name.split('.').pop()]);
 res.end(fs.readFileSync('.'+name));
}).listen(4961,'127.0.0.1');
const browser=await chromium.launch({channel:'chrome',args:['--remote-debugging-port=4962']});
try {
for (const name of ['base','fast']) {
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.on('pageerror',e=>console.error(e.message));
 await p.addInitScript({content:fs.readFileSync('node_modules/react-devtools-core/dist/backend.js','utf8')+'\n;ReactDevToolsBackend.initialize();'});
 await p.goto('http://127.0.0.1:4961/'+name+'p/#/explorer');
 await p.waitForSelector('tbody button',{timeout:6000});
 await p.waitForTimeout(850);
 const cdp=await p.context().newCDPSession(p);
 await cdp.send('Performance.enable');
 const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.filter(m=>['Nodes','JSHeapUsedSize','LayoutDuration','ScriptDuration'].includes(m.name)).map(m=>[m.name,m.value]));
 const before=await metrics();
 const result=await p.evaluate(async()=>{
   const hook=window.__REACT_DEVTOOLS_GLOBAL_HOOK__;
   const r=[...hook.rendererInterfaces.values()][0];
   if(!r) throw Error('No React renderer');
   const buttons=document.querySelectorAll('tbody button');
   const timings=[];
   r.startProfiling(true,false);
   for(let i=0;i<11;i++){
     const start=performance.now();
     buttons[i%2].click();
     await Promise.resolve();
     document.querySelector('.scrollbox').getBoundingClientRect();
     timings.push(performance.now()-start);
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   }
   r.stopProfiling();
   const data=r.getProfilingData();
   const commits=data.dataForRoots.flatMap(x=>x.commitData);
   return {rows:buttons.length,height:buttons[0].closest('tr').offsetHeight,timings,commits:commits.map(x=>({duration:x.duration,fibers:x.fiberActualDurations.length})),keys:Object.keys(commits[0]||{})};
 });
 result.before=before;result.after=await metrics();
 console.log(name,result);
 fs.writeFileSync(name+'-profile.json',JSON.stringify(result,null,2));
 await p.screenshot({path:name+'-table.png'});
 await p.locator('.scrollbox').evaluate(e=>e.scrollTop=e.scrollHeight);
 await p.waitForTimeout(250);
 console.log('last',await p.locator('tbody button').last().textContent());
 await p.locator('.tools select').selectOption('FAKE');
 await p.waitForTimeout(200);
 console.log(await p.locator('.tools strong').textContent());
 await p.close();
}
} finally {await browser.close();server.close()}
