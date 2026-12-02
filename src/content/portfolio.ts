/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  PORTFOLIO CONTENT — edit this file to update the whole website.
 * ─────────────────────────────────────────────────────────────────────────────
 *  • Everything shown on the site (text, links, projects, skills, terminal
 *    output) is read from here.
 *  • `null` links are hidden in production and shown as "add link" hints in
 *    development, so nothing fake is ever published.
 *  • Items marked REVIEW were written from resume bullets — edit them so they
 *    describe your real experience in your own words.
 */

export type Link = string | null;

export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://johancolaco.vercel.app",
  title: "Johan Colaco — Full-Stack Developer, Software Engineer & PCB Designer",
  description:
    "Portfolio of Johan Colaco: full-stack web platforms, AI-integrated software, self-hosted infrastructure and PCB design with KiCad.",
};

export const profile = {
  name: "Johan Colaco",
  firstName: "Johan",
  lastName: "Colaco",
  initials: "JC",
  headline: "Engineering Software. Designing Hardware. Building the Future.",
  roles: ["Full-Stack Developer", "Software Engineer", "PCB Designer"],
  summary:
    "I build intelligent digital platforms, scalable software systems and electronic hardware, bridging the gap between software innovation and real-world engineering.",
  email: "johancolaco100@gmail.com",
  /** Phone is only rendered when showPhone is true. Leave false unless you approve it being public. */
  phone: "+91 7666104889",
  showPhone: false,
  location: "Mangalore, Karnataka, India",
  /** PLACEHOLDER — add your real profile URLs. */
  linkedin: null as Link,
  github: null as Link,
  /** Put your resume at /public/resume.pdf */
  resume: "/resume.pdf",
  /** PLACEHOLDER — add a portrait at /public/gallery/portrait.jpg and set this path. */
  portrait: null as Link,
};

export const about = {
  paragraphs: [
    "I am a B.Tech student at St. Joseph Engineering College, Mangalore, with a strong interest in full-stack development, software engineering, system design and electronics.",
    "My work spans AI-powered enterprise platforms, real-time communication systems, database-driven applications, self-hosted infrastructure and PCB design using KiCad.",
    "I enjoy solving complex technical problems by combining software development, hardware engineering and emerging technologies to create practical and scalable solutions.",
  ],
  capabilities: [
    { icon: "Code2", title: "Full-Stack Development", body: "React, Next.js and Node.js applications with REST APIs, authentication and real-time features." },
    { icon: "Workflow", title: "Software Engineering", body: "Modular, reusable components and maintainable codebases built for change." },
    { icon: "BrainCircuit", title: "AI Integration", body: "AI assistants embedded into products, such as financial insights in FinCore ERP." },
    { icon: "Network", title: "System Architecture", body: "Frontend, backend, database and infrastructure layers designed as one system." },
    { icon: "CircuitBoard", title: "PCB Design", body: "Schematics, footprints, layout and routing in KiCad." },
    { icon: "Server", title: "Server Infrastructure", body: "Self-hosting on Raspberry Pi with Linux, Nginx and Cloudflare Tunnels." },
  ],
};

export const education = {
  degree: "Bachelor of Technology (B.Tech)",
  school: "St. Joseph Engineering College",
  city: "Mangalore",
  expected: "2027",
  areas: ["Full-Stack Web Development", "Software Engineering", "System Design"],
};

export type Certification = {
  title: string;
  issuer: string;
  platform: string;
  date: string;
  /** PLACEHOLDER — verified credential URL from Coursera. */
  credentialUrl: Link;
  /** PLACEHOLDER — certificate image at /public/gallery/certificates/... */
  image: Link;
};

export const certifications: Certification[] = [
  {
    title: "Generative AI with Large Language Models",
    issuer: "DeepLearning.AI",
    platform: "Coursera",
    date: "September 2024",
    credentialUrl: null,
    image: null,
  },
  {
    title: "Introduction to Calculus",
    issuer: "University of Sydney",
    platform: "Coursera",
    date: "March 2024",
    credentialUrl: null,
    image: null,
  },
];

export type ProjectId = "fincore" | "chat" | "pharmacy" | "ecommerce" | "awareness";

export type Project = {
  id: ProjectId;
  index: string;
  title: string;
  subtitle: string;
  period: string;
  description: string;
  stack: string[];
  features: string[];
  /** REVIEW — engineering focus areas derived from the resume. Edit to match your experience. */
  challenges: { title: string; body: string }[];
  github: Link;
  live: Link;
  /** PLACEHOLDER — real screenshots at /public/gallery/projects/... */
  screenshots: string[];
};

