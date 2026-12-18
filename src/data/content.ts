export const services = [
  { title: "ICT Education", desc: "Grade 10 & 11 ICT tuition built around the school syllabus and real exam technique.", span: "col-span-2" },
  { title: "Advanced Level ICT", desc: "Advanced Level ICT Modules with Practical Demonstration", span: "" },
  { title: "Basic Programming", desc: "From first line of code to production-ready projects.", span: "" },
  { title: "Introduction to Robotics", desc: "Get into Embedded Systems and Robotics and Real world Projects", span: "" },
  { title: "AI & Machine Learning Fundamentals", desc: "Practical ML — from fundamentals to deployed models.", span: "col-span-2" },
  { title: "Prompt Engineering", desc: "Prompt Engineering Basics To Advance", span: "" },
  { title: "Software Development Fundamentals", desc: "Get into Real World Programming And Software Design Principles", span: "" },
  { title: "UI/UX Design", desc: "Interfaces people actually enjoy using.", span: "" },
  { title: "University Project Guidance", desc: "A-Z Guidance For University Projects.", span: "col-span-2" },
  { title: "Business Automation", desc: "Cut manual work out of daily operations.", span: "" },
  { title: "Final Year Project Guidance", desc: "Mentorship from proposal to final defense.", span: "" },
];

export const values = [
  "Innovation", "Excellence", "Integrity", "Collaboration",
  "Continuous Learning", "Creativity", "Student Success",
  "Customer Satisfaction", "Community Impact",
];

export const stats = [
  { value: "11+", label: "Core service lines" },
  { value: "2", label: "Tracks — education & software" },
  { value: "1", label: "Mission: ideas into impact" },
];

export const courseTracks = [
  {
    name: "ICT — O/L (Grade 10 & 11)",
    tag: "school",
    desc: "Full syllabus coverage with structured theory, past-paper practice, and exam technique for the O/L ICT curriculum.",
  },
  {
    name: "Advanced Level ICT Practicals",
    tag: "school",
    desc: "Full syllabus coverage with structured theory, get into real world problem solutions.",
  },
  {
    name: "Programming Foundations",
    tag: "beginner",
    desc: "Core programming logic, syntax, and problem solving — the base every other track builds on.",
  },
  {
    name: "Web Development",
    tag: "hands-on",
    desc: "Build and ship real front-end and full-stack projects using modern frameworks and tooling.",
  },
  {
    name: "Introduction to AI & Machine Learning",
    tag: "Beginner",
    desc: "From core ML concepts to training and deploying practical models.",
  },
  {
    name: "UI/UX Design",
    tag: "hands-on",
    desc: "Research, wireframe, and design interfaces backed by real usability thinking.",
  },
  {
    name: "Final Year Project Guidance",
    tag: "mentorship",
    desc: "One-on-one mentorship for undergraduates — from proposal through to final defense.",
  },
];

// Opening experience (/gateway): welcome screen and the two choices.
export const gatewayContent = {
  welcome: "Welcome to",
  brand: "TechTitude Labs",
  line: "One platform. Two possibilities.",
  highlight: "Two",
  prompt: "Choose your experience.",
  academy: {
    title: "Academy",
    tagline: "Learn. Grow. Excel.",
    description: "Explore courses, develop new skills, and build your future.",
    welcome: "Welcome to the Academy",
    note: "Your courses, workshops and student projects are just ahead.",
    cta: "Explore Academy",
  },
  dev: {
    title: "Development",
    tagline: "Build. Innovate. Scale.",
    description: "Create powerful solutions and grow your ideas.",
    welcome: "Welcome to Development",
    note: "Our services, portfolio and process are just ahead.",
    cta: "Explore Development",
  },
};

export const splitGatewayContent = {
  marqueeSnippets: [
    "import { deploy } from '@server/core'; await deploy({ environment: 'production', region: 'us-east-1' }); // SUCCESS",
    "export const config = { runtime: 'edge', memory: 1024, maxDuration: 60 }; const handler = async (req) => { return new Response(); }",
    "function optimizeAST(tree) { return tree.map(node => transform(node)); } // COMPILING CHUNKS [||||||||||] 100%",
    "SELECT u.id, u.profile FROM users u INNER JOIN telemetry t ON u.id = t.user_id WHERE t.active = true;"
  ],
  mobile: {
    titleLine1: "Where Learning\n",
    titleHighlight: "Meets",
    titleLine2: " Innovation",
    academy: {
      subtitle: "Learn • Build • Grow",
      title: "ACADEMY",
      cta: "Enter Academy",
    },
    dev: {
      subtitle: "Design • Develop • Innovate",
      title: "DEVELOPMENT",
      cta: "Enter Studio",
    }
  },
  desktop: {
    titleLine1: "Where Learning ",
    titleHighlight: "Meets",
    titleLine2: " Innovation",
    academy: {
      subtitle: "Learn • Build • Grow",
      title: "ACADEMY",
      tagline: "Courses · Workshops · Student projects",
      cta: "Enter Academy",
    },
    dev: {
      subtitle: "Design • Develop • Innovate",
      title: "DEVELOPMENT",
      tagline: "Web · AI · Robotics · Automation",
      cta: "Enter Development",
    }
  }
};

export const velocityReelContent = {
  heading: "Student Innovation Lab",
  projects: [
    {
      title: "Hand Gesture Control Robot",
      tag: "Robotics",
      hue: 200,
    },
    {
      title: "POS-Desktop",
      tag: "Desktop Infrastructure",
      hue: 270,
    },
    {
      title: "Neuro Predictor",
      tag: "AI Operations",
      hue: 190,
    },
    {
      title: "Health Automations",
      tag: "n8n Pipelines",
      hue: 260,
    },
    {
      title: "FinTech Dashboard",
      tag: "Enterprise Web",
      hue: 210,
    },
  ]
};

export const projectShowcaseContent = {
  headerTitle: "our\nwork.",
  headerSubtitle: "Scroll down to explore showcased creative engineering."
};

