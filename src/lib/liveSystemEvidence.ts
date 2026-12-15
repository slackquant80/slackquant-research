import fs from "node:fs";
import path from "node:path";

export type LiveEvidencePoint = {
  date: string;
  primary: number;
  benchmark?: number;
};

export type LiveEvidenceMonthlyRow = {
  month: string;
  primary: number;
  benchmark?: number;
};

export type LiveEvidenceMetrics = {
  cumulativeReturn: number;
  cagr: number;
  annVol: number;
  sharpe: number;
  mdd: number;
  calmar: number;
};

export type LiveSystemEvidence = {
  schema: "SLACKQUANT_LIVE_EVIDENCE_V1";
  system: string;
  sourceAuthority: string;
  completedThrough: string;
  supportStart: string;
  supportEnd: string;
  primaryLabel: string;
  benchmarkLabel?: string;
  referenceLabel?: string;
  path: LiveEvidencePoint[];
  recentMonthly: LiveEvidenceMonthlyRow[];
  metrics: {
    primary: LiveEvidenceMetrics;
    benchmark?: LiveEvidenceMetrics;
    reference?: LiveEvidenceMetrics;
  };
  boundary: string;
};

export function getLiveSystemEvidence(system: "adaa" | "f2r"): LiveSystemEvidence {
  const sourcePath = path.join(process.cwd(), "public", "data", "systems", system, "live_evidence.json");
  const payload = JSON.parse(fs.readFileSync(sourcePath, "utf8")) as LiveSystemEvidence;
  if (payload.schema !== "SLACKQUANT_LIVE_EVIDENCE_V1") {
    throw new Error(`${system.toUpperCase()} live evidence schema mismatch`);
  }
  if (!Array.isArray(payload.path) || payload.path.length < 2) {
    throw new Error(`${system.toUpperCase()} live evidence path is unavailable`);
  }
  return payload;
}


type CoreLineage = {
  contract: string; architecture: string; version_id: string;
  market_through: string; signal_period: string; completed_holding_month_cutoff: string;
  shared_view_sha256: string; separate_f2r_capital: number; adaa_fx_applied: boolean;
  decision_state: string; effective_execution_close: string;
};

export type CoreComponent = { id: string; name: string; origin: string; role: string; system_url: string | null };
type CoreComponentRoster = { version_id: string; shared_view_sha256: string; entries: CoreComponent[] };

type CoreReceipt = {
  status?: string; active_core_public_identity?: string; artifact?: string;
  validation_status?: string; contract_id?: string; official_mark_through?: string;
  market_data_through?: string; official_signal_period?: string; official_signal_month?: string;
  completed_holding_month_cutoff?: string; portfolio_version_lineage?: CoreLineage;
  component_roster?: CoreComponentRoster;
};

export type PublishedCoreVersion = { integrated: false } | { integrated: true; lineage: CoreLineage; components: CoreComponent[] };

function requireCore(ok: unknown, reason: string): asserts ok {
  if (!ok) throw new Error(reason);
}

function stable(value: unknown): string {
  if (Array.isArray(value)) return "[" + value.map(stable).join(",") + "]";
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return "{" + Object.keys(obj).sort().map(k => JSON.stringify(k) + ":" + stable(obj[k])).join(",") + "}";
  }
  return JSON.stringify(value) ?? "undefined";
}

