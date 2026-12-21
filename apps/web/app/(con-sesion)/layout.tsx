"use client";

import { DesktopAuthProvider } from "@/lib/desktop-auth";

import ConSesion from "./con-sesion";

/**
 * Autenticación nativa para StyleHub Desktop (navegador externo + deep link stylehub-desktop://),
 * sin cargar Clerk Web en http://tauri.localhost.
 */
export default function LayoutConSesion({ children }: { children: React.ReactNode }) {
  return (
    <DesktopAuthProvider>
      <ConSesion>{children}</ConSesion>
    </DesktopAuthProvider>
  );
}
