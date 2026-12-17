const test = require('node:test');
const assert = require('node:assert/strict');
const {createAssistant} = require('../sites/BigFootGroup/chatbot-core.js');
const config = require('../sites/BigFootGroup/chatbot-config.js');

function start(type = 'general') {
  const bot = createAssistant(config);
  bot.respond('/request');
  const menu = bot.respond('service:land');
  assert.ok(menu.choices.some(c => c.label === 'General cargo delivery'), 'Transport service choices must be offered');
  bot.respond('answer:' + type);
  return bot;
}
function basic(bot, cargo = '12 loose cartons, 100 kg') {
  bot.respond(cargo);
  bot.respond('Jurong to Changi, one delivery point');
  return bot.respond('Next Tuesday at 10am');
}

test('one-time general transport uses the short flow and creates a reviewable enquiry', () => {
  const bot = start();
  assert.match(basic(bot).text, /how often/i);
  const contact = bot.respond('answer:once');
  assert.match(contact.text, /contact|email|phone/i);
  assert.doesNotMatch(contact.text, /temperature|container size|trips per/i);
  const done = bot.respond('Priya, ACME, priya@example.com');
  assert.match(done.summary, /General cargo delivery/);
  assert.match(done.summary, /12 loose cartons, 100 kg/);
  assert.match(done.summary, /Jurong to Changi/);
  assert.match(done.summary, /Next Tuesday/);
  assert.match(done.summary, /One-time/);
  assert.match(done.summary, /priya@example.com/);
  assert.match(done.text, /nothing has been sent/i);
  assert.equal(new URL(done.links.find(l => l.href.startsWith('mailto:')).href).searchParams.get('body'), done.summary);
  assert.ok(done.choices.some(c => c.value === '/edit'));
});

test('refrigerated recurring work asks only relevant temperature and volume questions', () => {
  const bot = start('refrigerated');
  basic(bot, 'Chilled produce, 600 kg');
  let answer = bot.respond('answer:daily');
  assert.match(answer.text, /temperature/i);
  answer = bot.respond('2–8°C, monitoring and delivery temperature logs required');
  assert.match(answer.text, /trips|delivery points/i);
  assert.doesNotMatch(answer.text, /container size/i);
  answer = bot.respond('3 trips daily, 4 stops, 6 months; monthly billing; SLA needed');
  assert.match(answer.text, /contact|email|phone/i);
  answer = bot.respond('Ali, Fresh Co, +65 9123 4567');
  assert.match(answer.summary, /2–8°C/);
  assert.match(answer.summary, /temperature logs/);
  assert.match(answer.summary, /6 months/);
});

test('container and handling requirements branch without promising availability', () => {
  const bot = start('container');
  basic(bot, 'One container, unloading labour needed');
  assert.match(bot.respond('answer:once').text, /container|import|export/i);
  assert.match(bot.respond('Import, 20 ft; unstuffing required').text, /vehicle|handling|tailgate|forklift/i);
  assert.match(bot.respond('Tailgate if suitable; driver and attendant').text, /contact|email|phone/i);
  const answer = bot.respond('/skip');
  assert.match(answer.summary, /unstuffing required/);
  assert.match(answer.summary, /driver and attendant/);
  assert.doesNotMatch(answer.summary, /guaranteed|confirmed booking/i);
});

test('cargo can trigger refrigeration even when customer initially chooses general transport', () => {
  const bot = start();
  basic(bot, 'Frozen food, 200 kg');
  assert.match(bot.respond('answer:once').text, /temperature/i);
});

