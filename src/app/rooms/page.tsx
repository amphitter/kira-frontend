"use client";
import React, { useState, useCallback } from "react";
import { useTheme } from "@/context/ThemeContext";

/* ════════════════════════════════════════════════════════════
   DESIGN TOKENS
════════════════════════════════════════════════════════════ */
const DARK = {
  bg: "#070B10", surface: "#0C1018", card: "#0F1520", cardAlt: "#111927",
  border: "#1A2535", borderLight: "#1F2D40",
  brand: "#FF7A00", accent: "#F59E0B", violet: "#8b5cf6", rose: "#f43f5e",
  green: "#10b981", blue: "#3b82f6", cyan: "#06b6d4",
  text: "#E8EDF5", text2: "#8896A8", text3: "#3D4F63",
  overlay: "#141E2D", brandDim: "#FF7A0018",
};
const LIGHT = {
  bg: "#EEF2F8", surface: "#E4EAF3", card: "#FFFFFF", cardAlt: "#F7F9FC",
  border: "#D0DAE8", borderLight: "#C2CEDC",
  brand: "#FF7A00", accent: "#d97706", violet: "#7c3aed", rose: "#e11d48",
  green: "#059669", blue: "#2563eb", cyan: "#0891b2",
  text: "#0D1520", text2: "#4B617A", text3: "#9AACC0",
  overlay: "#EFF3F9", brandDim: "#FF7A0012",
};

/* ════════════════════════════════════════════════════════════
   TYPES
════════════════════════════════════════════════════════════ */
interface Device {
  id: string;
  name: string;
  type: string;
  icon: string;
  color: string;
  on: boolean;
  power: number | null;
  battery: number | null;
  status: "online" | "offline";
}

interface Room {
  id: string;
  name: string;
  icon: string;
  color: string;
  devices: Device[];
}

/* ════════════════════════════════════════════════════════════
   SEED DATA
════════════════════════════════════════════════════════════ */
const SEED_ROOMS: Room[] = [
  {
    id: "r1", name: "Living Room", icon: "sofa", color: "#FF7A00",
    devices: [
      { id: "d1", name: "Smart Plug",      type: "Smart Plug",   icon: "plug",   color: "#FF7A00", on: true,  power: 420, battery: null, status: "online"  },
      { id: "d2", name: "Smart Thermostat",type: "Thermostat",   icon: "thermo", color: "#f43f5e", on: true,  power: 3,   battery: null, status: "online"  },
      { id: "d3", name: "Floor Lamp",      type: "Smart Bulb",   icon: "bulb",   color: "#3b82f6", on: false, power: 9,   battery: null, status: "online"  },
    ],
  },
  {
    id: "r2", name: "Kitchen", icon: "kitchen", color: "#F59E0B",
    devices: [
      { id: "d4", name: "Smart Switch",    type: "Smart Switch", icon: "switch", color: "#F59E0B", on: true,  power: 680, battery: null, status: "online"  },
      { id: "d5", name: "Fridge Monitor",  type: "Smart Plug",   icon: "plug",   color: "#10b981", on: true,  power: 90,  battery: null, status: "online"  },
    ],
  },
  {
    id: "r3", name: "Bedroom", icon: "bed", color: "#8b5cf6",
    devices: [
      { id: "d6", name: "Motion Sensor",   type: "Sensor",       icon: "motion", color: "#10b981", on: true,  power: null, battery: 74, status: "online"  },
      { id: "d7", name: "Air Sensor",      type: "Env. Sensor",  icon: "air",    color: "#3b82f6", on: true,  power: null, battery: 56, status: "online"  },
      { id: "d8", name: "Bedside Lamp",    type: "Smart Bulb",   icon: "bulb",   color: "#8b5cf6", on: true,  power: 7,   battery: null, status: "online"  },
    ],
  },
  {
    id: "r4", name: "Garage", icon: "garage", color: "#06b6d4",
    devices: [
      { id: "d9",  name: "EV Charger",     type: "EV Charger",   icon: "ev",     color: "#8b5cf6", on: true,  power: 7200, battery: null, status: "online"  },
      { id: "d10", name: "Garage Light",   type: "Smart Bulb",   icon: "bulb",   color: "#06b6d4", on: false, power: 18,   battery: null, status: "online"  },
    ],
  },
  {
    id: "r5", name: "Garden", icon: "garden", color: "#10b981",
    devices: [
      { id: "d11", name: "Water Valve",    type: "Smart Valve",  icon: "valve",  color: "#06b6d4", on: false, power: null, battery: 42, status: "offline" },
    ],
  },
  {
    id: "r6", name: "Office", icon: "office", color: "#3b82f6",
    devices: [
      { id: "d12", name: "Desk Lamp",      type: "Smart Bulb",   icon: "bulb",   color: "#3b82f6", on: true,  power: 9,   battery: null, status: "online"  },
      { id: "d13", name: "Smart Strip",    type: "Smart Plug",   icon: "plug",   color: "#FF7A00", on: true,  power: 210, battery: null, status: "online"  },
    ],
  },
];

