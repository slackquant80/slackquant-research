import type { Metadata } from "next";
import { DashboardPublicationFrame } from "@/components/DashboardPublicationFrame";
import { getAfiEvidence } from "@/lib/afiEvidence";
const dashboardTheme = ".sq-publication-frame:has(iframe[title=\"AFI Public Dashboard\"]) .sq-publication-head>p{color:#b8cad9!important}";
export const metadata: Metadata={title:"AFI Public Dashboard — SlackQuant",alternates:{canonical:"/systems/afi/dashboard/"}};
export default function AfiDashboardPage(){
 const e=getAfiEvidence();
 return <><style>{dashboardTheme}</style><DashboardPublicationFrame title="AFI" href="/systems/afi/" status="Public live · Model portfolio" clocks={[{label:"Effective signal",value:e.signal},{label:"Effective execution",value:e.execution},{label:"Market data through",value:e.through},{label:"Completed calendar performance",value:e.completedThrough}]} performanceNote="Tactical core, rule-based MVC satellite and machine learning satellite (rate-conditioned ridge regression). Completed daily performance excludes the unfinished month; current MTD and YTD are shown separately."><iframe src="/assets/systems/afi/index.html" title="AFI Public Dashboard" loading="eager" referrerPolicy="no-referrer"/></DashboardPublicationFrame></>;
}
