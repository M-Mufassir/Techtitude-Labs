// What the dashboard can edit on each page section. One entry per block key in server/blocks.ts.
// `defaults` is the copy currently shown on the site, so editing starts from what visitors see today.
import {
  academyHero,
  academyPillars,
  coursesCareerSteps,
  coursesEcosystemCards,
  coursesMasterclasses,
  processSteps,
  servicesBuildCards,
  servicesCapabilityCards,
  servicesProjectScopes,
  servicesRoadmap,
  servicesSteps,
  stackTools,
  servicesTechStack,
  siteSettingsDefaults,
  studentShowcaseProjects,
  studioCapabilities,
  studioHero,
  studioShowcaseTags,
  studioFaqs,
  studioValues,
  workshopGallerySessions,
} from "../../data/content";
import { numberGroups, type NumbersKey } from "../../data/numbers";
import { editableSlots, photoSets, type PhotoSetKey } from "../../data/photos";
import type { Field } from "./resources";

export interface BlockSpec {
  key: string;
  kind: "list" | "object";
  /** Singular noun for list items ("pillar", "step"…). */
  itemLabel?: string;
  /** Item field shown as the card heading. */
  titleKey?: string;
  fields: Field[];
  defaults: unknown;
  /** New list items start from this. */
  blank?: Record<string, unknown>;
}

const heroFields: Field[] = [
  { key: "badge", label: "Small badge text", type: "text" },
  { key: "titleLine1", label: "Headline (first line)", type: "text" },
  { key: "titleHighlight", label: "Headline (highlighted line)", type: "text", help: "Shown in the gradient colour." },
  { key: "subtitle", label: "Intro paragraph", type: "textarea" },
  { key: "primaryCta", label: "Main button label", type: "text" },
  { key: "secondaryCta", label: "Second button label", type: "text" },
];

/* Where each replaceable picture sits on the website. */
const photoPlaces: Record<string, string> = {
  "academyHomeImages.classroom": "Academy › Home › top, practicals card",
  "academyHomeImages.exploreCourses": "Academy › Home › Explore What You Can Learn, first card",
  "academyHomeImages.exploreWorkshops": "Academy › Home › Explore What You Can Learn, second card",
  "academyHomeImages.exploreGallery": "Academy › Home › Explore What You Can Learn, third card",
  "academyAboutImages.journey1": "Academy › About Us › Our Journey Starts Now, first card",
  "academyAboutImages.journey2": "Academy › About Us › Our Journey Starts Now, second card",
  "academyAboutImages.journey3": "Academy › About Us › Our Journey Starts Now, third card",
  "coursesImages.workshop1": "Academy › Courses › Featured Workshops, first card",
  "coursesImages.workshop2": "Academy › Courses › Featured Workshops, second card",
  "coursesImages.workshop3": "Academy › Courses › Featured Workshops, third card",
  "workshopsImages.workshop1": "Academy › Workshops › workshop list, first card",
  "workshopsImages.workshop2": "Academy › Workshops › workshop list, second card",
  "workshopsImages.workshop3": "Academy › Workshops › workshop list, third card",
  "galleryImages.cafe-website": "Academy › Class Gallery and Student showcase",
  "galleryImages.robot-arm": "Academy › Class Gallery and Student showcase",
  "studioAboutImages.culture1": "Development › About Us › Company Culture & Global Team, photo 1",
  "studioAboutImages.culture2": "Development › About Us › Company Culture & Global Team, photo 2",
  "studioAboutImages.culture3": "Development › About Us › Company Culture & Global Team, photo 3",
};

/* One image field per slot, showing the built-in picture until something is uploaded. */
const photoSpecs = Object.fromEntries(
  Object.keys(photoSets).map((key): [string, BlockSpec] => {
    const slots = editableSlots(key as PhotoSetKey);
    return [
      key,
      {
        key,
        kind: "object",
        fields: slots.map(([name, s]) => ({
          key: name,
          label: s.label,
          type: "image",
          builtin: s.builtin,
          help: [
            photoPlaces[`${key}.${name}`] && `Shows on: ${photoPlaces[`${key}.${name}`]}.`,
            s.size && `Best size ${s.size}. Keep the same shape as the current picture.`,
          ].filter(Boolean).join(" ") || undefined,
        })),
        defaults: Object.fromEntries(slots.map(([name]) => [name, ""])),
      },
    ];
  }),
);

