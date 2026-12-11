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
      {id: 'land', title: 'Land transport', keywords: ['land', 'transport', 'truck', 'trucking', 'delivery', 'road'], page: 'land-transit.html',
        description: 'Road transport for your cargo. Share collection and delivery locations, cargo type, dimensions or weight, and your preferred date.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per trip', note: ''}},
      {id: 'freight', title: 'Freight forwarding', keywords: ['freight', 'shipping', 'sea', 'air', 'import', 'export'], page: 'freight-forwarding.html',
        description: 'Freight forwarding for shipments by air or sea. Share origin, destination, cargo details and your preferred shipping method.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per shipment', note: ''}},
      {id: 'customs', title: 'Customs clearance', keywords: ['customs', 'clearance', 'permit'], page: 'custom-clearance.html',
        description: 'Help coordinating cargo clearance requirements. The team can confirm the documents needed for your specific shipment.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per shipment', note: ''}},
      {id: 'storage', title: 'Warehousing', keywords: ['warehouse', 'warehousing', 'storage', 'cold', 'pallet'], page: 'warehousing.html',
        description: 'Warehousing and storage enquiries. Tell us your goods, volume, required temperature and storage duration so the team can advise.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per pallet / month', note: ''}},
      {id: 'moving', title: 'Packing & moving', keywords: ['packing', 'packers', 'moving', 'movers', 'relocation'], page: 'packers-and-movers.html',
        description: 'Packing and moving support. Share what needs moving, the locations, access requirements and your preferred date.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per move', note: ''}},
      {id: 'specialist', title: 'Specialist cargo', keywords: ['specialist', 'oversized', 'heavy', 'project'], page: 'other-expertise.html',
        description: 'For unusual loads and specialist requirements, share cargo dimensions, weight and handling needs for the team to review.',
        range: {min: null, max: null, currency: 'SGD', unit: 'per project', note: ''}}
    ],
    faqs: [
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
