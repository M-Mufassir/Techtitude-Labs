/* The supplied contact and social icons. Each is used as a mask, so it takes the text colour around it. */
import { cn } from "../lib/utils";
import building from "../assets/Icon/contact/building.png";
import calendar from "../assets/Icon/contact/calendar.png";
import classes from "../assets/Icon/contact/classes.png";
import code from "../assets/Icon/contact/code.png";
import facebook from "../assets/Icon/contact/facebook.png";
import inquiry from "../assets/Icon/contact/inquiry.png";
import instagram from "../assets/Icon/contact/instagram.png";
import linkedin from "../assets/Icon/contact/linkedin.png";
import location from "../assets/Icon/contact/location.png";
import mail from "../assets/Icon/contact/mail.png";
import maintenance from "../assets/Icon/contact/maintenance.png";
import partnership from "../assets/Icon/contact/partnership.png";
import pen from "../assets/Icon/contact/pen.png";
import phone from "../assets/Icon/contact/phone.png";
import pointer from "../assets/Icon/contact/pointer.png";
import project from "../assets/Icon/contact/project.png";
import support from "../assets/Icon/contact/support.png";
import whatsapp from "../assets/Icon/contact/whatsapp.png";

type Props = { size?: number | string; className?: string };

function fromImage(src: string) {
  return function ContactIcon({ size = 24, className }: Props) {
    const mask = `url("${src}") center / contain no-repeat`;
    return <span aria-hidden="true" className={cn("inline-block shrink-0 bg-current", className)} style={{ width: size, height: size, mask, WebkitMask: mask }} />;
  };
}

export const BuildingIcon = fromImage(building);
export const CalendarIcon = fromImage(calendar);
export const ClassesIcon = fromImage(classes);
export const CodeIcon = fromImage(code);
export const FacebookIcon = fromImage(facebook);
export const InquiryIcon = fromImage(inquiry);
export const InstagramIcon = fromImage(instagram);
export const LinkedinIcon = fromImage(linkedin);
export const LocationIcon = fromImage(location);
export const MailIcon = fromImage(mail);
export const MaintenanceIcon = fromImage(maintenance);
export const PartnershipIcon = fromImage(partnership);
export const PenIcon = fromImage(pen);
export const PhoneIcon = fromImage(phone);
export const PointerIcon = fromImage(pointer);
export const ProjectIcon = fromImage(project);
export const SupportIcon = fromImage(support);
export const WhatsappIcon = fromImage(whatsapp);
