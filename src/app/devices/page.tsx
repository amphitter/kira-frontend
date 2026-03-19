"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";

/* ════════════════════════════════════════════════════════════
   ENV CONFIG
════════════════════════════════════════════════════════════ */
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
const WS_URL  = process.env.NEXT_PUBLIC_WS_URL  ?? "ws://localhost:5000";

/* ════════════════════════════════════════════════════════════
   DESIGN TOKENS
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
   TYPES
════════════════════════════════════════════════════════════ */
interface RealDevice {
  id: string;
  name: string;
  icon: string;
  accentColor: string;
  on: boolean;
  room: string;
}

interface DevicesPayload {
  fan: boolean;
  hall_light: boolean;
  kitchen_light: boolean;
  tv: boolean;
  timestamp?: string;
}

/* ════════════════════════════════════════════════════════════
   DEVICE DEFINITIONS  (meta only — state comes from API)
════════════════════════════════════════════════════════════ */
const DEVICE_DEFS: Omit<RealDevice, "on">[] = [
  { id: "fan",           name: "Fan",          icon: "fan",    accentColor: "#3b82f6", room: "Living Room" },
  { id: "hall_light",    name: "Hall Light",   icon: "bulb",   accentColor: "#F59E0B", room: "Hall"        },
  { id: "kitchen_light", name: "Kitchen Light",icon: "bulb",   accentColor: "#10b981", room: "Kitchen"     },
  { id: "tv",            name: "TV",           icon: "tv",     accentColor: "#8b5cf6", room: "Living Room" },
];

function payloadToDevices(p: DevicesPayload): RealDevice[] {
  return DEVICE_DEFS.map(def => ({ ...def, on: !!(p as any)[def.id] }));
}

const FALLBACK_PAYLOAD: DevicesPayload = { fan: false, hall_light: false, kitchen_light: false, tv: false };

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

function useRealDevices() {
  const [devices,   setDevices]   = useState<RealDevice[]>(payloadToDevices(FALLBACK_PAYLOAD));
  const [timestamp, setTimestamp] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [lastUpdate,setLastUpdate]= useState<Date | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const applyPayload = useCallback((p: DevicesPayload) => {
    setDevices(payloadToDevices(p));
    setTimestamp(p.timestamp ?? null);
    setLastUpdate(new Date());
  }, []);

  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch(`${API_URL}/api/devices/latest`);
        if (res.ok) { const d = await res.json(); if (d) applyPayload(d); }
        setConnected(true);
      } catch { setConnected(false); }
    };
    poll();
    const id = setInterval(poll, 10_000);
    return () => clearInterval(id);
  }, [applyPayload]);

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
            if (msg.type === "devices" && msg.data) applyPayload(msg.data);
          } catch { /* ignore */ }
        };
      } catch { setConnected(false); }
    };
    connect();
    return () => wsRef.current?.close();
  }, [applyPayload]);

  return { devices, timestamp, connected, lastUpdate };
}

