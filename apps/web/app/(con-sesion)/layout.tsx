"use client";

import { ClerkProvider } from "@clerk/react";
import { localizacionClerk } from "@/lib/sesion-localizacion";

import ConSesion from "./con-sesion";

/**
 * Clerk en modo cliente puro para exportación estática (Tauri), evitando Server Actions de @clerk/nextjs.
 */
export default function LayoutConSesion({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!}
      localization={localizacionClerk}
      signInUrl="/iniciar-sesion"
      signUpUrl="/register"
      signInForceRedirectUrl="/entrar"
      signUpForceRedirectUrl="/entrar"
      afterSignOutUrl="/iniciar-sesion"
      telemetry={false}
    >
      <ConSesion>{children}</ConSesion>
    </ClerkProvider>
  );
}
