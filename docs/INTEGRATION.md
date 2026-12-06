# Putting the assistant on greedyadventures.com

This guide is for the team that runs greedyadventures.com. It covers how to add the chat to the live site without changing how the site is built.

The short version: deploy this repo once, then add one script tag to the site.

```html
<script src="https://greedy-adventures-ai-assistant.vercel.app/embed.js" defer></script>
```

That is the current live deployment. Add the site's origin to `EMBED_ALLOWED_ORIGINS` there first (section 5). With your own subdomain (section 3.4), use that host instead.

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
2. In **SQL Editor**, run every file in [`supabase/migrations`](../supabase/migrations) in order (0001, 0002, and so on).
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

Under **Settings** in `/admin` the team can also change the AI provider, model and keys, and the admin password, without opening Vercel or redeploying (see 5.1).

### 3.7 Turn on lead emails (optional)

The team can get an email for every new booking request and call back, so nobody has to keep checking `/admin`.

1. Pick a mail account to send from. A Gmail account works:
   1. In the Google account, turn on **2-Step Verification**.
   2. Open [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), create an app password named "Greedy chat" and copy the 16 letters.
2. Open `/admin`, scroll to **Notifications** and open **Mail server**. Enter:

   | Field | Gmail value |
   |---|---|
   | Host | `smtp.gmail.com` |
   | Port | `465` |
   | Username | the Gmail address |
   | Password | the 16-letter app password |
   | Send as | `Greedy Adventures <the Gmail address>` |

   Press **Save mail server**. The password is stored encrypted and is never shown again. Any other SMTP mailbox (Google Workspace, Zoho, Brevo, the domain host's mail) works with its own values. The `SMTP_*` environment variables still work as a fallback.
3. Above it, enter the address that should receive leads and press **Save**. It can be a different address from the sender, for example a shared team inbox.
4. Press **Send test email** and check that inbox, including spam.

Booking emails have the subject `New booking lead: <jump>` and list the reference, jump, date, people, total, name and WhatsApp number. Call-back emails have the subject `New call-back request` with the phone number and topic. Both link to `/admin`. If the mail settings are missing or wrong, requests are still saved; only the email is skipped, and the Vercel logs say so.

### 3.8 Check it

1. Open the live site. The "Ask us" button appears bottom right.
2. Ask "It's my first jump. Where should I go?". Tandem cards should appear.
3. Book a package with a test name, press **Confirm**, then refresh `/admin`: the request should be at the top. If lead emails are on, the email should arrive within a minute. Delete the test row in Supabase afterwards.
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
| `OPENAI_API_KEY` | with `openai`, and for document search with any provider | | Server only. Documents are embedded with `text-embedding-3-small` |
| `GROQ_API_KEY` | with `groq` | | Server only |
| `GOOGLE_GENERATIVE_AI_API_KEY` | with `google` | | Server only |
| `SUPABASE_URL` | yes | `https://abcd.supabase.co` | Project URL |
| `SUPABASE_SECRET_KEY` | yes | `sb_secret_...` | Server only. Never the publishable key. |
| `EMBED_ALLOWED_ORIGINS` | for the embed | `https://greedyadventures.com https://www.greedyadventures.com` | Space-separated. Read at build time. |
| `ADMIN_PASSWORD` | for `/admin` | a long random phrase | 8+ characters. Empty keeps the admin page closed. A password set in `/admin` > Settings takes over; this stays the fallback. |
| `CRON_SECRET` | yes | a long random string | Protects the daily Supabase keep-alive (`/api/keepalive`, scheduled in `vercel.json`). |
| `SETTINGS_SECRET` | recommended | a long random string | Encrypts the SMTP password and AI keys saved in `/admin`. Defaults to `ADMIN_PASSWORD`; set it so a password change in `/admin` never affects saved keys. |
| `SMTP_HOST` | no | `smtp.gmail.com` | Fallback only; normally set in `/admin` |
| `SMTP_PORT` | no | `465` | 465 (TLS) or 587 (STARTTLS). Default 587. |
| `SMTP_USER` | no | `leads@example.com` | Mail account login |
| `SMTP_PASS` | no | | Server only. For Gmail, an app password, not the account password. |
| `MAIL_FROM` | no | `Greedy Adventures <leads@example.com>` | Sender name and address. Defaults to `SMTP_USER`. |
| `SITE_URL` | no | `https://chat.greedyadventures.com` | Used for the `/admin` link in emails. Defaults to the Vercel production URL. |

None of these values are sent to the browser. Keys stay in Vercel and are never committed to the repository.

### 5.1 Changing settings in /admin

`/admin` > **Settings** overrides some of these without a redeploy. A value saved there wins; when it is blank or removed, the environment value is used again.

| In `/admin` | Overrides | How it is stored |
|---|---|---|
| Provider, model | `AI_PROVIDER`, `AI_MODEL` | Plain text in the `settings` table |
| OpenAI, Groq, Gemini key | `OPENAI_API_KEY`, `GROQ_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY` | Encrypted (AES-256-GCM with `SETTINGS_SECRET`). The page shows only the last 4 characters. |
| Admin password | `ADMIN_PASSWORD` | A one-way scrypt hash. Needs the current password. |

- **Test before save.** A new provider, model or key is saved only after it answers a short test message, so a typo can't take the chat down.
- **Way back in.** If a password set in `/admin` is forgotten, delete the `admin_password` row in Supabase (`delete from settings where key = 'admin_password'`) and `ADMIN_PASSWORD` works again. The same works for `ai`.
- **Stay in Vercel:** `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `CRON_SECRET`, `SETTINGS_SECRET` and `EMBED_ALLOWED_ORIGINS`. The app needs the Supabase values to read the settings at all, `SETTINGS_SECRET` protects the saved keys, and the embed origins are read at build time.
- If `SETTINGS_SECRET` changes, saved keys can't be decrypted: enter them again in `/admin` (the environment keys are used meanwhile).

---

## 6. Security

- **Framing.** `/embed` sends `Content-Security-Policy: frame-ancestors 'self' <EMBED_ALLOWED_ORIGINS>`, so only the listed sites can show the chat in a frame. Every other page sends `frame-ancestors 'self'`.
- **Keys.** The model key and the Supabase secret key exist only as server environment variables on the chat deployment. A model key saved in `/admin` is encrypted in the database and never sent back to the browser.
- **Database.** Every table (bookings, call backs, settings) has row level security on and no policies. Only the server, with the secret key, can write, and nothing can read the tables from a browser.
- **Admin.** `/admin` is closed until `ADMIN_PASSWORD` is set. A password changed in `/admin` is stored only as a scrypt hash; the env password is compared in constant time; the browser keeps only an HMAC of it in an httpOnly, SameSite=Strict cookie for 8 hours. Changing the password signs everyone out. CSV cells are escaped so a spreadsheet cannot run them as formulas.
- **Lead emails.** The SMTP password lives only in Vercel. Emails carry the lead's key details and a link to `/admin`; the page itself still needs the password. The notification address can only be changed by a signed-in admin.
- **Saving.** The model can only show a booking card. A row is written only when the customer presses Confirm, and every field is validated on the server.
- **Messages from the frame.** The embed script only reacts to messages from the chat's own origin.
- **Rate limit (to add).** `/api/chat` has no rate limit yet. Before heavy traffic, add one, for example with the Vercel Firewall rate-limiting rules on `/api/chat`, and keep the OpenAI project budget limit.

---

## 7. Keeping answers correct

The assistant's facts come from [`src/data/site-data.json`](../src/data/site-data.json), a snapshot of the site from 6 December 2026, plus whatever the team adds in `/admin`. No code change or redeploy is needed for these:

- **Packages:** change a price, name or what is included, hide a package or add one. The chat, booking card and Confirm check use it from the next question.
- **Approved answers:** answer the questions listed under **Needs an answer** (thumbs-down replies and handed-off questions), or add one directly.
- **Documents:** upload PDF, DOCX, TXT or MD guides and policies. The chat searches them when the other sources do not answer and names the document under the reply. Approve or dismiss the answers it suggests from each file. Delete a document to stop it being used.

For bigger changes, edit the matching entry in `site-data.json` (prices are per person, in the currency the package page shows) and commit to the main branch; Vercel redeploys on its own.

Topics the site does not answer (for example time slots or a phone number) are listed under `unknown_on_site`. For these the chat says it is not sure and offers a call back. Once the site publishes an answer, add it to the data and remove the topic from that list.

---

## 8. Before going live

- [ ] Supabase tables created, secret key set
- [ ] OpenAI project with a budget limit, key set
- [ ] `EMBED_ALLOWED_ORIGINS` lists every live origin (with and without `www`)
- [ ] Subdomain added and showing as valid in Vercel
- [ ] Test booking and test call back saved, then deleted
- [ ] `ADMIN_PASSWORD` set and shared only with the team
- [ ] Lead emails set up and a test email received, or someone on the team checks `/admin` daily
- [ ] Rate limit on `/api/chat`

---

## 9. Removing it

Delete the script tag from the site. Nothing else on the main site changes. The chat deployment can be paused or deleted in Vercel at any time.
