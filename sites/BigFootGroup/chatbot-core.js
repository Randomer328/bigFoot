(function (root) {
  'use strict';
  function createAssistant(config) {
    let flow = null;
    let details = {};
    const choice = (label, value) => ({label, value});
    const home = () => [choice('Price ranges', '/range'), choice('Prepare an enquiry', '/request'), choice('Our services', '/services'), choice('Contact the team', '/contact')];
    const services = () => config.services.map(s => choice(s.title, 'service:' + s.id));
    const contact = () => [{label: 'Contact page', href: config.contact.page}, {label: 'Email the team', href: 'mailto:' + config.contact.email}, {label: config.contact.phoneLabel || config.contact.phone, href: 'tel:' + config.contact.phone}];
    const matches = (text, keywords) => keywords.some(word => (' ' + text + ' ').includes(' ' + word.toLowerCase() + ' '));
    const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const nextQuestion = () => ({cargo: 'What are you moving or storing? Include quantity, weight, dimensions or temperature needs if known.', route: 'Where is collection and delivery, or where do you need storage?', timing: 'When do you need the service, and for how long if it is storage? You can say “Not sure yet”.'})[flow];
    function range(service) {
      const r = service.range || {};
      const valid = Number.isFinite(r.min) && Number.isFinite(r.max) && r.min >= 0 && r.max >= r.min && r.currency && r.unit;
      const text = valid
        ? `${service.title}: ${r.currency} ${r.min.toLocaleString('en-SG')} – ${r.max.toLocaleString('en-SG')} ${r.unit}.${r.note ? '\n' + r.note : ''}\nThis is an indicative range. Our team will confirm the final quotation for your requirements.`
        : `A price range for ${service.title.toLowerCase()} has not been added yet. Share your requirements and our team can provide a quotation.`;
      return {text, priceCard: valid ? {service: service.title, currency: r.currency, amount: `${r.min.toLocaleString('en-SG')} – ${r.max.toLocaleString('en-SG')}`, unit: r.unit, note: r.note || ''} : undefined,
        choices: [choice('Prepare an enquiry', '/request'), choice('Another service', '/range')], links: [{label: 'View service', href: service.page}]};
    }
    function respond(raw) {
      const input = String(raw || '').trim().slice(0, 600);
      const text = normalize(input);
      const collecting = ['cargo', 'route', 'timing'].includes(flow);
      const question = /^(what|how|can|could|do|does|are|is|when|where|which)\b/.test(text) || input.endsWith('?');
      if (input === '/reset' || input === '/cancel' || /^(restart|start over|cancel)$/.test(text)) {
        flow = null; details = {};
        return {text: config.greeting || 'Hello! I can help with services, price ranges and preparing an enquiry.', choices: home()};
      }
      if (input === '/request' || (!collecting && matches(text, ['quote', 'quotation', 'enquiry', 'inquiry', 'book', 'booking']))) {
        flow = 'request-service'; details = {};
        return {text: 'Let’s prepare your requirements for the team. Which service do you need?', choices: services()};
      }
      if (input === '/range' || (flow !== 'cargo' && flow !== 'route' && flow !== 'timing' && matches(text, ['price', 'prices', 'pricing', 'cost', 'costs', 'range', 'rates', 'rate', 'how much']))) {
        flow = 'range-service';
        const found = config.services.filter(s => matches(text, s.keywords));
        if (found.length === 1) {flow = null; return range(found[0]);}
        return {text: 'Which service would you like a price range for?', choices: services()};
      }
      if (input === '/services') {flow = null; return {text: 'Explore our logistics services. Choose one to learn more.', choices: services()};}
      if (input === '/contact') return {text: 'Speak with our team for a confirmed quotation or a specific question.', choices: [choice('Prepare an enquiry', '/request')], links: contact()};
      const faq = (!collecting || question) && (config.faqs || []).find(f => matches(text, f.keywords));
      if (faq) return {text: faq.answer + (nextQuestion() ? '\n\nTo continue your enquiry: ' + nextQuestion() : ''), choices: nextQuestion() ? [choice('Cancel enquiry', '/cancel')] : home(), links: contact()};
      if (['cargo', 'route', 'timing'].includes(flow)) {
        if (!input || input.startsWith('/')) return {text: nextQuestion(), choices: [choice('Cancel enquiry', '/cancel')]};
        details[flow] = input;
        flow = flow === 'cargo' ? 'route' : flow === 'route' ? 'timing' : null;
        if (flow) return {text: nextQuestion(), choices: [choice('Cancel enquiry', '/cancel')]};
        const summary = `Quotation request\nService: ${details.service.title}\nCargo / storage requirements: ${details.cargo}\nLocations: ${details.route}\nTiming / duration: ${details.timing}`;
        return {text: 'Your enquiry summary is ready below. Review it, then open an email draft to send to our team. Nothing has been sent or booked.', summary,
          choices: [choice('Start again', '/reset')], links: [{label: 'Review email draft', href: `mailto:${config.contact.email}?subject=${encodeURIComponent('Bigfoot — quotation request')}&body=${encodeURIComponent(summary)}`}, {label: 'Contact page', href: config.contact.page}]};
      }
      const selected = input.startsWith('service:') ? config.services.find(s => s.id === input.slice(8)) : null;
      const found = selected ? [selected] : config.services.filter(s => matches(text, s.keywords));
      if (found.length === 1) {
        const service = found[0];
        if (flow === 'range-service') {flow = null; return range(service);}
        if (flow === 'request-service') {details.service = service; flow = 'cargo'; return {text: nextQuestion(), choices: [choice('Cancel enquiry', '/cancel')]};}
        return {text: service.description, choices: [choice('Price ranges', '/range'), choice('Prepare an enquiry', '/request')], links: [{label: 'View service', href: service.page}]};
      }
      if (flow === 'request-service' || flow === 'range-service') return {text: 'Please choose a service below so I can guide you correctly.', choices: services()};
      if (/^(hi|hello|hey|help|thanks|thank you)$/.test(text)) return {text: config.greeting || 'Hello! How can I help?', choices: home()};
      return {text: 'I can help with service information, price ranges and preparing an enquiry using predefined answers. For that question, please contact our team or choose a topic below.', choices: home(), links: [{label: 'Contact the team', href: config.contact.page}]};
    }
    return {respond};
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {createAssistant};
  else root.BigfootChatCore = {createAssistant};
})(typeof window !== 'undefined' ? window : globalThis);