export const teamMembersContent = [
  {
    id: '1',
    name: 'Bashith Ahamed',
    role: 'Founder & CEO',
    qualification: 'BSc (Hons) in Computer Science',
    social: { linkedin: 'https://www.linkedin.com/in/basith-ahamad-872195413/' },
  },
  {
    id: '2',
    name: 'Mohamed Mufassir',
    role: 'Co-Founder',
    qualification: 'BSc (Hons) Computer Systems Engineering (UG)',
    social: { linkedin: 'https://www.linkedin.com/in/mohamedmufassir' },
  },
  {
    id: '3',
    name: 'Ahamed Ishrath',
    role: 'Co-Founder',
    qualification: 'BSc Physical Science (Spcl) Computer Science',
    social: { linkedin: 'https://www.linkedin.com/in/ahamed-ishrath-471b7a383?utm_source=share_via&utm_content=profile&utm_medium=member_android' },
  },
  {
    id: '4',
    name: 'Mohamed Musharraf',
    role: 'Co-Founder',
    qualification: 'BSc in Data Science (UG)',
    social: { linkedin: 'https://www.linkedin.com/in/mohamed-musharraf-b7709a421' },
  },
];

export const projects = [
  {
    id: "doormen-realty",
    client: "Real estate agency",
    title: "Doormen Realty",
    description: "A real estate agency website where visitors can browse properties by category and schedule a consultation.",
    metrics: [{ label: "Location", value: "Buffalo, NY" }, { label: "Type", value: "Business website" }],
    stack: ["Property listings", "Consultation form", "Blog"],
    category: "Real Estate",
    url: "https://doormenrealty.com/",
    images: ["/work/doormen-realty.webp"],
  },
  {
    id: "kd-nursery",
    client: "Plant nursery",
    title: "KD Nursery",
    description: "A website for a plant nursery and garden center, presenting its landscape supplies and product categories.",
    metrics: [{ label: "Location", value: "Buffalo, NY" }, { label: "Type", value: "Business website" }],
    stack: ["Product categories", "Contact form", "Blog"],
    category: "Landscaping & Garden",
    url: "https://kdnursery.com/",
    images: ["/work/kd-nursery.webp"],
  },
  {
    id: "fence-ontario",
    client: "Fence and deck company",
    title: "Fence Ontario",
    description: "A website for a fence, deck and railing company, with its services and a free estimate request.",
    metrics: [{ label: "Location", value: "Ontario, NY" }, { label: "Type", value: "Business website" }],
    stack: ["Services", "Estimate form", "Blog"],
    category: "Fencing & Decking",
    url: "https://fenceontario.com/",
    images: ["/work/fence-ontario.webp"],
  },
  {
    id: "kd-tool-rental",
    client: "Tool rental business",
    title: "KD Tool Rental",
    description: "A tool and equipment rental website where customers can view machines and request a rental quote.",
    metrics: [{ label: "Location", value: "Clarence Center, NY" }, { label: "Type", value: "Business website" }],
    stack: ["Equipment catalog", "Rental quote form", "FAQs"],
    category: "Equipment Rental",
    url: "https://kdtoolrental.com/",
    images: ["/work/kd-tool-rental.webp"],
  },
  {
    id: "prime-landscapers",
    client: "Landscaping company",
    title: "Prime Landscapers",
    description: "A website for a landscaping and tree service company, with its services, gallery and free consultation form.",
    metrics: [{ label: "Location", value: "Buffalo, NY" }, { label: "Type", value: "Business website" }],
    stack: ["Services", "Gallery", "Consultation form"],
    category: "Landscaping",
    url: "https://primelandscapers.com/",
    images: ["/work/prime-landscapers.webp"],
  },
  {
    id: "boston-tree-services",
    client: "Tree care company",
    title: "Boston Tree Services",
    description: "A tree service website with emergency call options, service areas and a free estimate form.",
    metrics: [{ label: "Location", value: "Boston, NY" }, { label: "Type", value: "Business website" }],
    stack: ["Service areas", "Estimate form", "Blog"],
    category: "Tree Services",
    url: "https://bostonnytreeservice.com/",
    images: ["/work/boston-tree-services.webp"],
  },
  {
    id: "buffalo-tree-team",
    client: "Tree care company",
    title: "The Buffalo Tree Team",
    description: "A tree care company website covering Western New York, with its services, gallery and estimate booking.",
    metrics: [{ label: "Location", value: "Buffalo, NY" }, { label: "Type", value: "Business website" }],
    stack: ["Service areas", "Gallery", "Estimate form"],
    category: "Tree Services",
    url: "https://buffalotreeteam.com/",
    images: ["/work/buffalo-tree-team.webp"],
  },
  {
    id: "rochester-fencing",
    client: "Fencing contractor",
    title: "Rochester Fencing",
    description: "A website for a fencing contractor, showing its fence types, services and contact form.",
    metrics: [{ label: "Location", value: "Rochester, NY" }, { label: "Type", value: "Business website" }],
    stack: ["Fence catalog", "Contact form", "Blog"],
    category: "Fencing",
    url: "https://rochesterfencing.com/",
    images: ["/work/rochester-fencing.webp"],
  },
  {
    id: "stump-busters",
    client: "Stump grinding company",
    title: "Stump Busters",
    description: "A stump grinding and removal website with emergency call options, service areas and customer reviews.",
    metrics: [{ label: "Location", value: "West Charlton, NY" }, { label: "Type", value: "Business website" }],
    stack: ["Service areas", "Estimate form", "Reviews"],
    category: "Tree Services",
    url: "https://stumpgrindingalbanyny.com/",
    images: ["/work/stump-busters.webp"],
  },
  {
    id: "tree-services-buffalo",
    client: "Tree care company",
    title: "Tree Services Buffalo",
    description: "A local tree service website with its services, reasons to choose the team and a quote request form.",
    metrics: [{ label: "Location", value: "Buffalo, NY" }, { label: "Type", value: "Business website" }],
    stack: ["Services", "Quote form", "Blog"],
    category: "Tree Services",
    url: "https://treeservicesbuffalony.com/",
    images: ["/work/tree-services-buffalo.webp"],
  },
];

