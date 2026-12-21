"use client";

import { useAuth } from "@/lib/desktop-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { api } from "@/lib/api";

type TipoPanel = "cliente" | "negocio" | "admin";

const INICIO_POR_TIPO: Record<TipoPanel, string> = {
  admin: "/dashboard/admin",
  negocio: "/dashboard/negocio",
  cliente: "/dashboard/cliente",
};

/**
 * Guardia cliente para exportación estática (Tauri): consulta GET /entrar en el backend
 * (mismo endpoint que el layout SSR de la versión web) y redirige si falta sesión o rol.
 */
export default function GuardiaPanel({
  tipo,
  children,
}: {
  tipo: TipoPanel;
  children: ReactNode;
}) {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const [autorizado, setAutorizado] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.replace("/iniciar-sesion?reason=unauthorized");
      return;
    }

    let activo = true;
    void api("/api/entrar", { cache: "no-store" })
      .then(async (res) => {
        if (!activo) return;
        if (!res.ok) {
          router.replace("/iniciar-sesion?reason=unauthorized");
          return;
        }
        const data = (await res.json()) as { destino?: string };
        const destino = data.destino;
        if (destino === INICIO_POR_TIPO[tipo]) {
          setAutorizado(true);
          return;
        }
        if (destino === "/iniciar-sesion") {
          router.replace("/iniciar-sesion?reason=unauthorized");
          return;
        }
        if (destino?.startsWith("/")) {
          router.replace(destino);
          return;
        }
        router.replace("/iniciar-sesion?reason=unauthorized");
      })
      .catch(() => {
        if (activo) router.replace("/iniciar-sesion?reason=unauthorized");
      });

    return () => {
      activo = false;
    };
  }, [isLoaded, isSignedIn, tipo, router]);

  if (!autorizado) {
    return <div className="min-h-screen bg-[#fafafa]" />;
  }

  return <>{children}</>;
}
