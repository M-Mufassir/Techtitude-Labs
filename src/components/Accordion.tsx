import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "../lib/utils";

/** `outline` draws white bordered rows instead of the filled ones. */
export default function Accordion({ items, outline }: { items: { title: string; content: string }[]; outline?: boolean }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const id = useId();

  return (
    <div className="flex w-full flex-col gap-3">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={item.title} className={cn("rounded-2xl transition-colors", outline ? "border border-line bg-white shadow-sm" : isOpen ? "bg-ice" : "bg-tile")}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${id}-${index}`}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left text-lg font-semibold text-night"
              >
                {item.title}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-brand">
                  {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                </span>
              </button>
            </h3>
            {/* grid-rows trick: animates to the content's natural height without measuring it */}
            <div id={`${id}-${index}`} inert={!isOpen} className={cn("grid transition-[grid-template-rows] duration-300 ease-out", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <div className="overflow-hidden">
                <p className="px-5 pb-5 leading-relaxed text-soft">{item.content}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
