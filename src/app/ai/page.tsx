"use client";
export const dynamic = "force-dynamic";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useTheme } from "@/context/ThemeContext";

/* ════════════════════════════════════════════════════════
   DESIGN TOKENS — identical to KiraDashboard
════════════════════════════════════════════════════════ */
const DARK = {
  bg: "#070B10", surface: "#0C1018", card: "#0F1520", cardAlt: "#111927",
  border: "#1A2535", borderLight: "#1F2D40", brand: "#FF7A00",
  accent: "#F59E0B", violet: "#8b5cf6", rose: "#f43f5e", green: "#10b981",
  blue: "#3b82f6", cyan: "#06b6d4", text: "#E8EDF5", text2: "#8896A8",
  text3: "#3D4F63", overlay: "#141E2D", brandDim: "#FF7A0018",
};
const LIGHT = {
  bg: "#EEF2F8", surface: "#E4EAF3", card: "#FFFFFF", cardAlt: "#F7F9FC",
  border: "#D0DAE8", borderLight: "#C2CEDC", brand: "#FF7A00",
  accent: "#d97706", violet: "#7c3aed", rose: "#e11d48", green: "#059669",
  blue: "#2563eb", cyan: "#0891b2", text: "#0D1520", text2: "#4B617A",
  text3: "#9AACC0", overlay: "#EFF3F9", brandDim: "#FF7A0012",
};

/* ════════════════════════════════════════════════════════
   MOCK DATA helpers
════════════════════════════════════════════════════════ */
function genSpark(base: number, noise: number, n = 18) {
  return Array.from({ length: n }, (_, i) => ({
    t: `${String(i).padStart(2, "0")}:00`,
    v: parseFloat((base + (Math.random() - 0.5) * noise * 2).toFixed(2)),
  }));
}

const COMMAND_HISTORY_MOCK = [
  { label: "Turn off living room",   t: "2m ago",  ok: true  },
  { label: "Set kitchen temp 22°C",  t: "8m ago",  ok: true  },
  { label: "Enable night mode",      t: "14m ago", ok: true  },
  { label: "Unknown: dim all 80%",   t: "23m ago", ok: false },
  { label: "Turn on office lights",  t: "1h ago",  ok: true  },
];

const ROOM_TIPS = [
  { icon: "moon",     title: "Night Schedule",    desc: "Auto-off all lights at 23:30",        saving: "€3.1/mo", color: "#FF7A00" },
  { icon: "zap",      title: "Voice Quick-cmd",   desc: "Say scene cinema for movie mode,   saving: Instant",  color: "#8b5cf6" },
  { icon: "activity", title: "Room Automation",   desc: "Bedroom motion → dim to 30% at night",saving: "€1.8/mo", color: "#F59E0B" },
  { icon: "sun",      title: "Morning Routine",   desc: "Lights & HVAC auto-on at 07:00",      saving: "Comfort",  color: "#10b981" },
];

/* ════════════════════════════════════════════════════════
   SVG ICON SYSTEM — full dashboard-compatible set
════════════════════════════════════════════════════════ */
function Icon({ name, size = 16, color = "currentColor" }: { name: string; size?: number; color?: string }) {
  const s = { width: size, height: size };
  const icons: Record<string, React.ReactNode> = {
    mic:      <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="9" y="2" width="6" height="11" rx="3" stroke={color} strokeWidth="1.6"/><path d="M5 10a7 7 0 0014 0" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><line x1="12" y1="17" x2="12" y2="21" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><line x1="9" y1="21" x2="15" y2="21" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    home:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M3 10.5L12 3L21 10.5V20a1 1 0 01-1 1H15V16H9V21H4a1 1 0 01-1-1V10.5Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/></svg>,
    power:    <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M12 2v10" stroke={color} strokeWidth="2" strokeLinecap="round"/><path d="M6.34 5.64A9 9 0 1017.66 5.64" stroke={color} strokeWidth="1.8" strokeLinecap="round"/></svg>,
    zap:      <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M13 2L4.5 13.5H11L10 22L20.5 10.5H14L13 2Z" fill={color}/></svg>,
    sparkles: <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M12 2L13.8 8.2L20 10L13.8 11.8L12 18L10.2 11.8L4 10L10.2 8.2L12 2Z" fill={color}/><path d="M19 16L19.9 18.1L22 19L19.9 19.9L19 22L18.1 19.9L16 19L18.1 18.1L19 16Z" fill={color} opacity="0.7"/></svg>,
    activity: <svg {...s} viewBox="0 0 24 24" fill="none"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    cpu:      <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="2" stroke={color} strokeWidth="1.6"/><rect x="9" y="9" width="6" height="6" stroke={color} strokeWidth="1.6"/><path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    sun:      <svg {...s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" stroke={color} strokeWidth="1.6"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    moon:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79Z" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    check:    <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    x:        <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke={color} strokeWidth="2" strokeLinecap="round"/></svg>,
    send:     <svg {...s} viewBox="0 0 24 24" fill="none"><line x1="22" y1="2" x2="11" y2="13" stroke={color} strokeWidth="1.8" strokeLinecap="round"/><polygon points="22 2 15 22 11 13 2 9 22 2" stroke={color} strokeWidth="1.8" strokeLinejoin="round"/></svg>,
    trash:    <svg {...s} viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><path d="M19 6l-1 14H6L5 6" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/><path d="M10 11v6M14 11v6M9 6V4h6v2" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    plus:     <svg {...s} viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke={color} strokeWidth="2" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round"/></svg>,
    link:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    warn:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke={color} strokeWidth="1.6"/><line x1="12" y1="9" x2="12" y2="13" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><line x1="12" y1="17" x2="12.01" y2="17" stroke={color} strokeWidth="2" strokeLinecap="round"/></svg>,
    circle:   <svg {...s} viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill={color}/></svg>,
  };
  return <>{icons[name] ?? icons.circle}</>;
}

/* ════════════════════════════════════════════════════════
   HOOKS
════════════════════════════════════════════════════════ */
function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
function useIsMobile(bp = 768) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const fn = () => setV(window.innerWidth <= bp);
    fn(); window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, [bp]);
  return v;
}

