import { tool, type InferUITools, type UIDataTypes, type UIMessage } from "ai";
import { z } from "zod";
import { data, fromPrice, getDestination, getExperience, getExperiences, getPackage } from "@/lib/data";
import { MAX_PEOPLE } from "@/lib/bookings/schema";

// Every fact the assistant states comes from one of these tools, and every
// tool reads only src/data/site-data.json. Each card in the chat renders the
// output of one tool (see .claude/skills/chat-card).

const experienceId = z
  .enum(data.experiences.map((e) => e.id) as [string, ...string[]])
  .describe("Experience id from listPackages");

// Topics the site does not answer (from site-data.json), named in the
// hand-off tool so the model knows when to offer a person instead of guessing.
const unknownTopics = data.unknown_on_site.map((u) => `${u.topic.replace(/_/g, " ")} (${u.scope})`).join("; ");

const NOT_STATED = "Not stated on greedyadventures.com. If the user asks about this, say so and call offerCallback.";

function notFound(id: string) {
  return { found: false as const, id, message: "No experience with this id on greedyadventures.com." };
}

export const tools = {
  listPackages: tool({
    description:
      "List experiences with their starting price, shown as cards. Use it when the user has not picked an experience yet " +
      "or wants to compare places. Use firstTimerOnly for someone who has never jumped (tandem jumps only). " +
      "If the user asks for packages or prices in one place or for one experience, use getExperience with showPackages true instead.",
    inputSchema: z.object({
      firstTimerOnly: z.boolean().optional().describe("Only tandem jumps a first-timer can book"),
      destination: z
        .enum(data.destinations.map((d) => d.id) as [string, ...string[]])
        .optional()
        .describe("Destination id"),
    }),
    execute: async ({ firstTimerOnly, destination }) => {
      const experiences = getExperiences({ firstTimerOnly })
        .filter((e) => !destination || e.destination_id === destination)
        .map((e) => {
          const dest = getDestination(e.destination_id);
          return {
            id: e.id,
            name: e.name,
            kind: e.kind,
            firstTimer: e.first_timer,
            destination: dest?.name ?? e.destination_id,
            flag: dest?.flag ?? null,
            duration: e.duration,
            altitude: e.altitude,
            from: fromPrice(e),
            packageCount: e.packages.length,
            photo: e.media.hero,
          };
        });
      const dest = destination ? getDestination(destination) : undefined;
      return {
        experiences,
        note:
          experiences.length === 0 && dest
            ? `${dest.name} is listed on the site, but it has no experiences or prices yet.`
            : undefined,
      };
    },
  }),

  getExperience: tool({
    description:
      "Full details of one experience: packages with prices and what each includes, what is not included, " +
      "requirements (age, weight, documents) where the site states them, itinerary and FAQs. Use it whenever the user " +
      "asks about packages, prices or details for one experience or one place (for a first-timer, the tandem jump " +
      "in that place). Set showPackages to true to show the package cards: when the user asks to see packages or " +
      "prices, or wants to book. Leave it false when you only need a fact, such as an age or weight limit.",
    inputSchema: z.object({
      id: experienceId,
      showPackages: z.boolean().default(false).describe("Show the package cards in the chat"),
    }),
    execute: async ({ id, showPackages }) => {
      const e = getExperience(id);
      if (!e) return notFound(id);
      const dest = getDestination(e.destination_id);
      return {
        found: true as const,
        showPackages,
        id: e.id,
        name: e.name,
        kind: e.kind,
        firstTimer: e.first_timer,
        destination: dest?.name ?? e.destination_id,
        location: e.location,
        duration: e.duration,
        altitude: e.altitude,
        freefall: e.freefall,
        jumps: e.jumps ?? null,
        experienceNeeded: e.experience_needed,
        summary: e.summary,
        packages: e.packages.map((p, i) => ({
          ...p,
          photo: e.media.photos[i % Math.max(e.media.photos.length, 1)] ?? e.media.hero,
        })),
        included: e.included,
        notIncluded: e.not_included,
        requirements: {
          documents: e.requirements.documents ?? NOT_STATED,
          minimumAge: e.requirements.age ?? NOT_STATED,
          weight: e.requirements.weight ?? NOT_STATED,
        },
        itinerary: e.itinerary,
        faqs: e.faqs,
        pageUrl: e.url,
      };
    },
  }),

  showMedia: tool({
    description: "Photos and videos of one experience from its page on greedyadventures.com. Shows them in the chat. " +
      "Only when the user asks for photos or videos or what it looks like.",
    inputSchema: z.object({ id: experienceId }),
    execute: async ({ id }) => {
      const e = getExperience(id);
      if (!e) return notFound(id);
      return { found: true as const, id: e.id, name: e.name, photos: e.media.photos, videos: e.media.videos };
    },
  }),

  proposeBooking: tool({
    description:
      "Show a booking card for one package so the user can pick a date, number of people, name and WhatsApp number, " +
      "then press Confirm. This does NOT book or save anything: only the user's Confirm sends the request. " +
      "Use it when the user wants to book a specific package. Pass a date (YYYY-MM-DD) or people only if the user said them.",
    inputSchema: z.object({
      experienceId: experienceId,
      packageId: z.string().describe("Package id from getExperience"),
      date: z.iso.date().optional().describe("Preferred date if the user gave one"),
      people: z.int().min(1).max(MAX_PEOPLE).optional(),
    }),
    execute: async ({ experienceId, packageId, date, people }) => {
      const e = getExperience(experienceId);
      const p = e && getPackage(experienceId, packageId);
      if (!e || !p) {
        return {
          shown: false as const,
          message: "That package is not offered for this experience. Call getExperience to see the package ids.",
        };
      }
      return {
        shown: true as const,
        saved: false,
        experienceId: e.id,
        experienceName: e.name,
        location: e.location,
        packageId: p.id,
        packageName: p.name,
        price: p.price,
        photo: e.media.hero,
        date: date ?? null,
        people: people ?? 1,
        maxPeople: MAX_PEOPLE,
        note: "Card shown. Nothing is saved until the user presses Confirm on the card.",
      };
    },
  }),

  offerCallback: tool({
    description:
      "Show the hand-off card: says you are not sure and lets the user leave a number for a person to call back. " +
      "Call it whenever the answer is not in a tool result, the user asks for something not offered, or the user asks for a person. " +
      `The site does not answer these for the places in brackets (other places may; check getExperience first): ${unknownTopics}. ` +
      `Only these are offered: ${data.offered_activities.join("; ")}.`,
    inputSchema: z.object({
      topic: z.string().min(1).max(300).describe("What the user asked that the site does not answer, in a few words. Only topics the user asked about."),
    }),
    execute: async ({ topic }) => ({
      shown: true as const,
      topic,
      note: "Hand-off card shown. Nothing is saved until the user leaves a number and presses the button.",
    }),
  }),

  getCancellationPolicy: tool({
    description: "The cancellation, weather and refund policy from greedyadventures.com/cancellations. No card; answer in words.",
    inputSchema: z.object({}),
    execute: async () => data.cancellation_policy,
  }),
};

export type ChatTools = InferUITools<typeof tools>;
/** Set on an answer that used uploaded documents: their names, shown as the source. */
export type ChatMetadata = { sources?: string[] };
export type ChatMessage = UIMessage<ChatMetadata, UIDataTypes, ChatTools>;
