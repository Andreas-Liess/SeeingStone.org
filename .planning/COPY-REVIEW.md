# Copy review — please approve before anything goes live

Nothing in this file is live. The redesign keeps all existing wording word for word.
Part 1 lists the changes I recommend but have NOT made. Part 2 is the full record of what is new or moved.

## Part 1 — Decisions for you (recommended, not applied)

| # | Where | Now (your original wording) | Recommendation | Why |
|---|---|---|---|---|
| 1 | Privacy claims, 01–03 | GDPR compliant. | Built for GDPR. | "GDPR compliant" is a legal status. Nothing exists yet that could comply, and competitors can send a warning letter (UWG § 5). Same in German: "DSGVO-konform." → "Für die DSGVO gebaut." |
| 2 | Footer (all pages) | © 2025 Schwerkraft. | © 2026 Schwerkraft. | Stale year next to a 2026 photo caption. |
| 3 | Hero lead | …keeping 100% of your data on your own servers. | …keeping 100% of your data on your own device or servers. | Every other section says "device". One story everywhere. |
| 4 | For You | Run Schwerkraft on your Laptop… | …on your laptop… | Capital L is a German habit; reads as a typo in English. |
| 5 | For Small Teams | …your Self Hosted OR European, GDPR-compliant LLM… | …your self-hosted or a European, GDPR-compliant LLM… | Capitals read as shouting. |
| 6 | Why Schwerkraft | You install the analysis layer on top! | You install the analysis layer on top. | The only exclamation mark on the site; clashes with the calm tone. |
| 7 | Outcome as a Service, 02 | Our engineers set it up… | I set it up… / We set it up… | Only if you work alone today. A lawyer may ask "which engineers?" |
| 8 | Privacy eyebrow | Private data // your control | Private data · your control | "//" looks like code; nothing else on the site uses it. |
| 9 | Founder caption | ICC International Commercial Mediation Competition, 2026 | keep, or add your role | Confirm it is correct and that you want ICC named. |
| 10 | German version: card names | SEARCH · PEOPLE GRAPH · SIGNALS · NEXT ACTIONS (kept in English as product names) | keep, or SUCHE · PERSONENGRAPH · SIGNALE · NÄCHSTE SCHRITTE | You asked to keep product names. A German reader may expect German labels. Your call. |
| 11 | Stay in touch, card 03 label | Tell us what you want Schwerkraft to remember. (DE: Sagen Sie uns, …) | Tell me what you want Schwerkraft to remember. (DE: Sagen Sie mir, …) | The card speaks as "I" ("Tell me what you need"); "us" in the next line clashes. |

## Part 1b — New wording I wrote (needs your OK too)

