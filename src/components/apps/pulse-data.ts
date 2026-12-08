export interface OutreachApproval {
  id: string;
  recipient: string;
  channel: string;
  campaign: string;
  summary: string;
  status: "pending" | "approved" | "held";
}

export const INITIAL_OUTREACH: OutreachApproval[] = [
  {
    id: "out-1",
    recipient: "Elena Rostova · VP Supply Chain, NordFreight",
    channel: "LinkedIn + Email",
    campaign: "Q4 Sovereign AI Logistics",
    summary: "Personalized cold-chain ROI brief referencing NordFreight's EU fleet expansion.",
    status: "pending",
  },
  {
    id: "out-2",
    recipient: "Marcus Vance · Partner, Baltic Logistics Weekly",
    channel: "Podcast Pitch",
    campaign: "Founder Thought Leadership",
    summary: "Guest episode proposal on zero-trust claims automation and digital twins.",
    status: "pending",
  },
  {
    id: "out-3",
    recipient: "Sofia Lind · Head of RevOps, PortFlow",
    channel: "Email Follow-Up",
    campaign: "Inbound Whitepaper Download",
    summary: "Follow-up with interactive architecture benchmark and 15-minute discovery link.",
    status: "pending",
  },
];

export const PULSE_STUDIO_ASSETS = [
  { title: "Zero-Trust Logistics Whitepaper (24 pp)", format: "Whitepaper", agent: "Long-Form Studio", stage: "Ready for Review" },
  { title: "Cold-Chain Telemetry Breakdown Carousel", format: "Infographic", agent: "Channel Content Creator", stage: "Scheduled · Thu 10:00" },
  { title: "Ep. 14: Sovereign AI vs Cloud Lock-in", format: "Podcast", agent: "Long-Form Studio", stage: "Audio Mastered" },
  { title: "Runink TIDDE Product Launch Thread", format: "Social Post", agent: "Channel Content Creator", stage: "Published" },
];

export const PULSE_CONTENT_GAPS = [
  { topic: "eBL Customs Automation ROI", searchIntent: "High Commercial", currentRank: "Not Ranked", recommendedFormat: "Whitepaper + Landing Page" },
  { topic: "s6 Init vs systemd for Security", searchIntent: "Technical", currentRank: "#14", recommendedFormat: "Engineering Deep-Dive" },
  { topic: "Sovereign Marketing Autopilot", searchIntent: "Category Creation", currentRank: "#6", recommendedFormat: "Interactive Benchmark" },
];

export const PULSE_TWINS = [
  { name: "Executive Founder Twin", voice: "Orpheus Sovereign · EN/FR", status: "Calibrated", recordings: "42 clips" },
  { name: "Solutions Architect Twin", voice: "Orpheus Sovereign · EN", status: "Calibrated", recordings: "28 clips" },
];
export const PULSE_WORKSPACES = ["runink-growth-hq", "runink-growth-lab"];

export const PULSE_NOTIFICATIONS = [
  {
    id: "pulse-n1",
    title: "3 messages waiting for your approval",
    meta: "Owner Reach holds every external send until you approve it.",
    tone: "warn" as const,
  },
  {
    id: "pulse-n2",
    title: "New content gap found",
    meta: "“eBL Customs Automation ROI” is trending, you are not ranked.",
    tone: "info" as const,
  },
  {
    id: "pulse-n3",
    title: "Podcast episode mastered",
    meta: "Ep. 14 audio is ready to publish.",
    tone: "ok" as const,
  },
];

export const PULSE_PLAN_PHASES = [
  {
    name: "Brand Relevance & Technical Authority",
    window: "Days 1–30",
    status: "Complete",
    progress: 100,
    focus: "Brand analysis, message map, technical authority baseline.",
  },
  {
    name: "Multi-channel Creatives & Podcast Distribution",
    window: "Days 31–60",
    status: "In progress",
    progress: 62,
    focus: "Carousel, whitepaper and podcast pipeline across channels.",
  },
  {
    name: "Partner & SDR Autopilot",
    window: "Days 61–90",
    status: "Queued",
    progress: 0,
    focus: "Partner outreach and SDR sequences, always owner-approved.",
  },
];

export const PULSE_INTEGRATIONS = [
  { name: "Google Search Console", kind: "Search analytics", status: "Connected", detail: "Reads rankings for content gap analysis." },
  { name: "LinkedIn Company Page", kind: "Social channel", status: "Connected", detail: "Publishes approved posts." },
  { name: "SMTP / IMAP Mailbox", kind: "Owner Reach", status: "Connected", detail: "Sends only after you approve each message." },
  { name: "Website Chat Widget", kind: "Owned channel", status: "Connected", detail: "Answers visitors from your own corpus." },
  { name: "Podcast Host", kind: "Audio distribution", status: "Needs permission", detail: "Grant upload access to publish episodes." },
];

export const PULSE_BILLING = {
  plan: "Growth · Annual",
  seats: "6 seats",
  renewal: "Renews 14 Mar 2027",
  usage: "Content credits used this month",
  used: 68,
};