export const fileStructure = [
  {
    name: "Grade_6_Digital_Literacy",
    type: "folder" as const,
    children: [
      { name: "6.1_Intro_to_Computers.md", type: "file" as const, extension: "md" },
      { name: "6.2_Lab_Safety.md", type: "file" as const, extension: "md" },
      { name: "6.3_OS_File_Management.md", type: "file" as const, extension: "md" },
      { name: "6.4_Input_Output.md", type: "file" as const, extension: "md" },
      { name: "6.5_Problem_Solving.md", type: "file" as const, extension: "md" },
      { name: "6.6_WWW_Safe_Searching.md", type: "file" as const, extension: "md" },
    ]
  },
  {
    name: "Grade_7_Productivity",
    type: "folder" as const,
    children: [
      { name: "7.1_Hardware_Ports.md", type: "file" as const, extension: "md" },
      { name: "7.2_Word_Processing.md", type: "file" as const, extension: "md" },
      { name: "7.3_Spreadsheets.md", type: "file" as const, extension: "md" },
      { name: "7.4_Presentations.md", type: "file" as const, extension: "md" },
      { name: "7.5_Algorithms_Flowcharts.md", type: "file" as const, extension: "md" },
    ]
  },
  {
    name: "Grade_8_Programming",
    type: "folder" as const,
    children: [
      { name: "8.1_Data_Representation.md", type: "file" as const, extension: "md" },
      { name: "8.2_Word_Processing_Adv.md", type: "file" as const, extension: "md" },
      { name: "8.3_Spreadsheets_Adv.md", type: "file" as const, extension: "md" },
      { name: "8.4_Scratch_Programming.md", type: "file" as const, extension: "md" },
      { name: "8.5_Networks_Email.md", type: "file" as const, extension: "md" },
    ]
  },
  {
    name: "Grade_9_Systems_DB",
    type: "folder" as const,
    children: [
      { name: "9.1_CPU_Architecture.md", type: "file" as const, extension: "md" },
      { name: "9.2_Database_Fundamentals.md", type: "file" as const, extension: "md" },
      { name: "9.3_Spreadsheets_Logic.md", type: "file" as const, extension: "md" },
      { name: "9.4_Visual_Programming_Adv.md", type: "file" as const, extension: "md" },
      { name: "9.5_Cyber_Security.md", type: "file" as const, extension: "md" },
    ]
  },
  {
    name: "Grade_10_Core_CS",
    type: "folder" as const,
    children: [
      { name: "10.1_IT_Concepts.md", type: "file" as const, extension: "md" },
      { name: "10.2_Data_Representation_Adv.md", type: "file" as const, extension: "md" },
      { name: "10.3_Boolean_Logic.md", type: "file" as const, extension: "md" },
      { name: "10.4_OS_Management.md", type: "file" as const, extension: "md" },
      { name: "10.5_Spreadsheets_Complex.md", type: "file" as const, extension: "md" },
      { name: "10.6_DB_Architecture.md", type: "file" as const, extension: "md" },
    ]
  },
  {
    name: "Grade_11_Software_Eng",
    type: "folder" as const,
    children: [
      { name: "11.1_Relational_DB_SQL.md", type: "file" as const, extension: "md" },
      { name: "11.2_Problem_Solving_Algorithms.md", type: "file" as const, extension: "md" },
      { name: "11.3_High_Level_Programming.md", type: "file" as const, extension: "md" },
      { name: "11.4_Web_Dev_HTML_CSS.md", type: "file" as const, extension: "md" },
      { name: "11.5_Multimedia_Processing.md", type: "file" as const, extension: "md" },
      { name: "11.6_Network_Topologies.md", type: "file" as const, extension: "md" },
      { name: "11.7_SDLC.md", type: "file" as const, extension: "md" },
      { name: "11.8_ICT_In_Society.md", type: "file" as const, extension: "md" },
    ]
  }
];

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface Project {
  id: string;
  client: string;
  title: string;
  description: string;
  metrics: ProjectMetric[];
  stack: string[];
  category: string;
  /** The live website. */
  url?: string;
  /** Screenshot URLs uploaded in the dashboard; empty means the built-in screenshots are used. */
  images?: string[];
  /** Client company logo (uploaded in the dashboard). */
  companyLogo?: string;
  /** Customer / partner contact details for showcase & review. */
  customerName?: string;
  customerRole?: string;
  customerImage?: string;
  reviewText?: string;
  reviewRating?: number;
}

// ============================================================
// SITE-WIDE SINGLE SOURCE OF TRUTH
// Shared across Contact, Footer, WhatsAppButton, DynamicBottomDock, etc.
// ============================================================

export const siteConfig = {
  name: "Techtitude Labs",
  email: "techtitude.labs@gmail.com",
  phone: "+94 74 074 7677",
  phoneHref: "tel:+94740747677",
  whatsapp: {
    number: "+94 74 074 7677",
    href: "https://wa.me/94740747677",
  },
  socials: {
    instagram: "https://www.instagram.com/techtitude_labs/",
    facebook: "https://www.facebook.com/techtitudelabs/",
    linkedin: "https://www.linkedin.com/company/techtitude-labs/",
  },
};

export const socialLinks = [
  {
    title: "Instagram",
    href: "https://www.instagram.com/techtitude_labs/",
    icon: "Instagram",
    username: "@techtitude_labs",
    colorClass: "group-hover:border-pink-500/60 group-hover:bg-pink-500/10 group-hover:text-pink-400 group-hover:shadow-[0_0_20px_rgba(236,72,153,0.3)]",
    textHoverClass: "group-hover:text-pink-400",
  },
  {
    title: "Facebook",
    href: "https://www.facebook.com/techtitudelabs/",
    icon: "Facebook",
    username: "Techtitude Labs",
    colorClass: "group-hover:border-blue-500/60 group-hover:bg-blue-500/10 group-hover:text-blue-400 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]",
    textHoverClass: "group-hover:text-blue-400",
  },
  {
    title: "LinkedIn",
    href: "https://www.linkedin.com/company/techtitude-labs/",
    icon: "Linkedin",
    username: "TechTitude Labs",
    colorClass: "group-hover:border-cyan-500/60 group-hover:bg-cyan-500/10 group-hover:text-cyan-400 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.3)]",
    textHoverClass: "group-hover:text-cyan-400",
  },
];

export interface NavLink {
  label: string;
  path: string;
}

export const navigation: { academy: NavLink[]; studio: NavLink[]; footer: NavLink[] } = {
  academy: [
    { label: "Courses", path: "/courses" },
    { label: "Workshops", path: "/workshops" },
    { label: "Gallery", path: "/builds" },
    { label: "Contact", path: "/contact" },
  ],
  studio: [
    { label: "Services", path: "/services" },
    { label: "Portfolio", path: "/portfolio" },
    { label: "Process", path: "/process" },
    { label: "Contact", path: "/contact" },
  ],
  footer: [
    { label: "Services", path: "/services" },
    { label: "Courses", path: "/courses" },
    { label: "Contact", path: "/contact" },
  ],
};

