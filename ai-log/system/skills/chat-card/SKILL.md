---
name: chat-card
description: Use when adding or changing a card in the chat, or the tool that renders it.
---

One card = one tool + one React component. Tool on server with zod input, reads only site-data.json, returns plain JSON. Render it with the matching component in src/components/cards/. Tokens only. Booking: proposeBooking shows the card (package, date, people, name, WhatsApp, Confirm); nothing saved until Confirm calls POST /api/bookings with zod; then a receipt card. Check: build passes, works at 375px, no DB row before Confirm, one after.
