export const COLLECTIONS = [
  "research",
  "projects",
  "labs",
  "writeups",
  "knowledge",
] as const;

export type Collection = (typeof COLLECTIONS)[number];

export const COLLECTION_LABELS: Record<Collection, string> = {
  research: "Research",
  projects: "Projects",
  labs: "Labs",
  writeups: "Writeups",
  knowledge: "Knowledge",
};

export const CATEGORIES = [
  "offensive-security",
  "defensive-security",
  "malware-research",
  "artificial-intelligence",
  "applied-cryptography",
  "privacy-engineering",
  "digital-forensics",
  "devsecops",
  "geospatial-intelligence",
  "software-engineering",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  "offensive-security": "Offensive security",
  "defensive-security": "Defensive security",
  "malware-research": "Malware research",
  "artificial-intelligence": "Artificial intelligence",
  "applied-cryptography": "Applied cryptography",
  "privacy-engineering": "Privacy engineering",
  "digital-forensics": "Digital forensics",
  devsecops: "DevSecOps",
  "geospatial-intelligence": "Geospatial intelligence",
  "software-engineering": "Software engineering",
};

export const STATUSES = [
  "concept",
  "planned",
  "in-progress",
  "demonstration",
  "complete",
  "archived",
] as const;

export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  concept: "Concept",
  planned: "Planned",
  "in-progress": "In progress",
  demonstration: "Demonstration",
  complete: "Complete",
  archived: "Archived",
};

export const DIFFICULTIES = ["introductory", "intermediate", "advanced"] as const;

/** Routes that exist independently of content documents. */
export const STATIC_ROUTES = [
  "/",
  "/about/",
  "/research/",
  "/projects/",
  "/labs/",
  "/writeups/",
  "/tools/",
  "/knowledge/",
  "/timeline/",
  "/contact/",
  "/security/",
  "/tags/",
  "/rss.xml",
  "/sitemap.xml",
  "/robots.txt",
] as const;