// icon fields below reference lucide-react component names (resolved via an icon map at render time)
export const contactChannels = [
  {
    title: "Email",
    value: siteConfig.email,
    link: `mailto:${siteConfig.email}`,
    icon: "Mail",
    description: "For courses, projects & business inquiries",
  },
  {
    title: "WhatsApp",
    value: siteConfig.whatsapp.number,
    link: siteConfig.whatsapp.href,
    icon: "MessageCircle",
    description: "Fast communication",
  },
  {
    title: "Phone",
    value: siteConfig.phone,
    link: siteConfig.phoneHref,
    icon: "Phone",
    description: "General inquiries",
  },
];

export const contactAcademyGrades = [
  { value: "grade-6", label: "Grade 6 ICT" },
  { value: "grade-7", label: "Grade 7 ICT" },
  { value: "grade-8", label: "Grade 8 ICT" },
  { value: "grade-9", label: "Grade 9 ICT" },
  { value: "grade-10", label: "Grade 10 ICT" },
  { value: "grade-11", label: "Grade 11 ICT" },
];

export const contactBatchDays = [
  { value: "saturday", label: "Saturday Batches" },
  { value: "sunday", label: "Sunday Batches" },
];

export const contactStudioTimelines = [
  { value: "ASAP", label: "ASAP (Expedited)" },
  { value: "1-3 Months", label: "1-3 Months" },
  { value: "3-6 Months", label: "3-6 Months" },
  { value: "6+ Months", label: "6+ Months" },
];

export const contactStudioBudgets = ["Under LKR 50,000", "LKR 50,000 - 100,000", "LKR 100,000 - 150,000", "LKR 150,000+", "Not sure yet"];

export const contactStudioStacks = ["Web App", "Final Year Projects", "E-Commerce", "AI/ML Integration", "Automation/n8n", "UI/UX Redesign", "Wordpress Sites", "Other"];

// ============================================================
// TESTIMONIALS (shared by Testimonials.tsx, rendered on Courses page)
// ============================================================

export const testimonials = [
  {
    text: "The hands-on approach to learning HTML and CSS completely changed my perspective. I went from knowing nothing to building my first website in just a few days!",
    image: "https://randomuser.me/api/portraits/women/1.jpg",
    name: "Briana Patton",
    role: "O/L ICT Student",
  },
  {
    text: "The React workshop was incredibly well-structured. The instructors made complex state management concepts easy to grasp for beginners.",
    image: "https://randomuser.me/api/portraits/men/2.jpg",
    name: "Bilal Ahmed",
    role: "Web Engineering Batch",
  },
  {
    text: "Python Data Science pipelines always seemed intimidating, but this course broke it down perfectly. I now feel confident exploring machine learning.",
    image: "https://randomuser.me/api/portraits/women/3.jpg",
    name: "Saman Malik",
    role: "Data Science Enthusiast",
  },
  {
    text: "I loved the AI & ML seminar! The practical prompt engineering sessions really opened my eyes to how I can use AI for rapid prototyping.",
    image: "https://randomuser.me/api/portraits/men/4.jpg",
    name: "Omar Raza",
    role: "Future Tech Batch",
  },
  {
    text: "Figma design workflows were taught beautifully. The UI/UX prototyping exercises helped me build a solid portfolio piece I'm really proud of.",
    image: "https://randomuser.me/api/portraits/women/5.jpg",
    name: "Zainab Hussain",
    role: "Design Student",
  },
  {
    text: "The mentors are so supportive. They don't just teach theory; they ensure you get your hands dirty with real-world coding problems.",
    image: "https://randomuser.me/api/portraits/women/6.jpg",
    name: "Aliza Khan",
    role: "A/L ICT Student",
  },
  {
    text: "Getting into software engineering felt like a huge leap, but the foundation course made the transition incredibly smooth and enjoyable.",
    image: "https://randomuser.me/api/portraits/men/7.jpg",
    name: "Farhan Siddiqui",
    role: "Engineering Foundation",
  },
  {
    text: "The community here is amazing. Being able to collaborate with other students on full-stack projects really accelerated my learning.",
    image: "https://randomuser.me/api/portraits/women/8.jpg",
    name: "Sana Sheikh",
    role: "Web Dev Bootcamp",
  },
  {
    text: "From basic HTML to advanced JavaScript, the curriculum is perfectly aligned with what the tech industry actually demands today.",
    image: "https://randomuser.me/api/portraits/men/9.jpg",
    name: "Hassan Ali",
    role: "Code Core Batch 04",
  },
];

// ============================================================
// PROCESS PAGE
// ============================================================

export type ProcessDomainKey = "software" | "webmobile" | "ai" | "hardware";

export const processDomains: Record<ProcessDomainKey, { label: string; icon: string }> = {
  software: { label: "Software", icon: "Code2" },
  webmobile: { label: "Web & Mobile", icon: "Smartphone" },
  ai: { label: "AI & ML", icon: "BrainCircuit" },
  hardware: { label: "Hardware", icon: "Cpu" },
};

export interface ProcessStep {
  id: string;
  title: string;
  icon: string;
  desc: string;
  detail: string;
  deliverables: string[];
  domains: ProcessDomainKey[];
}

export const processSteps: ProcessStep[] = [
  {
    id: "01",
    title: "Discovery & Scope",
    icon: "Compass",
    desc: "We dive into the problem before touching a tool. Constraints, goals, and success metrics get defined and challenged upfront, whatever we're building.",
    detail: "This is where we figure out what's actually being built — a product, a platform, a model, or a device — and draft the technical scope that everything else follows.",
    deliverables: ["Requirements Document", "Technical Scope & Architecture Draft", "Timeline & Budget"],
    domains: ["software", "webmobile", "ai", "hardware"],
  },
  {
    id: "02",
    title: "Design & Prototyping",
    icon: "Layers3",
    desc: "Ideas get translated into something tangible before full commitment — an interface, a data pipeline, or a working proof of concept.",
    detail: "Depending on the project this could mean interactive UI prototypes, model architecture design, or a first-pass circuit and enclosure layout.",
    deliverables: ["Interactive Prototype / Design System", "Architecture or Model Plan", "Feedback Loop with You"],
    domains: ["software", "webmobile", "ai", "hardware"],
  },
  {
    id: "03",
    title: "Core Build",
    icon: "Hammer",
    desc: "The heaviest phase. We build in focused, iterative cycles — real progress you can see and test at every stage, not a black box until launch.",
    detail: "Application code, trained models, or physical builds — engineered the same disciplined way, with regular checkpoints instead of a single big reveal.",
    deliverables: ["Working Build / Increment", "Progress Checkpoints", "Documentation as We Go"],
    domains: ["software", "webmobile", "ai", "hardware"],
  },
  {
    id: "04",
    title: "Testing & Validation",
    icon: "ShieldCheck",
    desc: "We try to break what we made before anyone else does. Every deliverable is stress-tested against real conditions, not just the happy path.",
    detail: "This spans functional and security testing, model accuracy and edge-case validation, or physical stress and reliability testing — matched to what we built.",
    deliverables: ["Test Reports", "Performance / Accuracy Benchmarks", "Issue Log & Fixes"],
    domains: ["software", "webmobile", "ai", "hardware"],
  },
  {
    id: "05",
    title: "Launch & Support",
    icon: "Rocket",
    desc: "Getting it into the real world and making sure it keeps working there. We stay close after handoff instead of disappearing at delivery.",
    detail: "Deployment, release, or field rollout — followed by a defined support window so early issues get caught and fixed fast.",
    deliverables: ["Deployment / Release", "Handoff Documentation", "Post-Launch Support Window"],
    domains: ["software", "webmobile", "ai", "hardware"],
  },
];

