// Everything you are likely to edit lives here.

// Address of a file in /public, wherever the site is hosted.
export const asset = (path) => import.meta.env.BASE_URL + path;

export const EMAIL = "johndoe@gmail.com";

export const NAV = [
  { label: "About", target: "#about" },
  { label: "Work", target: "#work" },
  { label: "Services", target: "#services" },
  { label: "Connect", target: "#connect" },
];

// Each project gets its own page at #/work/<slug>.
// Required: slug, title, image (path inside /public).
// Optional: summary, details (array of paragraphs), role, year, tags (array),
// url (live site). Only the fields you fill in are shown.
export const PROJECTS = [
  {
    slug: "allied-consumer-goods",
    title: "Allied Consumer Goods",
    image: asset("projects/allied.svg"),
    summary: "Project details coming soon.",
  },
  // The two entries below are dummies. Replace or delete them before publishing.
  {
    slug: "sample-storefront",
    title: "Sample Storefront",
    image: asset("projects/storefront.svg"),
    summary: "A dummy project: an online shop used to fill out the layout.",
    details: [
      "This is placeholder text. Describe what the client needed and what made the project difficult.",
      "Then explain what you built, the choices you made and how it turned out.",
    ],
    role: "Sample role",
    year: "Sample year",
    tags: ["React", "Node", "Sample"],
  },
  {
    slug: "sample-dashboard",
    title: "Sample Dashboard",
    image: asset("projects/dashboard.svg"),
    summary: "A dummy project: an analytics dashboard used to fill out the layout.",
    details: [
      "This is placeholder text. Describe what the client needed and what made the project difficult.",
      "Then explain what you built, the choices you made and how it turned out.",
    ],
    role: "Sample role",
    year: "Sample year",
    tags: ["React", "Charts", "Sample"],
  },
];

export const SERVICES = [
  {
    title: "Frontend",
    description:
      "Responsive, animated interfaces that feel quick and clear on every screen size.",
  },
  {
    title: "Backend",
    description:
      "APIs, databases and the logic that keeps a website or app running reliably.",
  },
  {
    title: "Deployment",
    description:
      "Taking a project live: hosting, domains, builds and ongoing updates.",
  },
];

// Add profiles as { label: "GitHub", url: "https://..." }. Hidden while empty.
export const SOCIALS = [];
