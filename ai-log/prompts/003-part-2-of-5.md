Part 2 of 5: build plan, continued.

Phase 3: free model, Groq (fast; test tool calling, some report gpt-oss-120b ignores tools) or Gemini Flash free tier. Model name from env AI_MODEL. Note free-tier limits in README. /api/chat streams "hello".
Phase 4: homepage copy: hero (photo + "FIND YOUR KIND OF ADVENTURE"), destination cards, "Pick your first jump" cards, black footer. Same fonts, colors, shapes. Bottom-right black pill "Ask us" opens a white chat panel. Follow theme-match skill.
Phase 5: tools listPackages({firstTimerOnly?}), getExperience({id}), showMedia({id}). PackageCard: photo, name, price + currency, included, "Book this". MediaCard: photo carousel, <video controls> for videos. Follow chat-card skill.
Phase 6: Neon or Supabase free Postgres. Table bookings: id, experience_id, package_id, date, people, name, whatsapp, status ('requested'), created_at. proposeBooking only shows a card. Card: date picker (no past dates), people, name, WhatsApp, Confirm -> POST /api/bookings -> zod -> save -> receipt card. Check: no row before Confirm, one row after.
Phase 7: system prompt per grounded-answers skill; HandoffCard ("I'm not sure about this. Want a person to call you back?" + number field). Run the 5 test questions.
Phase 8: deploy to Vercel, env vars (model key, DB url), test full flow live.
Phase 9: README: run steps and env list, SDK + why, model + why + free-tier limit, honest what's missing (no payment, no WhatsApp confirm, no admin, no time slots on site, site's own price mismatch). ai-log: prompts in order unedited (export Claude Code history), copy of CLAUDE.md + skills, NOTES.md (how it started incl. planning with Claude in a chat, why this structure).

If time is short, drop in this order: homepage down to hero + 1 section; videos in MediaCard; destinations section. Never drop the booking confirm step or grounding.
