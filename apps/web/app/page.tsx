"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * En la app de escritorio (Tauri) no se muestra la landing/portada web:
 * la entrada inicial redirige directamente a /iniciar-sesion (desde donde
 * también se accede a /register, o al panel si ya existe sesión activa).
 */
export default function DesktopEntryPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/iniciar-sesion");
  }, [router]);

  return <main className="min-h-screen w-full bg-[#f7f5f0]" />;
}
