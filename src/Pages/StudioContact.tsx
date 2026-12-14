/* Development contact page, the same layout as the academy one: a deep purple welcome card, one-tap contact cards, a form with the subject picked from large buttons, then questions. */
import { type FormEvent, type ReactNode, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Clock } from "lucide-react";
import { CodeIcon, LocationIcon, MailIcon, MaintenanceIcon, PartnershipIcon, PhoneIcon, ProjectIcon, WhatsappIcon } from "../components/ContactIcons";
import Accordion from "../components/Accordion";
import Reveal from "../components/Reveal";
import ThankYouDialog from "../components/ThankYouDialog";
import { heroHeight } from "../components/academy";
import { StudioBanner, studioLilacBand } from "../components/studio";
import WhatsAppButton from "../components/WhatsAppButton";
import { contactStudioBudgets, contactStudioStacks, contactStudioTimelines, studioFaqs } from "../data/content";
import { useBlock, useSiteConfig } from "../lib/api";
import { sendContact } from "../lib/contact";
import { cn } from "../lib/utils";
import { usePhotos } from "../data/photos";

const subjects = [
  { label: "New Project", text: "Build a website, app or system", icon: ProjectIcon },
  { label: "Support & Maintenance", text: "Fix or improve what you have", icon: MaintenanceIcon },
  { label: "Partnerships", text: "Work together with us", icon: PartnershipIcon },
];

const facts = [
  { title: "Web & AI", text: "What we build", icon: CodeIcon },
  { title: "WhatsApp", text: "Quick questions", icon: WhatsappIcon },
  { title: "Thihariya", text: "Our office", icon: LocationIcon },
];

function Select({ id, label, children, ...props }: { id: string; label: string; children: ReactNode } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <select id={id} {...props} className="field cursor-pointer appearance-none pr-10">{children}</select>
        <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-soft" />
      </div>
    </div>
  );
}

