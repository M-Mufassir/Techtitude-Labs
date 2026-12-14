// Page sections stored as one JSON document each (table: content_blocks).
// "list" blocks hold an array of items, "object" blocks hold a single object.
// The admin UI describes the fields of each block (src/Pages/Admin/blocks.ts); the server only
// whitelists the keys and checks the top-level shape.
export const BLOCKS = {
  // Academy
  academyNumbers: "object",
  academyHero: "object",
  academyPillars: "list",
  coursesEcosystem: "list",
  coursesCareerSteps: "list",
  coursesMasterclasses: "list",
  courseGallery: "list",
  workshopGallery: "list",
  studentShowcase: "list",
  // Studio
  studioNumbers: "object",
  studioHero: "object",
  studioCapabilities: "list",
  studioTags: "list",
  servicesBuildCards: "list",
  servicesSteps: "list",
  stackTools: "list",
  studioValues: "list",
  studioFaqs: "list",
  servicesCapabilityCards: "list",
  servicesTechStack: "list",
  servicesRoadmap: "list",
  servicesProjectScopes: "list",
  servicesClients: "list",
  processSteps: "list",
  showcaseGallery: "list",
  showcaseVideo: "object",
  // Page photos (the slots are listed in src/data/photos.ts)
  academyHomeImages: "object",
  academyAboutImages: "object",
  academyContactImages: "object",
  coursesImages: "object",
  workshopsImages: "object",
  galleryImages: "object",
  academyBannerImages: "object",
  studioHomeImages: "object",
  studioAboutImages: "object",
  studioContactImages: "object",
  servicesImages: "object",
  stackImages: "object",
  casesImages: "object",
  studioBannerImages: "object",
  // Shared
  siteSettings: "object",
  gatewayImages: "object",
} as const satisfies Record<string, "list" | "object">;

export type BlockKey = keyof typeof BLOCKS;

export const isBlockKey = (k: string): k is BlockKey => Object.hasOwn(BLOCKS, k);

export function validBlockShape(key: BlockKey, data: unknown) {
  if (BLOCKS[key] === "list") return Array.isArray(data) && data.every((i) => i && typeof i === "object" && !Array.isArray(i));
  return !!data && typeof data === "object" && !Array.isArray(data);
}
