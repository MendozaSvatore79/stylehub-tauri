"use client";

import { useAuth, useUser } from "@clerk/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { api } from "@/lib/api";

import CompletarRegistro from "./completar-registro";

/** Quien entró con Clerk y aún no tiene cuenta en StyleFi elige cliente o negocio y completa sus datos. */
export default function CompletarRegistroPage() {
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { isLoaded: userLoaded, user } = useUser();
  const router = useRouter();
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (!authLoaded || !userLoaded) return;
    if (!isSignedIn || !user) {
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
  }, [authLoaded, userLoaded, isSignedIn, user, router]);

  if (!listo || !user) {
    return <div className="min-h-screen bg-[#f7f5f0]" />;
  }

  const principal = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId);
  const correoVerificado =
    principal?.verification?.status === "verified" ? principal.emailAddress.trim().toLowerCase() : null;

  return (
    <CompletarRegistro
      correo={correoVerificado}
      nombre={user.firstName ?? ""}
      apellido={user.lastName ?? ""}
    />
  );
}
