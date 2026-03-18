"use client";
import React, { useState, useEffect } from "react";
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  PieChart, Pie, Cell, RadialBarChart, RadialBar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import { useTheme } from "@/context/ThemeContext";

/* ════════════════════════════════════════════════════════════
   DESIGN TOKENS — identical to energy-page
════════════════════════════════════════════════════════════ */
const DARK = {
  bg: "#070B10",
  surface: "#0C1018",
  card: "#0F1520",
  cardAlt: "#111927",
  border: "#1A2535",
  borderLight: "#1F2D40",
  brand: "#FF7A00",
  accent: "#F59E0B",
  violet: "#8b5cf6",
  rose: "#f43f5e",
  green: "#10b981",
  blue: "#3b82f6",
  cyan: "#06b6d4",
  text: "#E8EDF5",
  text2: "#8896A8",
  text3: "#3D4F63",
  overlay: "#141E2D",
  brandDim: "#FF7A0018",
  glassBg: "rgba(15,21,32,0.85)",
};

const LIGHT = {
  bg: "#EEF2F8",
  surface: "#E4EAF3",
  card: "#FFFFFF",
  cardAlt: "#F7F9FC",
  border: "#D0DAE8",
  borderLight: "#C2CEDC",
  brand: "#FF7A00",
  accent: "#d97706",
  violet: "#7c3aed",
  rose: "#e11d48",
  green: "#059669",
  blue: "#2563eb",
  cyan: "#0891b2",
  text: "#0D1520",
  text2: "#4B617A",
  text3: "#9AACC0",
  overlay: "#EFF3F9",
  brandDim: "#FF7A0012",
  glassBg: "rgba(255,255,255,0.88)",
};

/* ════════════════════════════════════════════════════════════
   DELHI ELECTRICITY PRICING (INR)
   - First 200 units (kWh) FREE per month
   - After 200 units: ₹8 per unit
════════════════════════════════════════════════════════════ */
const DELHI_FREE_UNITS = 200;   // kWh free per month
const DELHI_RATE_INR   = 8;     // ₹ per kWh after free units
const HOURS_PER_MONTH  = 730;   // avg hours in a month

/** Convert watts → monthly INR bill under Delhi slab */
function wattsToMonthlyINR(watts: number): number {
  const kwh  = (watts / 1000) * HOURS_PER_MONTH;
  const bill = Math.max(0, kwh - DELHI_FREE_UNITS) * DELHI_RATE_INR;
  return Math.round(bill);
}

/** Convert kWh directly → INR under Delhi slab */
function kwhToINR(kwh: number): number {
  return Math.round(Math.max(0, kwh - DELHI_FREE_UNITS) * DELHI_RATE_INR);
}

