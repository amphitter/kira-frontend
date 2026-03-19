"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  PieChart, Pie, Cell, RadialBarChart, RadialBar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import { useTheme } from "@/context/ThemeContext";

/* ════════════════════════════════════════════════════════════
   ENV CONFIG
════════════════════════════════════════════════════════════ */
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
const WS_URL  = process.env.NEXT_PUBLIC_WS_URL  ?? "ws://localhost:5000";

/* ════════════════════════════════════════════════════════════
   DESIGN TOKENS — identical to original
════════════════════════════════════════════════════════════ */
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

/* ════════════════════════════════════════════════════════════
   INDIAN STATE ELECTRICITY SLABS
   Format: slabs = [{upto: kWh, rate: ₹/unit}], last slab has upto: Infinity
   subsidyUnits = free/subsidised units per month
════════════════════════════════════════════════════════════ */
export interface StateSlab {
  name: string;
  code: string;
  subsidyUnits: number;        // units free/subsidised per month
  subsidyNote: string;
  slabs: { upto: number; rate: number }[];
  fixedCharges: number;        // ₹/month fixed
}

export const STATE_SLABS: StateSlab[] = [
  {
    name: "Delhi", code: "DL", subsidyUnits: 200, subsidyNote: "First 200 units free",
    slabs: [{ upto: 200, rate: 0 }, { upto: 400, rate: 3.00 }, { upto: 800, rate: 4.50 }, { upto: Infinity, rate: 6.50 }],
    fixedCharges: 125,
  },
  {
    name: "Maharashtra", code: "MH", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 100, rate: 3.46 }, { upto: 300, rate: 6.87 }, { upto: 500, rate: 9.03 }, { upto: Infinity, rate: 10.54 }],
    fixedCharges: 130,
  },
  {
    name: "Uttar Pradesh", code: "UP", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 100, rate: 3.35 }, { upto: 150, rate: 4.00 }, { upto: 300, rate: 5.00 }, { upto: Infinity, rate: 6.00 }],
    fixedCharges: 110,
  },
  {
    name: "Karnataka", code: "KA", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 30,  rate: 3.15 }, { upto: 100, rate: 5.50 }, { upto: 200, rate: 6.60 }, { upto: 500, rate: 7.40 }, { upto: Infinity, rate: 8.30 }],
    fixedCharges: 120,
  },
  {
    name: "Tamil Nadu", code: "TN", subsidyUnits: 100, subsidyNote: "First 100 units free",
    slabs: [{ upto: 100, rate: 0 }, { upto: 200, rate: 1.50 }, { upto: 500, rate: 3.00 }, { upto: Infinity, rate: 5.00 }],
    fixedCharges: 100,
  },
  {
    name: "Gujarat", code: "GJ", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 50,  rate: 1.90 }, { upto: 250, rate: 3.40 }, { upto: 500, rate: 4.90 }, { upto: Infinity, rate: 6.00 }],
    fixedCharges: 115,
  },
  {
    name: "Rajasthan", code: "RJ", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 50,  rate: 3.00 }, { upto: 150, rate: 4.75 }, { upto: 300, rate: 6.00 }, { upto: Infinity, rate: 7.00 }],
    fixedCharges: 120,
  },
  {
    name: "West Bengal", code: "WB", subsidyUnits: 75, subsidyNote: "First 75 units subsidised",
    slabs: [{ upto: 75,  rate: 0.50 }, { upto: 175, rate: 6.57 }, { upto: 250, rate: 7.36 }, { upto: Infinity, rate: 8.50 }],
    fixedCharges: 105,
  },
  {
    name: "Telangana", code: "TS", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 50,  rate: 1.45 }, { upto: 100, rate: 2.60 }, { upto: 200, rate: 3.50 }, { upto: 300, rate: 5.00 }, { upto: Infinity, rate: 7.00 }],
    fixedCharges: 100,
  },
  {
    name: "Andhra Pradesh", code: "AP", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 30,  rate: 1.45 }, { upto: 75,  rate: 3.00 }, { upto: 125, rate: 4.50 }, { upto: 225, rate: 6.00 }, { upto: Infinity, rate: 8.50 }],
    fixedCharges: 100,
  },
  {
    name: "Kerala", code: "KL", subsidyUnits: 40, subsidyNote: "First 40 units at reduced rate",
    slabs: [{ upto: 40,  rate: 1.50 }, { upto: 80,  rate: 3.25 }, { upto: 140, rate: 4.50 }, { upto: 180, rate: 5.80 }, { upto: Infinity, rate: 6.90 }],
    fixedCharges: 95,
  },
  {
    name: "Madhya Pradesh", code: "MP", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 30,  rate: 4.19 }, { upto: 60,  rate: 5.31 }, { upto: 150, rate: 6.07 }, { upto: Infinity, rate: 6.92 }],
    fixedCharges: 130,
  },
  {
    name: "Haryana", code: "HR", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 50,  rate: 2.00 }, { upto: 150, rate: 4.75 }, { upto: 250, rate: 6.25 }, { upto: 500, rate: 6.75 }, { upto: Infinity, rate: 7.10 }],
    fixedCharges: 115,
  },
  {
    name: "Punjab", code: "PB", subsidyUnits: 300, subsidyNote: "First 300 units free (AAY/BPL households)",
    slabs: [{ upto: 100, rate: 4.19 }, { upto: 300, rate: 5.80 }, { upto: 500, rate: 7.12 }, { upto: Infinity, rate: 8.00 }],
    fixedCharges: 110,
  },
  {
    name: "Bihar", code: "BR", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 100, rate: 4.82 }, { upto: 200, rate: 5.57 }, { upto: 300, rate: 6.07 }, { upto: Infinity, rate: 7.57 }],
    fixedCharges: 125,
  },
  {
    name: "Jharkhand", code: "JH", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 200, rate: 4.50 }, { upto: 400, rate: 5.75 }, { upto: Infinity, rate: 7.00 }],
    fixedCharges: 100,
  },
  {
    name: "Odisha", code: "OD", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 50,  rate: 3.10 }, { upto: 200, rate: 5.20 }, { upto: 400, rate: 6.10 }, { upto: Infinity, rate: 7.20 }],
    fixedCharges: 90,
  },
  {
    name: "Chhattisgarh", code: "CG", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 30,  rate: 3.25 }, { upto: 60,  rate: 4.00 }, { upto: 100, rate: 5.00 }, { upto: Infinity, rate: 6.00 }],
    fixedCharges: 95,
  },
  {
    name: "Assam", code: "AS", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 30,  rate: 2.90 }, { upto: 100, rate: 5.30 }, { upto: 200, rate: 6.20 }, { upto: Infinity, rate: 7.10 }],
    fixedCharges: 85,
  },
  {
    name: "Himachal Pradesh", code: "HP", subsidyUnits: 60, subsidyNote: "First 60 units at concessional rate",
    slabs: [{ upto: 60,  rate: 0.50 }, { upto: 125, rate: 2.85 }, { upto: 300, rate: 4.10 }, { upto: Infinity, rate: 5.55 }],
    fixedCharges: 80,
  },
  {
    name: "Uttarakhand", code: "UK", subsidyUnits: 0, subsidyNote: "No subsidy",
    slabs: [{ upto: 100, rate: 3.75 }, { upto: 200, rate: 4.75 }, { upto: 400, rate: 5.75 }, { upto: Infinity, rate: 6.75 }],
    fixedCharges: 100,
  },
];