// ============================================================
// STUDIO HOME
// ============================================================

export const studioCapabilities = [
  {
    title: "Full-Stack Development",
    desc: "Scalable web, mobile, and cloud apps built with modern tech.",
    icon: "Code2",
  },
  {
    title: "Dedicated Dev Teams",
    desc: "Extend your engineering team with vetted senior developers.",
    icon: "CloudCog",
  },
  {
    title: "UI/UX & Architecture",
    desc: "Robust system design, clean code, and intuitive user experiences.",
    icon: "Target",
  },
];

/* Figures and reviews copied from the design mockup (src/Reference/R-16.jpeg).
   They are placeholders, not real results: replace them before the site goes live. */
export const studioMockup = {
  completedProjects: "120+",
  engineers: "250+",
  why: [
    { value: "150k+", label: "Hours Coded" },
    { value: "200+", label: "Apps Launched Worldwide" },
    { value: "98%", label: "Client Retention Rate" },
  ],
  reviews: [
    { name: "James Hown", role: "CTO, Fintech Startup", rating: 5, text: "Fast delivery, clean code, saved months of dev time." },
    { name: "Wade Warren", role: "Product Director, NY", rating: 5, text: "The developers became an extension of our team. Highly scalable." },
    { name: "Jenny Wilson", role: "Founder, SaaS Platform", rating: 5, text: "Flawless UI/UX and robust architecture. Our users love it." },
  ],
  posts: ["How we scaled a SaaS platform to 1M users", "The 2026 Guide to Cloud-Native Architecture", "Agile practices that cut development time by 40%"],
};

export const studioShowcaseTags = [
  "Robotics",
  "Artificial Intelligence",
  "Machine Learning",
  "Embedded Systems",
  "Computer Vision",
  "IoT",
  "Software Engineering",
];

// ============================================================
// SERVICES PAGE
// ============================================================

/* Wording of the Services page, copied from its design mockup.
   The figures (99.9% SLA, 120+ launches and so on) are placeholders: confirm them before the site goes live. */
export const servicesPage = {
  hero: {
    title: "Software Engineering Services Tailored to Scale",
    lead: "From initial MVP architecture to enterprise-grade system scaling, our vetted engineering teams design, build, and maintain mission-critical software.",
    primaryCta: "Schedule a Consultation",
    secondaryCta: "View Case Studies",
    stats: [
      { value: "6", label: "Core Capabilities" },
      { value: "End-to-End", label: "Delivery" },
      { value: "99.9%", label: "Production SLA" },
    ],
  },
  why: [
    { value: "120+", label: "Successful Launches" },
    { value: "150k+", label: "Hours Coded" },
    { value: "98%", label: "Client Retention Rate" },
    { value: "14-Day", prefix: "Average", label: "Team Kickoff" },
  ],
  banner: {
    title: "Let\u2019s Build Your Next Digital Product",
    text: "Ready to discuss your software project? Schedule a discovery call with our tech leads.",
  },
};

/* Wording of the Our Stack page, copied from its design mockup.
   The figures (99.9% uptime, 4.9/5 rating and so on) are placeholders: confirm them before the site goes live. */
export const stackPage = {
  hero: {
    title: "Modern Technologies We Master & Scale",
    lead: "We craft high-performance digital products using vetted, cutting-edge technologies. Scalable, secure, and production-ready architectures.",
    primaryCta: "Start a Project",
    secondaryCta: "View Case Studies",
    stats: [
      { value: "25+", label: "Core Tools" },
      { value: "99.9%", label: "Uptime SLA" },
      { value: "100%", label: "Cloud Native" },
    ],
    rating: { value: "4.9/5", label: "Partner Rating" },
  },
  why: [
    { value: "150k+", label: "Hours Coded" },
    { value: "200+", label: "Production Deployments" },
    { value: "98%", label: "Client Retention" },
    { value: "14-Day", prefix: "Average", label: "Team Kickoff" },
  ],
};

export const stackTools = [
  { group: "Frontend & Web UI", name: "React", desc: "Dynamic UI & SPAs" },
  { group: "Frontend & Web UI", name: "Next.js", desc: "SSR & Static Web" },
  { group: "Frontend & Web UI", name: "TypeScript", desc: "Type-Safe Scale" },
  { group: "Frontend & Web UI", name: "Tailwind CSS", desc: "Rapid Responsive Styling" },
  { group: "Frontend & Web UI", name: "Vue.js", desc: "Progressive Web Apps" },
  { group: "Backend & Core APIs", name: "Node.js", desc: "Scalable Event-Driven APIs" },
  { group: "Backend & Core APIs", name: "Python", desc: "FastAPI & Data Engineering" },
  { group: "Backend & Core APIs", name: "Go (Golang)", desc: "High-Concurrency Services" },
  { group: "Backend & Core APIs", name: "GraphQL", desc: "Flexible Unified API Layer" },
  { group: "Cloud, DevOps & Databases", name: "AWS", desc: "Global Cloud Infrastructure" },
  { group: "Cloud, DevOps & Databases", name: "Docker & Kubernetes", desc: "Container Orchestration" },
  { group: "Cloud, DevOps & Databases", name: "PostgreSQL", desc: "Relational Data Integrity" },
  { group: "Cloud, DevOps & Databases", name: "Redis", desc: "Caching & Pub-Sub" },
  { group: "Cloud, DevOps & Databases", name: "Flutter & Mobile", desc: "Cross-Platform Apps" },
];