/* ════════════════════════════════════════════════════════════
   ICONS
════════════════════════════════════════════════════════════ */
function Ico({ n, s = 16, c = "currentColor" }: { n: string; s?: number; c?: string }) {
  const d = { width: s, height: s, display: "inline-block" as const, flexShrink: 0 as const };
  const map: Record<string, React.ReactNode> = {
    bulb:    <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M9 21h6M12 3a6 6 0 014.47 10.06A3 3 0 0115 16H9a3 3 0 01-1.47-2.94A6 6 0 0112 3z" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    fan:     <svg {...d} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="2.5" stroke={c} strokeWidth="1.6"/><path d="M12 9.5C12 7 13.5 4 16 4s3 2.5 1.5 4.5L12 9.5zM14.5 12c2.5 0 5.5 1.5 5.5 4s-2.5 3-4.5 1.5L14.5 12zM12 14.5c0 2.5-1.5 5.5-4 5.5s-3-2.5-1.5-4.5L12 14.5zM9.5 12C7 12 4 10.5 4 8s2.5-3 4.5-1.5L9.5 12z" stroke={c} strokeWidth="1.5" strokeLinejoin="round"/></svg>,
    tv:      <svg {...d} viewBox="0 0 24 24" fill="none"><rect x="2" y="5" width="20" height="13" rx="2" stroke={c} strokeWidth="1.7"/><path d="M8 21h8M12 18v3" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    search:  <svg {...d} viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke={c} strokeWidth="1.7"/><path d="M21 21l-4.35-4.35" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    close:   <svg {...d} viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke={c} strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>,
    grid:    <svg {...d} viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.7"/></svg>,
    list:    <svg {...d} viewBox="0 0 24 24" fill="none"><line x1="9" y1="6" x2="20" y2="6" stroke={c} strokeWidth="1.7" strokeLinecap="round"/><line x1="9" y1="12" x2="20" y2="12" stroke={c} strokeWidth="1.7" strokeLinecap="round"/><line x1="9" y1="18" x2="20" y2="18" stroke={c} strokeWidth="1.7" strokeLinecap="round"/><circle cx="4" cy="6" r="1.5" fill={c}/><circle cx="4" cy="12" r="1.5" fill={c}/><circle cx="4" cy="18" r="1.5" fill={c}/></svg>,
    phone:   <svg {...d} viewBox="0 0 24 24" fill="none"><rect x="5" y="2" width="14" height="20" rx="3" stroke={c} strokeWidth="1.7"/><circle cx="12" cy="18" r="1" fill={c}/><line x1="9" y1="6" x2="15" y2="6" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    wifi:    <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M5 12.55a11 11 0 0114.08 0M1.42 9a16 16 0 0121.16 0M8.53 16.11a6 6 0 016.95 0M12 20h.01" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    wifiOff: <svg {...d} viewBox="0 0 24 24" fill="none"><line x1="1" y1="1" x2="23" y2="23" stroke={c} strokeWidth="1.6" strokeLinecap="round"/><path d="M16.72 11.06A10.94 10.94 0 0119 12.55M5 12.55a11 11 0 0110.96-2.72M10.71 5.05A16 16 0 0122.56 9M1.42 9a15.91 15.91 0 014.7-2.88M8.53 16.11a6 6 0 016.95 0M12 20h.01" stroke={c} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    clock:   <svg {...d} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={c} strokeWidth="1.7"/><path d="M12 7v5l3 3" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  };
  return map[n] ?? <svg {...d} viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill={c}/></svg>;
}

/* ════════════════════════════════════════════════════════════
   TOGGLE
════════════════════════════════════════════════════════════ */
function Toggle({ on, color }: { on: boolean; color: string }) {
  return (
    <div style={{ width: 40, height: 23, borderRadius: 12, background: on ? color : "#2d3748", position: "relative", transition: "background 0.22s", flexShrink: 0, boxShadow: on ? `0 0 8px ${color}60` : "none", pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 3.5, left: on ? 20 : 3.5, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left 0.22s", boxShadow: "0 1px 4px rgba(0,0,0,0.35)" }} />
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   DEVICE CARD  (grid view)
════════════════════════════════════════════════════════════ */
function DeviceCard({ d, T, onClick }: { d: RealDevice; T: any; onClick: () => void }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ borderRadius: 16, padding: 16, cursor: "pointer", background: T.card, border: `1px solid ${hov ? d.accentColor + "55" : T.border}`, transition: "all 0.2s", transform: hov ? "translateY(-2px)" : "none", boxShadow: hov ? `0 8px 32px ${d.accentColor}14` : "none", position: "relative", overflow: "hidden" }}
    >
      <div style={{ position: "absolute", top: -18, right: -18, width: 72, height: 72, borderRadius: "50%", background: `${d.accentColor}${d.on ? "12" : "08"}`, transition: "all 0.3s" }} />

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ width: 42, height: 42, borderRadius: 13, background: `${d.accentColor}${d.on ? "1A" : "10"}`, border: `1px solid ${d.accentColor}${d.on ? "38" : "20"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Ico n={d.icon} s={18} c={d.on ? d.accentColor : d.accentColor + "70"} />
        </div>
        <Toggle on={d.on} color={d.accentColor} />
      </div>

      <div style={{ fontSize: 13, fontWeight: 700, color: T.text, marginBottom: 2, lineHeight: 1.3 }}>{d.name}</div>
      <div style={{ fontSize: 11, color: T.text2, marginBottom: 12 }}>{d.room}</div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, paddingTop: 10, borderTop: `1px solid ${T.border}` }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: d.on ? d.accentColor : T.text3, position: "relative" }}>
          {d.on && <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: d.accentColor, opacity: 0.35, animation: "ping 1.9s infinite" }} />}
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: d.on ? d.accentColor : T.text3 }}>
          {d.on ? "On" : "Off"}
        </span>
        <span style={{ flex: 1 }} />
        <Ico n="wifi" s={12} c={T.text3} />
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   DEVICE ROW  (list view)
════════════════════════════════════════════════════════════ */
function DeviceRow({ d, T, onClick, idx }: { d: RealDevice; T: any; onClick: () => void; idx: number }) {
  return (
    <div
      onClick={onClick}
      style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px", cursor: "pointer", borderTop: `1px solid ${T.border}`, background: idx % 2 === 1 ? T.cardAlt : "transparent", transition: "background 0.15s" }}
      onMouseEnter={e => (e.currentTarget.style.background = T.surface)}
      onMouseLeave={e => (e.currentTarget.style.background = idx % 2 === 1 ? T.cardAlt : "transparent")}
    >
      <div style={{ width: 36, height: 36, borderRadius: 11, background: `${d.accentColor}18`, border: `1px solid ${d.accentColor}30`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Ico n={d.icon} s={15} c={d.accentColor} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: T.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.name}</div>
        <div style={{ fontSize: 11, color: T.text2 }}>{d.room}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "3px 9px", borderRadius: 20, background: d.on ? `${d.accentColor}14` : `${T.text3}14`, border: `1px solid ${d.on ? d.accentColor + "30" : T.border}`, fontSize: 11, fontWeight: 700, color: d.on ? d.accentColor : T.text3 }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: d.on ? d.accentColor : T.text3 }} />
        {d.on ? "On" : "Off"}
      </div>
      <Toggle on={d.on} color={d.accentColor} />
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   DETAIL DRAWER
════════════════════════════════════════════════════════════ */
function Drawer({ d, T, onClose, timestamp }: { d: RealDevice | null; T: any; onClose: () => void; timestamp: string | null }) {
  if (!d) return null;
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 80, backdropFilter: "blur(4px)" }} />
      <div style={{ position: "fixed", right: 0, top: 0, bottom: 0, width: "min(400px,100vw)", background: T.card, borderLeft: `1px solid ${T.border}`, zIndex: 90, display: "flex", flexDirection: "column", boxShadow: "-12px 0 48px rgba(0,0,0,0.35)", animation: "slideRight 0.25s cubic-bezier(0.4,0,0.2,1)" }}>

        {/* header */}
        <div style={{ padding: "20px 20px 16px", borderBottom: `1px solid ${T.border}`, display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ width: 52, height: 52, borderRadius: 15, background: `${d.accentColor}18`, border: `1px solid ${d.accentColor}35`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ico n={d.icon} s={24} c={d.accentColor} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 17, fontWeight: 800, color: T.text }}>{d.name}</div>
            <div style={{ fontSize: 12, color: T.text2, marginTop: 2 }}>{d.room}</div>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 9, border: `1px solid ${T.border}`, background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ico n="close" s={14} c={T.text2} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>

          {/* state panel */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderRadius: 13, background: `${d.accentColor}0d`, border: `1px solid ${d.accentColor}25`, marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 11, color: T.text2, marginBottom: 6 }}>Current State</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {d.on && <div style={{ width: 6, height: 6, borderRadius: "50%", background: d.accentColor, animation: "pulse-dot 2s infinite" }} />}
                <span style={{ fontSize: 14, fontWeight: 800, color: d.on ? d.accentColor : T.text3 }}>{d.on ? "On" : "Off"}</span>
              </div>
            </div>
            <Toggle on={d.on} color={d.accentColor} />
          </div>

          {/* stat tiles */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
            {[
              { label: "State",    val: d.on ? "ON" : "OFF",   col: d.on ? d.accentColor : T.text3 },
              { label: "Room",     val: d.room,                col: T.text },
              { label: "Protocol", val: "WiFi",                col: T.blue },
              { label: "Source",   val: "KIRA Hub",            col: T.brand },
            ].map(item => (
              <div key={item.label} style={{ padding: "13px 14px", borderRadius: 12, background: T.cardAlt, border: `1px solid ${T.border}` }}>
                <div style={{ fontSize: 10, color: T.text3, fontWeight: 600, textTransform: "uppercase" as const, letterSpacing: "0.06em", marginBottom: 6 }}>{item.label}</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: item.col, fontFamily: "'DM Mono',monospace", lineHeight: 1 }}>{item.val}</div>
              </div>
            ))}
          </div>

          {/* last update */}
          {timestamp && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 10, background: T.surface, border: `1px solid ${T.border}`, marginBottom: 16 }}>
              <Ico n="clock" s={13} c={T.text3} />
              <span style={{ fontSize: 11, color: T.text2 }}>Last updated: </span>
              <span style={{ fontSize: 11, fontWeight: 600, color: T.text, fontFamily: "monospace" }}>
                {new Date(timestamp).toLocaleTimeString()}
              </span>
            </div>
          )}

          {/* note */}
          <div style={{ padding: "12px 14px", borderRadius: 10, background: T.brandDim, border: `1px solid ${T.brand}25`, fontSize: 11, color: T.text2, lineHeight: 1.6 }}>
            Device state is read-only from the KIRA hub. Toggle control is managed via your physical device or the KIRA Firebase interface.
          </div>
        </div>
      </div>
    </>
  );
}

/* ════════════════════════════════════════════════════════════
   SUMMARY PILLS
════════════════════════════════════════════════════════════ */
function SummaryRow({ devices, connected, T }: { devices: RealDevice[]; connected: boolean; T: any }) {
  const on  = devices.filter(d => d.on).length;
  const off = devices.filter(d => !d.on).length;
  return (
    <div className="stat-scroll" style={{ marginBottom: 16 }}>
      {[
        { label: "Total",    value: devices.length, unit: "devices", color: "#FF7A00" },
        { label: "Active",   value: on,             unit: "on",      color: "#10b981" },
        { label: "Inactive", value: off,            unit: "off",     color: "#f43f5e" },
        { label: "Source",   value: "KIRA",         unit: "hub",     color: "#8b5cf6" },
        { label: "Protocol", value: "WiFi",         unit: "only",    color: "#3b82f6" },
      ].map(item => (
        <div key={item.label} style={{ flexShrink: 0, width: 130, padding: "12px 14px", borderRadius: 14, background: T.card, border: `1px solid ${T.border}`, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -16, right: -16, width: 58, height: 58, borderRadius: "50%", background: `${item.color}0e` }} />
          <div style={{ fontSize: 10, color: T.text2, fontWeight: 600, textTransform: "uppercase" as const, letterSpacing: "0.06em", marginBottom: 5 }}>{item.label}</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: item.color, fontFamily: "'DM Mono',monospace", lineHeight: 1 }}>{item.value}</div>
          <div style={{ fontSize: 10, color: T.text2, marginTop: 4 }}>{item.unit}</div>
        </div>
      ))}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PAGE
════════════════════════════════════════════════════════════ */
type ViewMode = "grid" | "list";

export default function DevicesPage() {
  let ctx: any = null;
  try { ctx = useTheme(); } catch {}
  const T = ctx?.T ?? DARK;

  const isMobile = useIsMobile(768);
  const [view,     setView]     = useState<ViewMode>("grid");
  const [search,   setSearch]   = useState("");
  const [filter,   setFilter]   = useState<"all" | "on" | "off">("all");
  const [selected, setSelected] = useState<RealDevice | null>(null);

  const { devices, timestamp, connected, lastUpdate } = useRealDevices();

  const [ago, setAgo] = useState<number | null>(null);
  useEffect(() => {
    const id = setInterval(() => {
      setAgo(lastUpdate ? Math.floor((Date.now() - lastUpdate.getTime()) / 1000) : null);
    }, 1000);
    return () => clearInterval(id);
  }, [lastUpdate]);

  const filtered = devices.filter(d => {
    if (search && !d.name.toLowerCase().includes(search.toLowerCase()) && !d.room.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === "on")  return d.on;
    if (filter === "off") return !d.on;
    return true;
  });

  // keep selected in sync with live state
  useEffect(() => {
    if (selected) {
      const live = devices.find(d => d.id === selected.id);
      if (live) setSelected(live);
    }
  }, [devices]);

  return (
    <div style={{ minHeight: "100vh", background: T.bg, color: T.text, fontFamily: "'DM Sans',system-ui,-apple-system,sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700;9..40,800;9..40,900&family=DM+Mono:wght@400;500;700&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;height:5px;}
        ::-webkit-scrollbar-thumb{background:${T.border};border-radius:99px;}
        ::-webkit-scrollbar-track{background:transparent;}
        button,input{font-family:inherit;}
        @keyframes ping      {75%,100%{transform:scale(2.2);opacity:0;}}
        @keyframes pulse-dot {0%,100%{opacity:1;}50%{opacity:0.4;}}
        @keyframes fadeUp    {from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
        @keyframes slideRight{from{transform:translateX(100%);}to{transform:translateX(0);}}
        .fu {animation:fadeUp .38s ease both;}
        .fu1{animation:fadeUp .38s .07s ease both;}
        .fu2{animation:fadeUp .38s .14s ease both;}
        .stat-scroll{display:flex;gap:10px;overflow-x:auto;padding-bottom:2px;-ms-overflow-style:none;scrollbar-width:none;}
        .stat-scroll::-webkit-scrollbar{display:none;}
      `}</style>

      <main style={{ maxWidth: 1400, margin: "0 auto", padding: isMobile ? "14px 12px 100px" : "22px 24px 52px" }}>

        {/* PAGE HEADER */}
        <div className="fu" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: isMobile ? 14 : 20 }}>
          <div>
            <h1 style={{ fontSize: isMobile ? 20 : 24, fontWeight: 900, color: T.text, letterSpacing: "-0.025em", lineHeight: 1 }}>Devices</h1>
            <p style={{ fontSize: 12, color: T.text2, marginTop: 4, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span>
                <span style={{ color: T.green, fontWeight: 700 }}>{devices.filter(d => d.on).length} active</span>
                <span style={{ color: T.text3 }}> · {devices.length} total</span>
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <Ico n="phone" s={12} c={T.brand} />
                <span style={{ color: T.brand, fontWeight: 700 }}>KIRA Hub</span>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: connected ? T.green : T.rose, display: "inline-block", animation: connected ? "pulse-dot 2s infinite" : "none" }} />
              </span>
              {/* connection badge */}
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 20, background: connected ? `${T.green}18` : `${T.rose}18`, border: `1px solid ${connected ? T.green : T.rose}30`, fontSize: 10, fontWeight: 700, color: connected ? T.green : T.rose }}>
                <Ico n={connected ? "wifi" : "wifiOff"} s={10} c={connected ? T.green : T.rose} />
                {connected ? "Live" : "Offline"}
                {ago !== null && connected && <span style={{ color: T.text2, fontWeight: 500 }}>{ago < 5 ? " · just now" : ` · ${ago}s ago`}</span>}
              </span>
            </p>
          </div>
        </div>

        {/* SUMMARY */}
        <div className="fu1"><SummaryRow devices={devices} connected={connected} T={T} /></div>

        {/* FILTERS */}
        <div className="fu2" style={{ marginBottom: 14 }}>
          {/* search */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 13px", borderRadius: 12, background: T.card, border: `1px solid ${T.border}`, marginBottom: 10 }}>
            <Ico n="search" s={14} c={T.text3} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or room…" style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: 13, color: T.text }} />
            {search && (
              <button onClick={() => setSearch("")} style={{ background: "none", border: "none", cursor: "pointer", padding: 2, display: "flex" }}>
                <Ico n="close" s={13} c={T.text3} />
              </button>
            )}
          </div>

          {/* filter + view row */}
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ display: "flex", background: T.surface, borderRadius: 10, padding: 3, border: `1px solid ${T.border}`, gap: 2 }}>
              {(["all", "on", "off"] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{ padding: "4px 12px", borderRadius: 7, border: "none", background: filter === f ? T.brand : "transparent", color: filter === f ? "#fff" : T.text2, fontSize: 11, fontWeight: filter === f ? 700 : 500, cursor: "pointer", transition: "all 0.15s", textTransform: "capitalize" as const }}>
                  {f === "all" ? "All" : f === "on" ? "Active" : "Inactive"}
                </button>
              ))}
            </div>
            <span style={{ flex: 1 }} />
            <span style={{ fontSize: 11, color: T.text3 }}>
              <span style={{ color: T.text2, fontWeight: 700 }}>{filtered.length}</span> / {devices.length}
            </span>
            {!isMobile && (
              <div style={{ display: "flex", background: T.surface, borderRadius: 10, padding: 3, border: `1px solid ${T.border}` }}>
                {(["grid", "list"] as ViewMode[]).map(v => (
                  <button key={v} onClick={() => setView(v)} style={{ padding: "6px 8px", borderRadius: 7, border: "none", background: view === v ? T.brand : "transparent", color: view === v ? "#fff" : T.text2, cursor: "pointer", display: "flex", alignItems: "center", transition: "all 0.15s" }}>
                    <Ico n={v} s={14} c={view === v ? "#fff" : T.text2} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* DEVICE GRID / LIST */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "64px 20px", background: T.card, borderRadius: 16, border: `1px solid ${T.border}` }}>
            <Ico n="search" s={42} c={T.text3} />
            <div style={{ fontSize: 16, fontWeight: 700, color: T.text2, marginTop: 14 }}>No devices found</div>
            <div style={{ fontSize: 13, color: T.text3, marginTop: 6 }}>Adjust your filters or check the KIRA hub connection</div>
          </div>
        ) : (!isMobile && view === "grid") ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 14 }}>
            {filtered.map(d => (
              <DeviceCard key={d.id} d={d} T={T} onClick={() => setSelected(d)} />
            ))}
          </div>
        ) : (
          <div style={{ background: T.card, borderRadius: 16, border: `1px solid ${T.border}`, overflow: "hidden" }}>
            <div style={{ padding: "12px 16px 8px", borderBottom: `1px solid ${T.border}`, fontSize: 12, color: T.text2, fontWeight: 700 }}>
              {filtered.length} device{filtered.length !== 1 ? "s" : ""}
            </div>
            {filtered.map((d, i) => (
              <DeviceRow key={d.id} d={d} T={T} idx={i} onClick={() => setSelected(d)} />
            ))}
          </div>
        )}

      </main>

      <Drawer d={selected} T={T} onClose={() => setSelected(null)} timestamp={timestamp} />
    </div>
  );
}