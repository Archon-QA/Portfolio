
import {
  ArchitectureCard,
  ArchitectureCanvas,
} from "@/components/shared/architecture";

import { omsBlueprintData } from "./omsBlueprintData";

export default function OMSBlueprint() {
  return (
    <ArchitectureCard
      title="Enterprise Order Management Architecture"
      description="A high-level view of global partner integrations through IBM Integration Bus into Omni, with inventory and fulfillment processing, outbound order status updates, and downstream SAP integration through TIBCO."
    >
      <ArchitectureCanvas data={omsBlueprintData} />
    </ArchitectureCard>
  );
}
