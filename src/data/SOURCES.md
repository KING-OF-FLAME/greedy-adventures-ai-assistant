# Sources for site-data.json

All pages were read on 6 December 2026 from https://greedyadventures.com. `site-data.json` is the only source of facts for the assistant.

| Page | Used for |
|---|---|
| https://greedyadventures.com/ | Tagline, promises, destination cards (homepage "From" prices), experience list, call-back form |
| https://greedyadventures.com/destinations/pattaya/sea-view-tandem-skydive-pattaya | Pattaya tandem: 4 packages (THB), inclusions, itinerary, FAQs, media |
| https://greedyadventures.com/destinations/pattaya/aff-course-pattaya | AFF Course (THB 85,800, 8 days, 7 jumps) |
| https://greedyadventures.com/destinations/pattaya/a-license-course-pattaya | A License Course (THB 155,800, 16 days, 25 jumps) |
| https://greedyadventures.com/destinations/dubai/palm-tandem-skydive-dubai | Dubai tandem (AED 2,749), weight and BMI limits, FAQs, media |
| https://greedyadventures.com/destinations/mount-abu/mount-abu-tandem-skydiving | Mount Abu tandem: 2 packages (INR), age 12+, max weight 113 kg, FAQs, media |
| https://greedyadventures.com/destinations/nepal/tandem-skydive-pokhara-nepal | Pokhara tandem: 3 packages (USD), weight limit 95 kg, FAQs, media |
| https://greedyadventures.com/destinations/dubai | Destination tagline |
| https://greedyadventures.com/destinations/nepal | Destination tagline |
| https://greedyadventures.com/destinations/mount-abu | Destination tagline |
| https://greedyadventures.com/cancellations | Cancellation policy (last updated November 2026) |

## Media
Photo and video URLs are `https://v2studio.greedyadventures.com/api/public/media/<id>`, taken from the `<img>` and `<video>` tags on the pages above. Every URL in `site-data.json` was checked with a HEAD request: photos return `image/webp`, videos return `video/mp4`. Video captions are the "Highlights" captions on each page, in order.

## The site's own mismatches
The homepage destination cards show different "From" prices than the package pages. We use the package-page prices.

| Experience | Homepage card | Package page |
|---|---|---|
| Pokhara tandem | US$400 | $750 |
| Mount Abu tandem | ₹29,999 | ₹35,400 |
| Dubai Palm tandem | AED 2,199 | AED 2,749 |
| Pokhara altitude | 10,000 ft | 13,000 ft |

## Differences from the planning notes
The planning notes said no age limits and no weight limits except Dubai's are on the site. The pages say more:
- Mount Abu states a minimum age of 12+ (parental or guardian consent for 12–17) and a maximum weight of 113 kg, with surcharges in the 95–104 kg and 105–113 kg bands.
- Pokhara states a weight limit of 95 kg including clothing.

These are in the data. Age is still unknown for Pattaya, Dubai, Pokhara and both courses, and weight is still unknown for Pattaya and both courses (see `unknown_on_site`).

## Text kept as written
Package and FAQ text is copied as the site wrote it, including small slips (for example "One dedicated cameramen" on the Pokhara VIP package).