/* ════════════════════════════════════════════════════════════
   BILLING CALCULATOR ENGINE
════════════════════════════════════════════════════════════ */
function calcBill(kwh: number, state: StateSlab): number {
  if (kwh <= 0) return 0;
  let remaining = kwh;
  let cost = 0;
  let prev = 0;
  for (const slab of state.slabs) {
    const slabSize = slab.upto === Infinity ? remaining : Math.min(remaining, slab.upto - prev);
    const inThisSlab = Math.min(remaining, slabSize);
    cost += inThisSlab * slab.rate;
    remaining -= inThisSlab;
    prev = slab.upto;
    if (remaining <= 0) break;
  }
  return Math.round(cost + state.fixedCharges);
}

function fmtINR(amount: number): string {
  if (amount === 0) return "₹0";
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}k`;
  return `₹${amount}`;
}
function fmtINRFull(amount: number): string {
  if (amount === 0) return "₹0";
  return `₹${amount.toLocaleString("en-IN")}`;
}

const HOURS_PER_MONTH = 730;
const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

/* ════════════════════════════════════════════════════════════
   FALLBACK / INITIAL DATA
════════════════════════════════════════════════════════════ */
const FALLBACK_ENERGY = { voltage: 230.0, current: 0, power: 0, energy: 0, frequency: 50.0, pf: 1.0, status: "ok" };
const FALLBACK_ENV    = { temperature: 0, humidity: 0, airQuality: 0 };
const FALLBACK_DEV    = { fan: false, hall_light: false, kitchen_light: false, tv: false };

function genHistory(base: number, noise: number, n = 24) {
  return Array.from({ length: n }, (_, i) => ({
    t: `${String(i).padStart(2, "0")}:00`,
    v: parseFloat((base + (Math.random() - 0.5) * noise * 2).toFixed(2)),
  }));
}

/* ════════════════════════════════════════════════════════════
   ZONES  (static — your zones haven't been added to backend yet)
════════════════════════════════════════════════════════════ */
const ZONES = [
  { name: "Living Room", icon: "sofa",   color: "#FF7A00", devices: 4, usage: 420  },
  { name: "Kitchen",     icon: "chef",   color: "#F59E0B", devices: 6, usage: 680  },
  { name: "Garage",      icon: "car",    color: "#8b5cf6", devices: 2, usage: 1200 },
  { name: "Office",      icon: "laptop", color: "#3b82f6", devices: 5, usage: 340  },
  { name: "Bedroom",     icon: "moon",   color: "#f43f5e", devices: 3, usage: 210  },
  { name: "Garden",      icon: "leaf",   color: "#10b981", devices: 2, usage: 160  },
];

const TIPS = [
  { icon: "moon",     title: "Night Shift Scheduling", desc: "Run dishwasher 02:00–04:00 — off-peak tariff saves significantly", saving: "₹336",  color: "#FF7A00" },
  { icon: "zap",      title: "Grid Discharge Window",  desc: "Sell stored battery power at peak hours 17:00–20:00",            saving: "₹624",  color: "#8b5cf6" },
  { icon: "activity", title: "HVAC Optimization",      desc: "Reduce setpoint by 1°C — minimal comfort impact",               saving: "₹248",  color: "#F59E0B" },
  { icon: "sun",      title: "Solar Priority Charging",desc: "Shift EV charging to solar peak window at 13:00",               saving: "₹440",  color: "#10b981" },
];

/* ════════════════════════════════════════════════════════════
   SVG ICON SYSTEM — identical to original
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
    wifi:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M5 12.55a11 11 0 0114.08 0" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><path d="M1.42 9a16 16 0 0121.16 0" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><path d="M8.53 16.11a6 6 0 016.95 0" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><circle cx="12" cy="20" r="1" fill={color}/></svg>,
    wifiOff:  <svg {...s} viewBox="0 0 24 24" fill="none"><line x1="1" y1="1" x2="23" y2="23" stroke={color} strokeWidth="1.6" strokeLinecap="round"/><path d="M16.72 11.06A10.94 10.94 0 0119 12.55M5 12.55a11 11 0 0110.96-2.72M10.71 5.05A16 16 0 0122.56 9M1.42 9a15.91 15.91 0 014.7-2.88M8.53 16.11a6 6 0 016.95 0M12 20h.01" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    predict:  <svg {...s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.5"/><path d="M12 6v6l4 2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    calculator: <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="4" y="2" width="16" height="20" rx="2" stroke={color} strokeWidth="1.5"/><rect x="7" y="5" width="10" height="4" rx="1" stroke={color} strokeWidth="1.2"/><circle cx="8" cy="13" r="1" fill={color}/><circle cx="12" cy="13" r="1" fill={color}/><circle cx="16" cy="13" r="1" fill={color}/><circle cx="8" cy="17" r="1" fill={color}/><circle cx="12" cy="17" r="1" fill={color}/><circle cx="16" cy="17" r="1" fill={color}/></svg>,
  };
  return icons[name] ?? icons.circle;
}

/* ════════════════════════════════════════════════════════════
   HOOKS
════════════════════════════════════════════════════════════ */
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

/* ─── REAL DATA HOOK ──────────────────────────────────────── */
interface EnergyData   { voltage: number; current: number; power: number; energy: number; frequency: number; pf: number; status: string; timestamp?: string; }
interface EnvData      { temperature: number; humidity: number; airQuality: number; timestamp?: string; }
interface DeviceData   { fan: boolean; hall_light: boolean; kitchen_light: boolean; tv: boolean; timestamp?: string; }

function useRealData() {
  const [energy,  setEnergy]  = useState<EnergyData>(FALLBACK_ENERGY);
  const [env,     setEnv]     = useState<EnvData>(FALLBACK_ENV);
  const [devices, setDevices] = useState<DeviceData>(FALLBACK_DEV);
  const [connected, setConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const [powerHistory,   setPowerHistory]   = useState(() => genHistory(0, 50));
  const [voltageHistory, setVoltageHistory] = useState(() => genHistory(230, 4));
  const [currentHistory, setCurrentHistory] = useState(() => genHistory(0, 1));
  const [pfHistory,      setPfHistory]      = useState(() => genHistory(1, 0.02));

  const wsRef = useRef<WebSocket | null>(null);

  const pushHistory = useCallback((setter: React.Dispatch<React.SetStateAction<any[]>>, val: number) => {
    setter(prev => [...prev.slice(1), {
      t: new Date().toLocaleTimeString("en", { hour12: false, hour: "2-digit", minute: "2-digit" }),
      v: val,
    }]);
  }, []);

  // Initial REST fetch
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [eRes, envRes, devRes] = await Promise.all([
          fetch(`${API_URL}/api/energy/latest`),
          fetch(`${API_URL}/api/environment/latest`),
          fetch(`${API_URL}/api/devices/latest`),
        ]);
        if (eRes.ok) {
          const d: any = await eRes.json();
          if (d) {
            const mapped: EnergyData = { voltage: d.voltage ?? 230, current: d.current ?? 0, power: d.power ?? 0, energy: d.energy ?? 0, frequency: d.frequency ?? 50, pf: d.pf ?? 1, status: d.status ?? "ok", timestamp: d.timestamp };
            setEnergy(mapped);
            pushHistory(setPowerHistory,   mapped.power);
            pushHistory(setVoltageHistory, mapped.voltage);
            pushHistory(setCurrentHistory, mapped.current);
            pushHistory(setPfHistory,      mapped.pf);
          }
        }
        if (envRes.ok) { const d: any = await envRes.json(); if (d) setEnv({ temperature: d.temperature ?? 0, humidity: d.humidity ?? 0, airQuality: d.airQuality ?? 0, timestamp: d.timestamp }); }
        if (devRes.ok) { const d: any = await devRes.json(); if (d) setDevices({ fan: !!d.fan, hall_light: !!d.hall_light, kitchen_light: !!d.kitchen_light, tv: !!d.tv, timestamp: d.timestamp }); }
        setConnected(true);
        setLastUpdate(new Date());
      } catch {
        setConnected(false);
      }
    };
    fetchAll();
    const poll = setInterval(fetchAll, 10000); // fallback poll every 10s
    return () => clearInterval(poll);
  }, [pushHistory]);

  // WebSocket for live push
  useEffect(() => {
    const connect = () => {
      try {
        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;
        ws.onopen  = () => setConnected(true);
        ws.onclose = () => { setConnected(false); setTimeout(connect, 3000); };
        ws.onerror = () => { ws.close(); };
        ws.onmessage = (evt) => {
          try {
            const msg = JSON.parse(evt.data);
            setLastUpdate(new Date());
            if (msg.type === "energy" && msg.data) {
              const d = msg.data;
              const mapped: EnergyData = { voltage: d.voltage ?? 230, current: d.current ?? 0, power: d.power ?? 0, energy: d.energy ?? 0, frequency: d.frequency ?? 50, pf: d.pf ?? 1, status: d.status ?? "ok", timestamp: d.timestamp };
              setEnergy(mapped);
              pushHistory(setPowerHistory,   mapped.power);
              pushHistory(setVoltageHistory, mapped.voltage);
              pushHistory(setCurrentHistory, mapped.current);
              pushHistory(setPfHistory,      mapped.pf);
            }
            if (msg.type === "environment" && msg.data) {
              const d = msg.data;
              setEnv({ temperature: d.temperature ?? 0, humidity: d.humidity ?? 0, airQuality: d.airQuality ?? 0, timestamp: d.timestamp });
            }
            if (msg.type === "devices" && msg.data) {
              const d = msg.data;
              setDevices({ fan: !!d.fan, hall_light: !!d.hall_light, kitchen_light: !!d.kitchen_light, tv: !!d.tv });
            }
          } catch { /* ignore bad frames */ }
        };
      } catch { setConnected(false); }
    };
    connect();
    return () => { wsRef.current?.close(); };
  }, [pushHistory]);

  return {
    energy, env, devices, connected, lastUpdate,
    history: { power: powerHistory, voltage: voltageHistory, current: currentHistory, pf: pfHistory },
  };
}

/* ════════════════════════════════════════════════════════════
   CHART HELPERS — identical to original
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
    <div style={{ background: colors.overlay, border: `1px solid ${colors.borderLight}`, borderRadius: 10, padding: "7px 11px", color: colors.text, fontSize: 11, boxShadow: "0 8px 24px rgba(0,0,0,0.18)" }}>
      <div style={{ fontWeight: 800, color: colors.brand, fontFamily: "monospace" }}>{payload[0].value} {unit}</div>
      <div style={{ color: colors.text2, marginTop: 2 }}>{payload[0]?.payload?.t}</div>
    </div>
  );
}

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
    <div style={{ padding: "14px 16px", borderRadius: 14, background: T.card, border: `1px solid ${T.border}`, display: "flex", flexDirection: "column", gap: 6, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -18, right: -18, width: 80, height: 80, borderRadius: "50%", background: `${color}12` }} />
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
   GAUGES — identical to original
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
            <Pie data={[{ v: pct }, { v: 100 - pct }]} cx="50%" cy="50%" innerRadius={40} outerRadius={54} startAngle={220} endAngle={-40} dataKey="v" strokeWidth={0}>
              <Cell fill={color} /><Cell fill={T.border} />
            </Pie>
          </PieChart>
        </SafeChart>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <span style={{ fontSize: 20, fontWeight: 900, fontFamily: "'DM Mono', monospace", color }}>{value.toFixed(2)}</span>
          <span style={{ fontSize: 9, color: T.text3, letterSpacing: "0.1em", textTransform: "uppercase" as const }}>PF</span>
        </div>
      </div>
      <div style={{ fontSize: 11, fontWeight: 700, padding: "3px 12px", borderRadius: 20, background: `${color}18`, color, border: `1px solid ${color}30` }}>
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
          <RadialBarChart cx="50%" cy="50%" innerRadius={34} outerRadius={56} data={[{ v: radialVal }]} startAngle={90} endAngle={-270}>
            <RadialBar dataKey="v" cornerRadius={6} fill={color} background={{ fill: T.border }} />
          </RadialBarChart>
        </SafeChart>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <span style={{ fontSize: 20, fontWeight: 900, fontFamily: "'DM Mono', monospace", color }}>{value.toFixed(2)}</span>
          <span style={{ fontSize: 9, color: T.text3, letterSpacing: "0.1em", textTransform: "uppercase" as const }}>Hz</span>
        </div>
      </div>
      <div style={{ fontSize: 11, fontWeight: 700, padding: "3px 12px", borderRadius: 20, background: `${color}18`, color, border: `1px solid ${color}30` }}>
        {safe ? "Stable" : "Unstable"}
      </div>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   ZONE + TIPS — identical to original
════════════════════════════════════════════════════════════ */
function ZoneCard({ zone, index, bill, T }: { zone: any; index: number; bill: number; T: any }) {
  const pct = Math.min(100, zone.usage / 15);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", borderTop: `1px solid ${T.border}`, background: index % 2 === 0 ? "transparent" : T.cardAlt }}>
      <div style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0, background: `${zone.color}18`, border: `1px solid ${zone.color}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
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
      <div style={{ fontSize: 11, fontWeight: 800, fontFamily: "'DM Mono', monospace", color: bill === 0 ? T.green : zone.color, flexShrink: 0, minWidth: 44, textAlign: "right" as const }}>
        {bill === 0 ? "Free" : fmtINR(bill)}
      </div>
      <div style={{ position: "relative", width: 8, height: 8, flexShrink: 0 }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: zone.color, opacity: 0.35, animation: "ping 1.8s cubic-bezier(0,0,0.2,1) infinite" }} />
        <div style={{ position: "relative", width: 8, height: 8, borderRadius: "50%", background: zone.color }} />
      </div>
    </div>
  );
}