export const projects: Project[] = [
  {
    id: "fincore",
    index: "01",
    title: "FinCore ERP",
    subtitle: "AI-Powered Financial Management Platform",
    period: "June 2026 – July 2026",
    description:
      "A full-stack ERP web application that automates corporate financial workflows, with SaaS revenue intelligence, audit-ready reporting and an embedded AI assistant, self-hosted on a Raspberry Pi behind Nginx and Cloudflare Tunnels.",
    stack: ["React 18", "Vite", "Node.js", "Express.js", "MongoDB", "SQLite", "Raspberry Pi", "Nginx", "Cloudflare"],
    features: [
      "Automated corporate financial workflows",
      "SaaS intelligence modules for ARR and MRR calculations",
      "MongoDB and SQLite fallback architecture (99.9% API uptime)",
      "CFO Audit Report Generator",
      "PDF and Excel financial report exports",
      "AI-powered financial chat assistant",
      "Revenue leakage diagnostics",
      "Self-hosted Raspberry Pi infrastructure",
      "Secure edge routing through Nginx and Cloudflare Tunnels",
    ],
    challenges: [
      { title: "Database fallback resilience", body: "Serving requests from SQLite when MongoDB is unavailable, so the API stays up through primary database failures." },
      { title: "Multi-page audit exports", body: "Compiling financial metrics into multi-page PDF and Excel reports for CFO-level review." },
      { title: "Production on a single-board computer", body: "Running the full stack on a Raspberry Pi and exposing it securely through Nginx and Cloudflare Tunnels without opening inbound ports." },
    ],
    github: null,
    live: null,
    screenshots: [],
  },
  {
    id: "chat",
    index: "02",
    title: "Real-Time Chat Application",
    subtitle: "1:1 and group messaging over WebSockets",
    period: "June 2025 – July 2025",
    description:
      "A real-time messaging app with individual and group conversations, presence and receipts, JWT authentication and a themeable responsive React interface, deployed with CI/CD on Vercel and Render.",
    stack: ["React", "Node.js", "MongoDB", "WebSockets", "GetStream.IO", "Vercel", "Render"],
    features: [
      "Real-time individual and group messaging",
      "JWT authentication",
      "Typing indicators",
      "Online presence tracking",
      "Message receipts",
      "Approximately 32 interface themes",
      "Responsive mobile design",
      "Cloud deployment and CI/CD",
    ],
    challenges: [
      { title: "Real-time state", body: "Keeping typing indicators, presence and receipts in sync across clients over persistent connections." },
      { title: "Fast message loads", body: "Optimised MongoDB queries for message history and user data." },
      { title: "Theming at scale", body: "Around 32 themes delivered through a single responsive component system." },
    ],
    github: null,
    live: null,
    screenshots: [],
  },
  {
    id: "pharmacy",
    index: "03",
    title: "Pharmacy Database Management System",
    subtitle: "Inventory, customers and stock reporting",
    period: "April 2025 – May 2025",
    description:
      "A web-based pharmacy management system for medicines, customers and stock levels, with a Flask API layer over MySQL and reporting on medicine availability.",
    stack: ["HTML", "CSS", "JavaScript", "Python", "Flask", "MySQL"],
    features: [
      "Medicine inventory management",
      "Customer information management",
      "CRUD operations",
      "Stock monitoring",
      "Backend API integration",
      "Medicine availability reporting",
    ],
    challenges: [
      { title: "Relational modelling", body: "Structuring medicines, customers and stock in MySQL so inventory stays accurate." },
      { title: "Secure API layer", body: "Flask endpoints that mediate every database interaction." },
      { title: "Usable data entry", body: "A straightforward HTML/CSS/JS interface for day-to-day pharmacy tasks." },
    ],
    github: null,
    live: null,
    screenshots: [],
  },
  {
    id: "ecommerce",
    index: "04",
    title: "E-Commerce Web Application",
    subtitle: "Storefront, payments and admin operations",
    period: "December 2024 – January 2025",
    description:
      "A full e-commerce system with customer accounts, filtering, reviews and cart, real-time inventory via Supabase, Razorpay payments and an admin panel for products, orders and stock alerts.",
    stack: ["MongoDB", "Express.js", "React", "Node.js", "Supabase", "Razorpay"],
    features: [
      "Customer authentication",
      "Product filtering",
      "Product reviews",
      "Shopping cart",
      "Secure payment gateway",
      "Real-time inventory synchronisation",
      "Administrative dashboard",
      "Order tracking and stock alerts",
      "Lazy loading and pagination",
    ],
    challenges: [
      { title: "Payments", body: "Integrating the Razorpay gateway into checkout for secure transactions." },
      { title: "Real-time inventory", body: "Supabase syncing for users, inventory and orders." },
      { title: "Performance", body: "Component reuse, lazy loading and pagination to keep the catalogue fast." },
    ],
    github: null,
    live: null,
    screenshots: [],
  },
  {
    id: "awareness",
    index: "05",
    title: "Down Syndrome Awareness Website",
    subtitle: "Accessible awareness and family resource platform",
    period: "October 2024 – November 2024",
    description:
      "A fully responsive website to raise awareness and connect families, designed around WCAG 2.1 research for neurodivergent audiences, with donation forms, location-based resources and testimonials.",
    stack: ["HTML", "CSS", "JavaScript"],
    features: [
      "Responsive awareness platform",
      "Accessibility research based on WCAG 2.1",
      "Donation forms",
      "Location-based resource listings",
      "Testimonial sliders",
      "SEO optimisation",
      "Analytics tracking",
    ],
    challenges: [
      { title: "Inclusive design", body: "Applying WCAG 2.1 research to improve usability for neurodivergent visitors." },
      { title: "Reach", body: "SEO and analytics to understand and grow engagement." },
      { title: "Connecting families", body: "Location-based resource listings that help families find support nearby." },
    ],
    github: null,
    live: null,
    screenshots: [],
  },
];

