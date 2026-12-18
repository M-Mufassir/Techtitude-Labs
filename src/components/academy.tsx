/* Building blocks of the academy look, shared by the academy pages. */
import { useSide } from "../lib/side";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import Reveal from "./Reveal";
import { cn } from "../lib/utils";
import arrowIcon from "../assets/academy/icons/arrow.webp";
import banner from "../assets/academy/cta.webp";
import bannerWide from "../assets/academy/cta-wide.webp";
import { usePhotos } from "../data/photos";

export interface Review {
  name: string;
  role: string;
  text: string;
  rating?: number;
  photo?: string;
}

/* Cool blue-white palette while an academy page is open, including the shared navigation and footer. */
// eslint-disable-next-line react-refresh/only-export-components
export function useAcademyTheme() {
  useEffect(() => {
    document.documentElement.dataset.theme = "academy";
    return () => { delete document.documentElement.dataset.theme; };
  }, []);
}

/* One hero height for every academy page from lg up: one screen tall, between 44rem and 50rem. Phones and tablets stack, so they keep their own height. */
export const heroHeight = "lg:flex lg:min-h-[clamp(44rem,100svh,50rem)] lg:flex-col lg:justify-center lg:pb-5 lg:pt-24";

/* Page bands: each sets its tile colour and corner cut-out colour. Neighbouring sections never share one. */
// eslint-disable-next-line react-refresh/only-export-components
export const whiteBand = "bg-white py-14 md:py-20 [--color-tile:#eef4ff] [--notch:#fff]";
// eslint-disable-next-line react-refresh/only-export-components
export const blueBand = "bg-[#e1ecff] py-14 md:py-20 [--color-tile:#fff] [--notch:#e1ecff]";
// eslint-disable-next-line react-refresh/only-export-components
export const navyBand = "bg-[#0a1a4a] py-14 md:py-20 [--color-tile:#fff] [--notch:#0a1a4a]";

/* Decorative, so always hidden from screen readers. */
export function Icon({ src, className }: { src: string; className?: string }) {
  return <img src={src} alt="" aria-hidden="true" className={cn("pointer-events-none object-contain", className)} />;
}

/* A link when given `to`, a button when given `onClick`. */
export function ArrowNotch({ to = "", label, top, small, onClick, icon }: { to?: string; label: string; top?: boolean; small?: boolean; onClick?: () => void; icon?: ReactNode }) {
  const circle = cn("group grid place-items-center rounded-full bg-tile text-brand transition-colors hover:bg-brand hover:text-white", small ? "h-14 w-14" : "h-[4.75rem] w-[4.75rem]");
  const arrow = icon ?? <Icon src={arrowIcon} className={cn(small ? "h-5 w-5" : "h-6 w-6", "transition group-hover:rotate-45 group-hover:brightness-0 group-hover:invert")} />;

  return (
    <span className={cn("notch", small ? "!h-16 !w-16" : "!h-[5.5rem] !w-[5.5rem]", top && "notch-tr")}>
      {onClick ? (
        <button type="button" onClick={onClick} aria-label={label} className={circle}>{arrow}</button>
      ) : to.startsWith("http") ? (
        <a href={to} target="_blank" rel="noopener noreferrer" aria-label={label} className={circle}>{arrow}</a>
      ) : (
        <Link to={to} aria-label={label} className={circle}>{arrow}</Link>
      )}
    </span>
  );
}

export function SectionHead({ title, lead, doodle, className }: { title: ReactNode; lead: ReactNode; doodle?: ReactNode; className?: string }) {
  return (
    <Reveal className={cn("relative mb-10 grid gap-5 md:mb-14 lg:grid-cols-2 lg:gap-16", className)}>
      <h2 className="max-w-lg font-display text-4xl font-bold leading-[1.15] tracking-tight sm:text-[3.4rem]">{title}</h2>
      <p className="max-w-md leading-relaxed text-soft lg:justify-self-end lg:pt-2">{lead}</p>
      {doodle}
    </Reveal>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="grid h-full grid-cols-[7rem_1fr] grid-rows-[auto_1fr] gap-x-3 lg:grid-cols-[7.5rem_1fr]">
      <div className="mb-3 aspect-[11/10] overflow-hidden rounded-2xl bg-tile">
        {review.photo ? (
          <img
            src={review.photo}
            alt=""
            className={cn(
              "h-full w-full object-cover object-top",
              !(review.photo.startsWith("/uploads/") || review.photo.startsWith("http")) && "pt-2",
            )}
          />
        ) : (
          <span aria-hidden="true" className="grid h-full w-full place-items-center font-display text-4xl font-bold text-brand">{review.name.charAt(0)}</span>
        )}
      </div>
      {/* The ::before rounds the inside corner where this tile meets the quote tile. */}
      <div className="relative rounded-t-2xl bg-tile px-4 pt-4 before:absolute before:bottom-0 before:right-[calc(100%-1px)] before:h-4 before:w-[17px] before:bg-[radial-gradient(circle_at_0_0,transparent_1rem,var(--color-tile)_calc(1rem+0.5px))] before:content-['']">
        <p className="font-semibold">{review.name}</p>
        <p className="mt-1 text-sm text-soft">{review.role}</p>
        {review.rating && (
          <p aria-label={`Rating: ${review.rating} out of 5`} role="img" className="mt-2 flex gap-0.5">
            {Array.from({ length: review.rating }, (_, s) => <Star key={s} size={17} className="fill-[#ffc21f] text-[#ffc21f]" />)}
          </p>
        )}
      </div>
      <blockquote className="col-span-2 rounded-2xl rounded-tr-none bg-tile p-6 text-[15px] leading-relaxed text-soft">{review.text}</blockquote>
    </div>
  );
}

