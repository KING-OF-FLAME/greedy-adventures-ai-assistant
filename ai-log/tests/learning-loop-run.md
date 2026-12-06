# Learning loop and packages manager, end-to-end run

Run on 2026-12-06 against a production build (`npm start`) with the file store,
gpt-4.1-mini, and a Playwright script driving the widget and /admin.

| Step | What was done | Result |
| --- | --- | --- |
| 1 | Asked "Is there parking at the Pokhara dropzone?" | Not in site data: the bot said it was not sure and offered a call back (getExperience, offerCallback) |
| 2 | Pressed "Not helpful" under the answer | Row saved in `feedback`; widget showed the thanks line |
| 3 | Opened /admin | "Needs an answer 1" listed the question and the bot's reply |
| 4 | Wrote an answer and pressed "Save as approved answer" | Row saved in `faqs`, feedback marked resolved, "Needs an answer 0", question listed under Approved answers |
| 5 | Asked the same question again | Answered directly from the approved answer, no tool call, no call-back card |
| 6 | Packages: changed Pokhara Deluxe from $750 to $799 | Override saved in `catalog_packages`, marked "added or edited here" |
| 7 | Asked "How much is skydiving in Pokhara?" | "from $799 to $1,200 per person" |
| 8 | Asked to book Pokhara Deluxe | Booking card price `$799`, `saved: false` until Confirm |

## Bug found and fixed in this run

Steps 5 and 7 first returned the old answers. The FAQ and package caches were
module variables, and Next loads the module once for server actions and once for
route handlers, so clearing the cache from /admin did not clear the copy the chat
route read. The caches now live on `globalThis` (shared within a process) with a
5 second lifetime, which also bounds the delay between separate serverless
functions on Vercel. After the fix, steps 5 and 7 changed on the very next question.