export default function StudioContact() {
  const photo = usePhotos("studioContactImages");
  const { siteConfig } = useSiteConfig();
  const faqs = useBlock("studioFaqs", studioFaqs);
  const [subject, setSubject] = useState(subjects[0].label);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const project = subject === subjects[0].label;

  function toForm() {
    formRef.current?.scrollIntoView({ block: "center" });
    formRef.current?.querySelector("input")?.focus({ preventScroll: true });
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError("");
    const form = e.currentTarget;
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? "");
    const name = text("name");
    const email = text("email");
    const error = await sendContact({
      formType: "studio",
      subject: `Development ${subject}: ${text("company") || name}`,
      senderName: name,
      senderEmail: email,
      formData: {
        inquiry: subject,
        name,
        email,
        ...(project && {
          phone: text("phone"),
          company: text("company") || "N/A",
          budget: text("budget"),
          timeline: text("timeline"),
          stacks: data.getAll("stack").join(", ") || "Not specified",
        }),
        message: text("message"),
      },
    });
    if (error) setError(error);
    else {
      form.reset();
      setSent(true);
    }
    setSending(false);
  }

  const channels = [
    { title: "WhatsApp", text: "Message us", icon: WhatsappIcon, href: siteConfig.whatsapp.href, external: true },
    { title: "Call Us", text: siteConfig.phone, icon: PhoneIcon, href: siteConfig.phoneHref },
    { title: "Email Us", text: siteConfig.email, icon: MailIcon, href: `mailto:${siteConfig.email}` },
    { title: "Visit Our Office", text: "Thihariya, Sri Lanka", icon: LocationIcon },
  ];

  return (
    <>
      <section className={cn("bg-white pb-10 pt-24", heroHeight)}>
        <div className="wrap">
          <div className="grid items-center gap-8 rounded-[2rem] bg-deep p-6 pb-16 text-white sm:p-10 sm:pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:px-14 lg:pb-20 lg:pt-12">
            <div>
              <h1 className="rise font-display text-[2.6rem] font-bold leading-[1.12] tracking-tight sm:text-6xl">
                Tell Us What
                <br />
                <span className="text-[#d3a8ff]">You Want to Build</span>
              </h1>
              <p className="rise mt-5 max-w-lg text-lg leading-relaxed text-white/80 [animation-delay:0.08s]">
                Have a product idea, a system that needs support, or a partnership in mind? Send us the details and we will plan the next step with you.
              </p>
              <button type="button" onClick={toForm} className="rise mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-7 font-semibold text-brand transition-colors [animation-delay:0.16s] hover:bg-ice">
                Send a Message <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="rise mx-auto w-full max-w-md rounded-3xl bg-white p-4 [animation-delay:0.12s]">
              <div className="relative [container-type:inline-size]">
                <img src={photo.hero} alt="A smiling developer with a headset working at her desk" width={702} height={648} className="w-full" />
                <div className="absolute left-0 top-[1%] flex h-[13.5%] min-w-[34.5%] items-center gap-[2.2cqw] rounded-[3cqw] border border-line bg-white px-[2.6cqw] shadow-lg shadow-deep/15">
                  <span aria-hidden="true" className="grid size-[7.5cqw] shrink-0 place-items-center rounded-[2cqw] bg-ice text-brand"><Clock className="size-[4.6cqw]" /></span>
                  <p className="whitespace-nowrap text-[length:max(3.1cqw,11px)] leading-snug">
                    <span className="block font-bold text-night">Quick response</span>
                    <span className="block text-soft">within 24h</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* One-tap contact cards, overlapping the foot of the purple card. */}
          <ul className="relative -mt-10 grid gap-3 px-3 sm:grid-cols-2 sm:px-6 xl:grid-cols-[1fr_1fr_1.35fr_1fr]">
            {channels.map(({ title, text, icon: ChannelIcon, href, external }) => {
              const content = (
                <>
                  <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ice text-brand transition-colors group-hover:bg-brand group-hover:text-white"><ChannelIcon size={21} /></span>
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    <span className="block font-bold text-night">{title}</span>
                    <span className="block text-sm text-soft">{text}</span>
                  </span>
                </>
              );
              const card = "flex h-full items-center gap-3 rounded-2xl border border-line bg-white p-4 shadow-lg shadow-deep/10";
              return (
                <li key={title}>
                  {href ? (
                    <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })} className={cn(card, "group transition-transform hover:-translate-y-1")}>{content}</a>
                  ) : (
                    <div className={card}>{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="bg-white pb-14 pt-6 md:pb-20">
        <div className="wrap grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <Reveal className="flex flex-col">
            <h2 className="font-display text-4xl font-bold leading-[1.15] tracking-tight">How can we help?</h2>
            <p className="mt-3 text-soft">Pick one, then fill in the form.</p>
            <fieldset className="mt-6 flex flex-col gap-3">
              <legend className="sr-only">Subject</legend>
              {subjects.map(({ label, text, icon: SubjectIcon }) => (
                <label key={label} className="group flex cursor-pointer items-center gap-4 rounded-2xl bg-[#f3edfa] p-4 transition-colors hover:bg-ice has-[:checked]:bg-deep has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand has-[:focus-visible]:ring-offset-2">
                  <input
                    type="radio"
                    name="subject"
                    value={label}
                    checked={subject === label}
                    onChange={() => { setSubject(label); setError(""); }}
                    className="sr-only"
                  />
                  <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white text-brand group-has-[:checked]:bg-brand group-has-[:checked]:text-white"><SubjectIcon size={26} /></span>
                  <span>
                    <span className="block font-bold">{label}</span>
                    <span className="block text-sm text-soft group-has-[:checked]:text-white/75">{text}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            {/* Fills the column down to the foot of the form. */}
            <ul className="mt-6 flex flex-1 flex-col divide-y divide-line rounded-2xl border border-line px-4">
              {facts.map(({ title, text, icon: FactIcon }) => (
                <li key={text} className="flex flex-1 items-center gap-4 py-4">
                  <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ice text-brand"><FactIcon size={26} /></span>
                  <span>
                    <span className="block font-bold text-deep">{title}</span>
                    <span className="block text-sm text-soft">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.12}>
            <form id="project-form" ref={formRef} onSubmit={submit} className="flex h-full scroll-mt-28 flex-col justify-center rounded-3xl bg-[#f3edfa] p-5 sm:p-8">
              <h2 className="text-2xl font-bold">Send Us a Message</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="s-name" className="label">Full Name</label>
                  <input id="s-name" name="name" required autoComplete="name" placeholder="Full Name" className="field" />
                </div>
                <div>
                  <label htmlFor="s-email" className="label">Email Address</label>
                  <input id="s-email" name="email" type="email" required autoComplete="email" placeholder="Email Address" className="field" />
                </div>
                {/* Scoping details, asked only for a new project. */}
                {project && (
                  <>
                    <div>
                      <label htmlFor="s-phone" className="label">Phone Number</label>
                      <input id="s-phone" name="phone" type="tel" required autoComplete="tel" placeholder="+94 7X XXX XXXX" className="field" />
                    </div>
                    <div>
                      <label htmlFor="s-company" className="label">Company / Organization (optional)</label>
                      <input id="s-company" name="company" autoComplete="organization" placeholder="Company name" className="field" />
                    </div>
                    <Select id="s-budget" name="budget" label="Estimated Budget" required defaultValue="">
                      <option value="" disabled>Choose a range</option>
                      {contactStudioBudgets.map((b) => <option key={b}>{b}</option>)}
                    </Select>
                    <Select id="s-timeline" name="timeline" label="Target Timeline" required defaultValue="">
                      <option value="" disabled>Choose a timeline</option>
                      {contactStudioTimelines.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </Select>
                    <fieldset className="sm:col-span-2">
                      <legend className="label mb-2 block">What do you need? (optional)</legend>
                      <div className="flex flex-wrap gap-2">
                        {contactStudioStacks.map((need) => (
                          <label key={need} className="relative cursor-pointer">
                            <input type="checkbox" name="stack" value={need} className="peer sr-only" />
                            <span className="block rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium text-soft transition-colors peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-azure">
                              {need}
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </>
                )}
                <div className="sm:col-span-2">
                  <label htmlFor="s-message" className="label">{project ? "Project Details" : "Message"}</label>
                  <textarea id="s-message" name="message" rows={3} required placeholder={project ? "What problem should your product solve?" : "Tell us how we can help you."} className="field resize-y" />
                </div>
                {error && (
                  <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 sm:col-span-2">
                    {error}
                  </p>
                )}
                <button type="submit" disabled={sending} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-8 font-semibold text-white transition-colors hover:bg-royal disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2">
                  {sending ? "Sending..." : "Send Message"} <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
            </form>
          </Reveal>
          {sent && <ThankYouDialog onClose={() => setSent(false)} />}
        </div>
      </section>

      {faqs.length > 0 && (
        <section className={studioLilacBand}>
          <div className="wrap grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
            <Reveal>
              <h2 className="font-display text-4xl font-bold leading-[1.15] tracking-tight sm:text-5xl">Frequently Asked Questions</h2>
              <p className="mt-4 max-w-sm text-soft">Quick answers about starting a project, building it, and support.</p>
            </Reveal>
            <Accordion outline items={faqs} />
          </div>
        </section>
      )}

      <div className="bg-white">
        <StudioBanner title="Ready to start your project?" text="Send us your idea and we will help you turn it into a product." to="/studio/contact#project-form" />
      </div>
      <WhatsAppButton />
    </>
  );
}
