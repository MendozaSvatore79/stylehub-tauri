import type { ReactNode } from "react";

import ClientDashboardShell from "@/components/client-dashboard-shell";
import GuardiaPanel from "@/components/guardia-panel";

export default function ClienteDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <GuardiaPanel tipo="cliente">
      <ClientDashboardShell>{children}</ClientDashboardShell>
    </GuardiaPanel>
  );
}
