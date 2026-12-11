import type { LiveEvidencePoint } from "@/lib/liveSystemEvidence";

type Props = {
  points: LiveEvidencePoint[];
  frequency?: "daily" | "monthly";
  primaryLabel: string;
  benchmarkLabel?: string;
  title?: string;
  subtitle?: string;
};

function fmtDate(value: string) {
  const [y, m] = value.split("-");
  return y && m ? `${y}-${m}` : value;
}

export function LivePerformanceChart({ points, frequency, primaryLabel, benchmarkLabel, title = "Cumulative Performance", subtitle }: Props) {
  if (points.length < 2) return null;
  const width = 860;
  const height = 330;
  const left = 58;
  const right = 24;
  const top = 26;
  const bottom = 44;
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const all = points.flatMap((p) => [p.primary, ...(typeof p.benchmark === "number" ? [p.benchmark] : [])]);
  const min = Math.min(...all, 1);
  const max = Math.max(...all, 1);
  // Use regular wealth multiples and a calendar-proportional horizontal axis.
  // All published observations and their values are retained.
  const pad = Math.max((max - min) * 0.04, 0.015);
  const lo = Math.max(0, min - pad), hi = max + pad;
  const rough = (hi - lo) / 5, mag = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 2.5, 5, 10].find(n => n * mag >= rough) ?? 10) * mag;
  const lower = Math.max(0, Math.floor(lo / step + 1e-10)), upper = Math.max(lower + 1, Math.ceil(hi / step - 1e-10));
  const yMin = lower * step, yMax = upper * step;
  const digits = Math.min(6, Math.max(0, Math.ceil(-Math.log10(step)) + (Math.abs(step / mag - 2.5) < 1e-9 ? 1 : 0)));
  if(frequency==="daily" && (points.length<2 || points.some((p,i)=>!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||(i>0&&p.date<=points[i-1].date)||!Number.isFinite(p.primary)||p.primary<=0||(p.benchmark!==undefined&&(!Number.isFinite(p.benchmark)||p.benchmark<=0)))))throw new Error("Invalid completed daily chart path");
  const times = points.map(p => Date.parse(p.date));
  const first = times[0], last = times[times.length - 1];
  const calendar = times.every((t, i) => Number.isFinite(t) && (i === 0 || t >= times[i - 1])) && last > first;
  const xDate = (t: number) => left + (t - first) / (last - first) * plotW;
  const x = (i: number) => calendar ? xDate(times[i]) : left + i / (points.length - 1) * plotW;
  const y = (v: number) => top + (1 - (v - yMin) / (yMax - yMin)) * plotH;
  const pathFor = (key: "primary" | "benchmark") => {
    let started = false;
    return points.flatMap((p, i) => {
      const value = p[key];
      if (typeof value !== "number" || !Number.isFinite(value)) { started = false; return []; }
      const command = started ? "L" : "M";
      started = true;
      return [command + x(i).toFixed(2) + "," + y(value).toFixed(2)];
    }).join(" ");
  };
  const ticks = Array.from({ length: upper - lower + 1 }, (_, i) => (lower + i) * step);
  const dateTicks: { x: number; label: string; anchor: "start" | "middle" | "end" }[] = [
    { x: left, label: fmtDate(points[0].date), anchor: "start" },
  ];
  if (calendar) {
    const a = new Date(first), b = new Date(last);
    const years = b.getUTCFullYear() - a.getUTCFullYear();
    const candidates: { t: number; label: string }[] = [];
    if (years >= 2) {
      const stride = Math.max(1, Math.ceil((years + 1) / 6));
      for (let yr = Math.ceil(a.getUTCFullYear() / stride) * stride; yr <= b.getUTCFullYear(); yr += stride) {
        candidates.push({ t: Date.UTC(yr, 0, 1), label: String(yr) });
      }
    } else {
      const months = years * 12 + b.getUTCMonth() - a.getUTCMonth();
      const stride = Math.max(1, Math.ceil((months + 1) / 5));
      for (let m = 0; m <= months; m += stride) {
        const t = Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + m, 1);
        candidates.push({ t, label: new Date(t).toISOString().slice(0, 7) });
      }
    }
    for (const c of candidates) {
      const xx = xDate(c.t);
      if (xx >= dateTicks[dateTicks.length - 1].x + 92 && xx <= width - right - 92) dateTicks.push({ x: xx, label: c.label, anchor: "middle" });
    }
  } else {
    const middle = Math.floor((points.length - 1) / 2);
    if (middle > 0) dateTicks.push({ x: x(middle), label: fmtDate(points[middle].date), anchor: "middle" });
  }
  dateTicks.push({ x: width - right, label: fmtDate(points[points.length - 1].date), anchor: "end" });

  return (
    <figure className="live-performance-figure">
      <figcaption className="live-performance-head">
        <div>
          <h3>{title}</h3>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        <div className="live-performance-legend" aria-label="Chart legend">
          <span><i className="live-series-swatch primary" />{primaryLabel}</span>
          {benchmarkLabel && points.some((p) => typeof p.benchmark === "number") ? <span><i className="live-series-swatch benchmark" />{benchmarkLabel}</span> : null}
        </div>
      </figcaption>
      <div className="live-performance-scroll" role="region" aria-label={`${title} chart`} tabIndex={0}>
        <svg className="live-performance-svg" viewBox={`0 0 ${width} ${height}`} data-sq-frequency={frequency} data-observations={points.length} data-first-date={points[0].date} data-last-date={points.at(-1)!.date} data-y-min={yMin} data-y-max={yMax} role="img" aria-label={`${primaryLabel} ${frequency ? frequency+" " : ""}cumulative wealth chart`}>
          {ticks.map((tick) => (
            <g key={tick}>
              <line className="live-chart-grid" x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} />
              <text className="live-chart-axis" x={left - 8} y={y(tick) + 4} textAnchor="end">{tick.toFixed(digits)}×</text>
            </g>
          ))}
          <path className="live-chart-line primary" d={pathFor("primary")} />
          {points.some((p) => typeof p.benchmark === "number") ? <path className="live-chart-line benchmark" d={pathFor("benchmark")} /> : null}
          {dateTicks.map((tick) => <text key={tick.x} className="live-chart-date" x={tick.x} y={height - 15} textAnchor={tick.anchor}>{tick.label}</text>)}
        </svg>
      </div>
    </figure>
  );
}
