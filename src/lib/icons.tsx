import * as LucideIcons from "lucide-react";
import type { LucideProps } from "lucide-react";
import { FaXTwitter, FaGithub, FaYoutube } from "react-icons/fa6";
import { FacebookIcon, InstagramIcon, LinkedinIcon, LocationIcon, MailIcon, PhoneIcon, WhatsappIcon } from "../components/ContactIcons";

type IconName = keyof typeof LucideIcons;

const BRAND_ICONS: Record<string, React.ComponentType<{ className?: string; size?: number | string }>> = {
  Instagram: InstagramIcon,
  Facebook: FacebookIcon,
  Linkedin: LinkedinIcon,
  Mail: MailIcon,
  Phone: PhoneIcon,
  MapPin: LocationIcon,
  /* The content names the WhatsApp channel this way. */
  MessageCircle: WhatsappIcon,
  Twitter: FaXTwitter,
  Github: FaGithub,
  Youtube: FaYoutube,
};

/** Resolves a lucide-react icon or fallback brand icon by name so content data can reference icons as plain strings. */
export function Icon({ name, ...props }: { name: string } & LucideProps) {
  if (BRAND_ICONS[name]) {
    const BrandComponent = BRAND_ICONS[name];
    return <BrandComponent size={props.size} className={props.className} />;
  }
  const Component = LucideIcons[name as IconName] as React.ComponentType<LucideProps> | undefined;
  if (!Component) return null;
  return <Component {...props} />;
}

