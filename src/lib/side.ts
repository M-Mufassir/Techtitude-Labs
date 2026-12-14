import { useLocation } from "react-router-dom";

/** Which part of the site a page belongs to. "main" covers the shared home and Contact. */
export type Side = "academy" | "studio" | "main";

const paths = {
  academy: ["/academy", "/courses", "/workshops", "/builds", "/student-showcase"],
  studio: ["/studio", "/services", "/stack", "/portfolio", "/process"],
};

export function sideOf(pathname: string): Side {
  const within = (list: string[]) => list.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (within(paths.academy)) return "academy";
  if (within(paths.studio)) return "studio";
  return "main";
}

/** The current side, with the Contact page that keeps the visitor on it. */
export function useSide() {
  const side = sideOf(useLocation().pathname);
  const base = side === "main" ? "" : `/${side}`;
  return { side, contact: `${base}/contact` };
}
