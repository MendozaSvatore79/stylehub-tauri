"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** En StyleHub Desktop el registro se inicia desde la misma pantalla de acceso (navegador externo). */
export default function RegistroCliente() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/iniciar-sesion");
  }, [router]);
  return <main className="min-h-screen w-full bg-[#f7f5f0]" />;
}
