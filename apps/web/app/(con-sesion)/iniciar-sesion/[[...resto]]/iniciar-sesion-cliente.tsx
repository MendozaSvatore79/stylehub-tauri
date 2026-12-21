"use client";

import { SignIn } from "@clerk/react";
import { useSearchParams } from "next/navigation";

import MarcoAcceso from "@/components/marco-acceso";

export default function IniciarSesionCliente() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason") ?? undefined;

  return (
    <MarcoAcceso aviso={reason}>
      <SignIn
        routing="hash"
        signUpUrl="/register"
        forceRedirectUrl="/entrar"
        signUpForceRedirectUrl="/entrar"
      />
    </MarcoAcceso>
  );
}
