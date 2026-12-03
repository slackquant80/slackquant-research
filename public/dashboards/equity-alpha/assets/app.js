(() => {
const D=window.EA_HISTORY_DATA||{},L=window.EA_LIVE_OVERLAY||{};
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const pct=(x,d=1)=>x==null||!isFinite(Number(x))?'—':`${(100*Number(x)).toFixed(d)}%`;
const num=(x,d=2)=>x==null||!isFinite(Number(x))?'—':Number(x).toFixed(d);
const money=x=>{
 if(x==null||!isFinite(Number(x)))return '—';
 const v=Number(x);
 if(Math.abs(v)>=1e9)return '$'+(v/1e9).toFixed(1)+'B';
 if(Math.abs(v)>=1e6)return '$'+(v/1e6).toFixed(1)+'M';
 if(Math.abs(v)>=1e3)return '$'+(v/1e3).toFixed(0)+'K';
 return '$'+v.toFixed(0);
};
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

const EXPOSURE_OVERRIDES={
 'CANONICAL_RUSSELL_1000':'U.S. Large Cap · Russell 1000',
 'US_SECTOR_NATURAL_RESOURCES':'Natural Resources',
 'US_SECTOR_EXPANDED_TECH':'U.S. Expanded Technology',
 'CANONICAL_S_P_500_GROWTH':'U.S. Large-Cap Growth · S&P 500',
 'US_LARGE_NASDAQ100':'U.S. Large-Cap Growth · Nasdaq-100',
 'US_LARGE_CAP_FACTOR_GROWTH':'U.S. Large-Cap Growth',
 'US_LARGE':'U.S. Large Cap',
 'US_SECTOR_SEMICONDUCTOR':'Semiconductors',
 'US_SECTOR_TECHNOLOGY':'U.S. Technology Sector',
 'CANONICAL_S_P_OIL_GAS_EXPLORATION_PRODUCTION':'U.S. Oil & Gas Exploration & Production'
};
function prettyExposure(x){
 const raw=String(x||'').trim();
 if(!raw)return '';
 if(EXPOSURE_OVERRIDES[raw])return EXPOSURE_OVERRIDES[raw];
 if(!raw.includes('_'))return raw;
 let z=raw.replace(/^CANONICAL_/,'').replace(/^US_/,'U.S. ').replace(/_/g,' ');
 z=z.replace(/\bS P\b/g,'S&P').replace(/\bNASDAQ100\b/gi,'Nasdaq-100').replace(/\bEX US\b/gi,'ex-U.S.');
 z=z.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()).replace(/^U\.s\./,'U.S.');
 return z;
}

function prettyRole(x){
 const raw=String(x||'').trim();
 const map={
  'US_CORE_SIZE_STYLE':'U.S. Core / Size / Style',
  'US_SECTOR_INDUSTRY':'U.S. Sector / Industry',
  'SYSTEMATIC_FACTOR':'Systematic Factor',
  'DM_EX_US':'Developed ex-U.S.',
  'EM':'Emerging Markets',
  'THEME':'Thematic',
  'GLOBAL_SECTOR_INDUSTRY':'Global Sector / Industry',
  'GLOBAL_REGION':'Global Region',
  'Static-74 Anchor':'Static Anchor'
 };
 if(map[raw])return map[raw];
 if(!raw.includes('_'))return raw;
 return raw.replace(/_/g,' ').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()).replace(/^Us\b/,'U.S.');
}

// Fail-safe display provenance: historical/current Universe data owns the canonical
// mutually-exclusive role_family.  Live/ticker display labels may never redefine it.
const CANONICAL_ROLE_BY_TICKER=new Map();
[...(D.universe?.historicalUnion||[]),...(D.universe?.latest||[]),...(L.currentStaticUniverse?.rows||[]),...(L.currentUniverseRanks||[])].forEach(x=>{
 const t=String(x.ticker||'').toUpperCase();
 const r=String(x.roleFamily||'');
 if(t&&r)CANONICAL_ROLE_BY_TICKER.set(t,r);
});
function canonicalRoleForTicker(ticker,fallback=''){
 return CANONICAL_ROLE_BY_TICKER.get(String(ticker||'').toUpperCase())||String(fallback||'');
}

function holdingExposure(ticker,raw,role){const r={ticker,exposure:prettyExposure(raw),role:prettyRole(canonicalRoleForTicker(ticker,role))};return window.EA_EXPOSURE_POLICY?.informativeExposure(r)||r.exposure||r.role||String(ticker);}
function layerTargetValue(x,key){const v=x[key];return v==null||!Number.isFinite(Number(v))?null:Number(v);}
function layerFields(x){return {a0Contribution:layerTargetValue(x,'a0Contribution'),regionalContribution:layerTargetValue(x,'regionalContribution'),alphaContribution:layerTargetValue(x,'alphaContribution')};}
function scaledLayers(x,a){return Object.fromEntries(Object.entries(layerFields(x)).map(([k,v])=>[k,v==null?null:a*v]));}
function layerCells(x){return ['a0Contribution','regionalContribution','alphaContribution'].map(k=>{const v=layerTargetValue(x,k);return `<td class="num">${v==null?(x.status==='CORE'?'—':'N/A'):v===0?'—':pct(v,2)}</td>`}).join('');}
const tooltip=document.createElement('div');tooltip.className='chart-tooltip';document.body.appendChild(tooltip);

let alphaWeight=Number(D.profileConfig?.defaultAlphaWeight??1);
let universeEngine='broad';
let universeView='latest';
let historySleeve='final';
let profileCache=new Map();

function clamp(x,a,b){return Math.min(b,Math.max(a,x))}
function mean(a){const z=a.filter(Number.isFinite);return z.length?z.reduce((s,x)=>s+x,0)/z.length:null}
function stdev(a){
 const z=a.filter(Number.isFinite); if(z.length<2)return null;
 const m=mean(z); return Math.sqrt(z.reduce((s,x)=>s+(x-m)*(x-m),0)/(z.length-1));
}
function mddFromWealth(w){
 if(!w.length)return null; let p=1,m=0;
 w.forEach(x=>{p=Math.max(p,x);m=Math.min(m,x/p-1)}); return m;
}
function rollingMetric(pr,br,w,kind){
 const out=new Array(pr.length).fill(null);
 for(let i=w-1;i<pr.length;i++){
  const ex=[];
  for(let k=i-w+1;k<=i;k++){
   if(Number.isFinite(pr[k])&&Number.isFinite(br[k]))ex.push(pr[k]-br[k]);
  }
  if(ex.length!==w)continue;
  const sd=stdev(ex); if(sd==null||!Number.isFinite(sd))continue;
  if(sd===0){if(kind==='te')out[i]=0;continue;}
  const ar=mean(ex)*252, te=sd*Math.sqrt(252);
  out[i]=kind==='te'?te:ar/te;
 }
 return out;
}
function profileKey(a){return Number(a).toFixed(4)}
function buildProfile(a){
 a=clamp(Number(a),0,1);const key=profileKey(a);if(profileCache.has(key))return profileCache.get(key);
 const rows=Array.isArray(D.globalFinalDaily)?D.globalFinalDaily:[];
 if(rows.length<2){
  const emptyMetrics={cumulative:null,cagr:null,vol:null,sharpe:null,mdd:null,activeReturn:null,te:null,ir:null,relativeDD:null,calmar:null,allocationCostDrag:null};
  const empty={alphaWeight:a,coreWeight:1-a,dates:[],portfolioReturn:[],benchmarkReturn:[],portfolioWealth:[],benchmarkWealth:[],relativeWealth:[],portfolioDrawdown:[],benchmarkDrawdown:[],rollingTE12:[],rollingTE24:[],rollingIR12:[],rollingIR24:[],monthly:[],support:{start:'—',end:'—',holdingStart:'—',holdingEnd:'—',dailyObservations:0,completedMonths:0},benchmarkMetrics:{cumulative:null,cagr:null,vol:null,sharpe:null,mdd:null,calmar:null},metrics:emptyMetrics,unavailable:true};
  profileCache.set(key,empty);return empty;
 }
 const rate=Number(D.profileConfig?.allocationCostBpsPerSide??10)/10000;
 const baseline=rows[0],dates=[String(baseline.date)],nw=[1],bw=[1],pr=[null],br=[null];
 let totalAllocCost=0,wealthStart=1,bwealthStart=1,prevAlphaRet=null,prevBmRet=null;
 const months=[];let cur=null;
 rows.slice(1).forEach(r=>{const m=String(r.date).slice(0,7);if(!cur||cur.month!==m){cur={month:m,rows:[]};months.push(cur)}cur.rows.push(r)});
 months.forEach((block,mi)=>{
   let preAlpha=a;
   if(mi>0&&prevAlphaRet!=null&&prevBmRet!=null){const den=a*(1+prevAlphaRet)+(1-a)*(1+prevBmRet);preAlpha=den>0?a*(1+prevAlphaRet)/den:a}
   const ow=Math.abs(a-preAlpha),ac=mi===0?0:2*ow*rate;totalAllocCost+=ac;
   let af=1,bf=1;
   block.rows.forEach(r=>{
     af*=1+Number(r.portfolio_return||0);bf*=1+Number(r.benchmark_return||0);
     const pf=a*af+(1-a)*bf-ac;
     const nav=wealthStart*pf,bnav=bwealthStart*bf;
     const lastN=nw[nw.length-1],lastB=bw[bw.length-1];
     dates.push(String(r.date));nw.push(nav);bw.push(bnav);pr.push(nav/lastN-1);br.push(bnav/lastB-1);
   });
   wealthStart=nw[nw.length-1];bwealthStart=bw[bw.length-1];prevAlphaRet=af-1;prevBmRet=bf-1;
 });
 const rr=pr.filter(Number.isFinite),bb=br.filter(Number.isFinite),ex=pr.map((x,i)=>Number.isFinite(x)&&Number.isFinite(br[i])?x-br[i]:null).filter(Number.isFinite);
 const n=rr.length,years=n/252,vol=(stdev(rr)||0)*Math.sqrt(252),te=(stdev(ex)||0)*Math.sqrt(252),active=(mean(ex)||0)*252,ir=te>0?active/te:null;
 const cagr=n?Math.pow(nw[nw.length-1]/nw[0],1/years)-1:null,relRatio=nw.map((x,i)=>x/bw[i]);
 const monthEndIdx=[];let lastMonth=null;dates.forEach((d,i)=>{const m=String(d).slice(0,7);if(m!==lastMonth){monthEndIdx.push({month:m,idx:i});lastMonth=m}else monthEndIdx[monthEndIdx.length-1].idx=i});
 const monthly=[];for(let j=1;j<monthEndIdx.length;j++){const cur=monthEndIdx[j],prev=monthEndIdx[j-1],pi=prev.idx,ci=cur.idx;const portfolio=nw[ci]/nw[pi]-1,benchmark=bw[ci]/bw[pi]-1;monthly.push({month:cur.month,holdingMonth:cur.month,startDate:dates[pi],endDate:dates[ci],portfolio,benchmark,active:portfolio-benchmark})}
 const p={alphaWeight:a,coreWeight:1-a,dates,portfolioReturn:pr,benchmarkReturn:br,portfolioWealth:nw,benchmarkWealth:bw,relativeWealth:relRatio.map(x=>x-1),portfolioDrawdown:(()=>{let pk=1;return nw.map(x=>{pk=Math.max(pk,x);return x/pk-1})})(),benchmarkDrawdown:(()=>{let pk=1;return bw.map(x=>{pk=Math.max(pk,x);return x/pk-1})})(),rollingTE12:rollingMetric(pr,br,252,'te'),rollingTE24:rollingMetric(pr,br,504,'te'),rollingIR12:rollingMetric(pr,br,252,'ir'),rollingIR24:rollingMetric(pr,br,504,'ir'),monthly,support:{start:dates[0],end:dates[dates.length-1],holdingStart:monthly.length?monthly[0].month:null,holdingEnd:monthly.length?monthly[monthly.length-1].month:null,dailyObservations:n,completedMonths:monthly.length},benchmarkMetrics:{cumulative:bw[bw.length-1]/bw[0]-1,cagr:n?Math.pow(bw[bw.length-1]/bw[0],1/years)-1:null,vol:(stdev(bb)||0)*Math.sqrt(252),sharpe:(stdev(bb)||0)>0?(mean(bb)/(stdev(bb)||1))*Math.sqrt(252):null,mdd:mddFromWealth(bw)},metrics:{cumulative:nw[nw.length-1]/nw[0]-1,cagr,vol,sharpe:(stdev(rr)||0)>0?(mean(rr)/(stdev(rr)||1))*Math.sqrt(252):null,mdd:mddFromWealth(nw),activeReturn:active,te,ir,relativeDD:mddFromWealth(relRatio),calmar:null,allocationCostDrag:years>0?totalAllocCost/years:null}};
 p.metrics.calmar=p.metrics.mdd<0&&p.metrics.cagr!=null?p.metrics.cagr/Math.abs(p.metrics.mdd):null;p.benchmarkMetrics.calmar=p.benchmarkMetrics.mdd<0&&p.benchmarkMetrics.cagr!=null?p.benchmarkMetrics.cagr/Math.abs(p.benchmarkMetrics.mdd):null;profileCache.set(key,p);return p;
}
function currentProfile(){return buildProfile(alphaWeight)}
function profileLabel(a=alphaWeight){return `ACWI core ${pct(1-a,0)} / Global Alpha ${pct(a,0)}`}
function alphaBaseHoldings(){
 if(Array.isArray(L.currentHoldings)&&L.currentHoldings.length){
   return L.currentHoldings.map((x,i)=>({rank:x.broadRank??null,ticker:String(x.ticker),name:String(x.name||''),roleFamily:prettyRole(canonicalRoleForTicker(x.ticker,x.roleFamily||'')),exposureGroup:holdingExposure(x.ticker,x.exposureGroup,x.roleFamily),weight:Number(x.targetWeight||0),currentAlphaWeight:Number(x.currentWeight??x.targetWeight??0),holdingReturn:Number(x.holdingReturn??0),score:x.broadScore==null?null:Number(x.broadScore),inBroad:Boolean(x.inBroad),inStatic:Boolean(x.inStatic),driver:String(x.driver||'Model'),drivers:Array.isArray(x.drivers)?x.drivers:[],group:String(x.group||'Global Equity'),...layerFields(x),source:'LIVE'}));
 }
 return (D.currentAlphaHoldings||[]).map((x,i)=>({rank:x.broadRank??x.rank??null,ticker:String(x.ticker),name:String(x.name||''),roleFamily:prettyRole(canonicalRoleForTicker(x.ticker,x.roleFamily||'')),exposureGroup:holdingExposure(x.ticker,x.exposureGroup,x.roleFamily),weight:Number(x.weight??x.targetWeight??0),currentAlphaWeight:Number(x.weight??x.targetWeight??0),holdingReturn:null,score:x.score==null?null:Number(x.score),inBroad:Boolean(x.inBroad),inStatic:Boolean(x.inStatic),driver:String(x.driver||'Model'),group:String(x.group||'Global Equity'),source:'HISTORICAL_FALLBACK'}));
}
function previewAllHoldings(){
 const rows=Array.isArray(L.preview?.holdings)?L.preview.holdings:[];
 return rows.map((x,i)=>({
   rank:x.rank??null,
   ticker:String(x.ticker),name:String(x.name||''),
   roleFamily:prettyRole(canonicalRoleForTicker(x.ticker,x.roleFamily||'')),
   exposureGroup:holdingExposure(x.ticker,x.exposureGroup,x.roleFamily),
   ...layerFields(x),
   weight:Number(x.targetWeight||0),
   score:x.score==null?null:Number(x.score),
   rex2Rank:x.rex2Rank??null,chronosRank:x.chronosRank??null,
   staticRank:x.staticRank??null,staticScore:x.staticScore==null?null:Number(x.staticScore),
   inBroad:Boolean(x.inBroad),inStatic:Boolean(x.inStatic),
   driver:String(x.driver||'Model'),drivers:Array.isArray(x.drivers)?x.drivers:[],group:String(x.group||'Global Equity'),
   previewStatus:String(x.previewStatus||''),
   officialWeight:Number(x.officialWeight||0),
   weightChange:Number(x.weightChange||0)
 }));
}
function previewBaseHoldings(){return previewAllHoldings().filter(x=>Number(x.weight||0)>1e-12)}
function previewInvestorHoldings(includeExits=false){
 const core=1-alphaWeight,rows=[];
 if(core>1e-10)rows.push({
   rank:'CORE',ticker:'ACWI',name:'iShares MSCI ACWI ETF',
   roleFamily:'Benchmark Core',exposureGroup:'Global Equity',driver:'ACWI Core',group:'Benchmark Core',
   targetWeight:core,officialWeight:core,weightChange:0,
   status:'CORE',previewStatus:'UNCHANGED'
 });
 const base=includeExits?previewAllHoldings():previewBaseHoldings();
 base.forEach(x=>rows.push({
   ...x,...scaledLayers(x,alphaWeight),targetWeight:alphaWeight*Number(x.weight||0),
   officialWeight:alphaWeight*Number(x.officialWeight||0),
   weightChange:alphaWeight*Number(x.weightChange||0),
   status:'ALPHA'
 }));
 return rows.filter(x=>x.targetWeight>1e-12||(includeExits&&x.officialWeight>1e-12));
}


