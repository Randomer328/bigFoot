const test = require('node:test');
const assert = require('node:assert/strict');
const {createAssistant} = require('../sites/BigFootGroup/chatbot-core.js');
const config = require('../sites/BigFootGroup/chatbot-config.js');

function start(movement='local') {
 const bot=createAssistant(config);
 const menu=bot.respond('/request');
 assert.ok(menu.choices.some(c=>c.label==='Haulage'),'Haulage must appear as its own enquiry option');
 const first=bot.respond('service:haulage');
 for(const label of ['Import','Export','Local transfer']) assert.ok(first.choices.some(c=>c.label===label),label+' movement must be selectable');
 bot.respond('answer:'+movement);
 return bot;
}
function brief(bot,cargo='General cargo; 40 ft container') {
 bot.respond(cargo);
 bot.respond('Pickup: Tuas 638000, Ravi; delivery: Joo Koon 628972, Mei; height limit 4m');
 return bot.respond('Pickup Tuesday 9am; deliver by 2pm; slot booked for 1pm');
}

test('one-off haulage collects the short form and generates an encoded reviewable draft',()=>{
 const bot=start();
 assert.match(brief(bot).text,/frequency|often|movement/i);
 let answer=bot.respond('answer:once');
 assert.match(answer.text,/loading|unloading/i);
 assert.doesNotMatch(answer.text,/temperature|DG details|trips per/i);
 answer=bot.respond('Customer loads; consignee unloads; 30 minutes waiting; call site contact');
 assert.match(answer.text,/name|company|contact/i);
 answer=bot.respond('ACME, Priya, priya@example.com; reference HAUL-77');
 for(const fact of ['Haulage enquiry','Local transfer','40 ft','638000','Ravi','628972','Mei','4m','2pm','1pm','Customer loads','30 minutes','HAUL-77']) assert.ok(answer.summary.includes(fact),fact);
 assert.doesNotMatch(answer.summary,/Assigned staff|Booking status|Quotation:/i);
 assert.match(answer.text,/nothing has been sent or booked/i);
 assert.equal(new URL(answer.links.find(l=>l.href.startsWith('mailto:')).href).searchParams.get('body'),answer.summary);
});

test('reefer and regular work ask temperature and frequency follow-ups only when relevant',()=>{
 const bot=start('import');
 brief(bot,'Reefer container with chilled food, 20 ft');
 assert.match(bot.respond('answer:regular').text,/temperature/i);
 let answer=bot.respond('2–8°C, customer will supply instructions');
 assert.match(answer.text,/frequency|often|movements/i);
 assert.doesNotMatch(answer.text,/DG details/i);
 answer=bot.respond('3 movements weekly, peak Fridays');
 assert.match(answer.text,/loading|unloading/i);
 bot.respond('Site handles loading and unloading; no detention expected');
 answer=bot.respond('/skip');
 assert.match(answer.summary,/2–8°C/);
 assert.match(answer.summary,/3 movements weekly/);
 assert.match(answer.summary,/Import/);
});

test('DG and oversized cargo get a requirements question without safety or availability promises',()=>{
 const bot=start('export');
 brief(bot,'DG and oversized machinery');
 let answer=bot.respond('answer:once');
 assert.match(answer.text,/DG|special handling/i);
 answer=bot.respond('Handling instructions and cargo documents to follow');
 assert.match(answer.text,/loading|unloading/i);
 bot.respond('Loading by shipper; unloading arrangements to be agreed');
 answer=bot.respond('/skip');
 assert.match(answer.summary,/cargo documents to follow/);
 assert.doesNotMatch(answer.summary,/guaranteed|Assigned staff|Booking status/i);
});

test('editing cargo removes obsolete haulage follow-ups and FAQs preserve the current question',()=>{
 const bot=start();
 brief(bot,'Reefer container');bot.respond('answer:once');bot.respond('4°C');
 bot.respond('Customer loads and unloads');bot.respond('/skip');
 bot.respond('/edit');bot.respond('edit:cargo');
 const answer=bot.respond('Dry cargo, no reefer, no DG');
 assert.ok(answer.summary);
 assert.doesNotMatch(answer.summary,/Temperature|4°C/);
 bot.respond('/edit');bot.respond('edit:operations');
 const paused=bot.respond('Can I speak to a human?');
 assert.match(paused.text,/loading|unloading/i);
 assert.ok(paused.links.some(l=>l.href.startsWith('tel:')));
});

test('haulage has no invented range and adding it preserves transport and other service flows',()=>{
 const bot=createAssistant(config);
 assert.match(bot.respond('haulage price').text,/not been added/i);
 bot.respond('/request');assert.match(bot.respond('service:land').text,/type of transport/i);
 bot.respond('/reset');bot.respond('/request');bot.respond('service:freight');
 bot.respond('12 cartons');bot.respond('Joo Koon');assert.match(bot.respond('One month').summary,/Freight forwarding/);
});
