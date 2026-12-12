# AGENTS.md — Civic Tech & Public Accessibility Standard

## Mission
All software in this repository is built "by the people, for the people" for public and municipal deployment.

## Non-Negotiable Guardrails
1. Accessibility (WCAG 2.1 AA / Section 508):
   - Use semantic HTML landmarks (<main>, <nav>, <header>, <section>).
   - Maintain color contrast ratios of at least 4.5:1 for normal text.
   - Every interactive chart or GIS map MUST include an accessible data table fallback and full keyboard navigation.
2. Plain Language & Inclusion:
   - Write all UI labels and policy summaries at a 7th-to-8th-grade reading level.
   - Structure text strings in i18n JSON files to support English and Spanish.
3. Civic Transparency & Privacy:
   - Cite the exact municipal, county, or federal data source and last-updated timestamp on every view.
   - Never collect or store personally identifiable citizen data (PII) without explicit consent and clear deletion controls.
4. Verification:
   - Generate automated unit tests for every data pipeline and API route.
   - Never modify database schemas without pausing for human approval in the Review tab.
