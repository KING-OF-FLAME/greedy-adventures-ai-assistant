# Demo video

[`demo.mp4`](demo.mp4) is a 64-second walkthrough of the real app (gpt-4.1-mini, Supabase), with a voiceover made in ElevenLabs and burned-in captions.

| File | What it is |
|---|---|
| `demo.mp4` | The video, 1280x800, H.264 and AAC |
| `captions.srt` | Captions as a sidecar file, timed to the video |
| `captions.ass` | The same captions, styled for burning in |
| `../../scripts/demo/record.mjs` | Playwright script that records the flow and logs when each step happens |
| `../../scripts/demo/make-video.sh` | Cuts the voiceover at word timings, lines each part up with its step, adds captions |

## Voiceover

Voice: ElevenLabs "David - Clear, Engaging Narrator", model `eleven_v4`, one take (43 s).

| On screen at | Line |
|---|---|
| 0:01 | This is a working copy of the Greedy Adventures homepage, with a booking assistant built in. Everything it says comes from the site itself. |
| 0:11 | A first-time skydiver opens the chat and asks where to go. It shows tandem jumps first, with the real prices from each package page. |
| 0:24 | Asking about Pokhara brings up the package cards: a photo, what's included, and the price per person, in the site's own currency. |
| 0:34 | Book this opens a booking card. They pick a date and the number of people, then add a name and a WhatsApp number. Nothing is saved yet. |
| 0:44 | Only when they press Confirm is the request stored, with a reference number. |
| 0:52 | And when the site doesn't have the answer, like the age limit here, the assistant says so, and offers a call back from a real person. |

## Rebuild

```bash
npm run build && npm start                     # with the env vars from .env.example
node scripts/demo/record.mjs demo-out          # writes demo-out/raw.webm and marks.json
scripts/demo/make-video.sh demo-out/raw.webm voiceover.mp3
```

If the new recording's step times differ, adjust the `video_at` column in `make-video.sh` and the caption times to match `marks.json`.
