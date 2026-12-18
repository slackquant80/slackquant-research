import type { ResearchItem } from "@/data/types";
// Preserve month-only precision. Month-only records sort after day-dated records in
// the same month; equal-date entries use title and slug for deterministic order.
const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
export function researchDateKey(label:string):string {
 const m=label.match(/^(?:Revised )?(?:(\d{1,2}) )?([A-Za-z]+) (\d{4})$/);
 if(!m || !months.includes(m[2]))throw new Error("Unknown research date label: "+label);
 const month=String(months.indexOf(m[2])+1).padStart(2,"0");
 const day=m[1]?String(Number(m[1])).padStart(2,"0"):"00";
 if(m[1]){const date=m[3]+"-"+month+"-"+day;if(!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw new Error("Invalid research date: "+label);}
 return m[3]+"-"+month+"-"+day;
}
export function sortResearch(items:readonly ResearchItem[]):ResearchItem[]{
 return [...items].sort((a,b)=>researchDateKey(b.dateLabel).localeCompare(researchDateKey(a.dateLabel))||a.title.localeCompare(b.title)||a.slug.localeCompare(b.slug));
}
export function canonicalRepository(href:string|undefined):string|null {
 if(!href)return null;
 const u=new URL(href);if(u.hostname!=="github.com"||u.protocol!=="https:")return null;
 const parts=u.pathname.split("/").filter(Boolean);if(parts.length<2)return null;
 return "https://github.com/"+parts[0].toLowerCase()+"/"+parts[1].replace(/\.git$/i,"").toLowerCase();
}
