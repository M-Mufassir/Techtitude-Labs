/* The dashboard's supplied icons. Each is used as a mask, so it takes the text colour around it. */
import { Icon } from "../../lib/icons";
import camera from "../../assets/Icon/admin/camera.png";
import capabilities from "../../assets/Icon/admin/capabilities.png";
import career from "../../assets/Icon/admin/career.png";
import courses from "../../assets/Icon/admin/courses.png";
import disciplines from "../../assets/Icon/admin/disciplines.png";
import enrollments from "../../assets/Icon/admin/enrollments.png";
import faqs from "../../assets/Icon/admin/faqs.png";
import gallery from "../../assets/Icon/admin/gallery.png";
import home from "../../assets/Icon/admin/home.png";
import medal from "../../assets/Icon/admin/medal.png";
import media from "../../assets/Icon/admin/media.png";
import overview from "../../assets/Icon/admin/overview.png";
import photos from "../../assets/Icon/admin/photos.png";
import portfolio from "../../assets/Icon/admin/portfolio.png";
import process from "../../assets/Icon/admin/process.png";
import reviews from "../../assets/Icon/admin/reviews.png";
import showcase from "../../assets/Icon/admin/showcase.png";
import social from "../../assets/Icon/admin/social.png";
import steps from "../../assets/Icon/admin/steps.png";
import storage from "../../assets/Icon/admin/storage.png";
import team from "../../assets/Icon/admin/team.png";
import workshops from "../../assets/Icon/admin/workshops.png";

// Keyed by the icon name a section asks for in sections.ts.
const SUPPLIED: Record<string, string> = {
  LayoutDashboard: overview,
  Inbox: enrollments,
  CalendarDays: workshops,
  Home: home,
  LayoutGrid: disciplines,
  Images: gallery,
  Image: photos,
  Camera: camera,
  BookOpen: courses,
  TrendingUp: career,
  Quote: reviews,
  HelpCircle: faqs,
  Trophy: showcase,
  Target: medal,
  Users: team,
  Settings: social,
  FolderOpen: media,
  Database: storage,
  Briefcase: portfolio,
  Layers3: capabilities,
  Route: steps,
  Workflow: process,
};

/** A supplied icon where there is one, otherwise the standard icon of that name. */
export function AdminIcon({ name, size = 20 }: { name: string; size?: number }) {
  const src = SUPPLIED[name];
  if (!src) return <Icon name={name} size={size} />;
  const mask = `url("${src}") center / contain no-repeat`;
  return <span aria-hidden="true" className="inline-block shrink-0 bg-current" style={{ width: size, height: size, mask, WebkitMask: mask }} />;
}
