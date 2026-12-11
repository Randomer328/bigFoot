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
