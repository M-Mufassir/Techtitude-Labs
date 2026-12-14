import type { Workshop } from "./api";

/** Start time of a workshop as a timestamp (NaN when the date text can't be parsed). */
export const startsAt = (ws: Workshop) => Date.parse(ws.startsAt ?? `${ws.date} ${ws.time.split("-")[0].trim()}`);

export const isPast = (ws: Workshop) => startsAt(ws) < Date.now();

/** What to show visitors: a past workshop is completed, whatever its stored status says. */
export const statusOf = (ws: Workshop) => (isPast(ws) ? "Completed" : ws.status);

/** A sign-up link only when registration is open and the link is a real URL (not a placeholder). */
export const signupLink = (ws: Workshop) =>
  statusOf(ws) === "Registration Open" && ws.registrationLink?.startsWith("http") ? ws.registrationLink : null;

/** Coming workshops first (soonest first), then past ones (most recent first). */
export function upcomingFirst(workshops: Workshop[], now: number) {
  /* Workshops without a date yet sit between the dated coming ones and the past ones. */
  const rank = (w: Workshop) => {
    const t = startsAt(w);
    if (Number.isNaN(t)) return Number.MAX_SAFE_INTEGER / 4;
    return t >= now ? t - now : Number.MAX_SAFE_INTEGER / 2 - t;
  };
  return [...workshops].sort((a, b) => rank(a) - rank(b));
}