test('FAQs interrupt safely and invalid contact information does not complete the enquiry', () => {
  const bot = start();
  assert.match(bot.respond('What documents do I need?').text, /cargo/i);
  const handoff = bot.respond('Can I speak to a human?');
  assert.ok(Array.isArray(handoff.links), 'Human handoff must include usable contact links');
  assert.ok(handoff.links.some(link => link.href === 'mailto:enquiries@bigfoot.com.sg'));
  assert.ok(handoff.links.some(link => link.href === 'tel:+6598995999'));
  assert.match(handoff.text, /What goods/);
  basic(bot);
  bot.respond('answer:once');
  const invalid = bot.respond('Priya, ACME');
  assert.equal(invalid.summary, undefined);
  assert.match(invalid.text, /valid email|phone/i);
  assert.match(bot.respond('/skip').summary, /not provided/i);
});

test('editing service type removes irrelevant old answers and asks newly relevant questions', () => {
  const bot = start('refrigerated');
  basic(bot, 'Boxed products, 100 kg');
  bot.respond('answer:once');
  bot.respond('4°C with logs');
  bot.respond('/skip');
  assert.ok(bot.respond('/edit').choices.some(c => c.value === 'edit:type'));
  bot.respond('edit:type');
  let answer = bot.respond('answer:general');
  assert.ok(answer.summary);
  assert.doesNotMatch(answer.summary, /4°C|Temperature/);
  bot.respond('/edit'); bot.respond('edit:type');
  answer = bot.respond('answer:container');
  assert.match(answer.text, /container|import|export/i);
  answer = bot.respond('Export, 40 ft, no stuffing needed');
  assert.match(answer.summary, /Export, 40 ft/);
});

test('reset clears transport data and unrecognised choices cannot bypass a step', () => {
  const bot = start();
  const invalid = bot.respond('answer:not-a-real-option');
  assert.equal(invalid.summary, undefined);
  basic(bot, 'Sensitive old cargo');
  bot.respond('/reset');
  bot.respond('/request'); bot.respond('service:land'); bot.respond('answer:general');
  basic(bot, 'New cargo'); bot.respond('answer:once');
  assert.doesNotMatch(bot.respond('/skip').summary, /Sensitive old cargo/);
});

test('other departments keep the existing enquiry and no prices are invented', () => {
  const bot = createAssistant(config);
  bot.respond('/request'); bot.respond('service:freight');
  bot.respond('20 cartons'); bot.respond('Joo Koon');
  assert.match(bot.respond('One month').summary, /Freight forwarding/);
  assert.match(bot.respond('truck price').text, /not been added/i);
  assert.ok(config.enquiryFlows.transport.fields.every(f => f.id && f.question && f.label));
});

test('negated requirements do not trigger unnecessary refrigeration or handling questions', () => {
  const bot = start();
  basic(bot, '12 cartons; no refrigerated goods and no forklift needed');
  assert.match(bot.respond('answer:once').text, /contact|email|phone/i);
});

test('editing frequency removes recurring details and cargo edits add new relevant follow-ups', () => {
  const bot = start();
  basic(bot); bot.respond('answer:weekly'); bot.respond('3 trips weekly for 6 months'); bot.respond('/skip');
  bot.respond('/edit'); bot.respond('edit:frequency');
  let answer = bot.respond('answer:once');
  assert.doesNotMatch(answer.summary, /3 trips weekly|Recurring work/);
  bot.respond('/edit'); bot.respond('edit:cargo');
  answer = bot.respond('Frozen food');
  assert.match(answer.text, /temperature/i);
});

test('a later department can supply its own fields without transport-specific code changes', () => {
  const custom = structuredClone(config);
  custom.services.find(s => s.id === 'freight').enquiry = 'shipping';
  custom.enquiryFlows.shipping = {title: 'Shipping enquiry', fields: [
    {id: 'destination', label: 'Destination', question: 'Where is the shipment going?'}
  ]};
  const bot = createAssistant(custom);
  bot.respond('/request');
  assert.match(bot.respond('service:freight').text, /shipment going/);
  const answer = bot.respond('Penang');
  assert.match(answer.summary, /Shipping enquiry/);
  assert.match(answer.summary, /Destination: Penang/);
  assert.doesNotMatch(answer.summary, /Temperature|General cargo/);
});