/* Wording of the Case Studies page, from its design mockup. The figures, rating and quote are
   placeholders, not real results: replace them before the site goes live. The projects are the real ones. */
export const caseStudiesPage = {
  hero: {
    title: "Real Work, Measurable Impact",
    lead: "Explore how we help global startups and enterprises build, scale, and launch mission-critical digital products.",
    stats: [
      { value: "120+", label: "Completed Projects" },
      { value: "98%", label: "Client Retention" },
      { value: "40%", prefix: "Average", label: "Delivery Speedup" },
    ],
    rating: { value: "4.9/5", label: "Partner Rating" },
  },
  quote: {
    text: "TechTitude Labs didn\u2019t just write code\u2014they became true technical partners. They scaled our platform from MVP to enterprise grade within months.",
    name: "Wade Warren",
    role: "VP of Engineering, FinTech Corp",
    rating: 5,
  },
  banner: {
    title: "Let\u2019s Build Your Next Success Story",
    text: "Have a project in mind? Let\u2019s discuss your software roadmap and requirements.",
  },
};

/* Wording of the Development Studio About page, from its design mockup. The founding year and figures
   are placeholders, not checked facts: correct them before the site goes live. The team is the real one. */
export const studioAboutPage = {
  hero: {
    title: "Engineering the Future Together",
    lead: "We are a global team of developers, designers, and problem solvers dedicated to helping ambitious companies build, launch, and scale world-class software.",
    primaryCta: "Meet Our Team",
    secondaryCta: "Explore Careers",
    stats: [
      { value: "2017", label: "Founded" },
      { value: "250+", label: "Engineers" },
      { value: "120+", label: "Clients Globally" },
    ],
    rating: { value: "4.9/5", label: "Client Satisfaction" },
  },
  numbers: [
    { value: "7+ Years", label: "of Growth & Innovation" },
    { value: "250+", label: "Vetted Engineers & Specialists" },
    { value: "120+", label: "Successful Products Launched" },
    { value: "98%", label: "Client Retention Rate" },
  ],
  culture: ["Work with the Best", "Remote-First, Global Reach", "Continuous Learning"],
  banner: {
    title: "Let\u2019s Build Something Great Together",
    text: "Looking for an experienced software engineering partner? Let\u2019s discuss your vision.",
  },
};

export const studioFaqs = [
  { title: "How do I start a project with you?", content: "Send the form on this page with \u201cNew Project\u201d selected, with your budget and timeline. You can also message us on WhatsApp." },
  { title: "What happens after I send the form?", content: "We get back to you to talk through what you need. The first step is discovery: we agree on your goals, then draft the technical scope, timeline and budget." },
  { title: "Will I see progress before launch?", content: "Yes. We build in short cycles, with working versions you can see and test along the way." },
  { title: "Do you support the product after launch?", content: "Yes. Every launch comes with handoff documentation and a defined support window, so early issues get caught and fixed fast." },
  { title: "What if I don\u2019t know which technology I need?", content: "That is fine. Describe the problem you want to solve and we will recommend an approach." },
];

export const studioValues = [
  { title: "Engineering Excellence", desc: "We hold ourselves to the highest standards of clean code, security, and scalable architecture." },
  { title: "Transparent Partnership", desc: "We work as an extension of your team with open communication, agile feedback, and zero guesswork." },
  { title: "Continuous Innovation", desc: "We embrace emerging technologies and modern frameworks to keep your product ahead of the curve." },
];

export const servicesBuildCards = [
  { title: "Full-Stack Web Development", icon: "Code2", desc: "Scalable web applications, responsive platforms, and custom SaaS products built with React, Node.js, and cloud native architectures." },
  { title: "Mobile App Engineering", icon: "Smartphone", desc: "High-performance native and cross-platform iOS and Android mobile apps designed for seamless user engagement." },
  { title: "Cloud Architecture & DevOps", icon: "CloudCog", desc: "Automated CI/CD pipelines, AWS/GCP cloud infrastructure, containerization, and zero-downtime scaling." },
  { title: "UI/UX & Product Design", icon: "Laptop", desc: "Intuitive user research, prototyping, and end-to-end user experience design mapped to business goals." },
  { title: "Dedicated Dev Teams", icon: "Network", desc: "Agile team extension with vetted senior engineers, product managers, and QA specialists integrated into your workflow." },
  { title: "AI & Data Engineering", icon: "BrainCircuit", desc: "Intelligent automation, machine learning models, custom analytics pipelines, and data platform integration." },
];

export const servicesSteps = [
  { title: "Discovery & Architecture", desc: "Scoping, tech stack selection, wireframing." },
  { title: "Agile Sprints", desc: "Iterative development, continuous testing, transparent demos." },
  { title: "QA & Deployment", desc: "Rigorous code audits, automated testing, secure cloud deployment." },
  { title: "Scale & Support", desc: "24/7 monitoring, performance tuning, ongoing feature iteration." },
];

export const servicesCapabilityCards = [
  {
    title: "Software Engineering & Digital Solutions",
    desc: "Designing scalable software, enterprise applications, and digital platforms that solve real-world business challenges.",
  },
  {
    title: "Web, Mobile Applications",
    desc: "Building secure, high-performance web platforms, mobile applications, and cloud-connected systems for modern businesses.",
  },
  {
    title: "AI, Automation & Smart Systems",
    desc: "Integrating artificial intelligence, intelligent automation, and data-driven solutions to improve productivity and decision making.",
  },
  {
    title: "Technology Education & Innovation",
    desc: "Empowering students, professionals, and organizations through hands-on workshops, practical learning, and emerging technologies.",
  },
];

export const servicesTechStack = [
  { category: "Frontend Architecture", borderColor: "#7B2CBF", items: ["React", "Next.js", "Tailwind CSS", "TypeScript", "Framer Motion"] },
  { category: "Backend & Database", borderColor: "#b37be8", items: ["Node.js", "Python", "PostgreSQL", "MongoDB", "AWS", "Vercel"] },
  { category: "Automation Engines", borderColor: "#e0c4ff", items: ["n8n", "Webhooks", "REST APIs", "GraphQL", "Zapier", "Make"] },
  { category: "Robotics & Embedded Systems", borderColor: "#e0c4ff", items: ["Embedded C", "ROS 2", "Python", "ESP-32", "Raspberry Pi", "Linux"] },
];

export const servicesRoadmap = ["Discovery Framework", "UI/UX Interactive Prototyping", "Agile Engineering", "Automated Testing & Deployment"];

