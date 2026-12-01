import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "TFAA Public Dashboard — SlackQuant",
  alternates: { canonical: "/systems/tfaa/dashboard/" }
};
export default function RamaDashboardPage() {
  return <iframe src="/assets/systems/rama/index.html" title="TFAA Public Dashboard" loading="eager" referrerPolicy="no-referrer" style={{position:"fixed",inset:0,width:"100vw",height:"100dvh",border:0,zIndex:2147483000,background:"#0b131d"}} />;
}
