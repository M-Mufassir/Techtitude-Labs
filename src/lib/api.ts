import { useEffect, useState } from "react";
import {
  contactChannels as staticContactChannels,
  coursesFAQs,
  projects as staticProjects,
  siteConfig as staticSiteConfig,
  siteSettingsDefaults,
  socialLinks as staticSocialLinks,
  teamMembersContent,
  testimonials as staticTestimonials,
  workshops as staticWorkshops,
} from "../data/content";

// Public site data comes from the API (Turso). If the API is unreachable the site falls back to
// the static copy in content.ts, so a database outage never blanks a page.

const cache = new Map<string, unknown>();

export function useApi<T extends unknown[]>(path: string, fallback: T): T {
  const [data, setData] = useState<T>(() => (cache.get(path) as T | undefined) ?? ([] as unknown as T));

  useEffect(() => {
    let alive = true;
    fetch(path)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((json: T) => {
        cache.set(path, json);
        if (alive) setData(json);
      })
      .catch(() => {
        if (alive) setData(fallback);
      });
    return () => {
      alive = false;
    };
    // `fallback` is a module-level constant at every call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  return data;
}

export interface Workshop {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  instructor: string;
  capacity: string;
  status: string;
  tag: string;
  registrationLink: string;
  /** Poster uploaded in the dashboard (empty when none). */
  posterUrl?: string;
  /** Local start time, e.g. 2026-12-20T09:00:00 (sent by the API). */
  startsAt?: string;
}

export const useWorkshops = () => useApi<Workshop[]>("/api/workshops", staticWorkshops);
export interface Testimonial {
  text: string;
  image: string;
  name: string;
  role: string;
  rating?: number;
  /** Missing on the built-in copy, which is all Academy. */
  side?: "academy" | "studio";
  projectId?: string;
}

export interface StudioClient {
  name?: string;
  logo?: string;
  url?: string;
  projectId?: string;
}

export const useTestimonials = () =>
  useApi<Testimonial[]>("/api/testimonials", staticTestimonials).filter((t) => (t.side ?? "academy") === "academy");

const noReviews: Testimonial[] = [];
const noClients: StudioClient[] = [];

/** Reviews added in the dashboard for one side (including reviews synced from published studio projects). */
export const useReviews = (side: "academy" | "studio") =>
  useApi<Testimonial[]>("/api/testimonials", noReviews)
    .filter((t) => (t.side ?? "academy") === side && !t.image?.includes("randomuser.me"))
    .map((t) => ({ name: t.name, role: t.role, text: t.text, photo: t.image, rating: t.rating ?? 5 }));
export const useTeam = () => useApi<(typeof teamMembersContent[number] & { photoUrl?: string })[]>("/api/team", teamMembersContent);
export const useFaqs = () => useApi("/api/faqs", coursesFAQs);
export const useProjects = () => useApi("/api/projects", staticProjects);
/** Clients shown on /studio: published projects synced with company logos + manually added client logos. */
export function useStudioClients(): StudioClient[] {
  const fromApi = useApi<StudioClient[]>("/api/clients", noClients);
  const fromBlock = useBlock<StudioClient[]>("servicesClients", noClients);
  return fromApi.length ? fromApi : fromBlock;
}

// ---------------------------------------------------------------------------------------------
// Dashboard-edited page sections ("blocks"). One request on app start; every section reads from it.
// ---------------------------------------------------------------------------------------------

const blocks: Record<string, unknown> = {};
const blocksReady: Promise<void> = fetch("/api/content")
  .then((r) => (r.ok ? r.json() : {}))
  .then((json) => {
    Object.assign(blocks, json);
  })
  .catch(() => {});

/** Returns the saved section, or `fallback` (the built-in copy) when nothing has been saved or the API is down. */
export function useBlock<T>(key: string, fallback: T): T {
  const [value, setValue] = useState<T>(() => (blocks[key] as T | undefined) ?? fallback);

  useEffect(() => {
    let alive = true;
    blocksReady.then(() => {
      if (alive) setValue((blocks[key] as T | undefined) ?? fallback);
    });
    return () => {
      alive = false;
    };
    // `fallback` is a module-level constant at every call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return value;
}

/**
 * Items edited in the dashboard only carry text/images. Layout classes (grid spans, gradients, icon
 * colours) live in the built-in defaults, so each item borrows them by position.
 */
export function styled<T extends object, S extends object>(items: T[], defaults: S[]): (S & T)[] {
  if (!defaults.length) return items as (S & T)[];
  return items.map((item, i) => ({ ...defaults[i % defaults.length], ...item }));
}

/** An image field left empty in the dashboard means "keep the built-in image". */
export const orBuiltin = <T,>(value: T | undefined | null, builtin: T): T =>
  value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0) ? builtin : value;

/** Site-wide contact details + social links, with dashboard overrides applied on top of the defaults. */
export function useSiteConfig() {
  const s = { ...siteSettingsDefaults, ...useBlock("siteSettings", siteSettingsDefaults) };
  const digits = (v: string) => v.replace(/\D/g, "");
  const waDigits = digits(s.whatsapp);
  const siteConfig = {
    ...staticSiteConfig,
    email: s.email,
    phone: s.phone,
    phoneHref: `tel:+${digits(s.phone)}`,
    whatsapp: { number: s.whatsapp, href: `https://wa.me/${waDigits}` },
    socials: { instagram: s.instagram, facebook: s.facebook, linkedin: s.linkedin },
  };
  const hrefs: Record<string, string> = { Instagram: s.instagram, Facebook: s.facebook, Linkedin: s.linkedin };
  const socialLinks = staticSocialLinks.map((l) => ({ ...l, href: hrefs[l.icon] || l.href }));
  const contactChannels = staticContactChannels.map((c) => {
    if (c.icon === "Mail") return { ...c, value: s.email, link: `mailto:${s.email}` };
    if (c.icon === "MessageCircle") return { ...c, value: s.whatsapp, link: siteConfig.whatsapp.href };
    if (c.icon === "Phone") return { ...c, value: s.phone, link: siteConfig.phoneHref };
    return c;
  });
  return { siteConfig, socialLinks, contactChannels };
}
