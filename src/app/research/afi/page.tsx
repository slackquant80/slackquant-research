import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getResearch } from "@/data/research";
import { ResearchPaperHero } from "@/components/ResearchPaperHero";
import { MethodsUsed } from "@/components/MethodsUsed";
import { CitationBox } from "@/components/CitationBox";
export const metadata: Metadata={title:"Adaptive Fixed Income (AFI)",description:"Tactical allocation, rule-based bond ETF selection and supervised machine learning.",alternates:{canonical:"/research/afi/"}};
export default function AfiResearchPage(){
  const item=getResearch("afi"); if(!item)notFound();
  return <main><ResearchPaperHero item={item}/><div className="shell detail-layout">
    <aside className="toc"><strong>On this page</strong><a href="#overview">Overview</a><a href="#question">Research Question</a><a href="#design">Research Design</a><a href="#evidence">Selected Evidence</a><a href="#findings">Key Findings</a><a href="#limits">Limitations</a><a href="#methods">Quantitative Methods</a><a href="#citation">Citation</a></aside>
    <article>
      <section id="overview" className="prose-section"><h2>Overview</h2><p className="lede">{item.shortSummary}</p><p className="body-copy">The working paper was submitted to SSRN in December 2026 (SSRN 7827381).</p></section>
      <section id="question" className="prose-section"><h2>Research Question</h2><div className="question">{item.researchQuestion}</div></section>
      <section id="design" className="prose-section"><h2>Research Design</h2><div className="f2r-process-grid">{[["20%","Tactical Core","Relative trend adjusts aggregate-bond and Treasury-bill exposure."],["40%","Rule-Based Satellite","A fixed momentum, volatility and correlation (MVC) ranking selects bond ETFs."],["40%","Machine Learning Satellite","Pooled ridge regression forecasts relative ETF returns using ETF characteristics and Treasury yield interactions."]].map(([v,h,p])=><div className="system-role-card" key={h}><div className="kicker">{v}</div><h3>{h}</h3><p>{p}</p></div>)}</div><p className="body-copy">The pooled regression uses seven price ranks and 77 interactions with eleven Treasury yield variables, covering yield levels, curve shape and recent yield changes. It predicts subsequent relative ETF returns, not future interest rates. Once the forecasting model is active, each satellite retains eligible existing top-five holdings and fills vacancies to reach three equally weighted ETFs. Signals are monthly, with execution at the next trading-day close. Research costs are 10 bp per side, with 25 and 50 bp sensitivity tests.</p></section>
      <section id="evidence" className="prose-section"><h2>Selected Evidence</h2><p className="body-copy">Historical paper simulation: July 1, 2014–December 11, 2026. This is distinct from the dashboard's completed-calendar history.</p><div className="metrics">{[["3.14%","Net CAGR"],["3.79%","Annualized volatility"],["−6.67%","Daily maximum drawdown"]].map(([v,l])=><div className="metric" key={l}><div className="value">{v}</div><div className="label">{l}</div></div>)}</div></section><section id="findings" className="prose-section"><h2>Key Findings</h2><div className="finding-list">{item.findings.map(f=><div className="finding" key={f}><div>{f}</div></div>)}</div></section>
      <section id="limits" className="prose-section"><h2>Robustness and limitations</h2><p className="body-copy">The historical sample informed model selection. The bootstrap interval for incremental return includes zero. The simulation does not establish an independent out-of-sample advantage. The strategy is not a cash substitute. It is evaluated independently of ADAA and PDS.</p><Link href="/systems/afi/" className="section-link">View System →</Link></section>
      <MethodsUsed researchSlug="afi"/><section id="citation" className="prose-section"><h2>Citation</h2><CitationBox item={item}/></section>
    </article></div></main>;
}
