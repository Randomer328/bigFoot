(function (root) {
  'use strict';
  function createAssistant(config) {
    let flow = null;
    let details = {};
    let department = null;
    const choice = (label, value) => ({label, value});
    const home = () => [choice('Price ranges', '/range'), choice('Prepare an enquiry', '/request'), choice('Our services', '/services'), choice('Contact the team', '/contact')];
    const services = () => config.services.map(s => choice(s.title, 'service:' + s.id));
    const contact = () => [{label: 'Contact page', href: config.contact.page}, {label: 'Email the team', href: 'mailto:' + config.contact.email}, {label: config.contact.phoneLabel || config.contact.phone, href: 'tel:' + config.contact.phone}];
    const matches = (text, keywords) => keywords.some(word => (' ' + text + ' ').includes(' ' + word.toLowerCase() + ' '));
    const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    function positiveRequirement(value, keywords) {
      return String(value || '').split(/[;,.!\n]|\b(?:and|but)\b/i).some(clause => {
        const text = ' ' + normalize(clause) + ' ';
        return keywords.some(keyword => {
          const needle = ' ' + normalize(keyword) + ' ';
          let position = text.indexOf(needle);
          while (position !== -1) {
            const before = text.slice(0, position).trim();
            const negated = /(?:^| )(?:no|not|without)(?: [a-z0-9]+){0,3}$/.test(before) || /(?:^| )non$/.test(before);
            if (!negated) return true;
            position = text.indexOf(needle, position + 1);
          }
          return false;
        });
      });
    }
    const nextQuestion = () => department && !department.reviewing ? department.current?.question : ({cargo: 'What are you moving or storing? Include quantity, weight, dimensions or temperature needs if known.', route: 'Where is collection and delivery, or where do you need storage?', timing: 'When do you need the service, and for how long if it is storage? You can say “Not sure yet”.'})[flow];
    function relevant(field) {
      return !field.when || field.when.some(rule => rule.values
        ? rule.values.includes(department.answers[rule.field])
        : rule.fields.some(id => positiveRequirement(department.answers[id], rule.keywords)));
    }
    function askDepartment(prefix = '') {
      const field = department.current;
      const choices = (field.options || []).map(option => choice(option.label, 'answer:' + option.value));
      if (field.optional) choices.push(choice('Skip for now', '/skip'));
      choices.push(choice('Cancel enquiry', '/cancel'));
      return {text: prefix + field.question, choices, placeholder: field.placeholder};
    }
    function reviewDepartment() {
      department.reviewing = true;
      flow = 'department-review';
      const lines = [department.definition.title, 'Service: ' + details.service.title];
      for (const field of department.definition.fields) {
        if (!relevant(field)) continue;
        const value = department.answers[field.id];
        const label = field.options?.find(option => option.value === value)?.label || value;
        lines.push(field.label + ': ' + label);
      }
      const summary = lines.join('\n');
      return {text: 'Review your enquiry below. You can edit the details, then open an email draft to send to our team. Nothing has been sent or booked. Our team will confirm suitability, availability and the quotation.', summary,
        choices: [choice('Edit details', '/edit'), choice('Start again', '/reset')],
        links: [{label: 'Review email draft', href: `mailto:${config.contact.email}?subject=${encodeURIComponent('Bigfoot — quotation request')}&body=${encodeURIComponent(summary)}`}, {label: 'Contact page', href: config.contact.page}]};
    }
    function advanceDepartment() {
      for (const field of department.definition.fields) if (!relevant(field)) delete department.answers[field.id];
      const pending = department.definition.fields.find(field => relevant(field) && !Object.hasOwn(department.answers, field.id));
      if (!pending) return reviewDepartment();
      department.current = pending;
      department.reviewing = false;
      flow = 'department';
      return askDepartment();
    }
    function receiveDepartment(input, text) {
      const field = department.current;
      if (input === '/skip' && field.optional) department.answers[field.id] = 'Not provided — add in email draft';
      else {
        if (!input || input.startsWith('/') || (!field.options && /^(answer:|edit:|service:)/.test(input))) return askDepartment();
        let value = input;
        if (field.options) {
          const option = field.options.find(option => input === 'answer:' + option.value || text === normalize(option.label) || text === normalize(option.value));
          if (!option) return askDepartment('Please choose one of the options below. ');
          value = option.value;
        }
        if (field.validate === 'contact' && !/[^\s@]+@[^\s@]+\.[^\s@]+/.test(value) && !/\+?\d[\d ()-]{5,}\d/.test(value)) {
          return askDepartment('Please include a valid email address or phone number, or use “Skip for now”. ');
        }
        department.answers[field.id] = value;
      }
      return advanceDepartment();
    }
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
      const collecting = ['cargo', 'route', 'timing', 'department'].includes(flow);
      const question = /^(what|how|can|could|do|does|are|is|when|where|which)\b/.test(text) || input.endsWith('?');
      if (input === '/reset' || input === '/cancel' || /^(restart|start over|cancel)$/.test(text)) {
        flow = null; details = {}; department = null;
        return {text: config.greeting || 'Hello! I can help with services, price ranges and preparing an enquiry.', choices: home()};
      }
      if (department?.reviewing && input === '/edit') {
        return {text: 'Which detail would you like to change?', choices: department.definition.fields.filter(field => relevant(field)).map(field => choice(field.label, 'edit:' + field.id)).concat([choice('Back to review', '/review')])};
      }
      if (department?.reviewing && input === '/review') return reviewDepartment();
      if (department?.reviewing && input.startsWith('edit:')) {
        const field = department.definition.fields.find(field => field.id === input.slice(5) && relevant(field));
        if (field) {department.current = field; department.reviewing = false; flow = 'department'; return askDepartment();}
      }
      if (input === '/request' || (!collecting && matches(text, ['quote', 'quotation', 'enquiry', 'inquiry', 'book', 'booking']))) {
        flow = 'request-service'; details = {}; department = null;
        return {text: 'Let’s prepare your requirements for the team. Which service do you need?', choices: services()};
      }
      if (input === '/range' || (!collecting && !matches(text, ['pricing arrangement']) && matches(text, ['price', 'prices', 'pricing', 'cost', 'costs', 'range', 'rates', 'rate', 'how much']))) {
        department = null;
        flow = 'range-service';
        const found = config.services.filter(s => matches(text, s.keywords));
        if (found.length === 1) {flow = null; return range(found[0]);}
        return {text: 'Which service would you like a price range for?', choices: services()};
      }
      if (input === '/services') {flow = null; department = null; return {text: 'Explore our logistics services. Choose one to learn more.', choices: services()};}
      if (input === '/contact') return {text: 'Speak with our team for a confirmed quotation or a specific question.', choices: [choice('Prepare an enquiry', '/request')], links: contact()};
      const faq = (!collecting || question) && (config.faqs || []).find(f => matches(text, f.keywords));
      if (faq && flow === 'department') return {...askDepartment(faq.answer + '\n\nTo continue your enquiry: '), links: contact()};
      if (faq) return {text: faq.answer + (nextQuestion() ? '\n\nTo continue your enquiry: ' + nextQuestion() : ''), choices: nextQuestion() ? [choice('Cancel enquiry', '/cancel')] : home(), links: contact()};
      if (flow === 'department') return receiveDepartment(input, text);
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
        if (flow === 'request-service') {
          details.service = service;
          const definition = config.enquiryFlows?.[service.enquiry];
          if (definition) {department = {definition, answers: {}, reviewing: false}; return advanceDepartment();}
          flow = 'cargo'; return {text: nextQuestion(), choices: [choice('Cancel enquiry', '/cancel')]};
        }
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
