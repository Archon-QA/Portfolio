
import type { BlueprintGraphData } from "@/components/shared/blueprint";

export const omsBlueprintData: BlueprintGraphData = {
  stages: [
    {
      id: "partner-platform",
      title: "Partner Platforms",
      subtitle: "Global Commerce Channels",
      row: 1,
      column: 3,
      state: "completed",
    },
    {
      id: "integrator-network",
      title: "Integrator Network",
      subtitle: "Tradebyte + Regional Integrators",
      row: 2,
      column: 3,
      state: "completed",
    },
    {
      id: "iib",
      title: "IBM Integration Bus",
      subtitle: "Inbound / Outbound Middleware",
      row: 3,
      column: 3,
      state: "completed",
    },
    {
      id: "omni",
      title: "Omni",
      subtitle: "Order Management & Processing",
      row: 4,
      column: 3,
      state: "active",
    },
    {
      id: "inventory",
      title: "Inventory",
      subtitle: "Inventory Processing",
      row: 5,
      column: 2,
      state: "active",
    },
    {
      id: "fulfillment",
      title: "Fulfillment",
      subtitle: "Order Fulfillment",
      row: 5,
      column: 4,
      state: "active",
    },
    {
      id: "tibco",
      title: "TIBCO",
      subtitle: "Downstream Integration",
      row: 6,
      column: 3,
      state: "completed",
    },
    {
      id: "sap",
      title: "SAP",
      subtitle: "Downstream Enterprise Systems",
      row: 7,
      column: 3,
      state: "completed",
    },
  ],

  connections: [
    // Inbound order flow
    { from: "partner-platform", to: "integrator-network" },
    { from: "integrator-network", to: "iib" },
    { from: "iib", to: "omni" },

    // Omni operational branches
    { from: "omni", to: "inventory" },
    { from: "omni", to: "fulfillment" },

    // Outbound order status updates
    { from: "omni", to: "iib" },
    { from: "iib", to: "partner-platform" },

    // Downstream order processing
    { from: "omni", to: "tibco" },
    { from: "tibco", to: "sap" },
  ],
};
