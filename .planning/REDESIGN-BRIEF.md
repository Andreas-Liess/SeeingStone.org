# Schwerkraft redesign — brief (Nov 2026)

## Job of the site
A leave-behind. Visitors have already talked to the founder (customer-discovery conversation, no pitch).
The site must make them think "that's good, that's memorable", and make it easy to stay in touch.
It is not a sales funnel.

## Audience
Solo professionals first (mediators, lawyers, consultants; worldwide: DE, CA, AU, IL, LatAm),
plus mid-sized German law firms and some SMEs. English primary, full German version (formal "Sie").

## Principles
1. Trust through restraint. Calm, light, precise. No hype words.
2. Hybrid: Apple-clean overview first, Bloomberg-dense detail one click deeper.
   The product window shows this literally: Brief (paper) -> Evidence (dark terminal table).
3. Power through typography: Source Serif 4 (headlines), Inter (UI/body), IBM Plex Mono (data, labels).
4. Colour: paper #FAFAF7, sage tints, ink #17201B. Muted brass #8A6B35 has one job: what matters most
   (key number, open/slipped items, active state). Never decorative, never large areas.
5. Practise what we preach: no cookies, no storage, no tracking, no third-party requests,
   self-hosted fonts, strict CSP. The site says so, and it is verifiably true.
6. Existing product names and descriptions stay word for word. Every wording change needs founder approval
   (see COPY-REVIEW.md).

## Structure (one page + legal)
Hero -> product window (brief/evidence) -> The people layer -> What it does (4 capabilities with mini
visuals, one consistent example story: Monica's renewal call) -> Privacy (claims + device boundary diagram)
-> Why + For You / For Small Teams -> Outcome as a Service (3 steps) -> Founder (ICC portrait, story
placeholder) -> Stay in touch (write to me / get early access / tell me what you need; all mailto, nothing
stored) -> footer (legal notice, privacy, language).

## Files
- index.html (EN), de/index.html (DE)
- legal-notice/, privacy/, de/impressum/, de/datenschutz/
- assets/css/site.css, assets/js/site.js, assets/fonts/*, assets/img/founder-*.webp
- vercel.json: redirects from old /pages/* URLs, security headers (CSP etc.)

## Open items (founder)
- Founder story (120–180 words, first person), LinkedIn URL, confirm name spelling and photo caption.
- Impressum data: full name, street address, email; phone optional.
- Business email address on the domain (placeholder: andreas@schwerkraft.tech).
- Hosting: Vercel Hobby is non-commercial and has no DPA -> Vercel Pro or an EU static host.
- ICC photo: copyright is ICC's ("All rights reserved") -> written permission before going live.
- Approve COPY-REVIEW.md (incl. "GDPR compliant", "Our engineers", © year).
