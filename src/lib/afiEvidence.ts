import fs from "node:fs";
import path from "node:path";
type Chart = {dates:string[];nav:number[][];drawdown:number[][]};
function need(x:unknown,m:string):asserts x {if(!x)throw new Error("AFI evidence: "+m);}
export function getAfiEvidence(){
  const raw=fs.readFileSync(path.join(process.cwd(),"public/assets/systems/afi/index.html"),"utf8");
  const match=raw.match(/<script type="application\/json" id="afi-chart-data">([\s\S]*?)<\/script>/);
  need(match,"chart payload");
  const p=JSON.parse(match[1]) as {version:string;preview:boolean;completed:Chart;forward:unknown};
  need(p.version==="AFI_DASHBOARD_V2"&&!p.preview&&p.forward===null,"completed authority");
  const {dates,nav,drawdown}=p.completed;
  need(dates.length>252&&dates.every((d,i)=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&(!i||d>dates[i-1]))&&nav.length===4&&drawdown.length===4,"support");
  const clocks=raw.match(/<div class="clocks"><div><small>Completed performance<\/small><b>(\d{4}-\d{2}-\d{2})<\/b><\/div><div><small>Market data through<\/small><b>(\d{4}-\d{2}-\d{2})<\/b><\/div><div><small>Model signal<\/small><b>(\d{4}-\d{2}-\d{2})<\/b><\/div><div><small>Model execution<\/small><b>(\d{4}-\d{2}-\d{2})<\/b>/) ?? raw.match(/<div class="clocks"><div><small>Completed through<\/small><b>(\d{4}-\d{2}-\d{2})<\/b><\/div><div><small>Market data through<\/small><b>(\d{4}-\d{2}-\d{2})<\/b><\/div><div><small>Effective signal<\/small><b>(\d{4}-\d{2}-\d{2})<\/b><\/div><div><small>Effective execution<\/small><b>(\d{4}-\d{2}-\d{2})<\/b>/);
  need(clocks,"clocks");
  const [,completedThrough,through,signal,execution]=clocks;
  need(completedThrough===dates.at(-1)&&completedThrough<=through&&signal<execution&&execution<=through,"clock parity");
  const avg=(x:number[])=>x.reduce((a,b)=>a+b,0)/x.length;
  const sd=(x:number[])=>{const m=avg(x);return Math.sqrt(x.reduce((a,b)=>a+(b-m)**2,0)/(x.length-1));};
  const years=(Date.parse(completedThrough)-Date.parse(dates[0]))/86400000/365.2425;
  const ret=nav.map((a,k)=>{
    need(a.length===dates.length&&drawdown[k].length===a.length&&Math.abs(a[0]-100)<1e-8,"path shape");
    let peak=0;
    a.forEach((v,i)=>{peak=Math.max(peak,v);need(Number.isFinite(v)&&v>0&&Math.abs(drawdown[k][i]-(v/peak-1))<1e-10,"drawdown");});
    return a.slice(1).map((v,i)=>v/a[i]-1);
  });
  const rows=["AFI","AGG","BIL","Short EW"].map((label,k)=>{
    const ex=ret[k].map((v,i)=>v-ret[2][i]),v=sd(ex);
    return {label,cagr:(nav[k].at(-1)!/nav[k][0])**(1/years)-1,vol:sd(ret[k])*Math.sqrt(252),mdd:Math.min(...drawdown[k]),sharpe:v>1e-12?avg(ex)/v*Math.sqrt(252):null};
  });
  const monthly=new Map<string,{month:string;primary:number;benchmark:number}>();
  dates.slice(1).forEach((d,i)=>{const m=d.slice(0,7),x=monthly.get(m)??{month:m,primary:1,benchmark:1};x.primary*=1+ret[0][i];x.benchmark*=1+ret[1][i];monthly.set(m,x);});
  return {completedThrough,through,signal,execution,rows,start:dates[0],observations:dates.length,points:dates.map((date,i)=>({date,primary:nav[0][i]/100,benchmark:nav[1][i]/100})),recentMonthly:[...monthly.values()].slice(-12).map(x=>({...x,primary:x.primary-1,benchmark:x.benchmark-1}))};
}
