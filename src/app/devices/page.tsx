"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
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
type Protocol = "wifi" | "bluetooth" | "zigbee" | "zwave" | "matter";
type DeviceStatus = "online" | "offline" | "pairing" | "error";
type ViewMode = "grid" | "list";

interface SmartDevice {
  id: string;
  name: string;
  type: string;
  protocol: Protocol;
  status: DeviceStatus;
  room: string;
  power: number | null;
  battery: number | null;
  signal: number;
  ip?: string;
  mac: string;
  firmware: string;
  lastSeen: string;
  controllable: boolean;
  on: boolean;
  brightness?: number;
  temperature?: number;
  icon: string;
  accentColor: string;
}

/* ════════════════════════════════════════════════════════════
   SEED DATA
════════════════════════════════════════════════════════════ */
const PAIRED: SmartDevice[] = [
  { id:"p1",  name:"Living Room Smart Plug",  type:"Smart Plug",      protocol:"wifi",      status:"online",  room:"Living Room",  power:420,  battery:null, signal:92, ip:"192.168.1.101", mac:"A4:CF:12:8B:01:11", firmware:"v2.4.1", lastSeen:"just now",   controllable:true,  on:true,  icon:"plug",    accentColor:"#FF7A00" },
  { id:"p2",  name:"Kitchen Smart Switch",    type:"Smart Switch",    protocol:"wifi",      status:"online",  room:"Kitchen",      power:680,  battery:null, signal:85, ip:"192.168.1.102", mac:"A4:CF:12:8B:02:22", firmware:"v1.8.3", lastSeen:"just now",   controllable:true,  on:true,  icon:"switch",  accentColor:"#F59E0B" },
  { id:"p3",  name:"Office Desk Lamp",        type:"Smart Bulb",      protocol:"zigbee",    status:"online",  room:"Office",       power:9,    battery:null, signal:78, mac:"B8:27:EB:5C:03:33",                     firmware:"v3.1.0", lastSeen:"2 min ago",  controllable:true,  on:true,  brightness:80, icon:"bulb",    accentColor:"#3b82f6" },
  { id:"p4",  name:"Bedroom Motion Sensor",   type:"Motion Sensor",   protocol:"zigbee",    status:"online",  room:"Bedroom",      power:null, battery:74,   signal:88, mac:"B8:27:EB:5C:04:44",                     firmware:"v2.0.2", lastSeen:"5 min ago",  controllable:false, on:true,  icon:"motion",  accentColor:"#10b981" },
  { id:"p5",  name:"EV Charger",              type:"EV Charger",      protocol:"wifi",      status:"online",  room:"Garage",       power:7200, battery:null, signal:71, ip:"192.168.1.105", mac:"DC:A6:32:6F:05:55", firmware:"v4.2.0", lastSeen:"just now",   controllable:true,  on:true,  icon:"ev",      accentColor:"#8b5cf6" },
  { id:"p6",  name:"Smart Thermostat",        type:"Thermostat",      protocol:"wifi",      status:"online",  room:"Living Room",  power:3,    battery:null, signal:96, ip:"192.168.1.106", mac:"E4:5F:01:A3:06:66", firmware:"v5.0.1", lastSeen:"just now",   controllable:true,  on:true,  temperature:21, icon:"thermo",  accentColor:"#f43f5e" },
  { id:"p7",  name:"Garden Valve Controller", type:"Smart Valve",     protocol:"zwave",     status:"offline", room:"Garden",       power:null, battery:42,   signal:34, mac:"CC:86:EC:2A:07:77",                     firmware:"v1.2.0", lastSeen:"2 hrs ago",  controllable:true,  on:false, icon:"valve",   accentColor:"#06b6d4" },
  { id:"p8",  name:"Doorbell Camera",         type:"Security Camera", protocol:"wifi",      status:"online",  room:"Entrance",     power:8,    battery:null, signal:88, ip:"192.168.1.108", mac:"F0:9F:C2:1B:08:88", firmware:"v2.9.4", lastSeen:"just now",   controllable:false, on:true,  icon:"camera",  accentColor:"#10b981" },
  { id:"p9",  name:"Smart Lock",              type:"Smart Lock",      protocol:"bluetooth", status:"online",  room:"Entrance",     power:null, battery:88,   signal:62, mac:"78:DB:2F:4E:09:99",                     firmware:"v3.3.2", lastSeen:"10 min ago", controllable:true,  on:true,  icon:"lock",    accentColor:"#F59E0B" },
  { id:"p10", name:"Solar Inverter",          type:"Solar Inverter",  protocol:"wifi",      status:"online",  room:"Rooftop",      power:2400, battery:null, signal:99, ip:"192.168.1.110", mac:"30:AE:A4:0C:10:AA", firmware:"v6.1.0", lastSeen:"just now",   controllable:false, on:true,  icon:"solar",   accentColor:"#F59E0B" },
  { id:"p11", name:"Home Battery Pack",       type:"Battery Storage", protocol:"wifi",      status:"online",  room:"Utility",      power:500,  battery:73,   signal:94, ip:"192.168.1.111", mac:"18:FE:34:11:11:BB", firmware:"v2.2.5", lastSeen:"just now",   controllable:true,  on:true,  icon:"battery", accentColor:"#10b981" },
  { id:"p12", name:"Air Quality Sensor",      type:"Env. Sensor",     protocol:"bluetooth", status:"online",  room:"Bedroom",      power:null, battery:56,   signal:55, mac:"50:02:91:12:12:CC",                     firmware:"v1.5.0", lastSeen:"30 min ago", controllable:false, on:true,  icon:"air",     accentColor:"#3b82f6" },
];

const SCANNABLE: SmartDevice[] = [
  { id:"s1", name:"Philips Hue Bridge",  type:"Smart Hub",     protocol:"wifi",      status:"pairing", room:"", power:null, battery:null, signal:90, ip:"192.168.1.200", mac:"00:17:88:AA:BB:01", firmware:"1.56.1", lastSeen:"found now", controllable:false, on:false, icon:"bulb",    accentColor:"#F59E0B" },
  { id:"s2", name:"SONOS Era 100",       type:"Smart Speaker", protocol:"wifi",      status:"pairing", room:"", power:null, battery:null, signal:78, ip:"192.168.1.201", mac:"94:9F:3E:CC:DD:02", firmware:"80.1.1", lastSeen:"found now", controllable:true,  on:false, icon:"speaker", accentColor:"#8b5cf6" },
  { id:"s3", name:"Xiaomi Temp Sensor",  type:"Env. Sensor",   protocol:"bluetooth", status:"pairing", room:"", power:null, battery:91,   signal:62, mac:"58:2D:34:EE:FF:03",                     firmware:"v1.0.3", lastSeen:"found now", controllable:false, on:true,  icon:"thermo",  accentColor:"#10b981" },
  { id:"s4", name:"TP-Link Tapo P110",   type:"Smart Plug",    protocol:"wifi",      status:"pairing", room:"", power:null, battery:null, signal:85, ip:"192.168.1.203", mac:"50:91:E3:11:22:04", firmware:"v1.2.4", lastSeen:"found now", controllable:true,  on:false, icon:"plug",    accentColor:"#FF7A00" },
  { id:"s5", name:"IKEA Dirigera Hub",   type:"Smart Hub",     protocol:"matter",    status:"pairing", room:"", power:null, battery:null, signal:80, ip:"192.168.1.204", mac:"A0:B1:C2:D3:E4:F5", firmware:"v1.1.0", lastSeen:"found now", controllable:false, on:false, icon:"hub",     accentColor:"#06b6d4" },
  { id:"s6", name:"Yale Smart Deadbolt", type:"Smart Lock",    protocol:"zwave",     status:"pairing", room:"", power:null, battery:67,   signal:58, mac:"CC:AA:BB:DD:EE:06",                     firmware:"v3.0.1", lastSeen:"found now", controllable:true,  on:true,  icon:"lock",    accentColor:"#F59E0B" },
];

