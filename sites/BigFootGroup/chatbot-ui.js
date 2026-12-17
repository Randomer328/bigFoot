(() => {
  window.BigfootChatUI = {mount(launcher) {
    const config = window.BigfootChatConfig;
    const assistant = window.BigfootChatCore.createAssistant(config);
    const panel = document.createElement('section');
    panel.id = 'bf-chat-panel';
    panel.className = 'bf-chat';
    panel.hidden = true;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', 'bf-chat-title');
    // Static markup only. User text, answers and editable config use textContent.
    panel.innerHTML = `<div class="bf-chat-head"><div class="bf-chat-brand"><span class="bf-chat-logo"><img src="assets/images/bigfoot-logo-color-lossless.webp" alt="Bigfoot" width="62" height="40"></span><div><span class="bf-chat-eyebrow">A LITTLE HELP, EVERY STEP</span><h2 id="bf-chat-title"></h2><p>Let’s get you moving.</p></div></div><button type="button" class="bf-chat-close" aria-label="Close assistant">×</button></div>
      <div class="bf-chat-body">
      <div class="bf-chat-log" role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions text"></div>
      <div class="bf-chat-actions" aria-label="Suggested replies"></div>
      </div>
      <form class="bf-chat-form"><label class="bf-chat-sr" for="bf-chat-input">Your question or enquiry details</label><input id="bf-chat-input" placeholder="Ask a question…" autocomplete="off" maxlength="600" required><button type="submit" aria-label="Send message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 7-7 7 7M12 5v14"/></svg></button></form>
      <div class="bf-chat-foot"><span>Guided assistant · No live agent</span><button type="button" class="bf-chat-restart">Start over</button></div>`;
    document.body.append(panel);
    panel.querySelector('h2').textContent = config.name;
    const log = panel.querySelector('.bf-chat-log');
    const body = panel.querySelector('.bf-chat-body');
    const actions = panel.querySelector('.bf-chat-actions');
    const input = panel.querySelector('input');
    let latestAnswer;
    const icons = {
      price: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h3"/>',
      request: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5"/>',
      services: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      contact: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-1 1v-9.5A8.5 8.5 0 0 1 11.5 3H13a8 8 0 0 1 8 8.5Z M8 11h8M8 15h5"/>',
      land: '<path d="M3 6h11v11H3zM14 10h4l3 4v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
      freight: '<path d="m3 13 9 4 9-4-9-4-9 4ZM5 14v5l7 3 7-3v-5M12 17v5M12 3v6M8 6l4 3 4-3"/>',
      storage: '<path d="M3 21V8l9-5 9 5v13M7 21V11h10v10M7 15h10M7 18h10"/>',
      moving: '<path d="m3 7 9-4 9 4-9 4-9-4ZM3 7v10l9 4 9-4V7M12 11v10M8 5l9 4"/>',
      specialist: '<path d="m12 3 9 5v8l-9 5-9-5V8l9-5ZM12 8v5M12 16h.01"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
    };
    function icon(name) {
      const span = document.createElement('span'); span.className = 'bf-chat-topic-icon'; span.setAttribute('aria-hidden', 'true');
      span.innerHTML = `<svg viewBox="0 0 24 24">${icons[name] || icons.arrow}</svg>`;
      return span;
    }
    function scrollToLatest() {
      if (!latestAnswer || panel.hidden) return;
      // Long service menus start at their question instead of hiding the first options.
      body.scrollTop += latestAnswer.getBoundingClientRect().top - body.getBoundingClientRect().top - 12;
    }
    function bubble(text, who) {
      const message = document.createElement('div');
      message.className = 'bf-chat-message bf-chat-' + who;
      const label = document.createElement('span');
      label.className = 'bf-chat-sr'; label.textContent = who === 'user' ? 'You: ' : 'Assistant: ';
      message.append(label, document.createTextNode(text)); log.append(message);
      // Bound long sessions without storing conversation data elsewhere.
      while (log.children.length > 60) log.firstElementChild.remove();
      return message;
    }
    function display(answer) {
      if (!log.children.length) {
        const welcome = document.createElement('div'); welcome.className = 'bf-chat-welcome';
        const title = document.createElement('h3'); title.textContent = 'How can we help?';
        const text = document.createElement('p'); text.textContent = answer.text;
        welcome.append(title, text); log.append(welcome); latestAnswer = welcome;
      } else if (!answer.priceCard) latestAnswer = bubble(answer.text, 'bot');
      if (answer.priceCard) {
        const card = document.createElement('div'); card.className = 'bf-chat-price';
        const add = (tag, className, text) => {const el = document.createElement(tag); el.className = className; el.textContent = text; card.append(el);};
        add('span', 'bf-chat-price-label', 'INDICATIVE PRICE RANGE');
        add('h3', 'bf-chat-price-service', answer.priceCard.service);
        const amount = document.createElement('div'); amount.className = 'bf-chat-price-amount';
        const currency = document.createElement('span'); currency.textContent = answer.priceCard.currency + ' ';
        const value = document.createElement('strong'); value.textContent = answer.priceCard.amount;
        amount.append(currency, value); card.append(amount);
        add('p', 'bf-chat-price-unit', answer.priceCard.unit);
        if (answer.priceCard.note) add('p', 'bf-chat-price-note', answer.priceCard.note);
        add('p', 'bf-chat-price-note', 'Our team will confirm the final quotation for your requirements.');
        log.append(card); latestAnswer = card;
      }
      if (answer.summary) {
        const message = bubble(answer.summary, 'summary');
        latestAnswer = message;
        const copy = document.createElement('button');
        copy.type = 'button'; copy.className = 'bf-chat-copy'; copy.textContent = 'Copy summary';
        copy.addEventListener('click', async () => {
          try {await navigator.clipboard.writeText(answer.summary); copy.textContent = 'Copied';}
          catch {
            const range = document.createRange(); range.selectNodeContents(message);
            const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
            copy.textContent = 'Select and copy the summary';
          }
        });
        message.append(copy);
      }
      if (answer.links?.length) {
        const links = document.createElement('div'); links.className = 'bf-chat-links';
        for (const item of answer.links) {
          const link = document.createElement('a');
          // Only ordinary pages and contact destinations from the maintained config.
          if (!/^(mailto:|tel:|https?:)/i.test(item.href) && /^[a-z][a-z0-9+.-]*:/i.test(item.href)) continue;
          link.href = item.href; link.textContent = item.label + ' ↗'; links.append(link);
        }
        log.append(links);
      }
      actions.replaceChildren();
      const hints = {'/range': 'Explore indicative pricing', '/request': 'Get your request ready', '/services': 'Find the right solution', '/contact': 'Speak with our team'};
      for (const item of answer.choices || []) {
        const button = document.createElement('button'); button.type = 'button';
        const key = {'/range': 'price', '/request': 'request', '/services': 'services', '/contact': 'contact'}[item.value] || item.value.split(':')[1] || 'arrow';
        const copy = document.createElement('span'); copy.className = 'bf-chat-topic-copy';
        const label = document.createElement('span'); label.textContent = item.label; copy.append(label);
        if (hints[item.value]) {const hint = document.createElement('small'); hint.textContent = hints[item.value]; hint.setAttribute('aria-hidden', 'true'); copy.append(hint);}
        button.append(icon(key), copy);
        button.addEventListener('click', () => send(item.value, item.label));
        actions.append(button);
      }
      input.placeholder = answer.placeholder || (answer.summary ? 'Ask another question…' : 'Type here…');
      scrollToLatest();
    }
    function send(value, label = value) {
      if (!value.trim()) return;
      bubble(label, 'user'); display(assistant.respond(value)); input.value = '';
      // Keep focus in the conversation after replacing a clicked suggestion.
      input.focus({preventScroll: true});
    }
    function toggle(force) {
      const open = typeof force === 'boolean' ? force : panel.hidden;
      panel.hidden = !open;
      launcher.setAttribute('aria-expanded', String(open));
      launcher.setAttribute('aria-label', open ? 'Close assistant' : 'Ask Bigfoot');
      launcher.querySelector('.bf-chat-launch-label').textContent = open ? 'Close assistant' : 'Ask Bigfoot';
      if (open) {input.focus({preventScroll: true}); scrollToLatest();}
      else launcher.focus({preventScroll: true});
    }
    panel.querySelector('form').addEventListener('submit', event => {event.preventDefault(); send(input.value);});
    panel.querySelector('.bf-chat-close').addEventListener('click', () => toggle(false));
    panel.querySelector('.bf-chat-restart').addEventListener('click', () => {
      log.replaceChildren(); input.value = ''; display(assistant.respond('/reset')); input.focus({preventScroll: true});
    });
    panel.addEventListener('keydown', event => {if (event.key === 'Escape') {event.stopPropagation(); toggle(false);}});
    display(assistant.respond('/reset'));
    return {toggle};
  }};
})();
