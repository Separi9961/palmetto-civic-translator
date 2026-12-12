# SPEC.md — Palmetto Civic Translator

## Overview
A mobile-first, accessible web application that translates public meeting agendas from the **City of Columbia**, **City of Greenville**, and all **46 South Carolina counties** into plain-language summaries for local residents.

## Data Source
- **Live Feed:** Publicly published CSV URL from the `SC_Civic_Agenda_Feed` Google Sheet.
- **Fallback:** Local `sample-agendas.json` file containing representative sample items across all 4 South Carolina regions (**Upstate**, **Midlands**, **Pee Dee**, and **Lowcountry**) so the app remains functional if the live feed is unreachable.
- **Expected Columns (11-column schema):**
  `meeting_date`, `municipality`, `body`, `neighborhood_tags`, `topic`, `title_plain`, `summary_en`, `summary_es`, `pros_cons`, `contact_email`, `source_url`

## Core Features
1. **Two-Level Region & Jurisdiction Filter**
   - Top-level Region toggle buttons for **All**, **Upstate**, **Midlands**, **Pee Dee**, and **Lowcountry** covering City of Columbia, City of Greenville, and all 46 South Carolina counties.
   - Second-level accessible Jurisdiction `<select>` dropdown dynamically populated with only the municipalities and counties present in the active feed for the chosen region.
   - Updates visible agenda cards and available neighborhood chips dynamically.

2. **Neighborhood & Topic Filter Chips**
   - Multi-select chips for neighborhoods and local communities present in the scoped region/jurisdiction (e.g., Eau Claire, Five Points, Rosewood, Shandon, West Greenville, Nicholtown, Greer, plus statewide county communities).
   - Topic filters for **Zoning**, **Affordable Housing**, **Transit**, **Public Safety**, and **Neighborhood Grants**.

3. **Bilingual Toggle (English / Español)**
   - Persistent header switch that translates all UI chrome (buttons, headings, dropdowns, filter labels, portal hints) via i18n JSON files and swaps card text between `summary_en` and `summary_es`.

4. **Dual Public Comment Action Button (`mailto:` & Web Portal)**
   - Displayed on every agenda card based on `contact_email`:
     - If `contact_email` contains `@`, renders **"Draft Public Comment"** as a pre-filled `mailto:` link setting the subject line to `Public Comment: [title_plain] ([meeting_date])` and pre-filling a polite, editable constituent template.
     - If `contact_email` starts with `http://` or `https://`, renders **"Open Public Comment Form"** as an external link (`target="_blank" rel="noopener noreferrer"`) with an accessible hint noting that it opens an official external government portal.

5. **Civic Transparency Modal ("How This Data Works")**
   - Accessible link in the header/footer explaining the two-tier weekly ingestion model:
     - **Tier 1:** Direct municipal and county council portals (Columbia CivicClerk, Richland, Lexington, City of Greenville, Greenville County Govinity, Charleston, Horry).
     - **Tier 2:** Statewide legal and public hearing notices via `SCPublicNotices.com` covering remaining rural counties, audited against the SCAC Clerks to County Council Directory.
   - Groups official portal links by the 4 South Carolina regions and displays the feed's live/fallback status and last-updated timestamp.

## Layout & Accessibility
- **Mobile-first card layout:** Single-column stack on phones, responsive 2-to-3 column grid on desktop.
- **WCAG 2.1 AA / Section 508:** Full keyboard navigation across all region toggles, jurisdiction dropdown, filter chips, and modal controls; clear focus rings; semantic HTML landmarks; and 4.5:1 minimum text contrast.
