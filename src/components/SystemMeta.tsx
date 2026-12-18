import type { ReactNode } from "react";
import { getSystemPresentation } from "@/lib/systemPresentation";
export function SystemMeta({slug,children,variant="detail"}:{slug:string;children?:ReactNode;variant?:"detail"|"card"}) {
  const p=getSystemPresentation(slug);
  return <div className={variant==="card"?"card-meta":"paper-meta"} data-system-meta={p.slug}>
    <span data-system-status="true">{p.status}</span>
    {p.clocks.map(c=><span key={c.role} data-clock-role={c.role}>{c.label} {c.value}</span>)}
    {children}
  </div>;
}