function SmartTips({ T }: { T: any }) {
  return (
    <Card T={T} style={{ overflow: "hidden" }}>
      <div style={{ padding: "16px 16px 10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <SectionLabel title="Smart Insights" sub="AI-powered recommendations" T={T} />
        <div style={{ padding: "3px 10px", borderRadius: 20, background: T.brandDim, border: `1px solid ${T.brand}30`, color: T.brand, fontSize: 10, fontWeight: 700 }}>4 new</div>
      </div>
      {TIPS.map((tip, i) => (
        <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "10px 16px", borderTop: `1px solid ${T.border}`, background: i % 2 === 0 ? "transparent" : T.cardAlt, cursor: "pointer", transition: "opacity 0.15s" }}
          onMouseEnter={e => (e.currentTarget.style.opacity = "0.75")}
          onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
        >
          <div style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0, background: `${tip.color}18`, border: `1px solid ${tip.color}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name={tip.icon} size={13} color={tip.color} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: tip.color, marginBottom: 2 }}>{tip.title}</div>
            <div style={{ fontSize: 11, color: T.text2, lineHeight: 1.45 }}>{tip.desc}</div>
          </div>
          <div style={{ fontWeight: 800, fontFamily: "'DM Mono', monospace", fontSize: 12, color: T.green, flexShrink: 0 }}>{tip.saving}/mo</div>
        </div>
      ))}
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   COST CALCULATOR PANEL (NEW)
════════════════════════════════════════════════════════════ */
function CostCalculatorPanel({ energyKwh, powerW, state, setState, T, isMobile }: {
  energyKwh: number; powerW: number;
  state: StateSlab; setState: (s: StateSlab) => void;
  T: any; isMobile: boolean;
}) {
  const [open, setOpen] = useState(false);

  // Costs
  const currentBill      = calcBill(energyKwh, state);
  const projectedKwh     = (powerW / 1000) * HOURS_PER_MONTH;
  const projectedBill    = calcBill(projectedKwh, state);
  const now              = new Date();
  const dayOfMonth       = now.getDate();
  const daysInMonth      = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const hoursElapsed     = dayOfMonth * 24;
  const hoursLeft        = (daysInMonth - dayOfMonth) * 24;
  const kwhPerHour       = powerW / 1000;
  const predictedEndKwh  = energyKwh + kwhPerHour * hoursLeft;
  const predictedBill    = calcBill(predictedEndKwh, state);
  const dailyAvgKwh      = dayOfMonth > 0 ? energyKwh / dayOfMonth : 0;

  // Top rate in active state
  const topRate = state.slabs[state.slabs.length - 1].rate;

  return (
    <Card T={T} style={{ overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", borderBottom: open ? `1px solid ${T.border}` : "none" }}
        onClick={() => setOpen(o => !o)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: T.brandDim, border: `1px solid ${T.brand}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="calculator" size={16} color={T.brand} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: T.text }}>Electricity Cost Calculator</div>
            <div style={{ fontSize: 11, color: T.text2, marginTop: 1 }}>{state.name} · {state.subsidyNote}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontWeight: 900, fontSize: 16, color: projectedBill === 0 ? T.green : T.accent, fontFamily: "'DM Mono', monospace" }}>
            {fmtINRFull(projectedBill)}<span style={{ fontSize: 10, color: T.text2, fontWeight: 600 }}>/mo</span>
          </div>
          <div style={{ fontSize: 16, color: T.text2, transition: "transform 0.2s", transform: open ? "rotate(180deg)" : "rotate(0deg)" }}>▾</div>
        </div>
      </div>

      {open && (
        <div style={{ padding: isMobile ? 14 : 20, display: "flex", flexDirection: "column", gap: 18 }}>

          {/* State Selector */}
          <div>
            <div style={{ fontSize: 11, color: T.text2, fontWeight: 700, marginBottom: 6, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>Select Your State</div>
            <select
              value={state.code}
              onChange={e => { const s = STATE_SLABS.find(x => x.code === e.target.value); if (s) setState(s); }}
              style={{
                width: "100%", padding: "10px 14px", borderRadius: 10,
                background: T.surface, border: `1px solid ${T.border}`,
                color: T.text, fontSize: 13, fontWeight: 600,
                fontFamily: "'DM Sans', sans-serif", cursor: "pointer",
                outline: "none", appearance: "none" as const,
              }}
            >
              {STATE_SLABS.map(s => (
                <option key={s.code} value={s.code}>{s.name} ({s.code})</option>
              ))}
            </select>
            <div style={{ fontSize: 11, color: T.text2, marginTop: 5 }}>
              Fixed charges: ₹{state.fixedCharges}/month · Top rate: ₹{topRate.toFixed(2)}/unit
            </div>
          </div>

          {/* Slab Table */}
          <div>
            <div style={{ fontSize: 11, color: T.text2, fontWeight: 700, marginBottom: 8, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>Tariff Slabs</div>
            <div style={{ borderRadius: 10, overflow: "hidden", border: `1px solid ${T.border}` }}>
              {state.slabs.map((slab, i) => {
                const prev = i > 0 ? state.slabs[i - 1].upto : 0;
                const isFree = slab.rate === 0;
                const isSubsidised = slab.rate < 2 && slab.rate > 0;
                return (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 14px", borderTop: i > 0 ? `1px solid ${T.border}` : "none", background: i % 2 === 0 ? "transparent" : T.cardAlt }}>
                    <span style={{ fontSize: 12, color: T.text2 }}>
                      {prev === 0 ? "0" : `${prev + 1}`}–{slab.upto === Infinity ? "∞" : slab.upto} units
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 800, fontFamily: "'DM Mono', monospace", color: isFree ? T.green : isSubsidised ? T.cyan : T.text }}>
                      {isFree ? "FREE" : `₹${slab.rate.toFixed(2)}/unit`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Three cost cards */}
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "1fr 1fr 1fr", gap: 10 }}>
            {[
              { label: "Current Bill", sub: `${energyKwh.toFixed(2)} kWh used`, value: currentBill, color: T.brand, icon: "coin" },
              { label: "Monthly Projection", sub: `Based on ${projectedKwh.toFixed(0)} kWh/mo`, value: projectedBill, color: T.violet, icon: "trend" },
              { label: "End-of-Month Pred.", sub: `+${hoursLeft.toFixed(0)}h remaining`, value: predictedBill, color: T.blue, icon: "predict" },
            ].map(item => (
              <div key={item.label} style={{ padding: "14px", borderRadius: 12, background: T.surface, border: `1px solid ${T.border}`, display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                  <Icon name={item.icon} size={13} color={item.color} />
                  <span style={{ fontSize: 10, color: T.text2, fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: "0.05em" }}>{item.label}</span>
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: item.value === 0 ? T.green : item.color, fontFamily: "'DM Mono', monospace" }}>
                  {item.value === 0 ? "₹0 FREE" : fmtINRFull(item.value)}
                </div>
                <div style={{ fontSize: 10, color: T.text2 }}>{item.sub}</div>
              </div>
            ))}
          </div>

          {/* Subsidy bar */}
          {state.subsidyUnits > 0 && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ fontSize: 11, color: T.text2 }}>Subsidised/free slab consumed</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: T.green, fontFamily: "monospace" }}>
                  {Math.min(energyKwh, state.subsidyUnits).toFixed(1)} / {state.subsidyUnits} kWh
                </span>
              </div>
              <div style={{ height: 6, borderRadius: 3, background: T.border }}>
                <div style={{ width: `${Math.min(100, (energyKwh / state.subsidyUnits) * 100)}%`, height: "100%", borderRadius: 3, background: energyKwh >= state.subsidyUnits ? `linear-gradient(90deg,${T.green},${T.accent})` : T.green, transition: "width 0.6s" }} />
              </div>
              {energyKwh > state.subsidyUnits && (
                <div style={{ fontSize: 10, color: T.accent, marginTop: 3 }}>
                  {(energyKwh - state.subsidyUnits).toFixed(1)} kWh beyond free slab · billed at standard rates
                </div>
              )}
            </div>
          )}

          {/* Daily stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {[
              { label: "Daily Avg", value: `${dailyAvgKwh.toFixed(2)} kWh`, color: T.text },
              { label: "Daily Cost", value: fmtINRFull(calcBill(dailyAvgKwh, state)), color: T.accent },
              { label: "Rate/hr now", value: `₹${((powerW / 1000) * (topRate || 0)).toFixed(2)}`, color: T.violet },
            ].map(item => (
              <div key={item.label} style={{ padding: 10, borderRadius: 10, background: T.cardAlt, border: `1px solid ${T.border}` }}>
                <div style={{ fontSize: 10, color: T.text2, marginBottom: 3 }}>{item.label}</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: item.color, fontFamily: "'DM Mono', monospace" }}>{item.value}</div>
              </div>
            ))}
          </div>

        </div>
      )}
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   COST CHART CARD  — now uses real data + selected state
════════════════════════════════════════════════════════════ */
function CostChartCard({ energyKwh, state, T, isMobile }: { energyKwh: number; state: StateSlab; T: any; isMobile: boolean }) {
  const now = new Date().getMonth();
  const HIST_KWH = [188, 210, 195, 225, 240, 260, 280, 175, 220, 195, 210, 312.7];

  const data = MONTHS_SHORT.map((label, i) => ({
    label,
    actual: i < now  ? calcBill(HIST_KWH[i] ?? 200, state) : i === now ? calcBill(energyKwh, state) : null,
    proj:   i >= now ? calcBill((HIST_KWH[i] ?? 220) * (0.85 + Math.random() * 0.3), state) : null,
  }));

  const ytdMonths  = HIST_KWH.slice(0, now);
  const ytdTotal   = ytdMonths.reduce((s, k) => s + calcBill(k, state), 0);
  const avgPerMonth = ytdMonths.length > 0 ? Math.round(ytdTotal / ytdMonths.length) : 0;
  const thisBill   = calcBill(energyKwh, state);

  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Cost Analytics" sub={`${state.name} · ${state.subsidyNote}`} T={T} />
        <div style={{ padding: "4px 12px", borderRadius: 20, background: T.brandDim, border: `1px solid ${T.brand}30`, color: thisBill === 0 ? T.green : T.accent, fontSize: 13, fontWeight: 800, fontFamily: "'DM Mono', monospace" }}>
          {thisBill === 0 ? "₹0 Free" : fmtINRFull(thisBill)}
        </div>
      </div>

      <div style={{ display: "flex", gap: 20, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { label: "This Month",  value: thisBill === 0 ? "₹0 Free" : fmtINRFull(thisBill), color: thisBill === 0 ? T.green : T.accent },
          { label: "Avg/Month",   value: fmtINR(avgPerMonth),                                color: T.blue },
          { label: "YTD Total",   value: fmtINR(ytdTotal),                                   color: T.text },
        ].map(item => (
          <div key={item.label}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
              <span style={{ fontSize: 18, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace" }}>{item.value}</span>
            </div>
            <div style={{ fontSize: 11, color: T.text2 }}>{item.label}</div>
          </div>
        ))}
      </div>

      {state.subsidyUnits > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontSize: 11, color: T.text2 }}>Free slab used this month</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: T.green, fontFamily: "monospace" }}>
              {Math.min(energyKwh, state.subsidyUnits).toFixed(1)} / {state.subsidyUnits} kWh
            </span>
          </div>
          <div style={{ height: 6, borderRadius: 3, background: T.border }}>
            <div style={{ width: `${Math.min(100, (energyKwh / state.subsidyUnits) * 100)}%`, height: "100%", borderRadius: 3, background: energyKwh >= state.subsidyUnits ? `linear-gradient(90deg,${T.green},${T.accent})` : T.green, transition: "width 0.6s" }} />
          </div>
        </div>
      )}

      <SafeChart h={isMobile ? 130 : 160}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: -22, bottom: 0 }} barGap={2}>
          <defs>
            <linearGradient id="barA2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.brand} stopOpacity={1} />
              <stop offset="100%" stopColor={T.brand} stopOpacity={0.5} />
            </linearGradient>
            <linearGradient id="barP2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.violet} stopOpacity={0.65} />
              <stop offset="100%" stopColor={T.violet} stopOpacity={0.2} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => v === 0 ? "₹0" : `₹${v}`} />
          <Tooltip contentStyle={{ background: T.overlay, border: `1px solid ${T.borderLight}`, borderRadius: 10, color: T.text, fontSize: 11 }} />
          <Bar dataKey="actual" name="Actual ₹"   fill="url(#barA2)" radius={[4,4,0,0]} maxBarSize={14} />
          <Bar dataKey="proj"   name="Forecast ₹" fill="url(#barP2)" radius={[4,4,0,0]} maxBarSize={14} />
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
   POWER CHART — identical to original
