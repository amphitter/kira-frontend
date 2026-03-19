"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine, Legend, PieChart, Pie, Cell,
} from "recharts";
import { useTheme } from "@/context/ThemeContext";

/* ════════════════════════════════════════════════════════════
   ENV
════════════════════════════════════════════════════════════ */
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

/* ════════════════════════════════════════════════════════════
   DESIGN TOKENS — identical across all pages
════════════════════════════════════════════════════════════ */
const DARK = {
  bg: "#070B10", surface: "#0C1018", card: "#0F1520", cardAlt: "#111927",
  border: "#1A2535", borderLight: "#1F2D40",
  brand: "#FF7A00", accent: "#F59E0B", violet: "#8b5cf6", rose: "#f43f5e",
  green: "#10b981", blue: "#3b82f6", cyan: "#06b6d4",
  text: "#E8EDF5", text2: "#8896A8", text3: "#3D4F63",
  overlay: "#141E2D", brandDim: "#FF7A0018", glassBg: "rgba(15,21,32,0.85)",
};
const LIGHT = {
  bg: "#EEF2F8", surface: "#E4EAF3", card: "#FFFFFF", cardAlt: "#F7F9FC",
  border: "#D0DAE8", borderLight: "#C2CEDC",
  brand: "#FF7A00", accent: "#d97706", violet: "#7c3aed", rose: "#e11d48",
  green: "#059669", blue: "#2563eb", cyan: "#0891b2",
  text: "#0D1520", text2: "#4B617A", text3: "#9AACC0",
  overlay: "#EFF3F9", brandDim: "#FF7A0012", glassBg: "rgba(255,255,255,0.88)",
};

/* ════════════════════════════════════════════════════════════
   STATE ELECTRICITY SLABS (same as dashboard)
════════════════════════════════════════════════════════════ */
interface StateSlab {
  name: string; code: string; subsidyUnits: number; subsidyNote: string;
  slabs: { upto: number; rate: number }[]; fixedCharges: number;
}

const STATE_SLABS: StateSlab[] = [
  { name:"Delhi",code:"DL",subsidyUnits:200,subsidyNote:"First 200 units free",slabs:[{upto:200,rate:0},{upto:400,rate:3.00},{upto:800,rate:4.50},{upto:Infinity,rate:6.50}],fixedCharges:125 },
  { name:"Maharashtra",code:"MH",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:100,rate:3.46},{upto:300,rate:6.87},{upto:500,rate:9.03},{upto:Infinity,rate:10.54}],fixedCharges:130 },
  { name:"Uttar Pradesh",code:"UP",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:100,rate:3.35},{upto:150,rate:4.00},{upto:300,rate:5.00},{upto:Infinity,rate:6.00}],fixedCharges:110 },
  { name:"Karnataka",code:"KA",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:30,rate:3.15},{upto:100,rate:5.50},{upto:200,rate:6.60},{upto:500,rate:7.40},{upto:Infinity,rate:8.30}],fixedCharges:120 },
  { name:"Tamil Nadu",code:"TN",subsidyUnits:100,subsidyNote:"First 100 units free",slabs:[{upto:100,rate:0},{upto:200,rate:1.50},{upto:500,rate:3.00},{upto:Infinity,rate:5.00}],fixedCharges:100 },
  { name:"Gujarat",code:"GJ",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:50,rate:1.90},{upto:250,rate:3.40},{upto:500,rate:4.90},{upto:Infinity,rate:6.00}],fixedCharges:115 },
  { name:"Rajasthan",code:"RJ",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:50,rate:3.00},{upto:150,rate:4.75},{upto:300,rate:6.00},{upto:Infinity,rate:7.00}],fixedCharges:120 },
  { name:"West Bengal",code:"WB",subsidyUnits:75,subsidyNote:"First 75 units subsidised",slabs:[{upto:75,rate:0.50},{upto:175,rate:6.57},{upto:250,rate:7.36},{upto:Infinity,rate:8.50}],fixedCharges:105 },
  { name:"Telangana",code:"TS",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:50,rate:1.45},{upto:100,rate:2.60},{upto:200,rate:3.50},{upto:300,rate:5.00},{upto:Infinity,rate:7.00}],fixedCharges:100 },
  { name:"Andhra Pradesh",code:"AP",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:30,rate:1.45},{upto:75,rate:3.00},{upto:125,rate:4.50},{upto:225,rate:6.00},{upto:Infinity,rate:8.50}],fixedCharges:100 },
  { name:"Kerala",code:"KL",subsidyUnits:40,subsidyNote:"First 40 units at reduced rate",slabs:[{upto:40,rate:1.50},{upto:80,rate:3.25},{upto:140,rate:4.50},{upto:180,rate:5.80},{upto:Infinity,rate:6.90}],fixedCharges:95 },
  { name:"Madhya Pradesh",code:"MP",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:30,rate:4.19},{upto:60,rate:5.31},{upto:150,rate:6.07},{upto:Infinity,rate:6.92}],fixedCharges:130 },
  { name:"Haryana",code:"HR",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:50,rate:2.00},{upto:150,rate:4.75},{upto:250,rate:6.25},{upto:500,rate:6.75},{upto:Infinity,rate:7.10}],fixedCharges:115 },
  { name:"Punjab",code:"PB",subsidyUnits:300,subsidyNote:"First 300 units free",slabs:[{upto:100,rate:4.19},{upto:300,rate:5.80},{upto:500,rate:7.12},{upto:Infinity,rate:8.00}],fixedCharges:110 },
  { name:"Bihar",code:"BR",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:100,rate:4.82},{upto:200,rate:5.57},{upto:300,rate:6.07},{upto:Infinity,rate:7.57}],fixedCharges:125 },
  { name:"Haryana",code:"HR2",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:50,rate:2.00},{upto:250,rate:6.25},{upto:Infinity,rate:7.10}],fixedCharges:115 },
  { name:"Himachal Pradesh",code:"HP",subsidyUnits:60,subsidyNote:"First 60 units at concessional rate",slabs:[{upto:60,rate:0.50},{upto:125,rate:2.85},{upto:300,rate:4.10},{upto:Infinity,rate:5.55}],fixedCharges:80 },
  { name:"Uttarakhand",code:"UK",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:100,rate:3.75},{upto:200,rate:4.75},{upto:400,rate:5.75},{upto:Infinity,rate:6.75}],fixedCharges:100 },
  { name:"Assam",code:"AS",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:30,rate:2.90},{upto:100,rate:5.30},{upto:200,rate:6.20},{upto:Infinity,rate:7.10}],fixedCharges:85 },
  { name:"Odisha",code:"OD",subsidyUnits:0,subsidyNote:"No subsidy",slabs:[{upto:50,rate:3.10},{upto:200,rate:5.20},{upto:400,rate:6.10},{upto:Infinity,rate:7.20}],fixedCharges:90 },
];

