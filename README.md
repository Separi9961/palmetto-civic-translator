# Palmetto Civic Translator

**By the people, for the people:** A mobile-first, bilingual (English/Spanish) civic web application that translates South Carolina municipal and county council agendas into plain-language summaries so residents can track local votes and submit public comments in under a minute.

🔗 **Live App:** `https://palmetto-civic-translator.vercel.app/`  
📄 **Governance Specs:** [`AGENTS.md`](./AGENTS.md) · [`SPEC.md`](./SPEC.md)

---

## Why This Exists

Local decisions on zoning, affordable housing, transit, public safety, and neighborhood grants have the most immediate impact on daily life—yet official meeting agendas are frequently buried inside multi-page PDFs across 46 separate county websites and fragmented portal platforms (CivicClerk, Govinity, IQM2, AgendaCenter).

**Palmetto Civic Translator** lowers that barrier to civic participation across South Carolina by:
- Translating dense ordinance language into **7th-to-8th-grade reading-level summaries** in **English and Spanish**.
- Providing neutral **"Who benefits / What to watch"** policy takeaways rather than partisan commentary.
- Connecting residents directly to their **verified Clerk to Council inbox or official Citizen Comment portal** with pre-formatted agenda citations.

---

## Core Features

- **Statewide 4-Region Navigation:** Filters agendas across all four official South Carolina regions (**Upstate, Midlands, Pee Dee, Lowcountry**) with dynamic jurisdiction dropdowns and multi-select **Neighborhood** and **Topic** chips (*Zoning, Affordable Housing, Transit, Public Safety, Neighborhood Grants*).
- **Persistent Bilingual Interface (EN / ES):** Toggles all UI chrome via local i18n dictionaries (`en.json`, `es.json`) and switches agenda summaries between `summary_en` and `summary_es` while updating `<html lang>` for screen readers.
- **Smart Public Comment Routing:** Automatically inspects each jurisdiction's verified contact record—generating a pre-filled `mailto:` constituent draft when a direct clerk email is available, or opening the county's official online Citizen Comment portal (e.g., Greenville County, Spartanburg County) in a new tab.
- **Resilient Live Feed + Offline Fallback:** Fetches a live, read-only CSV feed with an 8-second timeout and automatically falls back to `public/sample-agendas.json` so the site remains functional even if upstream feeds are temporarily unavailable.
- **Civic Transparency Modal ("How This Data Works"):** Displays feed status, last-updated timestamp, and direct links to official municipal and county portals grouped by region.

---

## Data Architecture & Governance

To keep maintenance sustainable across all 46 South Carolina counties without fragile scrapers or paid backend servers, the platform uses a **human-in-the-loop, two-tier ingestion model**:

| Tier | Scope | Source & Cadence |
| :--- | :--- | :--- |
| **Tier 1: Direct Metro Portals** | City of Columbia, Richland County, Lexington County, City of Greenville, Greenville County, Charleston County, Horry County | Weekly automated agenda reviews via **Gemini Scheduled Tasks** directly from official council portals (CivicClerk, Govinity, county council pages) |
| **Tier 2: Statewide Legal Notice Sweep** | Remaining 39 South Carolina counties | Weekly keyword sweep of **SCPublicNotices.com** for ordinances, rezonings, grants, and public hearings |
| **Contact Verification** | All 46 SC Counties + Municipalities | Audited against official municipal pages and the **2026 SC Association of Counties (SCAC) Clerks to County Council Directory** |

All reviewed records publish through a restricted, read-only Google Sheets CSV feed (`SC_Civic_Agenda_Feed`) adhering to a strict 11-column RFC 4180 schema:
`meeting_date | municipality | body | neighborhood_tags | topic | title_plain | summary_en | summary_es | pros_cons | contact_email | source_url`

---

## Accessibility, Privacy & Security Standards

Designed for public-sector viability and municipal deployment readiness:

- **ADA Title II & WCAG 2.1 AA / Section 508:** Built with semantic HTML landmarks (`<main>`, `<nav>`, `<header>`), skip-to-content navigation, full keyboard focus management (including modal focus trapping and restoration), and mathematically verified `>= 4.5:1` color contrast ratios across all UI pairs.
- **Zero-PII Privacy Architecture:** No user accounts, no tracking cookies, and no personal data collection; language preference is stored locally in `localStorage`.
- **Production Security Hardening (`vercel.json`):** Enforces strict Content Security Policy (`CSP`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Strict-Transport-Security` (HSTS).
- **Input & Protocol Sanitization:** Strictly validates `source_url` and `contact_email` values from the CSV feed—permitting only `https://` URLs and valid email addresses while rejecting `javascript:` or `data:` payloads.

---

## Tech Stack & Project Structure

- **Frontend:** Vite, React, TypeScript, CSS Design Tokens (`tokens.css`, `global.css`)
- **Testing:** Vitest, Testing Library, `axe-core` accessibility assertions, and custom contrast/security unit tests
- **Hosting:** Static deployment on Vercel (HTTPS + custom security headers)
- **Civic Automation & Agentic Workflow:** Directed via **Gemini Tasks** (research & weekly agenda ingestion) and **Google Antigravity** (agent-assisted engineering governed by `AGENTS.md` and `SPEC.md`)

```text
palmetto-civic-translator/
├── AGENTS.md                 # Non-negotiable WCAG 2.1 AA, plain-language, and privacy guardrails
├── SPEC.md                   # Product requirements and 11-column civic data schema
├── vercel.json               # Production HTTP security headers (CSP, HSTS, clickjacking defense)
├── public/
│   └── sample-agendas.json   # Verified statewide fallback dataset
└── src/
    ├── config.ts             # Live CSV endpoint, 4-region SC county map, and official portal directory
    ├── services/             # RFC 4180 CSV parser and live/fallback feed loader
    ├── components/           # FilterBar, AgendaCard, AgendaGrid, TransparencyModal
    ├── i18n/                 # English (en.json) and Spanish (es.json) plain-language dictionaries
    └── utils/                # Region/topic filters and dual mailto:/portal comment router
