import { useSide } from "../lib/side";
import { ArrowUpRight, Clock, MapPin, User, Users } from "lucide-react";
import Reveal from "./Reveal";
import { Button, Chip } from "./ui";
import type { Workshop } from "../lib/api";
import { signupLink, statusOf } from "../lib/workshops";
import { cn } from "../lib/utils";

export default function WorkshopCards({ workshops }: { workshops: Workshop[] }) {
  const { contact } = useSide();
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {workshops.map((ws, i) => {
        const status = statusOf(ws);
        const link = signupLink(ws);
        const [month, day, year] = ws.date.replace(",", "").split(" ");
        return (
          <li key={ws.id}>
            <Reveal delay={(i % 2) * 0.08} className="h-full">
              <article className="card card-lift flex h-full flex-col gap-5 p-5 sm:flex-row sm:p-6">
                <div className="flex shrink-0 items-center gap-3 sm:w-24 sm:flex-col sm:justify-center sm:gap-0 sm:self-start sm:rounded-2xl sm:bg-royal sm:py-5 sm:text-white">
                  <span className="text-sm font-semibold uppercase tracking-wider">{month}</span>
                  <span className="text-3xl font-bold leading-none sm:my-1 sm:text-4xl">{day}</span>
                  <span className="text-sm opacity-80">{year}</span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex flex-wrap gap-2">
                    <span className={cn("rounded-lg px-3 py-1 text-sm font-semibold", status === "Registration Open" ? "bg-ice text-brand" : "bg-white text-soft")}>{status}</span>
                    {ws.tag && <Chip>{ws.tag}</Chip>}
                  </div>
                  <h3 className="mt-3 text-xl font-bold leading-snug">{ws.title}</h3>
                  <p className="mt-2 leading-relaxed text-soft">{ws.description}</p>
                  <ul className="mt-4 grid gap-2 text-sm text-soft">
                    <li className="flex items-center gap-2"><Clock size={15} className="shrink-0 text-brand" />{ws.time}</li>
                    <li className="flex items-center gap-2"><MapPin size={15} className="shrink-0 text-brand" />{ws.location}</li>
                    {ws.instructor && <li className="flex items-center gap-2"><User size={15} className="shrink-0 text-brand" />{ws.instructor.replace("Instructor - ", "")}</li>}
                    {ws.capacity && <li className="flex items-center gap-2"><Users size={15} className="shrink-0 text-brand" />{ws.capacity}</li>}
                  </ul>
                  {status !== "Completed" && (
                    <div className="mt-5">
                      {link ? (
                        <Button href={link}>Register <ArrowUpRight size={16} /></Button>
                      ) : (
                        <Button to={contact} variant="outline">{status === "Registration Open" ? "Ask about registration" : "Contact us"}</Button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