/** Format INR with ₹ symbol, k-shortening for large values */
function fmtINR(amount: number): string {
  if (amount === 0) return "₹0";
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}k`;
  return `₹${amount}`;
}

/** Format INR with Indian comma style (e.g. ₹1,240) */
function fmtINRFull(amount: number): string {
  if (amount === 0) return "₹0";
  return `₹${amount.toLocaleString("en-IN")}`;
}

/* ════════════════════════════════════════════════════════════
   MOCK DATA  — costs now in INR
════════════════════════════════════════════════════════════ */
const MOCK = {
  voltage: 231.4, current: 8.2, power: 1897, energy_used: 14.3,
  frequency: 49.97, power_factor: 0.96, total_usage: 312.7,
  // Daily cost: 14.3 kWh today, first 200 free monthly so within free slab → ₹0 today
  // Monthly projection: 312.7 kWh → 312.7−200 = 112.7 kWh × ₹8 = ₹901.6
  estimated_cost:      kwhToINR(14.3),          // today's cost
  monthly_projection:  kwhToINR(312.7),         // projected monthly bill
};

function genHistory(base: number, noise: number, n = 24) {
  return Array.from({ length: n }, (_, i) => ({
    t: `${String(i).padStart(2, "0")}:00`,
    v: parseFloat((base + (Math.random() - 0.5) * noise * 2).toFixed(2)),
  }));
}

const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const ZONES = [
  { name: "Living Room", icon: "sofa",   color: "#FF7A00", devices: 4, usage: 420  },
  { name: "Kitchen",     icon: "chef",   color: "#F59E0B", devices: 6, usage: 680  },
  { name: "Garage",      icon: "car",    color: "#8b5cf6", devices: 2, usage: 1200 },
  { name: "Office",      icon: "laptop", color: "#3b82f6", devices: 5, usage: 340  },
  { name: "Bedroom",     icon: "moon",   color: "#f43f5e", devices: 3, usage: 210  },
  { name: "Garden",      icon: "leaf",   color: "#10b981", devices: 2, usage: 160  },
];

// Monthly kWh estimates per zone for INR cost display
const ZONE_KWH: Record<string, number> = {
  "Living Room": 306,
  "Kitchen":     496,
  "Garage":      876,
  "Office":      248,
  "Bedroom":     153,
  "Garden":      117,
};

const TIPS = [
  { icon: "moon",     title: "Night Shift Scheduling", desc: "Run dishwasher 02:00–04:00 — off-peak tariff saves significantly", saving: fmtINR(336),  color: "#FF7A00" },
  { icon: "zap",      title: "Grid Discharge Window",  desc: "Sell stored battery power at peak hours 17:00–20:00",            saving: fmtINR(624),  color: "#8b5cf6" },
  { icon: "activity", title: "HVAC Optimization",      desc: "Reduce setpoint by 1°C — minimal comfort impact",               saving: fmtINR(248),  color: "#F59E0B" },
  { icon: "sun",      title: "Solar Priority Charging",desc: "Shift EV charging to solar peak window at 13:00",               saving: fmtINR(440),  color: "#10b981" },
];

/* ════════════════════════════════════════════════════════════
   SVG ICON SYSTEM
════════════════════════════════════════════════════════════ */
function Icon({ name, size = 16, color = "currentColor" }: { name: string; size?: number; color?: string }) {
  const s = { width: size, height: size };
  const icons: Record<string, React.ReactNode> = {
    grid:     <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.6"/></svg>,
    activity: <svg {...s} viewBox="0 0 24 24" fill="none"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    cpu:      <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="2" stroke={color} strokeWidth="1.6"/><rect x="9" y="9" width="6" height="6" stroke={color} strokeWidth="1.6"/><path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    home:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M3 10.5L12 3L21 10.5V20a1 1 0 01-1 1H15V16H9V21H4a1 1 0 01-1-1V10.5Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/></svg>,
    zap:      <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M13 2L4.5 13.5H11L10 22L20.5 10.5H14L13 2Z" fill={color}/></svg>,
    sparkles: <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M12 2L13.8 8.2L20 10L13.8 11.8L12 18L10.2 11.8L4 10L10.2 8.2L12 2Z" fill={color}/><path d="M19 16L19.9 18.1L22 19L19.9 19.9L19 22L18.1 19.9L16 19L18.1 18.1L19 16Z" fill={color} opacity="0.7"/></svg>,
    settings: <svg {...s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.6"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" stroke={color} strokeWidth="1.6"/></svg>,
    bell:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    sun:      <svg {...s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" stroke={color} strokeWidth="1.6"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    moon:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79Z" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    sofa:     <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="3" y="10" width="18" height="6" rx="2" stroke={color} strokeWidth="1.5"/><path d="M3 12V10A3 3 0 016 7h12a3 3 0 013 3v2" stroke={color} strokeWidth="1.5"/><line x1="7" y1="16" x2="7" y2="18" stroke={color} strokeWidth="1.5" strokeLinecap="round"/><line x1="17" y1="16" x2="17" y2="18" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    chef:     <svg {...s} viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="11" rx="8" ry="4" stroke={color} strokeWidth="1.5"/><path d="M4 15h16v2H4z" fill={color} opacity="0.2"/><line x1="16" y1="7" x2="18" y2="5" stroke={color} strokeWidth="1.5" strokeLinecap="round"/><line x1="12" y1="7" x2="12" y2="4" stroke={color} strokeWidth="1.5" strokeLinecap="round"/><line x1="8" y1="7" x2="6" y2="5" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    car:      <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M5 17H19V11L16 7H8L5 11V17Z" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/><circle cx="8" cy="17" r="2" stroke={color} strokeWidth="1.5"/><circle cx="16" cy="17" r="2" stroke={color} strokeWidth="1.5"/></svg>,
    laptop:   <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="12" rx="1.5" stroke={color} strokeWidth="1.5"/><path d="M2 18h20" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    leaf:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22L6 21C6.39 19.74 6.9 18.5 7.5 17.37M17 8C17 8 19 11 17 17C14.58 17 12.54 16.38 11 15.5M17 8C12 8 9 11 8 14" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    wave:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M2 12C2 12 4 6 7 6C10 6 10 18 13 18C16 18 16 6 19 6C22 6 22 12 22 12" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/></svg>,
    battery:  <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="2" y="7" width="18" height="10" rx="2" stroke={color} strokeWidth="1.5"/><rect x="20" y="10" width="2" height="4" rx="1" fill={color}/><rect x="4" y="9" width="9" height="6" rx="1" fill={color}/></svg>,
    coin:     <svg {...s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5"/><path d="M12 7v10M9.5 9.5C9.5 8.4 10.6 8 12 8s2.5.4 2.5 1.5c0 2.5-5 2-5 4.5 0 1.1 1.1 2 2.5 2s2.5-.4 2.5-2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    trend:    <svg {...s} viewBox="0 0 24 24" fill="none"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="17 6 23 6 23 12" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    circle:   <svg {...s} viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill={color}/></svg>,
    rupee:    <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M6 3h12M6 8h12M9.5 21l-3.5-13" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M6 8c0 3.3 2.7 6 6 6" stroke={color} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  };
  return icons[name] ?? icons.circle;
}

/* ════════════════════════════════════════════════════════════
   HOOKS
════════════════════════════════════════════════════════════ */
function useMetrics() {
  const [metrics, setMetrics] = useState(MOCK);
  const [history, setHistory] = useState({
    power:   genHistory(1900, 250),
    voltage: genHistory(231, 4),
    current: genHistory(8.2, 1.8),
    pf:      genHistory(0.94, 0.05),
  });

  useEffect(() => {
    const id = setInterval(() => {
      setMetrics(p => {
        const newPower      = parseFloat((p.power + (Math.random() - 0.5) * 50).toFixed(1));
        const newEnergyUsed = parseFloat((p.energy_used + 0.001).toFixed(3));
        const newTotalUsage = parseFloat((p.total_usage + 0.002).toFixed(3));
        return {
          ...p,
          voltage:           parseFloat((p.voltage + (Math.random() - 0.5) * 0.5).toFixed(2)),
          current:           parseFloat((p.current + (Math.random() - 0.5) * 0.3).toFixed(2)),
          power:             newPower,
          power_factor:      parseFloat((Math.min(1, Math.max(0.85, p.power_factor + (Math.random() - 0.5) * 0.008))).toFixed(3)),
          energy_used:       newEnergyUsed,
          total_usage:       newTotalUsage,
          estimated_cost:    kwhToINR(newEnergyUsed),
          monthly_projection: kwhToINR(newTotalUsage),
        };
      });
      setHistory(p => {
        const push = (arr: any[], val: number) => [...arr.slice(1), {
          t: new Date().toLocaleTimeString("en", { hour12: false, hour: "2-digit", minute: "2-digit" }),
          v: val,
        }];
        return {
          power:   push(p.power,   parseFloat((MOCK.power   + (Math.random() - 0.5) * 250).toFixed(1))),
          voltage: push(p.voltage, parseFloat((MOCK.voltage + (Math.random() - 0.5) * 4).toFixed(2))),
          current: push(p.current, parseFloat((MOCK.current + (Math.random() - 0.5) * 1.8).toFixed(2))),
          pf:      push(p.pf,      parseFloat((MOCK.power_factor + (Math.random() - 0.5) * 0.05).toFixed(3))),
        };
      });
    }, 1800);
    return () => clearInterval(id);
  }, []);

  return { metrics, history };
}

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

function useIsMobile(bp = 768) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const fn = () => setV(window.innerWidth <= bp);
    fn();
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, [bp]);
  return v;
}

/* ════════════════════════════════════════════════════════════
   CHART HELPERS
════════════════════════════════════════════════════════════ */
function SafeChart({ children, h }: { children: React.ReactNode; h: number | string }) {
  const mounted = useMounted();
  if (!mounted) return <div style={{ height: h }} />;
  return (
    <div style={{ width: "100%", height: h }}>
      <ResponsiveContainer width="100%" height="100%">{children as any}</ResponsiveContainer>
    </div>
  );
}

function ChartTip({ active, payload, unit = "", T: colors }: any) {
  if (!active || !payload?.length || !colors) return null;
  return (
    <div style={{
      background: colors.overlay, border: `1px solid ${colors.borderLight}`,
      borderRadius: 10, padding: "7px 11px", color: colors.text, fontSize: 11,
      boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
    }}>
      <div style={{ fontWeight: 800, color: colors.brand, fontFamily: "monospace" }}>
        {payload[0].value} {unit}
      </div>
      <div style={{ color: colors.text2, marginTop: 2 }}>{payload[0]?.payload?.t}</div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   SHARED PRIMITIVES — matching energy-page exactly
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

function StatPill({ label, value, unit, sub, color, delta, sparkData, T }: any) {
  return (
    <div style={{
      padding: "14px 16px", borderRadius: 14,
      background: T.card, border: `1px solid ${T.border}`,
      display: "flex", flexDirection: "column", gap: 6,
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: -18, right: -18, width: 80, height: 80,
        borderRadius: "50%", background: `${color}12`,
      }} />
      <div style={{ fontSize: 10, color: T.text2, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
        <span style={{ fontSize: 22, fontWeight: 900, color, fontFamily: "'DM Mono', monospace" }}>{value}</span>
        {unit && <span style={{ fontSize: 12, color: T.text2 }}>{unit}</span>}
      </div>
      {delta !== undefined && (
        <span style={{ fontSize: 11, fontWeight: 700, color: delta >= 0 ? "#10b981" : "#f43f5e", fontFamily: "monospace" }}>
          {delta >= 0 ? "↑" : "↓"} {Math.abs(delta)}%
        </span>
      )}
      {sub && !delta && <div style={{ fontSize: 11, color: T.text2 }}>{sub}</div>}
      {sparkData && (
        <SafeChart h={36}>
          <AreaChart data={sparkData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`sg-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.28} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#sg-${label})`} dot={false} />
          </AreaChart>
        </SafeChart>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   GAUGES
