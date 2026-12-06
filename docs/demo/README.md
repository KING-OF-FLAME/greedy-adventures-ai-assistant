# Demo video

[`demo.mp4`](demo.mp4) is a 2 minute 44 second walkthrough of the real app (gpt-4.1-mini), with a voiceover made in ElevenLabs and burned-in captions. It covers the chat, the cards, the booking flow, the call-back hand-off, the embed on another site, the admin page and the lead email, teaching the assistant (approved answers, package edits, document upload), the answers that change because of it, and a closing look at the architecture and stack.

| File | What it is |
|---|---|
| `demo.mp4` | The video, 1280x800, H.264 (yuv420p) and AAC 48 kHz stereo, loudness normalized to about -16 LUFS, faststart for phones and GitHub |
| `captions.srt` | Captions as a sidecar file, timed to the video |
| `captions.ass` | The same captions, styled for burning in |
| `poster.png` | The still used in the main README (rounded corners) |
| `../../scripts/demo/record.mjs` | Playwright script that records the whole flow in one take and logs each scene, wait and hold |
| `../../scripts/demo/record-embed.mjs` | Records the embed scene alone against the live deployment |
| `../../scripts/demo/architecture.html`, `tech-slides.mjs` | The architecture slide and the script that renders it in four steps for the closing section |
| `../../scripts/demo/build-video.py` | Cuts the waits, fits each scene to its voiceover line, adds a slow zoom on held results, appends the architecture slides, writes the captions and the MP4 |
| `../../scripts/demo/smtp-catcher.py`, `inbox.html` | A local SMTP catcher and a plain inbox page, so the lead email can be shown arriving without a real mailbox |

## How it is cut

- One continuous recording of the production build, except the embed scene: that one is recorded separately on a test page that loads the live `embed.js` from greedy-adventures-ai-assistant.vercel.app, so the live deployment answers. Model replies and page loads are cut down to under a second, so nothing on screen waits.
- Each scene is matched to one paragraph of the voiceover. If the action takes longer than the line, it plays in full and the next line waits a moment; the screen never freezes for the voice.
- While a result is held on screen, the frame zooms in slowly (to about 105%) on the part being described.
- The closing section steps through one architecture slide: each voiceover line highlights its part (request flow, grounding, storage and team side), then the stack.
- The data shown is test data in a clean local store: the name, phone numbers and the `team@example.com` address are made up. The uploaded files are the labelled samples in [`docs/samples`](../samples).

## Voiceover

Voice: ElevenLabs "David - Clear, Engaging Narrator", model `eleven_v4`, two takes: the walkthrough (118.5 s, 2,050 credits) and the architecture section (38 s, 523 credits). The walkthrough is split at its paragraph pauses (found with ffmpeg `silencedetect`); the architecture take uses the word timings from the generation.

| On screen at | Line |
|---|---|
| 0:00 | This is a working copy of the Greedy Adventures homepage, with an AI booking assistant built in. |
| 0:06 | A first-time skydiver asks where to start. It suggests tandem jumps first, with the real price from each package page. |
| 0:14 | General questions get a real answer too, like what freefall actually feels like. |
| 0:20 | Package cards show what's included, and the price per person, in the site's own currency. |
| 0:25 | Photos and videos from the site open right inside the chat. |
| 0:32 | Book this opens a booking card. Pick a date and the number of people, then add a name and a WhatsApp number. Nothing is saved yet. |
| 0:40 | Only when they press Confirm is the request stored, with a reference number. |
| 0:45 | When the site has no answer, like parking at the dropzone, the assistant says so, and offers a call back. The customer can also mark the answer as not helpful. |
| 0:55 | On any other website, one script tag adds the same assistant as a floating button. |
| 1:01 | The team signs in to a private admin page. Booking requests and call backs are listed newest first, and each table downloads as a spreadsheet. |
| 1:10 | Under Notifications, the team sets one email address, and can send a test email. |
| 1:15 | From then on, every new lead lands in that inbox within seconds, with the key details and a link back to the admin page. |
| 1:23 | Questions the assistant couldn't answer wait under Needs an answer. Write the right answer once, and it's used from the next question. |
| 1:31 | Packages can be edited here too. Pokhara Deluxe goes from seven fifty to seven ninety-nine dollars. |
| 1:38 | The team can also upload guides and policies, as PDF, Word or text files. Each one is indexed for search, and suggested answers are drafted for approval. |
| 1:49 | Back in the chat, the parking question now gets the team's answer, and the new price. |
| 1:54 | And a question only the uploaded guide covers is answered from it, with the source shown underneath. |
| 2:00 | Grounded answers, nothing saved without Confirm, and a team that can teach it. |
| 2:04 | Under the hood: the page, or the widget on any site, sends each message to one Next.js route on Vercel, where the AI SDK streams the reply from GPT-4.1 mini. |
| 2:18 | Every answer is grounded first: the package catalog, the team's approved answers, and hybrid document search with pgvector. |
| 2:26 | Bookings, call backs, feedback and documents live in Supabase, with the admin panel, lead emails and a daily keep-alive job on top. |
| 2:35 | Built with Next.js, TypeScript, Tailwind, the AI SDK, OpenAI, Supabase and Vercel. |

## Rebuild

```bash
EMBED_ALLOWED_ORIGINS=http://localhost:4000 npm run build
BOOKINGS_FILE=demo-out/store.json SMTP_HOST=127.0.0.1 SMTP_PORT=2525 ADMIN_PASSWORD=<8+ chars> npm start   # plus the AI_* variables
python3 scripts/demo/smtp-catcher.py demo-out/stage/mails.json &
cp examples/embed-test.html scripts/demo/inbox.html demo-out/stage/ && python3 -m http.server 4000 -d demo-out/stage &
ADMIN_PASSWORD=<same> node scripts/demo/record.mjs demo-out/rec
node scripts/demo/record-embed.mjs demo-out/embed   # live embed.js; the live EMBED_ALLOWED_ORIGINS must include http://localhost:4000
node scripts/demo/tech-slides.mjs demo-out/slides
EMBED_REC=demo-out/embed python3 scripts/demo/build-video.py demo-out/rec voiceover.mp3 demo-out/slides tech-voiceover.mp3
```

If a new voiceover take is used, update the paragraph and sentence times in `LINES` (and `TECH`) at the top of `build-video.py`.
