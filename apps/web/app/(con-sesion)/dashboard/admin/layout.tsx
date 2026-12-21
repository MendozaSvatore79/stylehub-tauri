import { Suspense, type ReactNode } from "react";

import AdminDashboardShell from "@/components/admin-dashboard-shell";
import GuardiaPanel from "@/components/guardia-panel";

/**
 * Redirige a quien no es administrador desde el cliente (exportación estática Tauri).
 * La protección real de los datos sigue en requireAdmin() dentro de cada ruta del backend.
 */
export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <GuardiaPanel tipo="admin">
      <Suspense fallback={<div className="min-h-screen bg-[#fafafa]" />}>
        <AdminDashboardShell>{children}</AdminDashboardShell>
      </Suspense>
    </GuardiaPanel>
  );
}