function calcBill(kwh: number, state: StateSlab): number {
  if (kwh <= 0) return 0;
  let remaining = kwh, cost = 0, prev = 0;
  for (const slab of state.slabs) {
    const slabSize = slab.upto === Infinity ? remaining : Math.min(remaining, slab.upto - prev);
    const inSlab   = Math.min(remaining, slabSize);
    cost += inSlab * slab.rate;
    remaining -= inSlab;
    prev = slab.upto;
    if (remaining <= 0) break;
  }
  return Math.round(cost + state.fixedCharges);
}

function fmtINR(n: number) { return n === 0 ? "₹0" : n >= 1000 ? `₹${(n/1000).toFixed(1)}k` : `₹${n}`; }
function fmtINRFull(n: number) { return n === 0 ? "₹0" : `₹${n.toLocaleString("en-IN")}`; }

/* ════════════════════════════════════════════════════════════
   TYPES
════════════════════════════════════════════════════════════ */
interface EnergyRecord {
  _id?: string;
  timestamp: string;
  voltage: number;
  current: number;
  power: number;
  energy: number;
  frequency: number;
  pf: number;
  status: string;
}

interface ProcessedRecord {
  ts:        Date;
  label:     string;        // display label
  dayLabel:  string;
  hourLabel: string;
  power:     number;
  energy:    number;
  voltage:   number;
  current:   number;
  pf:        number;
  cost:      number;
}

type Period = "24H" | "7D" | "30D" | "All";

/* ════════════════════════════════════════════════════════════
   HOOKS
════════════════════════════════════════════════════════════ */
function useIsMobile(bp = 768) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const fn = () => setV(window.innerWidth <= bp);
    fn(); window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, [bp]);
  return v;
}

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

