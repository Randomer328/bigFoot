const test=require('node:test');
const assert=require('node:assert/strict');
const {createAssistant}=require('../sites/BigFootGroup/chatbot-core.js');
const config=require('../sites/BigFootGroup/chatbot-config.js');

function start(goods='Dry packaged goods, 20 pallets, 30 CBM; racking preferred',facility='ambient'){
 const bot=createAssistant(config);bot.respond('/request');
 assert.match(bot.respond('service:storage').text,/goods|store/i);
 const answer=bot.respond(goods);
 assert.ok(answer.choices.some(c=>c.value==='answer:ambient'),'Warehouse environment must be selectable');
 bot.respond('answer:'+facility);bot.respond('Start 1 February, 6 months');
 return bot;
}

test('simple warehouse rental uses a short flow with optional commercial/contact details',()=>{
 const bot=start();
 let answer=bot.respond('answer:occasional');assert.match(answer.text,/support/i);
 answer=bot.respond('answer:none');assert.match(answer.text,/budget|pricing basis|billing/i);
 answer=bot.respond('/skip');assert.match(answer.text,/company|contact/i);
 answer=bot.respond('ACME, Priya, priya@example.com');
 for(const text of ['Warehouse rental enquiry','20 pallets','30 CBM','racking preferred','Ambient','1 February','6 months','priya@example.com'])assert.ok(answer.summary.includes(text),text);
 assert.doesNotMatch(answer.summary,/Temperature requirements|Handling support|Transport details|guaranteed/);
 assert.match(answer.text,/nothing has been sent or booked/i);
 assert.equal(new URL(answer.links.find(l=>l.href.startsWith('mailto:')).href).searchParams.get('body'),answer.summary);
});

test('temperature, regular operations and requested handling/transport get relevant follow-ups',()=>{
 const bot=start('Chilled produce, 50 pallets','temperature');
 bot.respond('answer:regular');
 let answer=bot.respond('answer:both');assert.match(answer.text,/temperature/i);
 answer=bot.respond('2–8°C, instructions to follow');assert.match(answer.text,/inbound|outbound|movements/i);
 answer=bot.respond('Container inbound weekly; 20 outbound movements monthly; unstuffing needed');assert.match(answer.text,/forklift|handling|WMS/i);
 answer=bot.respond('Forklift, picking, labels, WMS reports and operating-hours access');assert.match(answer.text,/transport|delivery locations/i);
 answer=bot.respond('Deliver to Jurong stores; some urgent deliveries requested');assert.match(answer.text,/budget|billing/i);
 bot.respond('Per pallet, monthly quotation; budget to discuss');answer=bot.respond('/skip');
 for(const text of ['2–8°C','20 outbound','unstuffing needed','WMS reports','Jurong stores','Per pallet'])assert.ok(answer.summary.includes(text),text);
 assert.doesNotMatch(answer.summary,/same-day delivery confirmed|guaranteed|24\/7/i);
});

test('hazardous, flammable or fragile goods collect assessment details without accepting the cargo',()=>{
 const bot=start('Flammable and fragile goods','ambient');
 bot.respond('answer:occasional');
 assert.match(bot.respond('answer:none').text,/special handling|hazardous|flammable/i);
 assert.match(bot.respond('Safety and handling documents to follow').text,/budget|billing/i);
 bot.respond('/skip');const answer=bot.respond('/skip');
 assert.match(answer.summary,/Safety and handling documents to follow/);
 assert.doesNotMatch(answer.summary,/approved for storage|cargo accepted|certified for/i);
});

test('edits remove irrelevant warehouse follow-ups and reset clears collected information',()=>{
 const bot=start('Boxed products','temperature');bot.respond('answer:occasional');bot.respond('answer:none');
 bot.respond('4°C');bot.respond('/skip');bot.respond('/skip');
 bot.respond('/edit');bot.respond('edit:facility');
 const updated=bot.respond('answer:ambient');assert.ok(updated.summary);assert.doesNotMatch(updated.summary,/4°C|Temperature requirements/);
 bot.respond('/reset');bot.respond('/request');bot.respond('service:storage');
 assert.equal(bot.respond('New cargo').summary,undefined);
});

test('warehouse FAQs and price ranges do not invent rates, access hours or transport availability',()=>{
 const bot=createAssistant(config);
 assert.match(bot.respond('storage price').text,/not been added/i);
 const pricing=bot.respond('What are storage charges based on?');
 assert.match(pricing.text,/pallet|CBM|square foot/);
 assert.match(pricing.text,/confirm/i);
 const warehouse=start();warehouse.respond('answer:occasional');warehouse.respond('answer:handling');
 const paused=warehouse.respond('Can I speak to a human?');
 assert.ok(paused.links.some(l=>l.href.startsWith('mailto:')));
 assert.match(paused.text,/forklift|handling/i);
});

test('non-hazardous goods skip cargo assessment unless another positive special need is present',()=>{
 const ordinary=start('Non-hazardous dry cartons; no flammable goods; not fragile');
 ordinary.respond('answer:occasional');
 assert.match(ordinary.respond('answer:none').text,/budget|billing/i);
 const fragile=start('Non-hazardous fragile cartons');fragile.respond('answer:occasional');
 assert.match(fragile.respond('answer:none').text,/special handling|hazardous|fragile/i);
});