════════════════════════════════════════════════════════════ */
function PowerChartCard({ history, current, T, isMobile }: { history: any[]; current: number; T: any; isMobile: boolean }) {
  const peak = Math.max(...history.map(d => d.v), current);
  const avg  = history.length ? Math.round(history.reduce((s, d) => s + d.v, 0) / history.length) : 0;
  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Real-time Power" sub="Live consumption · updates via WebSocket" T={T} />
        <div style={{ padding: "4px 12px", borderRadius: 20, background: T.brandDim, border: `1px solid ${T.brand}30`, color: T.brand, fontSize: 13, fontWeight: 800, fontFamily: "'DM Mono', monospace" }}>{current.toFixed(1)} W</div>
      </div>
      <div style={{ display: "flex", gap: 20, marginBottom: 16, flexWrap: "wrap" }}>
        {[
          { label: "Current", value: current.toFixed(1), unit: "W", color: T.brand },
          { label: "Peak",    value: peak.toFixed(1),   unit: "W", color: T.rose  },
          { label: "Avg",     value: String(avg),        unit: "W", color: T.text  },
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
            <linearGradient id="gPow2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.brand} stopOpacity={0.3} />
              <stop offset="100%" stopColor={T.brand} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
          <XAxis dataKey="t" tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} interval={5} />
          <YAxis tick={{ fill: T.text2, fontSize: 9 }} axisLine={false} tickLine={false} />
          <Tooltip content={(p: any) => <ChartTip {...p} unit="W" T={T} />} />
          <Area type="monotone" dataKey="v" stroke={T.brand} strokeWidth={2} fill="url(#gPow2)" dot={false} />
        </AreaChart>
      </SafeChart>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   VOLTAGE CHART — identical to original
════════════════════════════════════════════════════════════ */
function VoltageCard({ history, current, T, isMobile }: { history: any[]; current: number; T: any; isMobile: boolean }) {
  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Voltage Stability" sub="Nominal 230V reference" T={T} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
          <span style={{ fontSize: 20, fontWeight: 900, color: T.accent, fontFamily: "'DM Mono', monospace" }}>{current.toFixed(1)}</span>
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
   CURRENT & PF OVERLAY — identical to original
════════════════════════════════════════════════════════════ */
function CurrentPFCard({ histCurrent, histPF, current, T, isMobile }: { histCurrent: any[]; histPF: any[]; current: number; T: any; isMobile: boolean }) {
  const merged = histCurrent.map((d, i) => ({ ...d, pf: histPF[i]?.v }));
  return (
    <Card T={T} style={{ padding: isMobile ? 14 : 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <SectionLabel title="Current & Power Factor" sub="Dual axis overlay" T={T} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
          <span style={{ fontSize: 20, fontWeight: 900, color: T.violet, fontFamily: "'DM Mono', monospace" }}>{current.toFixed(2)}</span>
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
   ENV + DEVICE STATUS BAR (BONUS — real data from backend)
════════════════════════════════════════════════════════════ */
function EnvDeviceBar({ env, devices, T, isMobile }: { env: EnvData; devices: DeviceData; T: any; isMobile: boolean }) {
  const devList = [
    { key: "fan",           label: "Fan",         icon: "wave" },
    { key: "hall_light",    label: "Hall Light",  icon: "sun"  },
    { key: "kitchen_light", label: "Kitchen",     icon: "chef" },
    { key: "tv",            label: "TV",          icon: "laptop" },
  ];
  const activeCount = devList.filter(d => (devices as any)[d.key]).length;

  return (
    <Card T={T} style={{ padding: isMobile ? 12 : 16, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
      {/* Env */}
      {[
        { label: "Temp",    value: `${env.temperature.toFixed(1)}°C`, color: T.rose },
        { label: "Humidity",value: `${env.humidity.toFixed(0)}%`,     color: T.cyan },
      ].map(item => (
        <div key={item.label} style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
          <span style={{ fontSize: 16, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace" }}>{item.value}</span>
          <span style={{ fontSize: 10, color: T.text2 }}>{item.label}</span>
        </div>
      ))}

      <div style={{ width: 1, height: 24, background: T.border, marginLeft: 4, marginRight: 4 }} />

      {/* Devices */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {devList.map(d => {
          const on = (devices as any)[d.key];
          return (
            <div key={d.key} style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 20, background: on ? `${T.green}18` : T.surface, border: `1px solid ${on ? T.green : T.border}`, fontSize: 11, fontWeight: 700, color: on ? T.green : T.text3 }}>
              <Icon name={d.icon} size={11} color={on ? T.green : T.text3} />
              {d.label}
            </div>
          );
        })}
        <div style={{ fontSize: 11, color: T.text2, padding: "4px 6px" }}>{activeCount}/{devList.length} active</div>
      </div>
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   TEMPERATURE BAR CARD (NEW)
════════════════════════════════════════════════════════════ */
function TemperatureBarCard({ env, T }: { env: EnvData; T: any }) {
  const temp = env.temperature;
  const humidity = env.humidity;
  const aq = env.airQuality;

  // Temp color: blue→green→amber→rose based on value
  const tempColor = temp < 18 ? T.cyan : temp < 24 ? T.green : temp < 30 ? T.accent : T.rose;
  const tempPct   = Math.min(100, Math.max(0, ((temp - 10) / 40) * 100));

  const humidColor = humidity < 30 ? T.rose : humidity < 60 ? T.green : T.cyan;
  const humidPct   = Math.min(100, humidity);

  const aqColor = aq < 50 ? T.green : aq < 100 ? T.accent : T.rose;
  const aqLabel = aq < 50 ? "Good" : aq < 100 ? "Moderate" : "Poor";
  const aqPct   = Math.min(100, (aq / 150) * 100);

  const metrics = [
    { label: "Temperature", value: `${temp.toFixed(1)}°C`, pct: tempPct, color: tempColor, sub: temp < 18 ? "Cool" : temp < 24 ? "Comfortable" : temp < 30 ? "Warm" : "Hot" },
    { label: "Humidity",    value: `${humidity.toFixed(0)}%`, pct: humidPct, color: humidColor, sub: humidity < 30 ? "Dry" : humidity < 60 ? "Optimal" : "Humid" },
  ];

  return (
    <Card T={T} style={{ padding: 20, display: "flex", flexDirection: "column", gap: 18 }}>
      <SectionLabel title="Environment" sub="Ambient sensor readings" T={T} />
      {metrics.map((m) => (
        <div key={m.label}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
            <span style={{ fontSize: 11, color: T.text2, fontWeight: 600, textTransform: "uppercase" as const, letterSpacing: "0.05em" }}>{m.label}</span>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{ fontSize: 18, fontWeight: 900, color: m.color, fontFamily: "'DM Mono', monospace" }}>{m.value}</span>
              <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: `${m.color}18`, color: m.color, border: `1px solid ${m.color}30` }}>{m.sub}</span>
            </div>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: T.border, overflow: "hidden" }}>
            <div style={{ width: `${m.pct}%`, height: "100%", borderRadius: 4, background: `linear-gradient(90deg, ${m.color}90, ${m.color})`, transition: "width 0.6s ease" }} />
          </div>
        </div>
      ))}
    </Card>
  );
}

/* ════════════════════════════════════════════════════════════
   PAGE HEADER
════════════════════════════════════════════════════════════ */
function PageHeader({ connected, lastUpdate, state, T, isMobile }: { connected: boolean; lastUpdate: Date | null; state: StateSlab; T: any; isMobile: boolean }) {
  const [tick, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setTick(t => t + 1), 1000); return () => clearInterval(id); }, []);

  const ago = lastUpdate ? Math.floor((Date.now() - lastUpdate.getTime()) / 1000) : null;

  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: isMobile ? 14 : 20, flexWrap: "wrap", gap: 8 }}>
      <div>
        <div style={{ fontSize: isMobile ? 18 : 22, fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>Dashboard</div>
        <div style={{ fontSize: isMobile ? 11 : 12, color: T.text2, marginTop: 3, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span>Live monitoring · {new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: T.accent, fontWeight: 700 }}>
            <Icon name="rupee" size={11} color={T.accent} />
            {state.name} · {state.subsidyNote}
          </span>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        {ago !== null && (
          <div style={{ fontSize: 10, color: T.text2, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "4px 8px" }}>
            Updated {ago < 5 ? "just now" : `${ago}s ago`}
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", borderRadius: 8, background: T.surface, border: `1px solid ${T.border}`, fontSize: 11, color: connected ? T.green : T.rose, fontWeight: 700 }}>
          <Icon name={connected ? "wifi" : "wifiOff"} size={12} color={connected ? T.green : T.rose} />
          {connected ? "Live" : "Offline"}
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
  const isMobile = useIsMobile(768);
  const [zonesExpanded, setZonesExpanded] = useState(false);
  const [selectedState, setSelectedState] = useState<StateSlab>(STATE_SLABS[0]); // Delhi default

  const { energy, env, devices, connected, lastUpdate, history } = useRealData();

  // Derived metrics
  const energyKwh      = energy.energy;    // kWh from backend
  const projectedKwh   = (energy.power / 1000) * HOURS_PER_MONTH;
  const currentBill    = calcBill(energyKwh, selectedState);
  const projectedBill  = calcBill(projectedKwh, selectedState);

  return (
    <div style={{ minHeight: "100vh", background: T.bg, color: T.text, fontFamily: "'DM Sans', system-ui, -apple-system, 'Helvetica Neue', Arial", transition: "background 0.3s, color 0.3s" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,700;0,9..40,800;0,9..40,900&family=DM+Mono:wght@400;500;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 99px; }
        ::-webkit-scrollbar-track { background: transparent; }
        button { font-family: inherit; }
        select option { background: ${T.card}; color: ${T.text}; }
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

        <PageHeader connected={connected} lastUpdate={lastUpdate} state={selectedState} T={T} isMobile={isMobile} />

        {isMobile ? (
          /* ══════════ MOBILE ══════════ */
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Env + Device bar */}
            <div className="fu"><EnvDeviceBar env={env} devices={devices} T={T} isMobile /></div>

            {/* Scrollable stat pills */}
            <div className="stat-scroll fu">
              {[
                { label: "Voltage",     value: energy.voltage.toFixed(1),  unit: "V",    color: T.brand,  sparkData: history.voltage },
                { label: "Current",     value: energy.current.toFixed(2),  unit: "A",    color: T.accent, sparkData: history.current },
                { label: "Power",       value: energy.power.toFixed(1),    unit: "W",    color: T.violet, sparkData: history.power   },
                { label: "Energy",      value: energyKwh.toFixed(3),       unit: "kWh",  color: T.green,  sparkData: history.pf      },
                { label: "Cost Now",    value: currentBill === 0 ? "₹0 Free" : fmtINR(currentBill),   color: currentBill === 0 ? T.green : T.accent },
                { label: "Monthly Est", value: projectedBill === 0 ? "₹0 Free" : fmtINR(projectedBill), color: projectedBill === 0 ? T.green : T.blue },
              ].map(item => (
                <div key={item.label} style={{ flexShrink: 0, width: 130, padding: "12px 14px", borderRadius: 14, background: T.card, border: `1px solid ${T.border}`, position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: -14, right: -14, width: 56, height: 56, borderRadius: "50%", background: `${item.color}10` }} />
                  <div style={{ fontSize: 10, color: T.text2, fontWeight: 600, textTransform: "uppercase" as const, letterSpacing: "0.05em", marginBottom: 5 }}>{item.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: item.color, fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>
                    {item.value}
                    {(item as any).unit && <span style={{ fontSize: 11, color: T.text2, marginLeft: 3, fontWeight: 600 }}>{(item as any).unit}</span>}
                  </div>
                </div>
              ))}
            </div>

            <div className="fu1"><PowerChartCard history={history.power} current={energy.power} T={T} isMobile /></div>
            <div className="fu2"><VoltageCard    history={history.voltage} current={energy.voltage} T={T} isMobile /></div>
            <div className="fu2"><CurrentPFCard  histCurrent={history.current} histPF={history.pf} current={energy.current} T={T} isMobile /></div>
            <div className="fu3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <FreqGauge value={energy.frequency}    T={T} />
              <PFGauge   value={energy.pf} T={T} />
            </div>
            <div className="fu3">
              <CostCalculatorPanel energyKwh={energyKwh} powerW={energy.power} state={selectedState} setState={setSelectedState} T={T} isMobile />
            </div>
            <div className="fu3"><CostChartCard energyKwh={energyKwh} state={selectedState} T={T} isMobile /></div>
          </div>
        ) : (
          /* ══════════ DESKTOP ══════════ */
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Env + Device bar */}
            <section className="fu">
              <EnvDeviceBar env={env} devices={devices} T={T} isMobile={false} />
            </section>

            {/* Stat pills row */}
            <section className="fu" style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 12 }}>
              <StatPill label="Voltage"      value={energy.voltage.toFixed(1)}  unit="V"   color={T.brand}  sparkData={history.voltage} T={T} />
              <StatPill label="Current"      value={energy.current.toFixed(2)}  unit="A"   color={T.accent} sparkData={history.current} T={T} />
              <StatPill label="Power"        value={energy.power.toFixed(1)}    unit="W"   color={T.violet} sparkData={history.power}   T={T} />
              <StatPill label="Energy"       value={energyKwh.toFixed(3)}       unit="kWh" color={T.green}  sub="Today" sparkData={history.pf} T={T} />
              <StatPill label="Cost Today"   value={currentBill === 0 ? "₹0" : fmtINR(currentBill)}   color={currentBill === 0 ? T.green : T.accent} sub={currentBill === 0 ? "Free slab" : selectedState.name} T={T} />
              <StatPill label="Monthly Est." value={projectedBill === 0 ? "₹0" : fmtINR(projectedBill)} color={projectedBill === 0 ? T.green : T.blue} sub={projectedBill === 0 ? "Within free slab" : `${(projectedKwh).toFixed(0)} kWh/mo`} T={T} />
            </section>

            {/* Cost Calculator (collapsible panel) */}
            <section className="fu1">
              <CostCalculatorPanel energyKwh={energyKwh} powerW={energy.power} state={selectedState} setState={setSelectedState} T={T} isMobile={false} />
            </section>

            {/* Row: Power chart + Cost chart */}
            <section className="fu1" style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: 20 }}>
              <PowerChartCard history={history.power} current={energy.power} T={T} isMobile={false} />
              <CostChartCard  energyKwh={energyKwh} state={selectedState} T={T} isMobile={false} />
            </section>

            {/* Row: Voltage + Current/PF */}
            <section className="fu2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <VoltageCard   history={history.voltage} current={energy.voltage} T={T} isMobile={false} />
              <CurrentPFCard histCurrent={history.current} histPF={history.pf} current={energy.current} T={T} isMobile={false} />
            </section>

            {/* Row: Gauges + Zones + Tips */}
          <section className="fu3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
    <FreqGauge value={energy.frequency} T={T} />
    <PFGauge   value={energy.pf}        T={T} />
  <TemperatureBarCard env={env} T={T} />
</section>

          </div>
        )}
      </main>
    </div>
  );
}