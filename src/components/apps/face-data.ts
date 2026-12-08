export interface FaceClaim {
  id: string;
  carrier: string;
  shipment: string;
  amount: string;
  reason: string;
  status: "ready" | "filed" | "escalated";
}

export const INITIAL_FACE_CLAIMS: FaceClaim[] = [
  {
    id: "CLM-2026-884",
    carrier: "Nordic Cold Freight",
    shipment: "SHP-99410 · Rotterdam → Oslo",
    amount: "$18,450",
    reason: "Cold-chain excursion (+6.8°C for 47 min) verified by MQTT sensor log",
    status: "ready",
  },
  {
    id: "CLM-2026-889",
    carrier: "TransEuro Intermodal",
    shipment: "SHP-99502 · Hamburg → Milan",
    amount: "$6,200",
    reason: "Freight invoice demurrage discrepancy vs eBL timestamp",
    status: "ready",
  },
];

export const FACE_SENSORS = [
  { unit: "REEFER-EU-14", route: "Rotterdam → Oslo", temp: "2.4°C", humidity: "61%", status: "Nominal" },
  { unit: "REEFER-EU-19", route: "Antwerp → Lyon", temp: "6.8°C", humidity: "74%", status: "Excursion Alert" },
  { unit: "YARD-GATE-03", route: "Hamburg Terminal B", temp: "11.2°C", humidity: "55%", status: "Nominal" },
];

export const FACE_OCR_DOCS = [
  { doc: "eBL-77412-Maersk.pdf", type: "Electronic Bill of Lading", confidence: "99.4%", state: "Validated" },
  { doc: "CMR-2026-4419.jpg", type: "Road Consignment Note", confidence: "97.8%", state: "Extracted" },
  { doc: "CUSTOMS-EUR1-881.pdf", type: "EUR.1 Movement Certificate", confidence: "98.9%", state: "Cleared" },
];

export const FACE_VOICE_CALLS = [
  { callId: "VOC-401", carrier: "Nordic Cold Freight Dispatch", duration: "2m 18s", outcome: "Driver confirmed reefer setpoint reset" },
  { callId: "VOC-402", carrier: "Hamburg Gate Ops", duration: "1m 42s", outcome: "Dock B-12 slot reassigned +20 min" },
];
export const FACE_WORKSPACES = ["logistics-eu-west", "logistics-global"];

export const FACE_NOTIFICATIONS = [
  {
    id: "face-n1",
    title: "Cold-chain excursion",
    meta: "REEFER-EU-19 held 6.8°C for 47 minutes on Antwerp → Lyon.",
    tone: "danger" as const,
  },
  {
    id: "face-n2",
    title: "Claim packet ready to file",
    meta: "CLM-2026-884 · evidence bundle signed and complete.",
    tone: "warn" as const,
  },
  {
    id: "face-n3",
    title: "eBL validated",
    meta: "eBL-77412-Maersk.pdf extracted at 99.4% confidence.",
    tone: "ok" as const,
  },
];

export const FACE_TWIN_NODES = [
  { name: "Rotterdam Terminal", location: "NL", kind: "Port node", status: "Live" },
  { name: "Antwerp Cross-dock", location: "BE", kind: "Warehouse node", status: "Live" },
  { name: "Hamburg Gate B", location: "DE", kind: "Port node", status: "Live" },
  { name: "Oslo Cold Store", location: "NO", kind: "Cold store", status: "Offline" },
  { name: "Gothenburg Bypass", location: "SE", kind: "Route model", status: "Simulated" },
];

export const FACE_SIMULATIONS = [
  {
    name: "Reroute Rotterdam freight via Gothenburg",
    hypothesis: "Avoids the Antwerp congestion window.",
    impact: "-4.2h delay · +1.8% fuel",
    confidence: "High",
  },
  {
    name: "Split Oslo cold order across two reefer units",
    hypothesis: "Cuts excursion risk below the 4°C tolerance.",
    impact: "+1 unit · -100% excursion risk",
    confidence: "Medium",
  },
];

export const FACE_COMPLIANCE_CHECKS = [
  { control: "Tenant isolation", status: "Passing", detail: "All 15 agents run inside sovereign tenant boundaries." },
  { control: "Evidence signing", status: "Passing", detail: "Every claim packet carries a cryptographic signature." },
  { control: "Model egress", status: "Passing", detail: "No data leaves the cluster; inference runs locally." },
  { control: "Sensor retention", status: "Review", detail: "Cold-chain logs older than 400 days need a retention decision." },
];
