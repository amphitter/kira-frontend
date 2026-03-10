"use client";
import React from "react";
import { useTheme } from "@/context/ThemeContext";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
type Theme = Record<string, string>;

const ROUTES: Record<string, string> = {
  dashboard: "/",
  analytics: "/energy-analytics",
  devices: "/devices",
  rooms: "/rooms",
  automation: "/automation",
  ai: "/ai",
  settings: "/settings",
};

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard",        icon: "grid"      },
  { id: "analytics", label: "Energy Analytics", icon: "activity"  },
  { id: "devices",   label: "Devices",          icon: "cpu"       },
  { id: "rooms",     label: "Rooms",            icon: "home"      },
  { id: "automation",label: "Automation",       icon: "zap"       },
  { id: "ai",        label: "AI Assistant",     icon: "sparkles"  },
  { id: "settings",  label: "Settings",         icon: "settings"  },
];

function Icon({ name, size = 16, color = "currentColor" }: { name: string; size?: number; color?: string }) {
  const s = { width: size, height: size };
  const icons: Record<string, React.ReactNode> = {
    menu:         <svg {...s} viewBox="0 0 24 24" fill="none"><line x1="3" y1="6" x2="21" y2="6" stroke={color} strokeWidth="2" strokeLinecap="round"/><line x1="3" y1="12" x2="21" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round"/><line x1="3" y1="18" x2="21" y2="18" stroke={color} strokeWidth="2" strokeLinecap="round"/></svg>,
    search:       <svg {...s} viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke={color} strokeWidth="1.6"/><path d="M21 21l-4.35-4.35" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    bell:         <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    sun:          <svg {...s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" stroke={color} strokeWidth="1.6"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    moon:         <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79Z" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    plus:         <svg {...s} viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke={color} strokeWidth="2" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round"/></svg>,
    grid:         <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.5" stroke={color} strokeWidth="1.6"/></svg>,
    activity:     <svg {...s} viewBox="0 0 24 24" fill="none"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    cpu:          <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="2" stroke={color} strokeWidth="1.6"/><rect x="9" y="9" width="6" height="6" stroke={color} strokeWidth="1.6"/><path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2" stroke={color} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    home:         <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M3 10.5L12 3L21 10.5V20a1 1 0 01-1 1H15V16H9V21H4a1 1 0 01-1-1V10.5Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/></svg>,
    zap:          <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M13 2L4.5 13.5H11L10 22L20.5 10.5H14L13 2Z" fill={color}/></svg>,
    sparkles:     <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M12 2L13.8 8.2L20 10L13.8 11.8L12 18L10.2 11.8L4 10L10.2 8.2L12 2Z" fill={color}/><path d="M19 16L19.9 18.1L22 19L19.9 19.9L19 22L18.1 19.9L16 19L18.1 18.1L19 16Z" fill={color} opacity="0.7"/></svg>,
    settings:     <svg {...s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.6"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" stroke={color} strokeWidth="1.6"/></svg>,
    lightning:    <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M13 2L4.5 13.5H11L10 22L20.5 10.5H14L13 2Z" fill={color}/></svg>,
    chevronLeft:  <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    chevronRight: <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  };
  return icons[name] ?? <svg {...s}><circle cx="12" cy="12" r="6" fill={color} /></svg>;
}

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = React.useState<boolean>(false);
  React.useEffect(() => {
    function update() {
      setIsMobile(typeof window !== "undefined" ? window.innerWidth <= breakpoint : false);
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [breakpoint]);
  return isMobile;
}

/* ════════════════════════════════════════════════════════════
   NAVBAR
════════════════════════════════════════════════════════════ */
export function Navbar({ onMenuToggle }: { onMenuToggle?: () => void }) {
  const { T, dark, setDark } = useTheme();
  const isMobile = useIsMobile(768);
  const [time, setTime] = React.useState(new Date());
  const [addHover, setAddHover] = React.useState(false);

  React.useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  /* Richer background — brand-tinted instead of plain grey */
  const navBg = dark
    ? "linear-gradient(90deg, rgba(10,14,20,0.96) 0%, rgba(12,16,24,0.96) 50%, rgba(10,14,20,0.96) 100%)"
    : "linear-gradient(90deg, rgba(255,255,255,0.97) 0%, rgba(248,250,252,0.97) 50%, rgba(255,255,255,0.97) 100%)";

  const borderCol = dark ? "rgba(255,122,0,0.14)" : "rgba(255,122,0,0.12)";

  return (
    <header style={{
      height: 56,
      display: "flex",
      alignItems: "center",
      padding: "0 16px",
      gap: 10,
      background: navBg,
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderBottom: `1px solid ${borderCol}`,
      boxShadow: dark
        ? "0 1px 0 rgba(255,122,0,0.06), 0 4px 24px rgba(0,0,0,0.4)"
        : "0 1px 0 rgba(255,122,0,0.08), 0 4px 16px rgba(0,0,0,0.06)",
      position: "sticky",
      top: 0,
      zIndex: 40,
      transition: "background 0.25s ease, box-shadow 0.25s ease",
    }}>

      {/* ── Logo (mobile only — desktop logo lives in Sidebar) ── */}
      {isMobile && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8, overflow: "hidden",
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "transparent",
            flexShrink: 0,
          }}>
            <Image
              src="/icon.png"
              alt="KIRA logo"
              width={30}
              height={30}
              style={{ objectFit: "contain", width: 30, height: 30 }}
              priority
            />
          </div>
          <div>
            <div style={{
              fontSize: 15, fontWeight: 800, color: T.text,
              letterSpacing: "-0.03em", lineHeight: 1.1,
              fontFamily: "'DM Sans', sans-serif",
            }}>KIRA</div>
            <div style={{ fontSize: 9, color: T.text3, letterSpacing: "0.1em" }}>ENERGY</div>
          </div>
        </div>
      )}

      {/* ── Search bar (desktop only) ── */}
      {!isMobile && (
        <div style={{
          flex: 1, maxWidth: 480, display: "flex", alignItems: "center", gap: 8,
          padding: "7px 12px", borderRadius: 10,
          background: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)",
          border: `1px solid ${T.border}`,
          transition: "border-color 0.15s",
        }}>
          <Icon name="search" size={14} color={T.text3} />
          <input
            placeholder="Search devices, zones, analytics…"
            style={{
              flex: 1, border: "none", background: "transparent",
              outline: "none", fontSize: 13, color: T.text, fontFamily: "inherit",
            }}
          />
          <span style={{
            fontSize: 10, color: T.text3, padding: "2px 6px",
            borderRadius: 4, border: `1px solid ${T.border}`,
            background: dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
            letterSpacing: "0.05em",
          }}>⌘K</span>
        </div>
      )}

      <div style={{ flex: 1 }} />

      {/* ── Clock (desktop) ── */}
      {!isMobile && (
        <span style={{
          fontSize: 12, fontFamily: "'DM Mono', monospace",
          color: T.text2, letterSpacing: "0.04em",
        }}>
          {time.toLocaleTimeString("en", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </span>
      )}

      {/* ── Controls ── */}
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginLeft: 6 }}>

        {/* Notifications */}
        <button style={{
          position: "relative", padding: 8, borderRadius: 10,
          border: `1px solid ${T.border}`,
          background: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.15s",
        }} aria-label="Notifications">
          <Icon name="bell" size={16} color={T.text2} />
          <span style={{
            position: "absolute", top: 6, right: 6, width: 7, height: 7,
            borderRadius: "50%", background: "#FF7A00",
            border: `1.5px solid ${dark ? "#0A0E14" : "#fff"}`,
          }} />
        </button>

        {/* Theme toggle */}
        <button
          onClick={() => setDark((d: any) => !d)}
          style={{
            padding: 8, borderRadius: 10,
            border: `1px solid ${T.border}`,
            background: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.2s",
          }}
          aria-label="Toggle theme"
        >
          <Icon name={dark ? "sun" : "moon"} size={16} color={T.text2} />
        </button>

        {/* ── Add Device button ── */}
        <button
          onMouseEnter={() => setAddHover(true)}
          onMouseLeave={() => setAddHover(false)}
          style={{
            display: "flex", alignItems: "center", gap: isMobile ? 0 : 6,
            padding: isMobile ? "8px" : "7px 14px",
            borderRadius: 10, border: "none", cursor: "pointer",
            background: addHover
              ? "linear-gradient(135deg, #FF8C1A, #e06b00)"
              : "linear-gradient(135deg, #FF7A00, #d4600a)",
            color: "#fff",
            fontSize: 12, fontWeight: 700, fontFamily: "inherit",
           
          }}
          aria-label="Add device"
        >
          <Icon name="plus" size={14} color="#fff" />
          {!isMobile && <span>Add Device</span>}
        </button>
      </div>
    </header>
  );
}

