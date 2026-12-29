import {chromium} from 'playwright';
import fs from 'node:fs';
const b=await chromium.launch({channel:'chrome'});
const p=await b.newPage({viewport:{width:1100,height:430}});
for(const n of ['base','fast']){
 const r=JSON.parse(fs.readFileSync(n+'-profile.json'));
 const max=Math.max(...r.commits.map(c=>c.duration));
 const html='<style>body{font:20px Segoe UI;color:#202745;margin:28px}h2{margin:4px 0} section{display:flex;align-items:end;gap:10px;height:216px}div{flex:1;text-align:center}b{display:block;background:#5549bd;border-radius:4px 4px 0 0;margin-top:6px}small{color:#525881}</style><h2>React DevTools Core · '+(n==='base'?'Baseline':'Optimized')+'</h2>Selection commits in ms · independent scale · '+r.rows+' mounted rows<section>'+r.commits.map((c,i)=>'<div>'+c.duration+'<b style="height:'+Math.round(146*c.duration/max)+'px"></b><small>#'+(i+1)+'</small></div>').join('')+'</section><hr>Chrome DevTools Protocol · '+r.before.Nodes+' nodes · JS heap '+(r.before.JSHeapUsedSize/1e6).toFixed(2)+' MB<br><small>Custom view of recorded data · '+n+'-profile.json · first click is warm-up</small>';
 fs.writeFileSync(n+'-view.html',html);
 await p.setContent(html);await p.screenshot({path:n+'-view.png'});
}
await b.close()
