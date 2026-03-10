// "use client";
import React, { createContext, useContext, useState, useMemo } from "react";

type ThemeShape = Record<string, string>;

const DARK: ThemeShape = {
  bg: "#0B0F14", surface: "#0d1219", card: "#111827", cardHover: "#161f2e",
  overlay: "#1a2535", border: "#1F2937", borderLight: "#283548",
  brand: "#FF7A00", accent: "#F59E0B", violet: "#8b5cf6", rose: "#f43f5e",
  green: "#10b981", blue: "#3b82f6", text: "#E5E7EB", text2: "#9CA3AF", text3: "#4B5563",
};

const LIGHT: ThemeShape = {
  bg: "#F9FAFB", surface: "#f3f4f6", card: "#FFFFFF", cardHover: "#f9fafb",
  overlay: "#f1f5f9", border: "#E5E7EB", borderLight: "#d1d5db",
  brand: "#FF7A00", accent: "#d97706", violet: "#7c3aed", rose: "#e11d48",
  green: "#059669", blue: "#2563eb", text: "#111827", text2: "#4B5563", text3: "#9CA3AF",
};

type ContextValue = {
  dark: boolean;
  setDark: (v: boolean | ((v: boolean) => boolean)) => void;
  T: ThemeShape;
  DARK: ThemeShape;
  LIGHT: ThemeShape;
};

const ThemeContext = createContext<ContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState<boolean>(true);

  const T = useMemo(() => (dark ? DARK : LIGHT), [dark]);

  return (
    <ThemeContext.Provider value={{ dark, setDark, T, DARK, LIGHT }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}