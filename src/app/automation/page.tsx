"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useTheme } from "@/context/ThemeContext";

/* ======================================================
   Design tokens — matched to KiraDashboard (DARK/LIGHT)
   ====================================================== */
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

/* ======================================================
   Small inline Icon system (subset) — copied / compatible
   ====================================================== */
function Icon({ name, size = 16, color = "currentColor" }: { name: string; size?: number; color?: string }) {
  const s = { width: size, height: size } as any;
  const icons: Record<string, React.ReactNode> = {
    plus: <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    mic: <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M12 1v10a3 3 0 01-3 3 3 3 0 01-3-3V1" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M19 11a7 7 0 01-14 0" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    power: <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M12 2v10" stroke={color} strokeWidth="1.8" strokeLinecap="round"/><circle cx="12" cy="17" r="5" stroke={color} strokeWidth="1.6"/></svg>,
    room: <svg {...s} viewBox="0 0 24 24" fill="none"><rect x="3" y="7" width="18" height="13" rx="2" stroke={color} strokeWidth="1.5"/><path d="M7 7v-2a2 2 0 012-2h6a2 2 0 012 2v2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/></svg>,
    check: <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    chevron: <svg {...s} viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  };
  return icons[name] ?? icons.room;
}

/* ======================================================
   Small shared primitives
   ====================================================== */
function Card({ children, style = {}, T }: { children: React.ReactNode; style?: React.CSSProperties; T: any }) {
  return (
    <div style={{ background: T.card, borderRadius: 12, border: `1px solid ${T.border}`, padding: 14, ...style }}>{children}</div>
  );
}
function SectionLabel({ title, sub, T }: { title: string; sub?: string; T: any }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ fontSize: 15, fontWeight: 800, color: T.text }}>{title}</div>
      {sub && <div style={{ fontSize: 12, color: T.text2, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

/* ======================================================
   Simple ToggleSwitch
   ====================================================== */
function ToggleSwitch({ checked, onChange, T, label }: { checked: boolean; onChange: (v: boolean) => void; T: any; label?: string }) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ fontSize: 13, color: T.text2 }}>{label}</div>
      <button aria-pressed={checked} onClick={() => onChange(!checked)} style={{
        width: 44, height: 26, borderRadius: 999, border: `1px solid ${T.border}`, background: checked ? T.brand : T.surface,
        position: "relative", cursor: "pointer",
      }}>
        <div style={{ position: "absolute", top: 3, left: checked ? 22 : 3, width: 20, height: 20, borderRadius: 999, background: T.card, transition: "left 0.18s" }} />
      </button>
    </label>
  );
}

/* ======================================================
   Local persistence helpers
   ====================================================== */
const LS_KEY = "kira:automation:rooms";

/* ======================================================
   Main page
   ====================================================== */
