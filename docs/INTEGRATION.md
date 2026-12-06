# Putting the assistant on greedyadventures.com

This guide is for the team that runs greedyadventures.com. It covers how to add the chat to the live site without changing how the site is built.

The short version: deploy this repo once, then add one script tag to the site.

```html
<script src="https://chat.greedyadventures.com/embed.js" defer></script>
```

---

## Contents

1. [How it fits together](#1-how-it-fits-together)
2. [Choose an option](#2-choose-an-option)
3. [Step by step: script tag on a subdomain](#3-step-by-step-script-tag-on-a-subdomain)
4. [Where to paste the tag](#4-where-to-paste-the-tag)
5. [Settings reference](#5-settings-reference)
6. [Security](#6-security)
7. [Keeping answers correct](#7-keeping-answers-correct)
8. [Before going live](#8-before-going-live)
9. [Removing it](#9-removing-it)

---

## 1. How it fits together

```mermaid
flowchart LR
  subgraph site[greedyadventures.com]
    T["script tag<br/>embed.js"] --> B["Ask us button"]
    B --> F["iframe"]
  end
  subgraph chat[chat.greedyadventures.com on Vercel]
    E["/embed<br/>chat panel"] --> A["/api/chat<br/>model + tools"]
    E --> K["/api/bookings<br/>/api/callbacks"]
  end
  F --> E
  A --> M[(OpenAI)]
  K --> S[(Supabase)]
```

- `embed.js` is a small plain-JavaScript file (no framework, under 4 KB). It adds an "Ask us" button and, on the first click, an iframe that loads `/embed` from the chat deployment.
- The chat, its API routes and its keys all run on the chat deployment. The main site never sees a model key or a database key, and no code is installed on the main site's server.
- The iframe and the API are on the same origin, so no CORS setup is needed. The only cross-site setting is which sites may show the iframe (`EMBED_ALLOWED_ORIGINS`).

---

## 2. Choose an option

| Option | What you do on the main site | When to pick it |
|---|---|---|
| **A. Script tag (recommended)** | Add one `<script>` tag to the site template | Works on any site: WordPress, Webflow, Shopify, a custom build or Next.js |
| B. Plain iframe | Add an `<iframe src=".../embed">` where you want the chat | You want the chat inside a page section, not as a floating button |
| C. Link only | Link "Chat with us" to `https://chat.greedyadventures.com` | Quickest test; opens the full homepage copy with the chat |
| D. Move the code into the site | Copy `src/components/chat`, `src/components/cards`, `src/lib` and the API routes | Only if the main site is itself a Next.js app and you want one codebase |

Options A and B use the same deployment and settings. The rest of this guide follows option A.

---

## 3. Step by step: script tag on a subdomain

### 3.1 Create the database (once)

1. Create a Supabase project (the free plan is enough to start).
2. In **SQL Editor**, run [`supabase/migrations/0001_bookings.sql`](../supabase/migrations/0001_bookings.sql), then [`0002_callback_requests.sql`](../supabase/migrations/0002_callback_requests.sql).
3. In **Project Settings > API Keys**, copy the project URL and the **secret** key (`sb_secret_...`). Do not use the publishable key: row level security blocks it from inserting, by design.

### 3.2 Get a model key

1. In the OpenAI dashboard, create a project for the chat and set a monthly budget limit on it.
2. Create an API key in that project.

The default model is `gpt-4.1-mini`. To use Groq or Gemini instead, see [Settings reference](#5-settings-reference).

### 3.3 Deploy on Vercel

1. In Vercel, **Add New > Project** and import this GitHub repository. The framework is detected as Next.js; keep the defaults.
2. Under **Environment Variables**, add the values from [Settings reference](#5-settings-reference). Set `EMBED_ALLOWED_ORIGINS` to the main site's origins, for example:

   ```
   https://greedyadventures.com https://www.greedyadventures.com
   ```

3. Deploy. Open `https://<project>.vercel.app/embed` and ask a question to check that the model and database work.

### 3.4 Put it on a subdomain

1. In the Vercel project, **Settings > Domains**, add `chat.greedyadventures.com`.
2. At the DNS provider for greedyadventures.com, add the record Vercel shows. It is usually a `CNAME` from `chat` to `cname.vercel-dns.com`.
3. Wait for Vercel to show the domain as valid. HTTPS is issued automatically.

A subdomain is optional; the `vercel.app` address works too. It reads better to customers and keeps the script URL stable if the Vercel project ever changes.

### 3.5 Add the script tag

Paste this just before `</body>` on every page that should show the chat:

```html
<script src="https://chat.greedyadventures.com/embed.js" defer></script>
```

Optional attributes:

| Attribute | Example | Effect |
|---|---|---|
| `data-label` | `data-label="Plan my jump"` | Button text (default "Ask us") |
| `data-position` | `data-position="left"` | Button on the bottom left instead of the right |

The page can also open or close the chat from its own buttons:

```html
<button onclick="GreedyChat.open()">Talk to us</button>
```

### 3.6 See the requests

Open `https://chat.greedyadventures.com/admin` and sign in with `ADMIN_PASSWORD`. Booking requests and call backs are listed newest first, with WhatsApp and phone links and a CSV download for each table. Nobody on the team needs a Supabase login.

### 3.7 Check it

1. Open the live site. The "Ask us" button appears bottom right.
2. Ask "It's my first jump. Where should I go?". Tandem cards should appear.
3. Book a package with a test name, press **Confirm**, then refresh `/admin`: the request should be at the top. Delete the test row in Supabase afterwards.
4. On a phone, the chat should open full screen and close with the X.

If the button appears but the panel is blank, the site's origin is missing from `EMBED_ALLOWED_ORIGINS` (the browser console says "violates the following Content Security Policy directive: frame-ancestors"). Add it and redeploy.

---

## 4. Where to paste the tag

| Site built with | Where |
|---|---|
| WordPress | Theme > Theme File Editor > `footer.php`, before `</body>`. Or a header/footer code plugin, in the footer box. |
| Webflow | Project settings > Custom code > Footer code. Publish the site afterwards. |
| Shopify | Online Store > Themes > Edit code > `theme.liquid`, before `</body>`. |
| Wix | Settings > Advanced > Custom code > Add code, placed in "Body - end", on all pages. |
| Next.js | In the root layout: `<Script src="https://chat.greedyadventures.com/embed.js" strategy="lazyOnload" />` from `next/script`. |
| Plain HTML | Before `</body>` in each page, or in the shared footer include. |

A working example page is in [`examples/embed-test.html`](../examples/embed-test.html).

---

## 5. Settings reference

Set these in Vercel under **Project > Settings > Environment Variables**, for the Production environment. Redeploy after a change.

| Name | Required | Example | Notes |
|---|---|---|---|
| `AI_PROVIDER` | yes | `openai` | `openai`, `groq` or `google` |
| `AI_MODEL` | yes | `gpt-4.1-mini` | Model name for that provider |
| `OPENAI_API_KEY` | with `openai` | | Server only |
| `GROQ_API_KEY` | with `groq` | | Server only |
| `GOOGLE_GENERATIVE_AI_API_KEY` | with `google` | | Server only |
| `SUPABASE_URL` | yes | `https://abcd.supabase.co` | Project URL |
| `SUPABASE_SECRET_KEY` | yes | `sb_secret_...` | Server only. Never the publishable key. |
| `EMBED_ALLOWED_ORIGINS` | for the embed | `https://greedyadventures.com https://www.greedyadventures.com` | Space-separated. Read at build time. |
| `ADMIN_PASSWORD` | for `/admin` | a long random phrase | 8+ characters. Empty keeps the admin page closed. |

None of these values are sent to the browser. Keys stay in Vercel and are never committed to the repository.

---

## 6. Security

- **Framing.** `/embed` sends `Content-Security-Policy: frame-ancestors 'self' <EMBED_ALLOWED_ORIGINS>`, so only the listed sites can show the chat in a frame. Every other page sends `frame-ancestors 'self'`.
- **Keys.** The model key and the Supabase secret key exist only as server environment variables on the chat deployment.
- **Database.** Both tables have row level security on and no policies. Only the server, with the secret key, can insert, and nothing can read the tables from a browser.
- **Admin.** `/admin` is closed until `ADMIN_PASSWORD` is set. The password is compared on the server in constant time; the browser keeps only an HMAC of it in an httpOnly, SameSite=Strict cookie for 8 hours. Changing the password signs everyone out. CSV cells are escaped so a spreadsheet cannot run them as formulas.
- **Saving.** The model can only show a booking card. A row is written only when the customer presses Confirm, and every field is validated on the server.
- **Messages from the frame.** The embed script only reacts to messages from the chat's own origin.
- **Rate limit (to add).** `/api/chat` has no rate limit yet. Before heavy traffic, add one, for example with the Vercel Firewall rate-limiting rules on `/api/chat`, and keep the OpenAI project budget limit.

---

## 7. Keeping answers correct

The assistant only knows what is in [`src/data/site-data.json`](../src/data/site-data.json), a snapshot of the site from 6 December 2026.

When a price, package, requirement or policy changes on the site:

1. Edit the matching entry in `site-data.json` (prices are per person, in the currency the package page shows).
2. Commit to the main branch. Vercel redeploys on its own.

Topics the site does not answer (for example time slots or a phone number) are listed under `unknown_on_site`. For these the chat says it is not sure and offers a call back. Once the site publishes an answer, add it to the data and remove the topic from that list.

---

## 8. Before going live

- [ ] Supabase tables created, secret key set
- [ ] OpenAI project with a budget limit, key set
- [ ] `EMBED_ALLOWED_ORIGINS` lists every live origin (with and without `www`)
- [ ] Subdomain added and showing as valid in Vercel
- [ ] Test booking and test call back saved, then deleted
- [ ] `ADMIN_PASSWORD` set and shared only with the team
- [ ] Someone on the team checks `/admin` daily, or a notification is added (not built yet)
- [ ] Rate limit on `/api/chat`

---

## 9. Removing it

Delete the script tag from the site. Nothing else on the main site changes. The chat deployment can be paused or deleted in Vercel at any time.
