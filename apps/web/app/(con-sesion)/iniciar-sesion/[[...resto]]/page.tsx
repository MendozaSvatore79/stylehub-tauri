import { Suspense } from "react";

import IniciarSesionCliente from "./iniciar-sesion-cliente";

export function generateStaticParams() {
  return [{ resto: [] }];
}

export default function IniciarSesionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f5f0]" />}>
      <IniciarSesionCliente />
    </Suspense>
  );
}