export function resolvePublishedCoreVersion(binding: CoreReceipt, mark: CoreReceipt, meta: CoreReceipt): PublishedCoreVersion {
  requireCore(binding.status === "PDS_SLACKQUANT_PUBLIC_BINDING_PASS" && mark.status === "PASS" && meta.validation_status === "PASS_RAW_PARITY", "CORE_PUBLIC_RECEIPT_STATUS");
  const lines = [binding, mark, meta].map(x => x.portfolio_version_lineage);
  if ([binding, mark, meta].every(x => !Object.prototype.hasOwnProperty.call(x, "portfolio_version_lineage"))) {
    requireCore(binding.active_core_public_identity === "ADAA + F2R" && mark.artifact === "PDS_PUBLIC_CANONICAL_MIRROR_V1" && meta.contract_id === "ADAA_VIEW_SNAPSHOT_V1_0", "CORE_LEGACY_IDENTITY");
    requireCore(meta.component_roster === undefined, "CORE_LEGACY_COMPONENT_ROSTER");
    return { integrated: false };
  }
  const line = lines[0];
  requireCore(line && lines.every(x => x && stable(x) === stable(line)), "CORE_PUBLIC_LINEAGE_MISMATCH");
  const v3 = line.contract === "SLACKQUANT_SHARED_CORE_LINEAGE_V3" && line.architecture === "ADAA_INTEGRATED_USD_V3" && line.version_id === "ADAA_INTEGRATED_USD_V3_0";
  const v2 = line.contract === "SLACKQUANT_SHARED_CORE_LINEAGE_V2" && line.architecture === "ADAA_INTEGRATED_USD_V2" && /^[a-zA-Z0-9_.-]{1,80}$/.test(line.version_id);
  requireCore((v2 || v3) && /^[a-f0-9]{64}$/.test(line.shared_view_sha256), "CORE_PUBLIC_VERSION");
  requireCore(binding.active_core_public_identity === "ADAA" && meta.contract_id === (v3 ? "ADAA_VIEW_SNAPSHOT_V3_0" : "ADAA_VIEW_SNAPSHOT_V2_0") && line.separate_f2r_capital === 0 && line.adaa_fx_applied === false, "CORE_PUBLIC_ARCHITECTURE");
  requireCore(mark.official_mark_through === line.market_through && meta.market_data_through === line.market_through && mark.official_signal_period === line.signal_period && meta.official_signal_month === line.signal_period && binding.completed_holding_month_cutoff === line.completed_holding_month_cutoff, "CORE_PUBLIC_CLOCK");
  requireCore(line.decision_state === "OFFICIAL" || line.decision_state === "TARGET_READY", "CORE_PUBLIC_DECISION");
  const roster = meta.component_roster;
  requireCore(roster && roster.version_id === line.version_id && roster.shared_view_sha256 === line.shared_view_sha256 && Array.isArray(roster.entries), "CORE_COMPONENT_BINDING");
  const ids = ["HAA","BAA","ADM","FAA","LAA","RAMA","F2R", ...(v3 ? ["DF_USDU"] : [])];
  requireCore(stable(roster.entries.map(x => x.id)) === stable(ids), "CORE_COMPONENT_SET");
  requireCore(roster.entries.every(x => stable(Object.keys(x).sort()) === stable(["id","name","origin","role","system_url"]) && typeof x.name === "string" && x.name.length > 0 && typeof x.role === "string" && x.role.length > 0 && x.origin === (x.id === "RAMA" || x.id === "F2R" ? "Independent SlackQuant research" : "Published-rule adaptation") && x.system_url === (x.id === "RAMA" ? "/systems/rama/" : x.id === "F2R" ? "/systems/f2r/" : null)), "CORE_COMPONENT_DISCLOSURE");
  return { integrated: true, lineage: line, components: roster.entries };
}

export function getAdaaPublishedDates() {
  const raw = fs.readFileSync(path.join(process.cwd(),"public/assets/systems/adaa/snapshot.js"),"utf8");
  const parsed=raw.match(/^\s*window\.ADAA_SNAPSHOT\s*=\s*(\{[\s\S]*\})\s*;\s*$/);
  requireCore(parsed,"ADAA_PUBLIC_DATE_PARSE");
  const s=JSON.parse(parsed[1]), c=s.decision_clock;
  const market=c.market_data_through || s.decision_monitor.market_data_through;
  requireCore(typeof market==="string" && /^\d{4}-\d{2}-\d{2}$/.test(market) && typeof c.official_signal_month==="string","ADAA_PUBLIC_DATE_CONTRACT");
  return {market,signal:String(c.official_signal_month),execution:String(c.executable_common_close ?? "—")};
}

