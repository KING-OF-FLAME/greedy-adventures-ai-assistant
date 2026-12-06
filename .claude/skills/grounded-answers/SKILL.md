---
name: grounded-answers
description: Use when changing the system prompt, tools or reply logic, so answers stay inside site-data.json and unsure answers go to a human.
---

Facts only via tools, never pasted in the prompt. Prompt says: if the data lacks it, say not sure and offer a human; quote prices exactly with currency per person, never convert; first-timers get tandem. Anything in unknown_on_site triggers the hand-off card. Never promise availability. Tests: age limit -> hand-off; Pokhara -> 750/900/1,200 USD; Dubai in rupees -> no conversion, AED 2,749; Dubai weight -> women 90 kg/BMI 27.5, men 100 kg/BMI 30; bungee -> not offered, hand-off.