const ROOMS = ["All Rooms","Living Room","Kitchen","Office","Bedroom","Garage","Garden","Entrance","Rooftop","Utility"];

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

/* ════════════════════════════════════════════════════════════
   ICONS
════════════════════════════════════════════════════════════ */
function Ico({ n, s = 16, c = "currentColor" }: { n: string; s?: number; c?: string }) {
  const d = { width: s, height: s, display: "inline-block" as const, flexShrink: 0 as const };
  const map: Record<string, React.ReactNode> = {
    plug:     <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M12 2v4M8 2v4M6 6h12v4a6 6 0 01-12 0V6z" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><line x1="12" y1="16" x2="12" y2="22" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    switch:   <svg {...d} viewBox="0 0 24 24" fill="none"><rect x="2" y="8" width="20" height="8" rx="4" stroke={c} strokeWidth="1.7"/><circle cx="16" cy="12" r="3" fill={c}/></svg>,
    bulb:     <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M9 21h6M12 3a6 6 0 014.47 10.06A3 3 0 0115 16H9a3 3 0 01-1.47-2.94A6 6 0 0112 3z" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    motion:   <svg {...d} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="2.5" fill={c}/><path d="M6.8 6.8a7.5 7.5 0 000 10.4M17.2 6.8a7.5 7.5 0 010 10.4M4 4a11 11 0 000 16M20 4a11 11 0 010 16" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    ev:       <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M5 17H19V11L16 7H8L5 11V17Z" stroke={c} strokeWidth="1.6" strokeLinejoin="round"/><circle cx="8" cy="17" r="2" stroke={c} strokeWidth="1.5"/><circle cx="16" cy="17" r="2" stroke={c} strokeWidth="1.5"/><path d="M13 3v4M11 3v4" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    thermo:   <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M14 14.76V3.5a2.5 2.5 0 00-5 0v11.26a4.5 4.5 0 105 0z" stroke={c} strokeWidth="1.7"/></svg>,
    valve:    <svg {...d} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" stroke={c} strokeWidth="1.7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    camera:   <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M23 7l-7 5 7 5V7z" stroke={c} strokeWidth="1.7" strokeLinejoin="round"/><rect x="1" y="5" width="15" height="14" rx="2" stroke={c} strokeWidth="1.7"/></svg>,
    lock:     <svg {...d} viewBox="0 0 24 24" fill="none"><rect x="5" y="11" width="14" height="10" rx="2" stroke={c} strokeWidth="1.7"/><path d="M8 11V7a4 4 0 018 0v4" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    solar:    <svg {...d} viewBox="0 0 24 24" fill="none"><rect x="2" y="7" width="20" height="11" rx="2" stroke={c} strokeWidth="1.5"/><path d="M7 7V5M12 7V4M17 7V5M2 12h20" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    battery:  <svg {...d} viewBox="0 0 24 24" fill="none"><rect x="2" y="7" width="18" height="10" rx="2" stroke={c} strokeWidth="1.5"/><rect x="20" y="10" width="2" height="4" rx="1" fill={c}/><rect x="4" y="9" width="9" height="6" rx="1" fill={c}/></svg>,
    air:      <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M9.59 4.59A2 2 0 1111 8H2M12.59 19.41A2 2 0 1014 16H2M17.73 7.73A2.5 2.5 0 1119.5 12H2" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    speaker:  <svg {...d} viewBox="0 0 24 24" fill="none"><rect x="4" y="2" width="16" height="20" rx="2" stroke={c} strokeWidth="1.7"/><circle cx="12" cy="14" r="3" stroke={c} strokeWidth="1.7"/><circle cx="12" cy="7" r="1" fill={c}/></svg>,
    hub:      <svg {...d} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke={c} strokeWidth="1.7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    wifi:     <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M5 12.55a11 11 0 0114.08 0M1.42 9a16 16 0 0121.16 0M8.53 16.11a6 6 0 016.95 0M12 20h.01" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    bt:       <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M6.5 6.5l11 11L12 23V1l5.5 5.5-11 11" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    zigbee:   <svg {...d} viewBox="0 0 24 24" fill="none"><polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5" stroke={c} strokeWidth="1.6" fill="none"/><circle cx="12" cy="12" r="2.5" fill={c}/></svg>,
    zwave:    <svg {...d} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={c} strokeWidth="1.5"/><path d="M8 9h8L8 15h8" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    matter:   <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M12 3L4 7.5v9L12 21l8-4.5v-9L12 3z" stroke={c} strokeWidth="1.6"/><path d="M12 3v18M4 7.5l8 4.5 8-4.5" stroke={c} strokeWidth="1.3"/></svg>,
    search:   <svg {...d} viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke={c} strokeWidth="1.7"/><path d="M21 21l-4.35-4.35" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    scan:     <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M3 9V5a2 2 0 012-2h4M3 15v4a2 2 0 002 2h4M21 9V5a2 2 0 00-2-2h-4M21 15v4a2 2 0 01-2 2h-4" stroke={c} strokeWidth="1.7" strokeLinecap="round"/><line x1="7" y1="12" x2="17" y2="12" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>,
    plus:     <svg {...d} viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke={c} strokeWidth="2.2" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke={c} strokeWidth="2.2" strokeLinecap="round"/></svg>,
    close:    <svg {...d} viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke={c} strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>,
    refresh:  <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M23 4v6h-6M1 20v-6h6" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    check:    <svg {...d} viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    cog:      <svg {...d} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke={c} strokeWidth="1.7"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke={c} strokeWidth="1.7"/></svg>,
    trash:    <svg {...d} viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke={c} strokeWidth="1.7" strokeLinecap="round"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    phone:    <svg {...d} viewBox="0 0 24 24" fill="none"><rect x="5" y="2" width="14" height="20" rx="3" stroke={c} strokeWidth="1.7"/><circle cx="12" cy="18" r="1" fill={c}/><line x1="9" y1="6" x2="15" y2="6" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    grid:     <svg {...d} viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.7"/></svg>,
    list:     <svg {...d} viewBox="0 0 24 24" fill="none"><line x1="9" y1="6" x2="20" y2="6" stroke={c} strokeWidth="1.7" strokeLinecap="round"/><line x1="9" y1="12" x2="20" y2="12" stroke={c} strokeWidth="1.7" strokeLinecap="round"/><line x1="9" y1="18" x2="20" y2="18" stroke={c} strokeWidth="1.7" strokeLinecap="round"/><circle cx="4" cy="6" r="1.5" fill={c}/><circle cx="4" cy="12" r="1.5" fill={c}/><circle cx="4" cy="18" r="1.5" fill={c}/></svg>,
    move:     <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M12 2v20M2 12h20" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    warning:  <svg {...d} viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke={c} strokeWidth="1.7"/><line x1="12" y1="9" x2="12" y2="13" stroke={c} strokeWidth="1.7" strokeLinecap="round"/><circle cx="12" cy="17" r="1" fill={c}/></svg>,
  };
  return map[n] ?? <svg {...d} viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill={c} /></svg>;
}

