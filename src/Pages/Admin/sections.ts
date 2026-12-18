// The dashboard's map of the website: every editable section, grouped under Academy / Studio / Site.

import { editableSlots, photoSets, type PhotoSetKey } from "../../data/photos";

export type Mode = "academy" | "studio" | "site";

export interface Section {
  id: string;
  mode: Mode;
  label: string;
  /** lucide icon name */
  icon: string;
  description: string;
  /** Main page for the "View on website" button. */
  page?: { label: string; path: string };
  /** Every place a change shows up (filled in from `places`). */
  where?: Place[];
  kind: "table" | "block" | "inbox" | "media" | "storage" | "projects" | "invoices";
  /** Fixed values for a table section. */
  scope?: Record<string, string>;
  /** Listed under the "Photos" heading. */
  photos?: boolean;
  /** table: API resource key; block: block key; inbox: form type */
  target?: string;
}

/** One place on the website: "Page › heading on that page". */
export interface Place {
  trail: string;
  /** Left out for places that are on every page. */
  path?: string;
}

const at = (trail: string, path?: string): Place => ({ trail, path });
const academyHome = (part: string) => at(`Academy › Home › ${part}`, "/academy");
const courses = (part: string) => at(`Academy › Courses › ${part}`, "/courses");
const studioHome = (part: string) => at(`Development › Home › ${part}`, "/studio");
const services = (part: string) => at(`Development › Services › ${part}`, "/services");

/** Where a change made on each screen shows up. An empty list means it is only seen in the dashboard. */
const places: Record<string, Place[]> = {
  "academy-inbox": [],
  "academy-numbers": [academyHome("top card and Why Choose Our Academy?"), at("Academy › About Us › top picture and Our Academy in Numbers", "/academy/about"), courses("top picture and Featured Workshops")],
  workshops: [at("Academy › Workshops › top and workshop list", "/workshops"), courses("Featured Workshops"), at("Welcome page › “Next workshop” note", "/gateway")],
  "academy-hero": [academyHome("top headline, intro and main button"), at("Academy › About Us › top intro paragraph", "/academy/about")],
  "academy-pillars": [academyHome("Why Choose Our Academy?")],
  "workshop-gallery": [at("Academy › Class Gallery › photos and sessions", "/builds")],
  "course-gallery": [courses("Useful Insights & Learning Resources")],
  "courses-ecosystem": [courses("Explore Our Courses")],
  "courses-career": [academyHome("A Clearer Way from Theory to Career")],
  testimonials: [academyHome("What Our Lovely Students Say"), courses("What Our Students Say"), at("Academy › Workshops › What Our Students Say", "/workshops")],
  faqs: [courses("Questions?"), at("Academy › Contact › Frequently Asked Questions", "/academy/contact")],
  "student-showcase": [at("Academy › Student showcase › project cards", "/student-showcase")],

  "studio-inbox": [],
  "studio-numbers": [studioHome("top and Why Choose Our Engineering?"), services("number boxes"), at("Development › Our Stack › number boxes", "/stack"), at("Development › Case Studies › top", "/portfolio"), at("Development › About Us › top and Our Impact in Numbers", "/studio/about")],
  "studio-reviews": [studioHome("What Our Partners Say")],
  projects: [
    at("Development › Case Studies › project cards", "/portfolio"),
    studioHome("Companies We Have Built Websites For"),
    studioHome("What Our Partners Say"),
    at("Welcome page › project count", "/gateway"),
  ],
  "studio-invoices": [],
  "studio-hero": [studioHome("top headline, intro and buttons")],
  "studio-capabilities": [studioHome("An Easier Way to Build and Scale Software")],
  "studio-clients": [studioHome("Companies We Have Built Websites For")],
  "services-cards": [services("What We Build & Deliver"), at("Footer › service links")],
  "services-steps": [services("Our Proven Development Process")],
  "stack-tools": [at("Development › Our Stack › tool cards", "/stack")],
  "studio-values": [at("Development › About Us › What Drives Us Every Day", "/studio/about")],
  "studio-faqs": [at("Development › Contact › Frequently Asked Questions", "/studio/contact")],
  process: [at("Development › Process › delivery steps", "/process")],

  team: [at("Academy › About Us › Meet the Team", "/academy/about"), at("Development › About Us › Our Leadership Team", "/studio/about"), studioHome("team faces at the top")],
  "site-settings": [at("Footer (all pages)"), at("WhatsApp button"), at("Academy › Contact", "/academy/contact"), at("Development › Contact", "/studio/contact")],
  media: [],
  storage: [],

  academyHomeImages: [academyHome("top practicals card and Explore What You Can Learn")],
  academyAboutImages: [at("Academy › About Us › Our Journey Starts Now", "/academy/about")],
  coursesImages: [courses("Featured Workshops")],
  workshopsImages: [at("Academy › Workshops › workshop list", "/workshops")],
  galleryImages: [at("Academy › Class Gallery › student project photos", "/builds"), at("Academy › Student showcase", "/student-showcase")],
  studioAboutImages: [at("Development › About Us › Company Culture & Global Team", "/studio/about")],
};

