/* Only this small launcher runs on page load. The conversation loads on demand. */
(() => {
  const base = new URL('.', document.currentScript.src);
  const version = 'solutions-links-20261217';
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'bf-chat-launch';
  launcher.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 1-8 8H5l-3 3V11a9 9 0 0 1 18 0Z"/><path d="M7 10h8M7 14h5"/></svg><span class="bf-chat-launch-label">Ask Bigfoot</span><span class="bf-chat-launch-dot" aria-hidden="true"></span>';
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-controls', 'bf-chat-panel');
  document.body.append(launcher);
  let app;
  function loadScript(file, ready) {
    if (ready()) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const url = new URL(file, base); url.searchParams.set('v', version);
      script.src = url.href;
      script.onload = () => ready() ? resolve() : reject(new Error('Chat unavailable'));
      script.onerror = () => {script.remove(); reject(new Error('Chat unavailable'));};
      document.head.append(script);
    });
  }
  let stylesheetReady;
  function loadStyles() {
    if (stylesheetReady) return stylesheetReady;
    stylesheetReady = new Promise((resolve, reject) => {
      const css = document.createElement('link');
      css.rel = 'stylesheet'; css.href = new URL('chatbot.css', base).href;
      css.onload = resolve;
      css.onerror = () => {css.remove(); stylesheetReady = null; reject(new Error('Chat unavailable'));};
      document.head.append(css);
    });
    return stylesheetReady;
  }
  launcher.addEventListener('click', async () => {
    if (app) {app.toggle(); return;}
    launcher.disabled = true;
    launcher.querySelector('.bf-chat-launch-label').textContent = 'Opening assistant…';
    try {
      await Promise.all([loadStyles(), loadScript('chatbot-config.js', () => window.BigfootChatConfig), loadScript('chatbot-core.js', () => window.BigfootChatCore)]);
      await loadScript('chatbot-ui.js', () => window.BigfootChatUI);
      app = window.BigfootChatUI.mount(launcher);
      document.querySelector('.bf-chat-fallback')?.remove();
      launcher.disabled = false;
      app.toggle();
    } catch {
      launcher.querySelector('.bf-chat-launch-label').textContent = 'Try chat again';
      if (!document.querySelector('.bf-chat-fallback')) {
        const fallback = document.createElement('a');
        fallback.className = 'bf-chat-fallback'; fallback.href = new URL('contact.html', base).href;
        fallback.textContent = 'Chat unavailable. Contact our team ↗';
        document.body.append(fallback);
      }
    } finally {launcher.disabled = false;}
  });
})();