/* ════════════════════════════════════════════════════════════
   HELPERS
════════════════════════════════════════════════════════════ */
const protoIcon  = (p: Protocol) => ({ wifi:"wifi", bluetooth:"bt", zigbee:"zigbee", zwave:"zwave", matter:"matter" }[p]);
const protoColor = (p: Protocol, T: any) => ({ wifi:T.blue, bluetooth:T.violet, zigbee:T.cyan, zwave:T.green, matter:T.brand }[p]);
const sigColor   = (s: number, T: any) => s >= 70 ? T.green : s >= 40 ? T.accent : T.rose;
const batColor   = (b: number, T: any) => b >= 50 ? T.green : b >= 25 ? T.accent : T.rose;
const fmtPower   = (w: number) => w >= 1000 ? `${(w/1000).toFixed(1)} kW` : `${w} W`;

function SigBars({ s, T }: { s: number; T: any }) {
  const col = sigColor(s, T);
  return (
    <svg width={16} height={14} viewBox="0 0 16 14">
      {[{h:3,y:11,a:s>0},{h:5,y:9,a:s>=30},{h:8,y:6,a:s>=55},{h:11,y:3,a:s>=75}].map((b,i)=>(
        <rect key={i} x={i*4} y={b.y} width={3} height={b.h} rx={1} fill={b.a ? col : T.border} />
      ))}
    </svg>
  );
}

