# Bigfoot main-site assistant

The assistant runs entirely in the visitor's browser with predefined answers and a guided enquiry flow. No API, LLM, database or new dependency is required. It is included on all 21 BigFootGroup pages. Other group websites are unchanged.

## Edit answers and price ranges

Edit `sites/BigFootGroup/chatbot-config.js`:

- `services`: service descriptions, matching keywords, destination pages and price ranges.
- `faqs`: matching keywords and approved answers.
- `contact`: the existing main-site email, phone and contact page.
- `name` and `greeting`: assistant title and introduction.

Each service has an intentionally empty range:

```js
range: {min: null, max: null, currency: 'SGD', unit: 'per trip', note: ''}
```

Replace both `null` values with approved numeric values. Adjust the currency and unit and add a note explaining the scope, tax treatment and exclusions. A range is shown only when both endpoints are finite non-negative numbers in ascending order and currency and unit are present. Empty or invalid ranges display “A price range … has not been added yet” and offer to prepare an enquiry. Example numbers in comments are syntax examples only.

Ranges are service-level published guidance, not calculated or tailored quotations. If a service varies too much to give one meaningful range, leave it empty and use the enquiry flow. The assistant does not promise availability, booking confirmation, response times or exact prices.

## Visitor flow

The launcher appears at the bottom right. Visitors can choose price ranges, service information, contact details, or a guided enquiry. The enquiry asks for service, cargo requirements, locations and timing, then provides a copyable summary and an email draft for the visitor to review and send. Nothing sends automatically.

The panel starts at its content height and grows up to a viewport-safe maximum as messages arrive. A scrolling conversation area keeps the branded header and composer accessible. Topic cards use local inline SVG icons; approved ranges render as a card showing the currency, range, unit, scope note and quotation qualification. Empty ranges still show the unavailable message. Opening and message motion respect reduced-motion preferences.

“Start over” clears the conversation and collected details. Chat details live only in page memory, disappear on navigation/reload and are not saved to browser storage. Clipboard access happens only when the visitor clicks “Copy summary”. Opening the email draft passes the summary to their email application. The assistant cannot track shipments or act as a live agent; unknown questions offer topic buttons and a contact link.

## Performance and maintenance

Initial load adds only `chatbot-launcher.css` and `chatbot-loader.js`. The full styles, configuration, conversation engine and chat UI load on the first open; later opens reuse them. There are no polling loops, animation timers, third-party chat scripts or network calls for answers. A load failure offers a contact-page fallback and retry. The normal site remains usable if chat assets fail or JavaScript is disabled.

Preview from the repository root:

```powershell
python -m http.server 8766 --directory sites
```

Open `http://localhost:8766/BigFootGroup/`.

Verify from the repository root:

```powershell
node --test tests/*.test.cjs
python prepare-publish.py
```

The existing publish script copies these files with the rest of the main site. The work is local until published through the normal deployment workflow.

## Transport department enquiry

The user-supplied Transport Service questionnaire supplies enquiry requirements, not approved prices, capacity limits, payment policies or availability promises. Land transport now uses its short departmental flow:

1. Transport type: general cargo, container import/export, refrigerated, chilled/frozen delivery, warehouse transfer, retail delivery, pickup, manpower support or help choosing.
2. Cargo, quantity/weight/dimensions and special handling needs.
3. Collection/delivery locations, stops and access restrictions.
4. Start date and preferred times or appointment slots.
5. Frequency: one-time/ad hoc, daily, weekly, monthly or not sure.
6. Relevant follow-ups, then contact details. A visitor may skip contact details and add them in the email draft.
7. Review, edit, copy or open an email draft. Nothing is sent automatically.

Refrigerated/chilled/frozen answers trigger temperature, monitoring and records questions. Container work triggers import/export, container and stuffing requirements. Handling, manpower or access needs trigger vehicle/handling questions. Recurring work triggers trips, delivery points, duration and any relevant contract/billing requirements. Simple negations such as “no forklift” do not trigger those questions. This remains a deterministic keyword/choice system; it does not understand every phrasing as an LLM would.

Editing an answer re-evaluates the relevant questions, removes inactive fields from the final enquiry and asks newly necessary questions. FAQs can interrupt a question without losing the answer position; human handoff retains the email/phone/contact links. Reset clears the conversation and collected answers. Other departments retain their existing enquiries until their own source material is supplied.

## Adding future department material

Add an entry under `enquiryFlows` in `chatbot-config.js`, then assign its key to the appropriate service's `enquiry` property. Each field uses a unique `id`, human-readable `label` and `question`. Optional properties are `placeholder`, `options` (value/label pairs), `optional`, `validate: 'contact'` and `when`.

`when` is an OR list of conditions: `{field: 'type', values: ['container']}` matches a selected value, while `{fields: ['cargo'], keywords: ['forklift']}` checks positive keyword mentions. Fields are evaluated in definition order; conditions should reference earlier fields. The engine supports additional departments without changing its transport logic. Preserve approved service descriptions and price ranges when adding new material; route facts not supplied by a department to the team for confirmation.

The launcher cache version is updated across the main site when the engine/config/UI change together. The latest uploaded homepage, Solutions and Warehousing pages needed their chat includes restored; only those tags were added, preserving all other page content.

## Haulage department enquiry

The business-supplied `BigFoot_Haulage_Enquiry_Form_Short.docx` adds a separate Haulage service using the existing configurable engine. Its short flow collects import/export/local/other movement, cargo and container type/size, addresses/postal codes/site contacts and access limits, dates/time slots, one-off/regular frequency, loading/unloading responsibility, waiting/detention requirements, remarks and optional customer contact/reference details.

Reefer cargo triggers a temperature/instructions question; DG, oversized or fragile cargo triggers a special-handling details question; regular movements trigger an estimated-frequency question. These collect requirements for staff review and do not confirm dangerous-goods capability, availability, prices or a booking. The source's internal assigned-staff, quotation and booking-status fields are excluded from customer intake. Existing review/edit, email draft, contact validation, FAQ interruption and reset behaviour is reused. The document itself is not published.

## Warehouse rental enquiry

The business-supplied `Q&A WAREHOUSE RENTAL.docx` attaches a Warehouse rental flow to the existing Warehousing service. The document is a questionnaire, not an answered policy or rate sheet. The short flow collects goods/quantity/dimensions and racking/floor preferences, ambient/air-conditioned/temperature-sensitive requirements, start date/duration, inbound/outbound activity, requested handling/transport support, optional commercial preferences and optional company/business/contact details.

Temperature-sensitive cargo or a selected temperature requirement triggers a conditions question. Hazardous, flammable or fragile goods trigger an assessment-details question, not automatic acceptance. Regular/container activity triggers frequencies, movements/month, arrival vehicle and unstuffing details. Selected warehouse support triggers forklift, pick/pack, labelling/repacking, WMS and operating-hours access requirements. Selected transport support triggers delivery locations and any urgent/same-day request; it does not promise availability. The form's short/medium/long duration bands are customer preferences, not minimum rental terms.

Pricing-basis and facilities FAQs describe information to supply for staff confirmation; they do not invent rates, 24-hour access, available capacity or contract policies. Existing conditional editing, negation handling, human handoff, contact validation, summary/email encoding and reset are reused. Freight/customs/specialist/moving flows remain generic until department material is supplied. The source document is not published.