function investorHoldings(){
 const core=1-alphaWeight,rows=[];
 const alphaRows=alphaBaseHoldings();
 const alphaMtd=Number(L.currentPerformance?.alphaMtd??0);
 const bmMtd=Number(L.currentPerformance?.benchmarkMtd??0);
 const alphaValue=alphaWeight*(1+alphaMtd);
 const coreValue=core*(1+bmMtd);
 const totalValue=alphaValue+coreValue;
 if(core>1e-10)rows.push({
   rank:'CORE',ticker:'ACWI',name:'iShares MSCI ACWI ETF',roleFamily:'Benchmark Core',driver:'ACWI Core',group:'Benchmark Core',
   exposureGroup:'Global Equity',targetWeight:core,
   currentWeight:totalValue>0?coreValue/totalValue:core,
   holdingReturn:bmMtd,score:null,status:'CORE',inBroad:false,inStatic:false
 });
 alphaRows.forEach(x=>rows.push({
   ...x,...scaledLayers(x,alphaWeight),
   targetWeight:alphaWeight*Number(x.weight||0),
   currentWeight:totalValue>0?(alphaValue*Number(x.currentAlphaWeight||0))/totalValue:alphaWeight*Number(x.currentAlphaWeight||0),
   status:'ALPHA'
 }));
 return rows.filter(x=>x.targetWeight>1e-12);
}
function setAlphaWeight(a){
 alphaWeight=clamp(Number(a),0,1);
 renderGlobalProfileControl();renderCockpit();renderPerformance();renderHoldings();renderHistory();renderRisk();
}
function renderGlobalProfileControl(){
 const sel=$('#globalProfileSelect');if(!sel)return;
 const presets=D.profileConfig?.presetAlphaWeights||[.25,.5,.75,1];
 const preset=presets.some(x=>Math.abs(Number(x)-alphaWeight)<1e-9);
 sel.innerHTML=presets.map(a=>`<option value="${a}" ${Math.abs(a-alphaWeight)<1e-9?'selected':''}>ACWI ${pct(1-a,0)} / Global Alpha ${pct(a,0)}</option>`).join('')
   +(preset?'':`<option value="${alphaWeight}" selected>Custom · ACWI ${pct(1-alphaWeight,0)} / Global Alpha ${pct(alphaWeight,0)}</option>`);
 sel.onchange=()=>setAlphaWeight(Number(sel.value));
 const ctx=$('#globalProfileContext');if(ctx)ctx.textContent=`${profileLabel()} · TE ${pct(currentProfile().metrics.te,2)}`;
}
function showTip(e,html){tooltip.innerHTML=html;tooltip.style.display='block';tooltip.style.left=(e.clientX+13)+'px';tooltip.style.top=(e.clientY+13)+'px'}
function hideTip(){tooltip.style.display='none'}
// Reader-only calendar axes. Portfolio calculations and source observations remain unchanged.
function readerNiceAxis(lo,hi,integer=false){
 if(lo===hi){const gap=Math.max(Math.abs(lo)*.02,integer?1:.0001);lo-=gap;hi+=gap}
 const rough=Math.max((hi-lo)/5,integer?1:1e-10),mag=10**Math.floor(Math.log10(rough));
 const step=([1,2,2.5,5,10].find(n=>n*mag>=rough)||10)*mag;
 const lower=Math.floor(lo/step+1e-10),upper=Math.max(lower+1,Math.ceil(hi/step-1e-10));
 return {step,lower,upper,mag};
}
function readerCalendarTicks(labels,maxTicks){
 const n=labels.length;if(n<2)return n?[{i:0,label:labels[0]}]:[];
 const first=Date.parse(labels[0]),last=Date.parse(labels[n-1]);
 if(!Number.isFinite(first)||!Number.isFinite(last)||last<=first)return [{i:0,label:labels[0]},{i:n-1,label:labels[n-1]}];
 const a=new Date(first),b=new Date(last),years=b.getUTCFullYear()-a.getUTCFullYear(),anchors=[];
 if(years>=2){
  const step=Math.max(1,Math.ceil((years+1)/maxTicks));
  for(let yr=Math.ceil(a.getUTCFullYear()/step)*step;yr<=b.getUTCFullYear();yr+=step){const t=Date.UTC(yr,0,1);if(t>=first&&t<=last)anchors.push([t,String(yr)])}
 }else{
  const count=years*12+b.getUTCMonth()-a.getUTCMonth(),step=Math.max(1,Math.ceil((count+1)/maxTicks));
  for(let i=0;i<=count;i+=step){const t=Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+i,1);if(t>=first&&t<=last)anchors.push([t,new Date(t).toISOString().slice(0,7)])}
 }
 const ticks=[];for(const [t,label] of anchors){const i=labels.findIndex(x=>Date.parse(x)>=t);if(i>=0&&(!ticks.length||i-ticks[ticks.length-1].i>=Math.max(1,Math.floor((n-1)/(maxTicks+1)))))ticks.push({i,label})}
 return ticks.length?ticks:[{i:0,label:labels[0]},{i:n-1,label:labels[n-1]}];
}
function svgLine(el,series,opts={}){
 if(!el)return;
 const w=Math.max(320,Math.min(900,el.clientWidth||window.innerWidth-32)),h=w<520?230:270,p={l:54,r:16,t:15,b:32};
 const vals=series.flatMap(s=>s.values.filter(v=>v!=null&&Number.isFinite(v)));
 if(!vals.length){el.innerHTML='<div class="muted">No chart data.</div>';return}
 const lo=opts.includeZero?Math.min(0,...vals):Math.min(...vals),hi=opts.includeZero?Math.max(0,...vals):Math.max(...vals);
 const percentAxis=String(opts.format?.(0)||'').endsWith('%'),wealthAxis=['cockpitWealthChart','wealthChart'].includes(el.id),integer=el.id==='breadthChart';
 const {step,lower,upper,mag}=readerNiceAxis(lo,hi,integer);
 const digits=Math.min(6,Math.max(0,Math.ceil(-Math.log10(step*(percentAxis?100:1)))+(Math.abs(step/mag-2.5)<1e-9?1:0)));
 const tickFormat=v=>(v*(percentAxis?100:1)).toFixed(digits)+(percentAxis?'%':wealthAxis?'×':'');
 const n=Math.max(...series.map(s=>s.values.length)),x=i=>p.l+(w-p.l-p.r)*i/Math.max(1,n-1),y=v=>p.t+(h-p.t-p.b)*(upper*step-v)/((upper-lower)*step);
 let g='';for(let k=lower;k<=upper;k++){const v=k*step,yy=y(v);g+='<line x1="'+p.l+'" y1="'+yy+'" x2="'+(w-p.r)+'" y2="'+yy+'" stroke="#25404d"/><text x="'+(p.l-7)+'" y="'+(yy+4)+'" fill="#a3b8c4" font-size="11" text-anchor="end">'+tickFormat(v)+'</text>'}
 const colors=['#52d3a7','#68a8ff','#ffcf70','#f29fbc'];let lines='';
 series.forEach((s,j)=>{let d='',started=false;s.values.forEach((v,i)=>{if(v==null||!Number.isFinite(v)){started=false;return}d+=(started?'L':'M')+x(i)+','+y(v);started=true});lines+='<path d="'+d+'" fill="none" stroke="'+colors[j%colors.length]+'" stroke-width="'+(j===0?2.3:1.8)+'" vector-effect="non-scaling-stroke"/>'});
 const labels=opts.labels||[];let ticks='';
 readerCalendarTicks(labels,w<520?3:Math.min(7,Math.floor((w-p.l-p.r)/66))).forEach(t=>{ticks+='<text x="'+x(t.i)+'" y="'+(h-8)+'" fill="#a3b8c4" font-size="11" text-anchor="'+(t.i===0?'start':t.i===n-1?'end':'middle')+'">'+esc(t.label)+'</text>'});
 el.innerHTML='<svg class="svgchart" style="height:auto" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Historical series">'+g+lines+ticks+'<rect data-reader-hover="true" x="'+p.l+'" y="'+p.t+'" width="'+(w-p.l-p.r)+'" height="'+(h-p.t-p.b)+'" fill="transparent"/></svg>';
 const svg=el.querySelector('svg'),hover=svg.querySelector('[data-reader-hover]');
 hover.addEventListener('pointermove',e=>{const r=svg.getBoundingClientRect(),local=(e.clientX-r.left)/r.width*w,i=Math.max(0,Math.min(n-1,Math.round((local-p.l)/(w-p.l-p.r)*(n-1))));showTip(e,'<b>'+esc(labels[i]||'')+'</b><br>'+series.map(s=>esc(s.name)+': <b>'+(opts.format?opts.format(s.values[i]):num(s.values[i]))+'</b>').join('<br>'))});
 hover.addEventListener('pointerleave',hideTip);
}
function bars(el,rows,valueKey,labelKey,format=pct,coreKey=null){
 if(!el)return;
 const max=Math.max(...rows.map(r=>Math.abs(Number(r[valueKey]||0))),1e-9);
 el.innerHTML=rows.map(r=>`<div class="bar-row"><span class="bar-label" title="${esc(r[labelKey])}">${esc(r[labelKey])}</span><div class="bar-track"><div class="bar-fill ${coreKey&&r[coreKey]?'core':''}" style="width:${Math.min(100,Math.abs(Number(r[valueKey]||0))/max*100)}%"></div></div><b class="bar-value">${format(r[valueKey])}</b></div>`).join('');
}
function groupedReturnBars(el,rows,labelKey){
 if(!el||!rows.length){if(el)el.innerHTML='<div class="muted">No return data.</div>';return}
 const series=[{key:'portfolio',color:'#52d3a7'},{key:'benchmark',color:'#68a8ff'},{key:'active',color:'#ffcf70'}];
 const w=Math.max(320,Math.min(920,el.clientWidth||window.innerWidth-32)),h=w<520?250:300,p={l:50,r:18,t:20,b:42};
 const vals=rows.flatMap(r=>series.map(s=>r[s.key]).filter(v=>v!=null&&Number.isFinite(v)));
 if(!vals.length){el.innerHTML='<div class="muted">No return data.</div>';return}
 const {step,lower,upper,mag}=readerNiceAxis(Math.min(0,...vals),Math.max(0,...vals));
 const digits=Math.min(4,Math.max(0,Math.ceil(-Math.log10(step*100))+(Math.abs(step/mag-2.5)<1e-9?1:0)));
 const y=v=>p.t+(h-p.t-p.b)*(upper*step-v)/((upper-lower)*step),y0=y(0),groupW=(w-p.l-p.r)/rows.length,barW=Math.max(1,Math.min(16,groupW*.22));
 let svg='';for(let k=lower;k<=upper;k++){const v=k*step,yy=y(v);svg+='<line x1="'+p.l+'" y1="'+yy+'" x2="'+(w-p.r)+'" y2="'+yy+'" stroke="#25404d"/><text x="'+(p.l-7)+'" y="'+(yy+4)+'" fill="#a3b8c4" font-size="11" text-anchor="end">'+pct(v,digits)+'</text>'}
 svg+='<line x1="'+p.l+'" y1="'+y0+'" x2="'+(w-p.r)+'" y2="'+y0+'" stroke="#49606d"/>';
 const labelStep=Math.max(1,Math.ceil(rows.length/Math.max(2,Math.floor((w-p.l-p.r)/62))));
 rows.forEach((r,i)=>{const cx=p.l+groupW*(i+.5);series.forEach((s,j)=>{const v=r[s.key];if(v==null||!Number.isFinite(v))return;const bx=cx+(j-1)*barW*1.15-barW/2,yy=y(v),bh=Math.abs(y0-yy),by=Math.min(y0,yy);svg+='<rect x="'+bx+'" y="'+by+'" width="'+barW+'" height="'+bh+'" fill="'+s.color+'" rx="1"><title>'+esc(r[labelKey])+': '+pct(v,2)+'</title></rect>'});if(i%labelStep===0&&i<rows.length-1||i===rows.length-1){const label=String(r[labelKey]);svg+='<text x="'+cx+'" y="'+(h-12)+'" fill="#a3b8c4" font-size="10" text-anchor="middle">'+esc(label)+'</text>'}});
 el.innerHTML='<div class="legend"><span class="a"><i></i>Portfolio</span><span class="b"><i></i>ACWI ETF</span><span class="c"><i></i>Excess</span></div><svg class="svgchart" style="height:auto" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Completed portfolio returns">'+svg+'</svg>';
}
function annualRows(P){
 const groups={};P.monthly.forEach(r=>{const y=String(r.month).slice(0,4);if(!groups[y])groups[y]=[];groups[y].push(r)});
 return Object.keys(groups).sort().map(y=>{const rr=groups[y],pr=rr.reduce((w,r)=>w*(1+r.portfolio),1)-1,br=rr.reduce((w,r)=>w*(1+r.benchmark),1)-1;return{year:Number(y),portfolio:pr,benchmark:br,active:pr-br}});
}
function metricCards(m){
 return `<div class="mini"><span>Ann. active return vs ACWI</span><b>${pct(m.activeReturn,2)}</b></div><div class="mini"><span>Tracking error</span><b>${pct(m.te,2)}</b></div><div class="mini"><span>IR vs ACWI</span><b>${num(m.ir,2)}</b></div><div class="mini"><span>Relative DD</span><b>${pct(m.relativeDD,2)}</b></div><div class="mini"><span>CAGR</span><b>${pct(m.cagr,2)}</b></div><div class="mini"><span>Volatility</span><b>${pct(m.vol,2)}</b></div><div class="mini"><span>Max drawdown</span><b>${pct(m.mdd,2)}</b></div>`;
}