const ROOM_ICONS = ["sofa","bed","kitchen","office","garage","garden","bath","gym","dining","storage","entrance","rooftop"];
const ROOM_COLORS = ["#FF7A00","#F59E0B","#10b981","#3b82f6","#8b5cf6","#f43f5e","#06b6d4","#ec4899"];

/* ════════════════════════════════════════════════════════════
   HOOKS
════════════════════════════════════════════════════════════ */
function useIsMobile(bp = 768) {
  const [v, setV] = React.useState(false);
  React.useEffect(() => {
    const fn = () => setV(window.innerWidth <= bp);
    fn(); window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, [bp]);
  return v;
}

/* ════════════════════════════════════════════════════════════
   ICONS
════════════════════════════════════════════════════════════ */
function Ico({ n, s = 16, c = "currentColor" }: { n: string; s?: number; c?: string }) {
  const p = { width: s, height: s, display: "inline-block" as const, flexShrink: 0 as const };
  const map: Record<string, React.ReactNode> = {
    sofa:    <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M2 14v-3a2 2 0 012-2h16a2 2 0 012 2v3" stroke={c} strokeWidth="1.7" strokeLinecap="round"/><path d="M2 14h20v3H2zM5 17v2M19 17v2M2 14a2 2 0 01-2-2V9h2M22 14a2 2 0 002-2V9h-2" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    bed:     <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M3 9V6a1 1 0 011-1h16a1 1 0 011 1v3M2 20v-5h20v5M2 15a3 3 0 013-3h14a3 3 0 013 3" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    kitchen: <svg {...p} viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" stroke={c} strokeWidth="1.7"/><circle cx="8" cy="8" r="2" stroke={c} strokeWidth="1.5"/><circle cx="16" cy="8" r="2" stroke={c} strokeWidth="1.5"/><line x1="3" y1="14" x2="21" y2="14" stroke={c} strokeWidth="1.5"/></svg>,
    office:  <svg {...p} viewBox="0 0 24 24" fill="none"><rect x="2" y="3" width="20" height="14" rx="2" stroke={c} strokeWidth="1.7"/><path d="M8 21h8M12 17v4" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    garage:  <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M3 10L12 3l9 7v10a1 1 0 01-1 1H4a1 1 0 01-1-1V10z" stroke={c} strokeWidth="1.7" strokeLinejoin="round"/><line x1="7" y1="14" x2="17" y2="14" stroke={c} strokeWidth="1.5" strokeLinecap="round"/><line x1="7" y1="17" x2="17" y2="17" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    garden:  <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M12 22V12M12 12C12 7 7 4 3 6c0 4 3 7 9 6M12 12c0-5 5-8 9-6-1 4-4 7-9 6" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    bath:    <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M4 12h16v4a4 4 0 01-4 4H8a4 4 0 01-4-4v-4zM4 12V6a2 2 0 012-2h2a2 2 0 012 2v1" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    gym:     <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M6 4v16M18 4v16M3 8h3M18 8h3M3 16h3M18 16h3M6 12h12" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    dining:  <svg {...p} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={c} strokeWidth="1.7"/><path d="M8 8v8M12 6v12M16 8v8" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    storage: <svg {...p} viewBox="0 0 24 24" fill="none"><rect x="2" y="3" width="20" height="5" rx="1" stroke={c} strokeWidth="1.7"/><rect x="2" y="10" width="20" height="5" rx="1" stroke={c} strokeWidth="1.7"/><rect x="2" y="17" width="20" height="4" rx="1" stroke={c} strokeWidth="1.7"/></svg>,
    entrance:<svg {...p} viewBox="0 0 24 24" fill="none"><path d="M3 21h18M3 7l9-4 9 4M4 7v14M20 7v14M10 21v-5h4v5" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    rooftop: <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M3 10L12 3l9 7" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><rect x="6" y="10" width="5" height="11" rx="1" stroke={c} strokeWidth="1.5"/><rect x="13" y="14" width="5" height="7" rx="1" stroke={c} strokeWidth="1.5"/></svg>,
    bulb:    <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M9 21h6M12 3a6 6 0 014.47 10.06A3 3 0 0115 16H9a3 3 0 01-1.47-2.94A6 6 0 0112 3z" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    plug:    <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M12 2v4M8 2v4M6 6h12v4a6 6 0 01-12 0V6z" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><line x1="12" y1="16" x2="12" y2="22" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    switch:  <svg {...p} viewBox="0 0 24 24" fill="none"><rect x="2" y="8" width="20" height="8" rx="4" stroke={c} strokeWidth="1.7"/><circle cx="16" cy="12" r="3" fill={c}/></svg>,
    thermo:  <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M14 14.76V3.5a2.5 2.5 0 00-5 0v11.26a4.5 4.5 0 105 0z" stroke={c} strokeWidth="1.7"/></svg>,
    motion:  <svg {...p} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="2.5" fill={c}/><path d="M6.8 6.8a7.5 7.5 0 000 10.4M17.2 6.8a7.5 7.5 0 010 10.4" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    air:     <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M9.59 4.59A2 2 0 1111 8H2M12.59 19.41A2 2 0 1014 16H2M17.73 7.73A2.5 2.5 0 1119.5 12H2" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    ev:      <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M5 17H19V11L16 7H8L5 11V17Z" stroke={c} strokeWidth="1.6" strokeLinejoin="round"/><circle cx="8" cy="17" r="2" stroke={c} strokeWidth="1.5"/><circle cx="16" cy="17" r="2" stroke={c} strokeWidth="1.5"/></svg>,
    valve:   <svg {...p} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" stroke={c} strokeWidth="1.7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    plus:    <svg {...p} viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke={c} strokeWidth="2.2" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke={c} strokeWidth="2.2" strokeLinecap="round"/></svg>,
    close:   <svg {...p} viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke={c} strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>,
    trash:   <svg {...p} viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke={c} strokeWidth="1.7" strokeLinecap="round"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    check:   <svg {...p} viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    zap:     <svg {...p} viewBox="0 0 24 24" fill="none"><path d="M13 2L4.5 13.5H11L10 22L20.5 10.5H14L13 2Z" fill={c}/></svg>,
  };
  return map[n] ?? <svg {...p} viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill={c} /></svg>;
}

const fmtPower = (w: number) => w >= 1000 ? `${(w / 1000).toFixed(1)}kW` : `${w}W`;

/* ════════════════════════════════════════════════════════════
   TOGGLE
════════════════════════════════════════════════════════════ */
function Toggle({ on, onChange, color }: { on: boolean; onChange: () => void; color: string }) {
  return (
    <div onClick={e => { e.stopPropagation(); onChange(); }}
      style={{ width: 38, height: 22, borderRadius: 11, cursor: "pointer", background: on ? color : "#374151", position: "relative", transition: "background 0.2s", flexShrink: 0, boxShadow: on ? `0 0 8px ${color}55` : "none" }}>
      <div style={{ position: "absolute", top: 3, left: on ? 19 : 3, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.3)" }} />
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   ADD ROOM MODAL
════════════════════════════════════════════════════════════ */
function AddRoomModal({ T, onAdd, onClose }: { T: any; onAdd: (name: string, icon: string, color: string) => void; onClose: () => void }) {
  const [name,  setName]  = useState("");
  const [icon,  setIcon]  = useState("sofa");
  const [color, setColor] = useState("#FF7A00");
  const valid = name.trim().length >= 2;

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 80, backdropFilter: "blur(5px)" }} />
      <div style={{ position: "fixed", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: "min(420px, calc(100vw - 24px))", background: T.card, borderRadius: 20, border: `1px solid ${T.border}`, zIndex: 90, boxShadow: "0 24px 64px rgba(0,0,0,0.45)", animation: "popIn 0.22s cubic-bezier(0.34,1.56,0.64,1)" }}>

        {/* header */}
        <div style={{ padding: "20px 20px 14px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: `${color}20`, border: `1px solid ${color}40`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ico n={icon} s={18} c={color} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: T.text }}>Add New Room</div>
            <div style={{ fontSize: 11, color: T.text2, marginTop: 2 }}>Configure and create a new room</div>
          </div>
          <button onClick={onClose} style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${T.border}`, background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ico n="close" s={14} c={T.text2} />
          </button>
        </div>

        <div style={{ padding: "18px 20px 20px", display: "flex", flexDirection: "column", gap: 16 }}>

          {/* name input */}
          <div>
            <label style={{ fontSize: 11, fontWeight: 700, color: T.text2, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>Room Name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Master Bedroom"
              autoFocus
              maxLength={24}
              style={{ width: "100%", padding: "10px 13px", borderRadius: 10, border: `1px solid ${name.length > 0 ? color + "60" : T.border}`, background: T.surface, color: T.text, fontSize: 14, fontWeight: 600, outline: "none", fontFamily: "inherit", transition: "border-color 0.2s" }}
            />
          </div>

          {/* icon picker */}
          <div>
            <label style={{ fontSize: 11, fontWeight: 700, color: T.text2, display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>Room Icon</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {ROOM_ICONS.map(ic => (
                <button key={ic} onClick={() => setIcon(ic)}
                  style={{ width: 42, height: 42, borderRadius: 11, border: `1.5px solid ${icon === ic ? color : T.border}`, background: icon === ic ? `${color}18` : T.surface, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}>
                  <Ico n={ic} s={16} c={icon === ic ? color : T.text2} />
                </button>
              ))}
            </div>
          </div>

          {/* color picker */}
          <div>
            <label style={{ fontSize: 11, fontWeight: 700, color: T.text2, display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>Room Color</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {ROOM_COLORS.map(col => (
                <button key={col} onClick={() => setColor(col)}
                  style={{ width: 30, height: 30, borderRadius: "50%", background: col, border: `2.5px solid ${color === col ? T.text : "transparent"}`, cursor: "pointer", transition: "all 0.15s", transform: color === col ? "scale(1.15)" : "scale(1)", boxShadow: color === col ? `0 0 0 3px ${col}35` : "none" }}>
                  {color === col && <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}><Ico n="check" s={12} c="#fff" /></div>}
                </button>
              ))}
            </div>
          </div>

          {/* submit */}
          <button
            onClick={() => { if (valid) { onAdd(name.trim(), icon, color); onClose(); } }}
            disabled={!valid}
            style={{ padding: "12px", borderRadius: 12, border: "none", background: valid ? `linear-gradient(135deg, ${color}, ${color}cc)` : T.border, color: valid ? "#fff" : T.text3, fontSize: 14, fontWeight: 800, cursor: valid ? "pointer" : "not-allowed", fontFamily: "inherit", transition: "all 0.2s", boxShadow: valid ? `0 0 20px ${color}40` : "none" }}>
            Create Room
          </button>
        </div>
      </div>
    </>
  );
}

/* ════════════════════════════════════════════════════════════
   DEVICE ROW inside room
════════════════════════════════════════════════════════════ */
function DeviceRow({ device, T, onToggle, idx }: { device: Device; T: any; onToggle: () => void; idx: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: idx % 2 === 1 ? T.cardAlt : "transparent", borderTop: `1px solid ${T.border}`, transition: "background 0.15s", opacity: device.status === "offline" ? 0.6 : 1 }}
      onMouseEnter={e => (e.currentTarget.style.background = T.surface)}
      onMouseLeave={e => (e.currentTarget.style.background = idx % 2 === 1 ? T.cardAlt : "transparent")}>
      {/* icon */}
      <div style={{ width: 32, height: 32, borderRadius: 9, background: `${device.color}18`, border: `1px solid ${device.color}30`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Ico n={device.icon} s={14} c={device.on && device.status === "online" ? device.color : device.color + "55"} />
      </div>
      {/* name */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{device.name}</div>
        <div style={{ fontSize: 10, color: T.text3 }}>{device.type}</div>
      </div>
      {/* power / battery */}
      <div style={{ fontSize: 11, fontWeight: 700, fontFamily: "'DM Mono',monospace", color: device.status === "offline" ? T.text3 : device.color, minWidth: 40, textAlign: "right" }}>
        {device.power !== null ? fmtPower(device.power) : device.battery !== null ? `🔋${device.battery}%` : ""}
      </div>
      {/* status dot */}
      <div style={{ width: 7, height: 7, borderRadius: "50%", background: device.status === "online" ? T.green : T.rose, boxShadow: device.status === "online" ? `0 0 6px ${T.green}` : "none", flexShrink: 0 }} />
      {/* toggle */}
      <Toggle on={device.on} onChange={onToggle} color={device.color} />
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   ROOM CARD
════════════════════════════════════════════════════════════ */
function RoomCard({ room, T, onToggleDevice, onDeleteRoom }: {
  room: Room; T: any;
  onToggleDevice: (roomId: string, deviceId: string) => void;
  onDeleteRoom: (roomId: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const [hovDel,   setHovDel]   = useState(false);

  const onlineCount  = room.devices.filter(d => d.status === "online").length;
  const activeCount  = room.devices.filter(d => d.on && d.status === "online").length;
  const totalPower   = room.devices.reduce((s, d) => s + (d.power ?? 0), 0);
  const allOn        = room.devices.every(d => d.on);

  return (
    <div style={{ borderRadius: 16, background: T.card, border: `1px solid ${T.border}`, overflow: "hidden", transition: "box-shadow 0.2s" }}>

      {/* Room header */}
      <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, background: T.card, cursor: "pointer" }}
        onClick={() => setExpanded(e => !e)}>

        {/* icon */}
        <div style={{ width: 44, height: 44, borderRadius: 13, background: `${room.color}18`, border: `1px solid ${room.color}35`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Ico n={room.icon} s={20} c={room.color} />
        </div>

        {/* name + stats */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: T.text, letterSpacing: "-0.01em" }}>{room.name}</div>
          <div style={{ fontSize: 11, color: T.text2, marginTop: 2, display: "flex", gap: 8 }}>
            <span><span style={{ color: T.green, fontWeight: 700 }}>{onlineCount}</span> online</span>
            <span style={{ color: T.text3 }}>·</span>
            <span><span style={{ color: room.color, fontWeight: 700 }}>{activeCount}</span> active</span>
            {totalPower > 0 && <>
              <span style={{ color: T.text3 }}>·</span>
              <span style={{ color: T.accent, fontWeight: 700, fontFamily: "'DM Mono',monospace", fontSize: 10 }}>{fmtPower(totalPower)}</span>
            </>}
          </div>
        </div>

        {/* device count badge */}
        <div style={{ padding: "3px 9px", borderRadius: 20, background: `${room.color}15`, border: `1px solid ${room.color}28`, fontSize: 11, fontWeight: 700, color: room.color }}>
          {room.devices.length} device{room.devices.length !== 1 ? "s" : ""}
        </div>

        {/* delete room */}
        <button
          onClick={e => { e.stopPropagation(); onDeleteRoom(room.id); }}
          onMouseEnter={() => setHovDel(true)}
          onMouseLeave={() => setHovDel(false)}
          style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${hovDel ? T.rose + "50" : T.border}`, background: hovDel ? `${T.rose}12` : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s", flexShrink: 0 }}>
          <Ico n="trash" s={13} c={hovDel ? T.rose : T.text3} />
        </button>

        {/* chevron */}
        <div style={{ transform: expanded ? "rotate(0deg)" : "rotate(-90deg)", transition: "transform 0.25s", fontSize: 10, color: T.text3 }}>
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none">
            <path d="M6 9l6 6 6-6" stroke={T.text3} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* Device list */}
      {expanded && (
        <div style={{ borderTop: `1px solid ${T.border}` }}>
          {room.devices.length === 0 ? (
            <div style={{ padding: "20px 16px", textAlign: "center" }}>
              <div style={{ fontSize: 12, color: T.text3 }}>No devices in this room yet</div>
            </div>
          ) : (
            room.devices.map((device, i) => (
              <DeviceRow
                key={device.id}
                device={device}
                T={T}
                idx={i}
                onToggle={() => onToggleDevice(room.id, device.id)}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PAGE
════════════════════════════════════════════════════════════ */
export default function RoomsPage() {
  let ctx: any = null;
  try { ctx = useTheme(); } catch {}
  const T = ctx?.T ?? DARK;

  const isMobile = useIsMobile(768);
  const [rooms,    setRooms]    = useState<Room[]>(SEED_ROOMS);
  const [showAdd,  setShowAdd]  = useState(false);
  const [search,   setSearch]   = useState("");

  /* toggle a device inside a room */
  const toggleDevice = useCallback((roomId: string, deviceId: string) => {
    setRooms(prev => prev.map(r =>
      r.id !== roomId ? r : {
        ...r,
        devices: r.devices.map(d => d.id !== deviceId ? d : { ...d, on: !d.on }),
      }
    ));
  }, []);

  /* delete a room */
  const deleteRoom = useCallback((roomId: string) => {
    setRooms(prev => prev.filter(r => r.id !== roomId));
  }, []);

  /* add a new room */
  const addRoom = useCallback((name: string, icon: string, color: string) => {
    const newRoom: Room = {
      id: `r${Date.now()}`,
      name, icon, color,
      devices: [],
    };
    setRooms(prev => [...prev, newRoom]);
  }, []);

  /* summary stats */
  const totalDevices = rooms.reduce((s, r) => s + r.devices.length, 0);
  const totalOnline  = rooms.reduce((s, r) => s + r.devices.filter(d => d.status === "online").length, 0);
  const totalPower   = rooms.reduce((s, r) => s + r.devices.reduce((ss, d) => ss + (d.power ?? 0), 0), 0);

  /* filtered rooms */
  const filtered = rooms.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.devices.some(d => d.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ minHeight: "100vh", background: T.bg, color: T.text, fontFamily: "'DM Sans',system-ui,-apple-system,sans-serif",}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700;9..40,800;9..40,900&family=DM+Mono:wght@400;500;700&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;height:5px;}
        ::-webkit-scrollbar-thumb{background:${T.border};border-radius:99px;}
        button,input{font-family:inherit;}
        @keyframes pulse-dot{0%,100%{opacity:1;}50%{opacity:0.4;}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
        @keyframes popIn{from{opacity:0;transform:translate(-50%,-50%) scale(0.93);}to{opacity:1;transform:translate(-50%,-50%) scale(1);}}
        .fu {animation:fadeUp .35s ease both;}
        .fu1{animation:fadeUp .35s .06s ease both;}
        .fu2{animation:fadeUp .35s .12s ease both;}
        .stat-scroll{display:flex;gap:10px;overflow-x:auto;padding-bottom:2px;-ms-overflow-style:none;scrollbar-width:none;}
        .stat-scroll::-webkit-scrollbar{display:none;}
      `}</style>

      <main style={{ maxWidth: 900, margin: "0 auto", padding: isMobile ? "14px 12px 100px" : "22px 24px 52px" }}>

        {/* ── PAGE HEADER ── */}
        <div className="fu" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
          <div>
            <h1 style={{ fontSize: isMobile ? 20 : 24, fontWeight: 900, color: T.text, letterSpacing: "-0.025em", lineHeight: 1 }}>Rooms</h1>
            <p style={{ fontSize: 12, color: T.text2, marginTop: 4 }}>
              <span style={{ color: T.brand, fontWeight: 700 }}>{rooms.length} rooms</span>
              <span style={{ color: T.text3 }}> · {totalDevices} devices · </span>
              <span style={{ color: T.green, fontWeight: 700 }}>{totalOnline} online</span>
            </p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 11, border: "none", background: "linear-gradient(135deg,#FF7A00,#d4600a)", color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer", boxShadow: "0 0 16px rgba(255,122,0,0.4)", transition: "all 0.18s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 0 26px rgba(255,122,0,0.6)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 0 16px rgba(255,122,0,0.4)"; }}>
            <Ico n="plus" s={14} c="#fff" />
            {!isMobile && "Add Room"}
            {isMobile && "Add"}
          </button>
        </div>

        {/* ── SUMMARY PILLS ── */}
        <div className="fu1">
          <div className="stat-scroll" style={{ marginBottom: 16 }}>
            {[
              { label: "Rooms",       value: rooms.length,                                                  color: T.brand,  unit: "total"   },
              { label: "Devices",     value: totalDevices,                                                  color: T.blue,   unit: "paired"  },
              { label: "Online",      value: totalOnline,                                                   color: T.green,  unit: "active"  },
              { label: "Live Draw",   value: totalPower >= 1000 ? `${(totalPower/1000).toFixed(1)}` : totalPower, color: T.accent, unit: totalPower >= 1000 ? "kW" : "W" },
            ].map(item => (
              <div key={item.label} style={{ flexShrink: 0, width: 130, padding: "12px 14px", borderRadius: 14, background: T.card, border: `1px solid ${T.border}`, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: -14, right: -14, width: 54, height: 54, borderRadius: "50%", background: `${item.color}0d` }} />
                <div style={{ fontSize: 10, color: T.text2, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 5 }}>{item.label}</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: item.color, fontFamily: "'DM Mono',monospace", lineHeight: 1 }}>{item.value}</div>
                <div style={{ fontSize: 10, color: T.text2, marginTop: 4 }}>{item.unit}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SEARCH ── */}
        <div className="fu2" style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 13px", borderRadius: 12, background: T.card, border: `1px solid ${T.border}` }}>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke={T.text3} strokeWidth="1.7"/><path d="M21 21l-4.35-4.35" stroke={T.text3} strokeWidth="1.7" strokeLinecap="round"/></svg>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search rooms or devices…"
              style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: 13, color: T.text }}
            />
            {search && (
              <button onClick={() => setSearch("")} style={{ background: "none", border: "none", cursor: "pointer", padding: 2, display: "flex" }}>
                <Ico n="close" s={13} c={T.text3} />
              </button>
            )}
          </div>
        </div>

        {/* ── ROOM CARDS ── */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", background: T.card, borderRadius: 16, border: `1px solid ${T.border}` }}>
            <div style={{ fontSize: 14, color: T.text2, fontWeight: 600 }}>No rooms found</div>
            <div style={{ fontSize: 12, color: T.text3, marginTop: 6 }}>Try a different search or add a new room</div>
            <button onClick={() => setShowAdd(true)} style={{ marginTop: 16, padding: "9px 20px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#FF7A00,#d4600a)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              Add Room
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map(room => (
              <div key={room.id} style={{ animation: "fadeUp 0.35s ease both" }}>
                <RoomCard
                  room={room}
                  T={T}
                  onToggleDevice={toggleDevice}
                  onDeleteRoom={deleteRoom}
                />
              </div>
            ))}
          </div>
        )}

        {/* ── ADD ROOM CTA (when no rooms) ── */}
        {rooms.length === 0 && (
          <div style={{ textAlign: "center", marginTop: 24, padding: "32px 20px", background: T.card, borderRadius: 16, border: `1.5px dashed ${T.border}` }}>
            <div style={{ width: 52, height: 52, borderRadius: 16, background: T.brandDim, border: `1px solid ${T.brand}30`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
              <Ico n="plus" s={22} c={T.brand} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: T.text, marginBottom: 6 }}>No Rooms Yet</div>
            <div style={{ fontSize: 12, color: T.text3, marginBottom: 16 }}>Create your first room to start organising devices</div>
            <button onClick={() => setShowAdd(true)} style={{ padding: "10px 24px", borderRadius: 11, border: "none", background: "linear-gradient(135deg,#FF7A00,#d4600a)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: "0 0 16px rgba(255,122,0,0.35)" }}>
              Create First Room
            </button>
          </div>
        )}

      </main>

      {showAdd && <AddRoomModal T={T} onAdd={addRoom} onClose={() => setShowAdd(false)} />}
    </div>
  );
}