/**
 * Hardware capabilities. Set `confirmed: false` for anything you have not
 * actually done — unconfirmed items are not rendered.
 */
export const hardware = {
  tool: "KiCad",
  intro:
    "Software runs on hardware. I design printed circuit boards in KiCad, translating electronic concepts into schematics, footprints and routed copper ready for fabrication.",
  capabilities: [
    { name: "Electronic schematic design", confirmed: true },
    { name: "PCB layout design", confirmed: true },
    { name: "Component selection and placement", confirmed: true },
    { name: "Footprint assignment", confirmed: true },
    { name: "Copper trace routing", confirmed: true },
    { name: "Power and ground plane design", confirmed: true },
    { name: "Electrical Rule Checking (ERC)", confirmed: true },
    { name: "Design Rule Checking (DRC)", confirmed: true },
    { name: "Gerber file generation", confirmed: true },
    { name: "3D PCB visualisation", confirmed: true },
    { name: "Electronic circuit prototyping", confirmed: true },
    { name: "Raspberry Pi hardware integration", confirmed: true },
  ],
  workflow: [
    { step: "Concept", body: "Requirements, block diagram and power budget." },
    { step: "Schematic", body: "Symbols, nets and ERC in the schematic editor." },
    { step: "Footprint Assignment", body: "Mapping every symbol to a physical package." },
    { step: "PCB Layout", body: "Board outline, placement and layer stack-up." },
    { step: "Routing", body: "Signal traces, power pours and ground planes." },
    { step: "Verification", body: "DRC, clearances and 3D fit check." },
    { step: "Gerber Export", body: "Fabrication outputs, drill files and BOM." },
  ],
  /**
   * PLACEHOLDER gallery — add real files to /public/gallery/pcb and list them here.
   * kind: "image" | "step" | "gerber" | "schematic"
   */
  gallery: [] as { title: string; kind: "image" | "step" | "gerber" | "schematic"; src: string; caption?: string }[],
};

export type TechCategory = "languages" | "databases" | "web" | "devops" | "hardware";

export const techCategories: { id: TechCategory; label: string; color: string }[] = [
  { id: "languages", label: "Languages & Frameworks", color: "#F5F5F5" },
  { id: "databases", label: "Databases & Storage", color: "#D4D4D4" },
  { id: "web", label: "Web Technologies", color: "#E5E5E5" },
  { id: "devops", label: "Infrastructure & DevOps", color: "#B5B5B5" },
  { id: "hardware", label: "Hardware & Electronics", color: "#8F8F8F" },
];