/* ════════════════════════════════════════════════════════════
   SIDEBAR
════════════════════════════════════════════════════════════ */
export function Sidebar({
  collapsed = false,
  onToggle,
  activeNav,
  setActiveNav,
}: {
  collapsed?: boolean;
  onToggle?: () => void;
  activeNav: string;
  setActiveNav: (id: string) => void;
}) {
  const { T } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const isMobile = useIsMobile(768);

  if (isMobile) return null;

  return (
    <aside style={{
      width: collapsed ? 64 : 220,
      minHeight: "100vh",
      background: T.card,
      borderRight: `1px solid ${T.border}`,
      display: "flex",
      flexDirection: "column",
      transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
      overflow: "hidden",
      flexShrink: 0,
      zIndex: 30,
      position: "sticky",
      top: 0,
    }}>
      {/* Logo */}
      <div style={{
        height: 56,
        display: "flex", alignItems: "center",
        padding: collapsed ? "0 15px" : "0 16px",
        borderBottom: `1px solid ${T.border}`,
        gap: 10, overflow: "hidden",
        transition: "padding 0.3s cubic-bezier(0.4,0,0.2,1)",
      }}>
        {/* Logo image */}
        <div style={{
          width: 32, height: 32, borderRadius: 9, flexShrink: 0,
          overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
          background: "transparent",
        }}>
          <Image
            src="/icon.png"
            alt="KIRA logo"
            width={32}
            height={32}
            style={{ objectFit: "contain", width: 32, height: 32 }}
            priority
          />
        </div>

        {/* Text — fades + slides on collapse */}
        <div style={{
          overflow: "hidden",
          maxWidth: collapsed ? 0 : 160,
          opacity: collapsed ? 0 : 1,
          transform: collapsed ? "translateX(-8px)" : "translateX(0)",
          transition: "max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.22s ease, transform 0.25s ease",
          pointerEvents: collapsed ? "none" : "auto",
          whiteSpace: "nowrap",
        }}>
          <p style={{
            fontSize: 15, fontWeight: 800, color: T.text,
            letterSpacing: "-0.03em", lineHeight: 1.1,
            fontFamily: "'DM Sans', sans-serif",
          }}>KIRA</p>
          <p style={{ fontSize: 9, color: T.text3, letterSpacing: "0.1em" }}>SMART HOME</p>
        </div>
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: 4 }}>
        {NAV_ITEMS.map(item => {
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveNav(item.id);
                const route = ROUTES[item.id];
                if (route) router.push(route);
              }}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 12px",
                borderRadius: 10, border: "none", cursor: "pointer",
                background: active ? `${T.brand}18` : "transparent",
                color: active ? T.brand : T.text2,
                fontWeight: active ? 600 : 400,
                fontSize: 13,
                transition: "all 0.15s",
                whiteSpace: "nowrap",
                width: "100%", textAlign: "left",
                outline: active ? `1px solid ${T.brand}28` : "none",
                fontFamily: "inherit",
              }}
              onMouseEnter={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = T.surface; }}
              onMouseLeave={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
              title={collapsed ? item.label : undefined}
            >
              <span style={{ flexShrink: 0, display: "flex" }}>
                <Icon name={item.icon} size={16} color={active ? T.brand : T.text2} />
              </span>
              <span style={{
                overflow: "hidden",
                maxWidth: collapsed ? 0 : 160,
                opacity: collapsed ? 0 : 1,
                transform: collapsed ? "translateX(-6px)" : "translateX(0)",
                transition: "max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.2s ease, transform 0.22s ease",
                display: "inline-block", whiteSpace: "nowrap", pointerEvents: "none",
              }}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* System status */}
      <div style={{
        margin: "8px", borderRadius: 10,
        padding: collapsed ? "10px 8px" : "10px 12px",
        background: `${T.green}12`, border: `1px solid ${T.green}25`,
        overflow: "hidden",
        transition: "padding 0.3s cubic-bezier(0.4,0,0.2,1)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: collapsed ? 0 : 3 }}>
          <div style={{
            width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
            background: T.green, boxShadow: `0 0 6px ${T.green}`,
            animation: "pulse-dot 2s infinite",
          }} />
          <span style={{
            fontSize: 11, fontWeight: 600, color: T.green,
            overflow: "hidden", maxWidth: collapsed ? 0 : 160, opacity: collapsed ? 0 : 1,
            transition: "max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.2s ease",
            whiteSpace: "nowrap",
          }}>All Systems Normal</span>
        </div>
        <p style={{
          fontSize: 10, color: T.text3, margin: 0,
          overflow: "hidden", maxWidth: collapsed ? 0 : 160, opacity: collapsed ? 0 : 1,
          transition: "max-width 0.3s cubic-bezier(0.4,0,0.2,1), opacity 0.18s ease",
          whiteSpace: "nowrap",
        }}>Grid · Solar · Battery</p>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        style={{
          margin: 8, padding: 10, borderRadius: 10,
          border: `1px solid ${T.border}`,
          background: "transparent", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: T.text3, transition: "all 0.15s", fontFamily: "inherit",
        }}
        onMouseEnter={e => (e.currentTarget.style.background = T.surface)}
        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
        aria-label="Toggle sidebar"
      >
        <Icon name={collapsed ? "chevronRight" : "chevronLeft"} size={14} color={T.text3} />
      </button>
    </aside>
  );
}

