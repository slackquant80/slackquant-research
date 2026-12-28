#!/usr/bin/env node
/** Public-site Chromium QA: no model execution, user screenshots, or release. */
import {spawn, execFileSync} from 'node:child_process';
import {mkdtemp,readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { DAILY_SYSTEM_ROUTES, dailySourceReader, checkDailyChart } from "./system-daily-chart-contract.mjs";

const argv=process.argv.slice(2);
const flag=(name,def)=>{const n=argv.indexOf(name);return n<0?def:argv[n+1]};
const base=flag('--base','https://research.slackquant.com').replace(/\/$/,'');
const selftest=argv.includes('--self-test'),capture=argv.includes('--capture');
const out=flag('--out',path.resolve('browser-qa-results'));
const researchDetailRoutes=[
 '/research/adaa/','/research/protection-patience/',
 '/research/price-macro-decision/','/research/second-opinion-portfolio/',
 '/research/equity-alpha/','/research/beyond-average-accuracy/',
 '/research/momentum-market-regularity/','/research/mvar/','/research/afi/',
];
const ramaResearch='/research/tfaa/';
const legacyAliases={'/research/rama/':'/research/tfaa/','/systems/rama/':'/systems/tfaa/','/systems/rama/dashboard/':'/systems/tfaa/dashboard/','/systems/f2r/':'/systems/mvar/','/systems/f2r/dashboard/':'/systems/mvar/dashboard/'};
const quantumRoutes=['/quantum/','/quantum/quantum-states/','/quantum/gates-and-interference/','/quantum/tensor-products/','/quantum/entanglement/'];
const registrySource=selftest?"":await readFile(path.resolve("src/data/systems.ts"),"utf8");
const registeredSlugs=[...registrySource.matchAll(/^\s*slug:\s*"([^"]+)"\s*,?\s*$/gm)].map(x=>x[1]);
const publicSlug=s=>({f2r:"mvar",rama:"tfaa"}[s]||s);
const systemRoutes=registeredSlugs.map(s=>"/systems/"+publicSlug(s)+"/");
const registeredDashboardRoutes=[...registrySource.matchAll(/^\s*publicDashboard:\s*"([^"]+)"\s*,?\s*$/gm)].map(x=>x[1]);
const standaloneDashboardRoutes=new Set(["/systems/mvar/dashboard/","/dashboards/equity-alpha/"]);
const mvarDocHref=registrySource.match(/export const mvarSystemDocumentation = \{\s*href:\s*"([^"]+)"/)?.[1];
if(!selftest&&(!mvarDocHref||new Set(registeredDashboardRoutes).size!==registeredDashboardRoutes.length))throw Error("DASHBOARD_REGISTRY_IDENTITY");
const expectedOutput=selftest?{}:Object.fromEntries(await Promise.all([["research","src/data/research.ts",/^\s*slug:\s*"([^"]+)"\s*,?\s*$/gm],["systems","src/data/systems.ts",/^\s*slug:\s*"([^"]+)"\s*,?\s*$/gm],["methods","src/data/methods.ts",/^\s*id:\s*"QM\d{3}"/gm],["quantum","src/data/quantum.ts",/^\s*id:\s*"QL-\d{3}"/gm]].map(async ([key,file,pattern])=>[key,[...(await readFile(path.resolve(file),"utf8")).matchAll(pattern)].length])));
function validateSystemMeta(rows,slugs){
 const sorted=a=>[...a].sort().join("|");
 if(rows.length!==slugs.length||sorted(rows.map(r=>r.slug))!==sorted(slugs))throw Error("SYSTEM_META_REGISTRY_COVERAGE");
 for(const row of rows){
  const roles=row.slug==="scenario-stress-lab"?["scenario"]:["completed","market"];
  const labels={completed:"Completed through",market:"Market data through",scenario:"Scenario data through"};
  if(row.status!=="Public live"||row.clocks.length!==roles.length||row.clocks.some((c,i)=>c.role!==roles[i]||!new RegExp("^"+labels[c.role]+" (?:20\\d{2}-\\d{2}-\\d{2}|Unavailable)$").test(c.text)))throw Error("SYSTEM_META_VOCABULARY_"+JSON.stringify(row));
 }
}
const fixture={slug:"balanced-6040",status:"Public live",clocks:[{role:"completed",text:"Completed through 2026-11-30"},{role:"market",text:"Market data through 2026-12-17"}]};
validateSystemMeta([fixture],["balanced-6040"]);
for(const [rows,slugs] of [[[ {...fixture,clocks:[{role:"completed",text:"Historical evidence through 2026-11-30"},fixture.clocks[1]]}],["balanced-6040"]],[[fixture],["balanced-6040","new-system"]]]){
 let rejected=false;try{validateSystemMeta(rows,slugs)}catch{rejected=true}if(!rejected)throw Error("SYSTEM_META_NEGATIVE_FIXTURE_NOT_REJECTED");
}
const metaExpression='(()=>[...document.querySelectorAll("[data-system-meta]")].map(e=>({slug:e.dataset.systemMeta,status:e.querySelector("[data-system-status]")?.innerText.trim(),clocks:[...e.querySelectorAll("[data-clock-role]")].map(n=>({role:n.dataset.clockRole,text:n.innerText.trim()}))})))()';
const blogPosts=selftest?[]:JSON.parse(await readFile(path.resolve('src/data/blog-posts.json'),'utf8'));
const articleRoute=p=>'/blog/'+p.slug+'/';
const allBlogArticles=blogPosts.map(articleRoute);
for(const p of blogPosts)for(const alias of p.previousSlugs??[])legacyAliases['/blog/'+alias+'/']=articleRoute(p);
const recentBlogArticles=blogPosts.slice().sort((a,b)=>(b.updated??b.published).localeCompare(a.updated??a.published)||a.slug.localeCompare(b.slug)).slice(0,3).map(articleRoute);
let changedBlogArticles=[];
if(!selftest&&process.env.GITHUB_EVENT_PATH){
  try {
    const event=JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH,"utf8"));
    const touched=new Set((event.commits??[]).flatMap(c=>[...(c.added??[]),...(c.modified??[])]));
    changedBlogArticles=blogPosts.filter(p=>touched.has("src/content/blog/"+p.slug+".md")).map(articleRoute);
  }catch(error){console.log("BLOG_EVENT_PATH_UNAVAILABLE",String(error.message||error))}
}
const blogRoutes=selftest?[]:['/blog/',...new Set(capture||argv.includes('--all-blog')?allBlogArticles:[...recentBlogArticles,...changedBlogArticles])];
const routes=selftest?['/']:['/','/systems/','/research/',...blogRoutes,...researchDetailRoutes,ramaResearch,'/methods/','/about/',...quantumRoutes,...systemRoutes,...registeredDashboardRoutes,...Object.keys(legacyAliases)];
const viewports=[{name:'desktop',width:1440,height:900},{name:'mobile',width:390,height:844}];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const dailyChartSource=dailySourceReader(async p=>{
 const response=await fetch(base+p,{signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error("Daily chart authority HTTP "+response.status+" "+p);
 return response.text();
});
function need(cond,message){if(!cond)throw Error(message)}
class CDP{
 constructor(url){this.ws=new WebSocket(url);this.seq=0;this.waiting=new Map();this.errors=[];
  this.ws.addEventListener('message',e=>{let v;try{v=JSON.parse(e.data)}catch{return}
   if(v.id){const p=this.waiting.get(v.id);if(p){this.waiting.delete(v.id);v.error?p.reject(Error(v.error.message)):p.resolve(v.result||{})}}
   else if(v.method==='Runtime.exceptionThrown'){const e=v.params.exceptionDetails;this.errors.push('JS_EXCEPTION '+(e?.exception?.description||e?.text||'unknown')+' @ '+(e?.url||'unknown')+':'+(e?.lineNumber??'?'));}
   else if(v.method==='Log.entryAdded'&&v.params.entry?.level==='error')this.errors.push('CONSOLE '+(v.params.entry.url||'UNKNOWN_URL')+' '+v.params.entry.text);
   else if(v.method==='Network.responseReceived'&&v.params.response?.status>=400)this.errors.push('HTTP_RESOURCE_'+v.params.response.status+' '+v.params.response.url);
  });
 }
 async ready(){if(this.ws.readyState===1)return;await new Promise((yes,no)=>{this.ws.addEventListener('open',yes,{once:true});this.ws.addEventListener('error',no,{once:true});setTimeout(()=>no(Error('CDP_OPEN_TIMEOUT')),12000)})}
 send(method,params={}){const id=++this.seq;return new Promise((yes,no)=>{this.waiting.set(id,{resolve:yes,reject:no});this.ws.send(JSON.stringify({id,method,params}));setTimeout(()=>{if(this.waiting.delete(id))no(Error('CDP_TIMEOUT_'+method))},20000)})}
 async eval(expr){const r=await this.send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('JS_EVALUATION_'+r.exceptionDetails.text);return r.result?.value}
 close(){this.ws.close()}
}
function collect(){
 const visible=e=>!!e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
 const b=document.body,txt=b?.innerText||'';
 return {title:document.title,h1:document.querySelector('h1')?.innerText||'',bodyChars:txt.trim().length,
  bodyText:txt.slice(0,16000),width:document.documentElement.scrollWidth,viewport:innerWidth,css:document.styleSheets.length,
  font:getComputedStyle(b).fontFamily,fontsReady:document.fonts.status,
  loading:txt.includes('Loading verified public snapshot'),
  brokenImages:[...document.images].filter(x=>x.complete&&x.naturalWidth===0).map(x=>x.src).slice(0,8),
  buttons:[...document.querySelectorAll('button')].filter(visible).map(x=>({page:x.dataset.page||'',label:x.innerText.trim().slice(0,80)})).slice(0,40),
  links:[...document.querySelectorAll('a[href]')].filter(visible).map(x=>x.href).slice(0,150),
  chartCount:document.querySelectorAll('canvas,svg').length,tableHeaders:document.querySelectorAll('table th').length};
}
async function browser(){
 const bin=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>{try{execFileSync('test',['-x',p]);return true}catch{return false}});
 need(bin,'CHROMIUM_BINARY_MISSING');const dir=await mkdtemp(path.join(os.tmpdir(),'slackquant-public-qa-'));
 const child=spawn(bin,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
 let port;for(let i=0;i<100;i++){try{port=+(await readFile(path.join(dir,'DevToolsActivePort'),'utf8')).split('\n')[0];if(port)break}catch{}await pause(100)}
 need(port,'CHROMIUM_START_FAILED');return {port,async cleanup(){child.kill('SIGTERM');await pause(500);try{await rm(dir,{recursive:true,force:true,maxRetries:8,retryDelay:250})}catch(e){console.warn('CHROMIUM_TEMP_CLEANUP_WARNING '+e.code)}}};
}
async function tab(port){
 const response=await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'});need(response.ok,'CDP_TAB_NOT_CREATED');
 const info=await response.json(),c=new CDP(info.webSocketDebuggerUrl);await c.ready();
 for(const n of ['Page.enable','Runtime.enable','Log.enable','Network.enable'])await c.send(n);return c;
}
// Exercise the real hosted reader in a browser-only document copy. No fixture
// is published, written to the canonical asset, or sent to a strategy runtime.
async function checkPdsPreviewStates(c,mode){
 const facts=await c.eval(`(async()=>{
  const frame=document.querySelector("iframe"),nativeUrl=frame.src;
  const source=await fetch(nativeUrl).then(r=>{if(!r.ok)throw Error("FIXTURE_SOURCE_HTTP");return r.text()});
  const original=structuredClone(frame.contentWindow.PDL_DATA);
  const assets=original.cockpit.assets,eff=original.cockpit.effective;
  if(!Array.isArray(assets)||assets.length<2||!eff.core||!eff.adaptive)throw Error("FIXTURE_SOURCE_SCHEMA");
  const fmt=v=>(100*v).toFixed(2)+"%";
  const donor=[...assets].sort((a,b)=>eff.core[b]-eff.core[a])[0],receiver=assets.find(a=>a!==donor);
  const shift=Math.min(.02,eff.core[donor]/2);
  if(!(shift>0))throw Error("FIXTURE_SOURCE_WEIGHT");
  const core={...eff.core,[donor]:eff.core[donor]-shift,[receiver]:eff.core[receiver]+shift};
  const reduced=Object.fromEntries(assets.map(a=>[a,.6*core[a]+(a==="BIL"?.4:0)]));
  const wait=async predicate=>{for(let i=0;i<80;i++){if(predicate())return;await new Promise(r=>setTimeout(r,100))}throw Error("FIXTURE_READER_TIMEOUT")};
  const results=[];
  try{
   for(const [status,fxState] of [["PREVIEW","PREVIEW"],["TARGET_READY","TARGET_READY"],["TARGET_READY","PREVIEW"]]){
    const ready=status==="TARGET_READY",risk=ready?.6:1,adaptive=ready?reduced:core;
    const d=new DOMParser().parseFromString(source,"text/html");
    const panel=d.querySelector("#panel-2"),dataScript=[...d.scripts].find(x=>x.textContent.trim().startsWith("window.PDL_DATA="));
    if(!panel||!dataScript)throw Error("FIXTURE_NATIVE_SCHEMA");
    const data=structuredClone(original);
    const execution=ready?"2099-01-04":null;
    data.cockpit.next_target={...data.cockpit.next_target,status,execution,core,adaptive,state:ready?"DEFENSIVE":"NORMAL",risk_budget:risk,pending_dependency:null,fx:{state_type:fxState,hedge_ratio:.9,zscore:2.1,observation_date:"2098-12-31"},fx_prospective_execution:"2099-01-04"};
    dataScript.textContent="window.PDL_DATA="+JSON.stringify(data).replace(/</g,"\\u003c")+";";
    panel.replaceChildren();
    const heading=d.createElement("h2");heading.textContent="Preview";panel.append(heading);
    const note=d.createElement("p");note.textContent="TEST FIXTURE ONLY";panel.append(note);
    const expected={};
    for(const [kind,book] of [["core",core],["adaptive",adaptive]]){
     const prior=eff[kind],id="preview-"+kind,article=d.createElement("article"),h=d.createElement("h3"),wrap=d.createElement("div"),table=d.createElement("table");
     article.className="card";h.textContent=kind==="core"?"Core Preview":"Adaptive Preview";wrap.className="table-wrap";table.id=id;
     const header=table.createTHead().insertRow();for(const name of ["ETF","Effective target","Preview target","Delta (pp)"]){const th=d.createElement("th");th.textContent=name;header.append(th)}
     const tbody=table.createTBody();expected[id]=[];
     for(const a of assets){const delta=100*(book[a]-prior[a]),values=[a,fmt(prior[a]),fmt(book[a]),(delta>0?"+":"")+delta.toFixed(2)+" pp"];expected[id].push(values);const row=tbody.insertRow();for(const v of values){const td=row.insertCell();td.textContent=v;td.dataset.raw=v;}}
     wrap.append(table);article.append(h,wrap);panel.append(article);
    }
    frame.srcdoc="<!doctype html>"+d.documentElement.outerHTML;
    await wait(()=>frame.contentDocument?.URL==="about:srcdoc"&&frame.contentDocument?.getElementById("pds-reader-style")?.dataset.ready==="true"&&frame.contentDocument?.querySelector(".pds-preview-summary")?.dataset.state===status&&frame.contentWindow.PDL_DATA?.cockpit?.next_target?.fx?.state_type===fxState);
    const rendered=frame.contentDocument;rendered.querySelector('[aria-controls="panel-2"]').click();
    const p=rendered.querySelector("#panel-2"),grid=p.querySelector(".pds-preview-tables");
    const fields=Object.fromEntries([...p.querySelectorAll(".pds-preview-fact")].map(el=>[el.querySelector("small").textContent,el.querySelector("strong").textContent]));
    const tables=Object.entries(expected).map(([id,rows])=>{const table=p.querySelector("#"+id);const actual=[...table.tBodies[0].rows].map(r=>[...r.cells].map(c=>c.textContent.trim()));const raw=[...table.tBodies[0].rows].map(r=>[...r.cells].map(c=>c.dataset.raw));const changed=rows.filter(r=>Math.abs(parseFloat(r[3]))>0).length;return {id,count:actual.length,parity:JSON.stringify(actual)===JSON.stringify(rows)&&JSON.stringify(raw)===JSON.stringify(rows),bars:table.querySelectorAll(".pds-preview-delta i").length,changed,visible:!!table.getClientRects().length}});
    const fx=[...p.querySelectorAll(".pds-preview-fx .kpi")].map(k=>[k.querySelector("span").textContent,k.querySelector("b").textContent]);
    const tableFit=[...p.querySelectorAll(".pds-preview-tables .table-wrap")].every(w=>w.scrollWidth<=w.clientWidth+2);
    const titles=[...p.querySelectorAll(".pds-preview-tables h3")].map(h=>h.textContent.trim());
    const headers=[...p.querySelectorAll(".pds-preview-tables table")].map(t=>t.tHead.rows[0].cells[2].textContent.trim());
    const gap=p.querySelector(".pds-preview-fx").getBoundingClientRect().top-grid.getBoundingClientRect().bottom;
    results.push({status,fxState,fields,tables,fx,tableFit,titles,headers,gap,grid:!!grid&&grid.children.length===2,columns:grid?rendered.defaultView.getComputedStyle(grid).gridTemplateColumns.split(" ").length:0,overflow:rendered.documentElement.scrollWidth>rendered.defaultView.innerWidth+16,visible:!p.hidden&&!!p.getClientRects().length,assetCount:assets.length});
   }
  }finally{
   frame.removeAttribute("srcdoc");
   await wait(()=>frame.contentDocument?.URL!=="about:srcdoc"&&frame.contentDocument?.getElementById("pds-reader-style")?.dataset.ready==="true");
  }
  return results;
 })()`);
 for(const row of facts){
  const ready=row.status==="TARGET_READY";
  need(row.visible&&row.grid&&!row.overflow&&row.columns===(mode.name==="mobile"?1:2),"PDS_PREVIEW_FIXTURE_LAYOUT "+JSON.stringify(row));
  need(row.fields["Next Adaptive state"]===(ready?"DEFENSIVE":"NORMAL")&&row.fields["Next risk budget"]===(ready?"60.00%":"100.00%")&&(ready?row.fields["Next scheduled execution"]==="2099-01-04":!("Next scheduled execution" in row.fields))&&!("Next execution close" in row.fields),"PDS_PREVIEW_FIXTURE_STATE "+JSON.stringify(row));
  need(row.tables.length===2&&row.tables.every(t=>t.count===row.assetCount&&t.parity&&t.visible&&t.changed===t.bars),"PDS_PREVIEW_FIXTURE_TABLE_PARITY "+JSON.stringify(row));
  need(row.tableFit&&row.gap>=8&&row.titles.join("|")===(ready?"Core · Next target|Adaptive · Next target":"Core · Indicative target|Adaptive · Indicative target")&&row.headers.every(h=>h===(ready?"Next target":"Preview target")),"PDS_PREVIEW_FIXTURE_VISUAL_LAYOUT "+JSON.stringify(row));
  need(row.fx.length===2&&row.fx[1][0]===(row.fxState==="TARGET_READY"?"Next hedge target":"Indicative next hedge")&&row.fx[1][1]==="90.00%","PDS_PREVIEW_FIXTURE_FX "+JSON.stringify(row));
  console.log("PDS_PREVIEW_FIXTURE_PASS "+mode.name+" "+row.status+" FX="+row.fxState+" "+JSON.stringify({assets:row.assetCount,columns:row.columns,tables:row.tables.map(t=>({id:t.id,count:t.count,bars:t.bars}))}));
 }
 return facts;
}
async function run(){
 await mkdir(out,{recursive:true});const chrom=await browser(),results=[];let failed=0;
 try{for(const mode of viewports){const c=await tab(chrom.port);
  await c.send('Emulation.setDeviceMetricsOverride',{width:mode.width,height:mode.height,deviceScaleFactor:1,mobile:mode.name==='mobile'});
  for(const route of routes){const result={route,viewport:mode.name,status:'PASS',errors:[],checks:[]};c.errors=[];
   try{
    if(!selftest){const http=await fetch(base+route,{signal:AbortSignal.timeout(20000)});need(http.ok,'HTTP_'+http.status);result.http=http.status;
      await c.send('Page.navigate',{url:base+route});
    }else{
      const tree=await c.send('Page.getFrameTree');
      await c.send('Page.setDocumentContent',{frameId:tree.frameTree.frame.id,html:'<!doctype html><html><head><title>Browser fixture</title><style>body{font-family:sans-serif}</style></head><body><h1>Browser QA selftest</h1><p>A deterministic fixture for desktop and mobile. No external network.</p><a href="https://research.slackquant.com/systems/">Systems</a></body></html>'});
    }
    for(let i=0;i<70;i++){await pause(140);if(await c.eval('document.readyState')==='complete')break}
    await pause(route.includes('dashboard')?2400:route.startsWith('/research/')?1200:650);
    let s=await c.eval('('+collect.toString()+')()');
    Object.assign(result,{title:s.title,h1:s.h1,bodyChars:s.bodyChars,font:s.font,fontsReady:s.fontsReady,charts:s.chartCount,tableHeaders:s.tableHeaders,buttons:s.buttons.length,overflow:s.width>s.viewport+16});
    need(s.bodyChars>=35,'RENDERED_CONTENT_MISSING');need(s.css>0,'CSS_MISSING');need(!s.brokenImages.length,'BROKEN_IMAGES '+s.brokenImages.join(','));
    result.checks.push('DOM','CSS','IMAGES');
    if(!selftest&&DAILY_SYSTEM_ROUTES.includes(route)){
      const expected=await dailyChartSource(route);
      const actual=await c.eval(`(()=>{const s=document.querySelector("svg.live-performance-svg");if(!s)return null;return {frequency:s.dataset.sqFrequency,observations:s.dataset.observations,first:s.dataset.firstDate,last:s.dataset.lastDate,lo:s.dataset.yMin,hi:s.dataset.yMax,primary:s.querySelector("path.live-chart-line.primary")?.getAttribute("d"),benchmark:s.querySelector("path.live-chart-line.benchmark")?.getAttribute("d")}})()`);
      const parity=checkDailyChart(route,expected,actual);
      console.log("SYSTEM_DAILY_CHART_HOSTED_PASS",mode.name,route,JSON.stringify(parity));
      result.checks.push("SYSTEM_DAILY_CHART_HOSTED_PARITY");
    }
    if(legacyAliases[route]){
      const canonical=await c.eval('document.querySelector("link[rel=canonical]")?.href||""');
      need(canonical&&new URL(canonical).pathname===legacyAliases[route],'LEGACY_CANONICAL_ROUTE_'+route);result.checks.push('LEGACY_CANONICAL_ROUTE');
    }if(result.overflow)result.errors.push('HORIZONTAL_VIEWPORT_OVERFLOW_'+s.width+'_'+s.viewport);
    if(!selftest){
      const editorial=await c.eval(`(()=>{const docs=[document,...[...document.querySelectorAll("iframe")].map(f=>f.contentDocument).filter(Boolean)];return docs.flatMap(d=>[...d.querySelectorAll("a[href]")].filter(a=>a.getClientRects().length).map(a=>{const w=d.defaultView;const after=w.getComputedStyle(a,"::after").content;const before=w.getComputedStyle(a,"::before").content;return {label:(a.innerText||"").trim(),href:a.href,after,before}}))})()`);
      const duplicate=editorial.filter(a=>((a.label+" "+a.after+" "+a.before).match(/↗/g)||[]).length>1);
      need(!duplicate.length,'DUPLICATE_RENDERED_ARROW '+JSON.stringify(duplicate.slice(0,8)));
      result.checks.push('RENDERED_ARROW_PARITY');
      result.links=editorial.map(a=>({label:a.label,href:a.href}));
    }
    if(!selftest&&['/research/adaa/','/systems/adaa/'].includes(route)){
      const source=await readFile('src/data/site.ts','utf8');
      const block=source.split('export const adaaPublication = {')[1]?.split('} as const;')[0]||'';
      const field=k=>block.match(new RegExp(k+'\\s*:\\s*"([^"]+)"'))?.[1];
      const archive=field('archivalRelease'),release=field('replication'),version=field('version');
      need(archive&&release&&version&&release.endsWith('/releases/tag/'+version),'ADAA_PUBLICATION_SOURCE_IDENTITY');
      need(s.links.includes(archive),'ADAA_CURRENT_ARCHIVE_HOSTED_MISSING');
      if(route==='/research/adaa/')need(s.links.includes(release),'ADAA_CURRENT_COMPANION_HOSTED_MISSING');
      need(!s.links.includes('https://doi.org/10.5281/zenodo.25055931'),'ADAA_SUPERSEDED_ARCHIVE_HOSTED');
      console.log('ADAA_CURRENT_ARCHIVE_HOSTED_PASS',mode.name,route,version,archive);
      result.checks.push('ADAA_CURRENT_ARCHIVE_HOSTED_PARITY');
    }
    if(!selftest&&['/systems/pds/','/systems/mvar/'].includes(route)){
      const path=route==='/systems/pds/'?'/resources/systems/pds/PDS_System_Documentation_v3.0.pdf':'/resources/systems/f2r/MVAR_System_Documentation_v3.1.pdf';
      const expected=route==='/systems/pds/'?'550e8d4a76cf57349f001e0f0d6981281930eed1f8cca745ba97cddb4a591dd3':'b1c68ba7299d95db66de9f214691e11eb0f5095f8f0fd110e2b149bd972450a4';
      need(s.links.some(x=>new URL(x).pathname===path),'CURRENT_SYSTEM_DOCUMENTATION_LINK_MISSING');
      const response=await fetch(base+path,{signal:AbortSignal.timeout(15000)});
      need(response.ok,'CURRENT_SYSTEM_DOCUMENTATION_HTTP_'+response.status);
      const bytes=await response.arrayBuffer();
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');
      need(hash===expected,'CURRENT_SYSTEM_DOCUMENTATION_BYTES_MISMATCH');
      result.checks.push('CURRENT_SYSTEM_DOCUMENTATION_BYTES_PASS');
    }
    if(route==='/')need(s.links.some(x=>x.includes('/systems/')),'HOME_SYSTEMS_LINK_MISSING');
    if(!selftest&&route==='/'){
      const home=await c.eval(`(()=>({counts:Object.fromEntries([...document.querySelectorAll("[data-output-kind]")].map(e=>[e.dataset.outputKind,Number(e.innerText)])),research:[...document.querySelectorAll("[data-research-slug]")].map(e=>({slug:e.dataset.researchSlug,date:e.dataset.researchDate,path:new URL(e.href).pathname}))}))()`);
      need(Object.keys(expectedOutput).every(k=>home.counts[k]===expectedOutput[k])&&Object.keys(home.counts).length===4,'PUBLIC_OUTPUT_COUNT_MISMATCH_'+JSON.stringify(home.counts));
      need(home.research.length===expectedOutput.research&&new Set(home.research.map(r=>r.slug)).size===home.research.length&&home.research.every((r,i)=>r.path==="/research/"+publicSlug(r.slug)+"/"&&(!i||home.research[i-1].date>=r.date)),'HOME_RESEARCH_ORDER_OR_ROUTE');
      result.checks.push("PUBLIC_OUTPUT_AND_RESEARCH_ORDER");
    }
    if(!selftest&&(route==='/systems/'||systemRoutes.includes(route))){
      const rows=await c.eval(metaExpression);
      if(route==='/systems/')validateSystemMeta(rows,registeredSlugs);
      else{
        const slug=registeredSlugs.find(s=>"/systems/"+publicSlug(s)+"/"===route);
        validateSystemMeta(rows,[slug]);
        const catalog=results.find(x=>x.route==='/systems/'&&x.viewport===mode.name)?.systemMeta;
        need(catalog&&JSON.stringify(rows[0])===JSON.stringify(catalog.find(x=>x.slug===slug)),'SYSTEM_DETAIL_CARD_CLOCK_MISMATCH_'+slug);
      }
      result.systemMeta=rows;result.checks.push("SYSTEM_REGISTRY_CLOCK_VOCABULARY_PARITY");
    }
    if(!selftest&&['/','/systems/','/systems/pds/','/systems/adaa/','/systems/mvar/','/systems/tfaa/','/systems/equity-alpha/','/systems/afi/','/systems/scenario-stress-lab/'].includes(route)){
      const ctas=await c.eval(`(()=>[...document.querySelectorAll('a.btn,a.artifact,a[data-sq-dashboard-app="true"],.card-artifact-links a')].filter(a=>a.getClientRects().length).map(a=>({label:(a.querySelector('.artifact-action')?.innerText||a.innerText).trim().replace(/[↗→]$/,'').trim(),path:new URL(a.href).pathname,dashboard:a.dataset.sqDashboardApp==='true'})))()`);
      const stale=ctas.filter(a=>['Related System','Explore ADAA','Explore Equity Alpha','View Related Research','Read Published Research','Read Research','Open Research Page','View Prior Research','View Repository','View System Architecture','Open Current Stress Lab Dashboard','Open PDS Dashboard','Open Full PDS Dashboard','Open Full ADAA Dashboard','Open Full MVAR Dashboard','Open Full TFAA Dashboard','Open Full Equity Alpha Dashboard'].includes(a.label));
      need(!stale.length,'PUBLIC_CTA_LABEL_VARIANT_'+JSON.stringify(stale));
      const dashboards=ctas.filter(a=>a.dashboard);
      need(dashboards.every(a=>a.label==='Open Dashboard'),'PUBLIC_DASHBOARD_CTA_LABEL_'+JSON.stringify(dashboards));
      result.checks.push('PUBLIC_CTA_LABEL_PARITY');
    }
    if(!selftest&&['/','/systems/','/systems/adaa/','/systems/pds/'].includes(route)){
      const map=await c.eval('(()=>{const f=document.querySelector("figure[data-architecture-state]");return f?{state:f.dataset.architectureState,text:f.innerText}:null})()');
      need(map&&['HAA','BAA','ADM','FAA','LAA','TFAA','MVAR','ADAA','Portfolio Decision System'].every(x=>map.text.includes(x)),'ARCHITECTURE_MAP_MISSING_OR_INCOMPLETE');
      need(map.state==='active'||(map.state==='published-design'&&map.text.includes('previous portfolio definition')),'ARCHITECTURE_RELEASE_BOUNDARY');
      result.architectureState=map.state;
      if(route==='/systems/pds/'){
        const note=await c.eval('Array.from(document.querySelectorAll(".evidence-note")).map(x=>x.innerText).find(x=>x.includes("frozen controller"))||""');
        need(map.state==='active'?note.includes('is applied to the integrated Core'):note.includes('is operating under the previous portfolio definition')&&note.includes('separate transfer assessment'),'PDS_ADAPTIVE_PARENT_WORDING_MISMATCH');
        result.checks.push('PDS_ADAPTIVE_PARENT_WORDING_PARITY');
        const role=await c.eval('Array.from(document.querySelectorAll(".pds-role-grid p")).map(x=>x.innerText).find(x=>x.includes("PDS Adaptive"))||""');
        need(role.includes('reinforcement learning (RL)')&&s.bodyText.includes('Proximal Policy Optimization (PPO)')&&role.includes('volatility confirmation')&&role.includes('does not select securities'),'PDS_ADAPTIVE_METHOD_EXPLANATION_MISSING');
        result.checks.push('PDS_ADAPTIVE_METHOD_EXPLICIT');
      }
      const identity=await fetch(base+'/data/systems/pds/public_system_identity.json',{signal:AbortSignal.timeout(20000)}).then(r=>{need(r.ok,'PUBLIC_IDENTITY_HTTP');return r.json()});
      const v3=map.state==='active'&&identity.portfolio_version_lineage?.version_id==='ADAA_INTEGRATED_USD_V3_0';
      need(!v3||(map.text.includes('Eight strategies, one USD Core')&&/\bDF\b/.test(map.text)),'V3_ARCHITECTURE_ROSTER_MISSING');
      result.coreVersion=v3?'V3':'V2_OR_PREVIOUS';
      result.checks.push(v3?'VISIBLE_EIGHT_STRATEGY_DESIGN':'VISIBLE_SEVEN_STRATEGY_DESIGN');
    }
    if(route==='/systems/adaa/'){
      const cards=await c.eval(`(()=>[...document.querySelectorAll('.adaa-constituent-grid>.system-role-card')].map(card=>[...card.querySelectorAll('a')].map(a=>({label:a.innerText.trim(),path:new URL(a.href).pathname}))))()`);
      const links=cards.flat();
      const expectedCount=result.coreVersion==='V3'?8:7;
      const names=await c.eval(`(()=>[...document.querySelectorAll('.adaa-constituent-grid>.system-role-card h3')].map(h=>h.innerText.trim().split(' ')[0]))()`);
      need(names.join(',')===(expectedCount===8?'HAA,BAA,ADM,FAA,LAA,TFAA,MVAR,DF':'HAA,BAA,ADM,FAA,LAA,TFAA,MVAR'),'ADAA_CONSTITUENT_IDENTITY_'+JSON.stringify(names));
      need(cards.length===expectedCount&&links.length===2&&links.every(x=>x.label==='View System')&&links.map(x=>x.path).sort().join('|')==='/systems/mvar/|/systems/tfaa/','ADAA_CONSTITUENT_LINK_PARITY_'+JSON.stringify(cards));
      result.checks.push('ADAA_CONSTITUENT_LINK_PARITY');
    }
    if(route==='/systems/')for(const name of ['pds','adaa','mvar','tfaa','equity-alpha','afi','balanced-6040'])need(s.links.some(x=>x.includes('/systems/'+name+'/')),'SYSTEM_LINK_MISSING_'+name);
    if(route==='/systems/'){
      if(result.architectureState==='active'){
        const copy=await c.eval('document.querySelector("#layer-portfolio-architecture .systems-layer-head p")?.innerText||""');
        const expected=result.coreVersion==='V3'?'eight':'seven';
        need(copy.includes('ADAA combines '+expected+' complementary allocation strategies into the USD Core'),'SYSTEMS_ADAA_VERSION_COPY_MISMATCH');
        result.checks.push('SYSTEMS_ADAA_VERSION_COPY_PARITY');
      }
      const cards=await c.eval('(()=>{return ["mvar","tfaa"].map(slug=>{const a=[...document.querySelectorAll(".system-card")].find(e=>[...e.querySelectorAll("a[href]")].some(x=>new URL(x.href).pathname==="/systems/"+slug+"/"));return a?{meta:a.querySelector(".card-meta")?.innerText||"",paper:[...a.querySelectorAll("a[href]")].filter(x=>x.href.includes("abstract_id=")).map(x=>({text:x.innerText,href:x.href,target:x.target})),links:[...a.querySelectorAll(".card-artifact-links a")].map(x=>x.innerText)}:null})})()');
      need(cards.every(x=>x&&/Completed through 20\d{2}-\d{2}-\d{2}/.test(x.meta)&&x.paper.length===1&&x.paper[0].text.trim()==='Working Paper (SSRN) ↗'&&x.paper[0].target==='_blank'&&['Open Dashboard ↗','View Research →','Working Paper (SSRN) ↗'].every(label=>x.links.includes(label))),'STRATEGY_CARD_PARITY_'+JSON.stringify(cards));
      need(cards[0].paper[0].href.includes('abstract_id=7770281')&&cards[1].paper[0].href.includes('abstract_id=7757240'),'MVAR_TFAA_CARD_PAPER_IDS');
      need(cards.every(x=>x.meta.includes('Public live')),'STRATEGY_CARD_PUBLIC_STATUS_PARITY');
      result.checks.push('STRATEGY_CARD_PAPER_AND_CLOCK_PARITY');
      const extensions=await c.eval(`(()=>["afi","balanced-6040"].map(slug=>{const card=[...document.querySelectorAll(".system-card")].find(e=>[...e.querySelectorAll("a")].some(a=>new URL(a.href).pathname==="/systems/"+slug+"/"&&a.innerText.trim()==="View System →"));return card?{meta:card.querySelector(".card-meta")?.innerText||"",links:[...card.querySelectorAll(".card-artifact-links a")].map(a=>({text:a.innerText.trim(),path:new URL(a.href).pathname,href:a.href,target:a.target}))}:null}))()`);
      need(extensions.every(x=>x&&x.meta.includes("Public live")&&x.links.some(a=>a.text==="Open Dashboard ↗"&&a.target==="_blank")),"EXTENSION_CARD_STATUS_AND_DASHBOARD");
      need(extensions[0].links.some(a=>a.text==="Working Paper (SSRN) ↗"&&a.href.includes("abstract_id=7827381")&&a.target==="_blank")&&extensions[0].links.some(a=>a.path==="/research/afi/"),"AFI_CARD_PAPER_RESEARCH_PARITY");
      need(["/systems/equity-alpha/","/systems/afi/"].every(p=>extensions[1].links.some(a=>a.path===p)),"BALANCED_CARD_COMPONENT_LINKS");
      result.checks.push("AFI_BALANCED_CARD_PARITY");
      const mlCopy=await c.eval(`(()=>{const a=[...document.querySelectorAll(".system-card")].find(e=>[...e.querySelectorAll("a")].some(x=>new URL(x.href).pathname==="/systems/afi/"&&x.innerText.trim()==="View System →"));return a?.innerText.toLowerCase()||""})()`);
      need(mlCopy.includes("machine learning")&&mlCopy.includes("ridge regression"),"AFI_ML_CARD_METHODOLOGY");

    }
    if(route==="/"||route==="/systems/"){
      const independent=await c.eval(`(()=>{const n=document.querySelector(".sq-independent-map");return n?{links:[...n.querySelectorAll("a")].map(a=>new URL(a.href).pathname),text:n.innerText,overflow:n.scrollWidth>n.clientWidth+2}:null})()`);
      need(independent&&!independent.overflow&&["/systems/equity-alpha/","/systems/afi/","/systems/balanced-6040/","/systems/scenario-stress-lab/"].every(p=>independent.links.includes(p))&&independent.text.includes("60%")&&independent.text.includes("40%"),"INDEPENDENT_ARCHITECTURE_MAP");
      result.checks.push("INDEPENDENT_ARCHITECTURE_MAP");
    }
    if(route==='/systems/afi/'||route==='/research/afi/'){
      const geometry=await c.eval(`(()=>{const root=document.querySelector(".afi-detail-layout");if(!root)return {ok:false,why:"missing layout"};const tables=[...root.querySelectorAll(".evidence-table-wrap table")].map(t=>{const w=t.parentElement,h=[...t.querySelectorAll("thead th")],row=[...t.querySelectorAll("tbody tr:first-child>*")],style=getComputedStyle(t),p=Number.parseFloat(getComputedStyle(h[0]).paddingLeft);return {width:t.getBoundingClientRect().width,container:w.clientWidth,padding:p,aligned:row.slice(1).every(c=>getComputedStyle(c).textAlign==="right"),header:style.borderCollapse==="collapse"&&h.every(c=>c.getBoundingClientRect().width>0),rows:t.tBodies[0].rows.length,scopes:h.every(c=>c.scope==="col")&&[...t.querySelectorAll("tbody th")].every(c=>c.scope==="row"),scroll:getComputedStyle(w).overflowX==="auto"};});return {ok:tables.length>0&&tables.every(t=>t.width>=t.container-2&&t.padding>=10&&t.aligned&&t.header&&t.rows>0&&t.scopes&&t.scroll)&&document.documentElement.scrollWidth<=innerWidth+2,tables};})()`);
      need(geometry.ok,'AFI_DETAIL_TABLE_LAYOUT '+JSON.stringify(geometry));
      result.checks.push('AFI_DETAIL_TABLE_LAYOUT');
      if(route==='/systems/afi/'){
        need(geometry.tables.length===1&&geometry.tables[0].rows===4,'AFI_LIVE_COMPARATOR_ROWS');
      }else{
        const evidence=await c.eval(`(()=>{const cell=(id,r,c)=>document.querySelector("#"+id+" tbody").rows[r].cells[c].textContent.trim();const expected={"target-example":7,"paper-performance":4,"paper-annual":13,"paper-allocations":5,"paper-models":3,"paper-subperiod":7,"paper-mixed":5,"paper-costs":5};const counts=Object.entries(expected).every(([id,n])=>document.querySelectorAll("#"+id+" tbody tr").length===n);const figs=[...document.querySelectorAll(".afi-paper-figure")];const imgs=[...document.querySelectorAll(".afi-paper-figure img")];return {ok:counts&&figs.length===4&&imgs.length===4&&imgs.every(i=>i.complete&&i.naturalWidth>0&&i.alt.length>0&&i.closest("a")?.dataset.sqFullsizeAsset==="true"&&i.closest("a")?.target==="_blank")&&document.querySelectorAll(".afi-paper-figure svg").length===0&&cell("paper-performance",0,1)==="3.14"&&cell("paper-annual",8,2)==="−13.02"&&cell("paper-allocations",3,1)==="2.71"&&cell("paper-models",0,1)==="3.11"&&cell("paper-costs",0,3)==="0.78"&&cell("paper-mixed",0,1)==="7.09",figures:figs.length,images:imgs.map(i=>({src:i.getAttribute("src"),width:i.naturalWidth}))};})()`);
        need(evidence.ok,'AFI_FIXED_PAPER_EVIDENCE '+JSON.stringify(evidence));result.checks.push('AFI_FIXED_PAPER_EVIDENCE');
      }
    }
    if(researchDetailRoutes.includes(route)||route===ramaResearch){
      const internal=await c.eval(`(()=>[...document.querySelectorAll('a.btn,a.artifact,.card-artifact-links a')].filter(a=>a.getClientRects().length).map(a=>({label:(a.querySelector('.artifact-action')?.innerText||a.innerText).trim().replace(/[↗→]$/,'').trim(),path:new URL(a.href).pathname,local:new URL(a.href).origin===location.origin,samePageAnchor:new URL(a.href).pathname===location.pathname&&Boolean(new URL(a.href).hash)})).filter(a=>a.local&&!a.samePageAnchor&&(a.path.startsWith('/systems/')||a.path.startsWith('/research/'))&&a.path.split('/').filter(Boolean).length===2))()`);
      need(internal.every(a=>a.label===(a.path.startsWith('/systems/')?'View System':'View Research')),'RESEARCH_DETAIL_CTA_PARITY_'+JSON.stringify(internal));
      result.checks.push('RESEARCH_DETAIL_CTA_PARITY');
    }
    if(route==='/research/'){
      const artifacts=await c.eval(`(()=>[...document.querySelectorAll('.research-card')].flatMap(card=>[...card.querySelectorAll('.card-artifact-links a')].map(a=>({label:a.innerText.trim(),href:a.href,target:a.target}))))()`);
      const archives=artifacts.filter(a=>a.href.includes('zenodo.org/')||a.href.includes('doi.org/10.5281/zenodo.'));
      need(archives.length===6&&archives.every(a=>a.label==='Zenodo Archive ↗'&&a.target==='_blank'),'RESEARCH_ARCHIVE_LABEL_PARITY_'+JSON.stringify(archives));
      const dashboards=artifacts.filter(a=>new URL(a.href).pathname.includes('/dashboard/')||new URL(a.href).pathname.startsWith('/dashboards/'));
      need(dashboards.length===5&&dashboards.every(a=>a.label==='Open Dashboard ↗'&&a.target==='_blank'),'RESEARCH_DASHBOARD_LABEL_PARITY_'+JSON.stringify(dashboards));
      result.checks.push('RESEARCH_ARTIFACT_LABEL_PARITY');
      need(s.links.some(x=>x.includes('/research/momentum-market-regularity/')),'MOMENTUM_FOUNDATION_INDEX_LINK_MISSING');
      for(const p of ['/research/tfaa/','/research/mvar/','/research/equity-alpha/','/research/adaa/','/research/afi/'])need(s.links.some(x=>new URL(x).pathname===p),'CURRENT_RESEARCH_ROUTE_MISSING_'+p);
    }
    if(!selftest&&!route.includes('/dashboard/')&&!route.startsWith('/dashboards/')){
      const nav=await c.eval('(()=>{const n=document.querySelector(".nav-links,.sq-platform-nav-links");if(!n)return null;return [...n.querySelectorAll("a[href]")].map(a=>({path:new URL(a.href).pathname,visible:!!a.getClientRects().length,inside:a.getBoundingClientRect().left>=-1&&a.getBoundingClientRect().right<=innerWidth+1}))})()');
      need(nav&&nav.length===7,'PLATFORM_NAV_COUNT_'+JSON.stringify(nav));
      need(nav.slice(0,6).map(a=>a.path).join('|')==='/research/|/blog/|/systems/|/methods/|/quantum/|/about/'&&nav.every(a=>a.visible&&a.inside),'PLATFORM_NAV_ORDER_OR_OVERFLOW_'+JSON.stringify(nav));
      result.checks.push('SEVEN_LINK_PLATFORM_NAV');
    }
    if(!selftest&&route==='/dashboards/equity-alpha/')need(await c.eval('document.querySelector("link[rel=canonical]")?.href')==='https://research.slackquant.com/dashboards/equity-alpha/','EQUITY_DASHBOARD_CANONICAL');
    if(!selftest&&(blogRoutes.includes(route)||route.startsWith('/blog/')&&legacyAliases[route])){
      if(route==='/blog/'){
        const articleLinks=await c.eval(`(()=>[...document.querySelectorAll('.blog-list-row h2 a[href]')].filter(a=>a.getClientRects().length).map(a=>new URL(a.href).pathname))()`);
        need(articleLinks.length===allBlogArticles.length&&new Set(articleLinks).size===articleLinks.length&&allBlogArticles.every(r=>articleLinks.includes(r)),'BLOG_INDEX_ROUTE_PARITY');
      }
      else{
        const article=await c.eval(`(()=>{const a=document.querySelector('.blog-prose');return {present:!!a,figures:[...(a?.querySelectorAll('figure img')??[])].map(i=>({alt:i.alt,loaded:i.complete&&i.naturalWidth>0,width:i.getBoundingClientRect().width,inside:i.getBoundingClientRect().right<=innerWidth+1})),source:!!a?.querySelector('.blog-sources'),canonical:document.querySelector('link[rel="canonical"]')?.href}})()`);
        need(article.present&&article.source&&article.figures.every(i=>i.alt&&i.loaded&&i.width>0&&i.inside)&&article.canonical==='https://research.slackquant.com'+(legacyAliases[route]??route),'BLOG_ARTICLE_VISUAL_CONTRACT_'+JSON.stringify(article));
      }
      result.checks.push('BLOG_SURFACE');
    }
    if(route===ramaResearch){
      const structure=await c.eval('(()=>[".detail-layout","#overview","#question","#design","#findings","#evidence","#interpretation","#methods","#citation"].every(s=>document.querySelector(s)))()');
      need(structure,'RAMA_PAPER_STRUCTURE_MISSING');
      need(s.links.some(x=>x.includes('/systems/tfaa/'))&&s.links.some(x=>x.includes('abstract_id=7757240')),'RAMA_COMPANION_LINK_MISSING');
      const plot=await c.eval('(()=>{const s=document.querySelector("#evidence svg.live-performance-svg");return {points:s?.querySelectorAll("circle").length||0,titles:s?[...s.querySelectorAll("circle title")].map(t=>t.textContent):[]}})()');
      need(plot.points===6&&plot.titles.length===6&&plot.titles.every(t=>t.includes("CAGR")&&t.includes("drawdown")),'RAMA_PEER_EXHIBIT_RENDER_'+JSON.stringify(plot));
      result.checks.push('RAMA_PEER_EXHIBIT_RENDER');
      result.checks.push('RAMA_PAPER_EVIDENCE_AND_IDENTITY');
    }
    if(route==='/quantum/'){
      for(const lab of quantumRoutes.slice(1))need(s.links.some(x=>new URL(x).pathname===lab),'QUANTUM_LAB_LINK_MISSING_'+lab);
      result.checks.push('QUANTUM_FOUR_EXPERIMENTS');
    }
    if(route==='/systems/tfaa/'){
      const evidence=await c.eval('(()=>["#empirical-evidence .live-performance-svg","#empirical-evidence .live-monthly-svg","#empirical-evidence .evidence-table","#operation","#methods .method-used-row"].every(s=>document.querySelector(s)))()');
      need(evidence,'RAMA_SYSTEM_EVIDENCE_MISSING');
      const clock=await c.eval('(()=>{const m=document.querySelector(".paper-meta")?.innerText||"";const p=document.querySelector("#empirical-evidence")?.innerText||"";return m.includes("Public live")&&m.includes("Completed through")&&p.includes("Calendar-month performance is completed through")&&p.includes("execution-to-execution holding periods through")&&p.includes("Recent Completed Monthly Returns")})()');
      need(clock,'RAMA_CALENDAR_AND_HOLDING_CLOCK_DISCLOSURE');
      const signalCopy=await c.eval('(()=>{const op=document.querySelector("#operation")?.innerText||"";return op.includes("Effective signal:")&&!op.includes("Last completed signal:")})()');
      need(signalCopy,'TFAA_EFFECTIVE_SIGNAL_DISTINCTION');
      result.checks.push('RAMA_SYSTEM_COMPLETED_EVIDENCE');
    }
    if(route===ramaResearch||route==='/systems/tfaa/'||route==='/systems/'){
      const links=await c.eval('(()=>[...document.querySelectorAll("a[href]")].filter(a=>new URL(a.href).pathname==="/systems/tfaa/dashboard/").map(a=>({target:a.target,rel:a.rel,app:a.dataset.sqDashboardApp})))()');
      need(links.length>=1&&links.every(a=>a.target==='_blank'&&a.rel.includes('noopener')&&a.rel.includes('noreferrer')&&a.app==='true'),'RAMA_DASHBOARD_LINK_POLICY_'+JSON.stringify(links));
      result.checks.push('RAMA_DASHBOARD_NEW_TAB');
    }
    if(route===ramaResearch||route==='/systems/tfaa/'){
      const layout=await c.eval('(()=>{const scope=document.querySelector("main .rama-detail-layout");const group=scope?.querySelector(".documentation-artifacts");if(!group)return null;const cards=[...group.querySelectorAll(":scope > .artifact")];const box=e=>e.getBoundingClientRect();return {count:cards.length,groupGap:box(group).top-box(group.previousElementSibling).bottom,columns:getComputedStyle(group).gridTemplateColumns,cards:cards.map(a=>{const parts=[".artifact-kicker","strong","small",".artifact-action"].map(q=>a.querySelector(q));if(parts.some(x=>!x))return null;const rects=parts.map(box);const style=getComputedStyle(a);return {stacked:style.display==="flex"&&style.flexDirection==="column",separated:rects.slice(1).every((r,i)=>r.top>=rects[i].bottom+2),contained:rects.every(r=>r.left>=box(a).left-1&&r.right<=box(a).right+1&&r.bottom<=box(a).bottom+1),title:parts[1].textContent,action:parts[3].textContent}})}})()');
      need(layout&&layout.count===2&&layout.groupGap>=12&&layout.cards.every(a=>a&&a.stacked&&a.separated&&a.contained),'RAMA_RESOURCE_CARD_VISUAL_LAYOUT_'+JSON.stringify(layout));
      need(layout.cards.some(a=>a.title==='TFAA Public Dashboard'&&a.action==='Open Dashboard ↗'),'RAMA_RESOURCE_CARD_LABEL');
      need(mode.name!=='mobile'||layout.columns.trim().split(/\s+/).length===1,'RAMA_MOBILE_CARD_COLUMNS_'+layout.columns);
      result.checks.push('RAMA_RESOURCE_CARD_LAYOUT_AND_TEXT');

    }
    if(route==='/research/mvar/'){
      need(s.h1.includes('Multi-View Asset Rotation')&&s.links.some(x=>x.includes('abstract_id=7770281'))&&s.links.some(x=>new URL(x).pathname==='/systems/mvar/')&&s.links.some(x=>new URL(x).pathname==='/systems/mvar/dashboard/'),'MVAR_RESEARCH_IDENTITY_AND_LINKS');
      need(s.links.some(x=>new URL(x).pathname==='/resources/systems/f2r/MVAR_System_Documentation_v3.1.pdf'),'MVAR_CURRENT_DOCUMENTATION_LINK');
      result.checks.push('MVAR_RESEARCH_IDENTITY_AND_LINKS');
    }
    if(route==='/research/equity-alpha/')need(s.h1.includes('Global Equity Alpha')&&s.links.some(x=>x.includes('abstract_id=7622538')),'EQUITY_REVISED_PAPER_IDENTITY');
    if(route==='/research/adaa/')for(const p of ['/research/tfaa/','/research/mvar/','/systems/adaa/'])need(s.links.some(x=>new URL(x).pathname===p),'ADAA_RESEARCH_LINK_MISSING_'+p);
    if(researchDetailRoutes.includes(route)){
      if(['/research/adaa/','/research/momentum-market-regularity/','/research/beyond-average-accuracy/','/research/protection-patience/','/research/price-macro-decision/','/research/second-opinion-portfolio/'].includes(route)){
        const archives=await c.eval(`(()=>[...document.querySelectorAll('.repro-links .artifact')].filter(e=>[...e.querySelectorAll('a[href]')].some(a=>a.href.includes('zenodo.org/')||a.href.includes('doi.org/10.5281/zenodo.'))).map(e=>({title:e.querySelector('h3')?.innerText,action:e.querySelector('a')?.innerText.trim()})))()`);
        need(archives.length===1&&archives[0].title==='Zenodo Archive'&&archives[0].action==='Open Zenodo ↗','RESEARCH_DETAIL_ARCHIVE_LABEL_PARITY_'+JSON.stringify(archives));
        result.checks.push('RESEARCH_DETAIL_ARCHIVE_LABEL_PARITY');
      }
      if(route==='/research/momentum-market-regularity/'){
        // Publication exhibits are below the fold and intentionally loading="lazy".
        // Scroll each into view and decode before asserting a real image load.
        await c.eval('(async()=>{for(const img of document.querySelectorAll("figure.evidence-figure img")){img.scrollIntoView({block:"center"});try{await img.decode()}catch{} }window.scrollTo(0,0);return true})()');
      }
      const publication=await c.eval('(()=>{const d=document.querySelector(".detail-layout"),f=[...document.querySelectorAll("figure.evidence-figure")];const boxes=f.map(e=>({r:e.getBoundingClientRect().width,w:e.querySelector("img")?.naturalWidth||0,alt:!!e.querySelector("img")?.alt,link:!!e.querySelector("a[data-sq-fullsize-asset]")}));return {hasDetail:!!d,overview:!!document.querySelector("#overview"),question:!!document.querySelector("#question"),findings:!!document.querySelector("#findings"),citation:!!document.querySelector("#citation"),methods:!!document.querySelector("#methods"),figures:boxes}})()');
      need(publication.hasDetail&&publication.overview&&publication.question&&publication.findings&&publication.citation,'PAPER_HOUSE_STRUCTURE_MISSING');
      need(publication.methods,'PAPER_METHODS_USED_BLOCK_MISSING');
      result.paperFigures=publication.figures.length;
      if(route==='/research/momentum-market-regularity/'){
        need(publication.figures.length===4,'MOMENTUM_SELECTED_EXHIBITS_NOT_FOUR');
        need(publication.figures.every(f=>f.w>0&&f.alt&&f.link&&f.r>=250),'MOMENTUM_FIGURE_IMAGE_SIZE_ALT_OR_LINK_MISSING '+JSON.stringify(publication.figures));
        need(s.links.some(x=>x.includes('zenodo.24268624')),'MOMENTUM_CURRENT_V103_SOFTWARE_ARCHIVE_LINK_MISSING');
        result.checks.push('MOMENTUM_EXHIBIT_PARITY_4','MOMENTUM_FIGURE_RENDER_AND_FULLSIZE','SSRN_SOFTWARE_ARCHIVE_SEPARATION');
      }
      result.checks.push('PAPER_SHARED_HOUSE_STRUCTURE','PAPER_METHODS_LINK');
    }

    if(route==='/systems/mvar/'){
      // The global ExternalLinkPolicy runs after hydration and otherwise strips target="_blank".
      // Check actual effective anchors, not only the server-rendered JSX attributes.
      const links=await c.eval('(()=>[...document.querySelectorAll("a[href]")].filter(a=>new URL(a.href).pathname==="/systems/mvar/dashboard/").map(a=>({target:a.target,rel:a.rel,app:a.dataset.sqDashboardApp})))()');
      need(links.length===3,'F2R_DASHBOARD_LINK_COUNT_'+links.length);
      need(links.every(a=>a.target==='_blank'&&a.rel.includes('noopener')&&a.rel.includes('noreferrer')&&a.app==='true'),'F2R_DASHBOARD_NEW_TAB_POLICY_FAILURE_'+JSON.stringify(links));
      const detail=await c.eval('(()=>{const m=document.querySelector(".paper-meta")?.innerText||"";const p=document.querySelector("#process")?.innerText||"";return /Completed through 20\\d{2}-\\d{2}-\\d{2}/.test(m)&&p.includes("25% target weights")&&p.includes("10 basis points")})()');
      need(detail,'MVAR_SYSTEM_CLOCK_AND_IMPLEMENTATION_DISCLOSURE');
      result.checks.push('F2R_THREE_DASHBOARD_LINKS_NEW_TAB');
    }
    if(route.startsWith('/systems/')&&route!='/systems/'&&!route.endsWith('/dashboard/'))need(s.links.some(x=>route==='/systems/scenario-stress-lab/'?x.includes('multi-asset-scenario-stress-lab.streamlit.app'):x.includes('dashboard')),'DASHBOARD_LINK_MISSING');
    if(route==='/systems/pds/dashboard/'||route==='/systems/adaa/dashboard/'||route==='/systems/tfaa/dashboard/'||route==='/systems/afi/dashboard/'){
      const frame=await c.eval('(()=>{const f=document.querySelector("iframe"),d=f?.contentDocument;return {found:!!f,ready:d?.readyState||"",chars:(d?.body?.innerText||"").trim().length,src:f?.src||""}})()');
      need(frame.found&&frame.ready==='complete'&&frame.chars>=300,'DASHBOARD_IFRAME_NOT_RENDERED');
      result.iframe={src:frame.src,contentChars:frame.chars};result.checks.push('IFRAME_CONTENT_RENDERED');
      const publication=await c.eval('(()=>{const h=document.querySelector(".sq-publication-head"), f=document.querySelector("iframe");return {text:h?.innerText||"",visible:!!h&&h.getBoundingClientRect().height>0,space:!!f&&f.getBoundingClientRect().height>100}})()');
      need(publication.visible&&publication.space&&publication.text.includes('Completed'),'DASHBOARD_PUBLICATION_CONTEXT_MISSING');
      if(route==='/systems/tfaa/dashboard/')need(publication.text.includes('Latest finalized signal')&&publication.text.includes('Effective signal')&&publication.text.includes('Market data through'),'TFAA_SIGNAL_CLOCK_LABELS');
      result.checks.push('DASHBOARD_PUBLICATION_CONTEXT');
      if(route==='/systems/afi/dashboard/'){
        need(new URL(frame.src).origin===new URL(base).origin&&new URL(frame.src).pathname==='/assets/systems/afi/index.html','AFI_WRONG_IFRAME');
        const facts=await c.eval(`(()=>{const f=document.querySelector("iframe"),d=f.contentDocument,w=f.contentWindow,p=JSON.parse(d.getElementById("afi-chart-data").textContent),h=JSON.parse(d.getElementById("history-data").textContent);let ok=p.completed.dates.length>252&&p.forward===null&&!p.preview&&h.length>0;for(const tab of ["overview","performance","portfolio","methodology"]){const b=d.querySelector('[data-page="'+tab+'"]');b.click();ok&&=b.getAttribute("aria-selected")==="true"&&!d.getElementById(tab).hidden&&d.documentElement.scrollWidth<=d.documentElement.clientWidth+16;}d.querySelector('[data-page="portfolio"]').click();const sel=d.getElementById("month-select");ok&&=sel.options.length===h.length;for(const i of [0,h.length-1]){sel.selectedIndex=i;sel.dispatchEvent(new w.Event("change"));ok&&=d.getElementById("history-caption").textContent.startsWith(h[i][0])&&d.querySelectorAll(".history-bars button.selected").length===1;}d.querySelector('[data-page="performance"]').click();const charts=[...d.querySelectorAll("#performance .chart-section")];ok&&=charts.length===2;for(const chart of charts){const range=[...chart.querySelectorAll(".chart-ranges button")].find(x=>x.textContent.trim()==="All");if(!range){ok=false;continue;}range.click();const svg=chart.querySelector("svg"),legend=chart.querySelectorAll(".chart-legend button");for(const [key,date] of [["Home",p.completed.dates[0]],["End",p.completed.dates.at(-1)]]){svg.dispatchEvent(new w.KeyboardEvent("keydown",{key}));ok&&=chart.querySelector(".chart-readout strong").textContent===date;}legend[1].click();ok&&=legend[1].getAttribute("aria-pressed")==="false"&&chart.querySelectorAll("svg path").length===3;legend[1].click();ok&&=chart.querySelectorAll("svg path").length===4;}ok&&=!d.querySelector(".chart-download");return {ok,dates:p.completed.dates.length,targets:h.length,charts:charts.length,mark:[...d.querySelectorAll(".clocks b")].map(x=>x.textContent)}})()`);
        need(facts.ok&&facts.mark.every(x=>publication.text.includes(x)),'AFI_HOSTED_READER_PARITY '+JSON.stringify(facts));
        result.checks.push('AFI_HOSTED_READER_PARITY');
      }
      if(route==='/systems/tfaa/dashboard/'){
        // The canonical TFAA page deliberately embeds the existing byte-verified asset.
        // Storage path is not public-facing strategy branding; do not duplicate or rename the payload.
        need(new URL(frame.src).origin===new URL(base).origin&&new URL(frame.src).pathname==='/assets/systems/rama/index.html','TFAA_WRONG_IFRAME');
        const brand=await c.eval('(()=>{const f=document.querySelector("iframe"),d=f.contentDocument;return {frameTitle:f.title,documentTitle:d.title}})()');
        need(brand.frameTitle==='TFAA Public Dashboard'&&brand.documentTitle==='TFAA | Portfolio Dashboard','TFAA_DASHBOARD_BRAND_'+JSON.stringify(brand));
        result.checks.push('TFAA_CANONICAL_EMBED_AND_BRAND');
        for(const name of ['overview','performance','history','signals','method']){
          const key=JSON.stringify(name);
          const ok=await c.eval('(()=>{const d=document.querySelector("iframe").contentDocument;const b=d.querySelector("button[data-page="+ '+key+' +"]");if(!b)return false;b.click();const p=d.getElementById('+key+');return b.getAttribute("aria-selected")==="true"&&p&&!p.hidden&&p.getBoundingClientRect().width>0})()');
          need(ok,'RAMA_TAB_NOT_ACTIVE_'+name);
          result.checks.push('RAMA_TAB_'+name+'_active');
        }
        const facts=await c.eval('(()=>{const d=document.querySelector("iframe").contentDocument;return {clock:!!d.querySelector("#clock")?.innerText.trim(),paper:!!d.querySelector("#paper table"),private:/PRIVATE REVIEW|v0\\.13/.test(d.body.innerText),width:d.documentElement.scrollWidth,viewport:d.documentElement.clientWidth}})()');
        need(facts.clock&&facts.paper&&!facts.private&&facts.width<=facts.viewport+16,'RAMA_RENDER_OR_OVERFLOW_'+JSON.stringify(facts));
        result.checks.push('RAMA_CLOCK_PAPER_AND_MOBILE');
        const dataCheck = await c.eval(`(async()=>{const f=document.querySelector("iframe"),d=f.contentDocument,w=f.contentWindow;
          const raw=[...d.scripts].find(s=>s.textContent.startsWith("const D="))?.textContent;
          const D=JSON.parse(raw.split("const D=")[1].split(",K=['GMV','EW','STATIC60_40']")[0]);
          const cutoff=D.ready?.signalClose??D.signal, q=D.policies.GMV, marks=new Map(q.daily.map(r=>[r[0],r[1]]));q.currentDaily.forEach(r=>marks.set(r[0],r[1]));
          const daily=[...marks].filter(r=>r[0]<=cutoff).sort((a,b)=>a[0].localeCompare(b[0])),month=cutoff.slice(0,7),previous=daily.filter(r=>r[0].slice(0,7)<month).at(-1);
          d.querySelector('[data-page="overview"]').click();
          const chart=d.querySelector('#overview-wealth .chart-focus')?.textContent||'';
          const recent=d.querySelector('#recent tbody tr')?.innerText||'';
          d.querySelector('[data-page="performance"]').click();d.querySelector('#period-mode').value='calendar';d.querySelector('#period-mode').dispatchEvent(new w.Event('change'));
          const year=[...d.querySelectorAll('#matrix tbody tr')].find(r=>r.cells[0].textContent===month.slice(0,4));
          const rolling=d.querySelector('#rolling .chart-focus')?.textContent||'';
          const expected=((daily.at(-1)[1]/previous[1]-1)*100).toFixed(2)+'%';
          const monthly=year?.cells[Number(month.slice(5))]?.textContent||'';
          let blob=null;const create=w.URL.createObjectURL,click=w.HTMLAnchorElement.prototype.click;
          let dailyCsv='',returnsCsv='',historyCsv='';
          try{w.URL.createObjectURL=b=>{blob=b;return 'blob:qa'};w.HTMLAnchorElement.prototype.click=()=>{};
            d.getElementById('daily-export').click();dailyCsv=await blob.text();
            d.getElementById('return-export').click();returnsCsv=await blob.text();
            d.querySelector('[data-page="history"]').click();d.getElementById('history-export').click();historyCsv=await blob.text();
          }finally{w.URL.createObjectURL=create;w.HTMLAnchorElement.prototype.click=click}
          const first=d.querySelector('#weights tbody tr')?.textContent||'';
          return {cutoff,chart,recent,rolling,monthly,expected,dailyLast:dailyCsv.trim().split(/\\r?\\n/).at(-1),returnLast:returnsCsv.trim().split(/\\r?\\n/).at(-1),historyLast:historyCsv.trim().split(/\\r?\\n/).at(-1),ready:!!D.ready,readyDate:D.ready?.signalClose,scheduled:D.readyExecution,first};
        })()`);
        need(dataCheck.chart.includes(dataCheck.cutoff)&&dataCheck.rolling.includes(dataCheck.cutoff)&&dataCheck.recent.includes(dataCheck.cutoff.slice(0,7))&&dataCheck.recent.includes(dataCheck.expected)&&dataCheck.monthly===dataCheck.expected&&dataCheck.dailyLast.startsWith('"'+dataCheck.cutoff+'"')&&dataCheck.returnLast.startsWith('"'+dataCheck.cutoff.slice(0,7)+'"'),'TFAA_CALENDAR_TABLE_CHART_CSV_MISMATCH '+JSON.stringify(dataCheck));
        if(dataCheck.ready)need(dataCheck.first.includes('TARGET READY')&&dataCheck.first.includes(dataCheck.readyDate)&&dataCheck.first.includes(dataCheck.scheduled)&&dataCheck.historyLast.includes('"TARGET_READY"')&&dataCheck.historyLast.includes('"'+dataCheck.readyDate+'"'),'TFAA_READY_HISTORY_CSV_MISMATCH '+JSON.stringify(dataCheck));
        result.checks.push('TFAA_CALENDAR_TABLE_CHART_CSV_AND_READY_PARITY');
        const singleMtd=await c.eval('(()=>{const d=document.querySelector("iframe").contentDocument;return !/Holding MTD|OPEN · MTD/.test(d.body.textContent)&&!d.querySelector("#kpis")?.textContent.includes("Calendar MTD")})()');
        need(singleMtd,'TFAA_DUPLICATE_MTD');
        result.checks.push('TFAA_SINGLE_MTD');
        const guides=await c.eval(`(()=>{const d=document.querySelector("iframe").contentDocument,w=d.defaultView;let count=0,ok=true;for(const tab of ['overview','performance']){d.querySelector('[data-page="'+tab+'"]').click();for(const svg of d.querySelectorAll('#'+tab+' svg[data-sq-calendar-axis]')){const cursor=svg.querySelector('line[id]');if(!cursor)continue;count++;ok&&=!svg.querySelector('line[stroke-dasharray="4 4"]:not([id])')&&cursor.getAttribute('visibility')==='hidden';svg.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Home'}));ok&&=cursor.getAttribute('visibility')==='visible';svg.dispatchEvent(new w.PointerEvent('pointerleave'));ok&&=cursor.getAttribute('visibility')==='hidden';svg.dispatchEvent(new w.KeyboardEvent('keydown',{key:'End'}));ok&&=cursor.getAttribute('visibility')==='visible';svg.dispatchEvent(new w.Event('blur'));ok&&=cursor.getAttribute('visibility')==='hidden';}}return {ok,count}})()`);
        need(guides.ok&&guides.count>=3,'TFAA_CHART_GUIDE_VISIBILITY '+JSON.stringify(guides));result.checks.push('TFAA_CHART_GUIDE_VISIBILITY');
        const copyCheck=await c.eval(`(()=>{const d=document.querySelector("iframe").contentDocument,w=d.defaultView,raw=[...d.scripts].find(s=>s.textContent.startsWith("const D=")).textContent,D=JSON.parse(raw.split("const D=")[1].split(",K=['GMV','EW','STATIC60_40']")[0]);const fit=[];d.querySelector('[data-page="overview"]').click();const rows=[...d.querySelectorAll('#changes tbody tr')],prior=D.policies.GMV.rows.at(-1)[4],target=D.official.target;let ok=d.querySelector('#changes th:last-child').textContent==='Change (pp)'&&rows.every(r=>{const asset=r.cells[0].textContent.trim(),delta=100*((target[asset]??0)-(prior[asset]??0));return r.cells[3].textContent.endsWith(' pp')&&Math.abs(parseFloat(r.cells[3].textContent)-delta)<=.00500001});const preview=d.querySelector('#overview-preview > small')?.textContent||'';if(D.ready)ok&&=preview==='Scheduled execution: '+D.readyExecution;else if(D.preview)ok&&=preview==='Preview as of '+D.through+' · not executed';for(const id of ['changes','state-summary']){const t=d.getElementById(id);fit.push(t.scrollWidth<=t.clientWidth+2)}d.querySelector('[data-page="performance"]').click();for(const id of ['comparison','annual']){const t=d.getElementById(id);fit.push(t.scrollWidth<=t.clientWidth+2)}return {ok,fit,rows:rows.length}})()`);
        need(copyCheck.ok&&copyCheck.fit.every(Boolean),'TFAA_PRESENTATION_PARITY '+JSON.stringify(copyCheck));console.log('TFAA_PRESENTATION_PASS',mode.name,JSON.stringify(copyCheck));result.checks.push('TFAA_PRESENTATION_PARITY');

      }
      if(route==='/systems/adaa/dashboard/'){
        let readerReady=false;
        for(let attempt=0;attempt<25&&!readerReady;attempt++){
          readerReady=await c.eval('document.querySelector("iframe")?.contentDocument?.documentElement?.dataset.sqPortfolioReaderReady==="adaa"');
          if(!readerReady)await pause(200);
        }
        need(readerReady,'ADAA_READER_NOT_READY');result.checks.push('ADAA_READER_READY');
        const hasComponents=await c.eval('!!document.querySelector("iframe").contentDocument.querySelector("button[data-tab=components]")');
        const design=results.find(x=>x.route==='/systems/adaa/'&&x.viewport===mode.name);
        const integrated=design?.architectureState==='active';
        need(!!design?.architectureState,'ADAA_OPERATING_IDENTITY_UNKNOWN');
        need(hasComponents===integrated,'ADAA_COMPONENT_TAB_VERSION_MISMATCH');
          if(mode.name==='mobile'){
            const tabs=await c.eval(`(()=>{const d=document.querySelector("iframe").contentDocument,items=[...d.querySelectorAll("nav.tabs > button[data-tab]")];return {count:items.length,fit:items.every(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=-1&&r.right<=d.documentElement.clientWidth+1})}})()`);
            need(tabs.count===(integrated?4:3)&&tabs.fit,'ADAA_MOBILE_TAB_VISIBILITY '+JSON.stringify(tabs));result.checks.push('ADAA_MOBILE_TAB_VISIBILITY');
          }
        const dates=await c.eval('(()=>{const f=document.querySelector("iframe"),s=f.contentWindow.ADAA_SNAPSHOT,c=s.decision_clock;return {market:c.market_data_through||s.decision_monitor.market_data_through,signal:c.official_signal_month,head:document.querySelector(".sq-publication-head").innerText}})()');
        need(dates.head.includes(dates.market)&&dates.head.includes(dates.signal),'ADAA_PUBLIC_CLOCK_PARITY');
        result.checks.push('ADAA_PUBLIC_CLOCK_PARITY');
        const adaBook=await fetch(base+'/assets/systems/adaa/ADAA_Portfolio_Target_History.xlsx',{signal:AbortSignal.timeout(20000)});
        const adaBytes=new Uint8Array(await adaBook.arrayBuffer());
        need(adaBook.ok&&adaBytes.length>100&&adaBytes[0]===80&&adaBytes[1]===75,'ADAA_HISTORY_WORKBOOK_INVALID');
        result.checks.push('ADAA_HISTORY_WORKBOOK_ZIP');
        result.operatingArchitecture=integrated?(design.coreVersion==='V3'?'INTEGRATED_EIGHT_STRATEGY':'INTEGRATED_SEVEN_STRATEGY'):'PREVIOUS_PORTFOLIO_DEFINITION';
        if(!integrated)result.cutoverStatus='HOLD_NOT_ADOPTED';
        for(const name of ['monitor','overview',...(hasComponents?['components']:[]),'allocations']){
          const key=JSON.stringify(name);
          const ok=await c.eval('(()=>{const d=document.querySelector("iframe").contentDocument;const b=d.querySelector("button[data-tab="+'+key+'+"]");if(!b)return false;b.click();return b.classList.contains("active")})()');
          need(ok,'ADAA_TAB_NOT_ACTIVATED_'+name);result.checks.push('ADAA_TAB_'+name+'_active');
          if(name==='monitor'&&integrated){
            const monitor=await c.eval(`(()=>{const d=document.querySelector("iframe").contentDocument,s=d.defaultView.ADAA_SNAPSHOT,t=d.querySelector("#portfolio-state table"),rows=[...t.tBodies[0].rows],head=t.tHead.rows[0],state=[...d.querySelectorAll("#kpi-primary .kpi")].find(x=>x.querySelector(".kpi-label").textContent==="Next Target")?.querySelector(".kpi-value")?.textContent,near=(v,n)=>typeof n==="number"&&Math.abs(parseFloat(v)-100*n)<=.05000001;const pending=state==="PENDING"&&rows.every(r=>r.cells[3].textContent.trim()==="—"&&r.cells[4].textContent.trim()==="—");const parity=rows.length===s.portfolio_state.length&&rows.every(r=>{const z=s.portfolio_state.find(z=>z.Asset===r.cells[0].textContent.trim());if(!z||!near(r.cells[1].textContent,z.Official_Target)||!near(r.cells[2].textContent,z.Current_Drift))return false;if(pending)return r.cells[3].hidden&&r.cells[4].hidden;const ready=state==="TARGET READY",a=ready?z.Target_Ready:z.Preview_Target,b=ready?z.Ready_Delta:z.Preview_Delta;return (a==null?r.cells[3].textContent.trim()==="—":near(r.cells[3].textContent,a))&&(b==null?r.cells[4].textContent.trim()==="—":near(r.cells[4].textContent,b))});return {ok:parity&&head.cells[1].textContent==="Effective Target"&&(pending?head.cells[3].hidden&&head.cells[4].hidden:head.cells[4].textContent==="Change (pp)")&&!d.getElementById("clock-meta")&&d.querySelectorAll("#kpi-primary .kpi").length===6&&d.querySelectorAll(".sq-adaa-compact-metrics .contract-row").length===3,rows:rows.length,state}})()`);
            const nextClock=await c.eval(`(()=>{const d=document.querySelector("iframe").contentDocument,s=d.defaultView.ADAA_SNAPSHOT,c=s.decision_clock,rows=[...d.querySelectorAll("#decision-clock .contract-row")],next=rows.find(r=>r.querySelector("span")?.textContent==="Next scheduled execution"),expected=c.ready_execution_close;return {ok:!d.querySelector("#decision-clock").innerText.includes("Not finalized")&&(expected?next?.querySelector("strong")?.textContent===expected:!next)}})()`);
            need(nextClock.ok,'ADAA_CONFIRMED_EXECUTION_CLOCK');result.checks.push('ADAA_CONFIRMED_EXECUTION_CLOCK');
            need(monitor.ok,'ADAA_MONITOR_COPY_AND_PARITY '+JSON.stringify(monitor));console.log('ADAA_MONITOR_COPY_PASS',mode.name,JSON.stringify(monitor));result.checks.push('ADAA_MONITOR_COPY_AND_PARITY');
          }
          if(name==='monitor'&&integrated&&mode.name==='mobile'){const fits=await c.eval('(()=>{const w=document.querySelector("iframe").contentDocument.querySelector("#portfolio-state .table-wrap");return !!w&&w.scrollWidth<=w.clientWidth+2})()');need(fits,'ADAA_MONITOR_MOBILE_TABLE_OVERFLOW');result.checks.push('ADAA_MONITOR_MOBILE_TABLE_FIT');}
          if(name==='overview'&&integrated){
            let referenceReady=false;
            for(let attempt=0;attempt<20&&!referenceReady;attempt++){
              referenceReady=await c.eval('(()=>{const d=document.querySelector("iframe").contentDocument,h=d.querySelector("#performance-chart");return h?.querySelectorAll("polyline.chart-line,path.chart-line").length===3&&h.innerText.includes("SPY/AGG 60/40")&&h.innerText.includes("BIL cash")})()');
              if(!referenceReady)await pause(200);
            }
            need(referenceReady,'ADAA_USD_REFERENCE_CHART_MISSING');
            result.checks.push('ADAA_USD_REFERENCE_CHART_RESTORED');
            let dailyReady=false;
            for(let attempt=0;attempt<30&&!dailyReady;attempt++){
              dailyReady=await c.eval('document.querySelector("iframe").contentDocument.querySelector("#performance-chart svg")?.dataset.sqDaily==="ready"');
              if(!dailyReady)await pause(200);
            }
            need(dailyReady,'ADAA_DAILY_CHART_NOT_READY');
            const dailyChart=await c.eval(`(async()=>{const f=document.querySelector("iframe"),d=f.contentDocument,w=f.contentWindow,s=d.querySelector("#performance-chart svg"),focus=d.querySelector(".sq-adaa-daily-focus"),v3=w.ADAA_SNAPSHOT.snapshot_meta.contract_id==="ADAA_VIEW_SNAPSHOT_V3_0",native=w.ADAA_SNAPSHOT.daily_chart,refs=v3?new Map(native.comparison.map(z=>[z.date,z])):null,data=v3?{dates:native.primary.map(z=>z.date),series:[{values:native.primary.map(z=>z.wealth)},{values:native.primary.map(z=>refs.get(z.date)?.SPY_AGG_60_40??null)},{values:native.primary.map(z=>refs.get(z.date)?.BIL_CASH??null)}]}:await w.fetch("../../../data/systems/adaa/daily-performance.json").then(r=>r.json());const paths=[...s.querySelectorAll("polyline.chart-line")];let ok=Number(s.dataset.observations)===data.dates.length&&paths.length===3&&paths.every((p,i)=>Number(p.dataset.observations)===data.series[i].values.filter(v=>v!==null).length);for(const [key,i] of [["Home",0],["ArrowRight",1],["End",data.dates.length-1],["ArrowLeft",data.dates.length-2]]){s.dispatchEvent(new w.KeyboardEvent("keydown",{key}));ok&&=focus.dataset.date===data.dates[i]&&[...focus.querySelectorAll("[data-series]")].every((el,j)=>el.dataset.value===(data.series[j].values[i]===null?"":String(data.series[j].values[i])));}return {ok,observations:data.dates.length,series:paths.map(p=>Number(p.dataset.observations)),first:data.dates[0],last:data.dates.at(-1)}})()`);
            need(dailyChart.ok,'ADAA_DAILY_CHART_PARITY '+JSON.stringify(dailyChart));console.log('ADAA_DAILY_CHART_PASS',mode.name,JSON.stringify(dailyChart));result.checks.push('ADAA_DAILY_CHART_PARITY');

            const framework=await c.eval('(()=>{const d=document.querySelector("iframe").contentDocument,t=d.querySelector(".framework-card")?.innerText||"";return ["HAA and BAA","ADM emphasizes","FAA considers","minimum-variance position sizing","machine-learning forecasts","LAA retains most","next common ETF trading close","not included in ADAA"].every(x=>t.includes(x))&&!t.includes("slow-moving allocation overlay")})()');
            need(framework,'ADAA_FRAMEWORK_CLARITY');result.checks.push('ADAA_FRAMEWORK_CLARITY');
            if(design.coreVersion==='V3'){const df=await c.eval('document.querySelector("iframe").contentDocument.querySelector(".framework-card").innerText.includes("Defense First adds a defensive allocation approach")');need(df,'ADAA_DF_FRAMEWORK_CLARITY');result.checks.push('ADAA_DF_FRAMEWORK_CLARITY');}

            // V3 daily chart is native and can be ready before the asynchronous monthly reference CSVs.
            // Wait for all three actual source columns; do not accept Core-only or relax cell parity.
            await c.eval(`document.querySelector("iframe").contentDocument.querySelector('[data-subtab="monthly"]').click()`);
            let monthlyReferencesReady=false;
            for(let attempt=0;attempt<80&&!monthlyReferencesReady;attempt++){
              monthlyReferencesReady=await c.eval(`(()=>{const d=document.querySelector("iframe").contentDocument,root=d.querySelector("[data-sq-monthly-calendar]"),select=root?.querySelector("select"),table=root?.querySelector("details table");return select?.options.length===3&&table?.tHead?.rows[0]?.cells.length===4})()`);
              if(!monthlyReferencesReady)await pause(250);
            }
            need(monthlyReferencesReady,"ADAA_MONTHLY_REFERENCES_NOT_READY");
            const calendar=await c.eval(`(async()=>{const d=document.querySelector("iframe").contentDocument;const root=d.querySelector('[data-sq-monthly-calendar]'),matrix=root?.querySelector('#sq-adaa-month-matrix'),select=root?.querySelector('select'),original=root?.querySelector('details table');if(!root||!matrix||!select||!original)return {ok:false};const rows=new Map([...original.tBodies[0].rows].map(r=>[r.cells[0].textContent.trim(),r]));let ok=select.options.length===3&&matrix.tHead.rows[0].cells.length===13,matches=0;for(let col=1;col<=select.options.length;col++){select.value=String(col);select.dispatchEvent(new d.defaultView.Event('change'));for(const row of matrix.tBodies[0].rows){const year=row.cells[0].textContent.trim();for(let m=1;m<=12;m++){const key=year+'-'+String(m).padStart(2,'0'),cell=row.cells[m];ok&&=cell.dataset.period===key&&cell.textContent.trim()===(rows.get(key)?.cells[col].textContent.trim()??'—');if(rows.has(key))matches++;}}}d.querySelector('[data-subtab="annual"]').click();await new Promise(r=>setTimeout(r,50));ok&&=!!d.querySelector('#performance-table table')&&!d.querySelector('[data-sq-monthly-calendar]');d.querySelector('[data-subtab="summary"]').click();return {ok,matches,expected:rows.size*3}})()`);
            need(calendar.ok&&calendar.matches===calendar.expected,'ADAA_MONTHLY_CALENDAR_PARITY '+JSON.stringify(calendar));console.log('ADAA_MONTHLY_CALENDAR_PASS',mode.name,JSON.stringify(calendar));result.checks.push('ADAA_MONTHLY_CALENDAR_PARITY');

          }
          if(name==='components'){
            const roster=await c.eval('document.querySelector("iframe").contentDocument.body.innerText');
            need(['HAA','BAA','ADM','FAA','LAA','TFAA','MVAR'].every(x=>roster.includes(x)),'ADAA_COMPONENT_ROSTER_MISSING');
            const names=await c.eval('Array.from(document.querySelector("iframe").contentDocument.querySelectorAll("#component-roster tbody tr")).map(r=>r.cells[0].textContent.trim().split(" · ")[0])');
            need(names.join(',')===(design.coreVersion==='V3'?'HAA,BAA,ADM,FAA,LAA,TFAA,MVAR,DF':'HAA,BAA,ADM,FAA,LAA,TFAA,MVAR'),'ADAA_COMPONENT_ROSTER_IDENTITY_'+JSON.stringify(names));
            result.checks.push(design.coreVersion==='V3'?'ADAA_EIGHT_CONSTITUENTS_VISIBLE':'ADAA_SEVEN_CONSTITUENTS_VISIBLE');
            if(mode.name==='mobile'&&integrated){const fits=await c.eval('(()=>{const w=document.querySelector("iframe").contentDocument.querySelector("#component-roster .table-wrap");return !!w&&w.scrollWidth<=w.clientWidth+2})()');need(fits,'ADAA_COMPONENT_MOBILE_TABLE_OVERFLOW');result.checks.push('ADAA_COMPONENT_MOBILE_TABLE_FIT');}

          }
        }
      }
      if(route==='/systems/pds/dashboard/'){
        // Both source-owned cockpit versions expose the same six operating views.
        // A click is not proof of activation: check the actual selected control and visible content.
        const views=[['Adaptive','adaptive'],['Preview','preview'],['FX','fxperf'],['Performance','coreperf'],['Portfolio','weights'],['Core','core']];
        const design=results.find(x=>x.route==='/systems/pds/'&&x.viewport===mode.name);
        need(!!design?.architectureState,'PDS_OPERATING_IDENTITY_UNKNOWN');
        result.operatingArchitecture=design.architectureState==='active'?(design.coreVersion==='V3'?'INTEGRATED_EIGHT_STRATEGY':'INTEGRATED_SEVEN_STRATEGY'):'PREVIOUS_PORTFOLIO_DEFINITION';
        if(design.architectureState!=='active')result.cutoverStatus='HOLD_NOT_ADOPTED';
        const pdsReceipt=await fetch(base+'/assets/systems/pds/PDS_PUBLIC_DASHBOARD_RECEIPT.json',{signal:AbortSignal.timeout(20000)}).then(r=>{need(r.ok,'PDS_RECEIPT_HTTP');return r.json()});
        if(design.architectureState==='active'){
          let presentationReady=false;
          for(let attempt=0;attempt<30&&!presentationReady;attempt++){
            presentationReady=await c.eval('(()=>{const f=document.querySelector("iframe");return f?.dataset.pdsReaderState==="ready"&&getComputedStyle(f).visibility==="visible"&&f.contentDocument?.getElementById("pds-reader-style")?.dataset.ready==="true"})()');
            if(!presentationReady)await pause(100);
          }
          need(presentationReady,'PDS_READER_PRESENTATION_NOT_READY');
          result.checks.push('PDS_READER_PRESENTATION_READY');
          if(mode.name==='mobile'){
            const tabs=await c.eval(`(()=>{const d=document.querySelector("iframe").contentDocument,items=[...d.querySelectorAll(".sidebar .side-nav button")];return {count:items.length,fit:items.every(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=-1&&r.right<=d.documentElement.clientWidth+1})}})()`);
            need(tabs.count===6&&tabs.fit,'PDS_MOBILE_TAB_VISIBILITY '+JSON.stringify(tabs));result.checks.push('PDS_MOBILE_TAB_VISIBILITY');
          }
        }
        const pdsHead=await c.eval('document.querySelector(".sq-publication-head").innerText');
        need(pdsHead.includes(pdsReceipt.official_mark_through)&&pdsHead.includes(pdsReceipt.official_signal_period),'PDS_PUBLIC_CLOCK_PARITY');
        const pdsBook=await fetch(base+'/assets/systems/pds/PDS_Portfolio_History_Current_Definition.xlsx',{signal:AbortSignal.timeout(20000)});
        const pdsBytes=new Uint8Array(await pdsBook.arrayBuffer());
        need(pdsBook.ok&&pdsBytes.length>100&&pdsBytes[0]===80&&pdsBytes[1]===75,'PDS_HISTORY_WORKBOOK_INVALID');
        result.checks.push('PDS_PUBLIC_CLOCK_AND_HISTORY_WORKBOOK');
        for(const [name,legacyKey] of views){
          const args=JSON.stringify([name,legacyKey]);
          const facts=await c.eval('(([name,key])=>{const d=document.querySelector("iframe").contentDocument;const find=()=>[...d.querySelectorAll("[role=tab]")].find(x=>x.innerText.trim()===name)||[...d.querySelectorAll("button[data-page]")].find(x=>x.dataset.page===key&&x.innerText.trim().replace(/^[^A-Za-z]+/,"").trim()===name);const b=find();if(!b)return {found:false};b.click();const a=find();if(!a)return {found:true,active:false};const modern=a.getAttribute("role")==="tab";const panel=modern?d.getElementById(a.getAttribute("aria-controls")):d.querySelector("main")||d.querySelector(".main")||d.body;return {found:true,active:modern?a.getAttribute("aria-selected")==="true":a.classList.contains("active"),visible:!!panel&&!panel.hidden&&panel.getClientRects().length>0,chars:(panel?.innerText||"").trim().length}})('+args+')');
          need(facts.found&&facts.active&&facts.visible&&facts.chars>60,'PDS_TAB_NOT_ACTIVE_'+name+'_'+JSON.stringify(facts));
          if(name==='Core'&&design.architectureState==='active'){
            const enhanced=await c.eval('(()=>{const d=document.querySelector("iframe").contentDocument;const c=d.querySelector("#panel-0");return {data:!!d.defaultView.PDL_DATA?.cockpit,chart:c?.querySelector("svg[data-reader-chart=true]")?.querySelectorAll(".pds-chart-tick").length||0,ytd:[...c.querySelectorAll("#overview th")].some(x=>x.textContent.trim()==="Current YTD")}})()');
            need(enhanced.data&&enhanced.chart>4&&enhanced.ytd,'PDS_CORE_READER_ENHANCEMENT_MISSING '+JSON.stringify(enhanced));
            result.checks.push('PDS_CORE_READER_ENHANCEMENT');
          }
          if(name==='Preview'&&design.architectureState==='active'){
            const execution=await c.eval(`(()=>{const d=document.querySelector("iframe").contentDocument,n=d.defaultView.PDL_DATA.cockpit.next_target,p=d.querySelector(".pds-preview-summary"),f=[...p.querySelectorAll(".pds-preview-fact")].find(x=>x.querySelector("small")?.textContent==="Next scheduled execution");return {ok:!p.innerText.includes("Not finalized")&&(n.status==="TARGET_READY"&&n.execution?f?.querySelector("strong")?.textContent===n.execution:!f)}})()`);
            need(execution.ok,'PDS_CONFIRMED_EXECUTION_CLOCK');result.checks.push('PDS_CONFIRMED_EXECUTION_CLOCK');
          }
          if(name==='Adaptive'&&design.architectureState==='active'){
            const enhanced=await c.eval('(()=>{const d=document.querySelector("iframe").contentDocument,n=d.defaultView.PDL_DATA?.cockpit?.next_target,p=d.querySelector("#panel-1");const k=[...p.querySelectorAll(".kpi")].find(x=>x.querySelector("span")?.textContent.trim()==="Next risk budget");return {chart:!!p.querySelector(".pds-adaptive-control svg"),pending:n?.status==="PENDING_SOURCE_PREVIEW"&&n.risk_budget==null,budget:k?.querySelector("b")?.textContent.trim()}})()');
            need(enhanced.chart&&(!enhanced.pending||enhanced.budget==="Pending"),'PDS_ADAPTIVE_READER_ENHANCEMENT_MISSING '+JSON.stringify(enhanced));
            result.checks.push('PDS_ADAPTIVE_READER_ENHANCEMENT');
          }
          if(name==='Performance'&&design.architectureState==='active'){
            const detail=await c.eval(`(()=>{const d=document.querySelector("iframe").contentDocument,p=d.querySelector("#panel-4"),reference=p.querySelector(".pds-performance-reference");const ids=["reference-metrics","reference-annual","reference-monthly"];return {first:!!p.querySelector("article.card")?.querySelector("#common-metrics"),sections:p.querySelectorAll(".pds-detail-section").length,charts:p.querySelectorAll(".pds-common-chart svg[data-reader-chart=true]").length,labels:ids.every(id=>{const table=d.getElementById(id),container=table?.closest(".pds-monthly-calendar")??table?.closest(".table-wrap");return container?.previousElementSibling?.classList.contains("pds-detail-label")}),ref:!!reference,range:!!p.querySelector('select[aria-label="Performance chart period"]')}})()`);
            need(detail.first&&detail.sections===4&&detail.charts===2&&detail.labels&&detail.ref&&detail.range,'PDS_PERFORMANCE_DETAIL_LAYOUT '+JSON.stringify(detail));
            result.checks.push('PDS_PERFORMANCE_DETAIL_LAYOUT');
            const calendars=await c.eval(`(()=>{const d=document.querySelector("iframe").contentDocument;return [["monthly","annual",6],["reference-monthly","reference-annual",3]].map(([id,annualId,count])=>{const root=d.querySelector('.pds-monthly-calendar[data-source="'+id+'"]'),original=d.getElementById(id),annual=d.getElementById(annualId),matrix=d.getElementById(id+"-calendar"),select=root?.querySelector("select"),details=root?.querySelector("details");if(!root||!original||!annual||!matrix||!select||!details)return {id,ok:false};const text=c=>c?.textContent.trim()??"",raw=c=>c?.dataset.raw??text(c);const months=new Map([...original.tBodies[0].rows].map(r=>[text(r.cells[0]),r])),years=new Map([...annual.tBodies[0].rows].map(r=>[raw(r.cells[0]),r]));let matches=0,ok=select.options.length===count&&matrix.tHead.rows[0].cells.length===14&&!details.open&&original.closest("details")===details;for(let i=0;i<select.options.length;i++){select.value=String(i);select.dispatchEvent(new d.defaultView.Event("change"));const rows=[...matrix.tBodies[0].rows];ok&&=rows.length===years.size;for(const r of rows){const year=text(r.cells[0]);ok&&=years.has(year)&&r.cells.length===14;for(let j=1;j<=13;j++){const period=j===13?year:year+"-"+String(j).padStart(2,"0"),source=(j===13?years:months).get(period)?.cells[i+1],v=text(source),expected=!source||v==="Not available for this period"?"—":v;ok&&=text(r.cells[j])===expected&&r.cells[j].dataset.period===period&&(!source||r.cells[j].dataset.raw===raw(source));matches++;}}}select.value="0";select.dispatchEvent(new d.defaultView.Event("change"));details.open=true;ok&&=!!original.getClientRects().length;details.open=false;return {id,ok,matches,years:years.size,series:count}})})()`);
            need(calendars.length===2&&calendars.every(x=>x.ok&&x.matches===x.years*x.series*13),"PDS_MONTHLY_CALENDAR_PARITY "+JSON.stringify(calendars));console.log("PDS_MONTHLY_CALENDAR_PASS",mode.name,JSON.stringify(calendars));result.checks.push("PDS_MONTHLY_CALENDAR_PARITY");

          }
          if(name==='Portfolio'&&design.architectureState==='active'){
            const detail=await c.eval(`(()=>{const d=document.querySelector("iframe").contentDocument,p=d.querySelector("#panel-5"),q=d.defaultView.PDL_DATA?.cockpit,a=q?.assets||[],near=(s,v)=>Number.isFinite(v)&&Math.abs(parseFloat(s)-100*v)<=.00500001;const targets=[...p.querySelectorAll("#portfolio-targets tbody tr")];const targetParity=targets.length===a.length&&targets.every(r=>near(r.cells[1].textContent,q.effective.core[r.cells[0].textContent.trim()])&&near(r.cells[2].textContent,q.effective.adaptive[r.cells[0].textContent.trim()]));const history=["core","adaptive","blend"].map(k=>{const t=p.querySelector("#hist-"+k),g=p.querySelector("#hist-"+k+"-groups"),card=t?.closest("article"),svg=card?.querySelector("svg"),map=new Map(q.history[k].map(r=>[r.status+"|"+r.holding_period,r]));const rows=[...t.tBodies[0].rows],groups=[...g.tBodies[0].rows],headers=[...g.tHead.rows[0].cells].slice(2).map(c=>c.textContent.trim());return {k,rows:rows.length,parity:rows.every(r=>{const row=map.get(r.cells[0].textContent.trim()+"|"+r.cells[2].textContent.trim());return !!row&&row.signal_period===r.cells[1].textContent.trim()&&a.every((asset,i)=>near(r.cells[i+3].textContent,row[asset]))}),groups:groups.every(r=>{const row=map.get(r.cells[0].textContent.trim()+"|"+r.cells[1].textContent.trim());return !!row&&headers.every((key,i)=>near(r.cells[i+2].textContent,q.groups[key].reduce((s,asset)=>s+row[asset],0)))}),chart:!!svg&&!!(svg.compareDocumentPosition(t)&4)&&headers.join("|")===(a.includes("USDU")?"Equity|Fixed Income|Real Assets|Currency|Cash":"Equity|Fixed Income|Real Assets|Cash")&&svg.querySelectorAll("polygon").length===headers.length&&headers.every(key=>Array.isArray(q.groups[key])),filters:!!card.querySelector("select"),labels:card.querySelectorAll(".pds-detail-label").length}});return {targetParity,history,download:!!p.querySelector("a[download].pds-workbook-link")}})()`);
            need(detail.targetParity&&detail.download&&detail.history.every(h=>h.rows>0&&h.parity&&h.groups&&h.chart&&h.filters&&h.labels===2),'PDS_PORTFOLIO_DETAIL_PARITY '+JSON.stringify(detail));
            result.checks.push('PDS_PORTFOLIO_DETAIL_PARITY');
          }
          if(mode.name==="mobile"&&design.architectureState==='active'&&(name==="Portfolio"||name==="FX")){
            const id=name==="Portfolio"?"portfolio-targets":"fx-current";
            const fit=await c.eval('(()=>{const t=document.querySelector("iframe").contentDocument.getElementById('+JSON.stringify(id)+'),w=t?.closest(".table-wrap");return !!w&&w.scrollWidth<=w.clientWidth+2&&[...t.querySelectorAll("th,td")].every(c=>c.scrollWidth<=c.clientWidth+1)})()');
            need(fit,"PDS_SMALL_MOBILE_TABLE_FIT_"+name);result.checks.push("PDS_SMALL_MOBILE_TABLE_FIT_"+name);
          }
          result.checks.push('PDS_TAB_'+name+'_active');
          await pause(120);
        }
        if(design.architectureState==='active'){
          result.previewFixture=await checkPdsPreviewStates(c,mode);
          result.checks.push('PDS_PREVIEW_NONPUBLIC_ACTIVE_AND_READY_FIXTURES');
        }
      }
    }
    if(route==='/systems/mvar/dashboard/'){
      let mvarPreviewAssets=[];
      const docLinks=await c.eval('(()=>[...document.querySelectorAll(".f2r-head a[href]")].map(a=>new URL(a.href).pathname).filter(p=>/MVAR_System_Documentation_.*\\.pdf$/.test(p)))()');
      need(docLinks.length===1&&docLinks[0]===mvarDocHref,'MVAR_DASHBOARD_DOCUMENTATION_LINK');
      result.checks.push('MVAR_DASHBOARD_DOCUMENTATION_LINK');
      for(const name of ['Current Portfolio','Performance','Portfolio History','System']){
        const key=JSON.stringify(name);
        const click=await c.eval('(()=>{const b=[...document.querySelectorAll(".f2r-tabs button")].find(x=>x.textContent.trim()==='+key+');if(!b)return false;b.click();return true})()');
        need(click,'F2R_TAB_NOT_FOUND_'+name);await pause(180);
        const active=await c.eval('(()=>{const b=[...document.querySelectorAll(".f2r-tabs button")].find(x=>x.textContent.trim()==='+key+');return b?.getAttribute("aria-current")==="page"})()');
        need(active,'F2R_TAB_NOT_ACTIVATED_'+name);result.checks.push('F2R_TAB_'+name+'_active');
        if(name==='System'){
          const links=await c.eval('(()=>[...document.querySelectorAll("a[href]")].filter(a=>a.getClientRects().length).map(a=>new URL(a.href).pathname).filter(p=>p.includes("/MVAR_System_Documentation_")&&p.endsWith(".pdf")))()');
          need(links.length===2&&links.every(p=>p===mvarDocHref),'MVAR_SYSTEM_TAB_DOCUMENTATION_LINK');
          result.checks.push('MVAR_SYSTEM_TAB_DOCUMENTATION_LINK');
        }
        if(name==='Current Portfolio')mvarPreviewAssets=await c.eval('(()=>[...document.querySelectorAll(".f2r-status-preview .f2r-holding strong")].map(x=>x.textContent.trim()).sort())()');
        if(name==='Performance'){
          const series=await c.eval(`(()=>[...document.querySelectorAll('.f2r-chart[data-series]')].map(e=>({kind:e.dataset.series,date:e.dataset.endDate,value:Number(e.dataset.endValue),end:e.querySelector('.f2r-chart-axis span:last-child')?.textContent||''})))()`);
          const clock=await c.eval('(()=>[...document.querySelectorAll(".f2r-summary>div")].find(x=>x.querySelector("small")?.textContent.trim()==="COMPLETED THROUGH")?.querySelector("strong")?.textContent.trim()||"")()');
          need(series.length===2&&series.every(z=>z.date===clock&&z.end.includes(z.date)&&z.end.includes(z.kind==='growth'?z.value.toFixed(2)+'×':(100*z.value).toFixed(1)+'%')),'MVAR_CHART_ENDPOINT_LABEL_PARITY');
          result.checks.push('MVAR_CHART_ENDPOINT_LABEL_PARITY');
          const returnColors=await c.eval('(()=>{const p=document.querySelector(".f2r-return-positive"),n=document.querySelector(".f2r-return-negative"),m=document.querySelector(".f2r-return-empty");return {positive:p?getComputedStyle(p).color:null,negative:n?getComputedStyle(n).color:null,missing:m?getComputedStyle(m).color:null}})()');
          need((!returnColors.positive||returnColors.positive==="rgb(158, 217, 193)")&&(!returnColors.negative||returnColors.negative==="rgb(239, 172, 170)")&&(!returnColors.missing||returnColors.missing==="rgb(100, 120, 135)"),'MVAR_RETURN_COLORS');result.checks.push('MVAR_RETURN_COLORS');

          const inspection=await c.eval(`(async()=>{let blob=null;const create=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;try{URL.createObjectURL=b=>{blob=b;return 'blob:qa'};HTMLAnchorElement.prototype.click=()=>{};[...document.querySelectorAll(".f2r-downloads button")].find(b=>b.textContent.includes("daily wealth")).click();const rows=(await blob.text()).trim().split(/\\r?\\n/).slice(1).map(r=>r.split(",").map(v=>v.replace(/^"|"$/g,"")));const charts=[...document.querySelectorAll(".f2r-chart[data-series]")];let ok=rows.length>1&&charts.length===2;for(const chart of charts){const svg=chart.querySelector("svg"),focus=chart.querySelector(".f2r-chart-focus"),col=chart.dataset.series==="growth"?1:2;ok&&=Number(chart.dataset.observations)===rows.length&&!!svg.querySelector(".f2r-chart-hit");for(const [key,i] of [["Home",0],["ArrowRight",1],["End",rows.length-1],["ArrowLeft",rows.length-2]]){svg.dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true}));await new Promise(r=>setTimeout(r,35));ok&&=focus.dataset.date===rows[i][0]&&Number(focus.dataset.value)===Number(rows[i][col]);}}return {ok,observations:rows.length,charts:charts.length}}finally{URL.createObjectURL=create;HTMLAnchorElement.prototype.click=click}})()`);
          need(inspection.ok,'MVAR_DAILY_INSPECTION_PARITY '+JSON.stringify(inspection));console.log('MVAR_DAILY_INSPECTION_PASS',mode.name,JSON.stringify(inspection));result.checks.push('MVAR_DAILY_INSPECTION_PARITY');

        }
        if(name==='Portfolio History'){
          const v=await c.eval('(()=>({ready:document.body.innerText.includes("Month-end target ready."),row:document.querySelector("[data-target-state=TARGET_READY]")?.innerText||"",signal:document.querySelector(".f2r-summary>div strong")?.textContent||""}))()');
          if(v.ready)need(v.row.includes(v.signal)&&v.row.includes('Target ready'),'MVAR_READY_HISTORY_MISSING');
          const csvCheck=await c.eval(`(async()=>{let blob=null;const create=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;try{URL.createObjectURL=b=>{blob=b;return 'blob:qa'};HTMLAnchorElement.prototype.click=()=>{};document.querySelector('.f2r-export').click();let csv=await blob.text(),rows=csv.trim().split(/\\r?\\n/).map(r=>r.split(',').map(x=>x.replace(/^"|"$/g,''))),head=rows.shift();const table=[...document.querySelectorAll('table[aria-label="MVAR portfolio target history"] tbody tr')].map(tr=>[...tr.cells].map(x=>x.textContent.trim()));const statuses={Executed:'HISTORY',Official:'OFFICIAL','Target ready':'TARGET_READY'};const key=r=>r[0]+'|'+r[1]+'|'+r[3];const lookup=new Map(rows.map(r=>[key(r),r]));const weights=r=>r.length===15&&r.slice(4).every(x=>x==='0'||x==='0.25')&&r.slice(4).filter(x=>x==='0.25').length===4;const parity=table.every(c=>{const r=lookup.get(c[1]+'|'+c[2]+'|'+statuses[c[0]]);return !!r&&r[2]===(c[3]==='—'?'':c[3])&&head.slice(4).filter((_,i)=>r[i+4]==='0.25').sort().join(',')===c.slice(4).sort().join(',')});const preview=rows.filter(r=>r[3]==='PREVIEW');return {valid:head.length===15&&new Set(head.slice(4)).size===11&&head.slice(0,4).join('|')==='Signal Month|Holding Month|Execution Date|Status'&&table.length>0&&lookup.size===rows.length&&rows.every(weights)&&parity&&rows.length===table.length+preview.length&&preview.length<=1&&preview.every(r=>r[2]===''),tableRows:table.length,csvRows:rows.length,previewRows:preview.length,previewAssets:preview.length?head.slice(4).filter((_,i)=>preview[0][i+4]==='0.25').sort():[]};}finally{URL.createObjectURL=create;HTMLAnchorElement.prototype.click=click}})()`);
          need(csvCheck.valid&&csvCheck.previewAssets.join(',')===mvarPreviewAssets.join(','),'MVAR_FULL_HISTORY_CSV_PARITY '+JSON.stringify(csvCheck));result.checks.push('MVAR_FULL_HISTORY_CSV_PARITY');
        }
      }
    }
    // Common dashboard shells must agree with the same rendered registry entry.
    // Standalone source-owned readers retain their existing native checks.
    if(!selftest&&registeredDashboardRoutes.includes(route)&&!standaloneDashboardRoutes.has(route)){
      const catalog=results.find(x=>x.route==='/systems/'&&x.viewport===mode.name)?.systemMeta;
      const slug=registeredSlugs.find(s=>'/systems/'+publicSlug(s)+'/dashboard/'===route);
      const isShared=await c.eval('!!document.querySelector(".sq-publication-frame")');
      need(isShared&&slug,"DASHBOARD_PRESENTATION_CONTRACT_MISSING_"+route);
      {
        const display=await c.eval('(()=>[...document.querySelectorAll(".sq-publication-clocks > div")].map(e=>({role:e.dataset.evidenceClock||null,text:(e.querySelector("small")?.innerText.trim()||"")+" "+(e.querySelector("strong")?.innerText.trim()||"")})))()');
        const expected=catalog?.find(x=>x.slug===slug)?.clocks;
        need(expected&&JSON.stringify(display.slice(0,expected.length))===JSON.stringify(expected)&&display.filter(x=>x.role!==null).length===expected.length,'DASHBOARD_REGISTRY_CLOCK_PARITY_'+slug+' '+JSON.stringify(display));
        result.checks.push("DASHBOARD_REGISTRY_CLOCK_PARITY");
      }
    }
    if(route==='/systems/balanced-6040/dashboard/'){
      const facts=await c.eval(`(async()=>{const x=await fetch('/data/systems/balanced-6040/model_state.json').then(r=>r.json());let ok=x.schema==='BALANCED_6040_PUBLIC_V2'&&x.releaseAuthorized===true&&x.funded===false;const g=document.querySelector('[aria-label="Transaction cost per side"]');const m=document.querySelector('#performance .metric .value');for(const k of ['25','50','10']){const b=[...g.querySelectorAll('button')].find(z=>z.textContent.trim()===k+' bp');b.click();let expected=(100*x.historical.books.EA_AFI[k].metrics.cagr).toFixed(2)+'%';for(let i=0;i<40&&m.textContent.trim()!==expected;i++)await new Promise(r=>setTimeout(r,100));ok&&=m.textContent.trim()===expected&&b.getAttribute('aria-pressed')==='true';}const weights=document.querySelectorAll('#portfolio tbody tr').length,provenance=document.querySelectorAll('#shadow tbody tr').length;const rows=[...document.querySelectorAll('#portfolio tbody tr')];const ordered=[...x.portfolio.positions].sort((a,b)=>b.drift-a.drift||a.ticker.localeCompare(b.ticker));const fmt=v=>(100*v).toFixed(2)+'%';ok&&=rows.every((r,i)=>r.cells[0].textContent.trim()===ordered[i].ticker&&r.cells[2].textContent.trim()===fmt(ordered[i].target)&&r.cells[3].textContent.trim()===fmt(ordered[i].drift));const overview=document.querySelector('#snapshot');ok&&=!!overview&&overview.innerText.includes(x.portfolio.signal)&&overview.innerText.includes(x.portfolio.execution)&&overview.innerText.includes(x.shadow.dates[0])&&overview.innerText.includes(x.shadow.dates.at(-1))&&overview.querySelectorAll('.bd-panel').length===3;ok&&=weights===x.portfolio.positions.length&&provenance===x.shadow.dates.length&&document.documentElement.scrollWidth<=innerWidth+2;return {ok,weights,provenance};})()`);
      need(facts.ok,'BALANCED_PUBLIC_HYDRATION_PARITY '+JSON.stringify(facts));result.checks.push('BALANCED_PUBLIC_HYDRATION_PARITY');
    }
    if(route==='/dashboards/equity-alpha/'){
      const dates=await c.eval('(()=>{const m=window.EA_LIVE_OVERLAY.meta;return {market:m.marketDataThrough,signal:m.signalMonth,holding:m.holdingMonth,head:document.querySelector("#statusSignal")?.innerText||""}})()');
      need(dates.head.includes(dates.market)&&dates.head.includes(dates.signal)&&dates.head.includes(dates.holding),'EQUITY_PUBLIC_CLOCK_PARITY');
      result.checks.push('EQUITY_PUBLIC_CLOCK_PARITY');
      const pages=s.buttons.filter(x=>x.page);need(pages.length>=6,'EQUITY_NAV_SECTIONS_MISSING');
      for(const item of pages){const key=JSON.stringify(item.page);
        await c.eval('document.querySelector("button[data-page="+'+key+'+"]").click()');await pause(180);
        const active=await c.eval('(()=>{const a=document.querySelector("button[data-page="+'+key+'+"]");return !!a&&(a.classList.contains("active")||a.classList.contains("is-active")||a.getAttribute("aria-selected")==="true")})()');
        need(active,'EQUITY_NAV_NOT_ACTIVATED_'+item.page);result.checks.push('NAV_'+item.page+'_active');
      }
      const excel=await c.eval('(()=>{const a=[...document.querySelectorAll("a[href]")].find(x=>/\\.xlsx(?:$|\\?)/i.test(x.href));return a?.href||null})()');
      need(excel,'EQUITY_EXCEL_EXPORT_LINK_MISSING');
      const workbook=await fetch(excel,{signal:AbortSignal.timeout(20000)});
      const workbookBytes=new Uint8Array(await workbook.arrayBuffer());
      need(workbook.ok&&workbookBytes.length>100&&workbookBytes[0]===80&&workbookBytes[1]===75,'EQUITY_EXCEL_EXPORT_INVALID');result.checks.push('EQUITY_EXCEL_EXPORT_HTTP_200_AND_ZIP');
    }
    if(route==='/systems/mvar/dashboard/'){
      const issued=await c.eval('document.querySelector(".f2r-issued")?.innerText||""');
      need(issued.includes('MVAR model portfolio')||issued.includes('Latest saved data'),'MVAR_SOURCE_LABEL');
      result.dataSource=issued.includes('Latest saved data')?'BUNDLED_PUBLIC_FALLBACK':'PUBLIC_SOURCE';
    }
    if(route==='/systems/mvar/dashboard/'&&s.loading){await pause(5000);s=await c.eval('('+collect.toString()+')()');if(s.loading)result.errors.push('F2R_RUNTIME_DATA_STILL_LOADING')}
    const critical=c.errors.filter(e=>!/favicon\.ico|apple-touch-icon|robots\.txt/i.test(e));
    for(const message of critical){
      if(/CONSOLE UNKNOWN_URL Failed to load resource.*status of 404/.test(message)){
        (result.warnings ||= []).push('UNLOCATED_404_CONSOLE_MESSAGE_REVIEWED_SEPARATELY');
      }else{result.errors.push(message)}
    }
    if(capture||result.errors.length){const img=await c.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
      const file=mode.name+'_'+(route==='/'?'home':route.replace(/^\/|\/$/g,'').replace(/\//g,'_'))+'.png';
      await writeFile(path.join(out,file),Buffer.from(img.data,'base64'));result.screenshot=file;
    }
   }catch(error){result.errors.push(String(error.message||error))}
   if(result.errors.length){result.status='FAIL';failed++}
   results.push(result);console.log(result.status+' '+mode.name+' '+route+' '+result.errors.join(' | '));
  }c.close()}
 }finally{await chrom.cleanup()}
 const report={schema:'SLACKQUANT_BROWSER_QA_V1',base,checked:results.length,failed,results};
 await writeFile(path.join(out,'qa-summary.json'),JSON.stringify(report,null,2));
 console.log('BROWSER_QA_SUMMARY '+JSON.stringify({checked:results.length,failed}));
 if(failed)process.exitCode=1;
}
await run().catch(e=>{console.error('BROWSER_QA_FATAL',e.stack);process.exitCode=2});
