export const SITE_CONFIG = {
  name: "Kavya Labs",
  tagline: "Practical AI for modern teams",
  founder: "Rohan Mehta",
  location: "Bengaluru, India",
  email: "hello@kavyalabs.example",
  phone: "+91 80 0000 0000 (placeholder)",
  address: "Indiranagar, Bengaluru, Karnataka 560038 (placeholder address)",
  description:
    "Kavya Labs helps teams automate repetitive work, uncover actionable insights, and build more efficient workflows using practical AI solutions.",
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
};

export const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Solutions", href: "#solutions" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Contact", href: "#contact" },
];

export const FEATURES = [
  {
    id: "workflow-automation",
    title: "AI Workflow Automation",
    description:
      "Replace repetitive manual handoffs with reliable, auditable pipelines that keep routine operations moving smoothly.",
    highlight: "Approval routing, intake triage, and scheduled follow-ups",
    icon: "Workflow",
  },
  {
    id: "data-insights",
    title: "Intelligent Data Insights",
    description:
      "Bring scattered spreadsheets, tickets, and reports into clear views so teams can spot trends and act with confidence.",
    highlight: "Structured summaries, anomaly checks, and trend views",
    icon: "BarChart3",
  },
  {
    id: "ai-assistance",
    title: "AI-Powered Assistance",
    description:
      "Help employees find internal answers faster, draft routine updates, and reduce context switching across everyday tools.",
    highlight: "Grounded search, brief generation, and task checklists",
    icon: "Sparkles",
  },
  {
    id: "scalable-integrations",
    title: "Scalable Integrations",
    description:
      "Connect your existing databases, docs, and internal APIs with modular building blocks designed to grow with your team.",
    highlight: "API-first connectors, webhooks, and role-ready foundations",
    icon: "PlugZap",
  },
];

export const SOLUTIONS = [
  {
    id: "operations-automation",
    category: "Operations Automation",
    title: "Keep everyday processes running without bottlenecks",
    problem:
      "Growing teams lose time copying data between forms, emails, spreadsheets, and internal trackers, leading to delays and avoidable rework.",
    benefit:
      "Standardized AI-assisted workflows capture structured information once, route tasks to the right owner, and leave a clear audit trail for review.",
    capabilities: [
      "Automated lead and request intake",
      "Document classification and routing",
      "Human-in-the-loop review checkpoints",
    ],
    icon: "Layers",
  },
  {
    id: "business-intelligence",
    category: "Business Intelligence & Analytics",
    title: "Turn raw operational records into readable decisions",
    problem:
      "Important signals are often buried across fragmented exports and weekly slide decks, making it hard for leaders to get a timely picture.",
    benefit:
      "Clean data pipelines organize metrics into straightforward summaries so teams can ask sharper questions and review progress together.",
    capabilities: [
      "Unified KPI snapshots across teams",
      "Plain-language weekly summary briefs",
      "Early visibility into workflow backlogs",
    ],
    icon: "LineChart",
  },
  {
    id: "knowledge-management",
    category: "Knowledge Management",
    title: "Make internal playbooks easy to find and trust",
    problem:
      "Policies, onboarding notes, and project decisions live in too many folders, causing repeated questions and slower ramp-up for new teammates.",
    benefit:
      "Centralized, searchable knowledge workflows surface relevant context quickly while keeping source references visible for verification.",
    capabilities: [
      "Source-linked policy and SOP lookup",
      "Structured onboarding checklists",
      "Version-aware documentation updates",
    ],
    icon: "BookOpenCheck",
  },
];

export const PRICING_TIERS = [
  {
    id: "starter",
    name: "Starter",
    priceLabel: "₹0",
    priceSuffix: "/ month",
    note: "Illustrative sandbox tier",
    description: "For individuals exploring practical AI workflows and testing ideas.",
    features: [
      "Up to 3 workflow blueprints",
      "Basic data summary workspace",
      "Standard inquiry & email support",
      "Single-user workspace access",
      "Community setup guides",
    ],
    ctaLabel: "Request Starter Access",
    featured: false,
  },
  {
    id: "growth",
    name: "Growth",
    priceLabel: "₹14,999",
    priceSuffix: "/ month",
    note: "Illustrative team pricing",
    description: "For small teams needing shared automation, insights, and integrations.",
    features: [
      "Shared team workflow automation",
      "Scheduled insight & summary digests",
      "Core API and webhook connectors",
      "Role-ready collaboration (Week 2/3)",
      "Priority onboarding consultation",
    ],
    ctaLabel: "Discuss Growth Plan",
    featured: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    priceLabel: "Custom",
    priceSuffix: "",
    note: "Tailored scope & pricing",
    description: "For organizations requiring custom architecture, security, and support.",
    features: [
      "Bespoke AI workflow engineering",
      "Dedicated integration planning",
      "Custom data governance policies",
      "SSO & admin controls roadmap",
      "Dedicated technical partner",
    ],
    ctaLabel: "Contact Our Team",
    featured: false,
  },
];

export const ILLUSTRATIVE_TESTIMONIALS = [
  {
    id: "sample-1",
    quote:
      "Having one calm workflow view for incoming requests and weekly summaries would save our operations coordinators hours of manual follow-up.",
    author: "Sample Operations Lead",
    role: "Operations Team • Illustrative Scenario",
    tag: "Operations",
  },
  {
    id: "sample-2",
    quote:
      "Instead of chasing exports across three spreadsheets, our team could review a concise plain-language brief before every Monday planning call.",
    author: "Sample Analytics Manager",
    role: "Business Intelligence • Illustrative Scenario",
    tag: "Analytics",
  },
  {
    id: "sample-3",
    quote:
      "Centralizing internal playbooks with source links makes onboarding smoother because new teammates can verify answers without interrupting senior staff.",
    author: "Sample People & Ops Partner",
    role: "Knowledge Management • Illustrative Scenario",
    tag: "Knowledge",
  },
];