/** `usedIn` lists where each technology appears in this portfolio (from the resume). */
export const tech: { name: string; category: TechCategory; icon?: string; usedIn: string[] }[] = [
  { name: "JavaScript", category: "languages", icon: "javascript", usedIn: ["All web projects"] },
  { name: "TypeScript", category: "languages", icon: "typescript", usedIn: ["This portfolio"] },
  { name: "Node.js", category: "languages", icon: "nodejs", usedIn: ["FinCore ERP", "Chat App", "E-Commerce"] },
  { name: "Express.js", category: "languages", icon: "express", usedIn: ["FinCore ERP", "E-Commerce"] },
  { name: "Next.js", category: "languages", icon: "nextjs", usedIn: ["This portfolio"] },
  { name: "React 18", category: "languages", icon: "react", usedIn: ["FinCore ERP", "Chat App", "E-Commerce"] },
  { name: "Vite", category: "languages", icon: "vite", usedIn: ["FinCore ERP"] },
  { name: "Python", category: "languages", icon: "python", usedIn: ["Pharmacy DBMS"] },
  { name: "Flask", category: "languages", icon: "flask", usedIn: ["Pharmacy DBMS"] },
  { name: "AngularJS", category: "languages", icon: "angular", usedIn: ["Skill set"] },
  { name: "C", category: "languages", icon: "c", usedIn: ["Skill set"] },
  { name: "C++", category: "languages", icon: "cplusplus", usedIn: ["Skill set"] },
  { name: "Java", category: "languages", icon: "java", usedIn: ["Skill set"] },
  { name: "MongoDB", category: "databases", icon: "mongodb", usedIn: ["FinCore ERP", "Chat App", "E-Commerce"] },
  { name: "SQLite", category: "databases", icon: "sqlite", usedIn: ["FinCore ERP (fallback)"] },
  { name: "MySQL", category: "databases", icon: "mysql", usedIn: ["Pharmacy DBMS"] },
  { name: "Supabase", category: "databases", icon: "supabase", usedIn: ["E-Commerce"] },
  { name: "Firebase", category: "databases", icon: "firebase", usedIn: ["Skill set"] },
  { name: "HTML5", category: "web", icon: "html5", usedIn: ["Pharmacy DBMS", "Awareness Website"] },
  { name: "CSS3", category: "web", icon: "css", usedIn: ["Pharmacy DBMS", "Awareness Website"] },
  { name: "SCSS", category: "web", icon: "sass", usedIn: ["Skill set"] },
  { name: "WebSockets", category: "web", usedIn: ["Chat App"] },
  { name: "RESTful APIs", category: "web", icon: "openapi", usedIn: ["FinCore ERP", "Pharmacy DBMS", "E-Commerce"] },
  { name: "JWT Authentication", category: "web", icon: "jwt", usedIn: ["Chat App"] },
  { name: "Git", category: "devops", icon: "git", usedIn: ["All projects"] },
  { name: "GitHub", category: "devops", icon: "github", usedIn: ["All projects"] },
  { name: "Linux", category: "devops", icon: "linux", usedIn: ["FinCore ERP server"] },
  { name: "Raspberry Pi", category: "devops", icon: "raspberrypi", usedIn: ["FinCore ERP hosting"] },
  { name: "Nginx", category: "devops", icon: "nginx", usedIn: ["FinCore ERP reverse proxy"] },
  { name: "Cloudflare Tunnels", category: "devops", icon: "cloudflare", usedIn: ["FinCore ERP edge routing"] },
  { name: "Postman", category: "devops", icon: "postman", usedIn: ["API testing"] },
  { name: "Figma", category: "devops", icon: "figma", usedIn: ["UI design"] },
  { name: "SheetJS", category: "devops", usedIn: ["FinCore ERP Excel export"] },
  { name: "Razorpay SDK", category: "devops", icon: "razorpay", usedIn: ["E-Commerce payments"] },
  { name: "KiCad", category: "hardware", icon: "kicad", usedIn: ["Hardware Lab"] },
  { name: "PCB Design", category: "hardware", usedIn: ["Hardware Lab"] },
  { name: "Schematic Design", category: "hardware", usedIn: ["Hardware Lab"] },
  { name: "PCB Layout", category: "hardware", usedIn: ["Hardware Lab"] },
  { name: "Circuit Routing", category: "hardware", usedIn: ["Hardware Lab"] },
];

export const infrastructure = {
  pipeline: [
    { id: "user", label: "User", detail: "Browser request over HTTPS" },
    { id: "cloudflare", label: "Cloudflare", detail: "Edge network + Tunnel; no inbound ports opened at home" },
    { id: "nginx", label: "Nginx", detail: "Reverse proxy, static assets, routing to the app" },
    { id: "pi", label: "Raspberry Pi", detail: "Linux server hosting the application" },
    { id: "backend", label: "Backend", detail: "Node.js / Express REST API" },
    { id: "db", label: "Database", detail: "MongoDB primary, SQLite fallback" },
  ],
  highlights: [
    "Self-hosted applications",
    "Linux environments",
    "Reverse proxy configuration",
    "Cloudflare Tunnels",
    "Database integration",
    "Backend architecture",
    "API development",
  ],
};

export const strengths = ["Time Management", "Public Speaking", "Team Collaboration", "Fast Learning"];

export const interests = [
  "Mobile App Development",
  "AI in Finance",
  "Public Technology Talks",
  "Web Application Development",
  "Open Source Projects",
  "Electronics and PCB Design",
];

export const nav = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "hardware", label: "Hardware Lab" },
  { id: "stack", label: "Tech Stack" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];
