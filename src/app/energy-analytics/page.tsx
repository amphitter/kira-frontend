"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { useTheme } from "@/context/ThemeContext";

/* ─────────────────────────────────────────────
   DESIGN TOKENS
───────────────────────────────────────────── */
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

/* ─────────────────────────────────────────────
   DEMO DATA
───────────────────────────────────────────── */
const HOURS = Array.from({ length: 25 }, (_, i) => `${String(i).padStart(2,"0")}:00`);

const ELEC_DATA = HOURS.map((t, i) => ({
  t,
  imported: i < 6 ? 0.08 + Math.random()*0.06 : i < 9 ? 0.3 + Math.random()*0.6 : i < 13 ? 0.15 + Math.random()*0.3 : i < 20 ? 0.2 + Math.random()*0.9 : 0.1 + Math.random()*0.2,
  exported: (i >= 10 && i <= 16) ? 0.25 + Math.random()*0.55 : 0,
}));

const SOLAR_DATA = HOURS.map((t, i) => ({
  t,
  v: i >= 7 && i <= 19 ? Math.max(0, Math.sin((i-7)*Math.PI/12)*2.4 + (Math.random()-0.5)*0.25) : 0,
}));

const TARIFF_VALS = [8,8,8,8,8,8,12,18,25,28,30,32,28,22,20,22,28,35,38,35,28,20,15,10,8];
const TARIFF_DATA = TARIFF_VALS.map((v, i) => ({
  t: String(i),
  v,
  color: v > 30 ? "#ef4444" : v > 22 ? "#f59e0b" : "#22c55e",
  isHighlight: i === 17,
}));

const CONSUMERS = [
  { name: "Washing Machine", kwh: 2.1, pct: 26, cost: 0.44, color: "#FF7A00", icon: "W" },
  { name: "Dishwasher", kwh: 1.9, pct: 24, cost: 0.38, color: "#F59E0B", icon: "D" },
  { name: "Kettle", kwh: 1.5, pct: 19, cost: 0.32, color: "#10b981", icon: "K" },
  { name: "EV Charger", kwh: 1.2, pct: 15, cost: 0.26, color: "#3b82f6", icon: "E" },
  { name: "HVAC", kwh: 0.9, pct: 11, cost: 0.19, color: "#8b5cf6", icon: "H" },
];

const PERIOD_TABS = ["Today", "Week", "Month", "Year"];

/* ─────────────────────────────────────────────
   HOOKS
───────────────────────────────────────────── */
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
function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/* ─────────────────────────────────────────────
   RESPONSIVE CHART WRAPPER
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
function ChartTip({ active, payload, T, unit = "kWh" }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: T.overlay, border: `1px solid ${T.borderLight}`, borderRadius: 10,
      padding: "7px 11px", fontSize: 11, color: T.text,
      boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
    }}>
      <div style={{ fontWeight: 800, color: T.brand, fontFamily: "monospace" }}>
        {payload[0].value?.toFixed?.(2) ?? payload[0].value} {unit}
      </div>
      <div style={{ color: T.text2, marginTop: 2 }}>{payload[0]?.payload?.t}</div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   CUSTOM TARIFF BAR
───────────────────────────────────────────── */
function TariffBar(props: any) {
  const { x, y, width, height, payload } = props;
  const color = payload?.color || "#22c55e";
  return (
    <g>
      {payload?.isHighlight && (
        <>
          <circle cx={x + width / 2} cy={y - 10} r={9} fill={color} opacity={0.9} />
          <text x={x + width / 2} y={y - 6} textAnchor="middle" fontSize="8" fill="#fff" fontWeight="800">
            {payload?.v}
          </text>
        </>
      )}
      <rect x={x + 1} y={y} width={Math.max(width - 2, 1)} height={height} rx={3} fill={color} opacity={0.88} />
    </g>
  );
}

