import { chromium } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import lighthouse from 'lighthouse';
const server=http.createServer((req,res)=>{
 const name=req.url.endsWith('/')?req.url+'index.html':req.url;
 if(!/^\/(base|fast)p?\/(assets\/[\w.-]+\.(js|css)|index.html|waypoint.png)$/.test(name)||!fs.existsSync('.'+name)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html','png':'image/png'})[name.split('.').pop()]);
 res.end(fs.readFileSync('.'+name));
}).listen(4951,'127.0.0.1');
const browser=await chromium.launch({channel:'chrome',args:['--remote-debugging-port=4952']});
try{
for(const name of process.argv.slice(2)){
 const url='http://127.0.0.1:4951/'+name+'/';
 const {lhr,report}=await lighthouse(url,{port:4952,logLevel:'error',output:'html',onlyCategories:['performance'],formFactor:'desktop',screenEmulation:{mobile:false,width:1440,height:900,deviceScaleFactor:1,disabled:false},throttlingMethod:'provided'});
 fs.writeFileSync(name+'.html',report);
 const results={version:lhr.lighthouseVersion,chrome:browser.version(),score:lhr.categories.performance.score};
 for(const id of ['first-contentful-paint','largest-contentful-paint','total-blocking-time','total-byte-weight','cumulative-layout-shift'])results[id]=lhr.audits[id].numericValue;
 console.log(results);fs.writeFileSync(name+'-lh.json',JSON.stringify(results,null,2));
 const p=await browser.newPage({viewport:{width:1280,height:850}});
 await p.goto('file:///'+process.cwd().replaceAll('\\','/')+'/'+name+'.html');await p.waitForTimeout(1300);
 await p.screenshot({path:name+'-lh.png'});await p.close()
}
}finally{await browser.close();server.close()}
