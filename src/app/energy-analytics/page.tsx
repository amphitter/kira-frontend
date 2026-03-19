"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { useTheme } from "@/context/ThemeContext";

/* ─────────────────────────────────────────────
   ENV CONFIG
───────────────────────────────────────────── */
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
const WS_URL  = process.env.NEXT_PUBLIC_WS_URL  ?? "ws://localhost:5000";

/* ─────────────────────────────────────────────
   DESIGN TOKENS
───────────────────────────────────────────── */
const DARK = {
  bg: "#070B10", surface: "#0C1018", card: "#0F1520", cardAlt: "#111927",
  border: "#1A2535", borderLight: "#1F2D40", brand: "#FF7A00", accent: "#F59E0B",
  violet: "#8b5cf6", rose: "#f43f5e", green: "#10b981", blue: "#3b82f6",
  cyan: "#06b6d4", text: "#E8EDF5", text2: "#8896A8", text3: "#3D4F63",
  overlay: "#141E2D", brandDim: "#FF7A0018", glassBg: "rgba(15,21,32,0.85)",
};

const LIGHT = {
  bg: "#EEF2F8", surface: "#E4EAF3", card: "#FFFFFF", cardAlt: "#F7F9FC",
  border: "#D0DAE8", borderLight: "#C2CEDC", brand: "#FF7A00", accent: "#d97706",
  violet: "#7c3aed", rose: "#e11d48", green: "#059669", blue: "#2563eb",
  cyan: "#0891b2", text: "#0D1520", text2: "#4B617A", text3: "#9AACC0",
  overlay: "#EFF3F9", brandDim: "#FF7A0012", glassBg: "rgba(255,255,255,0.88)",
};

/* ─────────────────────────────────────────────
   TYPES
───────────────────────────────────────────── */
interface EnergyData {
  voltage: number;
  current: number;
  power: number;
  energy: number;
  frequency: number;
  pf: number;
  status: string;
  timestamp?: string;
}

interface HistoryPoint {
  t: string;
  power: number | null;
  voltage: number | null;
}

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const PERIOD_TABS = ["Today", "Week", "Month", "Year"];
const FALLBACK: EnergyData = { voltage: 230, current: 0, power: 0, energy: 0, frequency: 50, pf: 1, status: "ok" };

/* ─────────────────────────────────────────────
   REAL DATA HOOK — energy only
───────────────────────────────────────────── */
function useRealData() {
  const [energy,     setEnergy]     = useState<EnergyData>(FALLBACK);
  const [connected,  setConnected]  = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [history,    setHistory]    = useState<HistoryPoint[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  const push = useCallback((e: EnergyData) => {
    setHistory(prev => [...prev.slice(-48), {
      t:       new Date().toLocaleTimeString("en", { hour12: false, hour: "2-digit", minute: "2-digit" }),
      power:   e.power,
      voltage: e.voltage,
    }]);
  }, []);

  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch(`${API_URL}/api/energy/latest`);
        if (res.ok) { const d = await res.json(); if (d) { setEnergy(d); push(d); } }
        setConnected(true);
        setLastUpdate(new Date());
      } catch { setConnected(false); }
    };
    poll();
    const id = setInterval(poll, 10_000);
    return () => clearInterval(id);
  }, [push]);

  useEffect(() => {
    const connect = () => {
      try {
        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;
        ws.onopen  = () => setConnected(true);
        ws.onclose = () => { setConnected(false); setTimeout(connect, 3000); };
        ws.onerror = () => ws.close();
        ws.onmessage = (evt) => {
          try {
            const msg = JSON.parse(evt.data);
            if (msg.type === "energy" && msg.data) {
              setEnergy(msg.data); push(msg.data); setLastUpdate(new Date());
            }
          } catch { /* ignore */ }
        };
      } catch { setConnected(false); }
    };
    connect();
    return () => wsRef.current?.close();
  }, [push]);

  return { energy, connected, lastUpdate, history };
}

/* ─────────────────────────────────────────────
   HOOKS
───────────────────────────────────────────── */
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

/* ─────────────────────────────────────────────
   CHART WRAPPER
───────────────────────────────────────────── */
function SafeChart({ h, children }: { h: number | string; children: React.ReactNode }) {
  const mounted = useMounted();
  if (!mounted) return <div style={{ height: h }} />;
  return (
    <div style={{ width: "100%", height: h }}>
      <ResponsiveContainer width="100%" height="100%">{children as any}</ResponsiveContainer>
    </div>
  );
}

