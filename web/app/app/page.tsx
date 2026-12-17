import { MaintenanceGate } from "../../components/platform-maintenance";
import Panel from "../../components/panel";
export default function Page() {
  return <MaintenanceGate><Panel /></MaintenanceGate>;
}
