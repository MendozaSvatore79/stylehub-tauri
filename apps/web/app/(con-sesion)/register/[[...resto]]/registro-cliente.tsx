"use client";

import { SignUp } from "@clerk/react";

import MarcoAcceso from "@/components/marco-acceso";

export default function RegistroCliente() {
  return (
    <MarcoAcceso>
      <SignUp
        routing="hash"
        signInUrl="/iniciar-sesion"
        forceRedirectUrl="/entrar"
        signInForceRedirectUrl="/entrar"
      />
    </MarcoAcceso>
  );
}