- Hero marker: "In development · Built with its first users"
- Demo caption: "The brief first. The evidence one click deeper." / "Press “Evidence” or any source link."
- Founder line: "I build Schwerkraft together with its first users. Every conversation starts with how you work — not with a pitch."
- Stay in touch: "No funnel. No pitch." / "Three ways to stay in touch. Pick the one that suits you." / "Write to me — I read and answer every message myself." / "You hear from me when there is real progress — nothing else." / "Tell me what you need" / "Opens your email app. Nothing you type is stored on this website."
- Trust lines: "Conversations stay confidential. Logos or testimonials are never expected." / "This website sets no cookies, uses no tracking and loads nothing from third parties." + button "Check this page" (counts cookies and outside requests live in the visitor's browser).
- German version: complete translation, formal "Sie"; DPA → AVV; "human capital" → "soziales Kapital" (Humankapital was "Unwort des Jahres" 2004).

## Part 2 — Changes made after the first diff (moved, not reworded)
- "Most businesses and individuals already have mountains of wisdom…" moved from "The people layer" to the lead of "What it does" (it repeated the sentence above it).
- Demo data made consistent: 14 matches = 7 email threads + 3 PDFs + 2 calendar entries + 2 contacts; the evidence table now ends with "+5 · 4 older email threads and 1 calendar entry — not relevant for this call."
- Search card: two matched snippets added under the counts.
- Navigation: "EN / DE" switch; "Menu" button on phones.

## Appendix: full diff, old site vs. redesign (English)

## Changed wording

| # | Where (section) | Old | New | Reason |
|---|---|---|---|---|
| 1 | Page `<title>` | `"Schwerkraft \| Intelligence without surrendering your data"` | `"Schwerkraft — Intelligence without surrendering your data"` | |
| 2 | Navigation | `"Features"` | `"Product"` | |
| 3 | Navigation | `"Why Schwerkraft"` | `"Approach"` | |
| 4 | Navigation | `"Get Access"` | `"Stay in touch"` | |
| 5 | Hero (primary CTA) | `"Explore Features"` | `"Explore Features →"` | |
| 6 | Hero demo (prompt label) | `"USER"` | `"Ask"` | |
| 7 | Hero demo (status line) | `"Thinking"` | `"Brief ready · 14 sources checked on this device"` | |
| 8 | Hero demo (brief heading) | `"BEFORE THE CALL"` | `"Before the call"` | |
| 9 | Hero demo (call-out label) | `"BEST MOVE:"` | `"Best move"` | |
| 10 | The people layer (section eyebrow) | `"THE PEOPLE LAYER"` | `"The people layer"` | |
| 11 | The people layer (intro copy) | `"Your business already has the answers."`<br>`"They are buried in emails, PDFs, attachments, and old threads."`<br>`"Schwerkraft pulls them together and links every useful detail to a person."` | `"Your business already has the answers. They are buried in emails, PDFs, attachments, and old threads. Schwerkraft pulls them together and links every useful detail to a person."` | |
| 12 | The people layer (four points) | `"Who said what. Who promised what. What changed. What to do next."` | `"01"` `"Who said what."`<br>`"02"` `"Who promised what."`<br>`"03"` `"What changed."`<br>`"04"` `"What to do next."` | |
| 13 | What it does (section eyebrow) | `"WHAT IT DOES"` | `"What it does"` | |
| 14 | Privacy (section eyebrow) | `"PRIVATE DATA // YOUR CONTROL"` | `"Private data // your control"` | |
| 15 | Privacy (heading) | `"YOUR DATA STAYS YOURS"` | `"Your data stays yours."` | |
| 16 | Privacy (three statements) | `"Your database lives on your device. We do not access it. GDPR compliant."` | `"01"` `"Your database lives on your device."`<br>`"02"` `"We do not access it."`<br>`"03"` `"GDPR compliant."` | |
| 17 | Privacy (architecture diagram heading — reused from `Outcome as a Service`) | `"You choose where intelligence runs."` | `"You choose where intelligence runs"` | |
| 18 | Privacy (architecture diagram options — extracted from `01 Choose the Boundary`) | `"GDPR-compliant EU hosting, your private cloud, or fully on-premise."` | `"GDPR-compliant EU hosting"`<br>`"Your private cloud"`<br>`"Fully on-premise"` | |
| 19 | Why Schwerkraft (intro copy) | `"Your PC becomes the place where business memory lives."`<br>`"You install the analysis layer on top!"`<br>`"Build intelligence around the data you already control."` | `"Your PC becomes the place where business memory lives. You install the analysis layer on top! Build intelligence around the data you already control."` | |
| 20 | Why Schwerkraft — For You (subheading) | `"WHAT YOU GET"` | `"What you get"` | |
| 21 | Why Schwerkraft — For Small Teams (body copy) | `"Turn scattered company memory into shared context."`<br>`"Clients. Suppliers. Deals. Old threads. Important PDFs."`<br>`"Every contact, thread, and agreement feeds one company network."` | `"Turn scattered company memory into shared context. Clients. Suppliers. Deals. Old threads. Important PDFs. Every contact, thread, and agreement feeds one company network."` | |
| 22 | Why Schwerkraft — For Small Teams (subheading) | `"WHAT YOU GET"` | `"What you get"` | |
| 23 | Stay in touch — 02 Get early access (heading; vs. `pages/signup/index.html`) | `"Get Early Access"` | `"Get early access"` | |
| 24 | Stay in touch — 02 Get early access (button; vs. `pages/signup/index.html`) | `"Get Early Access"` | `"Get early access"` | |

## New wording

| # | Where | New text |
|---|---|---|
| 1 | Navigation (skip link) | `"Skip to content"` |
| 2 | Navigation | `"Privacy"` |
| 3 | Navigation | `"Founder"` |
| 4 | Navigation (language switch) | `"DE"` |
| 5 | Hero (status badge) | `"In development · Built with its first users"` |
| 6 | Hero demo (window header) | `"Schwerkraft / Private workspace"` |
| 7 | Hero demo (tab) | `"Brief"` |
| 8 | Hero demo (tab) | `"Evidence"` |
| 9 | Hero demo (badge) | `"On this device"` |
| 10 | Hero demo (demo block — Brief additions & Evidence tab) | Demo/example content: adds numbered indices (`"01"`–`"03"`) and source links (`"2 sources →"`, `"2 sources →"`, `"3 sources →"`) to the three Monica renewal brief items; right-hand brief context for `"Tomorrow 10:00"` (`"Renewal call — Monica + Daniel"`), contact cards for `"Monica Weber"` (`"MW"`, `"Main relationship owner. Waiting on pricing and DPA."`) and `"Daniel Kraus"` (`"DK"`, `"New"`, `"Finance approver. One earlier thread about invoice errors."`), and match counts (`"14 matches"`, `"7 email threads"`, `"3 PDFs"`); plus the `"Evidence"` view with query summary (`"Query “Monica”"` — `"14 matches"`, `"7 email threads"`, `"3 PDF attachments"`, `"2 calendar entries"`, `"1 contact record"`, `"1 old proposal"`), filter bar (`"Showing sources for —"`, `"Show all"`), and a 9-row source table (`#`, `Type`, `Source`, `Date`, `Who`, `Signal`, `Status`) listing example emails, PDFs (`DPA_Revised.pdf`, `Proposal_Q2_Renewal.pdf`, `Contract_Draft_v4.pdf`), calendar invite, and contacts with statuses (`OPEN`, `NOT SENT`, `TERM`, `MISMATCH`, `RISK`, `UPCOMING`, `NEW`, `ACTIVE`). |
| 11 | Hero demo (footer) | `"Sources: email · attachments · calendar · contacts"` |
| 12 | Hero demo (footer status) | `"● Read on this device"` |
| 13 | Hero demo (caption) | `"The brief first. The evidence one click deeper."` |
| 14 | Hero demo (caption) | `"Press “Evidence” or any source link."` |
| 15 | What it does — SEARCH (demo block) | Demo/example content: search result breakdown for `"Monica"` (`"14 matches"`) listing `"Email threads"` (`7`), `"PDF attachments"` (`3`), `"Calendar entries"` (`2`), `"Contact record"` (`1`), and `"Old proposal"` (`1`). |
| 16 | What it does — PEOPLE GRAPH (description) | `"See who knows whom, and why it matters."` |
| 17 | What it does — PEOPLE GRAPH (demo block) | Demo/example content: interactive graph with 5 nodes (`"YOU"`, `"MW"` / `"Monica Weber"`, `"DK"` / `"Daniel Kraus"`, `"MS"` / `"Markus Stein"`, `"ER"` / `"Elena Rossi"`) with relationship/context blurbs tied to Monica's renewal and invoice-error history, plus a selected-node summary for `"Daniel Kraus"` (note: the extracted node descriptions also contain stray `">` characters at the end of each blurb). |
| 18 | What it does — SIGNALS (description) | `"Pull out dates, tasks, IDs, and promises."` |
| 19 | What it does — SIGNALS (demo block) | Demo/example content: 4 extracted signal cards tied to Monica's renewal — `"DATE"` (`"Friday — revised DPA due"`, `"“Security questionnaire / DPA”, 08 Nov"`), `"TASK"` (`"Send DPA_Revised.pdf to Monica"`, `"Derived from your promise"`), `"ID"` (`"Contract_Draft_v4.pdf"`, `"Missing the 12% renewal discount"`), and `"PROMISE"` (`"12% discount if signed before month-end"`, `"Proposal_Q2_Renewal.pdf"`). |
| 20 | What it does — NEXT ACTIONS (description) | `"Prep meetings. Draft follow-ups. Catch what slipped."` |
| 21 | What it does — NEXT ACTIONS (demo block) | Demo/example content: 3 action cards — `"Prep: renewal call brief"` (`"3 findings · best move ready"`, `"Today"`), `"Draft: follow-up to Monica"` (`"“The revised DPA is ready, but I do not see it in the sent thread…”"`, `"Draft"`), and `"Slipped: revised DPA promised"` (`"Promised 08 Nov · never sent"`, `"3 days late"`). |
| 22 | Privacy (architecture diagram heading) | `"Your device"` |
| 23 | Privacy (architecture diagram label) | `"Emails"` |
| 24 | Privacy (architecture diagram label) | `"PDFs"` |
| 25 | Privacy (architecture diagram label) | `"Attachments"` |
| 26 | Privacy (architecture diagram label) | `"Calendar"` |
| 27 | Privacy (architecture diagram label) | `"Contacts"` |
| 28 | Privacy (architecture diagram label) | `"Notes"` |
| 29 | Why Schwerkraft — For You (card index) | `"01"` |
| 30 | Why Schwerkraft — For Small Teams (card index) | `"02"` |
| 31 | Outcome as a Service (section eyebrow) | `"How it starts"` |
| 32 | Founder (photo caption) | `"ICC International Commercial Mediation Competition, 2026"` |
| 33 | Founder (section eyebrow) | `"Founder"` |
| 34 | Founder (heading) | `"Andreas Liess"` |
| 35 | Founder (role) | `"Founder, Schwerkraft"` |
| 36 | Founder (placeholder copy) | `"[Founder story — 120 to 180 words, first person. Text follows.]"` |
| 37 | Founder (note) | `"I build Schwerkraft together with its first users. Every conversation starts with how you work — not with a pitch."` |
| 38 | Founder (email link) | `"andreas@schwerkraft.tech"` |
| 39 | Founder (social link) | `"LinkedIn"` |
| 40 | Stay in touch (section eyebrow) | `"Stay in touch"` |
| 41 | Stay in touch (heading) | `"No funnel. No pitch."` |
| 42 | Stay in touch (intro) | `"Three ways to stay in touch. Pick the one that suits you."` |
| 43 | Stay in touch — Card 01 (index) | `"01"` |
| 44 | Stay in touch — Card 01 (heading) | `"Write to me"` |
| 45 | Stay in touch — Card 01 (body) | `"I read and answer every message myself."` |
| 46 | Stay in touch — Card 01 (email) | `"andreas@schwerkraft.tech"` |
| 47 | Stay in touch — Card 01 (button) | `"Copy"` |
| 48 | Stay in touch — Card 02 (index) | `"02"` |
| 49 | Stay in touch — Card 02 (body — second sentence, after `"Early access is reviewed by hand."`) | `"You hear from me when there is real progress — nothing else."` |
| 50 | Stay in touch — Card 03 (index) | `"03"` |
| 51 | Stay in touch — Card 03 (heading) | `"Tell me what you need"` |
| 52 | Stay in touch — Card 03 (button) | `"Send by email →"` |
| 53 | Stay in touch — Card 03 (helper note) | `"Opens your email app. Nothing you type is stored on this website."` |
| 54 | Stay in touch (confidentiality note) | `"Conversations stay confidential. Logos or testimonials are never expected."` |
| 55 | Footer (privacy statement) | `"This website sets no cookies, uses no tracking and loads nothing from third parties."` |
| 56 | Footer (link) | `"Legal notice"` |
| 57 | Footer (link) | `"Privacy policy"` |
| 58 | Footer (language switch) | `"Deutsch"` |

## Removed wording

| # | Old page | Old text |
|---|---|---|
| 1 | `index.html`, `pages/features/index.html`, `pages/enterprise/index.html`, `pages/signup/index.html` (navigation) | `"Home"` |
| 2 | `index.html`, `pages/features/index.html`, `pages/enterprise/index.html`, `pages/signup/index.html` (navigation) | `"☰"` |
| 3 | `index.html` (modal) | `"×"` |
| 4 | `index.html` (modal) | `"Close"` |
| 5 | `pages/features/index.html` (`<title>`) | `"Features \| Schwerkraft"` |
| 6 | `pages/enterprise/index.html` (`<title>`) | `"Why Schwerkraft - Schwerkraft"` |
| 7 | `pages/enterprise/index.html` (section heading) | `"Why"` |
| 8 | `pages/enterprise/index.html` (bottom CTA button) | `"Get Access"` |
| 9 | `pages/enterprise/index.html`, `pages/signup/index.html` (footer) | `"© 2025 Schwerkraft. Database on your device. GDPR compliant."` |
| 10 | `pages/signup/index.html` (`<title>`) | `"Get Early Access \| Schwerkraft"` |
| 11 | `pages/signup/index.html` (intro) | `"For you or your team? Tell us what Schwerkraft should remember."` |
| 12 | `pages/signup/index.html` (form label) | `"Name"` |
| 13 | `pages/signup/index.html` (form label) | `"Email Address"` |
| 14 | `pages/signup/index.html` (form label) | `"Who is this for?"` |
| 15 | `pages/signup/index.html` (form label) | `"What should Schwerkraft remember?"` |
| 16 | `pages/signup/index.html` (reassurance note) | `"Database on your device. We do not access it. GDPR compliant."` |
| 17 | `components/demo-box-1-home/index.html` (`<title>`) | `"Demo Box 1 Home \| Schwerkraft"` |
