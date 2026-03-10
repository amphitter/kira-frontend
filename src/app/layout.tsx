"use client";

import React from "react";
import { ThemeProvider } from "@/context/ThemeContext";
import { Navbar, Sidebar, BottomNav } from "@/components/ResponsiveNav";
import "./globals.css";

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= breakpoint);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [breakpoint]);

  return isMobile;
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [activeNav, setActiveNav] = React.useState("dashboard");

  const isMobile = useIsMobile();

  return (
    <html lang="en">
      <body>
        <ThemeProvider>

          <div
            style={{
              display: "flex",
              minHeight: "100vh",
              width: "100%",
              overflow: "hidden",
            }}
          >

            {/* Sidebar only for desktop */}
            {!isMobile && (
              <Sidebar
                collapsed={collapsed}
                onToggle={() => setCollapsed((c) => !c)}
                activeNav={activeNav}
                setActiveNav={setActiveNav}
              />
            )}

            {/* Main */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                minWidth: 0,
                width: "100%",
              }}
            >

              {/* Navbar */}
              <Navbar
                onMenuToggle={() => setCollapsed((c) => !c)}
              />

              {/* Content */}
              <main
                style={{
                  flex: 1,
                  width: "100%",
                  overflowX: "hidden",
                }}
              >
                {children}
              </main>

            </div>
          </div>

          {/* Bottom nav only mobile */}
          {isMobile && (
            <BottomNav
              activeNav={activeNav}
              setActiveNav={setActiveNav}
            />
          )}

        </ThemeProvider>
      </body>
    </html>
  );
}