export default function AutomationPage() {
  const { T: themeToken } = useTheme() as any;
  const T = themeToken ?? DARK;

  // System-level controls
  const [systemOn, setSystemOn] = useState(true);
  const [minMode, setMinMode] = useState(false);

  // Rooms management
  const [rooms, setRooms] = useState<Array<{ id: string; name: string; enabled: boolean; voiceAlias?: string }>>(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : [
        { id: "r-living", name: "Living Room", enabled: true, voiceAlias: "living" },
        { id: "r-kitchen", name: "Kitchen", enabled: true, voiceAlias: "kitchen" },
      ];
    } catch (e) { return []; }
  });

  const [newRoomName, setNewRoomName] = useState("");
  const [roomsExpanded, setRoomsExpanded] = useState(false);

  // Voice assistant connection (placeholder)
  const [voiceConnected, setVoiceConnected] = useState(false);
  const [lastVoiceCmd, setLastVoiceCmd] = useState<string | null>(null);

  // Simple automation rules (local only mock)
  const [rules, setRules] = useState<Array<{ id: string; label: string; enabled: boolean }>>([
    { id: "a-night", label: "Turn off lights at 23:30", enabled: true },
    { id: "a-eco", label: "Enable min-mode when nobody home", enabled: false },
  ]);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(rooms));
  }, [rooms]);

  // helpers
  const addRoom = () => {
    const name = newRoomName.trim();
    if (!name) return;
    setRooms(r => [...r, { id: `r-${Date.now()}`, name, enabled: true, voiceAlias: name.toLowerCase().split(" ")[0] }]);
    setNewRoomName("");
    setRoomsExpanded(true);
  };
  const toggleRoom = (id: string) => setRooms(r => r.map(x => x.id === id ? { ...x, enabled: !x.enabled } : x));
  const removeRoom = (id: string) => setRooms(r => r.filter(x => x.id !== id));

  const addRule = (label: string) => setRules(r => [{ id: `a-${Date.now()}`, label, enabled: true }, ...r]);
  const toggleRule = (id: string) => setRules(r => r.map(x => x.id === id ? { ...x, enabled: !x.enabled } : x));

  // simulate a receiving voice command when connected
  const simulateVoiceCommand = (cmd: string) => {
    if (!voiceConnected) return;
    setLastVoiceCmd(cmd);
    // naive parse: "turn on living" => toggle room
    const m = cmd.match(/turn (on|off) ([a-z\s]+)/i);
    if (m) {
      const action = m[1].toLowerCase();
      const alias = m[2].trim().toLowerCase();
      const room = rooms.find(r => r.voiceAlias === alias || r.name.toLowerCase() === alias);
      if (room) {
        setRooms(rs => rs.map(r => r.id === room.id ? { ...r, enabled: action === "on" } : r));
      }
    }
  };

  const roomCount = rooms.length;
  const enabledCount = useMemo(() => rooms.filter(r => r.enabled).length, [rooms]);

  return (
    <div style={{ minHeight: "100vh", background: T.bg, color: T.text, fontFamily: "'DM Sans', system-ui, -apple-system, 'Helvetica Neue', Arial", transition: "background 0.25s, color 0.25s" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;700;800&display=swap');
        button { font-family: inherit; }
      `}</style>

      <main style={{  margin: "0 auto", padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900 }}>Automations</div>
            <div style={{ color: T.text2, marginTop: 6 }}>Central control · automations · voice assistant</div>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ padding: "6px 10px", borderRadius: 10, background: T.surface, border: `1px solid ${T.border}`, color: T.green, fontWeight: 800 }}>Live</div>
            <div style={{ padding: "6px 10px", borderRadius: 10, background: T.brandDim, border: `1px solid ${T.brand}30`, color: T.brand, fontWeight: 700 }}>Rooms {roomCount}</div>
          </div>
        </div>

        <section style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: 18 }}>

          {/* LEFT: System & Rooms */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            <Card T={T}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <SectionLabel title="System Controls" sub="Master switches & safe mode" T={T} />
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 12, color: T.text2 }}>Status</div>
                  <div style={{ fontWeight: 800, color: systemOn ? T.green : T.rose }}>{systemOn ? "Online" : "Offline"}</div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: T.text }}>System Power</div>
                    <ToggleSwitch checked={systemOn} onChange={setSystemOn} T={T} />
                  </div>
                  <div style={{ fontSize: 12, color: T.text2 }}>Global on/off for automations and devices.</div>
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: T.text }}>Min Mode</div>
                    <ToggleSwitch checked={minMode} onChange={setMinMode} T={T} />
                  </div>
                  <div style={{ fontSize: 12, color: T.text2 }}>Reduced-power safe operating mode (e.g. night / away).</div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, marginTop: 12, alignItems: "center" }}>
                <button onClick={() => { setSystemOn(s => !s); }} style={{ padding: "8px 12px", borderRadius: 10, border: `1px solid ${T.border}`, background: T.brand, color: T.card, fontWeight: 800, cursor: "pointer" }}>Quick {systemOn ? "Shutdown" : "Start"}</button>
                <button onClick={() => { setMinMode(m => !m); }} style={{ padding: "8px 12px", borderRadius: 10, border: `1px solid ${T.border}`, background: T.surface, color: T.text2, cursor: "pointer" }}>Toggle Min Mode</button>
              </div>
            </Card>

            <Card T={T}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <SectionLabel title="Rooms" sub={`${enabledCount} enabled · ${roomCount} total`} T={T} />
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <button onClick={() => setRoomsExpanded(e => !e)} style={{ padding: "6px 10px", borderRadius: 10, border: `1px solid ${T.border}`, background: T.surface, cursor: "pointer" }}>{roomsExpanded ? "Collapse" : "Expand"}</button>
                </div>
              </div>

              <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
                {rooms.map((r, i) => (
                  <div key={r.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 10px", borderRadius: 8, background: i % 2 ? T.cardAlt : "transparent", border: `1px solid ${T.border}` }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: `${T.brand}12`, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="room" size={18} color={T.brand} /></div>
                      <div>
                        <div style={{ fontWeight: 800, color: T.text }}>{r.name}</div>
                        <div style={{ fontSize: 12, color: T.text2 }}>{r.voiceAlias ? `voice: "${r.voiceAlias}"` : "no voice alias"}</div>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <ToggleSwitch checked={r.enabled} onChange={() => toggleRoom(r.id)} T={T} />
                      <button onClick={() => removeRoom(r.id)} style={{ padding: "6px 8px", borderRadius: 8, border: `1px solid ${T.border}`, background: "transparent", color: T.rose }}>Remove</button>
                    </div>
                  </div>
                ))}

                <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                  <input value={newRoomName} onChange={e => setNewRoomName(e.target.value)} placeholder="Add room (e.g. Home Office)" style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: `1px solid ${T.border}`, background: T.surface, color: T.text }} />
                  <button onClick={addRoom} style={{ padding: "8px 12px", borderRadius: 8, background: T.brand, color: T.card, border: `1px solid ${T.brand}`, fontWeight: 800 }}><Icon name="plus" size={14} color={T.card} /></button>
                </div>

                <div style={{ fontSize: 12, color: T.text2, marginTop: 6 }}>Rooms can be exposed to your voice assistant. Provide a short unique alias when possible.</div>
              </div>
            </Card>

            <Card T={T}>
              <SectionLabel title="Voice Assistant" sub={voiceConnected ? "Connected" : "Not connected"} T={T} />
              <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 8 }}>
                <button onClick={() => setVoiceConnected(v => !v)} style={{ padding: "8px 12px", borderRadius: 10, background: voiceConnected ? T.green : T.surface, border: `1px solid ${T.border}`, color: voiceConnected ? T.card : T.text, fontWeight: 800 }}>{voiceConnected ? "Disconnect" : "Connect"}</button>
                <button onClick={() => simulateVoiceCommand("turn on living")} style={{ padding: "8px 12px", borderRadius: 10, background: T.surface, border: `1px solid ${T.border}`, color: T.text2 }}>Simulate "turn on living"</button>
              </div>

              <div style={{ marginTop: 10, fontSize: 13, color: T.text2 }}>
                <div><strong>Last voice command:</strong> {lastVoiceCmd ?? "—"}</div>
                <div style={{ marginTop: 6 }}>Tip: when connected, say <code style={{ padding: "2px 6px", borderRadius: 6, background: T.cardAlt }}>{'"turn on kitchen"'}</code> or <code style={{ padding: "2px 6px", borderRadius: 6, background: T.cardAlt }}>{'"turn off living"'}</code></div>
              </div>
            </Card>

          </div>

          {/* RIGHT: Automations & Activity */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            <Card T={T}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <SectionLabel title="Automation Rules" sub="Create and enable simple rules" T={T} />
                <div style={{ fontSize: 12, color: T.text2 }}>{rules.length} rules</div>
              </div>

              <div style={{ marginTop: 8, display: "flex", gap: 8, alignItems: "center" }}>
                <RuleCreator onCreate={(label) => addRule(label)} T={T} />
              </div>

              <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                {rules.map(rule => (
                  <div key={rule.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px", borderRadius: 8, background: T.cardAlt, border: `1px solid ${T.border}` }}>
                    <div>
                      <div style={{ fontWeight: 800 }}>{rule.label}</div>
                      <div style={{ fontSize: 12, color: T.text2 }}>Local mock rule — triggers are illustrative.</div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <ToggleSwitch checked={rule.enabled} onChange={() => toggleRule(rule.id)} T={T} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card T={T}>
              <SectionLabel title="Activity" sub="Recent actions & system logs" T={T} />
              <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
                <ActivityRow time="Now" text={`System ${systemOn ? "started" : "stopped"}`} T={T} />
                <ActivityRow time="-2m" text={`${enabledCount} rooms enabled`} T={T} />
                <ActivityRow time="-5m" text={lastVoiceCmd ? `Voice: ${lastVoiceCmd}` : "No voice activity"} T={T} />
              </div>
            </Card>

            <Card T={T}>
              <SectionLabel title="Integrations" sub="Voice platforms & hubs" T={T} />
              <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
                <div style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${T.border}`, background: T.surface }}>Home Assistant</div>
                <div style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${T.border}`, background: T.surface }}>Google Assistant</div>
                <div style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${T.border}`, background: T.surface }}>Alexa</div>
              </div>
            </Card>

          </div>

        </section>

      </main>
    </div>
  );
}

/* ======================================================
   Small child components used above
   ====================================================== */
function RuleCreator({ onCreate, T }: { onCreate: (label: string) => void; T: any }) {
  const [txt, setTxt] = useState("");
  return (
    <div style={{ display: "flex", gap: 8, width: "100%" }}>
      <input value={txt} onChange={e => setTxt(e.target.value)} placeholder="When X then Y — e.g. At 23:30 turn off lights" style={{ flex: 1, padding: "10px", borderRadius: 8, border: `1px solid ${T.border}`, background: T.surface, color: T.text }} />
      <button onClick={() => { if (txt.trim()) { onCreate(txt.trim()); setTxt(""); } }} style={{ padding: "10px 12px", borderRadius: 8, background: T.brand, color: T.card, fontWeight: 800 }}>Create</button>
    </div>
  );
}

function ActivityRow({ time, text, T }: { time: string; text: string; T: any }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: 8, background: T.cardAlt, border: `1px solid ${T.border}` }}>
      <div style={{ fontSize: 13, color: T.text }}>{text}</div>
      <div style={{ fontSize: 12, color: T.text2 }}>{time}</div>
    </div>
  );
}
