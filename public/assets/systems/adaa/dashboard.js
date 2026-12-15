(function(){
  'use strict';
  const S=window.ADAA_SNAPSHOT, $=s=>document.querySelector(s);
  const esc=x=>String(x??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pct=(v,d=2)=>typeof v==='number'&&Number.isFinite(v)?(100*v).toFixed(d)+'%':'—';
  const num=v=>typeof v==='number'&&Number.isFinite(v)?v.toFixed(2):'—';
  const fail=()=>{$('#snapshot-status').textContent='DATA UNAVAILABLE';document.querySelector('main').innerHTML='<article class="card"><h2>Dashboard data unavailable</h2><p>The latest portfolio data could not be loaded. Please refresh the page.</p></article>';};
  const meta=S?.snapshot_meta;
  const shadow=meta?.snapshot_class==='SHADOW_ONLY'&&meta?.validation_status==='SHADOW_INPUT_ONLY';
  const validated=meta?.snapshot_class==='PUBLIC_SAFE'&&meta?.validation_status==='PASS_RAW_PARITY';
  const v3=meta?.contract_id==='ADAA_VIEW_SNAPSHOT_V3_0';
  if((!v3&&meta?.contract_id!=='ADAA_VIEW_SNAPSHOT_V2_0')||!(shadow||validated)){fail();return;}
  const roster=meta.component_roster, line=meta.portfolio_version_lineage;
  if(!roster||!line||roster.version_id!==line.version_id||roster.shared_view_sha256!==line.shared_view_sha256||!Array.isArray(roster.entries)||roster.entries.map(x=>x.id).join(',')!==(v3?'HAA,BAA,ADM,FAA,LAA,RAMA,F2R,DF_USDU':'HAA,BAA,ADM,FAA,LAA,RAMA,F2R')||(v3&&(line.contract!=='SLACKQUANT_SHARED_CORE_LINEAGE_V3'||line.architecture!=='ADAA_INTEGRATED_USD_V3'||line.version_id!=='ADAA_INTEGRATED_USD_V3_0'))){fail();return;}
  const c=S.decision_clock,d=S.decision_monitor,p=S.performance,r=S.completed_returns,m=p.metrics.primary;
  const ready=c.decision_state==='TARGET_READY', pending=!ready&&c.preview_status==='NOT_ACTIVE'&&c.preview_pending_dependency==='UNRATE_LAA_INFORMATION_STATE', next=ready?'Target Ready':'Preview', field=ready?'Target_Ready':'Preview_Target', delta=ready?'Ready_Delta':'Preview_Delta';
  const assets=v3?['QQQ','SPY','IWM','EEM','EFA','EWY','VGK','AGG','TIP','IEF','TLT','LQD','VNQ','GLD','HYG','SHY','BIL','PDBC','USDU']:['QQQ','SPY','IWM','EEM','EFA','EWY','VGK','AGG','TIP','DBC','IEF','TLT','LQD','VNQ','GLD','HYG','SHY','BIL'];
  if(v3&&(!Array.isArray(S.portfolio_state)||S.portfolio_state.length!==assets.length||new Set(S.portfolio_state.map(x=>x.Asset)).size!==assets.length||S.portfolio_state.some(x=>!assets.includes(x.Asset)))){fail();return;}
  const title=$('#adaa-architecture-title'), established=$('#adaa-established-strategies');
  if(title)title.textContent=(v3?'Eight':'Seven')+' Strategies, One Portfolio';
  if(established)established.textContent='HAA · BAA · ADM · FAA · LAA'+(v3?' · DF':'');
  const kpi=(label,value,sub='')=>`<div class="kpi"><div class="kpi-label">${esc(label)}</div><div class="kpi-value">${esc(value)}</div><div class="kpi-sub">${esc(sub)}</div></div>`;
  const row=(label,value)=>`<div class="contract-row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;
  function table(rows,cols,format=(v)=>v){return '<div class="table-wrap"><table><thead><tr>'+cols.map(k=>`<th>${esc(k)}</th>`).join('')+'</tr></thead><tbody>'+rows.map(z=>'<tr>'+cols.map(k=>`<td>${esc(format(z[k],k))}</td>`).join('')+'</tr>').join('')+'</tbody></table></div>';}
  $('#component-version').textContent=(shadow?'Preview · ':'')+(v3?'Eight':'Seven')+' constituent strategies · Market through '+c.market_data_through;
  $('#component-roster').innerHTML=table(roster.entries.map(x=>({'Strategy':x.id==='RAMA'?'TFAA · Threefold Asset Allocation':x.id==='F2R'?'MVAR · Multi-View Asset Rotation':x.id==='DF_USDU'?'DF · Defense First':x.id===x.name?x.id:x.id+' · '+x.name,'Research origin':x.origin,'Decision role':x.role})),['Strategy','Research origin','Decision role']);
  const links=document.createElement('p');
  roster.entries.filter(x=>x.system_url).forEach(x=>{
    if(!['/systems/tfaa/','/systems/mvar/','/systems/rama/','/systems/f2r/'].includes(x.system_url))return;
    const a=document.createElement('a');a.href=x.id==='RAMA'?'/systems/tfaa/':x.id==='F2R'?'/systems/mvar/':x.system_url;a.target='_blank';a.rel='noopener';a.textContent=(x.id==='RAMA'?'TFAA':x.id==='F2R'?'MVAR':x.id)+' system and research';links.appendChild(a);links.appendChild(document.createTextNode('  ·  '));
  });
  $('#component-roster').appendChild(links);
  const period=p.supportStart+' → '+p.supportEnd;
  const hasMtd=typeof d.current_mtd_usd==='number'&&Number.isFinite(d.current_mtd_usd)&&d.current_mtd_usd>-1&&/^\d{4}-\d{2}-\d{2}$/.test(d.current_mtd_through||'');
  const valuationThrough=hasMtd?d.current_mtd_through:p.supportEnd, year=valuationThrough.slice(0,4);
  const months=r.monthly.filter(z=>z.month.startsWith(year+'-'));
  const yearCoverage=p.supportStart.slice(0,4)<year&&months.length===Number(valuationThrough.slice(5,7))-(hasMtd?1:0)&&months.every((z,i)=>z.month===year+'-'+String(i+1).padStart(2,'0')&&Number.isFinite(z.net_return)&&z.net_return>-1);
  const currentYtd=yearCoverage?months.reduce((w,z)=>w*(1+z.net_return),1)*(hasMtd?1+d.current_mtd_usd:1)-1:null;
  $('#snapshot-status').textContent=shadow?'REVIEW ONLY':'CURRENT DATA';
  $('#kpi-primary').innerHTML=[kpi('Official Signal',c.official_signal_month,'Effective target'),kpi('Current MTD · USD',pct(d.current_mtd_usd),d.current_mtd_usd==null?'Awaiting first completed mark':p.supportEnd+' → '+d.current_mtd_through),kpi('Next Target',ready?'TARGET READY':pending?'PENDING':'PREVIEW',ready?'Awaiting execution':pending?'Waiting for unemployment-rate information':'Provisional'),kpi('Completed Through',p.supportEnd),kpi('Market Through',c.market_data_through)].join('');
  $('#clock-meta').innerHTML=[['Effective execution close',c.executable_common_close],['Market close',c.market_data_through],['Next execution close',ready?c.ready_execution_close:'Not finalized']].map(([k,v])=>`<div class="clock-meta-item"><span class="clock-meta-label">${esc(k)}</span><strong class="clock-meta-value">${esc(v)}</strong></div>`).join('');
  $('#kpi-secondary').innerHTML=[kpi('USD Core CAGR',pct(m.cagr),period),kpi('Annualized Volatility',pct(m.annVol)),kpi('Maximum Drawdown',pct(m.mdd))].join('');
  $('#overview-kpis').innerHTML=[kpi('Cumulative Return',pct(m.cumulativeReturn)),kpi('CAGR',pct(m.cagr)),kpi('Sharpe (Rf=0)',num(m.sharpe)),kpi('MDD',pct(m.mdd)),kpi('Calmar',num(m.calmar))].join('');
  $('#portfolio-state').innerHTML=table(S.portfolio_state.map(z=>({'Asset':z.Asset,'Official Target':z.Official_Target,'Current Weight':z.Current_Drift,[next]:z[field],[next+' Δ']:z[delta]})),['Asset','Official Target','Current Weight',next,next+' Δ'],(v,k)=>k==='Asset'?v:pct(v,1));
  $('#decision-clock').innerHTML=`<div class="status-row"><span class="badge">OFFICIAL</span><span class="badge preview">${ready?'TARGET READY':pending?'PENDING':'PREVIEW'}</span></div><div class="contract-grid">${row('Effective signal',c.official_signal_month)}${row('Effective execution',c.executable_common_close)}${row('Market close',c.market_data_through)}${row('Completed performance period',period)}${row('Current MTD through',hasMtd?d.current_mtd_through:'Unavailable')+row('Current YTD · USD',pct(currentYtd))}${row('Next scheduled execution',ready?c.ready_execution_close:'Not finalized')}</div><p class="preview-reason">${ready?'The completed next target is not yet executed. Current MTD reflects the prior effective portfolio until the execution close.':pending?'Preview pending: the required unemployment-rate information used by LAA is not yet available. Official targets and performance remain available.':'The next target remains provisional until month-end.'} USD Core only; PDS manages portfolio-level risk and currency implementation.</p><p class="note">Current MTD: prior month-end close to latest valid mark. Current YTD: prior year-end close to ${esc(valuationThrough)}${hasMtd?' · includes current MTD':' · latest completed valuation; no newer MTD available'}. Completed performance excludes current MTD.</p>`;
  $('#footer-meta').textContent=`Signal ${c.official_signal_month} · Performance ${p.supportEnd} · Market ${c.market_data_through}`;
  $('#performance-asof').textContent='Completed USD performance · '+period;
  // Use the already-published shared Core ledger; do not copy or reconstruct model returns.
  // The daily chart uses the admitted paired PDS ledger, not interpolated
  // monthly CSV values. Keep monthly tables and their validation unchanged.
  function dailyDisplay(d){
    if(!d||d.contract!=='ADAA_DAILY_CHART_EVIDENCE_V1'||d.frequency!=='DAILY'||d.authority!=='DERIVED_COMPLETED_CHART_ONLY'||d.version_id!==line.version_id||d.shared_view_sha256!==line.shared_view_sha256||d.support_start!==p.supportStart||d.support_end!==p.supportEnd)throw Error('Daily lineage');
    const a=d.primary,b=d.comparison,close=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=1e-10*Math.max(1,Math.abs(y));
    if(!Array.isArray(a)||a.length<2||!Array.isArray(b)||b.length<2||a[0].date!==p.supportStart||a.at(-1).date!==p.supportEnd||b[0].date!==d.comparison_start||b.at(-1).date!==p.supportEnd)throw Error('Daily support');
    let peak=1,min=0;const monthEnds=new Map(),by=new Map();
    for(let i=0;i<a.length;i++){
      const z=a[i];
      if(!/^\d{4}-\d{2}-\d{2}$/.test(z.date)||!Number.isFinite(Date.parse(z.date))||(i&&z.date<=a[i-1].date)||!Number.isFinite(z.wealth)||z.wealth<=0)throw Error('Daily observation');
      peak=Math.max(peak,z.wealth);const dd=z.wealth/peak-1;min=Math.min(min,dd);
      if(!close(dd,z.drawdown))throw Error('Daily drawdown');
      by.set(z.date,z);monthEnds.set(z.date.slice(0,7),z);
    }
    if(!p.path.every(z=>monthEnds.get(z.date.slice(0,7))?.date===z.date&&close(by.get(z.date)?.wealth,z.primary))||!close(a.at(-1).wealth,1+m.cumulativeReturn)||!close(min,m.mdd))throw Error('Daily ADAA parity');
    const suffix=a.filter(z=>z.date>=b[0].date);
    if(b.length!==suffix.length||!b.every((z,i)=>z.date===suffix[i].date&&close(z.CORE_USD,suffix[i].wealth)&&['SPY_AGG_60_40','BIL_CASH'].every(k=>Number.isFinite(z[k])&&z[k]>0)))throw Error('Daily reference parity');
    const refs=new Map(b.map(z=>[z.date,z]));
    return {dates:a.map(z=>z.date),series:[{label:'ADAA Core · USD',style:'line-unhedged',values:a.map(z=>z.wealth)},{label:'SPY/AGG 60/40',style:'line-6040',values:a.map(z=>refs.get(z.date)?.SPY_AGG_60_40??null)},{label:'BIL cash',style:'line-kr',values:a.map(z=>refs.get(z.date)?.BIL_CASH??null)}]};
  }
  let daily=null;
  if(v3){try{daily=dailyDisplay(S.daily_chart);}catch(e){fail();return;}}
  let benchmarkState='idle', benchmarks=[], performanceKey='summary';
  function chart(){
    const host=$('#performance-chart');
    if(benchmarkState==='idle'){
      benchmarkState='loading';
      Promise.all(['public_core_performance_path.csv','public_core_performance_summary.csv','public_core_calendar_returns.csv'].map(file=>
        fetch('../../../data/systems/pds/'+file,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Reference data unavailable');return r.text();})
      )).then(([raw,summaryRaw,annualRaw])=>{
          const ids=['PDS_ACTIVE_CORE','SPY_AGG_60_40','BIL_CASH'];
          const by=Object.fromEntries(ids.map(k=>[k,new Map()]));
          const lines=raw.trim().split(/\r?\n/);
          if(lines.shift()!=='signal_period,holding_month,series_id,display_name,net_return,cumulative_wealth,drawdown,series_role')throw Error('Reference schema');
          for(const l of lines){
            const [,month,id,,ret,wealth]=l.split(',');
            if(!by[id])continue;
            const v=Number(wealth),r=Number(ret);
            if(by[id].has(month)||!Number.isFinite(v)||v<=0||!Number.isFinite(r)||r<=-1)throw Error('Reference row');
            by[id].set(month,{v,r});
          }
          const months=p.path.map(z=>z.date.slice(0,7)), n=months.length;
          if(n<2||ids.some(id=>by[id].size!==n-1))throw Error('Reference period');
          const close=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
          for(let i=1;i<n;i++){
            if(!ids.every(id=>by[id].has(months[i]))||!close(by.PDS_ACTIVE_CORE.get(months[i]).v,p.path[i].primary))throw Error('Core lineage mismatch');
          }
          if(!close(by.PDS_ACTIVE_CORE.get(months[1]).v/(1+by.PDS_ACTIVE_CORE.get(months[1]).r),p.path[0].primary))throw Error('Core initial mark mismatch');
          const readRows=(raw,header,keyIndex,idIndex)=>{
            const lines=raw.trim().split(/\r?\n/);
            if(lines.shift()!==header)throw Error('Reference schema');
            const maps=Object.fromEntries(ids.map(id=>[id,new Map()]));
            for(const line of lines){
              const fields=line.split(','), id=fields[idIndex];
              if(!maps[id])continue;
              const key=fields[keyIndex];
              if(maps[id].has(key))throw Error('Duplicate reference row');
              maps[id].set(key,fields);
            }
            return maps;
          };
          const summaries=readRows(summaryRaw,'series_id,display_name,months,start_holding_month,end_holding_month,start_date,end_date,days,cagr,ann_vol,sharpe_rf0,max_drawdown,calmar,cumulative_return,terminal_wealth,series_role',0,0);
          const annual=readRows(annualRaw,'year,series_id,display_name,annual_return,months_observed,series_role',0,1);
          const metricKeys=['cagr','annVol','sharpe','mdd','calmar','cumulativeReturn'];
          for(const id of ids){
            const sr=summaries[id].get(id);
            if(!sr||Number(sr[2])!==n-1||sr[3]!==months[1]||sr[4]!==months[n-1]||sr[6]!==p.supportEnd||!sr.slice(8,15).every(v=>v!==''&&Number.isFinite(Number(v))))throw Error('Reference summary support');
            if(annual[id].size!==r.annual.length)throw Error('Annual reference support');
            for(const z of r.annual){
              const ar=annual[id].get(String(z.year));
              if(!ar||Number(ar[4])!==z.months_observed||ar[3]===''||!Number.isFinite(Number(ar[3])))throw Error('Annual reference coverage');
              if(id==='PDS_ACTIVE_CORE'&&!close(Number(ar[3]),z.net_return))throw Error('Annual core mismatch');
            }
            if(id==='PDS_ACTIVE_CORE'&&!metricKeys.every((key,i)=>close(Number(sr[8+i]),m[key])))throw Error('Core summary mismatch');
          }
          if(r.monthly.length!==n-1||!r.monthly.every(z=>by.PDS_ACTIVE_CORE.has(z.month)&&close(by.PDS_ACTIVE_CORE.get(z.month).r,z.net_return)))throw Error('Monthly core mismatch');
          benchmarks=[['SPY_AGG_60_40','SPY/AGG 60/40','line-6040'],['BIL_CASH','BIL cash','line-kr']].map(([id,label,style])=>{
            const m=by[id],first=m.get(months[1]),base=first.v/(1+first.r);
            return {label,style,values:[1,...months.slice(1).map(k=>m.get(k).v/base)],metrics:summaries[id].get(id).slice(8,14).map(Number),monthly:m,annual:annual[id]};
          });
          benchmarkState='ready';
        }).catch(()=>{benchmarkState='unavailable';})
        .finally(()=>{performance(performanceKey);if($('#tab-overview').classList.contains('active'))chart();});
    }
    const initial=p.path[0].primary;
    const series=v3?daily.series:[{label:'ADAA Core · USD',style:'line-unhedged',values:p.path.map(z=>z.primary/initial)},...benchmarks];
    const dates=v3?daily.dates:p.path.map(z=>z.date);
    const values=series.flatMap(s=>s.values).filter(v=>typeof v==='number'&&Number.isFinite(v)), W=Math.max(320,host.clientWidth||800), H=Math.max(220,host.clientHeight-45||300);
    const lo=Math.min(...values),hi=Math.max(...values),rough=Math.max((hi-lo)/5,.000001),mag=10**Math.floor(Math.log10(rough));
    const step=([1,2,5,10].find(n=>n*mag>=rough)??10)*mag,lower=Math.floor(lo/step+1e-10),upper=Math.max(lower+1,Math.ceil(hi/step-1e-10));
    const axisLo=lower*step,axisHi=upper*step,span=axisHi-axisLo,decimals=Math.min(6,Math.max(1,Math.ceil(-Math.log10(step))));
    const times=dates.map(d=>Date.parse(d));
    const x=i=>48+(W-60)*(v3?(times[i]-times[0])/Math.max(1,times.at(-1)-times[0]):i/Math.max(dates.length-1,1)),y=v=>15+(H-45)*(1-(v-axisLo)/span);
    const ticks=Array.from({length:upper-lower+1},(_,i)=>(lower+i)*step).map(v=>'<line class="chart-grid" x1="48" x2="'+(W-12)+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text class="chart-label" x="41" text-anchor="end" y="'+(y(v)+4)+'">'+v.toFixed(decimals)+'x</text>').join('');
    const count=W<520?4:7,indices=[...new Set(Array.from({length:count},(_,i)=>Math.round(i*(dates.length-1)/(count-1))))];
    const labels=indices.map(i=>'<text class="chart-label" x="'+x(i)+'" y="'+(H-5)+'" text-anchor="'+(i===0?'start':i===dates.length-1?'end':'middle')+'">'+esc(dates[i].slice(0,7))+'</text>').join('');
    const legend=series.map(s=>'<span><i class="legend-dot '+s.style+'"></i>'+esc(s.label)+'</span>').join('');
    const paths=!v3?series.map(s=>'<polyline class="chart-line '+s.style+'" points="'+s.values.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/>').join(''):series.map(s=>{let started=false;const d=s.values.flatMap((v,i)=>{if(typeof v!=='number'||!Number.isFinite(v)){started=false;return [];}const cmd=started?'L':'M';started=true;return [cmd+x(i).toFixed(2)+','+y(v).toFixed(2)];}).join(' ');return '<path fill="none" class="chart-line '+s.style+'" d="'+d+'"/>';}).join('');
    const notice=v3?'USD · completed daily NAV · native series basis · current MTD excluded':benchmarkState==='loading'?'Loading aligned market references…':benchmarkState==='unavailable'?'Aligned reference data unavailable; Core shown alone.':'USD comparison · all series rebased to 1.00 at '+p.path[0].date;
    host.innerHTML='<div class="legend">'+legend+'</div><div class="note">'+esc(notice)+'</div><div class="chart-canvas"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="ADAA Core and aligned USD market references">'+ticks+paths+labels+'</svg></div>';
  }
  function performance(key){
    performanceKey=key;
    const labels=benchmarks.map(b=>b.label);
    let rows,cols;
    if(key==='annual'){
      rows=r.annual.slice().reverse().map(z=>({'Year':z.year,'Completed months':z.months_observed,'ADAA Core':pct(z.net_return),...Object.fromEntries(benchmarks.map(b=>[b.label,pct(Number(b.annual.get(String(z.year))[3]))])),'Coverage':z.months_observed===12?'Full year':String(z.year)===p.supportEnd.slice(0,4)?'Completed YTD':'Partial year'}));
      cols=['Year','Completed months','ADAA Core',...labels,'Coverage'];
    }else if(key==='monthly'){
      rows=r.monthly.slice().reverse().map(z=>({'Holding month':z.month,'ADAA Core':pct(z.net_return),...Object.fromEntries(benchmarks.map(b=>[b.label,pct(b.monthly.get(z.month).r)]))}));
      cols=['Holding month','ADAA Core',...labels];
    }else{
      const spec=[['Cumulative Return','cumulativeReturn',5,pct],['CAGR','cagr',0,pct],['Annualized Volatility','annVol',1,pct],['Sharpe (Rf=0)','sharpe',2,num],['Maximum Drawdown','mdd',3,pct],['Calmar','calmar',4,num]];
      rows=spec.map(([label,k,i,fmt])=>({'Metric':label,'ADAA Core':fmt(m[k]),...Object.fromEntries(benchmarks.map(b=>[b.label,fmt(b.metrics[i])]))}));
      cols=['Metric','ADAA Core',...labels];
    }
    const note=benchmarkState==='ready'?(key==='summary'?'USD statistics from the published series. Core includes the initial partial month; market references begin at their own initial market close. '+(v3?'The daily chart retains native series wealth.':'Cumulative chart is rebased to the first common month-end.')+'':'USD returns over the same completed calendar months; current MTD excluded.'):'Aligned market references '+(benchmarkState==='unavailable'?'unavailable; Core shown alone.':'loading…');
    const host=$('#performance-table');
    host.innerHTML='<p class="note">'+esc(note)+'</p>'+table(rows,cols);
    host.querySelectorAll('tbody tr').forEach(tr=>{
      const cells=tr.querySelectorAll('td');
      const primary=cols.indexOf('ADAA Core');
      if(cells[primary])cells[primary].classList.add('highlight');
      if(key!=='summary')for(let i=primary;i<primary+1+labels.length;i++){
        const value=parseFloat(cells[i]?.textContent);
        if(value>0)cells[i].classList.add('positive');
        if(value<0)cells[i].classList.add('negative');
      }
    });
  }
  let page=0;
  function allocation(){
    const order=$('#allocation-date-order').value==='asc'?1:-1, sel=$('#allocation-page-size').value, src=S.portfolio_history_display, future=src.filter(z=>['PREVIEW','TARGET_READY'].includes(z.Status)), hist=src.filter(z=>!future.includes(z)).sort((a,b)=>order*a['Signal Month'].localeCompare(b['Signal Month'])), all=[...future,...hist],size=sel==='all'?all.length:Number(sel),pages=Math.max(1,Math.ceil(all.length/size));page=Math.max(0,Math.min(page,pages-1));
    const rows=all.slice(page*size,(page+1)*size);
    $('#allocation-history').innerHTML=table(rows,['Status','Signal Month','Holding Month',...assets],(v,k)=>assets.includes(k)?pct(v,1):v);
    $('#allocation-history').querySelectorAll('tbody tr').forEach((tr,i)=>{if(['PREVIEW','TARGET_READY'].includes(rows[i].Status))tr.classList.add('adaa-preview-row');});
    $('#allocation-page-label').textContent=sel==='all'?`${all.length} rows`:`Page ${page+1} / ${pages}`;$('#allocation-prev').disabled=page===0;$('#allocation-next').disabled=page===pages-1;
  }
  document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab,.tab-panel').forEach(t=>t.classList.remove('active'));b.classList.add('active');$('#tab-'+b.dataset.tab).classList.add('active');if(b.dataset.tab==='overview')requestAnimationFrame(chart);window.scrollTo({top:0,behavior:'instant'});}));
  document.querySelectorAll('.subtab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.subtab').forEach(t=>t.classList.remove('active'));b.classList.add('active');performance(b.dataset.subtab);}));
  ['allocation-date-order','allocation-page-size'].forEach(id=>$('#'+id).addEventListener('change',()=>{page=0;allocation();}));
  $('#allocation-prev').addEventListener('click',()=>{page--;allocation();});$('#allocation-next').addEventListener('click',()=>{page++;allocation();});
  $('#allocation-download').addEventListener('click',()=>{const a=document.createElement('a');a.href='ADAA_Portfolio_Target_History.xlsx';a.download='ADAA_Portfolio_Target_History_'+c.market_data_through+'.xlsx';document.body.appendChild(a);a.click();a.remove();});
  window.addEventListener('resize',()=>{if($('#tab-overview').classList.contains('active'))chart();});
  performance('summary');allocation();if(v3&&$('#tab-overview').classList.contains('active'))requestAnimationFrame(chart);
})();