════════════════════════════════════════════════════════════ */
function PFGauge({ value, T }: { value: number; T: any }) {
  const pct = Math.round(value * 100);
  const color = pct > 90 ? T.green : pct > 75 ? T.accent : T.rose;
  return (
    <Card T={T} style={{ padding: 20, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <SectionLabel title="Power Factor" sub="Grid quality index" T={T} />
      <div style={{ position: "relative", width: 120, height: 120 }}>
        <SafeChart h={120}>
          <PieChart>
            <Pie data={[{ v: pct }, { v: 100 - pct }]} cx="50%" cy="50%"
              innerRadius={40} outerRadius={54} startAngle={220} endAngle={-40} dataKey="v" strokeWidth={0}>
              <Cell fill={color} />
              <Cell fill={T.border} />
            </Pie>
          </PieChart>
        </SafeChart>
        <div style={{
          position: "absolute", inset: 0, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", pointerEvents: "none",
        }}>
          <span style={{ fontSize: 20, fontWeight: 900, fontFamily: "'DM Mono', monospace", color }}>{value.toFixed(2)}</span>
          <span style={{ fontSize: 9, color: T.text3, letterSpacing: "0.1em", textTransform: "uppercase" }}>PF</span>
        </div>
      </div>
      <div style={{
        fontSize: 11, fontWeight: 700, padding: "3px 12px", borderRadius: 20,
        background: `${color}18`, color, border: `1px solid ${color}30`,
      }}>
        {pct > 90 ? "Excellent" : pct > 75 ? "Good" : "Poor"}
      </div>
    </Card>
  );
}

function FreqGauge({ value, T }: { value: number; T: any }) {
  const safe = Math.abs(value - 50) < 0.1;
  const color = safe ? T.green : T.rose;
  const radialVal = Math.min(100, Math.abs(value - 50) * 400 + 50);
  return (
    <Card T={T} style={{ padding: 20, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <SectionLabel title="Grid Frequency" sub="Nominal 50 Hz" T={T} />
      <div style={{ position: "relative", width: 120, height: 120 }}>
        <SafeChart h={120}>
          <RadialBarChart cx="50%" cy="50%" innerRadius={34} outerRadius={56}
            data={[{ v: radialVal }]} startAngle={90} endAngle={-270}>
            <RadialBar dataKey="v" cornerRadius={6} fill={color} background={{ fill: T.border }} />
          </RadialBarChart>
        </SafeChart>
        <div style={{
          position: "absolute", inset: 0, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", pointerEvents: "none",
        }}>
          <span style={{ fontSize: 20, fontWeight: 900, fontFamily: "'DM Mono', monospace", color }}>{value.toFixed(2)}</span>
          <span style={{ fontSize: 9, color: T.text3, letterSpacing: "0.1em", textTransform: "uppercase" }}>Hz</span>
        </div>
      </div>
      <div style={{
        fontSize: 11, fontWeight: 700, padding: "3px 12px", borderRadius: 20,
        background: `${color}18`, color, border: `1px solid ${color}30`,
      }}>
        {safe ? "Stable" : "Unstable"}
      </div>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   ZONE CARD
════════════════════════════════════════════════════════════ */
function ZoneCard({ zone, index, T }: { zone: any; index: number; T: any }) {
  const pct = Math.min(100, zone.usage / 15);
  const zoneKwh = ZONE_KWH[zone.name] ?? 0;
  const zoneCost = kwhToINR(zoneKwh);
  const isFree = zoneCost === 0;

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "10px 16px",
      borderTop: `1px solid ${T.border}`,
      background: index % 2 === 0 ? "transparent" : T.cardAlt,
    }}>
      <div style={{
        width: 28, height: 28, borderRadius: 8, flexShrink: 0,
        background: `${zone.color}18`, border: `1px solid ${zone.color}30`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 11, fontWeight: 900, color: zone.color,
      }}>
        <Icon name={zone.icon} size={13} color={zone.color} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: T.text }}>{zone.name}</span>
          <span style={{ fontSize: 10, color: T.text2 }}>{zone.devices} devices</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ flex: 1, height: 5, background: T.border, borderRadius: 3, maxWidth: 100 }}>
            <div style={{ width: `${pct}%`, height: "100%", borderRadius: 3, background: zone.color, transition: "width 0.6s ease" }} />
          </div>
          <span style={{ fontSize: 11, color: T.text2 }}>{zone.usage} W</span>
        </div>
      </div>

      {/* Monthly INR cost for this zone */}
      <div style={{
        fontSize: 11, fontWeight: 800, fontFamily: "'DM Mono', monospace",
        color: isFree ? T.green : zone.color,
        flexShrink: 0, minWidth: 44, textAlign: "right",
      }}>
        {isFree ? "Free" : fmtINR(zoneCost)}
      </div>

      {/* live pulse */}
      <div style={{ position: "relative", width: 8, height: 8, flexShrink: 0 }}>
        <div style={{
          position: "absolute", inset: 0, borderRadius: "50%",
          background: zone.color, opacity: 0.35,
          animation: "ping 1.8s cubic-bezier(0,0,0.2,1) infinite",
        }} />
        <div style={{ position: "relative", width: 8, height: 8, borderRadius: "50%", background: zone.color }} />
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   SMART TIPS
════════════════════════════════════════════════════════════ */
function SmartTips({ T }: { T: any }) {
  return (
    <Card T={T} style={{ overflow: "hidden" }}>
      <div style={{ padding: "16px 16px 10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <SectionLabel title="Smart Insights" sub="AI-powered recommendations" T={T} />
        <div style={{
          padding: "3px 10px", borderRadius: 20, background: T.brandDim,
          border: `1px solid ${T.brand}30`, color: T.brand, fontSize: 10, fontWeight: 700,
        }}>4 new</div>
      </div>

      {TIPS.map((tip, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "flex-start", gap: 12,
          padding: "10px 16px",
          borderTop: `1px solid ${T.border}`,
          background: i % 2 === 0 ? "transparent" : T.cardAlt,
          cursor: "pointer", transition: "opacity 0.15s",
        }}
          onMouseEnter={e => (e.currentTarget.style.opacity = "0.75")}
          onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
        >
          <div style={{
            width: 28, height: 28, borderRadius: 8, flexShrink: 0,
            background: `${tip.color}18`, border: `1px solid ${tip.color}30`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Icon name={tip.icon} size={13} color={tip.color} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: tip.color, marginBottom: 2 }}>{tip.title}</div>
            <div style={{ fontSize: 11, color: T.text2, lineHeight: 1.45 }}>{tip.desc}</div>
          </div>
          <div style={{ fontWeight: 800, fontFamily: "'DM Mono', monospace", fontSize: 12, color: T.green, flexShrink: 0 }}>
            {tip.saving}/mo
          </div>
        </div>
      ))}
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   COST CHART CARD — now in INR with Delhi slab logic
════════════════════════════════════════════════════════════ */
function CostChartCard({ projected, T, isMobile }: { projected: number; T: any; isMobile: boolean }) {
  const now = new Date().getMonth();

  // Historical monthly usage: some months within 200-unit free slab, some above
  const HIST_KWH = [188, 210, 195, 225, 240, 260, 280, 175, 220, 195, 210, 312.7];
  const data = MONTHS_SHORT.map((label, i) => ({
    label,
    actual: i < now
      ? kwhToINR(HIST_KWH[i] ?? 200 + Math.random() * 80)
      : i === now
      ? projected
      : null,
    proj: i >= now
      ? kwhToINR((HIST_KWH[i] ?? 220) * (0.85 + Math.random() * 0.3))
      : null,
  }));

  // Derived summary stats in INR
  const ytdMonths = HIST_KWH.slice(0, now);
  const ytdTotal  = ytdMonths.reduce((s, k) => s + kwhToINR(k), 0);
  const avgPerMonth = ytdMonths.length > 0 ? Math.round(ytdTotal / ytdMonths.length) : 0;

  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Cost Analytics" sub={`Delhi slab · First ${DELHI_FREE_UNITS} units free · ₹${DELHI_RATE_INR}/unit after`} T={T} />
        <div style={{
          padding: "4px 12px", borderRadius: 20, background: T.brandDim,
          border: `1px solid ${T.brand}30`,
          color: projected === 0 ? T.green : T.accent,
          fontSize: 13, fontWeight: 800, fontFamily: "'DM Mono', monospace",
        }}>
          {projected === 0 ? "₹0 Free" : fmtINRFull(projected)}
        </div>
      </div>

      <div style={{ display: "flex", gap: 20, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { label: "This Month",   value: projected === 0 ? "₹0 Free" : fmtINRFull(projected), color: projected === 0 ? T.green : T.accent },
          { label: "Avg/Month",    value: fmtINR(avgPerMonth),                                  color: T.blue  },
          { label: "YTD Total",    value: fmtINR(ytdTotal),                                     color: T.text  },
        ].map(item => (
          <div key={item.label}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
              <span style={{ fontSize: 18, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace" }}>{item.value}</span>
            </div>
            <div style={{ fontSize: 11, color: T.text2 }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Free slab progress */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
          <span style={{ fontSize: 11, color: T.text2 }}>Free slab used this month</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: T.green, fontFamily: "monospace" }}>
            {Math.min(MOCK.total_usage, DELHI_FREE_UNITS).toFixed(1)} / {DELHI_FREE_UNITS} kWh
          </span>
        </div>
        <div style={{ height: 6, borderRadius: 3, background: T.border }}>
          <div style={{
            width: `${Math.min(100, (MOCK.total_usage / DELHI_FREE_UNITS) * 100).toFixed(1)}%`,
            height: "100%", borderRadius: 3,
            background: MOCK.total_usage >= DELHI_FREE_UNITS
              ? `linear-gradient(90deg,${T.green},${T.accent})`
              : T.green,
            transition: "width 0.6s",
          }} />
        </div>
        {MOCK.total_usage > DELHI_FREE_UNITS && (
          <div style={{ fontSize: 10, color: T.accent, marginTop: 3 }}>
            {(MOCK.total_usage - DELHI_FREE_UNITS).toFixed(1)} kWh beyond free slab · billed @ ₹{DELHI_RATE_INR}/unit
          </div>
        )}
      </div>

      <SafeChart h={isMobile ? 130 : 160}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: -22, bottom: 0 }} barGap={2}>
          <defs>
            <linearGradient id="barA" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.brand} stopOpacity={1} />
              <stop offset="100%" stopColor={T.brand} stopOpacity={0.5} />
            </linearGradient>
            <linearGradient id="barP" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.violet} stopOpacity={0.65} />
              <stop offset="100%" stopColor={T.violet} stopOpacity={0.2} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false}
            tickFormatter={(v: number) => v === 0 ? "₹0" : `₹${v}`} />
          <Tooltip
            contentStyle={{ background: T.overlay, border: `1px solid ${T.borderLight}`, borderRadius: 10, color: T.text, fontSize: 11 }}
            formatter={(v: number) => [v === 0 ? "₹0 (Free slab)" : fmtINRFull(v), ""]}
          />
          <Bar dataKey="actual" name="Actual ₹"   fill="url(#barA)" radius={[4,4,0,0]} maxBarSize={14} />
          <Bar dataKey="proj"   name="Forecast ₹" fill="url(#barP)" radius={[4,4,0,0]} maxBarSize={14} />
          <Legend wrapperStyle={{ color: T.text2, fontSize: 10, paddingTop: 8 }} />
        </BarChart>
      </SafeChart>

      <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
        {[{ label: "Actual", color: T.brand }, { label: "Forecast", color: T.violet }].map(l => (
          <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 20, height: 3, borderRadius: 2, background: l.color }} />
            <span style={{ fontSize: 11, color: T.text2 }}>{l.label}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   REAL-TIME POWER CHART CARD
════════════════════════════════════════════════════════════ */
function PowerChartCard({ history, current, T, isMobile }: { history: any[]; current: number; T: any; isMobile: boolean }) {
  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Real-time Power" sub="Live consumption · updates every 1.8s" T={T} />
        <div style={{
          padding: "4px 12px", borderRadius: 20, background: T.brandDim,
          border: `1px solid ${T.brand}30`, color: T.brand, fontSize: 13, fontWeight: 800, fontFamily: "'DM Mono', monospace",
        }}>{current} W</div>
      </div>

      <div style={{ display: "flex", gap: 20, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { label: "Current", value: String(current), unit: "W",   color: T.brand },
          { label: "Peak",    value: "2,184",          unit: "W",   color: T.rose  },
          { label: "Avg",     value: "1,720",          unit: "W",   color: T.text  },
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

      <SafeChart h={isMobile ? 130 : 170}>
        <AreaChart data={history} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
          <defs>
            <linearGradient id="gPow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.brand} stopOpacity={0.3} />
              <stop offset="100%" stopColor={T.brand} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} interval={5} />
          <YAxis tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip content={(p: any) => <ChartTip {...p} unit="W" T={T} />} />
          <Area type="monotone" dataKey="v" stroke={T.brand} strokeWidth={2} fill="url(#gPow)" dot={false} />
        </AreaChart>
      </SafeChart>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   VOLTAGE STABILITY CARD
════════════════════════════════════════════════════════════ */
function VoltageCard({ history, current, T, isMobile }: { history: any[]; current: number; T: any; isMobile: boolean }) {
  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Voltage Stability" sub="Nominal 230V reference" T={T} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
          <span style={{ fontSize: 20, fontWeight: 900, color: T.accent, fontFamily: "'DM Mono', monospace" }}>{current}</span>
          <span style={{ fontSize: 12, color: T.accent }}>V</span>
        </div>
      </div>

      <SafeChart h={isMobile ? 110 : 150}>
        <LineChart data={history} margin={{ top: 8, right: 4, left: -26, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} interval={5} />
          <YAxis domain={["auto","auto"]} tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip content={(p: any) => <ChartTip {...p} unit="V" T={T} />} />
          <Line type="monotone" dataKey="v"         stroke={T.accent} strokeWidth={2}   dot={false} />
          <Line type="monotone" dataKey={() => 230} stroke={T.border} strokeWidth={1.5} strokeDasharray="6 4" dot={false} />
        </LineChart>
      </SafeChart>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   CURRENT & PF OVERLAY CARD
════════════════════════════════════════════════════════════ */
function CurrentPFCard({ histCurrent, histPF, current, T, isMobile }: { histCurrent: any[]; histPF: any[]; current: number; T: any; isMobile: boolean }) {
  const merged = histCurrent.map((d, i) => ({ ...d, pf: histPF[i]?.v }));
  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Current & Power Factor" sub="Dual axis overlay" T={T} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
          <span style={{ fontSize: 20, fontWeight: 900, color: T.violet, fontFamily: "'DM Mono', monospace" }}>{current}</span>
          <span style={{ fontSize: 12, color: T.violet }}>A</span>
        </div>
      </div>

      <SafeChart h={isMobile ? 110 : 150}>
        <LineChart data={merged} margin={{ top: 8, right: 4, left: -26, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} interval={5} />
          <YAxis yAxisId="l" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="r" orientation="right" domain={[0.8, 1]} tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ background: T.overlay, border: `1px solid ${T.borderLight}`, borderRadius: 10, color: T.text, fontSize: 11 }} />
          <Line yAxisId="l" type="monotone" dataKey="v"  name="Current (A)"  stroke={T.violet} strokeWidth={2}   dot={false} />
          <Line yAxisId="r" type="monotone" dataKey="pf" name="Power Factor" stroke={T.rose}   strokeWidth={1.5} dot={false} strokeDasharray="5 3" />
          <Legend wrapperStyle={{ color: T.text2, fontSize: 10, paddingTop: 6 }} />
        </LineChart>
      </SafeChart>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   ACTIVE ZONES CARD
════════════════════════════════════════════════════════════ */
function ActiveZones({ T, expanded, onToggle }: { T: any; expanded: boolean; onToggle: () => void }) {
  const list = expanded ? ZONES : ZONES.slice(0, 4);
  return (
    <Card T={T} style={{ overflow: "hidden" }}>
      <div style={{ padding: "16px 16px 10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <SectionLabel title="Active Zones" sub={`Showing ${list.length} of ${ZONES.length} zones`} T={T} />
        <div style={{
          padding: "3px 10px", borderRadius: 20, background: T.brandDim,
          border: `1px solid ${T.brand}30`, color: T.brand, fontSize: 10, fontWeight: 700,
        }}>{ZONES.length} zones</div>
      </div>

      {list.map((zone, i) => (
        <ZoneCard key={zone.name} zone={zone} index={i} T={T} />
      ))}

      <div style={{ padding: 12 }}>
        <button onClick={onToggle} style={{
          width: "100%", padding: "9px", borderRadius: 10,
          border: `1px solid ${T.border}`, cursor: "pointer",
          background: "transparent", color: T.text2,
          fontSize: 12, fontWeight: 700, fontFamily: "inherit",
          transition: "background 0.15s",
        }}
          onMouseEnter={e => (e.currentTarget.style.background = T.surface)}
          onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
        >
          {expanded ? "Show less ↑" : `Show all ${ZONES.length} zones ↓`}
        </button>
      </div>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   PAGE HEADER
════════════════════════════════════════════════════════════ */
function PageHeader({ T, isMobile }: { T: any; isMobile: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: isMobile ? 14 : 20, flexWrap: "wrap", gap: 8 }}>
      <div>
        <div style={{ fontSize: isMobile ? 18 : 22, fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>Dashboard</div>
        <div style={{ fontSize: isMobile ? 11 : 12, color: T.text2, marginTop: 3, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span>Live monitoring · {new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: T.accent, fontWeight: 700 }}>
            <Icon name="rupee" size={11} color={T.accent} />
            Delhi · ₹{DELHI_RATE_INR}/unit · {DELHI_FREE_UNITS} units free
          </span>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "5px 10px", borderRadius: 8,
          background: T.surface, border: `1px solid ${T.border}`,
          fontSize: 11, color: T.green, fontWeight: 700,
        }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: T.green, animation: "pulse-dot 2s infinite" }} />
          Live
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   MAIN PAGE EXPORT
════════════════════════════════════════════════════════════ */
export default function KiraDashboard() {
  const { T = DARK } = useTheme();
  const { metrics: m, history: h } = useMetrics();
  const isMobile = useIsMobile(768);
  const [zonesExpanded, setZonesExpanded] = useState(false);

  return (
    <div style={{
      minHeight: "100vh",
      background: T.bg,
      color: T.text,
      fontFamily: "'DM Sans', system-ui, -apple-system, 'Helvetica Neue', Arial",
      transition: "background 0.3s, color 0.3s",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,700;0,9..40,800;0,9..40,900&family=DM+Mono:wght@400;500;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 99px; }
        ::-webkit-scrollbar-track { background: transparent; }
        button { font-family: inherit; }
        @keyframes ping       { 75%,100% { transform: scale(2.2); opacity: 0; } }
        @keyframes pulse-dot  { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        @keyframes fadeUp     { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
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

        <PageHeader T={T} isMobile={isMobile} />

        {isMobile ? (
          /* ══════════ MOBILE ══════════ */
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Scrollable stat pills */}
            <div className="stat-scroll fu">
              {[
                { label: "Voltage",    value: String(m.voltage),      unit: "V",   color: T.brand,  delta: -0.3, sparkData: h.voltage },
                { label: "Current",    value: String(m.current),      unit: "A",   color: T.accent, delta: 1.2,  sparkData: h.current },
                { label: "Power",      value: String(m.power),        unit: "W",   color: T.violet, delta: 4.1,  sparkData: h.power   },
                { label: "Energy",     value: String(m.energy_used),  unit: "kWh", color: T.green,  sparkData: h.pf },
                { label: "Cost Today", value: m.estimated_cost === 0 ? "₹0 Free" : fmtINR(m.estimated_cost), color: m.estimated_cost === 0 ? T.green : T.accent },
                { label: "Monthly Est",value: m.monthly_projection === 0 ? "₹0 Free" : fmtINR(m.monthly_projection), color: m.monthly_projection === 0 ? T.green : T.blue },
              ].map(item => (
                <div key={item.label} style={{
                  flexShrink: 0, width: 130,
                  padding: "12px 14px", borderRadius: 14,
                  background: T.card, border: `1px solid ${T.border}`,
                  position: "relative", overflow: "hidden",
                }}>
                  <div style={{
                    position: "absolute", top: -14, right: -14, width: 56, height: 56,
                    borderRadius: "50%", background: `${item.color}10`,
                  }} />
                  <div style={{ fontSize: 10, color: T.text2, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 5 }}>{item.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>
                    {item.value}
                    {(item as any).unit && <span style={{ fontSize: 11, color: T.text2, marginLeft: 3, fontWeight: 600 }}>{(item as any).unit}</span>}
                  </div>
                  {(item as any).delta !== undefined && (
                    <div style={{ fontSize: 10, fontWeight: 700, color: ((item as any).delta ?? 0) >= 0 ? T.green : T.rose, marginTop: 4, fontFamily: "monospace" }}>
                      {((item as any).delta ?? 0) >= 0 ? "↑" : "↓"} {Math.abs((item as any).delta ?? 0)}%
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="fu1"><PowerChartCard history={h.power}   current={m.power}   T={T} isMobile /></div>
            <div className="fu2"><VoltageCard    history={h.voltage} current={m.voltage} T={T} isMobile /></div>
            <div className="fu2"><CurrentPFCard  histCurrent={h.current} histPF={h.pf} current={m.current} T={T} isMobile /></div>

            <div className="fu3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <FreqGauge value={m.frequency}    T={T} />
              <PFGauge   value={m.power_factor} T={T} />
            </div>

            <div className="fu3"><CostChartCard projected={m.monthly_projection} T={T} isMobile /></div>
            <div className="fu4"><ActiveZones T={T} expanded={zonesExpanded} onToggle={() => setZonesExpanded(e => !e)} /></div>
            <div className="fu4"><SmartTips T={T} /></div>
          </div>
        ) : (
          /* ══════════ DESKTOP ══════════ */
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Stat pills row — Cost Today + Monthly Est in INR */}
            <section className="fu" style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 12 }}>
              <StatPill label="Voltage"     value={m.voltage}     unit="V"   color={T.brand}  delta={-0.3} sparkData={h.voltage} T={T} />
              <StatPill label="Current"     value={m.current}     unit="A"   color={T.accent} delta={1.2}  sparkData={h.current} T={T} />
              <StatPill label="Power"       value={m.power}       unit="W"   color={T.violet} delta={4.1}  sparkData={h.power}   T={T} />
              <StatPill label="Energy"      value={m.energy_used} unit="kWh" color={T.green}  sub="Today"  sparkData={h.pf}      T={T} />
              <StatPill
                label="Cost Today"
                value={m.estimated_cost === 0 ? "₹0" : fmtINR(m.estimated_cost)}
                color={m.estimated_cost === 0 ? T.green : T.accent}
                sub={m.estimated_cost === 0 ? "Free slab" : "Estimated INR"}
                T={T}
              />
              <StatPill
                label="Monthly Est."
                value={m.monthly_projection === 0 ? "₹0" : fmtINR(m.monthly_projection)}
                color={m.monthly_projection === 0 ? T.green : T.blue}
                sub={m.monthly_projection === 0 ? `Within ${DELHI_FREE_UNITS} units` : `₹${DELHI_RATE_INR}/unit after ${DELHI_FREE_UNITS} free`}
                T={T}
              />
            </section>

            {/* Row 2: Power chart + Cost chart */}
            <section className="fu1" style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: 20 }}>
              <PowerChartCard history={h.power} current={m.power} T={T} isMobile={false} />
              <CostChartCard  projected={m.monthly_projection}    T={T} isMobile={false} />
            </section>

            {/* Row 3: Voltage + Current/PF */}
            <section className="fu2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <VoltageCard   history={h.voltage} current={m.voltage} T={T} isMobile={false} />
              <CurrentPFCard histCurrent={h.current} histPF={h.pf} current={m.current} T={T} isMobile={false} />
            </section>

            {/* Row 4: Gauges + Zones + Tips */}
            <section className="fu3" style={{ display: "grid", gridTemplateColumns: "200px 200px 1fr 360px", gap: 20 }}>
              <FreqGauge value={m.frequency}    T={T} />
              <PFGauge   value={m.power_factor} T={T} />
              <ActiveZones T={T} expanded={zonesExpanded} onToggle={() => setZonesExpanded(e => !e)} />
              <SmartTips T={T} />
            </section>

          </div>
        )}
      </main>
    </div>
  );
}