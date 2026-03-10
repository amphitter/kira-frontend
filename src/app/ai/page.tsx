"use client";
export const dynamic = "force-dynamic"

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "@/context/ThemeContext";

/* ======================================================
   DESIGN TOKENS (same as dashboard)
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
};

/* ======================================================
   ICONS
   ====================================================== */
function Icon({ name, size = 18, color = "currentColor" }: any) {
  const s = { width: size, height: size };

  const icons: any = {
    mic: (
      <svg {...s} viewBox="0 0 24 24" fill="none">
        <path d="M12 2v10" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <rect x="7" y="2" width="10" height="12" rx="5" stroke={color} strokeWidth="2" />
        <path d="M5 10a7 7 0 0014 0" stroke={color} strokeWidth="2" />
      </svg>
    ),

    room: (
      <svg {...s} viewBox="0 0 24 24" fill="none">
        <rect x="3" y="8" width="18" height="13" rx="2" stroke={color} strokeWidth="2" />
        <path d="M7 8V5a2 2 0 012-2h6a2 2 0 012 2v3" stroke={color} strokeWidth="2" />
      </svg>
    ),

    chat: (
      <svg {...s} viewBox="0 0 24 24" fill="none">
        <path d="M21 15a2 2 0 01-2 2H8l-5 5V5a2 2 0 012-2h14a2 2 0 012 2z" stroke={color} strokeWidth="2" />
      </svg>
    ),

    power: (
      <svg {...s} viewBox="0 0 24 24" fill="none">
        <path d="M12 2v10" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="16" r="6" stroke={color} strokeWidth="2" />
      </svg>
    ),
  };

  return icons[name] ?? icons.chat;
}

/* ======================================================
   UI PRIMITIVES
   ====================================================== */
function Card({ children, T, style = {} }: any) {
  return (
    <div
      style={{
        background: T.card,
        border: `1px solid ${T.border}`,
        borderRadius: 16,
        padding: 18,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ title, sub, T }: any) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontWeight: 800, fontSize: 15 }}>{title}</div>
      {sub && (
        <div style={{ fontSize: 12, color: T.text2, marginTop: 4 }}>{sub}</div>
      )}
    </div>
  );
}

