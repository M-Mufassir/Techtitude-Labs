import { LinkedinIcon } from "./ContactIcons";
import Reveal from "./Reveal";
import { ArrowNotch } from "./academy";
import { useTeam } from "../lib/api";
import { teamMembersImages } from "../assets/images";
import { cn } from "../lib/utils";

// The founder leads, however the list is ordered.
const isFounder = (role: string) => /^founder\b/i.test(role);

type Member = ReturnType<typeof useTeam>[number] & { image: string };

export default function TeamShowcase() {
  // Photos uploaded in the dashboard win; otherwise the bundled cut-out for that position in the list.
  const members: Member[] = useTeam()
    .map((m, i) => ({ ...m, image: m.photoUrl || (i < 4 ? teamMembersImages[`image-${i + 1}` as keyof typeof teamMembersImages] : "") }))
    .sort((a, b) => Number(isFounder(b.role)) - Number(isFounder(a.role)));

  return (
    <ul className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {members.map((m, i) => (
        <li key={m.id} className="w-full max-w-sm justify-self-center sm:max-w-none">
          <Reveal delay={i * 0.07} className="h-full">
            <MemberCard m={m} />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

/* Same tile as the Academy "Explore" cards, with LinkedIn in the corner notch. */
function MemberCard({ m }: { m: Member }) {
  const linkedin = m.social?.linkedin;
  return (
    <article className="relative flex h-full flex-col rounded-3xl bg-tile p-3 pb-5">
      {/* The box follows the photo's shape, and any trimming comes off the bottom, never the head. */}
      <div className="relative flex aspect-[15/16] max-h-[26rem] items-end justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-brand to-deep">
        <Photo m={m} className={cn("h-[94%] w-full", m.photoUrl ? "object-cover object-top" : "object-contain object-bottom")} />
      </div>
      <p className="mt-5 pl-2 text-sm font-semibold text-brand">{m.role}</p>
      <h3 className="mt-1 pl-2 text-lg font-semibold leading-snug">{m.name}</h3>
      <p className="mt-2 min-h-12 pl-2 pr-16 text-sm leading-relaxed text-soft">{m.qualification}</p>
      {linkedin && linkedin !== "#" && <ArrowNotch small to={linkedin} label={`${m.name} on LinkedIn`} icon={<LinkedinIcon size={20} />} />}
    </article>
  );
}

function Photo({ m, className }: { m: Member; className: string }) {
  if (m.image) return <img src={m.image} alt={`${m.name}, ${m.role}`} loading="lazy" className={className} />;
  return (
    <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-4xl font-bold text-white">
      {m.name.split(" ").map((w) => w[0]).join("")}
    </span>
  );
}
