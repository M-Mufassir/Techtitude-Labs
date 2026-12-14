/* Pop-up shown after a contact form is sent. Escape, the button or a click outside closes it. */
import { useEffect, useRef } from "react";
import { Check } from "lucide-react";

export default function ThankYouDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="thank-you-title" className="m-auto w-[min(100%-2rem,26rem)] rounded-3xl bg-white p-0 text-center text-night backdrop:bg-night/70">
      <div className="flex flex-col items-center p-8">
        <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><Check size={34} strokeWidth={3} /></span>
        <h2 id="thank-you-title" className="mt-5 font-display text-3xl font-bold tracking-tight">Thank you!</h2>
        <p className="mt-2 leading-relaxed text-soft">Your message has been sent. We will get back to you soon.</p>
        <button type="button" onClick={onClose} className="mt-6 min-h-12 w-full rounded-xl bg-brand px-8 font-semibold text-white transition-colors hover:bg-royal">
          Close
        </button>
      </div>
    </dialog>
  );
}
