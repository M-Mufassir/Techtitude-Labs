/* Every figure shown in a number section, and where it sits. The dashboard's "Page numbers" screens
   are built from this list; a box left empty there keeps the value below. */
import { caseStudiesPage, coursesLiveCounters, servicesPage, stackPage, studioAboutPage, studioMockup } from "./content";
import { orBuiltin, useBlock } from "../lib/api";

export interface Figure {
  value: string;
  label: string;
}

interface Group {
  /** Where it shows: "Page › section". */
  title: string;
  /** An empty value means the site counts it by itself. */
  items: Figure[];
}

const count = (label: string): Figure => ({ value: "", label });

export const numberGroups = {
  academyNumbers: {
    homeTop: { title: "Home › top, workshops card", items: [count("Course modules")] },
    homeWhy: { title: "Home › Why Choose Our Academy?", items: [count("Grades in the syllabus"), count("Course modules"), count("Core disciplines")] },
    aboutTop: { title: "About Us › top picture", items: [{ value: "2026", label: "Year founded" }] },
    aboutNumbers: { title: "About Us › Our Academy in Numbers", items: [count("Grades in the syllabus"), count("Course modules"), count("People on our team")] },
    coursesTop: { title: "Courses › top picture", items: [coursesLiveCounters.find((c) => c.label === "Active Students")!] },
    coursesStats: { title: "Courses › under Featured Workshops", items: [count("Course tracks"), count("Grades in the syllabus"), count("Course modules")] },
  },
  studioNumbers: {
    homeTop: { title: "Home › top", items: [{ value: studioMockup.completedProjects, label: "Completed Projects" }, { value: studioMockup.engineers, label: "Engineers" }] },
    homeWhy: { title: "Home › Why Choose Our Engineering?", items: studioMockup.why },
    servicesTop: { title: "Services › top", items: servicesPage.hero.stats },
    servicesWhy: { title: "Services › figures on the picture", items: servicesPage.why },
    stackTop: { title: "Our Stack › top", items: stackPage.hero.stats },
    stackRating: { title: "Our Stack › rating on the top picture", items: [stackPage.hero.rating] },
    stackWhy: { title: "Our Stack › figures on the picture", items: stackPage.why },
    casesTop: { title: "Case Studies › top", items: caseStudiesPage.hero.stats },
    casesRating: { title: "Case Studies › rating on the top picture", items: [caseStudiesPage.hero.rating] },
    aboutTop: { title: "About Us › top", items: studioAboutPage.hero.stats },
    aboutRating: { title: "About Us › rating on the top picture", items: [studioAboutPage.hero.rating] },
    aboutNumbers: { title: "About Us › Our Impact in Numbers", items: studioAboutPage.numbers },
  },
} satisfies Record<string, Record<string, Group>>;

export type NumbersKey = keyof typeof numberGroups;

const nothing: Record<string, string> = {};

/** The figures of one section, with anything typed in the dashboard on top. */
export function useNumbers<K extends NumbersKey, T extends Figure = Figure>(block: K, group: keyof (typeof numberGroups)[K], items?: T[]): T[] {
  const saved = useBlock(block, nothing);
  const list = items ?? ((numberGroups[block][group] as Group).items as T[]);
  return list.map((item, i) => ({
    ...item,
    value: orBuiltin(saved[`${String(group)}.${i}.value`]?.trim(), item.value),
    label: orBuiltin(saved[`${String(group)}.${i}.label`]?.trim(), item.label),
  }));
}
