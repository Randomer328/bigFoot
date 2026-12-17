# Transport Chatbot Implementation Plan

**Goal:** Implement the user-approved short transport enquiry with relevant follow-ups, review/edit and email handoff; publish to main while preserving other developers' changes.

**Design:** Land transport selects a configurable Transport department flow. Ask transport type, cargo, locations, timing, frequency and contact. Add temperature/records, container, handling/access or recurring-volume/contract questions only when matching answers justify them. Contact can be skipped and supplied in the email draft. Service categories and vehicle choices are requirements to discuss, not availability promises. Retain existing FAQs, range placeholders and other service flows.

**Source:** User-provided `TRANSPORT SERVICE (1).docx`, a questionnaire with no rates, capacities, temperature limits, payment policies or availability commitments. Do not publish the source file or invent those facts.

**Architecture:** Department fields, choices and conditions live in `chatbot-config.js`. The shared engine validates choices, pauses for FAQs, re-evaluates branches after edits and formats the reviewed summary. Existing UI renders responses safely as text. New departments can use the same field definitions and attach them to their service.

**Files:** `chatbot-config.js`, `chatbot-core.js`, `chatbot-ui.js`, `chatbot-loader.js`, chatbot documentation and focused regression tests. Page heads receive only a loader cache-version update so browsers load matching new assets.

- [x] Write and run failing tests for short flow, conditional questions, contact validation, editing, reset, draft encoding and legacy flows.
- [x] Implement editable transport content and generic conditional enquiry support.
- [x] Verify browser flows at desktop and 320/390px, text safety and exact email drafts; run all tests and publishing checks.
- [ ] Review, fetch/compare main again, stage only intended changes, push normally and verify deployment.

**Preservation baseline:** Synced 14 upstream commits by fast-forward to `41a91a5` before edits. Leave unrelated untracked `phase5/` untouched.

**Review:** Independent review found one missing contact-link handoff during transport FAQs. Fixed it with a failing-then-passing regression. All other reviewed behaviour passed. The recent upstream homepage, Solutions and Warehousing uploads omitted chat includes; restored only those two include tags and preserved their full current content.