/* ─────────────────────────────────────────────
   3D HOME ILLUSTRATION — REMOVED (user will add manually)
───────────────────────────────────────────── */
function Home3D({ T, solar, battery }: { T: any; solar: string; battery: number }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 80);
    return () => clearInterval(id);
  }, []);

  // animated energy particles
  const particles = Array.from({ length: 5 }, (_, i) => ({
    id: i,
    offset: (tick * 2 + i * 22) % 100,
  }));

  const isDark = T.bg === DARK.bg;
  const skyTop = isDark ? "#0B1628" : "#C8E8FF";
  const skyBot = isDark ? "#111E33" : "#E8F4FF";
  const groundCol = isDark ? "#0D1A14" : "#D4EDDA";
  const houseFront = isDark ? "#1A2840" : "#FFFFFF";
  const houseShade = isDark ? "#131E30" : "#EEF2F8";
  const roofCol = isDark ? "#0F1C2E" : "#334155";
  const windowGlow = isDark ? "#FFD580" : "#FEF3C7";
  const solarPanel = isDark ? "#1E3A5F" : "#1E40AF";
  const grassCol = isDark ? "#0D2011" : "#BBE0C4";

  return (
    <div style={{ position: "relative", width: "100%", height: 220, marginBottom: 8, borderRadius: 16, overflow: "hidden" }}>
      <svg width="100%" height="220" viewBox="0 0 420 220" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBot} />
          </linearGradient>
          <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={grassCol} />
            <stop offset="100%" stopColor={groundCol} />
          </linearGradient>
          <linearGradient id="roofGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={roofCol} />
            <stop offset="100%" stopColor={isDark ? "#182335" : "#475569"} />
          </linearGradient>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FCD34D" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="softglow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Sky */}
        <rect width="420" height="220" fill="url(#sky)" />

        {/* Stars (dark only) */}
        {isDark && [
          [40,20],[80,12],[130,8],[200,15],[270,6],[320,18],[370,10],[410,22],
          [60,35],[160,28],[240,32],[300,25],[350,30],
        ].map(([cx,cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={1} fill="#fff" opacity={0.4 + (i%3)*0.2} />
        ))}

        {/* Sun / Moon */}
        {!isDark ? (
          <>
            <circle cx="350" cy="35" r="28" fill="url(#sunGlow)" />
            <circle cx="350" cy="35" r="16" fill="#FCD34D" opacity={0.9} />
          </>
        ) : (
          <circle cx="360" cy="30" r="13" fill="#E2E8F0" opacity={0.18} />
        )}

        {/* Ground */}
        <ellipse cx="210" cy="210" rx="250" ry="40" fill="url(#ground)" />
        <rect x="0" y="195" width="420" height="30" fill={groundCol} />

        {/* Trees */}
        {[[50, 150], [370, 145], [30, 160], [390, 158]].map(([tx, ty], i) => (
          <g key={i}>
            <rect x={tx - 4} y={ty + 16} width={8} height={20} rx={2} fill={isDark ? "#0A1A0F" : "#5C4033"} />
            <circle cx={tx} cy={ty} r={18 - i * 2} fill={isDark ? "#0D2012" : "#166534"} opacity={0.85} />
            <circle cx={tx - 5} cy={ty + 6} r={12} fill={isDark ? "#0F2A18" : "#15803d"} opacity={0.7} />
          </g>
        ))}

        {/* House shadow */}
        <ellipse cx="213" cy="197" rx="115" ry="8" fill="rgba(0,0,0,0.15)" />

        {/* House — 3D isometric style */}
        {/* Left side wall */}
        <polygon points="115,195 115,135 170,110 170,165" fill={houseShade} />
        {/* Front wall */}
        <polygon points="170,165 170,110 310,110 310,165" fill={houseFront} />
        {/* Right side wall */}
        <polygon points="310,165 310,110 355,135 355,192" fill={houseShade} />
        {/* Roof left */}
        <polygon points="110,138 170,108 245,80 185,110" fill="url(#roofGrad)" />
        {/* Roof right */}
        <polygon points="310,108 358,132 296,108 245,80" fill={isDark ? "#0D1828" : "#3f5268"} />
        {/* Roof ridge line */}
        <line x1="245" y1="80" x2="170" y2="108" stroke={isDark ? "#1E3050" : "#64748b"} strokeWidth="1.5" />
        <line x1="245" y1="80" x2="310" y2="108" stroke={isDark ? "#1A2A44" : "#64748b"} strokeWidth="1" />

        {/* Solar panels on roof */}
        {[[180,112],[205,102],[230,93],[190,120],[215,110]].map(([px,py], i) => (
          <g key={i}>
            <rect x={px} y={py} width={22} height={14} rx={1} fill={solarPanel} stroke={isDark ? "#2563EB33" : "#1e40af55"} strokeWidth={1} transform={`rotate(-26,${px+11},${py+7})`} />
            <line x1={px} y1={py+7} x2={px+22} y2={py+7} stroke={isDark ? "#1d4ed844" : "#1e40af33"} strokeWidth={0.8} transform={`rotate(-26,${px+11},${py+7})`} />
            <rect x={px} y={py} width={22} height={14} rx={1} fill="#3b82f6" opacity={0.08 + Math.sin(tick/12 + i)*0.04} transform={`rotate(-26,${px+11},${py+7})`} />
          </g>
        ))}

        {/* Windows */}
        {[[185,128],[240,128]].map(([wx,wy], i) => (
          <g key={i}>
            <rect x={wx} y={wy} width={30} height={24} rx={3} fill={windowGlow} opacity={0.85} />
            <rect x={wx} y={wy} width={30} height={24} rx={3} fill="none" stroke={isDark ? "#334155" : "#CBD5E1"} strokeWidth={1.5} />
            <line x1={wx+15} y1={wy} x2={wx+15} y2={wy+24} stroke={isDark ? "#334155" : "#CBD5E1"} strokeWidth={1} />
            <line x1={wx} y1={wy+12} x2={wx+30} y2={wy+12} stroke={isDark ? "#334155" : "#CBD5E1"} strokeWidth={1} />
            {isDark && <rect x={wx} y={wy} width={30} height={24} rx={3} fill="#FCD34D" opacity={0.04 + Math.sin(tick/20 + i*1.2)*0.03} />}
          </g>
        ))}

        {/* Door */}
        <rect x={225} y={155} width={28} height={40} rx={3} fill={isDark ? "#0E1E30" : "#94A3B8"} />
        <circle cx={249} cy={175} r={2.5} fill={isDark ? "#334155" : "#64748b"} />

        {/* Garage / side detail */}
        <rect x={116} y={155} width={46} height={38} rx={2} fill={isDark ? "#101C2D" : "#E2E8F0"} />
        <line x1={116} y1={168} x2={162} y2={168} stroke={isDark ? "#1A2A40" : "#CBD5E1"} strokeWidth={1.2} />
        <line x1={116} y1={178} x2={162} y2={178} stroke={isDark ? "#1A2A40" : "#CBD5E1"} strokeWidth={1.2} />
        <line x1={139} y1={155} x2={139} y2={193} stroke={isDark ? "#1A2A40" : "#CBD5E1"} strokeWidth={1} />

        {/* Battery unit next to house */}
        <rect x={315} y={152} width={24} height={38} rx={3} fill={isDark ? "#0E1C2C" : "#E2E8F0"} stroke={isDark ? "#1A2D44" : "#CBD5E1"} strokeWidth={1} />
        <rect x={321} y={149} width={12} height={4} rx={2} fill={isDark ? "#1A2D44" : "#94A3B8"} />
        <rect x={317} y={172} width={20} height={(38 - 20) * (battery / 100) + 2} rx={2} fill="#10b981" opacity={0.8} style={{ transition: "all 0.5s" }} />
        <text x={327} y={167} textAnchor="middle" fontSize="7" fill={isDark ? "#4B6180" : "#64748b"} fontWeight="700">{battery}%</text>

        {/* Energy flow particles (solar → house) */}
        {particles.map(p => {
          const t = p.offset / 100;
          const sx = 210, sy = 95;
          const ex = 240, ey = 152;
          const x = sx + (ex - sx) * t;
          const y = sy + (ey - sy) * t;
          return (
            <circle key={p.id} cx={x} cy={y} r={3} fill="#F59E0B" opacity={Math.sin(t * Math.PI) * 0.9} filter="url(#glow)" />
          );
        })}

        {/* Live solar watt badge */}
        <rect x="148" y="58" width="64" height="22" rx="11" fill={isDark ? "rgba(245,158,11,0.15)" : "rgba(245,158,11,0.12)"} />
        <text x="180" y="73" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#F59E0B">{solar} W ☀</text>

        {/* Grid connection line */}
        <line x1="25" y1="175" x2="115" y2="175" stroke={isDark ? "#1E3A5F" : "#CBD5E1"} strokeWidth="2" strokeDasharray="5,4" />
        <circle cx="25" cy="175" r="6" fill={isDark ? "#0E1C2C" : "#E2E8F0"} stroke={isDark ? "#1E3A5F" : "#94A3B8"} strokeWidth={1.5} />
        <text x="25" y="170" textAnchor="middle" fontSize="7" fill={T.text2}>Grid</text>
      </svg>

      {/* Glassmorphism live stats overlay */}
      <div style={{
        position: "absolute", bottom: 10, left: 10, right: 10,
        display: "flex", gap: 8,
      }}>
        {[
          { label: "Solar", value: `${solar}W`, color: "#F59E0B" },
          { label: "Battery", value: `${battery}%`, color: "#10b981" },
          { label: "Grid", value: "467W", color: "#3b82f6" },
        ].map(item => (
          <div key={item.label} style={{
            flex: 1, borderRadius: 10,
            background: T.glassBg,
            backdropFilter: "blur(12px)",
            border: `1px solid ${T.borderLight}`,
            padding: "6px 8px",
            textAlign: "center",
          }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace" }}>{item.value}</div>
            <div style={{ fontSize: 10, color: T.text2, marginTop: 1 }}>{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   STAT CARD (desktop top row)
───────────────────────────────────────────── */
function StatPill({ label, value, unit, sub, color, T }: any) {
  return (
    <div style={{
      flex: 1, minWidth: 140, padding: "14px 16px", borderRadius: 14,
      background: T.card, border: `1px solid ${T.border}`,
      display: "flex", flexDirection: "column", gap: 8,
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: -18, right: -18, width: 80, height: 80,
        borderRadius: "50%", background: `${color}12`,
      }} />
      <div style={{ fontSize: 11, color: T.text2, fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 22, fontWeight: 900, color, fontFamily: "'DM Mono', monospace" }}>{value}</span>
        {unit && <span style={{ fontSize: 12, color: T.text2 }}>{unit}</span>}
      </div>
      {sub && <div style={{ fontSize: 11, color: T.text2, marginTop: -2 }}>{sub}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────────
   SECTION HEADING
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
   ELECTRICITY TOTAL CARD
───────────────────────────────────────────── */
function ElectricityTotal({ period, T, isMobile }: { period: string; T: any; isMobile: boolean }) {
  return (
    <div style={{ background: T.card, borderRadius: 16, border: `1px solid ${T.border}`, padding: isMobile ? 14 : 20, overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Electricity Flow" sub={`${period} · Grid import/export`} T={T} />
        <div style={{
          padding: "4px 12px", borderRadius: 20, background: T.brandDim,
          border: `1px solid ${T.brand}30`, color: T.brand, fontSize: 13, fontWeight: 800, fontFamily: "'DM Mono', monospace"
        }}>€ 1.46</div>
      </div>

      <div style={{ display: "flex", gap: 20, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { label: "Imported", value: "9.8", color: T.blue },
          { label: "Exported", value: "3.2", color: T.green },
          { label: "Net", value: "6.6", color: T.text },
        ].map(item => (
          <div key={item.label}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
              <span style={{ fontSize: 18, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace" }}>{item.value}</span>
              <span style={{ fontSize: 11, color: T.text2 }}>kWh</span>
            </div>
            <div style={{ fontSize: 11, color: T.text2 }}>{item.label}</div>
          </div>
        ))}
      </div>

      <SafeChart h={isMobile ? 130 : 160}>
        <AreaChart data={ELEC_DATA} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
          <defs>
            <linearGradient id="gImp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.blue} stopOpacity={0.3} />
              <stop offset="100%" stopColor={T.blue} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gExp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.green} stopOpacity={0.3} />
              <stop offset="100%" stopColor={T.green} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} interval={4} />
          <YAxis tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <ReferenceLine y={0} stroke={T.border} />
          <Tooltip content={(p: any) => <ChartTip {...p} T={T} />} />
          <Area type="monotone" dataKey="imported" stroke={T.blue} strokeWidth={2} fill="url(#gImp)" dot={false} />
          <Area type="monotone" dataKey="exported" stroke={T.green} strokeWidth={2} fill="url(#gExp)" dot={false} />
        </AreaChart>
      </SafeChart>

      <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
        {[{ label: "Import", color: T.blue }, { label: "Export", color: T.green }].map(l => (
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
   SOLAR GENERATED CARD
───────────────────────────────────────────── */
function SolarGenerated({ T, isMobile }: { T: any; isMobile: boolean }) {
  return (
    <div style={{ background: T.card, borderRadius: 16, border: `1px solid ${T.border}`, padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Solar Generation" sub="Panel output · real-time" T={T} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
          <span style={{ fontSize: 20, fontWeight: 900, color: T.accent, fontFamily: "'DM Mono', monospace" }}>6.4</span>
          <span style={{ fontSize: 12, color: T.accent }}>kWh</span>
          <span style={{ fontSize: 11, color: T.text2, marginLeft: 4 }}>today</span>
        </div>
      </div>

      <SafeChart h={isMobile ? 110 : 140}>
        <AreaChart data={SOLAR_DATA} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
          <defs>
            <linearGradient id="gSolar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.accent} stopOpacity={0.55} />
              <stop offset="60%" stopColor={T.accent} stopOpacity={0.1} />
              <stop offset="100%" stopColor={T.accent} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} interval={4} />
          <YAxis tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip content={(p: any) => <ChartTip {...p} T={T} />} />
          <Area type="monotone" dataKey="v" stroke={T.accent} strokeWidth={2.5} fill="url(#gSolar)" dot={false} />
        </AreaChart>
      </SafeChart>
    </div>
  );
}

/* ─────────────────────────────────────────────
   TOP CONSUMERS CARD
───────────────────────────────────────────── */
function TopConsumers({ T, expanded, onToggle }: { T: any; expanded: boolean; onToggle: () => void }) {
  const list = expanded ? CONSUMERS : CONSUMERS.slice(0, 3);
  return (
    <div style={{ background: T.card, borderRadius: 16, border: `1px solid ${T.border}`, overflow: "hidden" }}>
      <div style={{ padding: "16px 16px 10px" }}>
        <SectionLabel title="Top Consumers" sub={`Showing ${list.length} of ${CONSUMERS.length} devices`} T={T} />
      </div>

      {list.map((item, i) => (
        <div key={item.name} style={{
          display: "flex", alignItems: "center", gap: 12, padding: "10px 16px",
          borderTop: `1px solid ${T.border}`,
          background: i % 2 === 0 ? "transparent" : T.cardAlt,
        }}>
          {/* rank badge */}
          <div style={{
            width: 28, height: 28, borderRadius: 8, flexShrink: 0,
            background: `${item.color}18`, border: `1px solid ${item.color}30`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 11, fontWeight: 900, color: item.color,
          }}>
            {i + 1}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: T.text, marginBottom: 4 }}>{item.name}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ flex: 1, height: 5, background: T.border, borderRadius: 3, maxWidth: 100 }}>
                <div style={{ width: `${item.pct}%`, height: "100%", borderRadius: 3, background: item.color, transition: "width 0.6s ease" }} />
              </div>
              <span style={{ fontSize: 11, color: T.text2 }}>{item.kwh} kWh</span>
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontWeight: 800, fontFamily: "'DM Mono', monospace", fontSize: 13, color: item.color }}>€ {item.cost.toFixed(2)}</div>
            <div style={{ fontSize: 10, color: T.text2 }}>{item.pct}%</div>
          </div>
        </div>
      ))}

      <div style={{ padding: 12 }}>
        <button onClick={onToggle} style={{
          width: "100%", padding: "9px", borderRadius: 10,
          border: `1px solid ${T.border}`, cursor: "pointer",
          background: "transparent", color: T.text2,
          fontSize: 12, fontWeight: 700,
          transition: "all 0.15s",
        }}
          onMouseEnter={e => (e.currentTarget.style.background = T.surface)}
          onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
        >
          {expanded ? "Show less ↑" : `Show all ${CONSUMERS.length} devices ↓`}
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   ELECTRICITY PRICES CARD
───────────────────────────────────────────── */
function ElectricityPrices({ T, isMobile }: { T: any; isMobile: boolean }) {
  return (
    <div style={{ background: T.card, borderRadius: 16, border: `1px solid ${T.border}`, padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Electricity Prices" sub="Dynamic tariff · 24h" T={T} />
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 20, fontWeight: 900, color: T.green, fontFamily: "'DM Mono', monospace" }}>€ 0.20</div>
          <div style={{ fontSize: 10, color: T.text2 }}>Now · 14:00</div>
        </div>
      </div>

      <SafeChart h={isMobile ? 110 : 130}>
        <BarChart data={TARIFF_DATA} margin={{ top: 16, right: 0, left: -28, bottom: 0 }} barCategoryGap="16%">
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false}
            tickFormatter={(v: string) => (["0","6","12","18","23"].includes(v) ? `${v}h` : "")} />
          <YAxis tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip content={({ active, payload }: any) => {
            if (!active || !payload?.length) return null;
            return (
              <div style={{ background: T.overlay, border: `1px solid ${T.borderLight}`, borderRadius: 8, padding: "6px 10px", color: T.text, fontSize: 11 }}>
                <div style={{ fontWeight: 800 }}>{payload[0].value} ct/kWh</div>
                <div style={{ color: T.text2 }}>{payload[0].payload.t}:00</div>
              </div>
            );
          }} />
          <Bar dataKey="v" shape={<TariffBar />} maxBarSize={18} />
        </BarChart>
      </SafeChart>

      <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
        {[["Low", "#22c55e"], ["Medium", "#f59e0b"], ["High", "#ef4444"]].map(([label, color]) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 8, height: 8, background: color, borderRadius: 2 }} />
            <span style={{ color: T.text2, fontSize: 11 }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MINI SUMMARY ROW (desktop quick stats)
───────────────────────────────────────────── */
function QuickStats({ T, liveData }: { T: any; liveData: { solar: string; battery: number } }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
      <StatPill label="Grid Import" value="467" unit="W" sub="Importing now" color={T.blue} T={T} />
      <StatPill label="Solar Output" value={liveData.solar} unit="W" sub="Live generation" color={T.accent} T={T} />
      <StatPill label="Battery" value={`${liveData.battery}%`} sub="Charging" color={T.green} T={T} />
      <StatPill label="EV Status" value="75%" sub="Plugged in" color={T.rose} T={T} />
    </div>
  );
}

/* ─────────────────────────────────────────────
   PERIOD TABS
───────────────────────────────────────────── */
function PeriodTabs({ active, onChange, T, showThemeToggle, dark, onThemeToggle }: any) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, gap: 8, flexWrap: "wrap" }}>
      <div style={{ fontSize: 11, color: T.text2, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>
        Energy Dashboard
      </div>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <div style={{ display: "flex", background: T.surface, borderRadius: 10, padding: 3, border: `1px solid ${T.border}`, gap: 2 }}>
          {PERIOD_TABS.map(p => (
            <button key={p} onClick={() => onChange(p)} style={{
              padding: "5px 10px", borderRadius: 8, border: "none", cursor: "pointer",
              fontSize: 12, fontWeight: active === p ? 700 : 500,
              background: active === p ? T.brand : "transparent",
              color: active === p ? "#fff" : T.text2,
              transition: "all 0.15s",
            }}>{p}</button>
          ))}
        </div>
        {showThemeToggle && (
          <button onClick={onThemeToggle} style={{
            padding: "5px 10px", borderRadius: 8, border: `1px solid ${T.border}`, cursor: "pointer",
            background: T.surface, color: T.text2, fontSize: 12, fontWeight: 500,
          }}>{dark ? "☀ Light" : "◑ Dark"}</button>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   PAGE (export default)
───────────────────────────────────────────── */
export default function EnergyAnalyticsPage() {
  let themeContext: any = null;
  try {
    themeContext = useTheme && typeof useTheme === "function" ? useTheme() : null;
  } catch {
    themeContext = null;
  }

  const [localDark, setLocalDark] = useState(false);
  const isFromContext = !!(themeContext && themeContext.T);
  const dark = isFromContext ? !!themeContext.dark : localDark;
  const T = isFromContext ? themeContext.T : (dark ? DARK : LIGHT);

  const isMobile = useIsMobile(768);
  const [period, setPeriod] = useState("Today");
  const [expanded, setExpanded] = useState(false);
  const [live, setLive] = useState({ solar: "564", battery: 28 });

  useEffect(() => {
    const id = setInterval(() => {
      setLive(p => ({
        solar: String(Math.round(480 + Math.random() * 160)),
        battery: Math.round(Math.min(100, Math.max(10, p.battery + (Math.random() > 0.5 ? 0.5 : -0.4)))),
      }));
    }, 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: T.bg,
      color: T.text,
      fontFamily: "'DM Sans', system-ui, -apple-system, 'Helvetica Neue', Arial",
    
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,700;0,9..40,800;0,9..40,900&family=DM+Mono:wght@400;500;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 99px; }
        ::-webkit-scrollbar-track { background: transparent; }
        button { font-family: inherit; }
        .stat-scroll { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 2px; }
        .stat-scroll::-webkit-scrollbar { display: none; }
        .stat-scroll { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <main style={{ maxWidth: 1380, margin: "0 auto", padding: isMobile ? "12px 12px 32px" : "20px 24px 48px" }}>

        <PeriodTabs
          active={period}
          onChange={setPeriod}
          T={T}
          showThemeToggle={!isFromContext}
          dark={dark}
          onThemeToggle={() => setLocalDark(d => !d)}
        />

        {isMobile ? (
          /* ── MOBILE LAYOUT ── */
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Horizontally scrollable stat pills — scrollbar hidden */}
            <div className="stat-scroll">
              {[
                { label: "Solar", value: `${live.solar}W`, color: T.accent, sub: "Live output" },
                { label: "Battery", value: `${live.battery}%`, color: T.green, sub: "Charging" },
                { label: "Grid", value: "467W", color: T.blue, sub: "Importing" },
                { label: "EV", value: "75%", color: T.rose, sub: "Plugged in" },
              ].map(item => (
                <div key={item.label} style={{
                  flexShrink: 0,
                  width: 130,
                  padding: "12px 14px", borderRadius: 14,
                  background: T.card, border: `1px solid ${T.border}`,
                  position: "relative", overflow: "hidden",
                }}>
                  <div style={{
                    position: "absolute", top: -14, right: -14, width: 56, height: 56,
                    borderRadius: "50%", background: `${item.color}10`,
                  }} />
                  <div style={{ fontSize: 10, color: T.text2, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>{item.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>{item.value}</div>
                  <div style={{ fontSize: 10, color: T.text2, marginTop: 5 }}>{item.sub}</div>
                </div>
              ))}
            </div>

            <ElectricityTotal period={period} T={T} isMobile />
            <SolarGenerated T={T} isMobile />
            <TopConsumers T={T} expanded={expanded} onToggle={() => setExpanded(e => !e)} />
            <ElectricityPrices T={T} isMobile />
          </div>
        ) : (
          /* ── DESKTOP LAYOUT ── */
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Quick stats row */}
            <QuickStats T={T} liveData={live} />

            {/* Main 2-column grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 20 }}>
              {/* Left column */}
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <ElectricityTotal period={period} T={T} isMobile={false} />
                <SolarGenerated T={T} isMobile={false} />
              </div>

              {/* Right column */}
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <TopConsumers T={T} expanded={expanded} onToggle={() => setExpanded(e => !e)} />
                <ElectricityPrices T={T} isMobile={false} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}