# Demo video

[`demo.mp4`](demo.mp4) is a 92-second walkthrough of the real app (gpt-4.1-mini), with a voiceover made in ElevenLabs and burned-in captions. It covers the chat, the cards, the booking flow, the call-back hand-off, the embed on another site, the admin page and the lead email.

| File | What it is |
|---|---|
| `demo.mp4` | The video, 1280x800, H.264 and AAC |
| `captions.srt` | Captions as a sidecar file, timed to the video |
| `captions.ass` | The same captions, styled for burning in |
| `poster.jpg` | The still used in the main README |
| `../../scripts/demo/record.mjs` | Playwright script that records the whole flow in one take and logs each scene, wait and hold |
| `../../scripts/demo/build-video.py` | Cuts the waits, fits each scene to its voiceover line, adds a slow zoom on held results, writes the captions and the MP4 |
| `../../scripts/demo/smtp-catcher.py`, `inbox.html` | A local SMTP catcher and a plain inbox page, so the lead email can be shown arriving without a real mailbox |

## How it is cut

- One continuous recording. Model replies and page loads are cut down to under a second, so nothing on screen waits.
- Each scene is matched to one paragraph of the voiceover. If the action takes longer than the line, it plays in full and the next line waits a moment; the screen never freezes for the voice.
- While a result is held on screen, the frame zooms in slowly (to about 105%) on the part being described.
- The data shown is test data in a local store: the name, phone numbers and the `team@example.com` address are made up.

## Voiceover

Voice: ElevenLabs "David - Clear, Engaging Narrator", model `eleven_v4`, one take (90.5 s, 1,499 credits). It is split at its paragraph pauses (found with ffmpeg `silencedetect`), and each part is placed at the start of its scene.

| On screen at | Line |
|---|---|
| 0:00 | This is a working copy of the Greedy Adventures homepage, with a booking assistant built in. Every answer comes from the site's own data. |
| 0:08 | A first-time skydiver asks where to start. The assistant suggests tandem jumps first, with the real price from each package page. |
| 0:17 | Asking for the Pokhara packages brings up cards: what's included, and the price per person, in the site's own currency. |
| 0:25 | Want to see it first? Photos and videos from the site open right inside the chat. |
| 0:31 | Book this opens a booking card. Pick a date and the number of people, then add a name and a WhatsApp number. Nothing is saved yet. |
| 0:40 | Only when they press Confirm is the request stored, with a reference number. |
| 0:45 | When the site has no answer, like the age limit, the assistant says so honestly, and offers a call back. Leave a number, and it's saved for the team. |
| 0:54 | On any other website, one script tag adds the same assistant as a floating button. |
| 1:00 | The team signs in to a private admin page. Booking requests and call backs are listed newest first, with WhatsApp and phone links, and each table downloads as a spreadsheet. |
| 1:11 | Under Notifications, the team sets one email address for new leads, and can send a test email. |
| 1:17 | From then on, every booking and call back also lands in that inbox within seconds, with the key details and a link back to the admin page. |
| 1:26 | Grounded answers, nothing saved without Confirm, and every lead reaches the team. |

## Rebuild

```bash
EMBED_ALLOWED_ORIGINS=http://localhost:4000 npm run build
BOOKINGS_FILE=demo-out/store.json SMTP_HOST=127.0.0.1 SMTP_PORT=2525 ADMIN_PASSWORD=<8+ chars> npm start   # plus the AI_* variables
python3 scripts/demo/smtp-catcher.py demo-out/stage/mails.json &
cp examples/embed-test.html scripts/demo/inbox.html demo-out/stage/ && python3 -m http.server 4000 -d demo-out/stage &
ADMIN_PASSWORD=<same> node scripts/demo/record.mjs demo-out/rec
python3 scripts/demo/build-video.py demo-out/rec voiceover.mp3
```

If a new voiceover take is used, update the paragraph and sentence times in `LINES` at the top of `build-video.py`.
