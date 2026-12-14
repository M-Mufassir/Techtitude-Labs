import { type FormEvent, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowUpRight, GraduationCap, Briefcase, ChevronRight } from "lucide-react";
import Reveal from "../components/Reveal";
import { motion, AnimatePresence } from "framer-motion";
import WhatsAppButton from "../components/WhatsAppButton";
import { Icon } from "../lib/icons";
import { PageHero } from "../components/ui";
import { contactAcademyGrades, contactBatchDays, contactStudioTimelines, contactStudioStacks } from "../data/content";
import { useSiteConfig } from "../lib/api";

export default function Contact() {
  const { contactChannels, socialLinks } = useSiteConfig();
  const [params] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'academy' | 'studio'>(params.get('track') === 'studio' ? 'studio' : 'academy');
  const [budget, setBudget] = useState<number>(50000);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({ type: null, message: '' });

  async function handleAcademySubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitStatus({ type: null, message: '' });
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = data.get("name");
    const email = data.get("email");
    const phone = data.get("phone");
    const location = data.get("location");
    const course = data.get("gradeSelection");
    const intake = data.get("preferredDay");
    const background = data.get("background");

    const subject = `Academy Enrollment: ${name} - ${course}`;
    const formData = { name, email, phone, location, course, intake, background };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ subject, senderEmail: email, senderName: name, formType: 'academy', formData }),
      });

      if (response.ok) {
        setSubmitStatus({ type: 'success', message: 'Your application has been sent successfully!' });
        form.reset();
      } else {
        const errorData = await response.json();
        setSubmitStatus({ type: 'error', message: errorData.error || 'Failed to send application. Please try again.' });
      }
    } catch {
      setSubmitStatus({ type: 'error', message: 'An unexpected error occurred. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleStudioSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitStatus({ type: null, message: '' });
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = data.get("name");
    const email = data.get("email");
    const phone = data.get("phone");
    const company = data.get("company");
    const timeline = data.get("timeline");
    const details = data.get("details");

    // Collect checked tech stacks
    const stacks = Array.from(form.querySelectorAll('input[name="stack"]:checked')).map(el => (el as HTMLInputElement).value).join(', ');

    const subject = `New Project Inquiry: ${company || name}`;
    const formData = { name, email, phone, company: company || "N/A", budget: `LKR ${budget}+`, timeline, stacks: stacks || "Not specified", details };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ subject, senderEmail: email, senderName: name, formType: 'studio', formData }),
      });

      if (response.ok) {
        setSubmitStatus({ type: 'success', message: 'Your inquiry has been sent successfully! We will get back to you soon.' });
        form.reset();
        setBudget(50000); // reset budget slider
      } else {
        const errorData = await response.json();
        setSubmitStatus({ type: 'error', message: errorData.error || 'Failed to send inquiry. Please try again.' });
      }
    } catch {
      setSubmitStatus({ type: 'error', message: 'An unexpected error occurred. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  }

  // Clear status when switching tabs
  const handleTabSwitch = (tab: 'academy' | 'studio') => {
    setActiveTab(tab);
    setSubmitStatus({ type: null, message: '' });
  };

  return (
    <div className="relative">
      <PageHero
        eyebrow="Contact"
        title={<>Let's build something <span className="hl">epic.</span></>}
        lead="Select your path below. Whether you're looking to master engineering or hire a team to build your next product, we're ready."
      />
      <section className="py-14 md:py-20">
        <div className="wrap grid items-start gap-10 xl:grid-cols-12">
          {/* LEFT COLUMN: INFO & TABS */}
          <Reveal className="flex flex-col gap-8 xl:col-span-5">
            {/* TAB SELECTOR */}
            <div className="flex card p-2 relative">
              <div
                className="absolute top-2 bottom-2 left-2 w-[calc(50%-0.5rem)] rounded-xl bg-ice transition-transform duration-500 ease-in-out"
                style={{ transform: activeTab === 'academy' ? 'translateX(0)' : 'translateX(100%)' }}
              />

              <button
                onClick={() => handleTabSwitch('academy')}
                className={`relative z-10 w-1/2 flex items-center justify-center gap-3 py-4 rounded-xl font-bold font-display transition-colors ${activeTab === 'academy' ? 'text-night' : 'text-soft hover:text-night'}`}
              >
                <GraduationCap size={20} className={activeTab === 'academy' ? 'text-brand' : ''} />
                Academy
              </button>

              <button
                onClick={() => handleTabSwitch('studio')}
                className={`relative z-10 w-1/2 flex items-center justify-center gap-3 py-4 rounded-xl font-bold font-display transition-colors ${activeTab === 'studio' ? 'text-night' : 'text-soft hover:text-night'}`}
              >
                <Briefcase size={20} className={activeTab === 'studio' ? 'text-royal' : ''} />
                Studio
              </button>
            </div>

            <div className="space-y-4 mt-8 xl:mt-4">
              <p className="text-sm font-semibold tracking-widest text-brand uppercase mb-4">Direct Channels</p>
              {contactChannels.map((contact) => (
                <a
                  key={contact.title}
                  href={contact.link}
                  target={contact.title === "WhatsApp" ? "_blank" : undefined}
                  className="group card card-lift flex gap-4 items-center p-4"
                >
                  <div className="h-11 w-11 shrink-0 rounded-xl bg-ice flex items-center justify-center text-brand group-hover:bg-brand group-hover:text-white transition-colors">
                    <Icon name={contact.icon} size={18} />
                  </div>
                  <div>
                    <p className="text-sm text-soft">{contact.title}</p>
                    <p className="font-semibold mt-0.5 break-all">{contact.value}</p>
                  </div>
                </a>
              ))}
            </div>

            {/* FOLLOW US SOCIAL MEDIA ICONS */}
            <div className="space-y-4 mt-8">
              <p className="text-sm font-semibold tracking-widest text-brand uppercase mb-4">Follow Us</p>
              <div className="grid grid-cols-3 gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.title}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.title}
                    className="group card card-lift flex flex-col items-center justify-center gap-2.5 p-4"
                  >
                    <div className="h-11 w-11 rounded-xl bg-ice flex items-center justify-center text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                      <Icon name={social.icon} size={20} />
                    </div>
                    <span className="text-sm font-medium text-soft">
                      {social.title}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </Reveal>

          {/* RIGHT COLUMN: DYNAMIC FORM ENGINE */}
          <Reveal delay={0.15} className="xl:col-span-7">
            <div className="card overflow-hidden rounded-3xl">

              <AnimatePresence mode="wait">
                {activeTab === 'academy' && (
                  <motion.form
                    key="academy-form"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    onSubmit={handleAcademySubmit}
                    className="p-6 md:p-10 flex flex-col gap-6"
                  >
                    <div className="mb-4">
                      <h2 className="text-2xl font-bold">Enroll in Academy</h2>
                      <p className="text-soft mt-2">Secure your seat in our upcoming batches.</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="f-name" className="label">Full Name</label>
                        <input id="f-name" name="name" required placeholder="John Doe" className="field" />
                      </div>
                      <div>
                        <label htmlFor="f-email" className="label">Email Address</label>
                        <input id="f-email" name="email" type="email" required placeholder="john@example.com" className="field" />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="f-phone" className="label">Phone Number</label>
                        <input id="f-phone" name="phone" type="tel" required placeholder="+94 7X XXX XXXX" className="field" />
                      </div>
                      <div>
                        <label htmlFor="f-location" className="label">City / Location</label>
                        <input id="f-location" name="location" required placeholder="Colombo, Sri Lanka" className="field" />
                      </div>
                    </div>

                    <div className="w-full flex flex-col sm:flex-row items-center gap-6 font-sans">

                      {/* LEFT SIDE: GRADE SELECTION DROPDOWN */}
                      <div className="w-full flex flex-col items-start group">
                        <label htmlFor="gradeSelection" className="label">
                          Select Academic Class
                        </label>
                        <div className="relative w-full">
                          <select
                            id="gradeSelection"
                            name="gradeSelection"
                            required
                            defaultValue=""
                            className="field appearance-none cursor-pointer"
                          >
                            <option value="" disabled>Choose a class...</option>
                            {contactAcademyGrades.map((grade) => (
                              <option key={grade.value} value={grade.value}>{grade.label}</option>
                            ))}
                          </select>
                          {/* Premium Custom Micro-Chevron Indicator */}
                          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-soft group-hover:text-brand transition-colors duration-300">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                            </svg>
                          </div>
                        </div>
                      </div>

                      {/* RIGHT SIDE: PREFERRED DAY DROPDOWN */}
                      <div className="w-full flex flex-col items-start group">
                        <label htmlFor="preferredDay" className="label">
                          Preferred Batch Day
                        </label>
                        <div className="relative w-full">
                          <select
                            id="preferredDay"
                            name="preferredDay"
                            required
                            defaultValue=""
                            className="field appearance-none cursor-pointer"
                          >
                            <option value="" disabled>Select preferred day...</option>
                            {contactBatchDays.map((day) => (
                              <option key={day.value} value={day.value}>{day.label}</option>
                            ))}
                          </select>
                          {/* Premium Custom Micro-Chevron Indicator */}
                          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-soft group-hover:text-brand transition-colors duration-300">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                            </svg>
                          </div>
                        </div>
                      </div>

                    </div>

                    <div>
                      <label htmlFor="f-background" className="label">Current Academic Background</label>
                      <textarea id="f-background" name="background" rows={3} required placeholder="Tell us about your current school/university and any prior programming experience..." className="field resize-none" />
                    </div>

                    {submitStatus.type && (
                      <div className={`p-4 rounded-xl text-sm font-medium ${submitStatus.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                        {submitStatus.message}
                      </div>
                    )}

                    <button type="submit" disabled={isSubmitting} className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-brand hover:bg-azure px-8 py-4 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed">
                      {isSubmitting ? 'Submitting...' : 'Submit Application'} <ArrowUpRight size={18} />
                    </button>
                  </motion.form>
                )}

                {activeTab === 'studio' && (
                  <motion.form
                    key="studio-form"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    onSubmit={handleStudioSubmit}
                    className="p-6 md:p-10 flex flex-col gap-6"
                  >
                    <div className="mb-4">
                      <h2 className="text-2xl font-bold">Start a Project</h2>
                      <p className="text-soft mt-2">Brief us on your requirements and let's architect a solution.</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="f-name" className="label">Name</label>
                        <input id="f-name" name="name" required placeholder="Jane Doe" className="field" />
                      </div>
                      <div>
                        <label htmlFor="f-company" className="label">Company / Organization</label>
                        <input id="f-company" name="company" placeholder="Acme Corp" className="field" />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="f-email" className="label">Email Address</label>
                        <input id="f-email" name="email" type="email" required placeholder="jane@example.com" className="field" />
                      </div>
                      <div>
                        <label htmlFor="f-phone" className="label">Phone Number</label>
                        <input id="f-phone" name="phone" type="tel" required placeholder="+94 7X XXX XXXX" className="field" />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 mt-2">
                      {/* Interactive Budget Slider */}
                      <div className="flex flex-col justify-end pb-1">
                        <div className="flex justify-between items-center mb-2 gap-2">
                          <label htmlFor="f-budget" className="label whitespace-nowrap shrink-0">Estimated Budget</label>
                          <span className="text-brand font-bold whitespace-nowrap text-right">LKR {budget.toLocaleString()}{budget >= 150000 ? '+' : ''}</span>
                        </div>
                        <div className="py-2">
                          <input
                            id="f-budget"
                            type="range"
                            min="10000"
                            max="150000"
                            step="10000"
                            value={budget}
                            onChange={(e) => setBudget(Number(e.target.value))}
                            className="w-full accent-brand h-2"
                          />
                        </div>
                        <div className="flex justify-between text-soft text-xs mt-1">
                          <span>LKR 10k</span>
                          <span>LKR 150k+</span>
                        </div>
                      </div>

                      {/* Target Timeline */}
                      <div>
                        <label htmlFor="f-timeline" className="label">Target Timeline</label>
                        <div className="mt-2 relative">
                          <select id="f-timeline" name="timeline" required className="field appearance-none">
                            {contactStudioTimelines.map((timeline) => (
                              <option key={timeline.value} value={timeline.value}>{timeline.label}</option>
                            ))}
                          </select>
                          <ChevronRight className="absolute right-5 top-1/2 -translate-y-1/2 text-soft pointer-events-none rotate-90" size={16} />
                        </div>
                      </div>
                    </div>

                    {/* Tech Stack Requirements */}
                    <fieldset>
                      <legend className="label block mb-3">Required Capabilities (Optional)</legend>
                      <div className="flex flex-wrap gap-2">
                        {contactStudioStacks.map(tech => (
                          <label key={tech} className="cursor-pointer relative">
                            <input type="checkbox" name="stack" value={tech} className="peer sr-only" />
                            <div className="px-4 py-2 rounded-xl border border-line bg-paper text-sm font-medium text-soft peer-checked:bg-brand peer-checked:border-brand peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-azure transition-all">
                              {tech}
                            </div>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <div>
                      <label htmlFor="f-details" className="label">Project Details</label>
                      <textarea id="f-details" name="details" rows={2} required placeholder="Describe the core problem you are trying to solve..." className="field resize-none" />
                    </div>

                    {submitStatus.type && (
                      <div className={`p-4 rounded-xl text-sm font-medium ${submitStatus.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                        {submitStatus.message}
                      </div>
                    )}

                    <button type="submit" disabled={isSubmitting} className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-brand hover:bg-azure px-8 py-4 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed">
                      {isSubmitting ? 'Submitting...' : 'Request Consultation'} <ArrowUpRight size={18} />
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>

            </div>
          </Reveal>

        </div>
      </section>
      <WhatsAppButton />
    </div>
  );
}