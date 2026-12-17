import { MaintenanceGate } from "../../components/platform-maintenance";
import { Suspense } from "react";
import { AuthForm } from "../../components/auth-form";
export default function Page() {
  return (
    <Suspense fallback={<p>Carregando…</p>}>
      <MaintenanceGate><AuthForm mode="register" /></MaintenanceGate>
    </Suspense>
  );
}
