/* Development "Our Stack" page. Layout and wording follow the Our Stack mockup. */
import { Code2 } from "lucide-react";
import { FaAws } from "react-icons/fa6";
import { SiDocker, SiFlutter, SiGo, SiGraphql, SiNextdotjs, SiNodedotjs, SiPostgresql, SiPython, SiReact, SiRedis, SiTailwindcss, SiTypescript, SiVuedotjs } from "react-icons/si";
import Reveal from "../components/Reveal";
import { StudioBanner, StudioFigures, StudioHero, StudioIcon, studioLilacBand, studioWhiteBand } from "../components/studio";
import { servicesPage, stackPage, stackTools } from "../data/content";
import { useBlock } from "../lib/api";
import { cn } from "../lib/utils";
import { usePhotos } from "../data/photos";
import { useNumbers } from "../data/numbers";
/* The supplied artwork, with the plain background made transparent. */

/* Logo and brand colour by the start of the tool's name; other names get a code symbol. */
const logos = [
  ["react", SiReact, "#149eca"], ["next", SiNextdotjs, "#000000"], ["typescript", SiTypescript, "#3178c6"],
  ["tailwind", SiTailwindcss, "#06a5c2"], ["vue", SiVuedotjs, "#35a372"], ["node", SiNodedotjs, "#4f8f3f"],
  ["python", SiPython, "#3776ab"], ["go", SiGo, "#0092bd"], ["graphql", SiGraphql, "#e10098"],
  ["aws", FaAws, "#e8870e"], ["docker", SiDocker, "#1d84d6"], ["postgres", SiPostgresql, "#31648c"],
  ["redis", SiRedis, "#d82c20"], ["flutter", SiFlutter, "#027dfd"],
] as const;

const statIcons = ["tools", "timer", "cloudServer"];

/* Tile positions on the blank artwork. */
const places = [
  "md:left-[23.5%] md:top-[14.6%] md:h-[39.1%] md:w-[22.1%]",
  "md:left-[69.4%] md:top-[14.6%] md:h-[39.1%] md:w-[30.6%]",
  "md:left-[16.2%] md:top-[60.7%] md:h-[39.2%] md:w-[22%]",
  "md:left-[73.5%] md:top-[60.7%] md:h-[39.2%] md:w-[26.5%]",
];

function Tools() {
  const tools = useBlock("stackTools", stackTools);
  const groups = [...new Set(tools.map((t) => t.group))];

  return (
    <section className={studioLilacBand}>
      <div className="wrap">
        <Reveal>
          <h2 className="font-display text-3xl font-bold leading-[1.15] tracking-tight sm:text-[2.6rem]">Our Core Technology Stack</h2>
          <p className="mt-3 leading-relaxed text-soft">The battle-tested tools and frameworks our engineering teams use every day.</p>
        </Reveal>
        {groups.map((group) => {
          const list = tools.filter((t) => t.group === group);
          return (
            <Reveal key={group} className="mt-10">
              <h3 className="mb-4 text-xl font-bold sm:text-2xl">{group}</h3>
              <ul className={cn("grid grid-cols-2 gap-4 sm:grid-cols-3", list.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-5")}>
                {list.map((tool) => {
                  const match = logos.find(([start]) => tool.name.toLowerCase().startsWith(start));
                  const Logo = match?.[1] ?? Code2;
                  const color = match?.[2] ?? "var(--color-brand)";
                  return (
                    <li key={tool.name} className="card p-5">
                      <Logo aria-hidden="true" className="h-9 w-9" style={{ color }} />
                      <h4 className="mt-4 font-bold leading-tight">{tool.name}</h4>
                      <p className="mt-1.5 text-sm leading-snug text-soft">{tool.desc}</p>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export default function Stack() {
  const photo = usePhotos("stackImages");
  const { hero } = stackPage;
  const figures = useNumbers("studioNumbers", "stackWhy");
  const [rating] = useNumbers("studioNumbers", "stackRating");
  const stats = useNumbers("studioNumbers", "stackTop").map((s, i) => ({ ...s, icon: <StudioIcon name={statIcons[i]} className="h-12 w-12" /> }));

  return (
    <>
      <StudioHero
        title={hero.title}
        lead={hero.lead}
        primaryCta={hero.primaryCta}
        secondaryCta={hero.secondaryCta}
        stats={stats}
        note={rating}
        art={{ src: photo.hero, alt: "A developer with glasses and headphones, holding a laptop", width: 891, height: 759 }}
      />
      <Tools />
      <StudioFigures
        title="Why Our Architecture Scales"
        art={{ src: photo.mosaic, alt: "A smiling engineer holding a tablet", width: 1594, height: 412 }}
        figures={figures}
        places={places}
        split="lg:grid-cols-[0.26fr_0.74fr]"
        className={studioWhiteBand}
      />
      <div className="bg-[#ece2f9]">
        <StudioBanner {...servicesPage.banner} />
      </div>
    </>
  );
}
