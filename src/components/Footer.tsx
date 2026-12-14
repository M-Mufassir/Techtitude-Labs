import { useSide } from "../lib/side";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { BuildingIcon, LocationIcon, MailIcon, PenIcon, PhoneIcon, PointerIcon } from "./ContactIcons";
import Logo from "./Logo";
import { servicesBuildCards, servicesCapabilityCards } from "../data/content";
import { useBlock, useSiteConfig } from "../lib/api";
import { Icon } from "../lib/icons";

const explore = [
  { label: "Home", to: "/" },
  { label: "Projects", to: "/portfolio" },
  { label: "Team", to: "/#team" },
  { label: "Process", to: "/process" },
  { label: "Contact", to: "/contact" },
];

const academy = [
  { label: "Academy", to: "/academy" },
  { label: "Courses", to: "/courses" },
  { label: "Workshops", to: "/workshops" },
  { label: "Class gallery", to: "/builds" },
  { label: "Development Studio", to: "/studio" },
];

/* The Academy and Development footers. The shared pages use the two lists above plus the services. */
const academySide = [
  { label: "Academy home", to: "/academy" },
  { label: "Courses", to: "/courses" },
  { label: "Workshops", to: "/workshops" },
  { label: "Class gallery", to: "/builds" },
  { label: "Student showcase", to: "/student-showcase" },
];

const studioSide = [
  { label: "Development home", to: "/studio" },
  { label: "Services", to: "/services" },
  { label: "Our Stack", to: "/stack" },
  { label: "Case Studies", to: "/portfolio" },
  { label: "Process", to: "/process" },
];

const company = (side: "academy" | "studio") => [
  { label: "About", to: `/${side}/about` },
  { label: "Team", to: `/${side}/about#team` },
  { label: "Contact", to: `/${side}/contact` },
  side === "academy" ? { label: "Development", to: "/studio" } : { label: "Academy", to: "/academy" },
  { label: "TechTitude Labs home", to: "/" },
];

/* Every footer heading has the same short line under it. */
function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-4 text-base font-bold text-white after:mt-2 after:block after:h-1 after:w-10 after:rounded-full after:bg-azure">
      {children}
    </h2>
  );
}

function Column({ title, links, bullet: Bullet = PenIcon }: { title: string; links: { label: string; to: string }[]; bullet?: typeof PenIcon }) {
  return (
    <div>
      <Heading>{title}</Heading>
      <ul className="space-y-3">
        {links.map((l) => (
          <li key={l.label}>
            <Link to={l.to} className="-my-1 flex items-baseline gap-3 py-1 transition-colors hover:text-white">
              <Bullet size={13} className="text-azure" />
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Contact({ icon, href, children }: { icon: ReactNode; href?: string; children: ReactNode }) {
  const row = (
    <>
      <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/25 text-azure transition-colors group-hover:border-azure">
        {icon}
      </span>
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
    </>
  );
  return (
    <li>
      {href ? (
        <a href={href} className="group flex items-center gap-3 transition-colors hover:text-white">{row}</a>
      ) : (
        <div className="flex items-center gap-3">{row}</div>
      )}
    </li>
  );
}

export default function Footer() {
  const { siteConfig, socialLinks } = useSiteConfig();
  const { side } = useSide();
  const toServices = (s: { title: string }) => ({ label: s.title, to: "/services" });
  const services = useBlock("servicesCapabilityCards", servicesCapabilityCards).map(toServices);
  const studioServices = useBlock("servicesBuildCards", servicesBuildCards).map(toServices);

  return (
    <footer className="bg-night text-[15px] text-mist">
      <div className={`wrap grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-3 ${side === "academy" ? "xl:grid-cols-[1.3fr_1fr_1fr_1.4fr]" : "xl:grid-cols-[1.2fr_0.7fr_1.15fr_1fr_1.6fr]"}`}>
        <div>
          <Logo variant="footer" className="!h-14" />
          <p className="mt-5 max-w-xs leading-relaxed">
            Empowering the next generation of innovators through technology. ICT education, software development, and industry-focused training.
          </p>
          <div className="mt-7">
            <Heading>Social Links</Heading>
          </div>
          <ul className="flex flex-wrap gap-3">
            {[...socialLinks, { title: "WhatsApp", username: siteConfig.whatsapp.number, href: siteConfig.whatsapp.href, icon: "MessageCircle" }].map((s) => (
              <li key={s.title}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.title} title={`${s.title}: ${s.username}`} className="grid h-11 w-11 place-items-center rounded-xl border border-azure/60 text-white transition-colors hover:border-azure hover:bg-royal">
                  <Icon name={s.icon} size={20} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        {side === "main" && (
          <>
            <Column title="Explore" links={explore} />
            <Column title="Services" links={services} />
            <Column title="Academy & Studio" links={academy} />
          </>
        )}
        {side === "academy" && (
          <>
            <Column title="Academy" links={academySide} />
            <Column title="Company" links={company("academy")} />
          </>
        )}
        {side === "studio" && (
          <>
            <Column title="Development" links={studioSide} bullet={PointerIcon} />
            <Column title="Services" links={studioServices} bullet={PointerIcon} />
            <Column title="Company" links={company("studio")} bullet={PointerIcon} />
          </>
        )}
        <div>
          <Heading>Reach us</Heading>
          <ul className="space-y-3">
            <Contact icon={<BuildingIcon size={18} />}><span className="font-bold text-azure">TechTitude Labs</span></Contact>
            <Contact icon={<LocationIcon size={18} />}>Thihariya, Sri Lanka</Contact>
            <Contact icon={<PhoneIcon size={18} />} href={siteConfig.phoneHref}>{siteConfig.phone}</Contact>
            <Contact icon={<MailIcon size={18} />} href={`mailto:${siteConfig.email}`}>
              {siteConfig.email.split("@")[0]}<wbr />@{siteConfig.email.split("@")[1]}
            </Contact>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-2 py-6 text-sm sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} <span className="font-semibold text-azure">TechTitude Labs</span>. All rights reserved.</p>
          <p>Learn · Build · Innovate</p>
        </div>
      </div>
    </footer>
  );
}
