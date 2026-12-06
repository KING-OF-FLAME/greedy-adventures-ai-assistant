import { z } from "zod";
import { data, getPackage } from "@/lib/data";

export const MAX_PEOPLE = 10;
const MAX_DAYS_AHEAD = 365;

/** Today's date as YYYY-MM-DD in the user's (browser) or server's local time. */
export function isoToday(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const experienceIds = data.experiences.map((e) => e.id) as [string, ...string[]];

const phoneMessage = "Enter a number with country code, e.g. +91 98765 43210.";
export const phone = z
  .string()
  .trim()
  .refine((v) => {
    const digits = v.replace(/\D/g, "").length;
    return /^\+?[\d\s()-]{8,20}$/.test(v) && digits >= 8 && digits <= 15;
  }, phoneMessage);

export const bookingInput = z
  .object({
    experienceId: z.enum(experienceIds, { error: "Choose an experience." }),
    packageId: z.string().min(1, "Choose a package."),
    date: z.iso.date({ error: "Choose a date." }),
    people: z.int({ error: "Choose how many people." }).min(1, "At least 1 person.").max(MAX_PEOPLE, `Up to ${MAX_PEOPLE} people per request.`),
    name: z.string().trim().min(2, "Enter your name.").max(80, "Name is too long."),
    whatsapp: phone,
  })
  .superRefine((v, ctx) => {
    if (!getPackage(v.experienceId, v.packageId)) {
      ctx.addIssue({ code: "custom", path: ["packageId"], message: "This package is not offered for that experience." });
    }
    // One day of slack for time zones: the server may be a day ahead of the user.
    const today = isoToday();
    if (v.date < addDays(today, -1)) {
      ctx.addIssue({ code: "custom", path: ["date"], message: "Pick a date from today on." });
    }
    if (v.date > addDays(today, MAX_DAYS_AHEAD)) {
      ctx.addIssue({ code: "custom", path: ["date"], message: "Pick a date within the next year." });
    }
  });

export type BookingInput = z.infer<typeof bookingInput>;

export type Booking = BookingInput & {
  id: string;
  status: "requested";
  createdAt: string;
};

export const callbackInput = z.object({
  phone,
  topic: z.string().trim().min(1).max(300),
});

export type CallbackInput = z.infer<typeof callbackInput>;
