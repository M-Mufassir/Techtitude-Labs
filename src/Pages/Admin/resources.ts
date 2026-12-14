// Describes each editable content type once; ResourceManager renders list + form from this.

export type FieldType = "text" | "textarea" | "number" | "datetime" | "bool" | "select" | "pairs" | "tags" | "image" | "images" | "video" | "icon" | "color";

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  help?: string;
  /** Heading above this field; shown once for neighbouring fields that share it. */
  group?: string;
  placeholder?: string;
  /** Best upload size for a picture field, "width × height". */
  size?: string;
  /** Picture the site shows while this image field is empty. */
  builtin?: string;
}

export interface Column {
  key: string;
  label: string;
  /** Render the value (a URL) as a small thumbnail. */
  image?: boolean;
}

export interface ResourceConfig {
  key: string; // API path segment: /api/admin/<key>
  label: string;
  singular: string;
  columns: Column[];
  fields: Field[];
  defaults: Record<string, unknown>;
}

export const adminResources: ResourceConfig[] = [
  {
    key: "workshops",
    label: "Workshops",
    singular: "workshop",
    columns: [
      { key: "title", label: "Title" },
      { key: "starts_at", label: "Starts" },
      { key: "capacity", label: "Seats" },
      { key: "status", label: "Status" },
    ],
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "description", label: "Description", type: "textarea", required: true },
      { key: "starts_at", label: "Starts", type: "datetime", help: "Leave empty if the date is not decided yet." },
      { key: "ends_at", label: "Ends", type: "datetime" },
      { key: "time_text", label: "Time", type: "text", placeholder: "9:00 AM - 12:00 PM", help: "Only used while there is no date." },
      { key: "location", label: "Location", type: "text" },
      { key: "instructor", label: "Instructor", type: "text", help: "Name only; the site adds the “Instructor -” prefix." },
      { key: "capacity", label: "Seats", type: "number" },
      { key: "tag", label: "Tag", type: "text", placeholder: "e.g. HTML" },
      { key: "registration_link", label: "Registration link", type: "text", placeholder: "https://forms.gle/…" },
      { key: "poster_url", label: "Poster", type: "image", size: "900 × 1200", help: "Shown on this workshop’s card on the Workshops and Courses pages." },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: ["Auto", "Registration Open", "Waitlist", "Closed"],
        help: "Auto = open until the start time passes, then shown as Completed.",
      },
      { key: "published", label: "Visible on the site", type: "bool" },
    ],
    defaults: { status: "Auto", capacity: 50, location: "Thihariya", published: true },
  },
  {
    key: "projects",
    label: "Portfolio",
    singular: "project",
    columns: [
      { key: "title", label: "Title" },
      { key: "client", label: "Client" },
      { key: "category", label: "Category" },
    ],
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "slug", label: "Slug", type: "text", required: true, help: "Used to match project screenshots. Don't change it on an existing project." },
      { key: "client", label: "Client / label", type: "text" },
      { key: "category", label: "Category", type: "text" },
      { key: "url", label: "Website link", type: "text", placeholder: "https://example.com/" },
      { key: "description", label: "Description", type: "textarea", required: true },
      { key: "metrics", label: "Metrics", type: "pairs", help: "Short label / value pairs, e.g. Platform / Web App." },
      { key: "stack", label: "Tech stack", type: "tags", help: "Comma separated." },
      { key: "images", label: "Screenshots", type: "images", size: "1280 × 800", help: "Shown as the slideshow on the Portfolio page. Leave empty to keep the built-in screenshots; adding any replaces them." },
      { key: "sort_order", label: "Order", type: "number", help: "Lower numbers appear first." },
      { key: "published", label: "Visible on the site", type: "bool" },
    ],
    defaults: { metrics: [], stack: [], sort_order: 0, published: true },
  },
  {
    key: "testimonials",
    label: "Reviews",
    singular: "review",
    columns: [
      { key: "image_url", label: "Photo", image: true },
      { key: "name", label: "Name" },
      { key: "role", label: "Role" },
      { key: "text", label: "Review" },
    ],
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "role", label: "Role", type: "text" },
      { key: "text", label: "Review", type: "textarea", required: true },
      { key: "image_url", label: "Photo", type: "image", size: "400 × 400" },
      { key: "sort_order", label: "Order", type: "number" },
      { key: "published", label: "Visible on the site", type: "bool" },
    ],
    defaults: { sort_order: 0, published: true },
  },
  {
    key: "team",
    label: "Team",
    singular: "team member",
    columns: [
      { key: "photo_url", label: "Photo", image: true },
      { key: "name", label: "Name" },
      { key: "role", label: "Role" },
      { key: "qualification", label: "Qualification" },
    ],
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "role", label: "Role", type: "text", required: true },
      { key: "qualification", label: "Qualification", type: "text" },
      { key: "linkedin", label: "LinkedIn URL", type: "text" },
      { key: "photo_url", label: "Photo", type: "image", size: "600 × 600", help: "Leave empty to keep the built-in photo for this position." },
      { key: "sort_order", label: "Order", type: "number", help: "The About page lays photos out by position, so order matters." },
      { key: "published", label: "Visible on the site", type: "bool" },
    ],
    defaults: { sort_order: 0, published: true },
  },
  {
    key: "faqs",
    label: "FAQs",
    singular: "FAQ",
    columns: [
      { key: "question", label: "Question" },
      { key: "answer", label: "Answer" },
    ],
    fields: [
      { key: "question", label: "Question", type: "text", required: true },
      { key: "answer", label: "Answer", type: "textarea", required: true },
      { key: "sort_order", label: "Order", type: "number" },
      { key: "published", label: "Visible on the site", type: "bool" },
    ],
    defaults: { sort_order: 0, published: true },
  },
];