function liveProfile(a){
 const cur=L.currentPerformance||{};if(cur.alphaMtd==null||cur.benchmarkMtd==null)return null;a=clamp(Number(a),0,1);
 const last=buildProfile(1).monthly.at(-1),rate=Number(D.profileConfig?.allocationCostBpsPerSide??10)/10000;let cost=0;
 // Match the investor-level calendar-month reallocation used in buildProfile.
 if(a>0&&a<1){if(!last||last.endDate!==L.meta?.mtdBaselineDate||![last.portfolio,last.benchmark].every(v=>Number.isFinite(v)&&v>-1))return null;const pa=last.portfolio,pb=last.benchmark,den=a*(1+pa)+(1-a)*(1+pb),pre=a*(1+pa)/den;cost=2*Math.abs(a-pre)*rate}
 const mtd=a*Number(cur.alphaMtd)+(1-a)*Number(cur.benchmarkMtd)-cost,bm=Number(cur.benchmarkMtd),yr=Number(String(L.meta?.holdingMonth||'').slice(0,4));let fy=1,fb=1;
 currentProfile().monthly.forEach(r=>{if(Number(String(r.month).slice(0,4))===yr){fy*=1+r.portfolio;fb*=1+r.benchmark}});fy*=1+mtd;fb*=1+bm;
 return {mtd,benchmarkMtd:bm,activeMtd:mtd-bm,ytd:fy-1,benchmarkYtd:fb-1,activeYtd:fy-fb,allocationCost:cost};
}







function rankBandLabel(zone){
 const z=String(zone||'');
 const map={
  'TOP10_ENTRY':'Entry zone · ranks 1–10',
  'HOLD_ZONE_11_TO_15':'Hold buffer · ranks 11–15',
  'NEAR_MISS_TOP20':'Watchlist · ranks 16–20',
  'OUTSIDE_TOP20':'Outside Top 20',
  'UNSCORED':'Not scored'
 };
 return map[z]||z.replaceAll('_',' ');
}
function rankDecisionLabel(status,unscored=''){
 const s=String(status||'');
 const map={
  'SELECTED_TOP10':'HELD · rank 1–10',
  'SELECTED_HOLD_ZONE':'HELD · buffer 11–15',
  'TOP10_NOT_SELECTED_CAPACITY':'WAIT · top-10, no slot',
  'HOLD_ZONE_NOT_CURRENT':'NOT HELD · buffer 11–15',
  'NEAR_MISS':'WATCH · rank 16–20',
  'NOT_SELECTED':'OUTSIDE · not held'
 };
 if(map[s])return map[s];
 if(unscored)return `Not scored · ${String(unscored).replaceAll('_',' ')}`;
 return s?s.replaceAll('_',' '):'—';
}
function rankDecisionClass(status){
 const s=String(status||'');
 if(s.startsWith('SELECTED'))return 'good';
 if(s==='TOP10_NOT_SELECTED_CAPACITY')return 'warn';
 return 'muted';
}

function staticDecisionLabel(status){
 const s=String(status||'');
 const map={
  'SELECTED':'HELD · Static',
  'ENTRY_BAND_NOT_SELECTED':'WAIT · rank 1–10, no slot',
  'HOLD_BUFFER_NOT_HELD':'NOT HELD · buffer 11–15',
  'OUTSIDE_HOLD':'OUTSIDE · rank >15',
  'UNSCORED':'NOT SCORED'
 };
 return map[s]||s.replaceAll('_',' ')||'—';
}
function staticDecisionClass(status){
 const s=String(status||'');
 if(s==='SELECTED')return 'good';
 if(s==='ENTRY_BAND_NOT_SELECTED')return 'warn';
 return 'muted';
}