/* ════════════════════════════════════════════════════════════
   BOTTOM NAV (mobile)
════════════════════════════════════════════════════════════ */
export function BottomNav({
  activeNav,
  setActiveNav,
}: {
  activeNav?: string;
  setActiveNav?: (id: string) => void;
}) {
  const { T, dark } = useTheme();
  const isMobile = useIsMobile(768);
  const router = useRouter();
  const [internalActive, setInternalActive] = React.useState<string>(activeNav ?? NAV_ITEMS[0].id);

  React.useEffect(() => {
    if (typeof activeNav === "string") setInternalActive(activeNav);
  }, [activeNav]);

  if (!isMobile) return null;

  const onPress = (id: string) => {
    setInternalActive(id);
    if (setActiveNav) setActiveNav(id);
    if (ROUTES[id]) router.push(ROUTES[id]);
  };

  return (
    <nav aria-label="Bottom navigation" style={{
      position: "fixed",
      left: 8, right: 8, bottom: 8,
      height: 60,
      display: "flex",
      zIndex: 60,
      alignItems: "center",
      justifyContent: "space-between",
      gap: 4,
      padding: "6px 8px",
      borderRadius: 16,
      background: dark
        ? "rgba(10,14,20,0.96)"
        : "rgba(255,255,255,0.96)",
      border: `1px solid ${dark ? "rgba(255,122,0,0.12)" : "rgba(255,122,0,0.10)"}`,
      boxShadow: dark
        ? "0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,122,0,0.06)"
        : "0 8px 24px rgba(0,0,0,0.1), 0 0 0 1px rgba(255,122,0,0.06)",
      backdropFilter: "blur(16px)",
      WebkitBackdropFilter: "blur(16px)",
    }}>
      {NAV_ITEMS.map(item => {
        const active = internalActive === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onPress(item.id)}
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 3,
              padding: "5px 4px",
              borderRadius: 10,
              border: "none",
              background: active ? `#FF7A0018` : "transparent",
              cursor: "pointer",
              color: active ? "#FF7A00" : T.text3,
              fontSize: 9,
              fontWeight: active ? 700 : 500,
              transition: "all 0.12s ease",
              fontFamily: "inherit",
              outline: active ? `1px solid #FF7A0025` : "none",
            }}
            aria-current={active ? "page" : undefined}
            aria-label={item.label}
          >
            <div style={{ width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name={item.icon} size={17} color={active ? "#FF7A00" : T.text3} />
            </div>
            <span style={{ lineHeight: 1, opacity: 0.9 }}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export default { Navbar, Sidebar, BottomNav };