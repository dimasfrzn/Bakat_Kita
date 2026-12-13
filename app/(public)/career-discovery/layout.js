import { Suspense } from "react";
import OptionalParticipantShell from "@/components/dashboard/optional-participant-shell";

export default function CareerDiscoveryLayout({ children }) {
  return (
    <Suspense fallback={children}>
      <OptionalParticipantShell>{children}</OptionalParticipantShell>
    </Suspense>
  );
}