function holdingSourceLabel(x){
 if(x.status==='CORE'||x.driver==='ACWI Core')return 'ACWI Core';
 const drivers=Array.isArray(x.drivers)?x.drivers.filter(Boolean):[];
 return drivers.length?drivers.join(' + '):String(x.driver||'Model');
}
function holdingRankLabel(x){return x.rank==null?'—':`#${x.rank}`}
function holdingReasonLabel(x){
 if(x.status==='CORE'||x.driver==='ACWI Core')return 'Benchmark core';
 const g=String(x.group||x.exposureGroup||'Global Equity');
 if(x.driver==='ML Selection'&&x.rank!=null)return `ML rank #${x.rank} · ${g}`;
 if(x.driver==='Multiple')return `${g} · multiple decision layers`;
 return `${x.driver||'Model'} · ${g}`;
}
function holdingCard(x){
 const driver=holdingSourceLabel(x),group=String(x.group||x.exposureGroup||'Global Equity');
 const rank='';
 return `<div class="holding-card"><div class="holding-card-top"><div class="holding-ticker"><b>${esc(x.ticker)}</b><span>${esc(x.exposureGroup)}</span></div><div class="holding-weight">${pct(x.targetWeight,2)}</div></div><div class="holding-card-bottom"><div class="holding-badges"><span class="pill good">${esc(driver)}</span><span class="pill muted">${esc(group)}</span>${rank}</div><div class="holding-reason">Current ${x.currentWeight==null?'—':pct(x.currentWeight,2)}</div></div></div>`;
}

function previewStatusLabel(s){
 const x=String(s||'').toUpperCase();
 if(x==='NEW')return 'NEW';
 if(x==='WEIGHT_CHANGE')return 'REWEIGHTED';
 if(x==='UNCHANGED')return 'UNCHANGED';
 if(x==='EXIT')return 'EXIT';
 if(x==='CORE')return 'CORE';
 return x||'—';
}
function previewStatusClass(s){
 const x=String(s||'').toUpperCase();
 if(x==='NEW')return 'good';
 if(x==='WEIGHT_CHANGE'||x==='EXIT')return 'warn';
 return 'muted';
}

function previewExecutionLabel(x){
 const v=String(x||'').toUpperCase();
 if(v==='NOT_EXECUTED')return 'Not executed';
 return v.replaceAll('_',' ').toLowerCase().replace(/(^|\s)\S/g,m=>m.toUpperCase());
}
function previewLayerLabel(x){
 const v=String(x||'').toUpperCase();
 if(v==='SYNCHRONIZED_A0_PREVIEW')return 'Current preview';
 if(v==='PROVISIONAL_PARTIAL_MONTH_QRET60')return 'Current-month preview';
 if(v==='PROVISIONAL_PARTIAL_MONTH_MG080_F020')return 'Current-month preview';
 return String(x||'—').replaceAll('_',' ');
}