function Toggle({ checked, onChange, T }: any) {
  return (
    <div
      onClick={() => onChange(!checked)}
      style={{
        width: 42,
        height: 24,
        borderRadius: 20,
        cursor: "pointer",
        position: "relative",
        background: checked ? T.brand : T.surface,
        border: `1px solid ${T.border}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 2,
          left: checked ? 22 : 2,
          width: 20,
          height: 20,
          borderRadius: "50%",
          background: "white",
          transition: "all .2s",
        }}
      />
    </div>
  );
}

/* ======================================================
   STORAGE KEYS
   ====================================================== */
const LS_ROOMS = "ai_rooms";
const LS_CHAT = "ai_chat";

/* ======================================================
   SPEECH HELPERS
   ====================================================== */
function createRecognizer(cb: any) {
  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) return null;

  const r = new SpeechRecognition();
  r.lang = "en-US";

  r.onresult = (e: any) => {
    cb(e.results[0][0].transcript);
  };

  return r;
}

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;

  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

/* ======================================================
   PAGE
   ====================================================== */
export default function AIPage() {
  const { T = DARK } = useTheme();

  const [systemOn, setSystemOn] = useState(true);
  const [minMode, setMinMode] = useState(false);

const [rooms, setRooms] = useState<any[]>([])

useEffect(() => {

  if (typeof window === "undefined") return

  const r = localStorage.getItem(LS_ROOMS)

  if (!r) {
    setRooms([
      { id: 1, name: "Living Room", enabled: true },
      { id: 2, name: "Kitchen", enabled: true },
    ])
  } else {
    setRooms(JSON.parse(r))
  }

}, [])

  useEffect(() => {
    localStorage.setItem(LS_ROOMS, JSON.stringify(rooms));
  }, [rooms]);

const [chat, setChat] = useState<any[]>([])

useEffect(() => {

  if (typeof window === "undefined") return

  const c = localStorage.getItem(LS_CHAT)

  if (!c) {
    setChat([
      { who: "ai", text: "Hi 👋 I can control your smart home." },
    ])
  } else {
    setChat(JSON.parse(c))
  }

}, [])

  useEffect(() => {
    localStorage.setItem(LS_CHAT, JSON.stringify(chat));
  }, [chat]);

  const [input, setInput] = useState("");

  const addChat = (who: any, text: any) => {
    setChat((p) => [...p, { who, text }]);
  };

  const send = () => {
    if (!input) return;

    addChat("user", input);

    const lower = input.toLowerCase();

    if (lower.includes("system off")) {
      setSystemOn(false);
      addChat("ai", "System turned off.");
    } else if (lower.includes("system on")) {
      setSystemOn(true);
      addChat("ai", "System turned on.");
    } else if (lower.includes("min mode")) {
      setMinMode((s) => !s);
      addChat("ai", "Toggled min mode.");
    } else {
      addChat("ai", "Command received.");
    }

    speak("Command executed");

    setInput("");
  };

  const listen = () => {
    const r = createRecognizer((txt: any) => {
      setInput(txt);
      addChat("user", txt);
    });

    if (r) r.start();
  };

  const addRoom = (name: string) => {
    setRooms([...rooms, { id: Date.now(), name, enabled: true }]);
  };

  const enabledRooms = useMemo(
    () => rooms.filter((r) => r.enabled).length,
    [rooms]
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: T.bg,
        color: T.text,
        fontFamily: "DM Sans, system-ui",
      }}
    >
      <main style={{ maxWidth: 1280, margin: "0 auto", padding: 24 }}>
        <Header enabled={enabledRooms} T={T} />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "360px 1fr",
            gap: 20,
          }}
        >
          <LeftPanel
            systemOn={systemOn}
            setSystemOn={setSystemOn}
            minMode={minMode}
            setMinMode={setMinMode}
            rooms={rooms}
            setRooms={setRooms}
            addRoom={addRoom}
            T={T}
          />

          <RightPanel
            chat={chat}
            input={input}
            setInput={setInput}
            send={send}
            listen={listen}
            systemOn={systemOn}
            minMode={minMode}
            T={T}
          />
        </div>
      </main>
    </div>
  );
}

/* ======================================================
   HEADER
   ====================================================== */
function Header({ enabled, T }: any) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        marginBottom: 24,
      }}
    >
      <div>
        <div style={{ fontSize: 22, fontWeight: 900 }}>AI Assistant</div>
        <div style={{ color: T.text2, fontSize: 12 }}>
          Voice + chat control for your smart home
        </div>
      </div>

      <div
        style={{
          padding: "6px 12px",
          borderRadius: 20,
          background: T.brandDim,
          border: `1px solid ${T.border}`,
        }}
      >
        {enabled} active rooms
      </div>
    </div>
  );
}

/* ======================================================
   LEFT PANEL
   ====================================================== */
function LeftPanel({ systemOn, setSystemOn, minMode, setMinMode, rooms, setRooms, addRoom, T }: any) {
  const [roomName, setRoomName] = useState("");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card T={T}>
        <SectionLabel title="System" sub="Core controls" T={T} />

        <Row label="System Power">
          <Toggle checked={systemOn} onChange={setSystemOn} T={T} />
        </Row>

        <Row label="Min Mode">
          <Toggle checked={minMode} onChange={setMinMode} T={T} />
        </Row>
      </Card>

      <Card T={T}>
        <SectionLabel title="Rooms" sub="Voice controllable" T={T} />

        {rooms.map((r: any) => (
          <div
            key={r.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "8px 0",
            }}
          >
            <div>{r.name}</div>
            <Toggle
              checked={r.enabled}
              onChange={() =>
                setRooms(
                  rooms.map((x: any) =>
                    x.id === r.id ? { ...x, enabled: !x.enabled } : x
                  )
                )
              }
              T={T}
            />
          </div>
        ))}

        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <input
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            placeholder="Add room"
            style={{
              flex: 1,
              padding: 8,
              borderRadius: 8,
              border: `1px solid ${T.border}`,
              background: T.surface,
              color: T.text,
            }}
          />

          <button
            onClick={() => {
              if (!roomName) return;
              addRoom(roomName);
              setRoomName("");
            }}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              background: T.brand,
              color: "white",
            }}
          >
            Add
          </button>
        </div>
      </Card>
    </div>
  );
}

function Row({ label, children }: any) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
      }}
    >
      <div>{label}</div>
      {children}
    </div>
  );
}

/* ======================================================
   RIGHT PANEL
   ====================================================== */
function RightPanel({ chat, input, setInput, send, listen, systemOn, minMode, T }: any) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card T={T}>
        <SectionLabel title="Assistant" sub="Chat or speak" T={T} />

        <div
          style={{
            maxHeight: 350,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          {chat.map((m: any, i: number) => (
            <div
              key={i}
              style={{
                alignSelf: m.who === "user" ? "flex-end" : "flex-start",
                background: m.who === "user" ? T.brand : T.cardAlt,
                padding: "8px 12px",
                borderRadius: 10,
                maxWidth: "70%",
              }}
            >
              {m.text}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a command"
            style={{
              flex: 1,
              padding: 10,
              borderRadius: 8,
              border: `1px solid ${T.border}`,
              background: T.surface,
              color: T.text,
            }}
          />

          <button
            onClick={send}
            style={{
              padding: "10px 14px",
              borderRadius: 8,
              background: T.brand,
              color: "white",
            }}
          >
            Send
          </button>

          <button
            onClick={listen}
            style={{
              padding: "10px",
              borderRadius: 8,
              background: T.surface,
              border: `1px solid ${T.border}`,
            }}
          >
            <Icon name="mic" />
          </button>
        </div>
      </Card>

      <Card T={T}>
        <SectionLabel title="System Status" sub="Live" T={T} />

        <div>System: {systemOn ? "Online" : "Offline"}</div>
        <div>Min Mode: {minMode ? "Active" : "Off"}</div>
      </Card>
    </div>
  );
}
