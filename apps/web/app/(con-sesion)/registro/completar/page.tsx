"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { api } from "@/lib/api";
import { useAuth } from "@/lib/desktop-auth";

import CompletarRegistro from "./completar-registro";

/** Quien entró con Clerk y aún no tiene cuenta en StyleFi elige cliente o negocio y completa sus datos. */
export default function CompletarRegistroPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.replace("/iniciar-sesion");
      return;
    }

    let activo = true;
    void api("/api/entrar", { cache: "no-store" })
      .then(async (res) => {
        if (!activo) return;
        if (!res.ok) {
          router.replace("/iniciar-sesion");
          return;
        }
        const { destino } = (await res.json()) as { destino?: string };
        if (destino === "/iniciar-sesion" || destino === "/cuenta-suspendida" || destino?.startsWith("/dashboard/")) {
          router.replace(destino);
          return;
        }
        setListo(true);
      })
      .catch(() => {
        if (activo) router.replace("/iniciar-sesion");
      });

    return () => {
      activo = false;
    };
  }, [isLoaded, isSignedIn, router]);

  if (!listo) {
    return <div className="min-h-screen bg-[#f7f5f0]" />;
  }

  return <CompletarRegistro correo={null} nombre="" apellido="" />;
}
