import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import Reveal from "../components/Reveal";
import { StudioBanner, StudioIcon, TwoTone } from "../components/studio";
import { Button, Chip, PageHero, Section } from "../components/ui";
import { Icon } from "../lib/icons";
import { processDomains, processSteps as defaultSteps } from "../data/content";
import { styled, useBlock } from "../lib/api";
import { cn } from "../lib/utils";

export default function Process() {
  const [openId, setOpenId] = useState<string | null>(null);
  const steps = styled(useBlock("processSteps", defaultSteps), defaultSteps);

  return (
    <>
      <PageHero
        eyebrow="Our Methodology"
        title={<>The Blueprint to <span className="hl">Execution.</span></>}
        lead="One disciplined process, applied across everything we build — software, web and mobile products, AI systems, or hardware. Here's how we take an idea from scope to shipped."
        actions={<Button to="/studio/contact" arrow>Start Your Build</Button>}
      />

      <Section tone="tint">
        <ol className="mx-auto flex max-w-4xl flex-col gap-5">
          {steps.map((step) => {
            const isOpen = openId === step.id;
            return (
              <li key={step.id}>
                <Reveal>
                  <article className={cn("card overflow-hidden", isOpen && "border-brand/40")}>
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : step.id)} className="flex w-full gap-5 p-6 text-left md:p-8">
                      <span className="hidden h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white sm:grid">
                        <StudioIcon name={step.icon} className="h-11 w-11" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="text-sm font-semibold uppercase tracking-widest text-brand">Step {step.id}</span>
                        <span className="mt-1 block text-2xl font-semibold"><TwoTone text={step.title} /></span>
                        <span className="mt-3 block leading-relaxed text-soft">{step.desc}</span>
                        <span className="mt-4 flex flex-wrap gap-2">
                          {step.domains.map((d) => (
                            <Chip key={d}><Icon name={processDomains[d].icon} size={14} className="mr-1.5" />{processDomains[d].label}</Chip>
                          ))}
                        </span>
                      </span>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-brand">
                        {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                      </span>
                    </button>
                    <div inert={!isOpen} className={cn("grid transition-[grid-template-rows] duration-300", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                      <div className="overflow-hidden">
                        <div className="border-t border-line bg-paper p-6 md:px-8">
                          <p className="leading-relaxed text-soft">{step.detail}</p>
                          <h4 className="mb-3 mt-5 text-sm font-semibold uppercase tracking-widest text-brand">Deliverables</h4>
                          <ul className="grid gap-2 sm:grid-cols-3">
                            {step.deliverables.map((d) => <li key={d} className="rounded-xl border border-line bg-white p-3 text-sm font-medium">{d}</li>)}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </Section>

      <StudioBanner />
    </>
  );
}
