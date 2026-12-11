const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = '../sites/BigFootGroup/';
const corePath = path.join(__dirname, root, 'chatbot-core.js');
// Missing feature must fail an assertion rather than stop test discovery.
const createAssistant = fs.existsSync(corePath) ? require(corePath).createAssistant : () => {
  assert.fail('The chatbot conversation engine has not been implemented');
};
const config = {
  contact: {email: 'sales@example.com', phone: '+6512345678', page: 'contact.html'},
  services: [{id: 'land', title: 'Land transport', keywords: ['truck', 'transport'], description: 'Road cargo transport.', page: 'land-transit.html', range: {min: null, max: null, currency: 'SGD', unit: 'per trip', note: ''}}],
  faqs: [{keywords: ['documents', 'paperwork'], answer: 'Please share your cargo and route details.'}]
};

test('unconfigured ranges never turn into made-up or zero prices', () => {
  const bot = createAssistant(config);
  const answer = bot.respond('truck price');
  assert.match(answer.text, /not been added/i);
  assert.doesNotMatch(answer.text, /SGD\s*0|\$\d/);
  assert.ok(answer.choices.some(c => c.value === '/request'));
});

test('configured ranges show their currency, unit and qualification', () => {
  const custom = structuredClone(config);
  custom.services[0].range = {min: 120, max: 240, currency: 'SGD', unit: 'per trip', note: 'Standard loads only.'};
  const answer = createAssistant(custom).respond('how much for a truck?');
  assert.match(answer.text, /SGD 120.*240 per trip/);
  assert.match(answer.text, /Standard loads only/);
  assert.match(answer.text, /final quotation/i);
  assert.deepEqual(answer.priceCard, {
    service: 'Land transport', currency: 'SGD', amount: '120 – 240', unit: 'per trip', note: 'Standard loads only.'
  });
});

test('invalid and incomplete configured ranges remain unavailable', () => {
  for (const range of [{min: null,max: 250}, {min: -1,max: 250}, {min: 500,max: 250}, {min: 120,max: Infinity}, {min: '120',max: 250}]) {
    const custom = structuredClone(config);
    Object.assign(custom.services[0].range, range);
    assert.match(createAssistant(custom).respond('truck price').text, /not been added/i);
    assert.equal(createAssistant(custom).respond('truck price').priceCard, undefined);
  }
});

test('guided request retains details, allows FAQs and creates a reviewable email', () => {
  const bot = createAssistant(config);
  bot.respond('/request');
  bot.respond('service:land');
  bot.respond('3 pallets & fragile goods');
  assert.match(bot.respond('what documents?').text, /cargo and route/);
  bot.respond('Jurong → Changi');
  const answer = bot.respond('Next Tuesday');
  assert.match(answer.summary, /Land transport/);
  assert.match(answer.summary, /3 pallets & fragile goods/);
  assert.match(answer.summary, /Jurong → Changi/);
  assert.match(answer.summary, /Next Tuesday/);
  const email = new URL(answer.links.find(l => l.href.startsWith('mailto:')).href);
  assert.equal(email.pathname, 'sales@example.com');
  assert.equal(email.searchParams.get('body'), answer.summary);
  assert.match(answer.text, /nothing has been sent/i);
});

test('reset discards request details and unknown questions have a useful fallback', () => {
  const bot = createAssistant(config);
  bot.respond('/request');
  bot.respond('service:land');
  bot.respond('Old private cargo details');
  bot.respond('/reset');
  assert.match(bot.respond('track my order ABC123').text, /predefined|cannot|can help/i);
  bot.respond('/request');
  bot.respond('service:land');
  bot.respond('New load');
  bot.respond('A to B');
  const answer = bot.respond('Friday');
  assert.doesNotMatch(answer.summary, /Old private/);
});

test('service matching uses whole words and does not mistake unrelated words for services', () => {
  assert.match(createAssistant(config).respond('transportationism').text, /predefined|can help/i);
});

test('ordinary request details containing FAQ and quotation words are not lost', () => {
  const custom = structuredClone(config);
  custom.faqs.push({keywords: ['weekend'], answer: 'Contact the team for availability.'});
  const bot = createAssistant(custom);
  bot.respond('/request');
  bot.respond('service:land');
  bot.respond('Boxes of documents for the quotation department');
  bot.respond('Jurong to Changi');
  const answer = bot.respond('This weekend');
  assert.match(answer.summary || '', /Boxes of documents for the quotation department/);
  assert.match(answer.summary || '', /This weekend/);
});