function previewReasonLabel(x){
 const status=previewStatusLabel(x.previewStatus);
 const g=String(x.group||x.exposureGroup||'Global Equity');
 const d=String(x.driver||'Model');
 return `${d} · ${g} · ${status}`;
}
function previewHoldingCard(x){
 const rank='';
 const statusBadge=`<span class="pill ${previewStatusClass(x.previewStatus)}">${esc(previewStatusLabel(x.previewStatus))}</span>`;
 return `<div class="holding-card preview-card ${String(x.previewStatus||'').toLowerCase()}">
   <div class="holding-card-top">
    <div class="holding-ticker"><b>${esc(x.ticker)}</b><span>${esc(x.exposureGroup)}</span></div>
    <div class="holding-weight">${pct(x.targetWeight,2)}</div>
   </div>
   <div class="holding-card-bottom">
    <div class="holding-badges"><span class="pill good">${esc(holdingSourceLabel(x))}</span><span class="pill muted">${esc(x.group||'Global Equity')}</span>${rank}${statusBadge}</div>
    <div class="holding-reason">Δ ${pct(x.weightChange,2)}</div>
   </div>
  </div>`;
}
function currentCalendarYtd(P,LP,lm){
 const completed=P.support.end,market=String(lm.marketDataThrough||''),base=String(lm.mtdBaselineDate||'');
 const nextMonth=/^\d{4}-\d{2}-\d{2}$/.test(completed)?new Date(Date.UTC(Number(completed.slice(0,4)),Number(completed.slice(5,7)),1)).toISOString().slice(0,7):'';
 const includesMtd=!!LP&&base===completed&&/^\d{4}-\d{2}-\d{2}$/.test(market)&&market>completed&&market.slice(0,7)===nextMonth&&[LP.mtd,LP.benchmarkMtd].every(v=>Number.isFinite(v)&&v>-1);
 const through=includesMtd?market:completed,year=through.slice(0,4);
 const invalid={portfolio:null,benchmark:null,excess:null,through,includesMtd:false,available:false};
 if(!/^\d{4}-\d{2}-\d{2}$/.test(through)||P.dates.length<2||(!includesMtd&&market.slice(0,4)>year))return invalid;
 const prior=String(Number(year)-1)+'-12-',baseline=P.dates.findLastIndex(d=>d.startsWith(prior)),expected=Number(through.slice(5,7))-(includesMtd?1:0),closed=P.monthly.filter(r=>r.month.startsWith(year+'-'));
 if(baseline<0||closed.length!==expected||!closed.every((r,i)=>r.month===year+'-'+String(i+1).padStart(2,'0')&&[r.portfolio,r.benchmark].every(v=>Number.isFinite(v)&&v>-1)))return invalid;
 const a=closed.reduce((v,r)=>v*(1+r.portfolio),1)*(includesMtd?1+LP.mtd:1)-1,b=closed.reduce((v,r)=>v*(1+r.benchmark),1)*(includesMtd?1+LP.benchmarkMtd:1)-1;
 return {portfolio:a,benchmark:b,excess:a-b,through,includesMtd,available:true};
}
function renderCockpit(){
 const P=currentProfile(),m=P.metrics,h=investorHoldings(),LP=liveProfile(alphaWeight),lm=L.meta||{};
 const marketThrough=String(lm.marketDataThrough||'—'),mtdStart=String(lm.mtdBaselineDate||'—'),ytdStart='Prior year-end close',histSupport=`${P.support.start||'—'} → ${P.support.end||'—'}`;
 const Y=currentCalendarYtd(P,LP,lm),ytdCaption=Y.available?ytdStart+' → '+Y.through+(Y.includesMtd?' · includes current MTD':' · completed valuation'):'Current-year valuation or baseline unavailable';
 $('#liveKpis').innerHTML=[
  ['Current MTD · Portfolio',LP?pct(LP.mtd,2):'—',LP?`${mtdStart} → ${marketThrough} · calendar MTD`:'No valid current-month mark'],
  ['Current MTD · ACWI',LP?pct(LP.benchmarkMtd,2):'—',LP?`${mtdStart} → ${marketThrough} · calendar MTD`:'No valid current-month mark'],
  ['Current MTD · Excess',LP?pct(LP.activeMtd,2):'—',LP?`${mtdStart} → ${marketThrough} · calendar MTD`:'No valid current-month mark'],
  ['Current YTD · Portfolio',pct(Y.portfolio,2),ytdCaption],
  ['Current YTD · ACWI',pct(Y.benchmark,2),ytdCaption],
  ['Current YTD · Excess',pct(Y.excess,2),ytdCaption]
 ].map((x,i)=>`<div class="kpi ${i===2||i===5?'accent':''}"><div class="k">${x[0]}</div><div class="v">${x[1]}</div><div class="note">${x[2]}</div></div>`).join('');
 $('#mtdPanelPortfolio').textContent=LP?pct(LP.mtd,2):'—';
 $('#mtdPanelAcwi').textContent=LP?pct(LP.benchmarkMtd,2):'—';
 $('#mtdPanelExcess').textContent=LP?pct(LP.activeMtd,2):'—';
 $('#mtdPanelAsOf').textContent=LP?`${mtdStart} → ${marketThrough} · calendar MTD · excluded from completed history`:'No valid current-month mark';
 $('#cockpitKpis').innerHTML=[
  ['IR vs ACWI',num(m.ir,2),histSupport],
  ['Ann. active return',pct(m.activeReturn,2),histSupport],
  ['Relative DD',pct(m.relativeDD,2),histSupport],
  ['CAGR',pct(m.cagr,2),histSupport]
 ].map((x,i)=>`<div class="kpi ${i===0?'accent':''}"><div class="k">${x[0]}</div><div class="v">${x[1]}</div><div class="note">${x[2]}</div></div>`).join('');
 $('#cockpitCompletedSupport').innerHTML=`<strong>Performance history:</strong> ${P.support.start} → ${P.support.end} · IR, annualized active return, Relative DD and CAGR use the same daily history · Current MTD excluded`;
 const ah=alphaBaseHoldings();
 $('#cockpitProfileContext').textContent=`Official portfolio · ${profileLabel()} · Signal ${L.meta?.signalMonth||'—'} → Holding ${L.meta?.holdingMonth||'—'} · ${h.filter(x=>x.status!=='CORE').length} invested model ETFs${alphaWeight<1?' + ACWI core':''}`;
 $('#officialPortfolioLegend').innerHTML=`<span><b>Unified portfolio</b> · overlapping ETF weights combined</span><span><b>ML Selection</b> · primary alpha engine</span><span><b>Regional</b> · benchmark-relative diversification</span><span><b>Selective Alpha</b> · independent decision path</span>`;
 $('#latestHoldings').innerHTML=h.map(holdingCard).join('');
 const ph=previewInvestorHoldings(),pm=L.preview?.meta||{};
 const previewOk=pm.status==='PREVIEW';
 const pha=ph.filter(x=>x.status!=='CORE');
 const hasDriver=(x,d)=>Array.isArray(x.drivers)?x.drivers.includes(d):String(x.driver||'')===d;
 const pMlN=pha.filter(x=>hasDriver(x,'ML Selection')).length,pRegN=pha.filter(x=>hasDriver(x,'Regional')).length,pAlphaN=pha.filter(x=>hasDriver(x,'Selective Alpha')).length,pMultipleN=pha.filter(x=>String(x.driver||'')==='Multiple').length;
 const pNewN=pha.filter(x=>String(x.previewStatus).toUpperCase()==='NEW').length,pChangeN=pha.filter(x=>String(x.previewStatus).toUpperCase()==='WEIGHT_CHANGE').length;
 const pExitN=alphaWeight>0&&Array.isArray(L.preview?.changeSummary?.exitNames)?L.preview.changeSummary.exitNames.length:0;
 $('#previewProfileContext').textContent=previewOk?`Preview · not executed · As of ${pm.previewAsOf} · Signal ${pm.prospectiveSignalMonth} → Proposed holding ${pm.prospectiveHoldingMonth}`:`Preview unavailable${pm.reason?' · '+pm.reason:''}`;
 $('#previewPortfolioLegend').innerHTML=previewOk?`<span><b>Unified preview</b> · overlapping ETF weights combined</span><span><b>Drivers</b> · ML ${pMlN} · Regional ${pRegN} · Selective Alpha ${pAlphaN} · Multiple ${pMultipleN}</span><span><b>Changes</b> · ${pNewN} new · ${pChangeN} reweighted · ${pExitN} exits</span>`:'<span><b>Preview unavailable</b></span>';
 $('#previewHoldings').innerHTML=previewOk?ph.map(previewHoldingCard).join(''):'<div class="preview-unavailable">No synchronized Final Portfolio Preview is available for this refresh.</div>';
 const ls=pm.layerStatus||{};
 $('#previewSummary').innerHTML=previewOk?[
   ['Status',previewExecutionLabel(pm.executionStatus||'NOT_EXECUTED')],
   ['Preview as-of',pm.previewAsOf||'—'],
   ['Preview signal',pm.prospectiveSignalMonth||'—'],
   ['Proposed holding',pm.prospectiveHoldingMonth||'—'],
   ['ML Selection',previewLayerLabel(ls['ML Selection']||'Unavailable')],
   ['ML Static preview',String(pm.a0PreviewSource?.staticPreviewStatus||'Not reported').replaceAll('_',' ')],
   ['Regional',previewLayerLabel(ls['Regional']||'Synchronized')],
   ['Selective Alpha',previewLayerLabel(ls['Selective Alpha']||'Synchronized')]
 ].map(x=>`<div class="status-row"><span>${esc(x[0])}</span><b>${esc(x[1])}</b></div>`).join(''):'<div class="status-row"><span>Status</span><b>Unavailable</b></div>';
 const core=1-alphaWeight,donut=$('#allocationDonut');if(donut)donut.style.background=`conic-gradient(var(--accent2) 0 ${core*100}%,var(--accent) ${core*100}% 100%)`;
 $('#donutTE').textContent=pct(m.te,2);
 $('#allocationSummary').innerHTML=`<div class="status-row"><span>ACWI core</span><b>${pct(core,0)}</b></div><div class="status-row"><span>Global Alpha</span><b>${pct(alphaWeight,0)}</b></div><div class="status-row"><span>IR vs ACWI</span><b>${num(m.ir,2)}</b></div><div class="status-row"><span>Allocation cost drag</span><b>${pct(m.allocationCostDrag,3)}</b></div>`;
 svgLine($('#cockpitWealthChart'),[{name:'Investor portfolio',values:P.portfolioWealth},{name:'ACWI ETF',values:P.benchmarkWealth}],{labels:P.dates,format:v=>num(v,2)});
 const cws=$('#cockpitWealthSupport');if(cws)cws.textContent=`Completed daily history ${P.support.start} → ${P.support.end}; current MTD is shown separately`;
 const dm=D.model?.developmentMetrics||{},bm=D.model?.temporalBridgeMetrics||{},fm=D.model||{};
 const modelCombined=Number(fm.combinedIR??fm.combined_ir??fm.ir);
 const modelDev=Number(fm.developmentIR??fm.development_ir??dm.ir);
 const modelBridge=Number(fm.temporalBridgeIR??fm.temporal_bridge_ir??bm.ir);
 const rw=(Array.isArray(L.rankWatch)&&L.rankWatch.length)?L.rankWatch:(D.rankWatchlist||[]);
 const layerRows=[['ACWI Core','core'],['ML Selection','a0Contribution'],['Regional','regionalContribution'],['Selective Alpha','alphaContribution']];
 const sumLayer=(rs,key)=>{if(key==='core'){const a=rs.filter(x=>x.status==='CORE');return {w:a.reduce((s,x)=>s+x.targetWeight,0),n:a.length};}const a=rs.filter(x=>x.status!=='CORE'&&x.targetWeight>1e-12);if(a.some(x=>x[key]==null))return {w:null,n:null};return {w:a.reduce((s,x)=>s+Number(x[key]),0),n:a.filter(x=>Number(x[key])>1e-12).length};};
 $('#layerAllocationBody').innerHTML=layerRows.map(([label,key])=>{const o=sumLayer(h,key),p=previewOk?sumLayer(ph,key):{w:null,n:null};return '<tr><td>'+esc(label)+'</td><td class="num">'+pct(o.w,2)+'</td><td class="num">'+(o.n??'—')+'</td><td class="num">'+pct(p.w,2)+'</td><td class="num">'+(p.n??'—')+'</td></tr>';}).join('');
 $('#rankWatchBody').innerHTML=rw.map(r=>`<tr class="${String(r.status).startsWith('SELECTED')?'selected-row':''}"><td class="num"><b>${r.rank}</b></td><td><b>${esc(r.ticker)}</b></td><td class="num">${r.rex2Rank??'—'}</td><td class="num">${r.chronosRank??'—'}</td><td><span class="pill ${rankDecisionClass(r.status)}">${esc(rankDecisionLabel(r.status))}</span></td></tr>`).join('');
 const sw=Number(D.model?.legacyStaticWeight||0);
 $('#regularizationSummary').innerHTML=[
  ['ML ETF Selection','Primary alpha engine · point-in-time rank selection with Broad / Static diversification'],
  ['Regional Momentum Allocation','Independent geographic decision layer for benchmark-relative stability'],
  ['Selective Alpha Sleeve','Small independent Theme / Sector / Style decision path'],
  ['Final portfolio','Weights from all three layers are combined by ETF, then translated to the selected ACWI / Global Alpha risk profile']
 ].map(x=>`<div class="status-row"><span>${esc(x[0])}</span><b>${esc(x[1])}</b></div>`).join('');
 $('#evidenceMap').innerHTML=[
  ['Completed daily history',`${P.support.start} → ${P.support.end}`],
  ['Official portfolio',`Signal ${L.meta?.signalMonth||'—'} → Holding ${L.meta?.holdingMonth||'—'}`],
  ['Market data through',L.meta?.marketDataThrough||'—'],
  ['Benchmark','ACWI'],
  ['Preview',L.preview?.meta?.status==='PREVIEW'?'Available · not executed':'Unavailable'],
 ].map(x=>`<div class="status-row"><span>${esc(x[0])}</span><b>${esc(x[1])}</b></div>`).join('');
}
function renderPerformance(){
 const P=currentProfile();
 $('#profileTabs').innerHTML=(D.profileConfig?.presetAlphaWeights||[]).map(a=>`<button data-a="${a}" class="${Math.abs(a-alphaWeight)<1e-9?'active':''}">ACWI ${pct(1-a,0)} / Global Alpha ${pct(a,0)}</button>`).join('');
 $('#profileTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>setAlphaWeight(Number(b.dataset.a)));
 const slider=$('#alphaWeightSlider');slider.value=String(Math.round(alphaWeight*100));slider.oninput=()=>setAlphaWeight(Number(slider.value)/100);
 $('#alphaWeightLabel').textContent=pct(alphaWeight,0);$('#coreWeightLabel').textContent=`ACWI core ${pct(1-alphaWeight,0)}`;$('#sliderTE').textContent=pct(P.metrics.te,2);
 $('#profileMetrics').innerHTML=metricCards(P.metrics);
 $('#performanceControllerSupport').innerHTML=`<strong>Performance history:</strong> ${P.support.start} → ${P.support.end} · All risk and return metrics below use the same daily history · Current MTD excluded`;
 $('#performanceChartSupport').innerHTML=`<strong>Completed history:</strong> ${P.support.start} → ${P.support.end} · Current MTD excluded · Rolling charts begin after their 1-year or 2-year lookback window`;
 const wealthNote=$('#wealthChartNote');if(wealthNote)wealthNote.textContent=`Completed daily history through ${P.support.end}`;
 const relativeNote=$('#relativeChartNote');if(relativeNote)relativeNote.textContent=`Portfolio wealth relative to ACWI through ${P.support.end}`;
 const drawdownNote=$('#drawdownChartNote');if(drawdownNote)drawdownNote.textContent=`Peak-to-trough drawdown through ${P.support.end}`;
 const bm=P.benchmarkMetrics||{};
 $('#performanceSummaryPeriod').textContent=P.unavailable?'Performance history unavailable':`${P.support.start} → ${P.support.end} · ${P.support.dailyObservations.toLocaleString()} daily returns · ${P.support.completedMonths} completed months · 252 trading days/year`;
 $('#performanceSummaryBody').innerHTML=[
  {name:`Investor portfolio · ${profileLabel()}`,cum:P.metrics.cumulative,cagr:P.metrics.cagr,vol:P.metrics.vol,sh:P.metrics.sharpe,mdd:P.metrics.mdd,cal:P.metrics.calmar,active:P.metrics.activeReturn,te:P.metrics.te,ir:P.metrics.ir,primary:true},
  {name:'ACWI benchmark',cum:bm.cumulative,cagr:bm.cagr,vol:bm.vol,sh:bm.sharpe,mdd:bm.mdd,cal:bm.calmar,active:null,te:null,ir:null,primary:false}
 ].map(r=>`<tr class="${r.primary?'selected-row':''}"><td><b>${esc(r.name)}</b></td><td class="num">${pct(r.cum,2)}</td><td class="num">${pct(r.cagr,2)}</td><td class="num">${pct(r.vol,2)}</td><td class="num">${num(r.sh,2)}</td><td class="num">${pct(r.mdd,2)}</td><td class="num">${num(r.cal,2)}</td><td class="num">${r.active==null?'—':pct(r.active,2)}</td><td class="num">${r.te==null?'—':pct(r.te,2)}</td><td class="num">${r.ir==null?'—':num(r.ir,2)}</td><td class="num">${r.primary?pct(P.metrics.relativeDD,2):'—'}</td></tr>`).join('');
 svgLine($('#wealthChart'),[{name:'Investor portfolio',values:P.portfolioWealth},{name:'ACWI ETF',values:P.benchmarkWealth}],{labels:P.dates,format:v=>num(v,2)});
 svgLine($('#relativeChart'),[{name:'Relative wealth',values:P.relativeWealth}],{labels:P.dates,includeZero:true,format:v=>pct(v,0)});
 svgLine($('#drawdownChart'),[{name:'Portfolio',values:P.portfolioDrawdown},{name:'ACWI ETF',values:P.benchmarkDrawdown}],{labels:P.dates,includeZero:true,format:v=>pct(v,0)});
 svgLine($('#teChart'),[{name:'Rolling 1Y TE',values:P.rollingTE12},{name:'Rolling 2Y TE',values:P.rollingTE24}],{labels:P.dates,includeZero:true,format:v=>pct(v,1)});
 const teNote=$('#teChartSupport');if(teNote)teNote.textContent=`1-year and 2-year annualized tracking error through ${P.support.end}`;
 svgLine($('#irChart'),[{name:'Rolling 1Y IR',values:P.rollingIR12},{name:'Rolling 2Y IR',values:P.rollingIR24}],{labels:P.dates,includeZero:true,format:v=>num(v,2)});
 const irNote=$('#irChartSupport');if(irNote)irNote.textContent=`1-year and 2-year information ratio through ${P.support.end}`;
 const monthlyRows=P.monthly.slice(-12);
 const fullMonthlyRows=P.monthly.slice().reverse();
 const groups={};P.monthly.forEach(r=>{const y=String(r.month).slice(0,4);(groups[y]??=[]).push(r)});
 const annualRows=Object.keys(groups).sort().map(y=>{const z=groups[y];const pr=z.reduce((w,r)=>w*(1+r.portfolio),1)-1,br=z.reduce((w,r)=>w*(1+r.benchmark),1)-1;return {year:Number(y),portfolio:pr,benchmark:br,active:pr-br}});
 const endYear=String(P.support.end||'').slice(0,4),endMonth=String(P.support.end||'').slice(5,7);
 const startYear=String(P.support.holdingStart||'').slice(0,4),startMonth=String(P.support.holdingStart||'').slice(5,7);
 const annualDisplayRows=annualRows.map(r=>{
  const y=String(r.year),isEnd=y===endYear&&endMonth!=='12',isStart=y===startYear&&startMonth&&startMonth!=='01';
  const tableLabel=isEnd?`${r.year} Completed YTD`:isStart?`${r.year} (partial)`:y;
  const chartLabel=isEnd?`${r.year} YTD`:isStart?`${r.year}*`:y;
  return {...r,yearLabel:tableLabel,chartLabel};
 });
 groupedReturnBars($('#monthlyReturnBars'),monthlyRows,'month');
 groupedReturnBars($('#annualReturnBars'),annualDisplayRows.map(r=>({...r,year:r.chartLabel})),'year');
 $('#recentMonthlyBody').innerHTML=fullMonthlyRows.map(r=>`<tr><td>${esc(r.holdingMonth||r.month||'—')}</td><td class="num">${pct(r.portfolio,2)}</td><td class="num">${pct(r.benchmark,2)}</td><td class="num ${r.active>=0?'up':'down'}">${pct(r.active,2)}</td></tr>`).join('');
 $('#annualBody').innerHTML=annualDisplayRows.slice().reverse().map(r=>`<tr><td>${esc(r.yearLabel)}</td><td class="num">${pct(r.portfolio,1)}</td><td class="num">${pct(r.benchmark,1)}</td><td class="num ${r.active>=0?'up':'down'}">${pct(r.active,1)}</td></tr>`).join('');
 const mrn=$('#recentMonthlyBody')?.closest('section')?.querySelector('.panel-title p');if(mrn&&monthlyRows.length)mrn.textContent=`Latest 12 completed months: ${monthlyRows[0].month} → ${monthlyRows.at(-1).month}. Full monthly history below, latest first; current MTD excluded.`;
 const arn=$('#annualBody')?.closest('section')?.querySelector('.panel-title p');if(arn)arn.textContent=`Annual returns through ${P.support.end}. ${startMonth&&startMonth!=='01'?`${startYear} is partial because the history begins in ${P.support.holdingStart}. `:''}${endMonth!=='12'?`${endYear} is Completed YTD through ${P.support.end}; current MTD excluded.`:''}`;
}
function renderHoldings(){
 const h=investorHoldings(),ph=previewInvestorHoldings(true),pm=L.preview?.meta||{};
 $('#holdingProfileContext').textContent=`OFFICIAL FINAL PORTFOLIO · ${profileLabel()} · Signal ${L.meta?.signalMonth||'—'} → Holding ${L.meta?.holdingMonth||'—'}`;
 $('#holdingsSignalContext').textContent=`Official target: Signal ${L.meta?.signalMonth||D.meta?.latestSignalMonth||'—'} → Holding ${L.meta?.holdingMonth||'—'} · Current wt as-of ${L.meta?.marketDataThrough||'—'} · ETF holding return since ${L.meta?.executionDate||'—'} close; ACWI core uses calendar MTD. Layer columns are investor-level target contributions, not returns; — = no allocation, N/A = unavailable`;
 const barRows=h.map(x=>({label:`${x.ticker} · ${x.exposureGroup}`,weight:x.targetWeight,isCore:x.status==='CORE'}));
 bars($('#holdingBars'),barRows,'weight','label',v=>pct(v,2),'isCore');
 const fallback={};h.forEach(x=>{const g=x.status==='CORE'?'Benchmark core':x.exposureGroup||x.ticker;fallback[g]=(fallback[g]||0)+x.targetWeight});
 bars($('#roleBars'),Object.entries(fallback).map(([role,weight])=>({role,weight})).sort((a,b)=>b.weight-a.weight),'weight','role',v=>pct(v,2));
 window.EA_HOLDINGS_ROWS={official:h,preview:ph};
 $('#holdingDetailBody').innerHTML=h.map(x=>`<tr><td><span class="pill ${x.status==='CORE'?'muted':'good'}">${esc(holdingSourceLabel(x))}</span></td><td title="${esc(x.name||'')}"><b>${esc(x.ticker)}</b></td><td>${esc(x.roleFamily)}</td><td>${esc(x.exposureGroup)}</td>${layerCells(x)}<td class="num">${pct(x.targetWeight,2)}</td><td class="num">${x.currentWeight==null?'—':pct(x.currentWeight,2)}</td><td class="num">${x.holdingReturn==null?'—':pct(x.holdingReturn,2)}</td></tr>`).join('');
 $('#previewHoldingsContext').textContent=pm.status==='PREVIEW'?`PREVIEW — NOT EXECUTED · As-of ${pm.previewAsOf} · Candidate Signal ${pm.prospectiveSignalMonth} · Holding ${pm.prospectiveHoldingMonth} · Layer columns are proposed investor-level target contributions; — = no allocation, N/A = unavailable`:`Preview unavailable${pm.reason?' · '+pm.reason:''}`;
 $('#previewHoldingDetailBody').innerHTML=ph.map(x=>`<tr class="${x.previewStatus==='NEW'?'selected-row':''}"><td>${esc(holdingSourceLabel(x))}</td><td title="${esc(x.name||'')}"><b>${esc(x.ticker)}</b></td><td>${esc(x.roleFamily)}</td><td>${esc(x.exposureGroup)}</td><td><span class="pill ${previewStatusClass(x.previewStatus)}">${esc(previewStatusLabel(x.previewStatus))}</span></td>${layerCells(x)}<td class="num">${pct(x.targetWeight,2)}</td><td class="num">${pct(x.officialWeight??0,2)}</td><td class="num">${pct(x.weightChange??0,2)}</td></tr>`).join('');
 window.EA_REFRESH_HOLDINGS?.();
}
function effectiveLatestUniverse(){
 const base=(D.universe?.latest||[]),live=(L.currentUniverseRanks||[]); if(!live.length)return base;
 const meta=new Map(base.map(x=>[String(x.ticker),x]));
 return live.map(r=>({...(meta.get(String(r.ticker))||{}),ticker:String(r.ticker),roleFamily:canonicalRoleForTicker(r.ticker,r.roleFamily||meta.get(String(r.ticker))?.roleFamily||''),exposure:prettyExposure(r.exposure||meta.get(String(r.ticker))?.exposure||''),representativeMonths:r.representativeMonths??meta.get(String(r.ticker))?.representativeMonths??null,firstRepMonth:r.firstRepMonth??meta.get(String(r.ticker))?.firstRepMonth??'',lastRepMonth:r.lastRepMonth??meta.get(String(r.ticker))?.lastRepMonth??'',medianDollarVolume252:r.medianDollarVolume252??meta.get(String(r.ticker))?.medianDollarVolume252??null,modelReadyProxy:Boolean(r.modelReadyProxy??meta.get(String(r.ticker))?.modelReadyProxy),isScored:Boolean(r.isScored),finalRank:r.finalRank,finalScore:r.finalScore,rex2Rank:r.rex2Rank,chronosRank:r.chronosRank,rankGapTop10:r.rankGapTop10,rankZone:String(r.rankZone||''),portfolioStatus:String(r.portfolioStatus||''),unscoredReason:String(r.unscoredReason||''),selectedBroad:Boolean(r.selectedBroad),selectedComposite:alphaBaseHoldings().some(h=>String(h.ticker)===String(r.ticker))}));
}
function effectiveStaticUniverse(){
 const rows=Array.isArray(L.currentStaticUniverse?.rows)?L.currentStaticUniverse.rows:[];
 const all=[...(D.universe?.latest||[]),...(D.universe?.historicalUnion||[])];
 const meta=new Map();
 all.forEach(x=>{const t=String(x.ticker||'');if(!meta.has(t)||(!meta.get(t)?.name&&x.name))meta.set(t,x)});
 return rows.map(r=>{const m=meta.get(String(r.ticker))||{};return {...r,name:String(r.name||m.name||''),roleFamily:canonicalRoleForTicker(r.ticker,r.roleFamily||m.roleFamily||''),exposure:prettyExposure(r.exposure||m.exposure||'')};});
}
function renderUniverse(){
 const U=D.universe||{},latest=effectiveLatestUniverse(),union=U.historicalUnion||[],S=L.currentStaticUniverse||{},staticRows=effectiveStaticUniverse();
 const pm=L.preview?.meta||{},layers=L.preview?.decisionLayers||{},reg=layers.regional||{},selAlpha=layers.selectiveAlpha||{};
 const names=x=>Object.entries(x||{}).filter(([t,w])=>Number(w)>1e-12).map(([t])=>t).join(', ')||'—';
 const ev=$('#otherLayerEvidence');if(ev)ev.innerHTML=(pm.status==='PREVIEW'?[['As of',pm.previewAsOf+' · not executed'],['Regional opportunity set',Object.keys(reg.target||{}).join(', ')||'Not published'],['Regional selected',names(reg.target)],['Selective eligible feature rows',selAlpha.diagnostics?.featureBreadth??'Not published'],['Selective forecast-ready rows',selAlpha.diagnostics?.forecastBreadth??'Not published'],['Selective selected',names(selAlpha.target)],['Full Selective ranking','Not published; see Holdings for merged targets']]:[['Preview evidence','Unavailable']]).map(([k,v])=>'<div class="status-row"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('');
 const selected=new Set(alphaBaseHoldings().map(x=>x.ticker)),isStatic=universeEngine==='static';
 if(isStatic){
  $('#universeKpis').innerHTML=[
   ['ML Static universe',S.canonicalCount??74,'fixed opportunity set'],
   ['Scored this month',S.scoredCount??staticRows.filter(x=>x.isScored).length,S.signalMonth?`signal ${S.signalMonth}`:'not available'],
   ['Selected this month',S.selectedCount??staticRows.filter(x=>x.selectedStatic).length,'current ML Static selections'],
   ['Data status',String(S.status||'UNAVAILABLE').toUpperCase()==='PASS'?'Available':'Not available',S.originDate?`as of ${S.originDate}`:'current Static scores unavailable']
  ].map((x,i)=>`<div class="kpi ${i===0?'accent':''}"><div class="k">${x[0]}</div><div class="v">${x[1]}</div><div class="note">${esc(x[2])}</div></div>`).join('');
 }else{
  $('#universeKpis').innerHTML=[
   ['Current ML Broad universe',latest.length,L.meta?.signalMonth?`signal ${L.meta.signalMonth}`:(U.latestMonth||'current')],
   ['Historical ML universe',U.historicalUnionCount??'—','unique ETFs represented over time'],
   ['Scored this month',latest.filter(x=>x.isScored).length,'ETFs with a current ML score'],
   ['Selected by ML Broad',latest.filter(x=>x.selectedBroad).length,'current ML Broad selections only']
  ].map((x,i)=>`<div class="kpi ${i===0?'accent':''}"><div class="k">${x[0]}</div><div class="v">${x[1]}</div><div class="note">${x[2]}</div></div>`).join('');
 }
 const roleRows=isStatic?staticRows:latest,roleCounts={};roleRows.forEach(x=>{const k=prettyRole(x.roleFamily||'Unclassified')||'Unclassified';roleCounts[k]=(roleCounts[k]||0)+1});
 $('#universeRoleTitle').textContent=isStatic?'Static universe by role':'Current ML universe by role';
 $('#universeRoleNote').textContent=isStatic?'Role groups within the fixed Static universe; exposure details are shown separately':'Role groups within the current point-in-time ML universe; counts sum to the current universe';
 $('#universeRoleBadge').textContent=isStatic?'STATIC UNIVERSE':'CURRENT UNIVERSE';
 const rc=$('#universeRoleCounts');
 const roleHtml=Object.entries(roleCounts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="status-row"><span>${esc(k)}</span><b>${v}</b></div>`).join('');
 rc.innerHTML=roleHtml+`<div class="status-row"><span><b>Total universe</b></span><b>${roleRows.length}</b></div>`;
 svgLine($('#breadthChart'),[{name:'PIT representatives',values:(U.breadth||[]).map(x=>x.count)}],{labels:(U.breadth||[]).map(x=>x.month),format:v=>num(v,0)});
 const breadth=U.breadth||[],breadthNote=$('#universeBreadthSupport');if(breadthNote&&breadth.length)breadthNote.textContent=`Monthly point-in-time ML universe size · ${breadth[0].month} → ${breadth.at(-1).month}`;
 const engines=[['broad','ML Broad'],['static','ML Static']];
 $('#universeEngineTabs').innerHTML=engines.map(([k,l])=>`<button data-e="${k}" class="${universeEngine===k?'active':''}">${l}</button>`).join('');
 $('#universeEngineTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{universeEngine=b.dataset.e;renderUniverse()});
 if(isStatic){
  $('#universeViewTabs').innerHTML=`<button class="active">ML Static (${S.canonicalCount??staticRows.length??0})</button>`;
 }else{
  const views=[['latest',`Current universe (${latest.length})`],['union',`Historical universe (${U.historicalUnionCount??0})`]];
  $('#universeViewTabs').innerHTML=views.map(([k,l])=>`<button data-v="${k}" class="${universeView===k?'active':''}">${l}</button>`).join('');
  $('#universeViewTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{universeView=b.dataset.v;renderUniverse()});
 }
 const sourceRows=isStatic?staticRows:(universeView==='latest'?latest:union);
 const roles=[...new Set(sourceRows.map(x=>x.roleFamily).filter(Boolean))].sort();
 const sel=$('#universeRoleFilter'),old=sel.value;sel.innerHTML='<option value="">All roles</option>'+roles.map(r=>`<option value="${esc(r)}">${esc(prettyRole(r))}</option>`).join('');if(roles.includes(old))sel.value=old;
 sel.onchange=renderUniverseTable;$('#universeSearch').oninput=renderUniverseTable;
 renderUniverseTable();
}
function renderUniverseTable(){
 const U=D.universe||{},latest=effectiveLatestUniverse(),isStatic=universeEngine==='static',rows=isStatic?effectiveStaticUniverse():((universeView==='latest'?latest:U.historicalUnion)||[]),q=String($('#universeSearch')?.value||'').trim().toUpperCase(),role=$('#universeRoleFilter')?.value||'';
 const filtered=rows.filter(r=>(!role||r.roleFamily===role)&&(!q||[r.ticker,r.name,r.roleFamily,r.exposure].some(x=>String(x||'').toUpperCase().includes(q))));
 if(isStatic){
  $('#universeInventoryTitle').textContent='ML Static universe ranking';
  $('#universeInventoryNote').innerHTML='<b>Static rank</b> is the current cross-sectional rank within the ML Static universe. <b>Blend score</b> is a normalized ranking diagnostic, not an expected return or probability. Component ranks are shown separately.';
  $('#universeTableHead').innerHTML='<tr><th class="num">Static rank</th><th>ETF</th><th>Name</th><th class="num">Blend score</th><th class="num">REX2 rank</th><th class="num">Chronos-2 rank</th><th class="num">Multi-signal rank</th><th>Current state</th><th>Role family</th><th>Exposure</th></tr>';
  if(!filtered.length){
   const reason=L.currentStaticUniverse?.reason||'Current ML Static ranks are not available for this refresh.';
   $('#universeBody').innerHTML=`<tr><td colspan="10" class="muted">${esc(reason)}</td></tr>`;return;
  }
  $('#universeBody').innerHTML=filtered.map(r=>`<tr class="${r.selectedStatic?'selected-row':''}"><td class="num"><b>${r.staticRank??'—'}</b></td><td><b>${esc(r.ticker)}</b></td><td>${esc(r.name||'')}</td><td class="num">${r.staticScore==null?'—':num(r.staticScore,4)}</td><td class="num">${r.rex2Rank??'—'}</td><td class="num">${r.chronosRank??'—'}</td><td class="num">${r.multiSignalRank??'—'}</td><td><span class="pill ${staticDecisionClass(r.staticState)}">${esc(staticDecisionLabel(r.staticState))}</span></td><td>${esc(prettyRole(r.roleFamily))}</td><td>${esc(prettyExposure(r.exposure))}</td></tr>`).join('');
 }else if(universeView==='union'){
  $('#universeInventoryTitle').textContent='ML Broad historical representative inventory';
  $('#universeInventoryNote').textContent='Historical point-in-time representative union; no current rank or selection status is inferred from historical metadata.';
  $('#universeTableHead').innerHTML='<tr><th>ETF</th><th>Name</th><th>Role family</th><th>Exposure</th><th>First represented</th><th>Last represented</th><th class="num">Months represented</th></tr>';
  $('#universeBody').innerHTML=filtered.map(r=>`<tr><td><b>${esc(r.ticker)}</b></td><td>${esc(r.name||'')}</td><td>${esc(prettyRole(r.roleFamily))}</td><td>${esc(prettyExposure(r.exposure))}</td><td>${esc(r.firstRepMonth||'—')}</td><td>${esc(r.lastRepMonth||'—')}</td><td class="num">${r.representativeMonths??'—'}</td></tr>`).join('');
 }else{
  $('#universeInventoryTitle').textContent='ML Broad universe ranking';
  $('#universeInventoryNote').innerHTML=`<b>Signal ${esc(L.meta?.signalMonth||'—')}</b> · Current universe ${latest.length} · Scored ${latest.filter(x=>x.isScored).length}. <b>ML Broad rank</b> is the current cross-sectional rank; <b>Blend score</b> is a normalized ranking diagnostic, not an expected return or probability. Lower rank is stronger.`;
  $('#universeTableHead').innerHTML='<tr><th class="num">Broad rank</th><th>ETF</th><th>Name</th><th class="num">Blend score</th><th class="num">REX2 rank</th><th class="num">Chronos-2 rank</th><th>Rank band</th><th>Current state</th><th>Role family</th><th>Exposure</th><th class="num">Months represented</th><th>60-month history</th></tr>';
  $('#universeBody').innerHTML=filtered.map(r=>`<tr class="${r.selectedBroad?'selected-row':''}"><td class="num"><b>${r.finalRank??'—'}</b></td><td><b>${esc(r.ticker)}</b></td><td>${esc(r.name||'')}</td><td class="num">${r.finalScore==null?'—':num(r.finalScore,4)}</td><td class="num">${r.rex2Rank??'—'}</td><td class="num">${r.chronosRank??'—'}</td><td>${r.rankZone?`<span class="pill ${String(r.rankZone).includes('TOP10')?'good':'muted'}">${esc(rankBandLabel(r.rankZone))}</span>`:'—'}</td><td><span class="pill ${rankDecisionClass(r.portfolioStatus)}">${esc(rankDecisionLabel(r.portfolioStatus,r.unscoredReason))}</span></td><td>${esc(prettyRole(r.roleFamily))}</td><td>${esc(prettyExposure(r.exposure))}</td><td class="num">${r.representativeMonths??'—'}</td><td>${r.modelReadyProxy?'<span class="pill good">YES</span>':'<span class="pill muted">NO</span>'}</td></tr>`).join('');
 }
}

function staticHistoryMap(){
 const out=new Map();
 (D.performanceRows||[]).forEach(r=>{if(Array.isArray(r.staticSelectedTickers)&&r.staticSelectedTickers.length)out.set(String(r.signalMonth),{selectedTickers:r.staticSelectedTickers,source:'V142_SELECTED_ALPHA_PATH'})});
 (L.staticDecisionHistory||[]).forEach(r=>{if(Array.isArray(r.selectedTickers)&&r.selectedTickers.length)out.set(String(r.signalMonth),r)});
 return out;
}
function finalHistoryMap(){
 const m=new Map((D.finalTargetHistory||[]).map(r=>[String(r.signalMonth),r.weights]));
 if(L.meta?.signalMonth&&Array.isArray(L.currentHoldings)&&L.currentHoldings.length)m.set(String(L.meta.signalMonth),Object.fromEntries(L.currentHoldings.map(x=>[x.ticker,Number(x.targetWeight)])));
 return m;
}
function renderHistory(){
 const sh=staticHistoryMap();
 const completed=(D.performanceRows||[]).map(r=>({...r,staticSelectedTickers:(Array.isArray(r.staticSelectedTickers)&&r.staticSelectedTickers.length)?r.staticSelectedTickers:(sh.get(String(r.signalMonth))?.selectedTickers||[]),_state:'COMPLETED'}));
 const officialSignal=String(L.meta?.signalMonth||'');
 const officialHolding=String(L.meta?.holdingMonth||'');
 const officialBroad=alphaBaseHoldings().filter(x=>x.inBroad).map(x=>x.ticker);
 const officialStatic=alphaBaseHoldings().filter(x=>x.inStatic).map(x=>x.ticker);
 const rows=completed.slice();
 if(officialSignal && !rows.some(r=>String(r.signalMonth)===officialSignal)){
   rows.push({
    signalMonth:officialSignal,
    holdingMonth:officialHolding,
    selectedTickers:officialBroad,
    staticSelectedTickers:officialStatic,
    alphaTurnover:null,
    _state:'OFFICIAL_OPEN'
   });
 }
 rows.sort((a,b)=>String(a.signalMonth).localeCompare(String(b.signalMonth)));

 const finalMap=finalHistoryMap(),isFinal=historySleeve==='final';
 const sleeveField=historySleeve==='static'?'staticSelectedTickers':'selectedTickers';
 const months=rows.slice(-36);
 const selected=m=>isFinal?Object.keys(finalMap.get(String(m.signalMonth))||{}).filter(t=>Number(finalMap.get(String(m.signalMonth))[t])>1e-12):(m[sleeveField]||[]);
 const tickers=[...new Set(months.flatMap(selected))].sort();
 const layer=isFinal?'Final Global Alpha':historySleeve==='static'?'ML Static':'ML Broad';
 let head='<tr><th>Ticker</th>'+months.map(m=>'<th title="'+esc(m._state==='OFFICIAL_OPEN'?'Current Official open holding month':'Completed decision')+'">'+esc(String(m.signalMonth).slice(2))+(m._state==='OFFICIAL_OPEN'?'*':'')+'</th>').join('')+'</tr>';
 let body=tickers.map(t=>'<tr><td>'+esc(t)+'</td>'+months.map((m,i)=>{
  const known=!isFinal||finalMap.has(String(m.signalMonth)),on=selected(m).includes(t),prev=i?selected(months[i-1]).includes(t):false;
  const wt=isFinal?finalMap.get(String(m.signalMonth))?.[t]:null;
  const detail=known?(on?(isFinal?' · '+pct(wt,2):' · selected'):' · not selected'):' · target history unavailable';
  return '<td class="cell '+(on?(prev?'on':'new'):'')+' '+(m._state==='OFFICIAL_OPEN'?'open-decision':'')+'" title="'+esc(m.signalMonth+' · '+t+' · '+layer+detail)+'">'+(known?'':'—')+'</td>';
 }).join('')+'</tr>').join('');
 $('#historyHeatmap').innerHTML=tickers.length?'<table class="heatgrid">'+head+body+'</table>':'<div class="muted">Selected target history is unavailable for this refresh.</div>';
 $('#historySleeveTabs').innerHTML=[['final','Final MP'],['broad','ML Broad'],['static','ML Static']].map(([k,l])=>'<button data-h="'+k+'" class="'+(historySleeve===k?'active':'')+'">'+l+'</button>').join('');
 $('#historySleeveTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{historySleeve=b.dataset.h;renderHistory()});
 $('#historyHeatmapTitle').textContent=isFinal?'Final Global Alpha target history':layer+' selection heatmap';
 const histStart=months[0]?.signalMonth||'—',histEnd=months.at(-1)?.signalMonth||'—';
 $('#historyHeatmapNote').textContent=layer+' · signals '+histStart+' → '+histEnd+(isFinal?' · merged targets before ACWI core; hover for weight; — = no verified target record':' · layer-specific selections, not final MP holdings');

 const P=currentProfile(),LP=liveProfile(alphaWeight);
 $('#historyProfileContext').textContent=`${profileLabel()} · completed performance through ${D.meta?.performanceThroughCompletedDate||currentProfile().support.end||'—'} · current Official ${officialSignal||'—'} → ${officialHolding||'—'}; Current MTD ${L.meta?.mtdBaselineDate||'—'} → ${L.meta?.marketDataThrough||'—'} shown separately`;
 const pmap=new Map(P.monthly.map(x=>[x.month,x]));
 $('#historyBody').innerHTML=rows.slice().reverse().map(r=>{
   const open=r._state==='OFFICIAL_OPEN';
   const pr=pmap.get(r.holdingMonth);
   const ret=open?(LP?LP.mtd:null):pr?.portfolio;
   const active=open?(LP?LP.activeMtd:null):pr?.active;
   const state=open?'<span class="pill warn">OPEN · OFFICIAL</span>':'<span class="pill muted">COMPLETED</span>';
   const targets=finalMap.get(String(r.signalMonth));
   const targetText=targets?Object.entries(targets).filter(([t,w])=>Number(w)>1e-12).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([t,w])=>t+' '+pct(w,2)).join(' · '):'Unavailable — see verified Excel export';
   const turnover=open?L.currentCost?.finalPortfolioOneWayTurnover:r.alphaTurnover;
   return `<tr class="${open?'history-open-row':''}"><td>${state}</td><td>${esc(r.signalMonth)}</td><td>${esc(r.holdingMonth||r.month||'—')}</td><td>${pct(1-alphaWeight,0)} / ${pct(alphaWeight,0)}</td><td>${esc(targetText)}</td><td class="num">${turnover==null?'—':pct(turnover,1)}</td><td class="num">${ret==null?'—':pct(ret,2)}${open?' <small>MTD</small>':''}</td><td class="num ${active!=null&&active>=0?'goodtext':'badtext'}">${active==null?'—':pct(active,2)}${open?' <small>MTD</small>':''}</td></tr>`;
 }).join('');
}

function renderRisk(){
 const ladder=(D.profileConfig?.presetAlphaWeights||[.25,.5,.75,1]).map(a=>({a,p:buildProfile(a)}));
 const P=currentProfile();
 $('#riskKpis').innerHTML=[
  ['Current profile TE',pct(P.metrics.te,2),profileLabel()],
  ['100% Global Alpha TE',pct(buildProfile(1).metrics.te,2),'Global Alpha without ACWI core'],
  ['Current profile IR',num(P.metrics.ir,2),'completed daily history'],
  ['Current profile Relative DD',pct(P.metrics.relativeDD,2),'relative wealth vs ACWI'],
 ].map((x,i)=>`<div class="kpi ${i===0?'accent':''}"><div class="k">${x[0]}</div><div class="v">${x[1]}</div><div class="note">${x[2]}</div></div>`).join('');
 $('#riskSupportStrip').innerHTML=`<strong>Completed daily period:</strong> ${P.support.start} → ${P.support.end} · TE, annualized active return, IR, Relative DD, CAGR and MDD use the same completed daily path · Current MTD excluded`;
 $('#riskProfileBody').innerHTML=ladder.map(({a,p})=>`<tr><td>ACWI ${pct(1-a,0)} / Global Alpha ${pct(a,0)}</td><td class="num">${pct(p.metrics.te,2)}</td><td class="num">${pct(p.metrics.activeReturn,2)}</td><td class="num">${num(p.metrics.ir,2)}</td><td class="num">${pct(p.metrics.cagr,2)}</td><td class="num">${pct(p.metrics.mdd,2)}</td><td class="num">${pct(p.metrics.relativeDD,2)}</td></tr>`).join('');
 const rpn=$('#riskProfileBody')?.closest('section')?.querySelector('.panel-title p');if(rpn)rpn.textContent=`Same Global model, different ACWI core weights · completed daily period ${currentProfile().support.start} → ${currentProfile().support.end}`;
 const frontier=[];for(let i=0;i<=20;i++){const a=i/20,p=buildProfile(a);frontier.push({label:`Global Alpha ${pct(a,0)}`,te:p.metrics.te})}
 bars($('#riskBars'),frontier,'te','label',v=>pct(v,2));
}
function renderRobustness(){
 const c=D.robustness?.costStress||[],p=D.robustness?.robustBroadSet||[],m=D.model||{};
 const combined=Number(m.combinedIR??m.combined_ir);
 const dev=Number(m.developmentIR??m.development_ir);
 const bridge=Number(m.temporalBridgeIR??m.temporal_bridge_ir);
 const floor=Number(m.robustFloorIR??m.robust_floor_ir);
 const F=buildProfile(1),fm=F.metrics;
 $('#finalRobustKpis').innerHTML=[['Final Global IR',num(fm.ir,2)],['Final Global TE',pct(fm.te,2)],['Final Global CAGR',pct(fm.cagr,2)],['Final Global relative DD',pct(fm.relativeDD,2)]].map(([k,v])=>`<div class="kpi"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div><div class="note">${esc(F.support.start+' → '+F.support.end)}</div></div>`).join('');
 const selectedSpec=p.find(x=>String(x.lane_id)===String(m.selectedLaneId||m.selected_lane_id))||{};
 const nFull=selectedSpec.n_months__COMBINED??'—',nEarly=selectedSpec.n_months__DEVELOPMENT??'—',nLate=selectedSpec.n_months__TEMPORAL_BRIDGE??'—';
 $('#robustKpis').innerHTML=[
  ['Selected ML blend IR',num(combined,2),`${nFull}-month full monthly history`],
  ['Earlier-period IR',num(dev,2),`${nEarly}-month earlier sample`],
  ['Later-period IR',num(bridge,2),`${nLate}-month later sample`],
  ['Lower period IR',num(floor,2),'minimum of earlier and later periods']
 ].map((x,i)=>`<div class="kpi ${i===0?'accent':''}"><div class="k">${x[0]}</div><div class="v">${x[1]}</div><div class="note">${x[2]}</div></div>`).join('');
 $('#robustnessBasisStrip').innerHTML=`<strong>Frozen ML-layer diagnostics only:</strong> ${nFull} monthly observations (${nEarly} earlier / ${nLate} later); the exact sample endpoints are not supplied with this evidence. These are not current full-MP sensitivity results or independent out-of-sample proof.`;
 $('#costBody').innerHTML=c.map(x=>`<tr><td>${x.cost_bps_per_side} bp</td><td class="num">${num(x.ir,2)}</td><td class="num">${pct(x.active_return,2)}</td><td class="num">${pct(x.te,2)}</td><td class="num">${pct(x.cagr,2)}</td><td class="num">${pct(x.mdd,2)}</td></tr>`).join('');
 const csn=$('#costBody')?.closest('section')?.querySelector('.panel-title p');if(csn)csn.textContent=`Primary ML layer only · frozen monthly cost scenarios (${c[0]?.n_months??'—'} observations); not full-MP cost sensitivity`;
 $('#plateauBody').innerHTML=p.map(x=>{const selected=String(x.lane_id)===String(m.selectedLaneId||m.selected_lane_id);return `<tr class="${selected?'selected-spec-row':''}"><td>${pct(x.rex2_weight,0)} / ${pct(x.chronos_weight,0)} · Hold ${x.hold_rank}${selected?' <span class="pill good">SELECTED</span>':''}</td><td class="num">${num(x.ir__COMBINED,2)}</td><td class="num">${num(x.ir__DEVELOPMENT,2)}</td><td class="num">${num(x.ir__TEMPORAL_BRIDGE,2)}</td><td class="num">${pct(x.avg_one_way_turnover__COMBINED,1)}</td></tr>`}).join('');
}
function renderMethod(){
 const m=D.model||{},pm=L.preview?.meta||{};const rex=Number(m.rex2_weight??0.80),chr=Number(m.chronos2_weight??0.20);
 $('#architectureKpis').innerHTML=[
  ['ML ETF Selection','Primary',`${pct(rex,0)} REX2 + ${pct(chr,0)} Chronos-2 rank strength`],
  ['Regional Allocation','Independent','Geographic decision diversification'],
  ['Selective Alpha','Independent','Theme / Sector / Style decision path'],
  ['Final portfolio','Unified','ETF overlaps merged before investor risk translation']
 ].map((x,i)=>`<div class="kpi ${i===0?'accent':''}"><div class="k">${x[0]}</div><div class="v">${x[1]}</div><div class="note">${x[2]}</div></div>`).join('');
 $('#blendDescription').textContent=`Primary ML layer: ${pct(rex,0)} REX2 + ${pct(chr,0)} Chronos-2 normalized rank strength, with internal Broad and Static sub-portfolios. Regional and Selective Alpha decisions remain independent until ETF-level weights are merged into the final Global portfolio.`;
 $('#contractRows').innerHTML=[
  ['Portfolio authority','Unified Final Portfolio'],
  ['ML selection',`REX2 ${pct(rex,0)} / Chronos-2 ${pct(chr,0)} · Entry top ${m.entry_k} / Hold through ${m.hold_rank}`],
  ['ML internal structure',`${pct(Number(m.legacyBroadWeight??0.90),0)} Broad / ${pct(Number(m.legacyStaticWeight??0.10),0)} Static`],
  ['Regional layer','Regional Momentum Allocation · geographic diversification'],
  ['Selective Alpha','Independent Theme / Sector / Style path'],
  ['Final merge','Overlapping ETFs combined before investor-level ACWI / Global Alpha translation'],
  ['Benchmark','ACWI'],
  ['Investor translation','Optional ACWI core / Global Alpha risk profile; underlying model unchanged'],
  ['Completed performance through',D.meta?.performanceThroughCompletedDate||currentProfile().support.end||'—'],
  ['Official portfolio',`Signal ${L.meta?.signalMonth||'—'} → Holding ${L.meta?.holdingMonth||'—'}`],
  ['Market data through',L.meta?.marketDataThrough||'—'],
  ['Final Preview',pm.status==='PREVIEW'?`Available · Not executed`:'Unavailable · synchronized full-model preview required']
 ].map(x=>`<div class="status-row"><span>${esc(x[0])}</span><b style="max-width:68%;text-align:right">${esc(x[1]||'—')}</b></div>`).join('');
}

function nav(page){$$('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+page));$$('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===page));window.scrollTo(0,0)}
$$('.nav button').forEach(b=>b.onclick=()=>nav(b.dataset.page));

$('#statusTrack').textContent='GLOBAL / ACWI';
$('#statusSignal').textContent=`Official Signal ${L.meta?.signalMonth||D.meta?.latestSignalMonth||'—'} · Holding ${L.meta?.holdingMonth||'—'} · Market through ${L.meta?.marketDataThrough||'—'}`;
$('#evidenceThrough').textContent=`Completed performance through ${D.meta?.performanceThroughCompletedDate||currentProfile().support.end||'—'}. Current MTD/YTD through ${L.meta?.marketDataThrough||'—'}. Official portfolio: Signal ${L.meta?.signalMonth||'—'} → Holding ${L.meta?.holdingMonth||'—'}. Preview: ${L.preview?.meta?.status==='PREVIEW'?`Signal ${L.preview.meta.prospectiveSignalMonth} → Proposed holding ${L.preview.meta.prospectiveHoldingMonth} · not executed`:'unavailable'}.`;
$('#footerModel').textContent='Global Equity Alpha · Live';

renderGlobalProfileControl();
renderCockpit();renderPerformance();renderHoldings();renderUniverse();renderHistory();renderRisk();renderRobustness();renderMethod();nav('cockpit');
})();
// EQUITY_FINAL_MP_READER_V1
