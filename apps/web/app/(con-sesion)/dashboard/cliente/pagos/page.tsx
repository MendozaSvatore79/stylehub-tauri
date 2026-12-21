"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Pagos se retiró con el monedero: redirige al inicio del panel cliente (compatible con exportación estática).
 */
export default function PagosRetirados() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard/cliente");
  }, [router]);
  return null;
}