function useHistoryData(state: StateSlab) {
  const [raw,       setRaw]       = useState<EnergyRecord[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState<Date | null>(null);

  const fetch_ = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/energy/history`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: EnergyRecord[] = await res.json();
      setRaw(Array.isArray(data) ? data : []);
      setLastFetch(new Date());
      setError(null);
    } catch (e: any) {
      setError(e.message ?? "Failed to load history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch_(); }, [fetch_]);

  // process records
  const processed: ProcessedRecord[] = raw.map(r => {
    const ts = new Date(r.timestamp);
    return {
      ts,
      label:     ts.toLocaleString("en-IN", { day:"2-digit", month:"short", hour:"2-digit", minute:"2-digit" }),
      dayLabel:  ts.toLocaleDateString("en-IN", { day:"2-digit", month:"short" }),
      hourLabel: ts.toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit", hour12: false }),
      power:     r.power,
      energy:    r.energy,
      voltage:   r.voltage,
      current:   r.current,
      pf:        r.pf,
      cost:      calcBill(r.energy, state),
    };
  }).sort((a, b) => a.ts.getTime() - b.ts.getTime());

  return { processed, raw, loading, error, refetch: fetch_, lastFetch };
}

/* ════════════════════════════════════════════════════════════
   CHART WRAPPER
════════════════════════════════════════════════════════════ */
function SafeChart({ h, children }: { h: number | string; children: React.ReactNode }) {
  const mounted = useMounted();
  if (!mounted) return <div style={{ height: h }} />;
  return (
    <div style={{ width: "100%", height: h }}>
      <ResponsiveContainer width="100%" height="100%">{children as any}</ResponsiveContainer>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   SHARED PRIMITIVES
════════════════════════════════════════════════════════════ */
function Card({ children, style = {}, T }: { children: React.ReactNode; style?: React.CSSProperties; T: any }) {
  return (
    <div style={{ background: T.card, borderRadius: 16, border: `1px solid ${T.border}`, ...style }}>
      {children}
    </div>
  );
}

function SectionLabel({ title, sub, T }: { title: string; sub?: string; T: any }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 14, fontWeight: 800, color: T.text, letterSpacing: "-0.01em" }}>{title}</div>
      {sub && <div style={{ fontSize: 11, color: T.text2, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

function StatPill({ label, value, unit, sub, color, T }: any) {
  return (
    <div style={{ padding: "14px 16px", borderRadius: 14, background: T.card, border: `1px solid ${T.border}`, display: "flex", flexDirection: "column", gap: 6, position: "relative", overflow: "hidden", flex: 1, minWidth: 130 }}>
      <div style={{ position: "absolute", top: -18, right: -18, width: 80, height: 80, borderRadius: "50%", background: `${color}12` }} />
      <div style={{ fontSize: 10, color: T.text2, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" as const }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
        <span style={{ fontSize: 22, fontWeight: 900, color, fontFamily: "'DM Mono', monospace" }}>{value}</span>
        {unit && <span style={{ fontSize: 12, color: T.text2 }}>{unit}</span>}
      </div>
      {sub && <div style={{ fontSize: 11, color: T.text2 }}>{sub}</div>}
    </div>
  );
}

function ChartTip({ active, payload, label, T, unit = "" }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: T.overlay, border: `1px solid ${T.borderLight}`, borderRadius: 10, padding: "8px 12px", color: T.text, fontSize: 11, boxShadow: "0 8px 24px rgba(0,0,0,0.18)" }}>
      <div style={{ color: T.text2, marginBottom: 6, fontSize: 10 }}>{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color }} />
          <span style={{ color: T.text2 }}>{p.name}:</span>
          <span style={{ fontWeight: 800, color: p.color, fontFamily: "monospace" }}>{typeof p.value === "number" ? p.value.toFixed(2) : p.value}{unit}</span>
        </div>
      ))}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PERIOD FILTER
════════════════════════════════════════════════════════════ */
function filterByPeriod(data: ProcessedRecord[], period: Period): ProcessedRecord[] {
  if (period === "All" || data.length === 0) return data;
  const now   = new Date();
  const cutoff = new Date(now);
  if      (period === "24H") cutoff.setHours(now.getHours() - 24);
  else if (period === "7D")  cutoff.setDate(now.getDate() - 7);
  else if (period === "30D") cutoff.setDate(now.getDate() - 30);
  return data.filter(d => d.ts >= cutoff);
}

/* ════════════════════════════════════════════════════════════
   POWER CONSUMPTION CHART
════════════════════════════════════════════════════════════ */
function PowerConsumptionChart({ data, T, isMobile }: { data: ProcessedRecord[]; T: any; isMobile: boolean }) {
  const chartData = data.map(d => ({ t: d.hourLabel, power: d.power, energy: d.energy }));
  const maxPower  = Math.max(...data.map(d => d.power), 1);
  const avgPower  = data.length ? data.reduce((s, d) => s + d.power, 0) / data.length : 0;
  const totalKwh  = data.length ? data[data.length - 1].energy - data[0].energy : 0;

  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Power Consumption" sub="Watts over time · from sensor history" T={T} />
        <div style={{ padding: "4px 12px", borderRadius: 20, background: T.brandDim, border: `1px solid ${T.brand}30`, color: T.brand, fontSize: 13, fontWeight: 800, fontFamily: "'DM Mono', monospace" }}>
          {avgPower.toFixed(1)} W avg
        </div>
      </div>

      <div style={{ display: "flex", gap: 20, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { label: "Peak Power",   value: maxPower.toFixed(1), unit: "W",   color: T.rose  },
          { label: "Avg Power",    value: avgPower.toFixed(1), unit: "W",   color: T.brand },
          { label: "Total Energy", value: Math.abs(totalKwh).toFixed(3), unit: "kWh", color: T.green },
        ].map(item => (
          <div key={item.label}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
              <span style={{ fontSize: 18, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace" }}>{item.value}</span>
              <span style={{ fontSize: 11, color: T.text2 }}>{item.unit}</span>
            </div>
            <div style={{ fontSize: 11, color: T.text2 }}>{item.label}</div>
          </div>
        ))}
      </div>

      <SafeChart h={isMobile ? 160 : 220}>
        <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
          <defs>
            <linearGradient id="gPowerHist" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.brand} stopOpacity={0.35} />
              <stop offset="100%" stopColor={T.brand} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} interval={Math.floor(chartData.length / 6)} />
          <YAxis tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} unit=" W" />
          <ReferenceLine y={avgPower} stroke={T.accent} strokeDasharray="5 4" strokeWidth={1.5} />
          <Tooltip content={(p: any) => <ChartTip {...p} T={T} unit=" W" />} />
          <Area type="monotone" dataKey="power" name="Power" stroke={T.brand} strokeWidth={2} fill="url(#gPowerHist)" dot={false} />
        </AreaChart>
      </SafeChart>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   ENERGY ACCUMULATION CHART
════════════════════════════════════════════════════════════ */
function EnergyAccumulationChart({ data, T, isMobile }: { data: ProcessedRecord[]; T: any; isMobile: boolean }) {
  const chartData = data.map(d => ({ t: d.hourLabel, energy: d.energy }));

  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Energy Accumulation" sub="Cumulative kWh · sensor reading" T={T} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
          <span style={{ fontSize: 20, fontWeight: 900, color: T.green, fontFamily: "'DM Mono', monospace" }}>
            {data.length ? data[data.length - 1].energy.toFixed(3) : "0.000"}
          </span>
          <span style={{ fontSize: 12, color: T.green }}>kWh</span>
        </div>
      </div>

      <SafeChart h={isMobile ? 140 : 180}>
        <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
          <defs>
            <linearGradient id="gEnergy" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.green} stopOpacity={0.4} />
              <stop offset="100%" stopColor={T.green} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} interval={Math.floor(chartData.length / 6)} />
          <YAxis tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip content={(p: any) => <ChartTip {...p} T={T} unit=" kWh" />} />
          <Area type="monotone" dataKey="energy" name="Energy" stroke={T.green} strokeWidth={2.5} fill="url(#gEnergy)" dot={false} />
        </AreaChart>
      </SafeChart>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   COST OVER TIME CHART
════════════════════════════════════════════════════════════ */
function CostTimelineChart({ data, state, T, isMobile }: { data: ProcessedRecord[]; state: StateSlab; T: any; isMobile: boolean }) {
  const chartData = data.map(d => ({ t: d.hourLabel, cost: d.cost, energy: d.energy }));
  const maxCost   = Math.max(...data.map(d => d.cost), 0);
  const minCost   = Math.min(...data.map(d => d.cost), 0);
  const latestCost = data.length ? data[data.length - 1].cost : 0;

  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Cost Timeline" sub={`${state.name} slab · ${state.subsidyNote}`} T={T} />
        <div style={{ padding: "4px 12px", borderRadius: 20, background: T.brandDim, border: `1px solid ${T.brand}30`, color: latestCost === 0 ? T.green : T.accent, fontSize: 13, fontWeight: 800, fontFamily: "'DM Mono', monospace" }}>
          {latestCost === 0 ? "₹0 Free" : fmtINRFull(latestCost)}
        </div>
      </div>

      <div style={{ display: "flex", gap: 20, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { label: "Current Bill", value: fmtINR(latestCost),  color: latestCost === 0 ? T.green : T.accent },
          { label: "Min Seen",     value: fmtINR(minCost),     color: T.green  },
          { label: "Max Seen",     value: fmtINR(maxCost),     color: T.rose   },
        ].map(item => (
          <div key={item.label}>
            <div style={{ fontSize: 18, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace" }}>{item.value}</div>
            <div style={{ fontSize: 11, color: T.text2 }}>{item.label}</div>
          </div>
        ))}
      </div>

      <SafeChart h={isMobile ? 140 : 180}>
        <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="gCost" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.violet} stopOpacity={0.4} />
              <stop offset="100%" stopColor={T.violet} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} interval={Math.floor(chartData.length / 6)} />
          <YAxis tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `₹${v}`} />
          <Tooltip content={(p: any) => <ChartTip {...p} T={T} unit="" />} />
          <Area type="monotone" dataKey="cost" name="Cost (₹)" stroke={T.violet} strokeWidth={2} fill="url(#gCost)" dot={false} />
        </AreaChart>
      </SafeChart>

      {/* subsidy bar */}
      {state.subsidyUnits > 0 && data.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontSize: 11, color: T.text2 }}>Free slab consumed</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: T.green, fontFamily: "monospace" }}>
              {Math.min(data[data.length - 1].energy, state.subsidyUnits).toFixed(2)} / {state.subsidyUnits} kWh
            </span>
          </div>
          <div style={{ height: 6, borderRadius: 3, background: T.border }}>
            <div style={{ width: `${Math.min(100, (data[data.length - 1].energy / state.subsidyUnits) * 100)}%`, height: "100%", borderRadius: 3, background: data[data.length - 1].energy >= state.subsidyUnits ? `linear-gradient(90deg,${T.green},${T.accent})` : T.green, transition: "width 0.6s" }} />
          </div>
        </div>
      )}
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   VOLTAGE + CURRENT OVERLAY CHART
════════════════════════════════════════════════════════════ */
function VoltageCurrentChart({ data, T, isMobile }: { data: ProcessedRecord[]; T: any; isMobile: boolean }) {
  const chartData = data.map(d => ({ t: d.hourLabel, voltage: d.voltage, current: d.current }));
  const avgV = data.length ? data.reduce((s, d) => s + d.voltage, 0) / data.length : 0;
  const avgA = data.length ? data.reduce((s, d) => s + d.current, 0) / data.length : 0;

  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Voltage & Current History" sub="Dual axis · from sensor records" T={T} />
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: T.accent, fontFamily: "'DM Mono', monospace" }}>{avgV.toFixed(1)}V</span>
          <span style={{ fontSize: 13, fontWeight: 800, color: T.violet, fontFamily: "'DM Mono', monospace" }}>{avgA.toFixed(2)}A</span>
        </div>
      </div>

      <SafeChart h={isMobile ? 140 : 170}>
        <LineChart data={chartData} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} interval={Math.floor(chartData.length / 6)} />
          <YAxis yAxisId="l" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="r" orientation="right" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip content={(p: any) => <ChartTip {...p} T={T} />} />
          <Line yAxisId="l" type="monotone" dataKey="voltage" name="Voltage (V)" stroke={T.accent}  strokeWidth={2}   dot={false} />
          <Line yAxisId="r" type="monotone" dataKey="current" name="Current (A)" stroke={T.violet}  strokeWidth={1.5} dot={false} strokeDasharray="5 3" />
          <Legend wrapperStyle={{ color: T.text2, fontSize: 10, paddingTop: 8 }} />
        </LineChart>
      </SafeChart>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   POWER FACTOR HISTORY
════════════════════════════════════════════════════════════ */
function PowerFactorChart({ data, T, isMobile }: { data: ProcessedRecord[]; T: any; isMobile: boolean }) {
  const chartData = data.map(d => ({ t: d.hourLabel, pf: d.pf }));
  const avgPF = data.length ? data.reduce((s, d) => s + d.pf, 0) / data.length : 0;
  const pfColor = avgPF >= 0.9 ? T.green : avgPF >= 0.75 ? T.accent : T.rose;

  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Power Factor History" sub="Grid quality over time" T={T} />
        <div style={{ padding: "4px 12px", borderRadius: 20, background: `${pfColor}18`, border: `1px solid ${pfColor}30`, color: pfColor, fontSize: 13, fontWeight: 800, fontFamily: "'DM Mono', monospace" }}>
          {avgPF.toFixed(3)} avg
        </div>
      </div>

      <SafeChart h={isMobile ? 120 : 150}>
        <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
          <defs>
            <linearGradient id="gPF" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pfColor} stopOpacity={0.35} />
              <stop offset="100%" stopColor={pfColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} interval={Math.floor(chartData.length / 6)} />
          <YAxis domain={[0.8, 1]} tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <ReferenceLine y={0.9} stroke={T.green} strokeDasharray="5 4" strokeWidth={1} />
          <Tooltip content={(p: any) => <ChartTip {...p} T={T} />} />
          <Area type="monotone" dataKey="pf" name="Power Factor" stroke={pfColor} strokeWidth={2} fill="url(#gPF)" dot={false} />
        </AreaChart>
      </SafeChart>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   COST BREAKDOWN CARD
════════════════════════════════════════════════════════════ */
function CostBreakdownCard({ data, state, T, isMobile }: { data: ProcessedRecord[]; state: StateSlab; T: any; isMobile: boolean }) {
  if (!data.length) return null;

  const latestEnergy   = data[data.length - 1].energy;
  const totalBill      = calcBill(latestEnergy, state);
  const freeKwh        = Math.min(latestEnergy, state.subsidyUnits);
  const billedKwh      = Math.max(0, latestEnergy - state.subsidyUnits);

  // slab breakdown
  const slabData = state.slabs.map((slab, i) => {
    const prev   = i > 0 ? state.slabs[i - 1].upto : 0;
    const inSlab = Math.max(0, Math.min(latestEnergy, slab.upto) - prev);
    const cost   = Math.round(inSlab * slab.rate);
    return { name: slab.upto === Infinity ? `>${prev}` : `${prev}–${slab.upto}`, units: inSlab.toFixed(2), rate: slab.rate, cost, isFree: slab.rate === 0 };
  }).filter(s => parseFloat(s.units) > 0);

  // pie
  const pieData = slabData.map((s, i) => ({
    name: `${s.name} units`, value: parseFloat(s.units),
    color: s.isFree ? T.green : [T.brand, T.accent, T.violet, T.rose, T.blue][i % 5],
  }));

  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Cost Breakdown" sub={`${state.name} tariff · ${state.subsidyNote}`} T={T} />
        <div style={{ padding: "4px 12px", borderRadius: 20, background: T.brandDim, border: `1px solid ${T.brand}30`, color: totalBill === 0 ? T.green : T.accent, fontSize: 13, fontWeight: 800, fontFamily: "'DM Mono', monospace" }}>
          {totalBill === 0 ? "₹0 FREE" : fmtINRFull(totalBill)}
        </div>
      </div>

      <div style={{ display: isMobile ? "flex" : "grid", gridTemplateColumns: "1fr 1fr", flexDirection: "column", gap: 16 }}>
        {/* slab table */}
        <div>
          <div style={{ borderRadius: 10, overflow: "hidden", border: `1px solid ${T.border}` }}>
            {[
              ["Slab (units)", "Rate", "Cost"],
              ...slabData.map(s => [`${s.name} kWh`, s.isFree ? "FREE" : `₹${s.rate}/unit`, s.isFree ? "₹0" : fmtINRFull(s.cost)]),
              ["Fixed charges", "—", fmtINRFull(state.fixedCharges)],
              ["Total", `${latestEnergy.toFixed(2)} kWh`, fmtINRFull(totalBill)],
            ].map((row, i) => (
              <div key={i} style={{ display: "flex", padding: "8px 12px", borderTop: i === 0 ? "none" : `1px solid ${T.border}`, background: i === 0 ? T.surface : i % 2 === 0 ? T.cardAlt : "transparent", gap: 8 }}>
                {row.map((cell, j) => (
                  <span key={j} style={{ flex: j === 0 ? 2 : 1, fontSize: i === 0 ? 10 : 12, fontWeight: i === 0 ? 700 : j === 2 ? 800 : 500, color: i === 0 ? T.text3 : j === 2 ? (cell === "₹0" ? T.green : T.text) : T.text2, textTransform: i === 0 ? "uppercase" as const : "none" as const, letterSpacing: i === 0 ? "0.05em" : 0, fontFamily: j > 0 && i > 0 ? "'DM Mono', monospace" : "inherit", textAlign: j > 0 ? "right" as const : "left" as const }}>
                    {cell}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* pie chart */}
        {!isMobile && pieData.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <SafeChart h={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} dataKey="value" strokeWidth={0}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: T.overlay, border: `1px solid ${T.borderLight}`, borderRadius: 10, color: T.text, fontSize: 11 }} />
              </PieChart>
            </SafeChart>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              {pieData.map((p, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: T.text2 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: p.color }} />
                  {p.name}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   HISTORY TABLE
════════════════════════════════════════════════════════════ */
function HistoryTable({ data, state, T, isMobile }: { data: ProcessedRecord[]; state: StateSlab; T: any; isMobile: boolean }) {
  const [page, setPage] = useState(0);
  const PER_PAGE = 10;
  const reversed = [...data].reverse();
  const paginated = reversed.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
  const totalPages = Math.ceil(reversed.length / PER_PAGE);

  const cols = isMobile
    ? ["Time", "Power", "Energy", "Cost"]
    : ["Timestamp", "Power", "Energy", "Voltage", "Current", "PF", "Status", "Cost"];

  return (
    <Card T={T} style={{ overflow: "hidden" }}>
      <div style={{ padding: "16px 16px 10px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="History Records" sub={`${data.length} records from MongoDB · newest first`} T={T} />
        <div style={{ padding: "3px 10px", borderRadius: 20, background: T.brandDim, border: `1px solid ${T.brand}30`, color: T.brand, fontSize: 10, fontWeight: 700 }}>
          {data.length} records
        </div>
      </div>

      {/* table header */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "2fr 1fr 1fr 1fr" : "2fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr", padding: "8px 16px", background: T.surface, borderTop: `1px solid ${T.border}`, borderBottom: `1px solid ${T.border}`, gap: 8 }}>
        {cols.map(col => (
          <div key={col} style={{ fontSize: 10, fontWeight: 700, color: T.text3, textTransform: "uppercase" as const, letterSpacing: "0.05em" }}>{col}</div>
        ))}
      </div>

      {/* rows */}
      {paginated.map((row, i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: isMobile ? "2fr 1fr 1fr 1fr" : "2fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr", padding: "9px 16px", borderTop: `1px solid ${T.border}`, background: i % 2 === 1 ? T.cardAlt : "transparent", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: isMobile ? 10 : 11, color: T.text2, fontFamily: "monospace" }}>{row.label}</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: T.brand, fontFamily: "'DM Mono', monospace" }}>{row.power.toFixed(1)}W</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: T.green, fontFamily: "'DM Mono', monospace" }}>{row.energy.toFixed(3)}</span>
          {!isMobile && <>
            <span style={{ fontSize: 12, fontWeight: 600, color: T.accent, fontFamily: "'DM Mono', monospace" }}>{row.voltage.toFixed(1)}V</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: T.violet, fontFamily: "'DM Mono', monospace" }}>{row.current.toFixed(2)}A</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: row.pf >= 0.9 ? T.green : T.accent, fontFamily: "'DM Mono', monospace" }}>{row.pf.toFixed(3)}</span>
            <span style={{ fontSize: 11, color: T.green }}>{row.pf >= 0.9 ? "✓" : "⚠"} ok</span>
          </>}
          <span style={{ fontSize: 12, fontWeight: 800, color: row.cost === 0 ? T.green : T.accent, fontFamily: "'DM Mono', monospace" }}>{fmtINR(row.cost)}</span>
        </div>
      ))}

      {/* pagination */}
      {totalPages > 1 && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderTop: `1px solid ${T.border}` }}>
          <span style={{ fontSize: 11, color: T.text2 }}>
            Page {page + 1} of {totalPages} · {data.length} records
          </span>
          <div style={{ display: "flex", gap: 6 }}>
            {[
              { label: "← Prev", disabled: page === 0,              action: () => setPage(p => p - 1) },
              { label: "Next →", disabled: page === totalPages - 1, action: () => setPage(p => p + 1) },
            ].map(btn => (
              <button key={btn.label} onClick={btn.action} disabled={btn.disabled}
                style={{ padding: "5px 12px", borderRadius: 8, border: `1px solid ${T.border}`, background: "transparent", color: btn.disabled ? T.text3 : T.text2, fontSize: 11, fontWeight: 600, cursor: btn.disabled ? "not-allowed" : "pointer", fontFamily: "inherit", transition: "all 0.15s" }}
                onMouseEnter={e => !btn.disabled && (e.currentTarget.style.background = T.surface)}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   LOADING / ERROR STATES
════════════════════════════════════════════════════════════ */
function LoadingState({ T }: { T: any }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {[220, 180, 180, 300].map((h, i) => (
        <div key={i} style={{ height: h, borderRadius: 16, background: T.card, border: `1px solid ${T.border}`, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, transparent, ${T.surface}80, transparent)`, animation: "shimmer 1.6s infinite" }} />
        </div>
      ))}
    </div>
  );
}