/* ════════════════════════════════════════════════════════
   CHART HELPERS — copy of dashboard pattern
════════════════════════════════════════════════════════ */
function SafeChart({ children, h }: { children: React.ReactNode; h: number | string }) {
  const mounted = useMounted();
  if (!mounted) return <div style={{ height: h }} />;
  return (
    <div style={{ width: "100%", height: h }}>
      <ResponsiveContainer width="100%" height="100%">{children as any}</ResponsiveContainer>
    </div>
  );
}

function ChartTip({ active, payload, T }: any) {
  if (!active || !payload?.length || !T) return null;
  return (
    <div style={{
      background: T.overlay, border: `1px solid ${T.borderLight}`,
      borderRadius: 10, padding: "7px 11px", color: T.text, fontSize: 11,
      boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
    }}>
      <div style={{ fontWeight: 800, color: T.brand, fontFamily: "monospace" }}>{payload[0].value}</div>
      <div style={{ color: T.text2, marginTop: 2 }}>{payload[0]?.payload?.t}</div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   SHARED PRIMITIVES — exact match to dashboard
════════════════════════════════════════════════════════ */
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

/** Stat pill — identical to dashboard StatPill */
function StatPill({ label, value, unit, sub, color, delta, sparkData, T }: any) {
  return (
    <div style={{
      padding: "14px 16px", borderRadius: 14,
      background: T.card, border: `1px solid ${T.border}`,
      display: "flex", flexDirection: "column", gap: 6,
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: -18, right: -18,
        width: 80, height: 80, borderRadius: "50%", background: `${color}12`,
      }}/>
      <div style={{ fontSize: 10, color: T.text2, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" as const }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
        <span style={{ fontSize: 22, fontWeight: 900, color, fontFamily: "'DM Mono', monospace" }}>{value}</span>
        {unit && <span style={{ fontSize: 12, color: T.text2 }}>{unit}</span>}
      </div>
      {delta !== undefined && (
        <span style={{ fontSize: 11, fontWeight: 700, color: delta >= 0 ? "#10b981" : "#f43f5e", fontFamily: "monospace" }}>
          {delta >= 0 ? "↑" : "↓"} {Math.abs(delta)}%
        </span>
      )}
      {sub && delta === undefined && <div style={{ fontSize: 11, color: T.text2 }}>{sub}</div>}
      {sparkData && (
        <SafeChart h={36}>
          <AreaChart data={sparkData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`sg-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor={color} stopOpacity={0.28}/>
                <stop offset="100%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#sg-${label})`} dot={false}/>
          </AreaChart>
        </SafeChart>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   TOGGLE — same style as AutomationPage
════════════════════════════════════════════════════════ */
function Toggle({ checked, onChange, T, disabled = false }: { checked: boolean; onChange: (v: boolean) => void; T: any; disabled?: boolean }) {
  return (
    <button
      aria-pressed={checked}
      onClick={() => !disabled && onChange(!checked)}
      style={{
        width: 42, height: 24, borderRadius: 999, flexShrink: 0,
        border: `1.5px solid ${checked ? T.brand : T.border}`,
        background: checked ? `linear-gradient(135deg, ${T.brand}, #d45d00)` : T.surface,
        position: "relative", cursor: disabled ? "not-allowed" : "pointer",
        transition: "all 0.2s cubic-bezier(0.34,1.3,0.64,1)",
        opacity: disabled ? 0.5 : 1,
        boxShadow: checked ? `0 2px 10px rgba(255,122,0,0.30)` : "none",
        outline: "none",
      }}
    >
      <div style={{
        position: "absolute", top: 2, left: checked ? 20 : 2,
        width: 16, height: 16, borderRadius: "50%",
        background: checked ? "#fff" : T.text3,
        transition: "left 0.2s cubic-bezier(0.34,1.3,0.64,1)",
        boxShadow: "0 1px 4px rgba(0,0,0,0.25)",
      }}/>
    </button>
  );
}

/* ════════════════════════════════════════════════════════
   STORAGE KEYS
════════════════════════════════════════════════════════ */
const LS_ROOMS = "kira:ai:rooms";
const LS_CHAT  = "kira:ai:chat";

/* ════════════════════════════════════════════════════════
   SPEECH HELPERS
════════════════════════════════════════════════════════ */
function createRecognizer(cb: (text: string) => void) {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR();
  r.lang = "en-US";
  r.onresult = (e: any) => cb(e.results[0][0].transcript);
  return r;
}
function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

/* ════════════════════════════════════════════════════════
   ROOM ZONE ROW — matches ZoneCard from dashboard
════════════════════════════════════════════════════════ */
function RoomRow({ room, index, T, onToggle, onRemove }: any) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "10px 16px",
      borderTop: `1px solid ${T.border}`,
      background: index % 2 === 0 ? "transparent" : T.cardAlt,
      transition: "background 0.15s",
    }}>
      <div style={{
        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
        background: room.enabled ? `${T.brand}18` : T.surface,
        border: `1px solid ${room.enabled ? `${T.brand}30` : T.border}`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon name="home" size={14} color={room.enabled ? T.brand : T.text3}/>
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 3 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: T.text }}>{room.name}</span>
          <span style={{ fontSize: 10, color: T.text2, fontFamily: "'DM Mono', monospace" }}>
            {room.voiceAlias ? `"${room.voiceAlias}"` : "no alias"}
          </span>
        </div>
        <div style={{ height: 4, background: T.border, borderRadius: 2, maxWidth: 120 }}>
          <div style={{
            width: room.enabled ? "100%" : "0%", height: "100%", borderRadius: 2,
            background: T.brand, transition: "width 0.4s ease",
          }}/>
        </div>
      </div>

      <Toggle checked={room.enabled} onChange={onToggle} T={T}/>

      <button
        onClick={onRemove}
        style={{
          width: 26, height: 26, borderRadius: 7, border: `1px solid ${T.border}`,
          background: "transparent", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.14s", flexShrink: 0,
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLButtonElement).style.borderColor = `${T.rose}50`;
          (e.currentTarget as HTMLButtonElement).style.background  = `${T.rose}12`;
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLButtonElement).style.borderColor = T.border;
          (e.currentTarget as HTMLButtonElement).style.background  = "transparent";
        }}
      >
        <Icon name="trash" size={11} color={T.rose}/>
      </button>

      <div style={{ position: "relative", width: 8, height: 8, flexShrink: 0 }}>
        <div style={{
          position: "absolute", inset: 0, borderRadius: "50%",
          background: room.enabled ? T.brand : T.text3, opacity: 0.35,
          animation: room.enabled ? "ping 1.8s cubic-bezier(0,0,0.2,1) infinite" : "none",
        }}/>
        <div style={{ position: "relative", width: 8, height: 8, borderRadius: "50%", background: room.enabled ? T.brand : T.text3 }}/>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   SMART TIPS CARD — matches dashboard SmartTips exactly
════════════════════════════════════════════════════════ */
function SmartTipsCard({ T }: { T: any }) {
  return (
    <Card T={T} style={{ overflow: "hidden" }}>
      <div style={{ padding: "16px 16px 10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <SectionLabel title="Smart Suggestions" sub="AI-powered voice tips" T={T}/>
        <div style={{
          padding: "3px 10px", borderRadius: 20, background: T.brandDim,
          border: `1px solid ${T.brand}30`, color: T.brand, fontSize: 10, fontWeight: 700,
        }}>4 new</div>
      </div>
      {ROOM_TIPS.map((tip, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "flex-start", gap: 12,
          padding: "10px 16px", borderTop: `1px solid ${T.border}`,
          background: i % 2 === 0 ? "transparent" : T.cardAlt,
          cursor: "pointer", transition: "opacity 0.15s",
        }}
          onMouseEnter={e  => (e.currentTarget.style.opacity = "0.75")}
          onMouseLeave={e  => (e.currentTarget.style.opacity = "1")}
        >
          <div style={{
            width: 28, height: 28, borderRadius: 8, flexShrink: 0,
            background: `${tip.color}18`, border: `1px solid ${tip.color}30`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Icon name={tip.icon} size={13} color={tip.color}/>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: tip.color, marginBottom: 2 }}>{tip.title}</div>
            <div style={{ fontSize: 11, color: T.text2, lineHeight: 1.45 }}>{tip.desc}</div>
          </div>
          <div style={{ fontWeight: 800, fontFamily: "'DM Mono', monospace", fontSize: 12, color: T.green, flexShrink: 0 }}>
            {tip.saving}
          </div>
        </div>
      ))}
    </Card>
  );
}

/* ════════════════════════════════════════════════════════
   COMMAND HISTORY CARD — matches ZoneCard list pattern
════════════════════════════════════════════════════════ */
function CommandHistoryCard({ history, T }: { history: { label: string; t: string; ok: boolean }[]; T: any }) {
  const expanded = history.slice(0, 5);
  return (
    <Card T={T} style={{ overflow: "hidden" }}>
      <div style={{ padding: "16px 16px 10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <SectionLabel title="Command History" sub="Recent voice & text actions" T={T}/>
        <div style={{
          padding: "3px 10px", borderRadius: 20, background: T.brandDim,
          border: `1px solid ${T.brand}30`, color: T.brand, fontSize: 10, fontWeight: 700,
        }}>{history.length} cmds</div>
      </div>
      {expanded.map((cmd, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "center", gap: 12,
          padding: "10px 16px", borderTop: `1px solid ${T.border}`,
          background: i % 2 === 0 ? "transparent" : T.cardAlt,
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8, flexShrink: 0,
            background: cmd.ok ? `${T.green}15` : `${T.rose}15`,
            border: `1px solid ${cmd.ok ? T.green : T.rose}28`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Icon name={cmd.ok ? "check" : "warn"} size={13} color={cmd.ok ? T.green : T.rose}/>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{cmd.label}</div>
            <div style={{ fontSize: 10, color: T.text3, marginTop: 1, fontFamily: "'DM Mono', monospace" }}>
              {cmd.ok ? "Executed" : "Failed"}
            </div>
          </div>
          <span style={{ fontSize: 10, color: T.text3, fontFamily: "'DM Mono', monospace", flexShrink: 0 }}>{cmd.t}</span>
        </div>
      ))}
    </Card>
  );
}

/* ════════════════════════════════════════════════════════
   CHAT PANEL — styled as dashboard Card with same paddings
════════════════════════════════════════════════════════ */
function ChatCard({ chat, input, setInput, onSend, onListen, listening, T }: any) {
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chat]);

  return (
    <Card T={T} style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {/* header */}
      <div style={{
        padding: "16px 18px 12px",
        borderBottom: `1px solid ${T.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <SectionLabel title="AI Assistant" sub="Chat or speak to control your home" T={T}/>
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "3px 10px", borderRadius: 20,
          background: T.brandDim, border: `1px solid ${T.brand}30`,
          fontSize: 10, color: T.brand, fontWeight: 700,
        }}>
          <div style={{ width: 5, height: 5, borderRadius: "50%", background: T.brand, animation: "pulse-dot 2s infinite" }}/>
          Online
        </div>
      </div>

      {/* messages */}
      <div style={{
        flex: 1, overflowY: "auto", padding: "14px 18px",
        display: "flex", flexDirection: "column", gap: 10,
        minHeight: 280, maxHeight: 360,
      }}>
        {chat.map((m: any, i: number) => {
          const isUser = m.who === "user";
          return (
            <div key={i} style={{
              display: "flex",
              justifyContent: isUser ? "flex-end" : "flex-start",
              animation: "fadeUp 0.2s ease both",
            }}>
              {!isUser && (
                <div style={{
                  width: 28, height: 28, borderRadius: 9, flexShrink: 0, marginRight: 8,
                  background: T.brandDim, border: `1px solid ${T.brand}28`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Icon name="sparkles" size={13} color={T.brand}/>
                </div>
              )}
              <div style={{
                maxWidth: "72%",
                padding: "9px 13px", borderRadius: isUser ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                background: isUser
                  ? `linear-gradient(135deg, ${T.brand}, #d45d00)`
                  : T.cardAlt,
                border: isUser ? "none" : `1px solid ${T.border}`,
                fontSize: 13, color: isUser ? "#fff" : T.text,
                lineHeight: 1.5, fontWeight: isUser ? 600 : 400,
                boxShadow: isUser ? "0 4px 14px rgba(255,122,0,0.25)" : "none",
              }}>
                {m.text}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef}/>
      </div>

      {/* input bar */}
      <div style={{
        padding: "12px 16px",
        borderTop: `1px solid ${T.border}`,
        display: "flex", gap: 8, alignItems: "center",
      }}>
        <div style={{ flex: 1, position: "relative" }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && onSend()}
            placeholder='Type a command e.g. "turn off kitchen"'
            style={{
              width: "100%", padding: "10px 14px", borderRadius: 11,
              border: `1px solid ${T.border}`, background: T.surface,
              color: T.text, fontSize: 13, outline: "none",
              fontFamily: "inherit", transition: "border-color 0.15s",
            }}
            onFocus={e  => (e.target.style.borderColor = "rgba(255,122,0,0.45)")}
            onBlur={e   => (e.target.style.borderColor = T.border)}
          />
        </div>

        {/* mic */}
        <button
          onClick={onListen}
          style={{
            width: 42, height: 42, borderRadius: 11, flexShrink: 0,
            border: `1.5px solid ${listening ? T.brand : T.border}`,
            background: listening ? T.brandDim : T.surface,
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.18s",
            animation: listening ? "pulse-glow 1.5s infinite" : "none",
          }}
          aria-label="Voice input"
        >
          <Icon name="mic" size={16} color={listening ? T.brand : T.text2}/>
        </button>

        {/* send */}
        <button
          onClick={onSend}
          style={{
            width: 42, height: 42, borderRadius: 11, flexShrink: 0, border: "none",
            background: `linear-gradient(135deg, ${T.brand}, #d45d00)`,
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 3px 12px rgba(255,122,0,0.35)",
            transition: "all 0.18s",
          }}
          aria-label="Send"
        >
          <Icon name="send" size={15} color="#fff"/>
        </button>
      </div>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════
   SYSTEM STATUS CARD — matches dashboard cost/power chart header
════════════════════════════════════════════════════════ */
function SystemStatusCard({ systemOn, minMode, onPower, onMinMode, T }: any) {
  const sparkOn  = useMemo(() => genSpark(systemOn ? 80 : 20, 10), [systemOn]);
  const sparkMin = useMemo(() => genSpark(minMode ? 30 : 70, 8), [minMode]);

  return (
    <Card T={T} style={{ padding: 0, overflow: "hidden" }}>
      <div style={{ padding: "16px 18px 12px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <SectionLabel title="System Status" sub="Live power state" T={T}/>
        <div style={{
          padding: "4px 12px", borderRadius: 20, background: T.brandDim,
          border: `1px solid ${T.brand}30`, color: systemOn ? T.green : T.rose,
          fontSize: 13, fontWeight: 800, fontFamily: "'DM Mono', monospace",
        }}>{systemOn ? "Online" : "Offline"}</div>
      </div>

      {/* 2-col mini stat area */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, background: T.border }}>
        {[
          { label: "System Power", value: systemOn ? "Online" : "Offline", color: systemOn ? T.green : T.rose, spark: sparkOn, state: systemOn, toggle: onPower },
          { label: "Min Mode",     value: minMode ? "Active" : "Standby",  color: minMode ? T.accent : T.text3, spark: sparkMin, state: minMode, toggle: onMinMode },
        ].map((row, i) => (
          <div key={i} style={{ padding: "14px 16px", background: T.card, display: "flex", flexDirection: "column", gap: 5, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -16, right: -16, width: 70, height: 70, borderRadius: "50%", background: `${row.color}10` }}/>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 10, color: T.text2, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" as const }}>{row.label}</span>
              <Toggle checked={row.state} onChange={row.toggle} T={T}/>
            </div>
            <span style={{ fontSize: 20, fontWeight: 900, color: row.color, fontFamily: "'DM Mono', monospace" }}>{row.value}</span>
            <SafeChart h={34}>
              <AreaChart data={row.spark} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={`sys-${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor={row.color} stopOpacity={0.25}/>
                    <stop offset="100%" stopColor={row.color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="v" stroke={row.color} strokeWidth={1.5} fill={`url(#sys-${i})`} dot={false}/>
              </AreaChart>
            </SafeChart>
          </div>
        ))}
      </div>

      {/* action buttons */}
      <div style={{ padding: "12px 16px", display: "flex", gap: 8 }}>
        <button onClick={onPower} style={{
          flex: 1, padding: "10px", borderRadius: 10, border: "none", cursor: "pointer",
          background: systemOn
            ? `linear-gradient(135deg, ${T.rose}, #c01040)`
            : `linear-gradient(135deg, ${T.brand}, #d45d00)`,
          color: "#fff", fontWeight: 700, fontSize: 12.5, fontFamily: "inherit",
          boxShadow: `0 3px 12px ${systemOn ? T.rose : T.brand}35`,
          transition: "all 0.18s",
        }}>
          {systemOn ? "Shutdown" : "Power On"}
        </button>
        <button onClick={onMinMode} style={{
          flex: 1, padding: "10px", borderRadius: 10,
          border: `1px solid ${T.border}`,
          background: T.surface, color: T.text2,
          fontWeight: 600, fontSize: 12.5, cursor: "pointer",
          fontFamily: "inherit", transition: "all 0.15s",
        }}>
          Toggle Min Mode
        </button>
      </div>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════
   ROOMS CARD — header + ZoneCard-style rows
════════════════════════════════════════════════════════ */
function RoomsCard({ rooms, setRooms, T }: any) {
  const [name, setName] = useState("");
  const enabledCount = useMemo(() => rooms.filter((r: any) => r.enabled).length, [rooms]);

  return (
    <Card T={T} style={{ overflow: "hidden" }}>
      <div style={{ padding: "16px 16px 10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <SectionLabel title="Voice Rooms" sub={`${enabledCount} active · ${rooms.length} total`} T={T}/>
        <div style={{
          padding: "3px 10px", borderRadius: 20, background: T.brandDim,
          border: `1px solid ${T.brand}30`, color: T.brand, fontSize: 10, fontWeight: 700,
        }}>{rooms.length} rooms</div>
      </div>

      {rooms.map((r: any, i: number) => (
        <RoomRow
          key={r.id} room={r} index={i} T={T}
          onToggle={() => setRooms((rs: any[]) => rs.map(x => x.id === r.id ? { ...x, enabled: !x.enabled } : x))}
          onRemove={() => setRooms((rs: any[]) => rs.filter(x => x.id !== r.id))}
        />
      ))}

      <div style={{ padding: "10px 16px 14px", borderTop: `1px solid ${T.border}`, display: "flex", gap: 8 }}>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter" && name.trim()) {
              setRooms((rs: any[]) => [...rs, { id: Date.now(), name: name.trim(), enabled: true, voiceAlias: name.trim().toLowerCase().split(" ")[0] }]);
              setName("");
            }
          }}
          placeholder="Add room name…"
          style={{
            flex: 1, padding: "9px 12px", borderRadius: 10,
            border: `1px solid ${T.border}`, background: T.surface,
            color: T.text, fontSize: 12.5, outline: "none",
            fontFamily: "inherit", transition: "border-color 0.15s",
          }}
          onFocus={e  => (e.target.style.borderColor = "rgba(255,122,0,0.45)")}
          onBlur={e   => (e.target.style.borderColor = T.border)}
        />
        <button
          onClick={() => {
            if (!name.trim()) return;
            setRooms((rs: any[]) => [...rs, { id: Date.now(), name: name.trim(), enabled: true, voiceAlias: name.trim().toLowerCase().split(" ")[0] }]);
            setName("");
          }}
          style={{
            width: 38, height: 38, borderRadius: 10, border: "none",
            background: `linear-gradient(135deg, ${T.brand}, #d45d00)`,
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 10px rgba(255,122,0,0.30)", flexShrink: 0,
          }}
        >
          <Icon name="plus" size={16} color="#fff"/>
        </button>
      </div>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════
   PAGE HEADER — exact match to KiraDashboard PageHeader
════════════════════════════════════════════════════════ */
function PageHeader({ T, isMobile, enabledRooms, totalRooms, lastCmd, voiceOn }: any) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      marginBottom: isMobile ? 14 : 20, flexWrap: "wrap" as const, gap: 8,
    }}>
      <div>
        <div style={{ fontSize: isMobile ? 18 : 22, fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>
          AI Assistant
        </div>
        <div style={{ fontSize: isMobile ? 11 : 12, color: T.text2, marginTop: 3 }}>
          Voice + chat control · {new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          padding: "5px 10px", borderRadius: 8,
          background: T.brandDim, border: `1px solid ${T.brand}30`,
          fontSize: 11, color: T.brand, fontWeight: 700,
        }}>
          {enabledRooms}/{totalRooms} Rooms
        </div>
        {lastCmd && (
          <div style={{
            padding: "5px 10px", borderRadius: 8,
            background: T.surface, border: `1px solid ${T.border}`,
            fontSize: 11, color: T.text2, maxWidth: 180,
            whiteSpace: "nowrap" as const, overflow: "hidden", textOverflow: "ellipsis",
          }}>
            Last: {lastCmd}
          </div>
        )}
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "5px 10px", borderRadius: 8,
          background: T.surface, border: `1px solid ${T.border}`,
          fontSize: 11, color: voiceOn ? T.cyan : T.green, fontWeight: 700,
        }}>
          <div style={{
            width: 6, height: 6, borderRadius: "50%",
            background: voiceOn ? T.cyan : T.green,
            animation: "pulse-dot 2s infinite",
          }}/>
          Live
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   MAIN PAGE EXPORT
════════════════════════════════════════════════════════ */
export default function AIPage() {
  const { T: themeToken } = useTheme() as any;
  const T = themeToken ?? DARK;
  const isMobile = useIsMobile(768);

  /* — persistent state — */
  const [rooms, setRooms] = useState<any[]>([]);
  const [chat,  setChat]  = useState<any[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const r = localStorage.getItem(LS_ROOMS);
    setRooms(r ? JSON.parse(r) : [
      { id: 1, name: "Living Room", enabled: true,  voiceAlias: "living"  },
      { id: 2, name: "Kitchen",     enabled: true,  voiceAlias: "kitchen" },
      { id: 3, name: "Bedroom",     enabled: false, voiceAlias: "bedroom" },
      { id: 4, name: "Home Office", enabled: true,  voiceAlias: "office"  },
    ]);
    const c = localStorage.getItem(LS_CHAT);
    setChat(c ? JSON.parse(c) : [
      { who: "ai", text: "Hi! I can control your smart home. Try saying  or type any command below." },
    ]);
  }, []);

  useEffect(() => { if (typeof window !== "undefined") localStorage.setItem(LS_ROOMS, JSON.stringify(rooms)); }, [rooms]);
  useEffect(() => { if (typeof window !== "undefined") localStorage.setItem(LS_CHAT,  JSON.stringify(chat));  }, [chat]);

  /* — system state — */
  const [systemOn, setSystemOn] = useState(true);
  const [minMode,  setMinMode]  = useState(false);
  const [input,    setInput]    = useState("");
  const [listening, setListening] = useState(false);
  const [lastCmd,  setLastCmd]  = useState<string | null>(null);
  const [cmdHistory, setCmdHistory] = useState(COMMAND_HISTORY_MOCK);

  /* — spark data for stat pills — */
  const [sparkRooms]   = useState(() => genSpark(3, 1.2));
  const [sparkCmds]    = useState(() => genSpark(12, 4));
  const [sparkSystem]  = useState(() => genSpark(90, 8));
  const [sparkLatency] = useState(() => genSpark(42, 15));

  /* — helpers — */
  const addChat = (who: string, text: string) => setChat(p => [...p, { who, text }]);

  const processCommand = (cmd: string) => {
    const lower = cmd.toLowerCase().trim();
    setLastCmd(cmd);
    setCmdHistory(h => [{ label: cmd, t: "just now", ok: true }, ...h.slice(0, 9)]);

    if (lower.includes("system off") || lower.includes("shutdown")) {
      setSystemOn(false);
      addChat("ai", "System is now offline. All automations paused.");
      speak("System shutdown");
    } else if (lower.includes("system on") || lower.includes("power on")) {
      setSystemOn(true);
      addChat("ai", "System is back online.");
      speak("System online");
    } else if (lower.includes("min mode") || lower.includes("minimum mode")) {
      setMinMode(s => !s);
      addChat("ai", `Min mode ${minMode ? "disabled" : "enabled"}.`);
    } else {
      const m = lower.match(/turn (on|off) ([a-z\s]+)/i);
      if (m) {
        const action = m[1].toLowerCase();
        const alias  = m[2].trim().toLowerCase();
        const room   = rooms.find(r => r.voiceAlias === alias || r.name.toLowerCase() === alias);
        if (room) {
          setRooms(rs => rs.map(r => r.id === room.id ? { ...r, enabled: action === "on" } : r));
          addChat("ai", `${room.name} turned ${action}.`);
          speak(`${room.name} ${action}`);
          return;
        }
      }
      addChat("ai", "Command received. I've noted that, but I'm not sure which device you mean. Try turn on kitchen or turn off living room.");
    }
  };

  const onSend = () => {
    if (!input.trim()) return;
    addChat("user", input);
    processCommand(input);
    setInput("");
  };

  const onListen = () => {
    const r = createRecognizer(txt => {
      setInput(txt);
      addChat("user", txt);
      processCommand(txt);
      setListening(false);
    });
    if (r) { r.start(); setListening(true); }
  };

  const enabledRooms = useMemo(() => rooms.filter(r => r.enabled).length, [rooms]);

  /* ─── render ─── */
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
        input::placeholder { color: ${T.text3}; }
        @keyframes ping       { 75%,100% { transform: scale(2.2); opacity: 0; } }
        @keyframes pulse-dot  { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        @keyframes fadeUp     { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse-glow { 0%,100% { box-shadow: 0 0 0 0 rgba(255,122,0,0); } 50% { box-shadow: 0 0 0 6px rgba(255,122,0,0.18); } }
        .fu  { animation: fadeUp 0.4s ease both; }
        .fu1 { animation: fadeUp 0.4s 0.05s ease both; }
        .fu2 { animation: fadeUp 0.4s 0.1s  ease both; }
        .fu3 { animation: fadeUp 0.4s 0.15s ease both; }
        .fu4 { animation: fadeUp 0.4s 0.2s  ease both; }
        .stat-scroll { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 2px; -ms-overflow-style: none; scrollbar-width: none; }
        .stat-scroll::-webkit-scrollbar { display: none; }
      `}</style>

      <main style={{ maxWidth: 1380, margin: "0 auto", padding: isMobile ? "12px 12px 80px" : "20px 24px 48px" }}>

        <PageHeader
          T={T} isMobile={isMobile}
          enabledRooms={enabledRooms}
          totalRooms={rooms.length}
          lastCmd={lastCmd}
          voiceOn={listening}
        />

        {isMobile ? (
          /* ══════════════════════════════════════
             MOBILE LAYOUT
          ══════════════════════════════════════ */
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Scrollable stat pills — same as dashboard mobile */}
            <div className="stat-scroll fu">
              {[
                { label: "Active Rooms",  value: String(enabledRooms),         unit: `/${rooms.length}`, color: T.brand,  sparkData: sparkRooms   },
                { label: "Commands",      value: String(cmdHistory.length),     unit: "total",           color: T.violet, sparkData: sparkCmds    },
                { label: "System",        value: systemOn ? "Online" : "Off",                           color: systemOn ? T.green : T.rose, sparkData: sparkSystem },
                { label: "Response",      value: "42",                          unit: "ms",              color: T.cyan,   sparkData: sparkLatency  },
              ].map(item => (
                <div key={item.label} style={{
                  flexShrink: 0, width: 140, padding: "12px 14px", borderRadius: 14,
                  background: T.card, border: `1px solid ${T.border}`,
                  position: "relative", overflow: "hidden",
                }}>
                  <div style={{ position: "absolute", top: -14, right: -14, width: 56, height: 56, borderRadius: "50%", background: `${item.color}10` }}/>
                  <div style={{ fontSize: 10, color: T.text2, fontWeight: 600, textTransform: "uppercase" as const, letterSpacing: "0.05em", marginBottom: 5 }}>{item.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>
                    {item.value}
                    {item.unit && <span style={{ fontSize: 11, color: T.text2, marginLeft: 3, fontWeight: 600 }}>{item.unit}</span>}
                  </div>
                </div>
              ))}
            </div>

            <div className="fu1"><ChatCard chat={chat} input={input} setInput={setInput} onSend={onSend} onListen={onListen} listening={listening} T={T}/></div>
            <div className="fu2"><SystemStatusCard systemOn={systemOn} minMode={minMode} onPower={() => setSystemOn(s => !s)} onMinMode={() => setMinMode(m => !m)} T={T}/></div>
            <div className="fu3"><RoomsCard rooms={rooms} setRooms={setRooms} T={T}/></div>
            <div className="fu3"><CommandHistoryCard history={cmdHistory} T={T}/></div>
            <div className="fu4"><SmartTipsCard T={T}/></div>
          </div>

        ) : (
          /* ══════════════════════════════════════
             DESKTOP LAYOUT — mirrors dashboard
          ══════════════════════════════════════ */
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Row 1 — 6 stat pills, same as dashboard */}
            <section className="fu" style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12 }}>
              <StatPill label="Active Rooms"  value={String(enabledRooms)}          unit={`/${rooms.length}`} color={T.brand}  sub="Voice enabled"   sparkData={sparkRooms}   T={T}/>
              <StatPill label="Commands Run"  value={String(cmdHistory.length)}      unit="total"             color={T.violet} sub="This session"    sparkData={sparkCmds}    T={T}/>
              <StatPill label="System Status" value={systemOn ? "Online" : "Off"}                             color={systemOn ? T.green : T.rose} sub={systemOn ? "Running" : "Stopped"} sparkData={sparkSystem} T={T}/>
              <StatPill label="Response Time" value="42"                             unit="ms"                color={T.cyan}   sub="Avg latency"     sparkData={sparkLatency} T={T}/>
              <StatPill label="Min Mode"      value={minMode ? "Active" : "Standby"}                         color={minMode ? T.accent : T.text3} sub={minMode ? "Power saving" : "Full power"} T={T}/>
              <StatPill label="Voice Engine"  value="Ready"                                                   color={T.green}  sub="EN-US active"                             T={T}/>
            </section>

            {/* Row 2 — Chat (wide) + System Status */}
            <section className="fu1" style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: 20 }}>
              <ChatCard chat={chat} input={input} setInput={setInput} onSend={onSend} onListen={onListen} listening={listening} T={T}/>
              <SystemStatusCard systemOn={systemOn} minMode={minMode} onPower={() => setSystemOn(s => !s)} onMinMode={() => setMinMode(m => !m)} T={T}/>
            </section>

            {/* Row 3 — Rooms + Command History */}
            <section className="fu2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <RoomsCard rooms={rooms} setRooms={setRooms} T={T}/>
              <CommandHistoryCard history={cmdHistory} T={T}/>
            </section>

            {/* Row 4 — Smart Tips full width (matches dashboard SmartTips) */}
            <section className="fu3">
              <SmartTipsCard T={T}/>
            </section>

          </div>
        )}
      </main>
    </div>
  );
}