export function getPublishedCoreVersion(): PublishedCoreVersion {
  const root = path.join(process.cwd(), "public");
  const binding = JSON.parse(fs.readFileSync(path.join(root, "data/systems/pds/PDS_PUBLIC_BINDING_RECEIPT.json"), "utf8"));
  const mark = JSON.parse(fs.readFileSync(path.join(root, "assets/systems/pds/PDS_PUBLIC_DASHBOARD_RECEIPT.json"), "utf8"));
  const raw = fs.readFileSync(path.join(root, "assets/systems/adaa/snapshot.js"), "utf8");
  const parsed = raw.match(/^\s*window\.ADAA_SNAPSHOT\s*=\s*(\{[\s\S]*\})\s*;\s*$/);
  requireCore(parsed, "CORE_PUBLIC_SNAPSHOT_PARSE");
  return resolvePublishedCoreVersion(binding, mark, JSON.parse(parsed[1]).snapshot_meta);
}

export function assertAdaaCoreEvidence(version: PublishedCoreVersion, evidence: LiveSystemEvidence): void {
  requireCore(evidence.system === "ADAA", "ADAA_EVIDENCE_SYSTEM");
  if (!version.integrated) {
    requireCore(evidence.sourceAuthority === "ADAA PUBLIC_VIEW_SNAPSHOT", "ADAA_LEGACY_EVIDENCE");
    return;
  }
  requireCore(evidence.sourceAuthority === "ADAA source-owned integrated USD Core · completed history only" && evidence.primaryLabel === "ADAA Core · USD", "ADAA_V2_EVIDENCE_IDENTITY");
  requireCore(evidence.completedThrough === evidence.supportEnd && evidence.completedThrough.slice(0, 7) === version.lineage.completed_holding_month_cutoff && evidence.completedThrough <= version.lineage.market_through, "ADAA_V2_EVIDENCE_CLOCK");
  requireCore(!evidence.benchmarkLabel && !evidence.referenceLabel && !evidence.metrics.benchmark && !evidence.metrics.reference && evidence.path.every(x => x.benchmark === undefined) && evidence.recentMonthly.every(x => x.benchmark === undefined), "ADAA_V2_EVIDENCE_SCOPE");
}

export function assertPdsCoreSummary(version: PublishedCoreVersion, state: {
  coreProviders: string[]; coreVersionId?: string; coreSharedViewSha256?: string;
  officialSignal: string; markThrough: string; completedThrough: string; executionClose: string;
}): void {
  if (!version.integrated) {
    requireCore(stable(state.coreProviders) === stable(["ADAA", "F2R"]) && state.coreVersionId === undefined && state.coreSharedViewSha256 === undefined, "PDS_LEGACY_SUMMARY");
    return;
  }
  const l = version.lineage;
  requireCore(stable(state.coreProviders) === stable(["ADAA"]) && state.coreVersionId === l.version_id && state.coreSharedViewSha256 === l.shared_view_sha256, "PDS_V2_SUMMARY_IDENTITY");
  requireCore(state.officialSignal === l.signal_period && state.markThrough === l.market_through && state.completedThrough.slice(0, 7) === l.completed_holding_month_cutoff && state.executionClose === l.effective_execution_close, "PDS_V2_SUMMARY_CLOCK");
}