/* Scrolls by itself; pauses on hover. Reduced motion gets a still row to swipe or scroll. `children` is the section heading. */
export function ReviewStrip({ reviews, children, className }: { reviews: Review[]; children: ReactNode; className?: string }) {
  if (reviews.length === 0) return null;
  /* A short list is repeated so that one pass of the strip is still wider than a large screen. */
  const reviewRun = Array.from({ length: Math.ceil(6 / reviews.length) }, () => reviews).flat();

  return (
    <section className={cn("pt-14 md:pt-16", className)}>
      <div className="wrap">{children}</div>
      <div className="mask-edges overflow-hidden motion-reduce:overflow-x-auto motion-reduce:![mask-image:none]">
        {/* The list is rendered twice so the loop has no seam; screen readers only get the first of each review. */}
        <div className={cn("flex w-max hover:![animation-play-state:paused] motion-reduce:![animation:none]")} style={{ animation: `marquee ${reviewRun.length * 8}s linear infinite` }}>
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 || undefined} className={cn("flex gap-5 pr-5", copy === 1 && "motion-reduce:hidden")}>
              {reviewRun.map((review, i) => (
                <li key={i} aria-hidden={i >= reviews.length || undefined} className={cn("w-[min(84vw,24.5rem)] shrink-0", i >= reviews.length && "motion-reduce:hidden")}>
                  <ReviewCard review={review} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GetInTouch({ title = "Join our community of young innovators", lead = "Secure your seat in our upcoming batches." }: { title?: string; lead?: string }) {
  const { contact } = useSide();
  return (
    <section className="py-20 md:py-24">
      <div className="wrap">
        {/* The artwork carries the photo, panel, star and arrow tile. Desktop uses a wider, shallower cut; phones show the left half, with the text below. */}
        <Reveal className="relative">
          <div className="h-60 overflow-hidden rounded-t-3xl md:h-auto md:overflow-visible md:rounded-none">
            <picture>
              <source media="(min-width: 1024px)" srcSet={bannerWide} width={1854} height={585} />
              <img src={banner} alt="A smiling schoolgirl with a red backpack peeking from behind the panel" width={1399} height={585} loading="lazy" className="h-64 w-full object-cover object-left-top md:h-auto" />
            </picture>
          </div>
          <div className="rounded-b-3xl bg-[#0d2467] px-7 pb-10 pt-8 text-white md:absolute md:inset-y-0 md:left-[39%] md:right-[18%] lg:left-[30%] lg:right-[16%] md:flex md:flex-col md:justify-center md:bg-transparent md:p-0">
            <p className="text-2xl font-medium text-accent-glow lg:text-3xl">Get in Touch</p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-[1.15] md:text-[1.7rem] lg:mt-5 lg:text-4xl lg:max-w-[27rem] xl:text-[2.6rem]">{title}</h2>
            <p className="mt-3 max-w-md leading-relaxed text-white/80 lg:mt-5">{lead}</p>
            <Link to={contact} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-azure px-6 py-3 text-sm font-semibold text-white md:hidden">
              Contact us <Icon src={arrowIcon} className="h-3.5 w-3.5 brightness-0 invert" />
            </Link>
          </div>
          {/* Clickable area over the arrow tile drawn in the artwork. */}
          <Link to={contact} aria-label="Contact us about enrolling" className="absolute left-[86.35%] top-0 hidden h-[29.7%] w-[13.65%] rounded-2xl transition-colors hover:bg-white/20 md:block lg:left-[89.7%] lg:w-[10.3%] lg:rounded-3xl" />
        </Reveal>
      </div>
    </section>
  );
}

/* The artwork (R-10.jpeg unless a page passes its own of the same layout) has no text. From md up the text sits on it, sized to its width; phones show its right end with the text below. */
export function Banner({
  title = "Join our community of young innovators",
  lead = "Secure your seat in our upcoming batches.",
  art,
  alt = "A smiling schoolgirl with a red backpack holding notebooks",
  compact,
  className,
}: { title?: string; lead?: string; art?: string; alt?: string; compact?: boolean; className?: string }) {
  const { contact } = useSide();
  const shared = usePhotos("academyBannerImages");
  return (
    <section className={cn(compact ? "py-10 md:py-12" : "py-20 md:py-24", className)}>
      <div className="wrap">
        <Reveal className="relative [container-type:inline-size]">
          <img src={art ?? shared.banner} alt={alt} width={1522} height={290} loading="lazy" className="h-44 w-full rounded-t-3xl object-cover object-right md:h-auto md:rounded-none" />
          <div className="relative -mt-5 rounded-b-3xl bg-[#1135b8] px-7 pb-10 pt-7 text-white md:absolute md:mt-0 md:bottom-0 md:left-[27%] md:right-[27%] md:top-[13%] md:flex md:flex-col md:justify-center md:bg-transparent md:p-0">
            <p className="font-medium text-[#3fd0ee] md:text-[length:max(1.45cqw,12px)]">Get in Touch</p>
            <h2 className="mt-2 font-display text-3xl font-bold leading-tight md:mt-[0.5cqw] md:text-[length:max(2.45cqw,17px)]">{title}</h2>
            <p className="mt-3 leading-relaxed text-white/85 md:mt-[0.7cqw] md:text-[length:max(1.3cqw,12px)]">{lead}</p>
            <Link to={contact} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-royal md:hidden">
              Contact us
            </Link>
          </div>
          {/* Over the arrow tile drawn in the artwork. */}
          <Link to={contact} aria-label="Contact us about enrolling" className="absolute left-0 top-[13%] hidden h-[37%] w-[7.5%] rounded-2xl transition-colors hover:bg-white/20 md:block" />
        </Reveal>
      </div>
    </section>
  );
}
