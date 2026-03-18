"use client";
import React, { useEffect, useMemo, useState, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";

/* ═══════════════════════════════════════════════════
   DESIGN TOKENS — exact match to KiraDashboard
═══════════════════════════════════════════════════ */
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

/* ═══════════════════════════════════════════════════
   ICON SYSTEM
═══════════════════════════════════════════════════ */
function Icon({ name, size = 16, color = "currentColor" }: { name: string; size?: number; color?: string }) {
  const s = { width: size, height: size, display: "block" as const, flexShrink: 0 as const };
  const icons: Record<string, React.ReactNode> = {
    zap:       <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M13 2L4.5 13.5H11L10 22L20.5 10.5H14L13 2Z" fill={color}/></svg>,
    plus:      <svg {...s} viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke={color} strokeWidth="2" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round"/></svg>,
    home:      <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M3 10.5L12 3L21 10.5V20a1 1 0 01-1 1H15V16H9V21H4a1 1 0 01-1-1V10.5Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/></svg>,
    mic:       <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="9" y="2" width="6" height="11" rx="3" stroke={color} strokeWidth="1.6"/><path d="M5 11a7 7 0 0014 0" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><line x1="12" y1="18" x2="12" y2="22" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    power:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M12 2v10" stroke={color} strokeWidth="2" strokeLinecap="round"/><path d="M6.34 5.64A9 9 0 1017.66 5.64" stroke={color} strokeWidth="1.8" strokeLinecap="round"/></svg>,
    trash:     <svg {...s} viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><path d="M19 6l-1 14H6L5 6" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/><path d="M10 11v6M14 11v6M9 6V4h6v2" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    activity:  <svg {...s} viewBox="0 0 24 24" fill="none"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    check:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    clock:     <svg {...s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.6"/><path d="M12 6v6l4 2" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    cpu:       <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="2" stroke={color} strokeWidth="1.6"/><rect x="9" y="9" width="6" height="6" stroke={color} strokeWidth="1.6"/><path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    link:      <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    sparkles:  <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M12 2L13.8 8.2L20 10L13.8 11.8L12 18L10.2 11.8L4 10L10.2 8.2L12 2Z" fill={color}/><path d="M19 16L19.9 18.1L22 19L19.9 19.9L19 22L18.1 19.9L16 19L18.1 18.1L19 16Z" fill={color} opacity="0.7"/></svg>,
    chevronR:  <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    warning:   <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke={color} strokeWidth="1.6"/><line x1="12" y1="9" x2="12" y2="13" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><line x1="12" y1="17" x2="12.01" y2="17" stroke={color} strokeWidth="2" strokeLinecap="round"/></svg>,
  };
  return <>{icons[name] ?? <svg {...s}><circle cx="12" cy="12" r="6" fill={color}/></svg>}</>;
}

/* ═══════════════════════════════════════════════════
   TOGGLE SWITCH — polished
═══════════════════════════════════════════════════ */
function Toggle({ checked, onChange, T, disabled = false }: { checked: boolean; onChange: (v: boolean) => void; T: any; disabled?: boolean }) {
  return (
    <button
      aria-pressed={checked}
      onClick={() => !disabled && onChange(!checked)}
      style={{
        width: 42, height: 24, borderRadius: 999, flexShrink: 0,
        border: `1.5px solid ${checked ? T.brand : T.border}`,
        background: checked
          ? `linear-gradient(135deg, ${T.brand}, #d45d00)`
          : T.surface,
        position: "relative", cursor: disabled ? "not-allowed" : "pointer",
        transition: "all 0.2s cubic-bezier(0.34,1.3,0.64,1)",
        opacity: disabled ? 0.5 : 1,
        boxShadow: checked ? `0 2px 10px rgba(255,122,0,0.30)` : "none",
        outline: "none",
      }}
    >
      <div style={{
        position: "absolute", top: 2,
        left: checked ? 20 : 2,
        width: 16, height: 16, borderRadius: "50%",
        background: checked ? "#fff" : T.text3,
        transition: "left 0.2s cubic-bezier(0.34,1.3,0.64,1)",
        boxShadow: "0 1px 4px rgba(0,0,0,0.25)",
      }}/>
    </button>
  );
}

/* ═══════════════════════════════════════════════════
   STAT BADGE PILL
═══════════════════════════════════════════════════ */
function StatPill({ label, value, color, T }: { label: string; value: string | number; color: string; T: any }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 6,
      padding: "5px 10px", borderRadius: 8,
      background: `${color}14`,
      border: `1px solid ${color}28`,
    }}>
      <div style={{ width: 6, height: 6, borderRadius: "50%", background: color, boxShadow: `0 0 6px ${color}` }}/>
      <span style={{ fontSize: 11, fontWeight: 700, color, fontFamily: "'DM Mono', monospace" }}>{value}</span>
      <span style={{ fontSize: 10, color: T.text3, letterSpacing: "0.04em" }}>{label}</span>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   CARD wrapper — matches dashboard cards exactly
═══════════════════════════════════════════════════ */
function Card({
  children, T, style = {},
  glowColor,
}: { children: React.ReactNode; T: any; style?: React.CSSProperties; glowColor?: string }) {
  return (
    <div style={{
      background: T.card,
      borderRadius: 16,
      border: `1px solid ${T.border}`,
      padding: "18px 20px",
      position: "relative",
      overflow: "hidden",
      transition: "border-color 0.2s",
      ...style,
    }}>
      {glowColor && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 2,
          background: `linear-gradient(90deg, transparent, ${glowColor}90, transparent)`,
          borderRadius: "16px 16px 0 0",
        }}/>
      )}
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   MINI SPARKLINE — matches dashboard style
═══════════════════════════════════════════════════ */
function Sparkline({ color, T }: { color: string; T: any }) {
  const pts = useMemo(() => Array.from({ length: 20 }, () => 30 + Math.random() * 40), []);
  const w = 80, h = 28;
  const max = Math.max(...pts), min = Math.min(...pts);
  const scale = (v: number) => h - ((v - min) / (max - min + 1)) * h;
  const d = pts.map((v, i) => `${i === 0 ? "M" : "L"} ${(i / (pts.length - 1)) * w} ${scale(v)}`).join(" ");
  const fill = pts.map((v, i) => `${(i / (pts.length - 1)) * w},${scale(v)}`).join(" ");
  return (
    <svg width={w} height={h} style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`sg-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polygon
        points={`0,${h} ${fill} ${w},${h}`}
        fill={`url(#sg-${color.replace("#","")})`}
      />
      <path d={d} stroke={color} strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
    </svg>
  );
}

/* ═══════════════════════════════════════════════════
   ROOM CARD — styled like device cards
═══════════════════════════════════════════════════ */
function RoomCard({
  room, T, onToggle, onRemove,
}: {
  room: { id: string; name: string; enabled: boolean; voiceAlias?: string; devices?: number };
  T: any; onToggle: () => void; onRemove: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 14,
        border: `1px solid ${room.enabled ? `rgba(255,122,0,0.28)` : T.border}`,
        background: room.enabled
          ? `linear-gradient(135deg, rgba(255,122,0,0.07) 0%, ${T.card} 100%)`
          : T.card,
        padding: "14px 16px",
        transition: "all 0.18s",
        boxShadow: room.enabled
          ? "0 4px 20px rgba(255,122,0,0.10)"
          : hovered ? `0 4px 20px rgba(0,0,0,0.12)` : "none",
        position: "relative", overflow: "hidden",
      }}
    >
      {room.enabled && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 1.5,
          background: "linear-gradient(90deg, transparent, rgba(255,122,0,0.70), transparent)",
        }}/>
      )}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flex: 1, minWidth: 0 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 11, flexShrink: 0,
            background: room.enabled ? "rgba(255,122,0,0.15)" : T.surface,
            border: `1px solid ${room.enabled ? "rgba(255,122,0,0.30)" : T.border}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: room.enabled ? "0 2px 10px rgba(255,122,0,0.20)" : "none",
          }}>
            <Icon name="home" size={18} color={room.enabled ? T.brand : T.text3}/>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: 13, fontWeight: 700, color: T.text,
              fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.01em",
            }}>{room.name}</div>
            <div style={{ fontSize: 11, color: T.text3, marginTop: 2, fontFamily: "'DM Mono', monospace" }}>
              {room.voiceAlias ? `"${room.voiceAlias}"` : "no alias"}
              {room.devices !== undefined && ` · ${room.devices} devices`}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
          <Toggle checked={room.enabled} onChange={onToggle} T={T}/>
          <button
            onClick={onRemove}
            style={{
              width: 28, height: 28, borderRadius: 8, border: `1px solid ${T.border}`,
              background: "transparent", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s", color: T.text3,
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = `${T.rose}50`;
              (e.currentTarget as HTMLButtonElement).style.background = `${T.rose}12`;
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = T.border;
              (e.currentTarget as HTMLButtonElement).style.background = "transparent";
            }}
          >
            <Icon name="trash" size={12} color={T.rose}/>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   RULE CARD
═══════════════════════════════════════════════════ */
function RuleCard({
  rule, T, onToggle,
}: {
  rule: { id: string; label: string; enabled: boolean; trigger?: string; action?: string };
  T: any; onToggle: () => void;
}) {
  return (
    <div style={{
      borderRadius: 14, padding: "13px 16px",
      border: `1px solid ${rule.enabled ? `rgba(255,122,0,0.22)` : T.border}`,
      background: rule.enabled ? `${T.brand}08` : T.cardAlt,
      transition: "all 0.16s",
      position: "relative", overflow: "hidden",
    }}>
      {rule.enabled && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 1.5,
          background: "linear-gradient(90deg, transparent, rgba(255,122,0,0.55), transparent)",
        }}/>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          background: rule.enabled ? "rgba(255,122,0,0.15)" : T.surface,
          border: `1px solid ${rule.enabled ? "rgba(255,122,0,0.28)" : T.border}`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon name="zap" size={15} color={rule.enabled ? T.brand : T.text3}/>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 700, color: T.text,
            letterSpacing: "-0.01em", fontFamily: "'DM Sans', sans-serif",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
          }}>{rule.label}</div>
          <div style={{ fontSize: 11, color: T.text3, marginTop: 2, fontFamily: "'DM Mono', monospace" }}>
            Local automation rule
          </div>
        </div>
        <Toggle checked={rule.enabled} onChange={onToggle} T={T}/>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   ACTIVITY ROW — matches dashboard's log entries
═══════════════════════════════════════════════════ */
function ActivityRow({ icon, text, time, color, T }: { icon: string; text: string; time: string; color: string; T: any }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "10px 12px", borderRadius: 10,
      background: T.cardAlt, border: `1px solid ${T.border}`,
    }}>
      <div style={{
        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
        background: `${color}14`, border: `1px solid ${color}28`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon name={icon} size={14} color={color}/>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12.5, color: T.text, fontWeight: 500 }}>{text}</div>
      </div>
      <div style={{ fontSize: 11, color: T.text3, fontFamily: "'DM Mono', monospace", flexShrink: 0 }}>{time}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   INTEGRATION BADGE
═══════════════════════════════════════════════════ */
function IntegrationBadge({ name, icon, connected, color, T }: { name: string; icon: string; connected?: boolean; color: string; T: any }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "12px 14px", borderRadius: 12,
      border: `1px solid ${connected ? `${color}30` : T.border}`,
      background: connected ? `${color}0A` : T.cardAlt,
      transition: "all 0.15s", cursor: "pointer", flex: 1, minWidth: 120,
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: 9,
        background: connected ? `${color}18` : T.surface,
        border: `1px solid ${connected ? `${color}28` : T.border}`,
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
      }}>
        <Icon name={icon} size={14} color={connected ? color : T.text3}/>
      </div>
      <div>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: T.text, fontFamily: "'DM Sans', sans-serif" }}>{name}</div>
        <div style={{ fontSize: 10, color: connected ? color : T.text3, fontFamily: "'DM Mono', monospace", marginTop: 1 }}>
          {connected ? "Connected" : "Not linked"}
        </div>
      </div>
      {connected && (
        <div style={{ marginLeft: "auto", width: 7, height: 7, borderRadius: "50%", background: color, boxShadow: `0 0 7px ${color}`, flexShrink: 0 }}/>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════════ */
const LS_KEY = "kira:automation:rooms";

export default function AutomationPage() {
  const { T: themeToken, dark } = useTheme() as any;
  const T = themeToken ?? DARK;

  /* — State — */
  const [systemOn, setSystemOn] = useState(true);
  const [minMode, setMinMode] = useState(false);
  const [ecoMode, setEcoMode] = useState(false);

  const [rooms, setRooms] = useState<Array<{
    id: string; name: string; enabled: boolean; voiceAlias?: string; devices?: number;
  }>>(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(LS_KEY) : null;
      return raw ? JSON.parse(raw) : [
        { id: "r-living",  name: "Living Room", enabled: true,  voiceAlias: "living",  devices: 6 },
        { id: "r-kitchen", name: "Kitchen",     enabled: true,  voiceAlias: "kitchen", devices: 4 },
        { id: "r-bedroom", name: "Bedroom",     enabled: false, voiceAlias: "bedroom", devices: 3 },
        { id: "r-office",  name: "Home Office", enabled: true,  voiceAlias: "office",  devices: 5 },
      ];
    } catch { return []; }
  });

  const [newRoomName, setNewRoomName] = useState("");

  const [rules, setRules] = useState<Array<{ id: string; label: string; enabled: boolean }>>([
    { id: "a-night",  label: "Turn off all lights at 23:30",       enabled: true  },
    { id: "a-eco",    label: "Enable min-mode when nobody home",    enabled: false },
    { id: "a-solar",  label: "Switch to solar priority at sunrise", enabled: true  },
    { id: "a-report", label: "Send daily energy report at 07:00",   enabled: true  },
  ]);
  const [newRuleTxt, setNewRuleTxt] = useState("");

  const [voiceConnected, setVoiceConnected] = useState(false);
  const [lastVoiceCmd, setLastVoiceCmd] = useState<string | null>(null);

  const [activityLog, setActivityLog] = useState([
    { id: 1, icon: "zap",      text: "Rule triggered: Solar priority active",     time: "2m ago",  color: "#FF7A00" },
    { id: 2, icon: "home",     text: "Living Room turned on via voice",            time: "5m ago",  color: "#10b981" },
    { id: 3, icon: "clock",    text: "Night mode scheduled for 23:30",             time: "12m ago", color: "#8b5cf6" },
    { id: 4, icon: "warning",  text: "Min-mode disabled by user",                 time: "1h ago",  color: "#f43f5e" },
  ]);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem(LS_KEY, JSON.stringify(rooms));
  }, [rooms]);

  /* Helpers */
  const addRoom = () => {
    const name = newRoomName.trim();
    if (!name) return;
    setRooms(r => [...r, { id: `r-${Date.now()}`, name, enabled: true, voiceAlias: name.toLowerCase().split(" ")[0], devices: 0 }]);
    setNewRoomName("");
    addLog("home", `Room added: ${name}`, T.brand);
  };

  const addRule = () => {
    if (!newRuleTxt.trim()) return;
    setRules(r => [{ id: `a-${Date.now()}`, label: newRuleTxt.trim(), enabled: true }, ...r]);
    addLog("zap", `New rule created: ${newRuleTxt.trim()}`, T.brand);
    setNewRuleTxt("");
  };

  const addLog = (icon: string, text: string, color: string) => {
    setActivityLog(l => [{ id: Date.now(), icon, text, time: "just now", color }, ...l.slice(0, 9)]);
  };

  const simulateVoiceCmd = (cmd: string) => {
    if (!voiceConnected) return;
    setLastVoiceCmd(cmd);
    const m = cmd.match(/turn (on|off) ([a-z\s]+)/i);
    if (m) {
      const action = m[1].toLowerCase();
      const alias = m[2].trim().toLowerCase();
      setRooms(rs => rs.map(r =>
        (r.voiceAlias === alias || r.name.toLowerCase() === alias)
          ? { ...r, enabled: action === "on" }
          : r
      ));
    }
    addLog("mic", `Voice: "${cmd}"`, T.cyan);
  };

  const enabledRooms = useMemo(() => rooms.filter(r => r.enabled).length, [rooms]);
  const enabledRules = useMemo(() => rules.filter(r => r.enabled).length, [rules]);

  /* ─── render ─── */
  return (
    <div style={{
      minHeight: "100vh",
      background: T.bg,
      color: T.text,
      fontFamily: "'DM Sans', system-ui, sans-serif",
      transition: "background 0.25s, color 0.25s",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        button, input { font-family: inherit; }
        input::placeholder { color: ${T.text3}; }
        @keyframes pulse-glow {
          0%,100% { box-shadow: 0 0 0 0 rgba(255,122,0,0); }
          50%      { box-shadow: 0 0 12px 3px rgba(255,122,0,0.25); }
        }
        @keyframes blink {
          0%,100% { opacity:1; } 50% { opacity:0.3; }
        }
        @keyframes fadeInUp {
          from { opacity:0; transform: translateY(8px); }
          to   { opacity:1; transform: translateY(0); }
        }
      `}</style>

      <main style={{ maxWidth: 1400, margin: "0 auto", padding: "24px 20px 48px" }}>

        {/* ══════════════════════════════════════════
            PAGE HEADER — matches dashboard header
        ══════════════════════════════════════════ */}
        <div style={{
          display: "flex", justifyContent: "space-between",
          alignItems: "flex-start", gap: 16, marginBottom: 24,
          animation: "fadeInUp 0.35s ease both",
        }}>
          <div>
            <div style={{
              fontSize: 26, fontWeight: 900, color: T.text,
              letterSpacing: "-0.03em", lineHeight: 1.1,
              fontFamily: "'DM Sans', sans-serif",
            }}>Automation</div>
            <div style={{ fontSize: 13, color: T.text2, marginTop: 5 }}>
              Live monitoring · {new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" as const }}>
            <StatPill label="Rooms"     value={`${enabledRooms}/${rooms.length}`} color={T.brand}  T={T}/>
            <StatPill label="Rules"     value={enabledRules}                      color={T.green}  T={T}/>
            <StatPill label="System"    value={systemOn ? "ON" : "OFF"}           color={systemOn ? T.green : T.rose} T={T}/>
            <div style={{
              padding: "5px 10px", borderRadius: 8,
              background: `${T.green}14`, border: `1px solid ${T.green}28`,
              display: "flex", alignItems: "center", gap: 6,
            }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: T.green, boxShadow: `0 0 6px ${T.green}`, animation: "blink 2s infinite" }}/>
              <span style={{ fontSize: 11, fontWeight: 700, color: T.green }}>Live</span>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════
            TOP STAT CARDS — 4 across like dashboard
        ══════════════════════════════════════════ */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 14, marginBottom: 20,
          animation: "fadeInUp 0.4s ease both",
        }}>
          {[
            { label: "SYSTEM STATUS", value: systemOn ? "Online" : "Offline", sub: minMode ? "Min-mode active" : "Full power",    icon: "power",    color: systemOn ? T.green : T.rose   },
            { label: "ACTIVE ROOMS",  value: `${enabledRooms}`,               sub: `of ${rooms.length} total rooms`,              icon: "home",     color: T.brand                       },
            { label: "RULES ACTIVE",  value: `${enabledRules}`,               sub: `of ${rules.length} total rules`,              icon: "zap",      color: T.accent                      },
            { label: "VOICE ASSIST",  value: voiceConnected ? "Connected" : "Standby", sub: lastVoiceCmd ?? "No recent command",  icon: "mic",      color: voiceConnected ? T.cyan : T.text3 },
          ].map((item, i) => (
            <Card T={T} key={i} style={{ animation: `fadeInUp ${0.35 + i * 0.06}s ease both` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ fontSize: 9.5, fontWeight: 700, color: T.text3, letterSpacing: "0.10em", textTransform: "uppercase" as const, fontFamily: "'DM Mono', monospace" }}>
                  {item.label}
                </div>
                <div style={{
                  width: 32, height: 32, borderRadius: 9,
                  background: `${item.color}14`, border: `1px solid ${item.color}28`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Icon name={item.icon} size={15} color={item.color}/>
                </div>
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: item.color, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 4 }}>
                {item.value}
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ fontSize: 11.5, color: T.text2 }}>{item.sub}</div>
                <Sparkline color={item.color} T={T}/>
              </div>
            </Card>
          ))}
        </div>

        {/* ══════════════════════════════════════════
            MAIN 3-COLUMN GRID
        ══════════════════════════════════════════ */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 340px",
          gap: 16,
          animation: "fadeInUp 0.5s ease both",
        }}>

          {/* ────────── COL 1: System + Rooms ────────── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* System Controls */}
            <Card T={T} glowColor={systemOn ? T.brand : T.rose}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>System Controls</div>
                  <div style={{ fontSize: 11.5, color: T.text2, marginTop: 3 }}>Master switches &amp; safe mode</div>
                </div>
                <div style={{
                  padding: "4px 10px", borderRadius: 7,
                  background: systemOn ? `${T.green}14` : `${T.rose}14`,
                  border: `1px solid ${systemOn ? T.green : T.rose}28`,
                  fontSize: 11, fontWeight: 700,
                  color: systemOn ? T.green : T.rose,
                }}>
                  {systemOn ? "Online" : "Offline"}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { label: "System Power",  sub: "Global on/off for all devices",          state: systemOn, set: setSystemOn  },
                  { label: "Min Mode",      sub: "Reduced power — night / away mode",       state: minMode,  set: setMinMode   },
                  { label: "Eco Mode",      sub: "Optimize for lowest energy consumption",  state: ecoMode,  set: setEcoMode   },
                ].map((item, i) => (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "11px 13px", borderRadius: 11,
                    background: item.state ? `${T.brand}09` : T.cardAlt,
                    border: `1px solid ${item.state ? "rgba(255,122,0,0.22)" : T.border}`,
                    transition: "all 0.18s",
                  }}>
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: T.text }}>{item.label}</div>
                      <div style={{ fontSize: 11, color: T.text3, marginTop: 2 }}>{item.sub}</div>
                    </div>
                    <Toggle checked={item.state} onChange={item.set} T={T}/>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                <button
                  onClick={() => { setSystemOn(s => !s); addLog("power", `System ${systemOn ? "shut down" : "started"}`, systemOn ? T.rose : T.green); }}
                  style={{
                    flex: 1, padding: "10px", borderRadius: 10, border: "none",
                    background: systemOn
                      ? `linear-gradient(135deg, ${T.rose}, #c01040)`
                      : `linear-gradient(135deg, ${T.brand}, #d45d00)`,
                    color: "#fff", fontWeight: 700, fontSize: 12.5, cursor: "pointer",
                    boxShadow: `0 3px 12px ${systemOn ? T.rose : T.brand}35`,
                    transition: "all 0.18s",
                    fontFamily: "inherit",
                  }}
                >
                  {systemOn ? "Shutdown" : "Power On"}
                </button>
                <button
                  onClick={() => { setMinMode(m => !m); addLog("warning", `Min mode ${minMode ? "disabled" : "enabled"}`, T.accent); }}
                  style={{
                    flex: 1, padding: "10px", borderRadius: 10,
                    border: `1px solid ${T.border}`,
                    background: T.surface, color: T.text2,
                    fontWeight: 600, fontSize: 12.5, cursor: "pointer",
                    transition: "all 0.15s", fontFamily: "inherit",
                  }}
                >
                  Toggle Min Mode
                </button>
              </div>
            </Card>

            {/* Rooms */}
            <Card T={T} style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>Rooms</div>
                  <div style={{ fontSize: 11.5, color: T.text2, marginTop: 3 }}>
                    {enabledRooms} enabled · {rooms.length} total
                  </div>
                </div>
                <div style={{
                  padding: "4px 10px", borderRadius: 7,
                  background: T.brandDim, border: `1px solid rgba(255,122,0,0.22)`,
                  fontSize: 11, fontWeight: 700, color: T.brand,
                }}>
                  {rooms.length} Rooms
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {rooms.map(r => (
                  <RoomCard
                    key={r.id} room={r} T={T}
                    onToggle={() => setRooms(rs => rs.map(x => x.id === r.id ? { ...x, enabled: !x.enabled } : x))}
                    onRemove={() => { setRooms(rs => rs.filter(x => x.id !== r.id)); addLog("trash", `Room removed: ${r.name}`, T.rose); }}
                  />
                ))}
              </div>

              {/* Add room input */}
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <input
                  value={newRoomName}
                  onChange={e => setNewRoomName(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addRoom()}
                  placeholder="Add room name…"
                  style={{
                    flex: 1, padding: "9px 12px", borderRadius: 10,
                    border: `1px solid ${T.border}`,
                    background: T.surface, color: T.text, fontSize: 13,
                    outline: "none", transition: "border-color 0.15s",
                  }}
                  onFocus={e => (e.target.style.borderColor = "rgba(255,122,0,0.45)")}
                  onBlur={e => (e.target.style.borderColor = T.border)}
                />
                <button
                  onClick={addRoom}
                  style={{
                    width: 38, height: 38, borderRadius: 10, border: "none",
                    background: `linear-gradient(135deg, ${T.brand}, #d45d00)`,
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 2px 10px rgba(255,122,0,0.30)",
                    transition: "all 0.15s", flexShrink: 0,
                  }}
                >
                  <Icon name="plus" size={16} color="#fff"/>
                </button>
              </div>
            </Card>

          </div>

          {/* ────────── COL 2: Rules ────────── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            <Card T={T} glowColor={T.accent}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>Automation Rules</div>
                  <div style={{ fontSize: 11.5, color: T.text2, marginTop: 3 }}>Create and manage smart triggers</div>
                </div>
                <div style={{
                  padding: "4px 10px", borderRadius: 7,
                  background: `${T.accent}14`, border: `1px solid ${T.accent}28`,
                  fontSize: 11, fontWeight: 700, color: T.accent,
                }}>
                  {rules.length} Rules
                </div>
              </div>

              {/* Rule creator */}
              <div style={{
                padding: "12px 14px", borderRadius: 12, marginBottom: 12,
                background: T.cardAlt, border: `1px solid ${T.border}`,
              }}>
                <div style={{ fontSize: 11, color: T.text3, marginBottom: 8, fontFamily: "'DM Mono', monospace", letterSpacing: "0.06em", textTransform: "uppercase" as const }}>
                  New Rule
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    value={newRuleTxt}
                    onChange={e => setNewRuleTxt(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && addRule()}
                    placeholder="e.g. Turn off lights at 23:30"
                    style={{
                      flex: 1, padding: "9px 12px", borderRadius: 9,
                      border: `1px solid ${T.border}`,
                      background: T.surface, color: T.text, fontSize: 12.5,
                      outline: "none", transition: "border-color 0.15s",
                    }}
                    onFocus={e => (e.target.style.borderColor = "rgba(255,122,0,0.45)")}
                    onBlur={e => (e.target.style.borderColor = T.border)}
                  />
                  <button
                    onClick={addRule}
                    style={{
                      padding: "9px 14px", borderRadius: 9, border: "none",
                      background: `linear-gradient(135deg, ${T.brand}, #d45d00)`,
                      color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer",
                      fontFamily: "inherit", flexShrink: 0,
                      boxShadow: "0 2px 8px rgba(255,122,0,0.28)",
                    }}
                  >
                    Create
                  </button>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {rules.map(rule => (
                  <RuleCard
                    key={rule.id} rule={rule} T={T}
                    onToggle={() => setRules(rs => rs.map(r => r.id === rule.id ? { ...r, enabled: !r.enabled } : r))}
                  />
                ))}
              </div>
            </Card>

            {/* Voice Assistant */}
            <Card T={T} glowColor={voiceConnected ? T.cyan : undefined}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>Voice Assistant</div>
                  <div style={{ fontSize: 11.5, color: T.text2, marginTop: 3 }}>
                    {voiceConnected ? "Listening for commands" : "Not connected"}
                  </div>
                </div>
                <div style={{
                  width: 38, height: 38, borderRadius: 11,
                  background: voiceConnected ? `${T.cyan}15` : T.surface,
                  border: `1px solid ${voiceConnected ? `${T.cyan}30` : T.border}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  animation: voiceConnected ? "pulse-glow 2.5s infinite" : "none",
                }}>
                  <Icon name="mic" size={17} color={voiceConnected ? T.cyan : T.text3}/>
                </div>
              </div>

              {/* Last command pill */}
              {lastVoiceCmd && (
                <div style={{
                  padding: "8px 12px", borderRadius: 9, marginBottom: 12,
                  background: `${T.cyan}0C`, border: `1px solid ${T.cyan}25`,
                  display: "flex", gap: 8, alignItems: "center",
                }}>
                  <Icon name="mic" size={12} color={T.cyan}/>
                  <span style={{ fontSize: 12, color: T.text, fontFamily: "'DM Mono', monospace" }}>
                    "{lastVoiceCmd}"
                  </span>
                  <span style={{ fontSize: 10, color: T.text3, marginLeft: "auto" }}>last cmd</span>
                </div>
              )}

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" as const }}>
                <button
                  onClick={() => { setVoiceConnected(v => !v); addLog("mic", voiceConnected ? "Voice disconnected" : "Voice connected", T.cyan); }}
                  style={{
                    flex: 1, padding: "10px", borderRadius: 10, border: "none",
                    background: voiceConnected
                      ? `linear-gradient(135deg, ${T.rose}, #c01040)`
                      : `linear-gradient(135deg, ${T.cyan}, #0070a0)`,
                    color: "#fff", fontWeight: 700, fontSize: 12.5, cursor: "pointer",
                    fontFamily: "inherit",
                    boxShadow: `0 3px 10px ${voiceConnected ? T.rose : T.cyan}35`,
                  }}
                >
                  {voiceConnected ? "Disconnect" : "Connect"}
                </button>
                <button
                  onClick={() => simulateVoiceCmd("turn on living")}
                  style={{
                    flex: 1, padding: "10px", borderRadius: 10,
                    border: `1px solid ${T.border}`,
                    background: T.surface, color: T.text2, fontWeight: 600,
                    fontSize: 12, cursor: "pointer", fontFamily: "inherit",
                    opacity: voiceConnected ? 1 : 0.45,
                  }}
                >
                  Simulate cmd
                </button>
              </div>

              {!voiceConnected && (
                <div style={{
                  marginTop: 10, padding: "8px 12px", borderRadius: 9,
                  background: T.cardAlt, border: `1px solid ${T.border}`,
                  fontSize: 11.5, color: T.text3, lineHeight: 1.5,
                }}>
                  Connect to enable voice control. Say <span style={{ color: T.text, fontFamily: "'DM Mono', monospace" }}>"turn on kitchen"</span> or <span style={{ color: T.text, fontFamily: "'DM Mono', monospace" }}>"turn off living"</span>.
                </div>
              )}
            </Card>

          </div>

          {/* ────────── COL 3: Activity + Integrations ────────── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Activity */}
            <Card T={T} style={{ flex: 1 }} glowColor={T.violet}>
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>Activity Log</div>
                <div style={{ fontSize: 11.5, color: T.text2, marginTop: 3 }}>Recent actions &amp; system events</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {activityLog.map(entry => (
                  <ActivityRow key={entry.id} icon={entry.icon} text={entry.text} time={entry.time} color={entry.color} T={T}/>
                ))}
              </div>
            </Card>

            {/* Integrations */}
            <Card T={T} glowColor={T.blue}>
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>Integrations</div>
                <div style={{ fontSize: 11.5, color: T.text2, marginTop: 3 }}>Voice platforms &amp; hubs</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                <IntegrationBadge name="Home Assistant" icon="cpu"      connected  color={T.blue}  T={T}/>
                <IntegrationBadge name="Google Home"    icon="sparkles" connected  color={T.cyan}  T={T}/>
                <IntegrationBadge name="Amazon Alexa"   icon="mic"                 color={T.blue}  T={T}/>
              </div>
              <button style={{
                width: "100%", marginTop: 12, padding: "10px", borderRadius: 10,
                border: `1px solid ${T.border}`,
                background: T.surface, color: T.text2,
                fontWeight: 600, fontSize: 12.5, cursor: "pointer",
                fontFamily: "inherit", display: "flex",
                alignItems: "center", justifyContent: "center", gap: 7,
                transition: "all 0.15s",
              }}>
                <Icon name="link" size={13} color={T.text3}/>
                Add Integration
              </button>
            </Card>

          </div>

        </div>
      </main>
    </div>
  );
}