// Display-only comparison with the existing, source-owned USD reference.
// Do not modify the ADAA evidence, admission receipt or underlying model paths.
// Missing or unaligned references suppress only the optional comparison.
// Display only: the integrated ADAA and PDS publish the same USD Core ledger.
export function getAdaaReferenceMetrics(evidence: LiveSystemEvidence): {label:string; metrics:LiveEvidenceMetrics}[] {
  if (!getAdaaDisplayComparison(evidence)) return [];
  try {
    const raw=fs.readFileSync(path.join(process.cwd(),"public/data/systems/pds/public_core_performance_summary.csv"),"utf8");
    const lines=raw.trim().split(/\r?\n/);
    if(lines.shift()!=="series_id,display_name,months,start_holding_month,end_holding_month,start_date,end_date,days,cagr,ann_vol,sharpe_rf0,max_drawdown,calmar,cumulative_return,terminal_wealth,series_role")return [];
    const ids=["PDS_ACTIVE_CORE","SPY_AGG_60_40","BIL_CASH"];
    const rows=new Map<string,LiveEvidenceMetrics>();
    for(const line of lines){
      const f=line.split(","),id=f[0];
      if(!ids.includes(id))continue;
      if(rows.has(id)||Number(f[2])!==evidence.path.length-1||f[3]!==evidence.path[1].date.slice(0,7)||f[4]!==evidence.supportEnd.slice(0,7)||f[6]!==evidence.supportEnd||!f.slice(8,15).every(v=>v!==""&&Number.isFinite(Number(v))))return [];
      const [cagr,annVol,sharpe,mdd,calmar,cumulativeReturn]=f.slice(8,14).map(Number);
      rows.set(id,{cagr,annVol,sharpe,mdd,calmar,cumulativeReturn});
    }
    const core=rows.get(ids[0]);
    if(!core||ids.some(id=>!rows.has(id)))return [];
    if(!(Object.keys(core) as (keyof LiveEvidenceMetrics)[]).every(k=>Math.abs(core[k]-evidence.metrics.primary[k])<=1e-9*Math.max(1,Math.abs(core[k]))))return [];
    return [{label:"SPY / AGG 60 / 40 · USD",metrics:rows.get(ids[1])!},{label:"BIL cash · USD",metrics:rows.get(ids[2])!}];
  }catch{return [];}
}

export function getAdaaDisplayComparison(evidence: LiveSystemEvidence): {
  path: LiveEvidencePoint[]; recentMonthly: LiveEvidenceMonthlyRow[]; label: string;
} | null {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "public/data/systems/pds/public_core_performance_path.csv"), "utf8");
    const lines = raw.trim().split(/\r?\n/);
    if (lines.shift() !== "signal_period,holding_month,series_id,display_name,net_return,cumulative_wealth,drawdown,series_role") return null;
    const core = new Map<string, {wealth:number; ret:number}>();
    const reference = new Map<string, {wealth:number; ret:number}>();
    for (const line of lines) {
      const [,month,id,,ret,wealth] = line.split(",");
      const target = id === "PDS_ACTIVE_CORE" ? core : id === "SPY_AGG_60_40" ? reference : null;
      if (!target) continue;
      const v=Number(wealth), r=Number(ret);
      if (target.has(month) || !Number.isFinite(v) || v<=0 || !Number.isFinite(r) || r<=-1) return null;
      target.set(month,{wealth:v,ret:r});
    }
    const months = evidence.path.map(row=>row.date.slice(0,7));
    if (months.length<2 || core.size!==months.length-1 || reference.size!==months.length-1) return null;
    const close = (a:number,b:number) => Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
    for (let i=1;i<months.length;i++) {
      const c=core.get(months[i]), r=reference.get(months[i]);
      if (!c || !r || !close(c.wealth,evidence.path[i].primary)) return null;
    }
    const first=core.get(months[1])!, refFirst=reference.get(months[1])!, base=evidence.path[0].primary;
    if (!(base>0) || !close(first.wealth/(1+first.ret),base)) return null;
    const refBase=refFirst.wealth/(1+refFirst.ret);
    if (!(refBase>0) || !evidence.recentMonthly.every(row=>reference.has(row.month)&&core.has(row.month)&&close(core.get(row.month)!.ret,row.primary))) return null;
    return {
      path:evidence.path.map((row,i)=>({...row,primary:row.primary/base,benchmark:i===0?1:reference.get(months[i])!.wealth/refBase})),
      recentMonthly:evidence.recentMonthly.map(row=>({...row,benchmark:reference.get(row.month)!.ret})),
      label:"SPY / AGG 60 / 40 · USD",
    };
  } catch { return null; }
}
