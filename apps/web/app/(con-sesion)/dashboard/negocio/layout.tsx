import type { ReactNode } from "react";

import BusinessDashboardShell from "@/components/business-dashboard-shell";
import GuardiaPanel from "@/components/guardia-panel";

export default function NegocioDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <GuardiaPanel tipo="negocio">
      <BusinessDashboardShell>{children}</BusinessDashboardShell>
    </GuardiaPanel>
  );
}