export const servicesProjectScopes = ["Custom Software / Web App", "E-Commerce Architecture", "AI & Automation Tools", "Digital Transformation"];

// ============================================================
// ACADEMY HOME
// ============================================================

export const academyPillars = [
  {
    title: "A/L and O/L ICT Practicals",
    icon: "Code2",
    desc: "O/L & A/L ICT curriculums mapped to real-world tech industry standards.",
    colSpan: "col-span-1 md:col-span-2",
    bg: "bg-gradient-to-br from-[#00AEEF]/10 to-transparent",
  },
  {
    title: "ICT Fundamentals",
    icon: "Zap",
    desc: "Basics of ICT with Logic theory, Networking fundamentals and Troubleshooting",
    colSpan: "col-span-1",
    bg: "bg-gradient-to-bl from-pink-500/10 to-transparent",
  },
  {
    title: "Basics of Programming",
    icon: "Cpu",
    desc: "Programming Fundamentals including basic core principles like OOP principles",
    colSpan: "col-span-1",
    bg: "bg-gradient-to-br from-[#7B2CBF]/10 to-transparent",
  },
  {
    title: "Software Development",
    icon: "Monitor",
    desc: "Python, JavaScript, and C++. The foundation of modern software engineering.",
    colSpan: "col-span-1 md:col-span-2",
    bg: "bg-gradient-to-tr from-[#00AEEF]/5 to-transparent",
  },
];

export const academyShowcaseProjects = [
  { title: "Business Website", type: "Web Development", author: "Mohamed" },
];

export const academyNextMasterclass = {
  title: "Grade 10 & 11 O/L ICT - HTML Fundamentals Module",
  description: "Join our ICT workshop and learn HTML fundamentals through practical sessions. Build your first webpage, understand web structures, and develop essential skills for your O/L ICT journey.",
  targetDate: "August 2, 2026 09:00:00",
};

// ============================================================
// COURSES PAGE
// ============================================================

export const coursesLiveCounters = [
  { value: "All Around Sri Lanka", label: "Active Students" },
  { value: "More", label: "Projects Built" },
  { value: "03", label: "Days to Workshop" },
];

