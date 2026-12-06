import { tool, type InferUITools, type UIDataTypes, type UIMessage } from "ai";
import { z } from "zod";
import { data, fromPrice, getDestination, getExperience, getExperiences } from "@/lib/data";

// Every fact the assistant states comes from one of these tools, and every
// tool reads only src/data/site-data.json. Each card in the chat renders the
// output of one tool (see .claude/skills/chat-card).

const experienceId = z
  .enum(data.experiences.map((e) => e.id) as [string, ...string[]])
  .describe("Experience id from listPackages");

function notFound(id: string) {
  return { found: false as const, id, message: "No experience with this id on greedyadventures.com." };
}

export const tools = {
  listPackages: tool({
    description:
      "List experiences with their starting price, shown as cards. Use it when the user has not picked an experience yet " +
      "or wants to compare places. Use firstTimerOnly for someone who has never jumped (tandem jumps only). " +
      "If the user asks for packages or prices in one place, use getExperience instead.",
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
      "Full details of one experience, with its packages shown as cards: prices, what each package includes, what is " +
      "not included, requirements (age, weight, documents) where the site states them, itinerary and FAQs. Use it " +
      "whenever the user asks about packages, prices or details for one experience or one place (for a first-timer, " +
      "the tandem jump in that place).",
    inputSchema: z.object({ id: experienceId }),
    execute: async ({ id }) => {
      const e = getExperience(id);
      if (!e) return notFound(id);
      const dest = getDestination(e.destination_id);
      return {
        found: true as const,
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
        requirements: e.requirements,
        itinerary: e.itinerary,
        faqs: e.faqs,
        pageUrl: e.url,
      };
    },
  }),

  showMedia: tool({
    description: "Photos and videos of one experience from its page on greedyadventures.com. Shows them in the chat.",
    inputSchema: z.object({ id: experienceId }),
    execute: async ({ id }) => {
      const e = getExperience(id);
      if (!e) return notFound(id);
      return { found: true as const, id: e.id, name: e.name, photos: e.media.photos, videos: e.media.videos };
    },
  }),

  getCancellationPolicy: tool({
    description: "The cancellation, weather and refund policy from greedyadventures.com/cancellations. No card; answer in words.",
    inputSchema: z.object({}),
    execute: async () => data.cancellation_policy,
  }),
};

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<unknown, UIDataTypes, ChatTools>;
