Part 4 of 5 (it failed to go earlier, sent now): save these as three skills, each at .claude/skills/SKILLNAME/SKILL.md.

chat-card. Description: Use when adding or changing a card in the chat, or the tool that renders it.
One card = one tool + one React component. Tool on server with zod input, reads only site-data.json, returns plain JSON. Render it with the matching component in src/components/cards/. Tokens only. Booking: proposeBooking shows the card (package, date, people, name, WhatsApp, Confirm); nothing saved until Confirm calls POST /api/bookings with zod; then a receipt card. Check: build passes, works at 375px, no DB row before Confirm, one after.

grounded-answers. Description: Use when changing the system prompt, tools or reply logic, so answers stay inside site-data.json and unsure answers go to a human.
Facts only via tools, never pasted in the prompt. Prompt says: if the data lacks it, say not sure and offer a human; quote prices exactly with currency per person, never convert; first-timers get tandem. Anything in unknown_on_site triggers the hand-off card. Never promise availability. Tests: age limit -> hand-off; Pokhara -> 750/900/1,200 USD; Dubai in rupees -> no conversion, AED 2,749; Dubai weight -> women 90 kg/BMI 27.5, men 100 kg/BMI 30; bungee -> not offered, hand-off.

theme-match. Description: Use for any UI work so it matches greedyadventures.com and avoids banned styles.
Tokens: bg white, text near-black, muted grey, border light grey, card radius ~16px, pill radius 9999px; font names from DevTools. Black pill primary, white pill secondary. Card: white, 1px border, image top, pill badge, title, grey icons, divider, From + bold price. Chat opens from a black pill bottom-right. Banned: orange, purple, gradients, glow, sparkle icons, default chat look. Check: grep for gradient, purple, violet, orange, sparkle in src/ finds nothing.
