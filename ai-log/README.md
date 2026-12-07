# AI log

> **Reading in English?** Start with [`PROMPTS-TRANSLATED.md`](PROMPTS-TRANSLATED.md): all 21 prompts in order, each with an English translation and one line on what it produced. The originals below are kept unedited as the record.

Everything that steered this build, in the order it happened. The brief asks for every prompt unedited, so the files in [`prompts/`](prompts) are kept exactly as they arrived, typos included.

## How to read the prompts

- **Voice dictation.** Yash dictates by voice in Hindi and Hinglish, so some words in the originals are voice-typing errors. The ones that matter:

  | Written | Meant |
  |---|---|
  | व्हाट्सएप (WhatsApp), वर्चुअल (virtual), यूनिवर्सल (universal), ओवरसेल (oversell) | Vercel |
  | 11 ऐप (11 app) | ElevenLabs |
  | सुपर बेस, सुपरबेस (super base), सुपरवाइजर, सुपरवाइज (supervisor) | Supabase |
  | रैक (rack) | RAG |
  | ओपन ईयर (open ear) | OpenAI |
  | मीन (mean) | main (the git branch) |
  | रेडमी (Redmi) | README |

- **Two chats.** Yash planned in a separate Claude chat and used it to coordinate this build session. His own messages were relayed into this session verbatim, with the server attaching the original text, so files 010, 012, 013, 015, 016, 017, 018 to 021 hold his words exactly as he typed them, not a summary. The planning chat's own note sits beside them where there was one.
- **Translations.** [`PROMPTS-TRANSLATED.md`](PROMPTS-TRANSLATED.md) lists every prompt in order, repeats each Hindi or Hinglish line unchanged with a plain English translation under it, and says in one line what each prompt produced. The translations sit in that companion file instead of in the prompt files themselves, so the originals stay byte-for-byte as they arrived (the brief requires them unedited). A check confirms every quoted line matches its source file exactly. Prompts written in English are not repeated there.
- **Order.** Part 4 of the brief failed to send the first time and arrived after Part 5, so it is file 006. Files are numbered in the order they arrived.

## Index

| File | What that step decided |
|---|---|
| [`001-hi.md`](prompts/001-hi.md) | Session opened. |
| [`002-part-1-of-5.md`](prompts/002-part-1-of-5.md) | The Greedy Adventures brief, the big picture and Phases 0-2. Work in Roman-script Hinglish. |
| [`003-part-2-of-5.md`](prompts/003-part-2-of-5.md) | Phases 3-9 and what to drop first if time runs short. The confirm step and grounding are never dropped. |
| [`004-part-3-of-5.md`](prompts/004-part-3-of-5.md) | The project rules, saved as `CLAUDE.md`. |
| [`005-part-5-of-5.md`](prompts/005-part-5-of-5.md) | Pages to read, prices, known mismatches, unknown topics and theme notes for `site-data.json`. |
| [`006-part-4-of-5.md`](prompts/006-part-4-of-5.md) | The three skills: chat-card, grounded-answers and theme-match. |
| [`007-go.md`](prompts/007-go.md) | Start Phase 0. |
| [`008-go.md`](prompts/008-go.md) | Start Phase 1. |
| [`009-go.md`](prompts/009-go.md) | Start Phase 2. |
| [`010-updates-relayed-from-planning-chat.md`](prompts/010-updates-relayed-from-planning-chat.md) | Work phase to phase without waiting for "go". Add planner, builder and tester subagents. Match the polish of the home-workout-app repo. Allow an OpenAI key for testing. No payment gateway. |
| [`011-cheap-model.md`](prompts/011-cheap-model.md) | Use a cheap model only: `gpt-4.1-mini` becomes the default, and the prompt is tightened for it. |
| [`012-updates-relayed-from-planning-chat.md`](prompts/012-updates-relayed-from-planning-chat.md) | Do the setup without him where possible. Deploy on Vercel, merge to main when final. Demo video with an ElevenLabs voice. README with no emojis and strong graphics, plus a live link. Fix the Supabase key. Write integration steps for the live site. |
| [`013-admin-page-and-video-length.md`](prompts/013-admin-page-and-video-length.md) | Demo video 1 to 1.5 minutes with captions and a real voice. Add a password-protected admin page. |
| [`014-ai-log-readability.md`](prompts/014-ai-log-readability.md) | Make this folder readable: this README, the index and English translations, with the originals left untouched. |
| [`015-lead-email-notifications.md`](prompts/015-lead-email-notifications.md) | Email the team for every new lead. The receiving address is set in `/admin`, and mail goes over plain SMTP with nodemailer. Yash imports the repo on Vercel himself. |
| [`016-merge-test-email-and-longer-demo.md`](prompts/016-merge-test-email-and-longer-demo.md) | Merge to main for the Vercel import. Test the lead email with his own address. A new 1.5 to 2 minute demo with no pauses, covering the admin panel and the email. |
| [`017-keepalive-knowledge-and-rag.md`](prompts/017-keepalive-knowledge-and-rag.md) | Daily keep-alive so Supabase never pauses. Mail server settings in `/admin`. Answer general questions. Feedback, approved answers, packages and document upload with RAG in `/admin`, within an hour. A final 2 to 2.5 minute video with everything. |
| [`018-delete-package-embed-origins-and-tech-section.md`](prompts/018-delete-package-embed-origins-and-tech-section.md) | A Delete package button. The session sets the embed origins in Vercel itself. The final video ends with the architecture, flow and tech stack, 2 to 3 minutes and never longer. |
| [`019-readme-polish-and-rounded-images.md`](prompts/019-readme-polish-and-rounded-images.md) | Badges under the README title, rounded corners on every screenshot, then a final polish of the repo and the AI log. No feature changes. |
| [`020-settings-in-admin.md`](prompts/020-settings-in-admin.md) | Settings in `/admin`: AI provider, model and keys (encrypted, tested before saving) and the admin password (hashed), with the environment as fallback. |
| [`021-trust-page.md`](prompts/021-trust-page.md) | A public `/trust` page: seven working flows, the architecture, the stack and the safety rules, linked from the footer and the README. |

## The rest of this folder

| Path | What it is |
|---|---|
| [`system/`](system) | The AI system: `CLAUDE.md`, the three skills and the three subagents, as used |
| [`NOTES.md`](NOTES.md) | How it started, how it was planned, and what each phase did and found |
| [`tests/`](tests) | Raw test runs: grounding (`gpt-4.1`, `gpt-4.1-mini`, general questions), the learning loop and the RAG eval |
