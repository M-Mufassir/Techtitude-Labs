// Every photo and banner picture on the Academy and Development pages that the dashboard can change.
// Pages read them with usePhotos(); the dashboard builds its "Photos" screens from the same list.
// A slot left empty in the dashboard shows the built-in picture.
// `fixed` slots are the design pictures from src/Reference: they can't be changed from the dashboard.
import academyAboutBanner from "../assets/academy/about-banner.webp";
import academyAboutHero from "../assets/academy/about-hero.webp";
import academyAboutNumbers from "../assets/academy/about-numbers.webp";
import contactBanner from "../assets/academy/contact-banner.webp";
import contactHero from "../assets/academy/contact-hero.webp";
import coursesBanner from "../assets/academy/courses-banner.webp";
import coursesHero from "../assets/academy/courses-hero.webp";
import galleryHero from "../assets/academy/gallery-hero.webp";
import academyHeroArt from "../assets/academy/hero.webp";
import homeBanner from "../assets/academy/home-banner.webp";
import academyMosaic from "../assets/academy/mosaic.webp";
import teacher from "../assets/academy/teacher.webp";
import workshopsBanner from "../assets/academy/workshops-banner.webp";
import workshopsHero from "../assets/academy/workshops-hero.webp";
import studioAboutHero from "../assets/studio/about-hero.webp";
import studioBanner from "../assets/studio/banner.webp";
import casesHero from "../assets/studio/cases-hero.webp";
import studioHeroArt from "../assets/studio/hero.webp";
import studioMosaic from "../assets/studio/mosaic.webp";
import postOne from "../assets/studio/post-1.webp";
import postTwo from "../assets/studio/post-2.webp";
import postThree from "../assets/studio/post-3.webp";
import servicesHero from "../assets/studio/services-hero.webp";
import servicesMosaic from "../assets/studio/services-mosaic.webp";
import stackHero from "../assets/studio/stack-hero.webp";
import stackMosaic from "../assets/studio/stack-mosaic.webp";
import { useBlock } from "../lib/api";
import { studentBuildImages, workshopSessionImages } from "../assets/images";

// Starting pictures kept in the database (see assets/images.ts).
const classOne = "/uploads/1797266603357-fcdd8cc3e895.webp";
const classTwo = "/uploads/1797266603984-c1dff2c4d7dd.webp";
const classThree = "/uploads/1797266602352-15edf5e6d020.webp";
const cultureOne = "/uploads/1797266608197-af313b263e5b.webp";
const cultureTwo = "/uploads/1797266608513-410ec750b0b0.webp";
const cultureThree = "/uploads/1797266608925-6d20dbc06327.webp";

export interface PhotoSlot {
  label: string;
  builtin: string;
  /** Best upload size, "width × height". */
  size?: string;
  fixed?: boolean;
}

interface PhotoSet {
  mode: "academy" | "studio";
  label: string;
  path: string;
  slots: Record<string, PhotoSlot>;
}

const slot = (label: string, builtin: string, size?: string): PhotoSlot => ({ label, builtin, size });
const fixed = (label: string, builtin: string): PhotoSlot => ({ label, builtin, fixed: true });