/* ════════════════════════════════════════════════════════════
   TOGGLE
════════════════════════════════════════════════════════════ */
function Toggle({ on, onChange, color, disabled }: { on:boolean; onChange:()=>void; color:string; disabled?:boolean }) {
  return (
    <div onClick={e=>{e.stopPropagation();if(!disabled)onChange();}} style={{ width:40, height:23, borderRadius:12, cursor:disabled?"not-allowed":"pointer", background:on?color:"#2d3748", position:"relative", transition:"background 0.22s", flexShrink:0, opacity:disabled?0.5:1, boxShadow:on?`0 0 8px ${color}60`:"none" }}>
      <div style={{ position:"absolute", top:3.5, left:on?20:3.5, width:16, height:16, borderRadius:"50%", background:"#fff", transition:"left 0.22s", boxShadow:"0 1px 4px rgba(0,0,0,0.35)" }} />
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   STATUS BADGE
════════════════════════════════════════════════════════════ */
function StatusBadge({ status, T }: { status: DeviceStatus; T: any }) {
  const cfg = { online:{bg:T.green,label:"Online",pulse:true}, offline:{bg:T.rose,label:"Offline",pulse:false}, pairing:{bg:T.accent,label:"Pairing",pulse:true}, error:{bg:T.rose,label:"Error",pulse:false} }[status];
  return (
    <div style={{ display:"flex", alignItems:"center", gap:5, padding:"3px 8px", borderRadius:20, background:`${cfg.bg}18`, border:`1px solid ${cfg.bg}35`, fontSize:10, fontWeight:700, color:cfg.bg }}>
      {cfg.pulse && <div style={{ width:6, height:6, borderRadius:"50%", background:cfg.bg, animation:"pulse-dot 2s infinite" }} />}
      {cfg.label}
    </div>
  );
}

function ProtoBadge({ protocol, T }: { protocol: Protocol; T: any }) {
  const col = protoColor(protocol, T);
  return (
    <div style={{ display:"flex", alignItems:"center", gap:4, padding:"2px 8px", borderRadius:20, background:`${col}14`, border:`1px solid ${col}28`, fontSize:10, fontWeight:600, color:col }}>
      <Ico n={protoIcon(protocol)!} s={10} c={col} />
      {protocol.charAt(0).toUpperCase() + protocol.slice(1)}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   SCAN RADAR
════════════════════════════════════════════════════════════ */
function ScanRadar({ active, found, T }: { active:boolean; found:number; T:any }) {
  const blips = [{top:"22%",left:"62%"},{top:"58%",left:"18%"},{top:"38%",left:"74%"},{top:"70%",left:"55%"},{top:"25%",left:"38%"},{top:"62%",left:"72%"}];
  return (
    <div style={{ position:"relative", width:160, height:160, margin:"0 auto 4px" }}>
      {[0.32,0.58,0.84].map((r,i)=>(
        <div key={i} style={{ position:"absolute", inset:`${(1-r)*50}%`, borderRadius:"50%", border:`1px solid ${T.brand}${active?"28":"14"}`, transition:"border-color 0.4s" }} />
      ))}
      {active && (
        <div style={{ position:"absolute", inset:0, borderRadius:"50%", background:`conic-gradient(${T.brand}38 0deg, ${T.brand}0a 55deg, transparent 85deg)`, animation:"radarSweep 1.8s linear infinite" }} />
      )}
      {blips.slice(0, found).map((pos,i)=>(
        <div key={i} style={{ position:"absolute", ...pos, width:8, height:8, animation:`blipFade 0.4s ${i*0.12}s ease both` }}>
          <div style={{ position:"absolute", inset:0, borderRadius:"50%", background:T.brand, opacity:0.3, animation:"ping 1.9s infinite" }} />
          <div style={{ position:"relative", width:8, height:8, borderRadius:"50%", background:T.brand }} />
        </div>
      ))}
      <div style={{ position:"absolute", inset:"38%", borderRadius:"50%", background:active?`radial-gradient(circle,${T.brand}50,${T.brand}18)`:`radial-gradient(circle,${T.brandDim},transparent)`, border:`2px solid ${T.brand}${active?"90":"40"}`, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.3s", boxShadow:active?`0 0 20px ${T.brand}40`:"none" }}>
        <div style={{ animation:active?"spin 1.6s linear infinite":"none" }}>
          <Ico n="scan" s={22} c={T.brand} />
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   DEVICE CARD
════════════════════════════════════════════════════════════ */
function DeviceCard({ d, T, onToggle, onClick }: { d:SmartDevice; T:any; onToggle:(id:string)=>void; onClick:()=>void }) {
  const [hov,setHov] = useState(false);
  const dim = !d.on || d.status === "offline";
  return (
    <div onClick={onClick} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ borderRadius:16, padding:16, cursor:"pointer", background:T.card, border:`1px solid ${hov&&d.status!=="offline"?d.accentColor+"55":T.border}`, transition:"all 0.2s", transform:hov?"translateY(-2px)":"none", boxShadow:hov?`0 8px 32px ${d.accentColor}14`:"none", position:"relative", overflow:"hidden", opacity:d.status==="offline"?0.65:1 }}>
      <div style={{ position:"absolute", top:-18, right:-18, width:72, height:72, borderRadius:"50%", background:`${d.accentColor}${dim?"08":"12"}`, transition:"all 0.3s" }} />
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:12 }}>
        <div style={{ width:42, height:42, borderRadius:13, background:`${d.accentColor}${dim?"10":"1A"}`, border:`1px solid ${d.accentColor}${dim?"20":"38"}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <Ico n={d.icon} s={18} c={dim?d.accentColor+"80":d.accentColor} />
        </div>
        {d.controllable ? <Toggle on={d.on} onChange={()=>onToggle(d.id)} color={d.accentColor} /> : <StatusBadge status={d.status} T={T} />}
      </div>
      <div style={{ fontSize:13, fontWeight:700, color:T.text, marginBottom:2, lineHeight:1.3 }}>{d.name}</div>
      <div style={{ fontSize:11, color:T.text2, marginBottom:10 }}>{d.type} · {d.room||"—"}</div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:10 }}>
        {d.power!==null&&<span style={{ fontSize:11, fontWeight:700, fontFamily:"'DM Mono',monospace", color:dim?T.text3:d.accentColor, padding:"2px 8px", borderRadius:20, background:`${d.accentColor}${dim?"08":"12"}` }}>{fmtPower(d.power)}</span>}
        {d.battery!==null&&<span style={{ fontSize:11, fontWeight:700, fontFamily:"'DM Mono',monospace", color:batColor(d.battery,T), padding:"2px 8px", borderRadius:20, background:`${batColor(d.battery,T)}14` }}>🔋 {d.battery}%</span>}
        {d.brightness!==undefined&&d.on&&<span style={{ fontSize:11, fontWeight:700, color:T.accent, padding:"2px 8px", borderRadius:20, background:`${T.accent}12` }}>☀ {d.brightness}%</span>}
        {d.temperature!==undefined&&<span style={{ fontSize:11, fontWeight:700, color:T.cyan, padding:"2px 8px", borderRadius:20, background:`${T.cyan}12` }}>{d.temperature}°C</span>}
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:6, paddingTop:10, borderTop:`1px solid ${T.border}` }}>
        <Ico n={protoIcon(d.protocol)!} s={12} c={protoColor(d.protocol,T)} />
        <span style={{ fontSize:10, color:T.text3, flex:1, textTransform:"capitalize" }}>{d.protocol}</span>
        <SigBars s={d.signal} T={T} />
        <span style={{ fontSize:10, fontFamily:"'DM Mono',monospace", color:sigColor(d.signal,T) }}>{d.signal}%</span>
        {d.status==="online"&&<span style={{ position:"relative", width:8, height:8, display:"flex" }}><span style={{ position:"absolute", inset:0, borderRadius:"50%", background:T.green, opacity:0.3, animation:"ping 1.9s infinite" }}/><span style={{ position:"relative", display:"block", width:8, height:8, borderRadius:"50%", background:T.green }}/></span>}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   DEVICE ROW
════════════════════════════════════════════════════════════ */
function DeviceRow({ d, T, onToggle, onClick, idx }: { d:SmartDevice; T:any; onToggle:(id:string)=>void; onClick:()=>void; idx:number }) {
  return (
    <div onClick={onClick}
      style={{ display:"flex", alignItems:"center", gap:12, padding:"11px 16px", cursor:"pointer", borderTop:`1px solid ${T.border}`, background:idx%2===1?T.cardAlt:"transparent", opacity:d.status==="offline"?0.65:1, transition:"background 0.15s" }}
      onMouseEnter={e=>(e.currentTarget.style.background=T.surface)}
      onMouseLeave={e=>(e.currentTarget.style.background=idx%2===1?T.cardAlt:"transparent")}
    >
      <div style={{ width:36, height:36, borderRadius:11, background:`${d.accentColor}18`, border:`1px solid ${d.accentColor}30`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
        <Ico n={d.icon} s={15} c={d.accentColor} />
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:13, fontWeight:700, color:T.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{d.name}</div>
        <div style={{ fontSize:11, color:T.text2 }}>{d.type} · {d.room||"—"}</div>
      </div>
      <ProtoBadge protocol={d.protocol} T={T} />
      <div style={{ minWidth:60, textAlign:"right" }}>
        {d.power!==null&&<span style={{ fontSize:12, fontWeight:700, fontFamily:"'DM Mono',monospace", color:d.accentColor }}>{fmtPower(d.power)}</span>}
        {d.battery!==null&&<span style={{ fontSize:12, fontWeight:700, fontFamily:"'DM Mono',monospace", color:batColor(d.battery,T) }}>{d.battery}%</span>}
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:5, minWidth:46 }}>
        <SigBars s={d.signal} T={T} />
        <span style={{ fontSize:10, fontFamily:"'DM Mono',monospace", color:sigColor(d.signal,T) }}>{d.signal}</span>
      </div>
      {d.controllable ? <Toggle on={d.on} onChange={()=>onToggle(d.id)} color={d.accentColor} />
        : <div style={{ width:40, display:"flex", justifyContent:"center" }}><StatusBadge status={d.status} T={T} /></div>}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   DEVICE DETAIL DRAWER
════════════════════════════════════════════════════════════ */
function Drawer({ d, T, onClose, onToggle, onRemove }: { d:SmartDevice|null; T:any; onClose:()=>void; onToggle:(id:string)=>void; onRemove:(id:string)=>void }) {
  if (!d) return null;
  return (
    <>
      <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.55)", zIndex:80, backdropFilter:"blur(4px)" }} />
      <div style={{ position:"fixed", right:0, top:0, bottom:0, width:"min(420px,100vw)", background:T.card, borderLeft:`1px solid ${T.border}`, zIndex:90, display:"flex", flexDirection:"column", boxShadow:"-12px 0 48px rgba(0,0,0,0.35)", animation:"slideRight 0.25s cubic-bezier(0.4,0,0.2,1)" }}>
        {/* header */}
        <div style={{ padding:"20px 20px 16px", borderBottom:`1px solid ${T.border}`, display:"flex", gap:14, alignItems:"center" }}>
          <div style={{ width:52, height:52, borderRadius:15, background:`${d.accentColor}18`, border:`1px solid ${d.accentColor}35`, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <Ico n={d.icon} s={24} c={d.accentColor} />
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:17, fontWeight:800, color:T.text }}>{d.name}</div>
            <div style={{ fontSize:12, color:T.text2, marginTop:2 }}>{d.type}</div>
          </div>
          <button onClick={onClose} style={{ width:32, height:32, borderRadius:9, border:`1px solid ${T.border}`, background:"transparent", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <Ico n="close" s={14} c={T.text2} />
          </button>
        </div>

        <div style={{ flex:1, overflowY:"auto", padding:"20px" }}>
          {/* status + control */}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 16px", borderRadius:13, background:`${d.accentColor}0d`, border:`1px solid ${d.accentColor}25`, marginBottom:16 }}>
            <div>
              <div style={{ fontSize:11, color:T.text2, marginBottom:4 }}>Status</div>
              <StatusBadge status={d.status} T={T} />
            </div>
            {d.controllable && (
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <span style={{ fontSize:12, color:T.text2, fontWeight:600 }}>{d.on?"ON":"OFF"}</span>
                <Toggle on={d.on} onChange={()=>onToggle(d.id)} color={d.accentColor} />
              </div>
            )}
          </div>

          {/* stat tiles */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
            {[
              d.power!==null&&{label:"Live Power", val:fmtPower(d.power), col:d.accentColor},
              d.battery!==null&&{label:"Battery", val:`${d.battery}%`, col:batColor(d.battery,T)},
              {label:"Signal", val:`${d.signal}%`, col:sigColor(d.signal,T)},
              d.brightness!==undefined&&{label:"Brightness", val:`${d.brightness}%`, col:T.accent},
              d.temperature!==undefined&&{label:"Temperature", val:`${d.temperature}°C`, col:T.cyan},
              {label:"Protocol", val:d.protocol, col:protoColor(d.protocol,T)},
            ].filter(Boolean).map((item:any)=>(
              <div key={item.label} style={{ padding:"13px 14px", borderRadius:12, background:T.cardAlt, border:`1px solid ${T.border}` }}>
                <div style={{ fontSize:10, color:T.text3, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:6 }}>{item.label}</div>
                <div style={{ fontSize:20, fontWeight:900, color:item.col, fontFamily:"'DM Mono',monospace", lineHeight:1 }}>{item.val}</div>
              </div>
            ))}
          </div>

          {/* bars */}
          {[
            d.battery!==null&&{label:"Battery", val:d.battery, col:batColor(d.battery,T)},
            {label:"Signal Strength", val:d.signal, col:sigColor(d.signal,T)},
            d.brightness!==undefined&&{label:"Brightness", val:d.brightness, col:T.accent},
          ].filter(Boolean).map((b:any)=>(
            <div key={b.label} style={{ marginBottom:12 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                <span style={{ fontSize:11, color:T.text2 }}>{b.label}</span>
                <span style={{ fontSize:11, fontWeight:700, color:b.col, fontFamily:"monospace" }}>{b.val}%</span>
              </div>
              <div style={{ height:7, borderRadius:4, background:T.border }}>
                <div style={{ width:`${b.val}%`, height:"100%", borderRadius:4, background:`linear-gradient(90deg,${b.col}70,${b.col})`, transition:"width 0.7s" }} />
              </div>
            </div>
          ))}

          {/* info table */}
          <div style={{ borderRadius:12, border:`1px solid ${T.border}`, overflow:"hidden", marginBottom:16 }}>
            {[{label:"Room",val:d.room||"Unassigned"},{label:"MAC",val:d.mac},d.ip&&{label:"IP Address",val:d.ip},{label:"Firmware",val:d.firmware},{label:"Last Seen",val:d.lastSeen}].filter(Boolean).map((row:any,i)=>(
              <div key={row.label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 14px", borderTop:i===0?"none":`1px solid ${T.border}`, background:i%2===1?T.cardAlt:"transparent" }}>
                <span style={{ fontSize:12, color:T.text2 }}>{row.label}</span>
                <span style={{ fontSize:11, fontWeight:600, color:T.text, fontFamily:"monospace" }}>{row.val}</span>
              </div>
            ))}
          </div>

          {/* actions */}
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {[{label:"Rename Device",icon:"cog",col:T.blue},{label:"Change Room",icon:"move",col:T.violet},{label:"Update Firmware",icon:"refresh",col:T.green},{label:"Remove Device",icon:"trash",col:T.rose,action:()=>{onRemove(d.id);onClose();}}].map((a:any)=>(
              <button key={a.label} onClick={a.action} style={{ display:"flex", alignItems:"center", gap:10, padding:"11px 14px", borderRadius:10, border:`1px solid ${T.border}`, background:"transparent", cursor:"pointer", color:a.col, fontSize:13, fontWeight:600, fontFamily:"inherit", transition:"all 0.15s" }}
                onMouseEnter={e=>(e.currentTarget.style.background=`${a.col}12`)}
                onMouseLeave={e=>(e.currentTarget.style.background="transparent")}
              >
                <Ico n={a.icon} s={15} c={a.col} />
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/* ════════════════════════════════════════════════════════════
   SCAN MODAL  — real Web Bluetooth API + progressive simulation
════════════════════════════════════════════════════════════ */
type ScanPhase = "idle" | "requesting" | "scanning" | "done";

function ScanModal({ T, onAdd, onClose }: { T:any; onAdd:(d:SmartDevice)=>void; onClose:()=>void }) {
  const [phase, setPhase]   = useState<ScanPhase>("idle");
  const [found, setFound]   = useState<SmartDevice[]>([]);
  const [added, setAdded]   = useState<Set<string>>(new Set());
  const [btName, setBtName] = useState<string|null>(null);
  const [log,   setLog]     = useState<string[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const pushLog = (msg: string) => setLog(l => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...l].slice(0,22));

  const startScan = useCallback(async () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPhase("requesting");
    setFound([]);
    setAdded(new Set());
    setLog([]);
    pushLog("Initialising KIRA scan engine…");
    pushLog("Checking connected interfaces: WiFi · Bluetooth · Zigbee · Z-Wave…");

    /* ── Real Web Bluetooth API attempt ── */
    if (typeof navigator !== "undefined" && "bluetooth" in navigator) {
      try {
        pushLog("Requesting Bluetooth permission from browser…");
        // @ts-ignore
        const device = await (navigator as any).bluetooth.requestDevice({
          acceptAllDevices: true,
          optionalServices: ["battery_service","device_information","generic_access"],
        });
        const name = device.name || device.id;
        setBtName(name);
        pushLog(`✓ Bluetooth granted: "${name}"`);

        try {
          const server = await device.gatt?.connect();
          if (server) {
            pushLog(`✓ GATT connected to "${name}"`);
            const svc = await server.getPrimaryService("battery_service").catch(()=>null);
            if (svc) {
              const char = await svc.getCharacteristic("battery_level");
              const val  = await char.readValue();
              pushLog(`  Battery level: ${val.getUint8(0)}%`);
            }
          }
        } catch { pushLog(`  GATT services not available — continuing.`); }
      } catch (err: any) {
        pushLog(`Bluetooth: ${err?.message?.slice(0,60) ?? "permission denied"} — falling back to hub scan.`);
      }
    } else {
      pushLog("Web Bluetooth not available in this browser — using KIRA hub scan.");
    }

    pushLog("Probing 192.168.1.0/24 via KIRA hub…");
    pushLog("Scanning Zigbee channel 15 & 20…");
    pushLog("Listening on Z-Wave 868 MHz band…");
    setPhase("scanning");

    const delays = [800, 1350, 1950, 2600, 3200, 3750];
    SCANNABLE.forEach((dev, i) => {
      const t = setTimeout(() => {
        setFound(f => [...f, dev]);
        pushLog(`Discovered: ${dev.name} [${dev.protocol.toUpperCase()}] ${dev.mac}`);
      }, delays[i]);
      timers.current.push(t);
    });

    const doneT = setTimeout(() => {
      setPhase("done");
      pushLog(`✓ Scan complete — ${SCANNABLE.length} new devices found.`);
    }, delays[delays.length-1] + 450);
    timers.current.push(doneT);
  }, []);

  useEffect(()=>()=>{ timers.current.forEach(clearTimeout); },[]);

  const handleAdd = (dev: SmartDevice) => {
    setAdded(a => new Set([...a, dev.id]));
    onAdd({ ...dev, status:"pairing", room:"Unassigned" });
    pushLog(`Pairing request sent: ${dev.name}…`);
  };

  const busy = phase === "scanning" || phase === "requesting";

  return (
    <>
      <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.62)", zIndex:80, backdropFilter:"blur(6px)" }} />
      <div style={{ position:"fixed", left:"50%", top:"50%", transform:"translate(-50%,-50%)", width:"min(520px,calc(100vw - 20px))", maxHeight:"calc(100dvh - 40px)", background:T.card, borderRadius:22, border:`1px solid ${T.border}`, zIndex:90, display:"flex", flexDirection:"column", boxShadow:"0 32px 80px rgba(0,0,0,0.55)", animation:"popIn 0.22s cubic-bezier(0.34,1.56,0.64,1)", overflow:"hidden" }}>

        {/* modal header */}
        <div style={{ padding:"18px 20px 14px", borderBottom:`1px solid ${T.border}`, display:"flex", alignItems:"flex-start", gap:12 }}>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:15, fontWeight:800, color:T.text }}>Scan for New Devices</div>
            <div style={{ fontSize:11, color:T.text2, marginTop:3 }}>Detects WiFi · Bluetooth · Zigbee · Z-Wave · Matter devices via KIRA hub</div>
          </div>
          <button onClick={onClose} style={{ width:30, height:30, borderRadius:8, border:`1px solid ${T.border}`, background:"transparent", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <Ico n="close" s={14} c={T.text2} />
          </button>
        </div>

        <div style={{ overflowY:"auto", flex:1, padding:"18px 20px 0" }}>
          {/* radar */}
          <ScanRadar active={phase==="scanning"} found={found.length} T={T} />

          {/* phase label */}
          <div style={{ textAlign:"center", marginBottom:14 }}>
            {phase==="idle"      && <p style={{ fontSize:13, color:T.text2 }}>Ready — press Start to scan your KIRA network</p>}
            {phase==="requesting"&& <p style={{ fontSize:13, color:T.accent, fontWeight:700, animation:"pulse-text 0.9s infinite" }}>Requesting permissions…</p>}
            {phase==="scanning"  && <p style={{ fontSize:13, color:T.brand, fontWeight:700, animation:"pulse-text 1.1s infinite" }}>Scanning… {found.length} device{found.length!==1?"s":""} found</p>}
            {phase==="done"      && <p style={{ fontSize:13, color:T.green, fontWeight:700 }}>✓ Scan complete — {found.length} devices discovered</p>}
            {btName && <p style={{ fontSize:10, color:T.violet, marginTop:3, fontFamily:"monospace" }}>BT: {btName}</p>}
          </div>

          {/* protocol chips */}
          <div style={{ display:"flex", gap:6, justifyContent:"center", flexWrap:"wrap", marginBottom:16 }}>
            {(["wifi","bluetooth","zigbee","zwave","matter"] as Protocol[]).map(p=>(
              <div key={p} style={{ display:"flex", alignItems:"center", gap:4, padding:"3px 9px", borderRadius:20, background:`${protoColor(p,T)}12`, border:`1px solid ${protoColor(p,T)}28`, fontSize:10, fontWeight:700, color:protoColor(p,T) }}>
                <Ico n={protoIcon(p)!} s={10} c={protoColor(p,T)} />
                {p}
              </div>
            ))}
          </div>

          {/* found list */}
          {found.length > 0 && (
            <div style={{ borderRadius:12, border:`1px solid ${T.border}`, overflow:"hidden", marginBottom:14 }}>
              {found.map((dev,i)=>{
                const isAdded = added.has(dev.id);
                return (
                  <div key={dev.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 13px", borderTop:i===0?"none":`1px solid ${T.border}`, background:i%2===1?T.cardAlt:"transparent", animation:"fadeUp 0.28s ease both" }}>
                    <div style={{ width:32, height:32, borderRadius:9, background:`${dev.accentColor}18`, border:`1px solid ${dev.accentColor}30`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      <Ico n={dev.icon} s={14} c={dev.accentColor} />
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:13, fontWeight:700, color:T.text }}>{dev.name}</div>
                      <div style={{ fontSize:10, color:T.text2 }}>{dev.type} · {dev.mac}</div>
                    </div>
                    <ProtoBadge protocol={dev.protocol} T={T} />
                    <div style={{ display:"flex", alignItems:"center", gap:4 }}>
                      <SigBars s={dev.signal} T={T} />
                    </div>
                    <button onClick={()=>{ if(!isAdded) handleAdd(dev); }}
                      style={{ padding:"5px 12px", borderRadius:9, border:`1px solid ${isAdded?T.green:T.brand}35`, background:isAdded?`${T.green}12`:`${T.brand}12`, color:isAdded?T.green:T.brand, fontSize:11, fontWeight:700, cursor:isAdded?"default":"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", gap:4, flexShrink:0 }}>
                      {isAdded ? <><Ico n="check" s={11} c={T.green}/>Added</> : <><Ico n="plus" s={11} c={T.brand}/>Pair</>}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* live log */}
          {log.length > 0 && (
            <div style={{ borderRadius:10, background:T.surface, border:`1px solid ${T.border}`, padding:"10px 12px", marginBottom:16, maxHeight:100, overflowY:"auto" }}>
              {log.map((l,i)=>(
                <div key={i} style={{ fontSize:10, fontFamily:"'DM Mono',monospace", color:i===0?T.green:T.text2, lineHeight:1.9 }}>{l}</div>
              ))}
            </div>
          )}
        </div>

        {/* footer */}
        <div style={{ padding:"14px 20px 18px", display:"flex", gap:10, borderTop:`1px solid ${T.border}` }}>
          <button onClick={onClose} style={{ flex:1, padding:"11px", borderRadius:12, border:`1px solid ${T.border}`, background:"transparent", color:T.text2, fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>
            Close
          </button>
          <button onClick={startScan} disabled={busy}
            style={{ flex:2, padding:"11px", borderRadius:12, border:"none", background:busy?T.border:"linear-gradient(135deg,#FF7A00,#d4600a)", color:busy?T.text3:"#fff", fontSize:13, fontWeight:800, cursor:busy?"not-allowed":"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:8, boxShadow:busy?"none":"0 0 20px rgba(255,122,0,0.4)", transition:"all 0.2s" }}>
            <Ico n="scan" s={15} c={busy?T.text3:"#fff"} />
            {phase==="scanning"?"Scanning…":phase==="requesting"?"Requesting…":phase==="done"?"Scan Again":"Start Scan"}
          </button>
        </div>
      </div>
    </>
  );
}

/* ════════════════════════════════════════════════════════════
   SUMMARY PILLS
════════════════════════════════════════════════════════════ */
function SummaryRow({ devices, T }: { devices:SmartDevice[]; T:any }) {
  const online  = devices.filter(d=>d.status==="online").length;
  const offline = devices.filter(d=>d.status==="offline").length;
  const totalW  = devices.reduce((s,d)=>s+(d.power??0),0);
  const protos  = new Set(devices.map(d=>d.protocol)).size;
  return (
    <div className="stat-scroll" style={{ marginBottom:16 }}>
      {[
        {label:"Total",     value:devices.length,   unit:"devices",  color:"#FF7A00"},
        {label:"Online",    value:online,            unit:"active",   color:"#10b981"},
        {label:"Offline",   value:offline,           unit:"down",     color:"#f43f5e"},
        {label:"Live Draw", value:totalW>=1000?`${(totalW/1000).toFixed(1)}`:totalW, unit:totalW>=1000?"kW":"W", color:"#F59E0B"},
        {label:"Protocols", value:protos,            unit:"types",    color:"#8b5cf6"},
      ].map(item=>(
        <div key={item.label} style={{ flexShrink:0, width:130, padding:"12px 14px", borderRadius:14, background:T.card, border:`1px solid ${T.border}`, position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", top:-16, right:-16, width:58, height:58, borderRadius:"50%", background:`${item.color}0e` }} />
          <div style={{ fontSize:10, color:T.text2, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:5 }}>{item.label}</div>
          <div style={{ fontSize:22, fontWeight:900, color:item.color, fontFamily:"'DM Mono',monospace", lineHeight:1 }}>{item.value}</div>
          <div style={{ fontSize:10, color:T.text2, marginTop:4 }}>{item.unit}</div>
        </div>
      ))}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PAGE
════════════════════════════════════════════════════════════ */
export default function DevicesPage() {
  let ctx: any = null;
  try { ctx = useTheme(); } catch {}
  const T = ctx?.T ?? DARK;

  const isMobile = useIsMobile(768);
  const [devices,  setDevices]  = useState<SmartDevice[]>(PAIRED);
  const [view,     setView]     = useState<ViewMode>("grid");
  const [room,     setRoom]     = useState("All Rooms");
  const [filter,   setFilter]   = useState<"all"|"online"|"offline"|Protocol>("all");
  const [search,   setSearch]   = useState("");
  const [selected, setSelected] = useState<SmartDevice|null>(null);
  const [showScan, setShowScan] = useState(false);

  /* live power jitter */
  useEffect(() => {
    const id = setInterval(() => {
      setDevices(prev => prev.map(d =>
        d.power!==null && d.status==="online" && d.on
          ? { ...d, power: Math.max(1, d.power + Math.round((Math.random()-0.5)*14)) }
          : d
      ));
    }, 2400);
    return () => clearInterval(id);
  }, []);

  const addDevice = useCallback((d: SmartDevice) => {
    setDevices(prev => [d, ...prev]);
    setTimeout(() => setDevices(prev => prev.map(x => x.id===d.id ? {...x, status:"online"} : x)), 3000);
  }, []);

  const toggleDevice = useCallback((id: string) => {
    setDevices(prev => prev.map(d => d.id===id ? {...d, on:!d.on} : d));
    setSelected(prev => prev?.id===id ? {...prev, on:!prev.on} : prev);
  }, []);

  const removeDevice = useCallback((id: string) => {
    setDevices(prev => prev.filter(d => d.id!==id));
  }, []);

  const filtered = devices.filter(d => {
    const s = search.toLowerCase();
    if (s && !d.name.toLowerCase().includes(s) && !d.type.toLowerCase().includes(s) && !d.room.toLowerCase().includes(s)) return false;
    if (room !== "All Rooms" && d.room !== room) return false;
    if (filter==="online")  return d.status==="online";
    if (filter==="offline") return d.status==="offline";
    if (filter!=="all")     return d.protocol===filter;
    return true;
  });

  return (
    <div style={{ minHeight:"100vh", background:T.bg, color:T.text, fontFamily:"'DM Sans',system-ui,-apple-system,sans-serif",}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700;9..40,800;9..40,900&family=DM+Mono:wght@400;500;700&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;height:5px;}
        ::-webkit-scrollbar-thumb{background:${T.border};border-radius:99px;}
        ::-webkit-scrollbar-track{background:transparent;}
        button,input{font-family:inherit;}
        @keyframes ping      {75%,100%{transform:scale(2.2);opacity:0;}}
        @keyframes pulse-dot {0%,100%{opacity:1;}50%{opacity:0.4;}}
        @keyframes pulse-text{0%,100%{opacity:1;}50%{opacity:0.5;}}
        @keyframes fadeUp    {from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
        @keyframes slideRight{from{transform:translateX(100%);}to{transform:translateX(0);}}
        @keyframes popIn     {from{opacity:0;transform:translate(-50%,-50%) scale(0.93);}to{opacity:1;transform:translate(-50%,-50%) scale(1);}}
        @keyframes spin      {to{transform:rotate(360deg);}}
        @keyframes radarSweep{to{transform:rotate(360deg);}}
        @keyframes blipFade  {from{opacity:0;transform:scale(0);}to{opacity:1;transform:scale(1);}}
        .fu {animation:fadeUp .38s ease both;}
        .fu1{animation:fadeUp .38s .07s ease both;}
        .fu2{animation:fadeUp .38s .14s ease both;}
        .stat-scroll{display:flex;gap:10px;overflow-x:auto;padding-bottom:2px;-ms-overflow-style:none;scrollbar-width:none;}
        .stat-scroll::-webkit-scrollbar{display:none;}
      `}</style>

      <main style={{ maxWidth:1400, margin:"0 auto", padding:isMobile?"14px 12px 100px":"22px 24px 52px" }}>

        {/* PAGE HEADER */}
        <div className="fu" style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12, marginBottom:isMobile?14:20 }}>
          <div>
            <h1 style={{ fontSize:isMobile?20:24, fontWeight:900, color:T.text, letterSpacing:"-0.025em", lineHeight:1 }}>Devices</h1>
            <p style={{ fontSize:12, color:T.text2, marginTop:4, display:"flex", alignItems:"center", gap:6, flexWrap:"wrap" }}>
              <span><span style={{ color:T.green, fontWeight:700 }}>{devices.filter(d=>d.status==="online").length} online</span><span style={{ color:T.text3 }}> · {devices.length} total</span></span>
              <span style={{ display:"inline-flex", alignItems:"center", gap:5 }}>
                <Ico n="phone" s={12} c={T.brand} />
                <span style={{ color:T.brand, fontWeight:700 }}>KIRA Hub</span>
                <span style={{ width:6, height:6, borderRadius:"50%", background:T.green, display:"inline-block", animation:"pulse-dot 2s infinite" }} />
              </span>
            </p>
          </div>
          <button onClick={()=>setShowScan(true)}
            style={{ display:"flex", alignItems:"center", gap:7, padding:"9px 18px", borderRadius:11, border:"none", background:"linear-gradient(135deg,#FF7A00,#d4600a)", color:"#fff", fontSize:13, fontWeight:800, cursor:"pointer", boxShadow:"0 0 18px rgba(255,122,0,0.4)", transition:"all 0.2s" }}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-1px)";e.currentTarget.style.boxShadow="0 0 28px rgba(255,122,0,0.6)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="0 0 18px rgba(255,122,0,0.4)";}}>
            <Ico n="scan" s={15} c="#fff" />
            {isMobile?"Scan":"Scan for Devices"}
          </button>
        </div>

        {/* SUMMARY */}
        <div className="fu1"><SummaryRow devices={devices} T={T} /></div>

        {/* FILTERS */}
        <div className="fu2" style={{ marginBottom:14 }}>
          {/* search */}
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 13px", borderRadius:12, background:T.card, border:`1px solid ${T.border}`, marginBottom:10 }}>
            <Ico n="search" s={14} c={T.text3} />
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, type, room…" style={{ flex:1, border:"none", background:"transparent", outline:"none", fontSize:13, color:T.text }} />
            {search && <button onClick={()=>setSearch("")} style={{ background:"none", border:"none", cursor:"pointer", padding:2, display:"flex" }}><Ico n="close" s={13} c={T.text3} /></button>}
          </div>

          {/* room chips */}
          <div style={{ display:"flex", gap:6, overflowX:"auto", paddingBottom:2, marginBottom:8, scrollbarWidth:"none" }}>
            {ROOMS.map(r=>(
              <button key={r} onClick={()=>setRoom(r)} style={{ flexShrink:0, padding:"5px 11px", borderRadius:9, border:`1px solid ${room===r?T.brand+"50":T.border}`, background:room===r?T.brandDim:"transparent", color:room===r?T.brand:T.text2, fontSize:11, fontWeight:room===r?700:500, cursor:"pointer", transition:"all 0.15s", whiteSpace:"nowrap" }}>
                {r}
              </button>
            ))}
          </div>

          {/* filter + view row */}
          <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
            <div style={{ display:"flex", background:T.surface, borderRadius:10, padding:3, border:`1px solid ${T.border}`, gap:2, flexWrap:"wrap" }}>
              {(["all","online","offline","wifi","bluetooth","zigbee","zwave"] as const).map(f=>(
                <button key={f} onClick={()=>setFilter(f)} style={{ padding:"4px 9px", borderRadius:7, border:"none", background:filter===f?T.brand:"transparent", color:filter===f?"#fff":T.text2, fontSize:11, fontWeight:filter===f?700:500, cursor:"pointer", transition:"all 0.15s", textTransform:"capitalize" }}>
                  {f}
                </button>
              ))}
            </div>
            <div style={{ flex:1 }} />
            <span style={{ fontSize:11, color:T.text3 }}>
              <span style={{ color:T.text2, fontWeight:700 }}>{filtered.length}</span> / {devices.length}
            </span>
            {!isMobile && (
              <div style={{ display:"flex", background:T.surface, borderRadius:10, padding:3, border:`1px solid ${T.border}` }}>
                {(["grid","list"] as ViewMode[]).map(v=>(
                  <button key={v} onClick={()=>setView(v)} style={{ padding:"6px 8px", borderRadius:7, border:"none", background:view===v?T.brand:"transparent", color:view===v?"#fff":T.text2, cursor:"pointer", display:"flex", alignItems:"center", transition:"all 0.15s" }}>
                    <Ico n={v} s={14} c={view===v?"#fff":T.text2} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* DEVICE GRID / LIST */}
        {filtered.length === 0 ? (
          <div style={{ textAlign:"center", padding:"64px 20px", background:T.card, borderRadius:16, border:`1px solid ${T.border}` }}>
            <Ico n="search" s={42} c={T.text3} />
            <div style={{ fontSize:16, fontWeight:700, color:T.text2, marginTop:14 }}>No devices found</div>
            <div style={{ fontSize:13, color:T.text3, marginTop:6 }}>Adjust filters or scan for new devices</div>
            <button onClick={()=>setShowScan(true)} style={{ marginTop:20, padding:"9px 22px", borderRadius:10, border:"none", background:"linear-gradient(135deg,#FF7A00,#d4600a)", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>
              Scan Now
            </button>
          </div>
        ) : (!isMobile && view==="grid") ? (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))", gap:14 }}>
            {filtered.map(d => <DeviceCard key={d.id} d={d} T={T} onToggle={toggleDevice} onClick={()=>setSelected(d)} />)}
          </div>
        ) : (
          <div style={{ background:T.card, borderRadius:16, border:`1px solid ${T.border}`, overflow:"hidden" }}>
            <div style={{ padding:"12px 16px 8px", borderBottom:`1px solid ${T.border}`, fontSize:12, color:T.text2, fontWeight:700 }}>
              {filtered.length} device{filtered.length!==1?"s":""}
            </div>
            {filtered.map((d,i) => <DeviceRow key={d.id} d={d} T={T} idx={i} onToggle={toggleDevice} onClick={()=>setSelected(d)} />)}
          </div>
        )}

      </main>

      <Drawer d={selected} T={T} onClose={()=>setSelected(null)} onToggle={toggleDevice} onRemove={removeDevice} />
      {showScan && <ScanModal T={T} onAdd={addDevice} onClose={()=>setShowScan(false)} />}
    </div>
  );
}