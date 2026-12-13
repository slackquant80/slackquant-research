import type { Metadata } from "next";
import { DashboardPublicationFrame } from "@/components/DashboardPublicationFrame";
import { getAfiEvidence } from "@/lib/afiEvidence";
export const metadata:Metadata={title:"AFI Public Dashboard",alternates:{canonical:"/systems/afi/dashboard/"}};
export default function AfiDashboardPage(){
 const e=getAfiEvidence();
 return <DashboardPublicationFrame title="AFI" href="/systems/afi/" status="Historical model portfolio" clocks={[{label:"Effective signal",value:e.signal},{label:"Effective execution",value:e.execution},{label:"Market data through",value:e.through},{label:"Completed performance",value:e.completedThrough}]} performanceNote="USD model returns. Completed performance excludes the unfinished calendar month.">
 <iframe src="/assets/systems/afi/index.html" title="Adaptive Fixed Income Dashboard" style={{display:"block",width:"100%",height:"calc(100vh - 180px)",minHeight:520,border:0}} />
 </DashboardPublicationFrame>;
}