function ErrorState({ error, onRetry, T }: { error: string; onRetry: () => void; T: any }) {
  return (
    <div style={{ textAlign: "center", padding: "64px 20px", background: T.card, borderRadius: 16, border: `1px solid ${T.border}` }}>
      <div style={{ fontSize: 40, marginBottom: 14 }}>⚠</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: T.rose, marginBottom: 8 }}>Failed to load history</div>
      <div style={{ fontSize: 13, color: T.text2, marginBottom: 20 }}>{error}</div>
      <button onClick={onRetry} style={{ padding: "9px 22px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#FF7A00,#d4600a)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
        Retry
      </button>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PAGE
════════════════════════════════════════════════════════════ */
const PERIODS: Period[] = ["24H", "7D", "30D", "All"];

export default function CostConsumptionPage() {
  let ctx: any = null;
  try { ctx = useTheme(); } catch {}
  const T = ctx?.T ?? DARK;

  const isMobile = useIsMobile(768);
  const [period, setPeriod] = useState<Period>("All");
  const [selectedState, setSelectedState] = useState<StateSlab>(STATE_SLABS[0]); // Delhi default
  const [showStateMenu, setShowStateMenu] = useState(false);

  const { processed, loading, error, refetch, lastFetch } = useHistoryData(selectedState);
  const filtered = filterByPeriod(processed, period);

  // summary stats
  const latestEnergy  = filtered.length ? filtered[filtered.length - 1].energy : 0;
  const latestPower   = filtered.length ? filtered[filtered.length - 1].power  : 0;
  const totalBill     = calcBill(latestEnergy, selectedState);
  const avgPower      = filtered.length ? filtered.reduce((s, d) => s + d.power, 0) / filtered.length : 0;
  const peakPower     = filtered.length ? Math.max(...filtered.map(d => d.power)) : 0;
  const avgPF         = filtered.length ? filtered.reduce((s, d) => s + d.pf,    0) / filtered.length : 0;

  return (
    <div style={{ minHeight: "100vh", background: T.bg, color: T.text, fontFamily: "'DM Sans', system-ui, -apple-system, 'Helvetica Neue', Arial", transition: "background 0.3s, color 0.3s" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,700;0,9..40,800;0,9..40,900&family=DM+Mono:wght@400;500;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 99px; }
        ::-webkit-scrollbar-track { background: transparent; }
        button, input, select { font-family: inherit; }
        select option { background: ${T.card}; color: ${T.text}; }
        @keyframes pulse-dot  { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        @keyframes fadeUp     { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer    { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
        .fu  { animation: fadeUp 0.4s ease both; }
        .fu1 { animation: fadeUp 0.4s 0.05s ease both; }
        .fu2 { animation: fadeUp 0.4s 0.1s  ease both; }
        .fu3 { animation: fadeUp 0.4s 0.15s ease both; }
        .fu4 { animation: fadeUp 0.4s 0.2s  ease both; }
        .stat-scroll { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 2px; }
        .stat-scroll::-webkit-scrollbar { display: none; }
        .stat-scroll { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <main style={{ maxWidth: 1380, margin: "0 auto", padding: isMobile ? "12px 12px 32px" : "20px 24px 48px" }}>

        {/* ── PAGE HEADER ── */}
        <div className="fu" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: isMobile ? 14 : 20, flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ fontSize: isMobile ? 18 : 22, fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>Cost & Consumption</div>
            <div style={{ fontSize: isMobile ? 11 : 12, color: T.text2, marginTop: 3, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span>Historic data · {filtered.length} records</span>
              {lastFetch && (
                <span style={{ color: T.text3 }}>· fetched {lastFetch.toLocaleTimeString()}</span>
              )}
            </div>
          </div>

          {/* controls row */}
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {/* state selector */}
            <div style={{ position: "relative" }}>
              <select
                value={selectedState.code}
                onChange={e => { const s = STATE_SLABS.find(x => x.code === e.target.value); if (s) setSelectedState(s); }}
                style={{ padding: "6px 12px", borderRadius: 10, background: T.surface, border: `1px solid ${T.border}`, color: T.text, fontSize: 12, fontWeight: 600, cursor: "pointer", outline: "none", appearance: "none" as const, paddingRight: 28 }}
              >
                {STATE_SLABS.map(s => (
                  <option key={s.code} value={s.code}>{s.name}</option>
                ))}
              </select>
              <div style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", fontSize: 10, color: T.text2 }}>▾</div>
            </div>

            {/* period tabs */}
            <div style={{ display: "flex", background: T.surface, borderRadius: 10, padding: 3, border: `1px solid ${T.border}`, gap: 2 }}>
              {PERIODS.map(p => (
                <button key={p} onClick={() => setPeriod(p)} style={{ padding: "5px 10px", borderRadius: 8, border: "none", background: period === p ? T.brand : "transparent", color: period === p ? "#fff" : T.text2, fontSize: 11, fontWeight: period === p ? 700 : 500, cursor: "pointer", transition: "all 0.15s" }}>
                  {p}
                </button>
              ))}
            </div>

            {/* refresh */}
            <button onClick={refetch} style={{ padding: "6px 12px", borderRadius: 10, border: `1px solid ${T.border}`, background: T.surface, color: T.text2, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontWeight: 600 }}>
              ↻ Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingState T={T} />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} T={T} />
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "64px 20px", background: T.card, borderRadius: 16, border: `1px solid ${T.border}` }}>
            <div style={{ fontSize: 40, marginBottom: 14 }}>📭</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: T.text2 }}>No records for this period</div>
            <div style={{ fontSize: 13, color: T.text3, marginTop: 6 }}>Try selecting a wider period or check your backend</div>
          </div>
        ) : isMobile ? (
          /* ── MOBILE ── */
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* scrollable pills */}
            <div className="stat-scroll fu">
              {[
                { label: "Live Power",  value: latestPower.toFixed(1),    unit: "W",   color: T.brand  },
                { label: "Energy",      value: latestEnergy.toFixed(3),   unit: "kWh", color: T.green  },
                { label: "Current Bill",value: fmtINR(totalBill),         unit: "",    color: totalBill === 0 ? T.green : T.accent },
                { label: "Peak Power",  value: peakPower.toFixed(1),      unit: "W",   color: T.rose   },
                { label: "Avg Power",   value: avgPower.toFixed(1),       unit: "W",   color: T.violet },
                { label: "Avg PF",      value: avgPF.toFixed(3),          unit: "",    color: avgPF >= 0.9 ? T.green : T.accent },
              ].map(item => (
                <div key={item.label} style={{ flexShrink: 0, width: 130, padding: "12px 14px", borderRadius: 14, background: T.card, border: `1px solid ${T.border}`, position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: -14, right: -14, width: 56, height: 56, borderRadius: "50%", background: `${item.color}10` }} />
                  <div style={{ fontSize: 10, color: T.text2, fontWeight: 600, textTransform: "uppercase" as const, letterSpacing: "0.05em", marginBottom: 5 }}>{item.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>
                    {item.value}{item.unit && <span style={{ fontSize: 11, color: T.text2, marginLeft: 2 }}>{item.unit}</span>}
                  </div>
                </div>
              ))}
            </div>

            <div className="fu1"><PowerConsumptionChart  data={filtered} T={T} isMobile /></div>
            <div className="fu2"><EnergyAccumulationChart data={filtered} T={T} isMobile /></div>
            <div className="fu2"><CostTimelineChart       data={filtered} state={selectedState} T={T} isMobile /></div>
            <div className="fu3"><CostBreakdownCard       data={filtered} state={selectedState} T={T} isMobile /></div>
            <div className="fu3"><VoltageCurrentChart     data={filtered} T={T} isMobile /></div>
            <div className="fu4"><PowerFactorChart        data={filtered} T={T} isMobile /></div>
            <div className="fu4"><HistoryTable            data={filtered} state={selectedState} T={T} isMobile /></div>
          </div>
        ) : (
          /* ── DESKTOP ── */
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* stat pills row */}
            <section className="fu" style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12 }}>
              <StatPill label="Live Power"   value={latestPower.toFixed(1)} unit="W"   color={T.brand}  sub="Latest reading"     T={T} />
              <StatPill label="Total Energy" value={latestEnergy.toFixed(3)} unit="kWh" color={T.green}  sub="Cumulative"         T={T} />
              <StatPill label="Current Bill" value={fmtINR(totalBill)}        unit=""    color={totalBill === 0 ? T.green : T.accent} sub={selectedState.name} T={T} />
              <StatPill label="Peak Power"   value={peakPower.toFixed(1)}     unit="W"   color={T.rose}   sub={`${filtered.length} records`} T={T} />
              <StatPill label="Avg Power"    value={avgPower.toFixed(1)}      unit="W"   color={T.violet} sub="Over period"        T={T} />
              <StatPill label="Avg PF"       value={avgPF.toFixed(3)}         unit=""    color={avgPF >= 0.9 ? T.green : T.accent} sub={avgPF >= 0.9 ? "Excellent" : "Check grid"} T={T} />
            </section>

            {/* row 2: power chart + cost timeline */}
            <section className="fu1" style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: 20 }}>
              <PowerConsumptionChart data={filtered} T={T} isMobile={false} />
              <CostTimelineChart     data={filtered} state={selectedState} T={T} isMobile={false} />
            </section>

            {/* row 3: energy + voltage+current */}
            <section className="fu2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <EnergyAccumulationChart data={filtered} T={T} isMobile={false} />
              <VoltageCurrentChart     data={filtered} T={T} isMobile={false} />
            </section>

            {/* row 4: cost breakdown + PF */}
            <section className="fu3" style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 20 }}>
              <CostBreakdownCard data={filtered} state={selectedState} T={T} isMobile={false} />
              <PowerFactorChart  data={filtered} T={T} isMobile={false} />
            </section>

            {/* row 5: history table full width */}
            <section className="fu4">
              <HistoryTable data={filtered} state={selectedState} T={T} isMobile={false} />
            </section>

          </div>
        )}
      </main>
    </div>
  );
}