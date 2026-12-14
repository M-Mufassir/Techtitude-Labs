/* About page for the Development Studio side. */
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Reveal from "../components/Reveal";
import { Button } from "../components/ui";
import { StudioBanner, StudioHero, StudioIcon, StudioTile, studioLilacBand, studioWhiteBand } from "../components/studio";
import { studioAboutPage, studioValues } from "../data/content";
import { useBlock } from "../lib/api";
import TeamShowcase from "../components/TeamShowcase";
import { cn } from "../lib/utils";
import { usePhotos } from "../data/photos";
import { useNumbers } from "../data/numbers";
/* The supplied artwork, with the plain background made transparent. */
/* Our own workshop photos. */

const heading = "font-display text-3xl font-bold leading-[1.15] tracking-tight sm:text-[2.6rem]";

/* In the order of the cards; the dashboard edits the wording only. */
const valueCards = [
  { icon: "code", to: "/services" },
  { icon: "branches", to: "/process" },
  { icon: "rocket", to: "/stack" },
];

const culturePhotos = [
  { slot: "culture1" as const, alt: "A Techtitude Labs workshop in a full classroom" },
  { slot: "culture2" as const, alt: "Techtitude Labs bookmarks made for students" },
  { slot: "culture3" as const, alt: "A Techtitude Labs standee at a workshop venue" },
];

function Values() {
  const values = useBlock("studioValues", studioValues);

  return (
    <section className={studioLilacBand}>
      <div className="wrap">
        <Reveal className="mb-10">
          <h2 className={cn(heading, "relative w-fit sm:pr-20")}>
            What Drives Us Every Day
            <StudioIcon name="swirl" className="absolute -top-2 right-0 hidden h-16 w-16 rotate-[25deg] sm:block" />
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-soft">Our core values guide every line of code we write and every partnership we build.</p>
        </Reveal>
        <ul className="grid gap-5 lg:grid-cols-3">
          {values.map((v, i) => {
            const { icon, to } = valueCards[i % valueCards.length];
            return (
              <li key={v.title}>
                <Reveal delay={i * 0.07} className="h-full">
                  <StudioTile title={v.title} desc={v.desc} icon={<StudioIcon name={icon} className="h-16 w-16" />} to={to} label={`${v.title}: read more`} />
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Numbers() {
  const numbers = useNumbers("studioNumbers", "aboutNumbers");
  return (
    <section className={studioWhiteBand}>
      <div className="wrap">
        <Reveal className="mb-8">
          <h2 className={cn(heading, "relative w-fit pr-14")}>
            Our Impact in Numbers
            <StudioIcon name="asterisk" className="absolute -top-4 right-0 h-10 w-10" />
          </h2>
        </Reveal>
        <dl className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {numbers.map((n, i) => (
            <Reveal key={i} delay={i * 0.07} className="h-full">
              <div className="card flex h-full flex-col-reverse justify-end gap-2 p-5 sm:p-6">
                <dt className="leading-snug text-soft">{n.label}</dt>
                <dd className="font-display text-3xl font-bold leading-none text-brand sm:text-[2.6rem]">{n.value}</dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Leadership() {
  return (
    <section id="team" className={cn("scroll-mt-24", studioLilacBand)}>
      <div className="wrap">
        <Reveal className="mb-10">
          <h2 className={heading}>Our Leadership Team</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-soft">Leading with technical vision and a passion for craftsmanship.</p>
        </Reveal>
        <TeamShowcase />
      </div>
    </section>
  );
}

function Culture() {
  const photo = usePhotos("studioAboutImages");
  return (
    <section className={studioWhiteBand}>
      <div className="wrap grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-10">
        <Reveal>
          <h2 className={heading}>Company Culture &amp; Global Team</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {studioAboutPage.culture.map((c) => (
              <li key={c} className="rounded-full bg-ice px-4 py-2 text-sm font-medium text-deep">{c}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal>
          <ul className="grid grid-cols-3 gap-3">
            {culturePhotos.map((p) => (
              <li key={p.slot}>
                <img src={photo[p.slot]} alt={p.alt} width={640} height={480} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

export default function StudioAbout() {
  const photo = usePhotos("studioAboutImages");
  const { hero, banner } = studioAboutPage;
  const stats = useNumbers("studioNumbers", "aboutTop");
  const [rating] = useNumbers("studioNumbers", "aboutRating");

  return (
    <>
      <StudioHero
        title={hero.title}
        lead={hero.lead}
        actions={
          <>
            <Button to="/studio/about#team" className="px-8">{hero.primaryCta}</Button>
            <Link to="/studio/contact" className="inline-flex items-center gap-2 py-2 font-semibold text-brand">
              {hero.secondaryCta} <ArrowUpRight size={18} />
            </Link>
          </>
        }
        stats={stats}
        art={{ src: photo.hero, alt: "A smiling developer with glasses, holding a laptop and a notepad", width: 758, height: 661 }}
        note={{ ...rating, className: "right-[5%]" }}
      />
      <Values />
      <Numbers />
      <Leadership />
      <Culture />
      <div className="bg-[#ece2f9]"><StudioBanner {...banner} /></div>
    </>
  );
}