/* One screen per side: a number box and a text box for every figure, under the section it shows in. */
const numberSpec = (key: NumbersKey): BlockSpec => {
  const figures = Object.entries(numberGroups[key]).flatMap(([group, { title, items }]) =>
    items.map((item, i) => ({ id: `${group}.${i}`, title, item, n: items.length > 1 ? ` ${i + 1}` : "" })),
  );
  return {
    key,
    kind: "object",
    fields: figures.flatMap(({ id, title, item, n }): Field[] => [
      { key: `${id}.value`, label: `Number${n}`, type: "text", group: title, placeholder: item.value || "Counted automatically", help: item.value ? undefined : "Leave empty to let the site count it." },
      { key: `${id}.label`, label: `Text under number${n}`, type: "text", group: title, placeholder: item.label },
    ]),
    defaults: Object.fromEntries(figures.flatMap(({ id, item }) => [[`${id}.value`, item.value], [`${id}.label`, item.label]])),
  };
};

export const blockSpecs: Record<string, BlockSpec> = {
  academyNumbers: numberSpec("academyNumbers"),
  studioNumbers: numberSpec("studioNumbers"),
  ...photoSpecs,
  // ---------------- Academy ----------------
  academyHero: { key: "academyHero", kind: "object", fields: heroFields, defaults: academyHero },
  academyPillars: {
    key: "academyPillars",
    kind: "list",
    itemLabel: "discipline",
    titleKey: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "icon", label: "Icon", type: "icon" },
      { key: "desc", label: "Description", type: "textarea" },
    ],
    defaults: academyPillars,
    blank: { title: "", icon: "Code2", desc: "" },
  },
  coursesEcosystem: {
    key: "coursesEcosystem",
    kind: "list",
    itemLabel: "course card",
    titleKey: "title",
    fields: [
      { key: "tag", label: "Label above the title", type: "text" },
      { key: "title", label: "Title", type: "text", required: true },
      { key: "desc", label: "Description", type: "textarea" },
      { key: "accent", label: "Highlight the label in blue", type: "bool" },
    ],
    defaults: coursesEcosystemCards,
    blank: { tag: "", title: "", desc: "", accent: false },
  },
  coursesCareerSteps: {
    key: "coursesCareerSteps",
    kind: "list",
    itemLabel: "step",
    titleKey: "title",
    fields: [
      { key: "step", label: "Step number", type: "text", placeholder: "01" },
      { key: "title", label: "Title", type: "text", required: true },
      { key: "desc", label: "Description", type: "textarea" },
    ],
    defaults: coursesCareerSteps,
    blank: { step: "", title: "", desc: "" },
  },
  coursesMasterclasses: {
    key: "coursesMasterclasses",
    kind: "list",
    itemLabel: "masterclass",
    titleKey: "topic",
    fields: [
      { key: "date", label: "When", type: "text", placeholder: "August, 2026" },
      { key: "topic", label: "Topic", type: "text", required: true },
    ],
    defaults: coursesMasterclasses,
    blank: { date: "", topic: "" },
  },
  courseGallery: {
    key: "courseGallery",
    kind: "list",
    itemLabel: "photo",
    titleKey: "caption",
    fields: [
      { key: "image", label: "Photo", type: "image", size: "800 × 800", required: true },
      { key: "caption", label: "Caption (optional)", type: "text" },
    ],
    defaults: [],
    blank: { image: "", caption: "" },
  },
  workshopGallery: {
    key: "workshopGallery",
    kind: "list",
    itemLabel: "session",
    titleKey: "title",
    fields: [
      { key: "title", label: "Workshop title", type: "text", required: true },
      { key: "tag", label: "Audience / label", type: "text", placeholder: "Grade 10 & 11 — O/L ICT" },
      { key: "date", label: "Date and time", type: "text", placeholder: "16 Aug 2026 · 09:00 AM – 12:00 PM" },
      { key: "location", label: "Location", type: "text" },
      { key: "instructor", label: "Instructor", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "color", label: "Accent colour", type: "color" },
      { key: "poster", label: "Poster", type: "image", size: "900 × 1200", help: "Leave empty to keep the built-in poster (first session only)." },
      { key: "photos", label: "Session photos", type: "images", size: "1200 × 750", help: "The first four form the grid; all open in the viewer. Leave empty to keep the built-in photos." },
    ],
    defaults: workshopGallerySessions,
    blank: { id: "", tag: "", title: "", date: "", location: "", instructor: "", description: "", color: "#00AEEF", poster: "", photos: [] },
  },
  studentShowcase: {
    key: "studentShowcase",
    kind: "list",
    itemLabel: "project",
    titleKey: "title",
    fields: [
      { key: "title", label: "Project title", type: "text", required: true },
      { key: "student", label: "Student", type: "text" },
      { key: "category", label: "Category", type: "text", help: "Use AI, Practicals or Development to appear under those filters." },
      { key: "desc", label: "Description", type: "textarea" },
      { key: "icon", label: "Icon", type: "icon" },
      { key: "image", label: "Photo (optional)", type: "image", size: "1200 × 750", help: "Shown as the card background." },
    ],
    defaults: studentShowcaseProjects,
    blank: { title: "", student: "", category: "Development", desc: "", icon: "Code2", image: "" },
  },

  // ---------------- Studio ----------------
  studioHero: { key: "studioHero", kind: "object", fields: heroFields, defaults: studioHero },
  studioCapabilities: {
    key: "studioCapabilities",
    kind: "list",
    itemLabel: "capability",
    titleKey: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "icon", label: "Icon", type: "icon" },
      { key: "desc", label: "Description", type: "textarea" },
    ],
    defaults: studioCapabilities,
    blank: { title: "", icon: "Code2", desc: "" },
  },
  studioTags: {
    key: "studioTags",
    kind: "list",
    itemLabel: "tag",
    titleKey: "tag",
    fields: [{ key: "tag", label: "Tag", type: "text", required: true }],
    defaults: studioShowcaseTags.map((tag) => ({ tag })),
    blank: { tag: "" },
  },
  servicesBuildCards: {
    key: "servicesBuildCards",
    kind: "list",
    itemLabel: "service card",
    titleKey: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "icon", label: "Icon", type: "icon" },
      { key: "desc", label: "Description", type: "textarea" },
    ],
    defaults: servicesBuildCards,
    blank: { title: "", icon: "Code2", desc: "" },
  },
  servicesSteps: {
    key: "servicesSteps",
    kind: "list",
    itemLabel: "step",
    titleKey: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "desc", label: "Description", type: "textarea" },
    ],
    defaults: servicesSteps,
    blank: { title: "", desc: "" },
  },
  stackTools: {
    key: "stackTools",
    kind: "list",
    itemLabel: "tool",
    titleKey: "name",
    fields: [
      { key: "name", label: "Name", type: "text", required: true, help: "Known tools get their own logo." },
      { key: "group", label: "Group", type: "text", required: true, help: "Tools with the same group name are shown together." },
      { key: "desc", label: "Short description", type: "text" },
    ],
    defaults: stackTools,
    blank: { name: "", group: "", desc: "" },
  },
  studioValues: {
    key: "studioValues",
    kind: "list",
    itemLabel: "value",
    titleKey: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "desc", label: "Description", type: "textarea" },
    ],
    defaults: studioValues,
    blank: { title: "", desc: "" },
  },
  studioFaqs: {
    key: "studioFaqs",
    kind: "list",
    itemLabel: "question",
    titleKey: "title",
    fields: [
      { key: "title", label: "Question", type: "text", required: true },
      { key: "content", label: "Answer", type: "textarea", required: true },
    ],
    defaults: studioFaqs,
    blank: { title: "", content: "" },
  },
  servicesCapabilityCards: {
    key: "servicesCapabilityCards",
    kind: "list",
    itemLabel: "service card",
    titleKey: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "desc", label: "Description", type: "textarea" },
    ],
    defaults: servicesCapabilityCards,
    blank: { title: "", desc: "" },
  },
  servicesTechStack: {
    key: "servicesTechStack",
    kind: "list",
    itemLabel: "stack group",
    titleKey: "category",
    fields: [
      { key: "category", label: "Group name", type: "text", required: true },
      { key: "items", label: "Technologies", type: "tags", help: "Comma separated." },
      { key: "borderColor", label: "Top border colour", type: "color" },
    ],
    defaults: servicesTechStack,
    blank: { category: "", items: [], borderColor: "#7B2CBF" },
  },
  servicesRoadmap: {
    key: "servicesRoadmap",
    kind: "list",
    itemLabel: "pipeline step",
    titleKey: "step",
    fields: [{ key: "step", label: "Step", type: "text", required: true }],
    defaults: servicesRoadmap.map((step) => ({ step })),
    blank: { step: "" },
  },
  servicesProjectScopes: {
    key: "servicesProjectScopes",
    kind: "list",
    itemLabel: "option",
    titleKey: "scope",
    fields: [{ key: "scope", label: "Project scope option", type: "text", required: true }],
    defaults: servicesProjectScopes.map((scope) => ({ scope })),
    blank: { scope: "" },
  },
  servicesClients: {
    key: "servicesClients",
    kind: "list",
    itemLabel: "company",
    titleKey: "name",
    fields: [
      { key: "name", label: "Company name", type: "text", required: true },
      { key: "logo", label: "Logo", type: "image", size: "400 × 200", help: "A PNG with a clear background looks best. Without a logo, the name is shown." },
      { key: "url", label: "Website link (optional)", type: "text", placeholder: "https://example.com", help: "Clicking the logo opens this website." },
    ],
    // Starts empty, so only real clients ever show on the site.
    defaults: [],
    blank: { name: "", logo: "", url: "" },
  },
  processSteps: {
    key: "processSteps",
    kind: "list",
    itemLabel: "step",
    titleKey: "title",
    fields: [
      { key: "id", label: "Step number", type: "text", placeholder: "01" },
      { key: "title", label: "Title", type: "text", required: true },
      { key: "icon", label: "Icon", type: "icon" },
      { key: "desc", label: "Summary", type: "textarea" },
      { key: "detail", label: "Details (shown when opened)", type: "textarea" },
      { key: "deliverables", label: "Deliverables", type: "tags", help: "Comma separated." },
    ],
    defaults: processSteps,
    blank: { id: "", title: "", icon: "Compass", desc: "", detail: "", deliverables: [], domains: ["software", "webmobile", "ai", "hardware"] },
  },
  showcaseGallery: {
    key: "showcaseGallery",
    kind: "list",
    itemLabel: "image",
    titleKey: "image",
    fields: [{ key: "image", label: "Image", type: "image", size: "1200 × 900", required: true }],
    defaults: [],
    blank: { image: "" },
  },
  showcaseVideo: {
    key: "showcaseVideo",
    kind: "object",
    fields: [{ key: "video", label: "Centre video", type: "video", help: "Autoplays muted in the middle of the scrolling gallery. Leave empty to keep the built-in video." }],
    defaults: { video: "" },
  },

  // ---------------- Site ----------------
  siteSettings: {
    key: "siteSettings",
    kind: "object",
    fields: [
      { key: "email", label: "Contact email", type: "text", group: "Contact & social links" },
      { key: "phone", label: "Phone number", type: "text", placeholder: "+94 74 074 7677", group: "Contact & social links" },
      { key: "whatsapp", label: "WhatsApp number", type: "text", placeholder: "+94 74 074 7677", group: "Contact & social links" },
      { key: "instagram", label: "Instagram link", type: "text", group: "Contact & social links" },
      { key: "facebook", label: "Facebook link", type: "text", group: "Contact & social links" },
      { key: "linkedin", label: "LinkedIn link", type: "text", group: "Contact & social links" },
      { key: "companyName", label: "Company name (for invoices)", type: "text", placeholder: "Techtitude Labs", group: "Company & invoice details" },
      { key: "companyTagline", label: "Company tagline", type: "text", placeholder: "Software Development & Digital Solutions", group: "Company & invoice details" },
      { key: "address", label: "Company address", type: "text", placeholder: "Thihariya, Sri Lanka", group: "Company & invoice details" },
      { key: "website", label: "Company website", type: "text", placeholder: "https://techtitude-labs.vercel.app", group: "Company & invoice details" },
      { key: "bankDetails", label: "Default bank / payment details", type: "textarea", placeholder: "Bank name, Account name, Account number, Branch…", help: "Automatically pre-filled on every new invoice.", group: "Company & invoice details" },
    ],
    defaults: siteSettingsDefaults,
  },
};