/* ─────────────────────────────────────────────
   TOOLTIP
───────────────────────────────────────────── */
function ChartTip({ active, payload, T, unit = "W" }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: T.overlay, border: `1px solid ${T.borderLight}`, borderRadius: 10, padding: "7px 11px", fontSize: 11, color: T.text, boxShadow: "0 8px 24px rgba(0,0,0,0.18)" }}>
      <div style={{ fontWeight: 800, color: T.brand, fontFamily: "monospace" }}>{payload[0].value?.toFixed?.(2) ?? payload[0].value} {unit}</div>
      <div style={{ color: T.text2, marginTop: 2 }}>{payload[0]?.payload?.t}</div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   STAT PILL
───────────────────────────────────────────── */
function StatPill({ label, value, unit, sub, color, T }: any) {
  return (
    <div style={{ flex: 1, minWidth: 140, padding: "14px 16px", borderRadius: 14, background: T.card, border: `1px solid ${T.border}`, display: "flex", flexDirection: "column", gap: 8, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -18, right: -18, width: 80, height: 80, borderRadius: "50%", background: `${color}12` }} />
      <div style={{ fontSize: 11, color: T.text2, fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" as const }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 22, fontWeight: 900, color, fontFamily: "'DM Mono', monospace" }}>{value}</span>
        {unit && <span style={{ fontSize: 12, color: T.text2 }}>{unit}</span>}
      </div>
      {sub && <div style={{ fontSize: 11, color: T.text2, marginTop: -2 }}>{sub}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────────
   SECTION LABEL
───────────────────────────────────────────── */
function SectionLabel({ title, sub, T }: { title: string; sub?: string; T: any }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 14, fontWeight: 800, color: T.text, letterSpacing: "-0.01em" }}>{title}</div>
      {sub && <div style={{ fontSize: 11, color: T.text2, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────────
   POWER FLOW CARD
───────────────────────────────────────────── */
function PowerFlowCard({ energy, history, period, T, isMobile }: {
  energy: EnergyData; history: HistoryPoint[]; period: string; T: any; isMobile: boolean;
}) {
  return (
    <div style={{ background: T.card, borderRadius: 16, border: `1px solid ${T.border}`, padding: isMobile ? 14 : 20, overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Power Flow" sub={`${period} · Live from sensor`} T={T} />
        <div style={{ padding: "4px 12px", borderRadius: 20, background: T.brandDim, border: `1px solid ${T.brand}30`, color: T.brand, fontSize: 13, fontWeight: 800, fontFamily: "'DM Mono', monospace" }}>
          {energy.power.toFixed(1)} W
        </div>
      </div>

      <div style={{ display: "flex", gap: 20, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { label: "Power",   value: energy.power.toFixed(1),   unit: "W",   color: T.brand  },
          { label: "Energy",  value: energy.energy.toFixed(3),  unit: "kWh", color: T.green  },
          { label: "Voltage", value: energy.voltage.toFixed(1), unit: "V",   color: T.accent },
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

      <SafeChart h={isMobile ? 130 : 160}>
        <AreaChart data={history} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
          <defs>
            <linearGradient id="gPow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.brand} stopOpacity={0.35} />
              <stop offset="100%" stopColor={T.brand} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gVolt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.accent} stopOpacity={0.25} />
              <stop offset="100%" stopColor={T.accent} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} interval={4} />
          <YAxis tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <ReferenceLine y={0} stroke={T.border} />
          <Tooltip content={(p: any) => <ChartTip {...p} T={T} unit="W" />} />
          <Area type="monotone" dataKey="power"   stroke={T.brand}  strokeWidth={2}   fill="url(#gPow)"  dot={false} name="Power (W)" />
          <Area type="monotone" dataKey="voltage" stroke={T.accent} strokeWidth={1.5} fill="url(#gVolt)" dot={false} name="Voltage (V)" />
        </AreaChart>
      </SafeChart>

      <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
        {[{ label: "Power (W)", color: T.brand }, { label: "Voltage (V)", color: T.accent }].map(l => (
          <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 20, height: 3, borderRadius: 2, background: l.color }} />
            <span style={{ fontSize: 11, color: T.text2 }}>{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   GRID STATS CARD
───────────────────────────────────────────── */
function GridStatsCard({ energy, T, isMobile }: { energy: EnergyData; T: any; isMobile: boolean }) {
  const freqOk = Math.abs(energy.frequency - 50) < 0.2;
  const pfOk   = energy.pf >= 0.9;

  const rows = [
    { label: "Voltage",      value: `${energy.voltage.toFixed(1)} V`,    color: T.accent, bar: Math.min(100, (energy.voltage / 260) * 100) },
    { label: "Current",      value: `${energy.current.toFixed(2)} A`,    color: T.violet, bar: Math.min(100, (energy.current / 20) * 100) },
    { label: "Frequency",    value: `${energy.frequency.toFixed(2)} Hz`, color: freqOk ? T.green : T.rose, bar: Math.min(100, Math.abs(energy.frequency - 50) * 200 + 40) },
    { label: "Power Factor", value: energy.pf.toFixed(3),                color: pfOk ? T.green : T.accent, bar: Math.round(energy.pf * 100) },
    { label: "Status",       value: energy.status || "ok",               color: T.green,  bar: 100 },
  ];

  return (
    <div style={{ background: T.card, borderRadius: 16, border: `1px solid ${T.border}`, padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Grid Parameters" sub="Live sensor readings" T={T} />
        <div style={{ padding: "4px 12px", borderRadius: 20, background: freqOk ? `${T.green}18` : `${T.rose}18`, border: `1px solid ${freqOk ? T.green : T.rose}30`, color: freqOk ? T.green : T.rose, fontSize: 11, fontWeight: 700 }}>
          {freqOk ? "Grid Stable" : "Check Grid"}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {rows.map((row, i) => (
          <div key={row.label} style={{ padding: "10px 14px", borderRadius: 12, background: i % 2 === 0 ? T.surface : T.cardAlt, border: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11, color: T.text2, fontWeight: 600, marginBottom: 5 }}>{row.label}</div>
              <div style={{ height: 4, borderRadius: 2, background: T.border }}>
                <div style={{ width: `${row.bar}%`, height: "100%", borderRadius: 2, background: row.color, transition: "width 0.6s" }} />
              </div>
            </div>
            <div style={{ fontSize: 14, fontWeight: 800, color: row.color, fontFamily: "'DM Mono', monospace", flexShrink: 0, minWidth: 80, textAlign: "right" as const }}>
              {row.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   QUICK STATS ROW (desktop)
───────────────────────────────────────────── */
function QuickStats({ energy, T }: { energy: EnergyData; T: any }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
      <StatPill label="Power"        value={energy.power.toFixed(1)}    unit="W"   sub="Live consumption" color={T.brand}  T={T} />
      <StatPill label="Voltage"      value={energy.voltage.toFixed(1)}  unit="V"   sub="Grid voltage"      color={T.accent} T={T} />
      <StatPill label="Current"      value={energy.current.toFixed(2)}  unit="A"   sub="Load current"      color={T.violet} T={T} />
      <StatPill label="Energy Total" value={energy.energy.toFixed(3)}   unit="kWh" sub="Cumulative"        color={T.green}  T={T} />
    </div>
  );
}

/* ─────────────────────────────────────────────
   PERIOD TABS + CONNECTION STATUS
───────────────────────────────────────────── */
function PeriodTabs({ active, onChange, connected, lastUpdate, T, showThemeToggle, dark, onThemeToggle }: any) {
  const [, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setTick(t => t + 1), 1000); return () => clearInterval(id); }, []);
  const ago = lastUpdate ? Math.floor((Date.now() - lastUpdate.getTime()) / 1000) : null;

  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, gap: 8, flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ fontSize: 11, color: T.text2, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" as const }}>
          Energy Dashboard
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "3px 9px", borderRadius: 20, background: connected ? `${T.green}18` : `${T.rose}18`, border: `1px solid ${connected ? T.green : T.rose}30`, fontSize: 10, fontWeight: 700, color: connected ? T.green : T.rose }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: connected ? T.green : T.rose, animation: connected ? "pulse-dot 2s infinite" : "none" }} />
          {connected ? "Live" : "Offline"}
          {ago !== null && connected && <span style={{ color: T.text2, fontWeight: 500 }}>· {ago < 5 ? "just now" : `${ago}s ago`}</span>}
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <div style={{ display: "flex", background: T.surface, borderRadius: 10, padding: 3, border: `1px solid ${T.border}`, gap: 2 }}>
          {PERIOD_TABS.map(p => (
            <button key={p} onClick={() => onChange(p)} style={{ padding: "5px 10px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: active === p ? 700 : 500, background: active === p ? T.brand : "transparent", color: active === p ? "#fff" : T.text2, transition: "all 0.15s" }}>{p}</button>
          ))}
        </div>
        {showThemeToggle && (
          <button onClick={onThemeToggle} style={{ padding: "5px 10px", borderRadius: 8, border: `1px solid ${T.border}`, cursor: "pointer", background: T.surface, color: T.text2, fontSize: 12, fontWeight: 500 }}>
            {dark ? "☀ Light" : "◑ Dark"}
          </button>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   PAGE
───────────────────────────────────────────── */
export default function EnergyAnalyticsPage() {
  let themeContext: any = null;
  try { themeContext = useTheme && typeof useTheme === "function" ? useTheme() : null; } catch { themeContext = null; }

  const [localDark, setLocalDark] = useState(false);
  const isFromContext = !!(themeContext && themeContext.T);
  const dark = isFromContext ? !!themeContext.dark : localDark;
  const T = isFromContext ? themeContext.T : (dark ? DARK : LIGHT);

  const isMobile = useIsMobile(768);
  const [period, setPeriod] = useState("Today");
  const { energy, connected, lastUpdate, history } = useRealData();

  return (
    <div style={{ minHeight: "100vh", background: T.bg, color: T.text, fontFamily: "'DM Sans', system-ui, -apple-system, 'Helvetica Neue', Arial" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,700;0,9..40,800;0,9..40,900&family=DM+Mono:wght@400;500;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 99px; }
        ::-webkit-scrollbar-track { background: transparent; }
        button { font-family: inherit; }
        @keyframes pulse-dot { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }
        .stat-scroll { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 2px; }
        .stat-scroll::-webkit-scrollbar { display: none; }
        .stat-scroll { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <main style={{ maxWidth: 1380, margin: "0 auto", padding: isMobile ? "12px 12px 32px" : "20px 24px 48px" }}>

        <PeriodTabs
          active={period} onChange={setPeriod}
          connected={connected} lastUpdate={lastUpdate}
          T={T} showThemeToggle={!isFromContext}
          dark={dark} onThemeToggle={() => setLocalDark(d => !d)}
        />

        {isMobile ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="stat-scroll">
              {[
                { label: "Power",    value: `${energy.power.toFixed(1)}W`,    color: T.brand,  sub: "Live" },
                { label: "Voltage",  value: `${energy.voltage.toFixed(1)}V`,  color: T.accent, sub: "Grid" },
                { label: "Current",  value: `${energy.current.toFixed(2)}A`,  color: T.violet, sub: "Load" },
                { label: "Energy",   value: energy.energy.toFixed(3),         color: T.green,  sub: "kWh"  },
                { label: "Freq",     value: `${energy.frequency.toFixed(2)}`, color: T.cyan,   sub: "Hz"   },
                { label: "PF",       value: energy.pf.toFixed(3),             color: energy.pf >= 0.9 ? T.green : T.accent, sub: "Power Factor" },
              ].map(item => (
                <div key={item.label} style={{ flexShrink: 0, width: 120, padding: "12px 14px", borderRadius: 14, background: T.card, border: `1px solid ${T.border}`, position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: -14, right: -14, width: 56, height: 56, borderRadius: "50%", background: `${item.color}10` }} />
                  <div style={{ fontSize: 10, color: T.text2, fontWeight: 600, textTransform: "uppercase" as const, letterSpacing: "0.05em", marginBottom: 6 }}>{item.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>{item.value}</div>
                  <div style={{ fontSize: 10, color: T.text2, marginTop: 5 }}>{item.sub}</div>
                </div>
              ))}
            </div>
            <PowerFlowCard energy={energy} history={history} period={period} T={T} isMobile />
            <GridStatsCard energy={energy} T={T} isMobile />
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <QuickStats energy={energy} T={T} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 20 }}>
              <PowerFlowCard energy={energy} history={history} period={period} T={T} isMobile={false} />
              <GridStatsCard energy={energy} T={T} isMobile={false} />
            </div>
          </div>
        )}

      </main>
    </div>
  );
}