export const coursesEcosystemCards = [
  {
    tag: "Grade 10 & 11 ICT",
    accent: true,
    title: "ICT Hands-on For O/L Students",
    desc: "Complete syllabus coverage paired with hand on practical sessions. Designed specifically to build strong foundational logic early.",
    span: "lg:col-span-2",
    glow: "absolute top-0 right-0 w-64 h-64 bg-[#00AEEF]/10 blur-[60px] rounded-full group-hover:bg-[#00AEEF]/20 transition-colors duration-500",
    descClass: "max-w-md",
  },
  {
    tag: "Engineering Foundation",
    accent: false,
    title: "Path To Web Engineering",
    desc: "Introduction to Software Engineering and Fullstack Projects with New Technologies.",
    span: "",
    glow: "absolute bottom-0 right-0 w-32 h-32 bg-[#00AEEF]/10 blur-[40px] rounded-full group-hover:bg-[#00AEEF]/20 transition-colors duration-500",
    descClass: "text-sm",
  },
  {
    tag: "Future Tech",
    accent: false,
    title: "Next-Gen AI & ML",
    desc: "Hands-on Practical with Prompt Engineering and their Application for Learning New things.",
    span: "",
    glow: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-[#00AEEF]/10 blur-[40px] rounded-full group-hover:bg-[#00AEEF]/20 transition-colors duration-500",
    descClass: "text-sm",
  },
  {
    tag: "Advanced Level ICT",
    accent: false,
    title: "ICT Hands-on For Advanced Level",
    desc: "Get into the real world with having knowledge with Advanced Level ICT, and Developing Yourselves with te Tech Field.",
    span: "md:col-span-2 lg:col-span-2",
    glow: "absolute bottom-0 left-0 w-64 h-64 bg-[#00AEEF]/10 blur-[60px] rounded-full group-hover:bg-[#00AEEF]/20 transition-colors duration-500",
    descClass: "max-w-md",
  },
];

export const coursesCareerSteps = [
  { step: "01", title: "Foundational Deep-Dive", desc: "Mastering the Theory that align with the practical knowledge." },
  { step: "02", title: "Successfully Complete A/L and O/L", desc: "Complete the milestone with hands-on practicals and the knowledge you have gained." },
  { step: "03", title: "Career Development Bootcamps", desc: "Get into the real world with the knowledge of Software Engineering foundations and real world experience." },
];

export const coursesMasterclasses = [
  { date: "August, 2026", topic: "O/L ICT Practical Workshop For grade 10 & 11 Students" },
  { date: "October, 2026", topic: "HTML and Programming Foundations for O/L Curriculum" },
];

export const courseWorkshopStudents = [
  { id: 1, title: "Code Core Batch 04", description: "O/L ICT students learning HTML basics.", imageKey: "workshop-1" },
  { id: 2, title: "React Workshop", description: "Advanced web engineering students building dashboards.", imageKey: "workshop-2" },
  { id: 3, title: "Python Data Science", description: "Introductory session to data pipelines.", imageKey: "workshop-3" },
  { id: 4, title: "AI & ML Seminar", description: "Exploring neural networks with our future tech batch.", imageKey: "workshop-4" },
  { id: 5, title: "UI/UX Prototyping", description: "Figma design workflows in action.", imageKey: "workshop-5" },
];

export const coursesFAQs = [
  { title: "Do I need to know the Basics", content: "Not for the Practicals, We start from the absolute basics of theory with a clear explainations and then to the practicals." },
  { title: "Are classes online or in-person?", content: "We offer hybrid models. You can join the live streams from anywhere or attend in-person sessions at our campus." },
  { title: "Do you provide Certificates", content: "Our bootcamps & Workshops based on the course content we provide a completion certification." },
];

export const coursesEnrollTracks = [
  { value: "core", label: "Code Core" },
  { value: "web", label: "Web Engineering" },
  { value: "ai", label: "Next-Gen AI & ML" },
  { value: "design", label: "UI/UX Design" },
];

// ============================================================
// WORKSHOPS PAGE
// ============================================================

export const workshops = [
  {
    id: "ws-001",
    title: "Robotics Workshop for School Students",
    description: "Teaching innovation, teamwork and critical thinking through interactive robotics education.",
    date: "",
    time: "9:00 AM - 12:00 PM",
    location: "MH School of Excellence, Thihariya",
    instructor: "Instructor - Mohamed Mufassir",
    capacity: "",
    status: "Registration Open",
    tag: "Robotics, IoT, Arduino",
    registrationLink: "https://wa.me/94740747677",
    posterUrl: "/posters/robotics-workshop.webp",
  },
  {
    id: "ws-002",
    title: "Digital Skill Workshop for University Selected Students",
    description: "Practical tools and skills for your assignments, presentations, research, networking and academic life.",
    date: "",
    time: "9:00 AM - 12:00 PM",
    location: "MH School of Excellence, Thihariya",
    instructor: "Instructor - Mohamed Mufassir",
    capacity: "",
    status: "Registration Open",
    tag: "Word, PowerPoint, Excel, LinkedIn, AI Tools",
    registrationLink: "https://wa.me/94740747677",
    posterUrl: "/posters/digital-skills-workshop.webp",
  },
  {
    id: "ws-003",
    title: "GCE O/L ICT Free Live Workshop",
    description: "For Grade 10 and 11, in English and Tamil medium. Number systems and logic gates.",
    date: "Aug 16, 2026",
    time: "9:00 AM - 12:00 PM",
    location: "MH School of Excellence, Thihariya",
    instructor: "Instructor - Mohamed Mufassir",
    capacity: "",
    status: "Registration Open",
    tag: "Free, Number Systems, Logic Gates",
    registrationLink: "https://docs.google.com/forms/d/e/1FAIpQLSdtE-77fJvJgXvpqlGUBR8fN5MXXocLH5DgzNwfcZMn6MHYJw/viewform?usp=dialog",
    posterUrl: "/posters/ict-ol-live-workshop.webp",
  },
  {
    id: "ws-004",
    title: "Workshop on Number Systems & Logic Gates",
    description: "Number systems, binary operations, logic gates, truth tables, a practical session and past paper questions.",
    date: "Aug 16, 2026",
    time: "9:00 AM - 12:00 PM",
    location: "MH School of Excellence, Thihariya (Crystal Hall)",
    instructor: "Instructor - Mohamed Mufassir",
    capacity: "",
    status: "Registration Open",
    tag: "Free, Grade 10 & 11",
    registrationLink: "https://docs.google.com/forms/d/e/1FAIpQLSdtE-77fJvJgXvpqlGUBR8fN5MXXocLH5DgzNwfcZMn6MHYJw/viewform?usp=dialog",
    posterUrl: "/posters/number-systems-logic-gates.webp",
  },
];

// ============================================================
// BUILDS PAGE (Student Builds)
// ============================================================

export const studentBuildFilters = ["All", "Web App", "O/L", "A/L"];

export const studentBuilds = [
  {
    id: 1,
    title: "Cafe Website",
    category: "Web Development",
    student: "Workshop - 1",
    desc: "A Cafe website Built to get a practical Knowledge of HTML.",
    icon: "Code2",
    iconClass: "text-[#00AEEF]",
    imageKey: "cafe-website",
    colSpan: "col-span-1 md:col-span-2 row-span-2",
    bg: "bg-gradient-to-br from-[#00AEEF]/10 to-[#070B14]",
  },
  {
    id: 2,
    title: "Robot Arm",
    category: "Embedded",
    student: "Workshop - 2",
    desc: "Robotic arm using Arduino.",
    icon: "Cpu",
    iconClass: "text-white/50",
    imageKey: "robot-arm",
    colSpan: "col-span-1",
    bg: "bg-gradient-to-br from-[#00AEEF]/10 to-[#070B14]",
  },
];

// ============================================================
// STUDENT SHOWCASE PAGE
// ============================================================

export const studentShowcaseFilters = ["All", "AI", "Practicals", "Development"];

export const studentShowcaseProjects = [
  {
    id: 1,
    title: "Hand Controlled Car",
    category: "AI & Embedded System Model",
    student: "Umar Rashid",
    desc: "A Hand controlled car DIY Project that operate with hand gesture signals - using Open CV library",
    icon: "Cpu",
    iconClass: "text-[#00AEEF]",
    colSpan: "col-span-1 md:col-span-2 row-span-2",
    bg: "bg-gradient-to-br from-[#00AEEF]/10 to-[#070B14]",
  },
];

// ============================================================
// ADMIN-EDITABLE SECTION DEFAULTS
// These mirror the copy that used to be written directly in the page components.
// The dashboard starts from them, and pages fall back to them if nothing is saved in the database.
// ============================================================

export const academyHero = {
  badge: "The Academy Division",
  titleLine1: "Engineering the",
  titleHighlight: "Next Generation.",
  subtitle: "We don't just teach theory. We build full-stack developers, AI engineers, and product designers through rigorous, project-based curriculums.",
  primaryCta: "Explore Curriculums",
  secondaryCta: "Class Gallery",
};

export const studioHero = {
  badge: "Top Rated Dev Agency",
  titleLine1: "Keep Your Software on",
  titleHighlight: "Track to Scale",
  subtitle: "When businesses and startups have access to senior developers and agile teams, they have the freedom to innovate and scale without delays.",
  primaryCta: "Get Started",
  secondaryCta: "View Case Studies",
};

// Text for the class-gallery sessions (the Class Gallery page and the Academy home preview).
// Photos and posters are uploaded in the dashboard; empty means the built-in images are used.
export const workshopGallerySessions = [
  {
    id: "ws-001",
    tag: "Grade 10 & 11 — O/L ICT",
    title: "Number Systems & Logic Gates",
    date: "16 Aug 2026  ·  09:00 AM – 12:00 PM",
    location: "MH School of Excellence, Thihariya",
    instructor: "Mohamed Mufassir",
    description:
      "Master number base conversions, binary arithmetic, and logic gate truth tables. Gain a solid foundation in the core mathematics of computer systems through hands-on practical exercises.",
    color: "#00AEEF",
    poster: "",
    photos: [] as string[],
  },
];

export const siteSettingsDefaults = {
  companyName: siteConfig.name,
  companyTagline: "Software Development & Digital Solutions",
  email: siteConfig.email,
  phone: siteConfig.phone,
  whatsapp: siteConfig.whatsapp.number,
  address: "Thihariya, Sri Lanka",
  website: "https://techtitude-labs.vercel.app",
  bankDetails: "",
  instagram: siteConfig.socials.instagram,
  facebook: siteConfig.socials.facebook,
  linkedin: siteConfig.socials.linkedin,
};