export const modes: { id: Mode; label: string; tagline: string }[] = [
  { id: "academy", label: "Academy", tagline: "Courses, workshops & students" },
  { id: "studio", label: "Development", tagline: "Services, portfolio & process" },
  { id: "site", label: "Site", tagline: "Team, contact details & files" },
];

const list: Section[] = [
  // ---------- Academy ----------
  { id: "academy-inbox", mode: "academy", label: "Enrollments", icon: "Inbox", kind: "inbox", target: "academy", description: "Applications from the Academy contact form." },
  { id: "workshops", mode: "academy", label: "Workshops", icon: "CalendarDays", kind: "table", target: "workshops", page: { label: "Workshops", path: "/workshops" }, description: "Dates, seats, instructors, registration links and posters. Status updates itself from the date." },
  { id: "academy-hero", mode: "academy", label: "Home — headline", icon: "Home", kind: "block", target: "academyHero", page: { label: "Academy home", path: "/academy" }, description: "The headline, intro text and buttons at the top of the Academy home page." },
  { id: "academy-numbers", mode: "academy", label: "Page numbers", icon: "TrendingUp", kind: "block", target: "academyNumbers", page: { label: "Academy home", path: "/academy" }, description: "The figures in the number sections of the Academy pages." },
  { id: "academy-pillars", mode: "academy", label: "Core disciplines", icon: "LayoutGrid", kind: "block", target: "academyPillars", page: { label: "Academy home", path: "/academy" }, description: "Discipline names listed under Why Choose Our Academy, and their count." },
  { id: "workshop-gallery", mode: "academy", label: "Class gallery", icon: "Images", kind: "block", target: "workshopGallery", page: { label: "Class gallery", path: "/builds" }, description: "Workshop sessions with their poster and photos." },
  { id: "course-gallery", mode: "academy", label: "Courses resource photos", icon: "Camera", kind: "block", target: "courseGallery", page: { label: "Courses", path: "/courses" }, description: "Photos on the three learning resource cards on the Courses page (first 3 are used)." },
  { id: "courses-ecosystem", mode: "academy", label: "Course cards", icon: "BookOpen", kind: "block", target: "coursesEcosystem", page: { label: "Courses", path: "/courses" }, description: "The “Ecosystem” course cards on the Courses page." },
  { id: "courses-career", mode: "academy", label: "Career accelerator", icon: "TrendingUp", kind: "block", target: "coursesCareerSteps", page: { label: "Academy home", path: "/academy" }, description: "The numbered learning-path steps on the Academy home page." },
  { id: "testimonials", mode: "academy", label: "Reviews", icon: "Quote", kind: "table", target: "testimonials", scope: { side: "academy" }, page: { label: "Academy home", path: "/academy" }, description: "Student reviews on the Academy home, Courses and Workshops pages." },
  { id: "faqs", mode: "academy", label: "FAQs", icon: "HelpCircle", kind: "table", target: "faqs", page: { label: "Courses", path: "/courses" }, description: "Questions and answers at the bottom of the Courses page." },
  { id: "student-showcase", mode: "academy", label: "Student showcase", icon: "Trophy", kind: "block", target: "studentShowcase", page: { label: "Student showcase", path: "/student-showcase" }, description: "Student projects with photos. This page isn't in the menu yet, but the link works." },

  // ---------- Development (id "studio") ----------
  { id: "studio-inbox", mode: "studio", label: "Project inquiries", icon: "Inbox", kind: "inbox", target: "studio", description: "Project requests from the Development contact form." },
  { id: "projects", mode: "studio", label: "Projects & Billing", icon: "Briefcase", kind: "projects", target: "projects", page: { label: "Portfolio", path: "/portfolio" }, description: "Manage client projects, company logos, customer reviews, project & domain costs, balances, and auto-sync to live pages." },
  { id: "studio-invoices", mode: "studio", label: "Invoices", icon: "Receipt", kind: "invoices", description: "Create, edit, and print invoices with customer info, Techtitude Labs company details, initial payments, and balances." },
  { id: "studio-reviews", mode: "studio", label: "Partner reviews", icon: "Quote", kind: "table", target: "testimonials", scope: { side: "studio" }, page: { label: "Development home", path: "/studio" }, description: "Extra standalone partner reviews. Published projects with a customer review sync here automatically." },
  { id: "studio-clients", mode: "studio", label: "Client logos", icon: "Building2", kind: "block", target: "servicesClients", page: { label: "Development home", path: "/studio" }, description: "Extra standalone company logos. Published projects with a logo sync to the live page automatically." },
  { id: "studio-hero", mode: "studio", label: "Home — headline", icon: "Home", kind: "block", target: "studioHero", page: { label: "Development home", path: "/studio" }, description: "The headline, intro text and buttons at the top of the Development home page." },
  { id: "studio-numbers", mode: "studio", label: "Page numbers", icon: "TrendingUp", kind: "block", target: "studioNumbers", page: { label: "Development home", path: "/studio" }, description: "The figures and ratings in the number sections of the Development pages." },
  { id: "studio-capabilities", mode: "studio", label: "Capabilities", icon: "Layers3", kind: "block", target: "studioCapabilities", page: { label: "Development home", path: "/studio" }, description: "The service cards on the Development home page." },
  { id: "services-cards", mode: "studio", label: "Service cards", icon: "LayoutGrid", kind: "block", target: "servicesBuildCards", page: { label: "Services", path: "/services" }, description: "The service cards under What We Build & Deliver." },
  { id: "services-steps", mode: "studio", label: "How we work steps", icon: "Route", kind: "block", target: "servicesSteps", page: { label: "Services", path: "/services" }, description: "The numbered steps of the development process on the Services page." },
  { id: "stack-tools", mode: "studio", label: "Our Stack tools", icon: "Cpu", kind: "block", target: "stackTools", page: { label: "Our Stack", path: "/stack" }, description: "The tool cards on the Our Stack page." },
  { id: "studio-values", mode: "studio", label: "About values", icon: "Target", kind: "block", target: "studioValues", page: { label: "Development About", path: "/studio/about" }, description: "The cards under What Drives Us Every Day." },
  { id: "studio-faqs", mode: "studio", label: "Contact FAQs", icon: "HelpCircle", kind: "block", target: "studioFaqs", page: { label: "Development Contact", path: "/studio/contact" }, description: "Questions and answers on the Development contact page." },
  { id: "process", mode: "studio", label: "Process steps", icon: "Workflow", kind: "block", target: "processSteps", page: { label: "Process", path: "/process" }, description: "The five delivery steps with deliverables." },

  // ---------- Site ----------
  { id: "team", mode: "site", label: "Team", icon: "Users", kind: "table", target: "team", page: { label: "About", path: "/academy/about" }, description: "Team members and photos. The team section lays photos out by position, so order matters." },
  { id: "site-settings", mode: "site", label: "Contact & social links", icon: "Settings", kind: "block", target: "siteSettings", page: { label: "Footer & Contact", path: "/contact" }, description: "Email, phone, WhatsApp and social links used in the footer, contact page and WhatsApp button." },
  { id: "media", mode: "site", label: "Media library", icon: "FolderOpen", kind: "media", description: "Every image and video you've uploaded. Copy links or delete files." },
  { id: "storage", mode: "site", label: "Storage", icon: "Database", kind: "storage", description: "What is saved in the database, and the space your uploaded files use." },
  // ---------- Photos: one screen per page ----------
  // Pages whose pictures are all fixed have no screen.
  ...Object.entries(photoSets).filter(([key]) => editableSlots(key as PhotoSetKey).length > 0).map(([key, set]): Section => ({
    id: key,
    mode: set.mode,
    label: set.label,
    icon: "Image",
    kind: "block",
    target: key,
    photos: true,
    page: { label: set.label, path: set.path },
    description: "Upload a new picture to replace the one on the site. Press Remove to go back to the built-in picture.",
  })),
];

export const sections: Section[] = list.map((s) => ({ ...s, where: places[s.id] }));

export const sectionById = (id: string) => sections.find((s) => s.id === id);