/* The keys here must also be listed in server/blocks.ts. */
export const photoSets = {
  // ---------- Academy ----------
  academyHomeImages: {
    mode: "academy",
    label: "Home page photos",
    path: "/academy",
    slots: {
      hero: fixed("Top student picture", academyHeroArt),
      teacher: fixed("Teacher cut-out", teacher),
      classroom: slot("Practicals card photo", classThree, "800 × 600"),
      mosaic: fixed("Why choose our Academy", academyMosaic),
      exploreCourses: slot("Explore: courses", classOne, "800 × 600"),
      exploreWorkshops: slot("Explore: workshops", classTwo, "800 × 600"),
      exploreGallery: slot("Explore: class gallery", workshopSessionImages["workshop-1"], "800 × 600"),
    },
  },
  academyAboutImages: {
    mode: "academy",
    label: "About page photos",
    path: "/academy/about",
    slots: {
      hero: fixed("Top picture", academyAboutHero),
      numbers: fixed("Academy in numbers", academyAboutNumbers),
      journey1: slot("Journey: first card", workshopSessionImages["workshop-2"], "800 × 500"),
      journey2: slot("Journey: second card", workshopSessionImages["workshop-3"], "800 × 500"),
      journey3: slot("Journey: third card", studentBuildImages["robot-arm"], "800 × 500"),
      banner: fixed("Bottom banner", academyAboutBanner),
    },
  },
  academyContactImages: {
    mode: "academy",
    label: "Contact page photos",
    path: "/academy/contact",
    slots: {
      hero: fixed("Top picture", contactHero),
      banner: fixed("Bottom banner", contactBanner),
    },
  },
  coursesImages: {
    mode: "academy",
    label: "Courses page photos",
    path: "/courses",
    slots: {
      hero: fixed("Top picture", coursesHero),
      workshop1: slot("Workshop card 1 (when it has no poster)", workshopSessionImages["workshop-1"], "900 × 1200"),
      workshop2: slot("Workshop card 2 (when it has no poster)", workshopSessionImages["workshop-2"], "900 × 1200"),
      workshop3: slot("Workshop card 3 (when it has no poster)", workshopSessionImages["workshop-3"], "900 × 1200"),
      banner: fixed("Bottom banner", coursesBanner),
    },
  },
  workshopsImages: {
    mode: "academy",
    label: "Workshops page photos",
    path: "/workshops",
    slots: {
      hero: fixed("Top picture", workshopsHero),
      workshop1: slot("Workshop card 1 (when it has no poster)", workshopSessionImages["workshop-1"], "900 × 1200"),
      workshop2: slot("Workshop card 2 (when it has no poster)", workshopSessionImages["workshop-2"], "900 × 1200"),
      workshop3: slot("Workshop card 3 (when it has no poster)", workshopSessionImages["workshop-3"], "900 × 1200"),
      banner: fixed("Bottom banner", workshopsBanner),
    },
  },
  galleryImages: {
    mode: "academy",
    label: "Gallery and student work",
    path: "/builds",
    slots: {
      hero: fixed("Class gallery top picture", galleryHero),
      "cafe-website": slot("Student project: cafe website", studentBuildImages["cafe-website"], "800 × 1000"),
      "robot-arm": slot("Student project: robot arm", studentBuildImages["robot-arm"], "800 × 1000"),
    },
  },
  academyBannerImages: {
    mode: "academy",
    label: "Shared bottom banner",
    path: "/academy",
    slots: { banner: fixed("Banner on the Home and Class gallery pages", homeBanner) },
  },

  // ---------- Development ----------
  studioHomeImages: {
    mode: "studio",
    label: "Home page photos",
    path: "/studio",
    slots: {
      hero: fixed("Top developer picture", studioHeroArt),
      mosaic: fixed("Why choose our engineering", studioMosaic),
      post1: fixed("Insights card 1", postOne),
      post2: fixed("Insights card 2", postTwo),
      post3: fixed("Insights card 3", postThree),
    },
  },
  studioAboutImages: {
    mode: "studio",
    label: "About page photos",
    path: "/studio/about",
    slots: {
      hero: fixed("Top picture", studioAboutHero),
      culture1: slot("Company culture photo 1", cultureOne, "640 × 480"),
      culture2: slot("Company culture photo 2", cultureTwo, "640 × 480"),
      culture3: slot("Company culture photo 3", cultureThree, "640 × 480"),
    },
  },
  studioContactImages: {
    mode: "studio",
    label: "Contact page photos",
    path: "/studio/contact",
    slots: { hero: fixed("Top picture", servicesHero) },
  },
  servicesImages: {
    mode: "studio",
    label: "Services page photos",
    path: "/services",
    slots: {
      hero: fixed("Top picture", servicesHero),
      mosaic: fixed("Why partners trust us", servicesMosaic),
    },
  },
  stackImages: {
    mode: "studio",
    label: "Our Stack page photos",
    path: "/stack",
    slots: {
      hero: fixed("Top picture", stackHero),
      mosaic: fixed("Why our architecture scales", stackMosaic),
    },
  },
  casesImages: {
    mode: "studio",
    label: "Case Studies page photos",
    path: "/portfolio",
    slots: { hero: fixed("Top picture", casesHero) },
  },
  studioBannerImages: {
    mode: "studio",
    label: "Shared bottom banner",
    path: "/studio",
    slots: { banner: fixed("Banner on the Development pages", studioBanner) },
  },
} satisfies Record<string, PhotoSet>;

export type PhotoSetKey = keyof typeof photoSets;

const nothing: Record<string, string> = {};

/** The pictures on a page that the dashboard can change. */
export const editableSlots = (key: PhotoSetKey) =>
  Object.entries(photoSets[key].slots as Record<string, PhotoSlot>).filter(([, s]) => !s.fixed);

/** The pictures for one page: what was uploaded in the dashboard, otherwise the built-in one. */
export function usePhotos<K extends PhotoSetKey>(key: K) {
  const saved = useBlock<Record<string, string>>(key, nothing);
  return Object.fromEntries(
    Object.entries(photoSets[key].slots as Record<string, PhotoSlot>).map(([name, s]) => [name, (!s.fixed && saved[name]) || s.builtin]),
  ) as Record<keyof (typeof photoSets)[K]["slots"], string>;
}
