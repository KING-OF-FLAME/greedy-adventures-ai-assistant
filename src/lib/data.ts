import siteData from "@/data/site-data.json";

// Types for src/data/site-data.json, the only source of facts for the assistant.

export type Media = { url: string; alt: string };
export type Video = { url: string; caption: string; poster?: string };

export type Price = {
  amount: number;
  /** ISO 4217 code as shown on the site, e.g. "THB". Never convert. */
  currency: "THB" | "AED" | "INR" | "USD";
  /** Exactly as the site shows it, e.g. "฿9,500". */
  display: string;
  per: "person";
};

export type Package = {
  id: string;
  name: string;
  description: string;
  price: Price;
  included: string[];
  tag?: string;
};

export type Step = { title: string; text: string };
export type Faq = { q: string; a: string };

export type Experience = {
  id: string;
  kind: "tandem" | "course";
  /** Tandem jumps are for first-timers; courses are not a first fun jump. */
  first_timer: boolean;
  name: string;
  destination_id: string;
  location: string;
  url: string;
  duration: string;
  difficulty: string | null;
  altitude: string | null;
  freefall: string | null;
  jumps?: number;
  experience_needed: string;
  summary: string;
  packages: Package[];
  included: string[];
  not_included: string[];
  itinerary: Step[];
  faqs: Faq[];
  requirements: {
    documents: string | null;
    age: string | null;
    weight: string | null;
  };
  media: { hero: Media; photos: Media[]; videos: Video[] };
};

export type Destination = {
  id: string;
  name: string;
  country: string;
  url: string | null;
  tagline?: string;
  note?: string;
  image?: Media;
  homepage_card: { altitude: string; from: string } | null;
  experience_ids: string[];
};

export type Unknown = { topic: string; scope: string; note: string };

export type SiteData = {
  meta: { source: string; read_on: string; rules: string[] };
  company: {
    name: string;
    tagline: string;
    subtitle: string;
    promises: { title: string; text: string }[];
    contact: {
      method: "call_back_form";
      text: string;
      phone: null;
      email: null;
      whatsapp: null;
    };
  };
  destinations: Destination[];
  experiences: Experience[];
  cancellation_policy: {
    url: string;
    last_updated: string;
    summary: string;
    sections: { title: string; text: string }[];
  };
  price_mismatches: {
    experience_id: string;
    field?: string;
    homepage_card: string;
    package_page: string;
    use: string;
  }[];
  offered_activities: string[];
  unknown_on_site: Unknown[];
};

export const data = siteData as SiteData;

export function getExperiences(opts: { firstTimerOnly?: boolean } = {}): Experience[] {
  return opts.firstTimerOnly ? data.experiences.filter((e) => e.first_timer) : data.experiences;
}

export function getExperience(id: string): Experience | undefined {
  return data.experiences.find((e) => e.id === id);
}

export function getPackage(experienceId: string, packageId: string): Package | undefined {
  return getExperience(experienceId)?.packages.find((p) => p.id === packageId);
}

export function getDestination(id: string): Destination | undefined {
  return data.destinations.find((d) => d.id === id);
}

/** Lowest package price of an experience, as shown on its package page. */
export function fromPrice(e: Experience): Price {
  return e.packages.reduce((min, p) => (p.price.amount < min.price.amount ? p : min)).price;
}
