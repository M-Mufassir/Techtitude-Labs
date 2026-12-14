import { teamMembersImages } from "../assets/images";

// Cut-out portraits, back row first so the front row overlaps it.
const people = [
  { src: teamMembersImages["image-4"], className: "bottom-[29%] left-[13%] w-[38%]" },
  { src: teamMembersImages["image-5"], className: "bottom-[29%] right-[13%] w-[38%]" },
  { src: teamMembersImages["image-2"], className: "bottom-0 left-0 w-[41%]" },
  { src: teamMembersImages["image-3"], className: "bottom-0 right-0 w-[41%]" },
  { src: teamMembersImages["image-1"], className: "bottom-0 left-[26%] w-[48%]" },
];

/** The five people behind the company on two blocks. The parent must be a relative square. */
export default function Crew() {
  return (
    <>
      <div aria-hidden="true" className="absolute left-0 top-[46%] h-[25%] w-full rounded-3xl bg-royal" />
      <div aria-hidden="true" className="absolute bottom-0 left-0 h-[27%] w-full rounded-3xl bg-royal" />
      <div role="img" aria-label="The TechTitude Labs team">
        {people.map((person) => (
          <img key={person.src} src={person.src} alt="" className={`absolute ${person.className}`} />
        ))}
      </div>
    </>
  );
}
