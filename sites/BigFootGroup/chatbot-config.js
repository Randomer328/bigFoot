/* EDIT THIS FILE to maintain the assistant. No build or API key needed.
 * All ranges are intentionally empty. Replace null with approved numbers,
 * set the currency and unit, and explain what the range covers in note.
 * Example syntax only: {min: 120, max: 240, currency: 'SGD', unit: 'per trip', note: 'Standard loads only; excludes GST.'}
 * Do not publish example numbers as actual business prices.
 */
(function (root) {
  const config = {
    name: 'Bigfoot Assistant',
    greeting: 'Hello! Let’s find the right way forward. I can help with service questions, price ranges and preparing an enquiry.',
    contact: {email: 'enquiries@bigfoot.com.sg', phone: '+6598995999', phoneLabel: '+65 9899 5999', page: 'contact.html'},
    services: [
      {id: 'haulage', title: 'Haulage', enquiry: 'haulage', keywords: ['haulage', 'haulier', 'hauliers'], page: 'solutions.html#transportation',
        description: 'Prepare an import, export or local haulage enquiry. Share cargo/container details, collection and delivery arrangements, timing and site requirements. Our team will confirm suitability, availability and the quotation.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per movement', note: ''}},
      {id: 'land', title: 'Land transport', enquiry: 'transport', keywords: ['land', 'transport', 'truck', 'trucking', 'delivery', 'road', 'refrigerated', 'chilled', 'frozen', 'pickup'], page: 'solutions.html#transportation',
        description: 'Road transport for your cargo. Share collection and delivery locations, cargo type, dimensions or weight, and your preferred date.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per trip', note: ''}},
      {id: 'freight', title: 'Freight forwarding', keywords: ['freight', 'shipping', 'sea', 'air', 'import', 'export'], page: 'solutions.html#3pl',
        description: 'Freight forwarding for shipments by air or sea. Share origin, destination, cargo details and your preferred shipping method.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per shipment', note: ''}},
      {id: 'customs', title: 'Customs clearance', keywords: ['customs', 'clearance', 'permit'], page: 'solutions.html#3pl',
        description: 'Help coordinating cargo clearance requirements. The team can confirm the documents needed for your specific shipment.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per shipment', note: ''}},
      {id: 'storage', title: 'Warehousing', enquiry: 'warehouse', keywords: ['warehouse', 'warehousing', 'storage', 'cold storage', 'pallet'], page: 'solutions.html#warehousing',
        description: 'Warehousing and storage enquiries. Tell us your goods, volume, required temperature and storage duration so the team can advise.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per pallet / month', note: ''}},
      {id: 'moving', title: 'Packing & moving', keywords: ['packing', 'packers', 'moving', 'movers', 'relocation'], page: 'solutions.html#supply-chain',
        description: 'Packing and moving support. Share what needs moving, the locations, access requirements and your preferred date.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per move', note: ''}},
      {id: 'specialist', title: 'Specialist cargo', keywords: ['specialist', 'oversized', 'heavy', 'project'], page: 'solutions.html#supply-chain',
        description: 'For unusual loads and specialist requirements, share cargo dimensions, weight and handling needs for the team to review.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per project', note: ''}}
    ],
    // Department questionnaires are enquiry requirements, not promises of availability.
    // Add future departments here and set the relevant service's enquiry key.
    enquiryFlows: {
      warehouse: {
        title: 'Warehouse rental enquiry',
        source: 'Q&A WAREHOUSE RENTAL questionnaire supplied by the business; no rental rates, availability or minimum terms supplied.',
        fields: [
          {id: 'goods', label: 'Goods / storage quantity and layout', question: 'What goods do you want to store? Include pallets/cartons, CBM or square feet, dimensions/weight if known, and any racking or floor-storage preference.', placeholder: 'Goods, pallets/cartons, CBM/sq ft, racking/floor'},
          {id: 'facility', label: 'Storage environment', question: 'What storage environment do you need? Our team will confirm suitability and available space.', options: [
            {value: 'ambient', label: 'Ambient'}, {value: 'aircon', label: 'Air-conditioned'},
            {value: 'temperature', label: 'Temperature-sensitive / discuss requirements'}, {value: 'unsure', label: 'Not sure yet'}
          ]},
          {id: 'timing', label: 'Storage start / duration', question: 'When do you need storage, for how long, and is it temporary or ongoing? You can say not sure if the dates are not fixed.', placeholder: 'Start date, duration, temporary or ongoing'},
          {id: 'activity', label: 'Inbound / outbound activity', question: 'What inbound and outbound activity do you expect?', options: [
            {value: 'occasional', label: 'Storage / occasional movements'}, {value: 'regular', label: 'Regular inbound and outbound'},
            {value: 'container', label: 'Container arrivals'}, {value: 'unsure', label: 'Not sure yet'}
          ]},
          {id: 'support', label: 'Additional support', question: 'Do you need warehouse handling/reporting support, transportation, or will you make your own arrangements?', options: [
            {value: 'none', label: 'No extra support / own arrangements'}, {value: 'handling', label: 'Warehouse handling / reporting'},
            {value: 'transport', label: 'Transportation'}, {value: 'both', label: 'Handling and transportation'}, {value: 'unsure', label: 'Not sure yet'}
          ]},
          {id: 'temperature', label: 'Temperature requirements', question: 'What temperature conditions and product instructions should our team assess? You can say not sure if the requirements are still being confirmed.', when: [
            {field: 'facility', values: ['temperature']},
            {fields: ['goods'], keywords: ['temperature sensitive', 'refrigerated', 'chilled', 'frozen', 'cold storage']}
          ]},
          {id: 'special', label: 'Special handling / cargo assessment', question: 'Please describe the hazardous, flammable, fragile or special handling requirements and any safety/handling documents for our team to assess.', when: [
            {fields: ['goods'], keywords: ['hazardous', 'flammable', 'fragile', 'dangerous goods', 'dg']}
          ]},
          {id: 'movements', label: 'Inbound / outbound movement details', question: 'How often will goods arrive and leave, and how many inbound/outbound movements per month? Will they arrive by container, truck or van? Mention container unstuffing if needed.', when: [
            {field: 'activity', values: ['regular', 'container']}, {fields: ['goods'], keywords: ['container', 'containers']}
          ]},
          {id: 'handling', label: 'Warehouse handling support', question: 'What handling or reporting support is needed? Mention forklift handling, picking/packing, labelling/repacking, inventory/WMS reports or access during operating hours. The team will confirm arrangements.', when: [
            {field: 'support', values: ['handling', 'both']}
          ]},
          {id: 'transport', label: 'Transport details', question: 'What transportation support and usual delivery locations do you need? Mention any urgent or same-day delivery request for the team to confirm.', when: [
            {field: 'support', values: ['transport', 'both']}
          ]},
          {id: 'commercial', label: 'Commercial preferences', question: 'Any preferred budget, pricing basis (per pallet, CBM, square foot or dedicated space), monthly quotation or contract/billing requirements? Skip if none are set.', placeholder: 'Optional budget, pricing basis, billing requirements', optional: true},
          {id: 'contact', label: 'Company / business / contact details', question: 'Share your company, business type, contact name and an email address or phone number. You may skip and add these in the email draft.', placeholder: 'Company/business, name, email or phone', optional: true, validate: 'contact'}
        ]
      },
      haulage: {
        title: 'Haulage enquiry',
        source: 'BigFoot Haulage Enquiry Form Short supplied by the business; internal staff, quotation and booking fields excluded.',
        fields: [
          {id: 'movement', label: 'Movement type', question: 'What haulage service do you need? Our team will confirm the arrangements.', options: [
            {value: 'import', label: 'Import'}, {value: 'export', label: 'Export'},
            {value: 'local', label: 'Local transfer'}, {value: 'other', label: 'Other / help me choose'}
          ]},
          {id: 'cargo', label: 'Cargo / container details', question: 'What cargo or commodity are you moving? Include the container type/size if applicable, and any DG, reefer, oversized, fragile or other special handling.', placeholder: 'Goods, container size/type, special handling if any'},
          {id: 'route', label: 'Pickup / delivery / site contacts', question: 'What are the pickup and delivery addresses/postal codes? Include site contacts and any height, weight or vehicle-access restrictions.', placeholder: 'Pickup → delivery, site contacts and access limits'},
          {id: 'timing', label: 'Pickup / delivery dates and time slots', question: 'When should we collect and deliver? Include the dates, times and any booking or time-slot requirements.', placeholder: 'Pickup date/time; delivery date/time; slots'},
          {id: 'frequency', label: 'Movement frequency', question: 'Is this a one-off or a regular movement?', options: [
            {value: 'once', label: 'One-off'}, {value: 'regular', label: 'Regular movements'}, {value: 'unsure', label: 'Not sure yet'}
          ]},
          {id: 'temperature', label: 'Reefer / temperature requirements', question: 'What temperature or reefer instructions should our team review? You can say not sure if the setting is still to be confirmed.', when: [
            {fields: ['cargo'], keywords: ['reefer', 'refrigerated', 'chilled', 'frozen', 'temperature controlled']}
          ]},
          {id: 'special', label: 'Special handling details', question: 'Please describe the DG, oversized, fragile or other special handling details and any instructions or cargo documents you want our team to review.', when: [
            {fields: ['cargo'], keywords: ['dg', 'dangerous goods', 'hazardous', 'oversized', 'oversize', 'fragile', 'special handling required']}
          ]},
          {id: 'regular', label: 'Estimated regular frequency', question: 'How often do you expect movements, and approximately how many? Mention any peak days or recurring schedule requirements.', when: [
            {field: 'frequency', values: ['regular']}
          ]},
          {id: 'operations', label: 'Loading / unloading / waiting / remarks', question: 'Who will arrange loading and unloading? Mention the responsible parties, expected waiting time, detention arrangements or any additional instructions. Say none or not sure where appropriate.', placeholder: 'Who loads/unloads; waiting/detention; remarks'},
          {id: 'contact', label: 'Customer contact / enquiry reference', question: 'Share your company/contact name and an email address or phone number. Add an enquiry date or reference if you use one. You may skip and add these in the email draft.', placeholder: 'Company, name, email or phone; reference if any', optional: true, validate: 'contact'}
        ]
      },
      transport: {
        title: 'Transport enquiry',
        source: 'Transport Service questionnaire supplied by the business; no prices or policies supplied.',
        fields: [
          {id: 'type', label: 'Transport service', question: 'What type of transport do you need? Our team will confirm suitability and availability.', options: [
            {value: 'general', label: 'General cargo delivery'},
            {value: 'container', label: 'Container transport (import/export)'},
            {value: 'refrigerated', label: 'Cold-chain / refrigerated transport'},
            {value: 'chilled', label: 'Chilled / frozen goods delivery'},
            {value: 'transfer', label: 'Warehouse-to-warehouse transfer'},
            {value: 'retail', label: 'Retail store delivery'},
            {value: 'pickup', label: 'Collection / pickup'},
            {value: 'manpower', label: 'Manpower and transport support'},
            {value: 'other', label: 'Other / help me choose'}
          ]},
          {id: 'cargo', label: 'Cargo and requirements', question: 'What goods are you moving? Include quantity, weight or dimensions if known, and any special handling needs.', placeholder: 'E.g. 12 cartons, 100 kg; fragile items'},
          {id: 'route', label: 'Pickup / delivery locations', question: 'Where should we collect and deliver? Include multiple stops or any site access restrictions.', placeholder: 'Pickup → delivery, stops or access restrictions'},
          {id: 'timing', label: 'Start date / preferred times', question: 'When do you need transport? Include preferred pickup/delivery times or appointment slots, if known.', placeholder: 'E.g. next Tuesday at 10am, or not sure yet'},
          {id: 'frequency', label: 'Frequency', question: 'How often do you need this service?', options: [
            {value: 'once', label: 'One-time / ad hoc'}, {value: 'daily', label: 'Daily'}, {value: 'weekly', label: 'Weekly'},
            {value: 'monthly', label: 'Monthly'}, {value: 'unsure', label: 'Not sure yet'}
          ]},
          {id: 'temperature', label: 'Temperature and records', question: 'What temperature is required (°C, chilled or frozen)? Do you need monitoring, temperature logs or specific food-safety/cleaning records? Say not sure if needed.', when: [
            {field: 'type', values: ['refrigerated', 'chilled']},
            {fields: ['cargo'], keywords: ['frozen', 'chilled', 'refrigerated', 'cold chain', 'temperature controlled']}
          ]},
          {id: 'container', label: 'Container requirements', question: 'Is this an import or export, and what container type/size is involved? Mention any stuffing or unstuffing support needed.', when: [
            {field: 'type', values: ['container']}, {fields: ['cargo'], keywords: ['container', 'containers']}
          ]},
          {id: 'handling', label: 'Vehicle / handling / access needs', question: 'What vehicle, handling or access support is needed? You can request 10 ft, 14 ft, 24 ft, refrigerated or tailgate options, forklift handling, extra manpower or help choosing. Our team will confirm the fit.', when: [
            {field: 'type', values: ['manpower']},
            {fields: ['cargo', 'route', 'container'], keywords: ['pallet', 'pallets', 'fragile', 'heavy', 'tailgate', 'forklift', 'labour', 'manpower', 'loading', 'unloading', 'stairs', 'height restriction', 'access restrictions']}
          ]},
          {id: 'volume', label: 'Recurring work / contract requirements', question: 'How many trips and delivery points do you expect, and for how long? Mention dedicated vehicles, peak periods, trial runs, SLA, PO or billing preferences only if relevant.', when: [
            {field: 'frequency', values: ['daily', 'weekly', 'monthly']},
            {fields: ['timing'], keywords: ['ongoing', 'contract', 'daily', 'weekly', 'monthly']}
          ]},
          {id: 'contact', label: 'Contact details', question: 'Who should our team contact? Share your name, company and an email address or phone number. You can also skip and add these in your email draft.', placeholder: 'Name, company, email or phone', optional: true, validate: 'contact'}
        ]
      }
    },
    faqs: [
      {keywords: ['storage charges', 'per cbm', 'per square foot', 'dedicated warehouse space'], answer: 'For a warehouse rental quotation, you may request a basis of per pallet, per CBM, per square foot or dedicated space. Share your preferred budget, duration, monthly quotation and billing requirements. Our team must confirm the actual rates, available space and contract terms.'},
      {keywords: ['warehouse facilities', 'warehouse access', 'wms', 'inventory reporting'], answer: 'Tell us whether you need ambient or air-conditioned space, forklift handling, inventory/WMS reporting or access during warehouse operating hours. These are enquiry requirements; the team will confirm facilities, access arrangements and availability.'},
      {keywords: ['haulage requirements', 'haulage enquiry', 'detention', 'waiting time'], answer: 'For a haulage enquiry, share the movement type, cargo/container details, pickup and delivery addresses/site contacts, dates/time slots, frequency and loading/unloading responsibility. Add any waiting, detention or special handling requirements. Our team will confirm arrangements and any applicable charges.'},
      {keywords: ['vehicle options', 'vehicles', 'truck sizes'], answer: 'For a transport enquiry, you can request 10 ft, 14 ft or 24 ft trucks, refrigerated or tailgate options, or ask for help choosing. Tell us the cargo and site restrictions; our team must confirm vehicle suitability and availability.'},
      {keywords: ['temperature logs', 'temperature records', 'temperature monitoring'], answer: 'Tell us the required transport temperature and whether you need monitoring, logs, before/after delivery records, or food-safety and cleaning documentation. Our team will confirm what can be provided for the job.'},
      {keywords: ['proof of delivery', 'pod', 'epod', 'delivery order'], answer: 'In your transport enquiry, mention whether you need a Delivery Order, signed Proof of Delivery, digital ePOD, delivery photographs or trip/status reports. Our team will confirm the documentation arrangements.'},
      {keywords: ['billing', 'invoice', 'purchase order', 'pricing arrangement'], answer: 'Transport pricing preferences can be discussed per trip, delivery point, vehicle, hour, day, monthly contract or dedicated vehicle contract. Share any PO, invoice portal or billing-frequency requirements. Rates, payment terms and extra charges must be confirmed by the team.'},
      {keywords: ['documents', 'document', 'paperwork'], answer: 'For a quotation, share your cargo type, quantity, weight or dimensions, origin, destination and timing. Shipment documents depend on the service and route; our team will confirm the requirements.'},
      {keywords: ['gst', 'tax', 'surcharge', 'surcharges', 'included', 'exclusions'], answer: 'Taxes, handling charges and other inclusions must be confirmed in your written quotation. Check the note attached to any published price range and ask our team for the full breakdown.'},
      {keywords: ['hours', 'weekend', 'weekends', 'urgent', 'emergency', 'availability'], answer: 'Please contact our team to confirm operating hours, availability and urgent requests. This assistant cannot check live schedules or confirm a booking.'},
      {keywords: ['track', 'tracking', 'status'], answer: 'Please contact our team with your shipment reference for an update. This assistant cannot look up live shipments.'},
      {keywords: ['payment', 'payments', 'pay', 'deposit'], answer: 'Our team will confirm payment terms and any deposit in your quotation. This assistant does not collect payments.'},
      {keywords: ['human', 'person', 'agent', 'contact', 'email', 'phone', 'call'], answer: 'You can email or call our team using the links below. I can also help prepare your requirements before you contact them.'}
    ]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = config;
  else root.BigfootChatConfig = config;
})(typeof window !== 'undefined' ? window : globalThis);
