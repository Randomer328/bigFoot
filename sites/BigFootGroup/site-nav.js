/* Header dropdowns (Our Group / ESG / Services). Click or hover on desktop, accordion in the mobile drawer. */
(function () {
  var dds = [].slice.call(document.querySelectorAll('.bf-dd'));
  if (!dds.length) return;
  var desktop = matchMedia('(min-width:1201px) and (hover:hover)');
  function set(d, on) {
    d.classList.toggle('open', on);
    d.querySelector('.bf-dd-btn').setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function closeAll(except) { dds.forEach(function (d) { if (d !== except) set(d, false); }); }
  dds.forEach(function (d) {
    var btn = d.querySelector('.bf-dd-btn'), t;
    btn.addEventListener('click', function () { var on = !d.classList.contains('open'); closeAll(d); set(d, on); });
    d.addEventListener('mouseenter', function () { if (!desktop.matches) return; clearTimeout(t); t = setTimeout(function () { closeAll(d); set(d, true); }, 70); });
    d.addEventListener('mouseleave', function () { if (!desktop.matches) return; clearTimeout(t); t = setTimeout(function () { set(d, false); }, 220); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.classList.contains('open')) { e.stopPropagation(); set(d, false); btn.focus(); } });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.bf-dd')) closeAll(); });
  matchMedia('(min-width:1201px)').addEventListener('change', function () { closeAll(); });
})();

// Change only the horizontal emphasis; CSS holds the menu height steady.
(function () {
  var group = document.querySelector('#bf-group .bf-cards');
  if (!group) return;
  var cards = Array.from(group.querySelectorAll('[data-group-country]'));
  function emphasize(card) {
    cards.forEach(function (item) { item.classList.toggle('is-focus', item === card); });
  }
  cards.forEach(function (card) {
    card.addEventListener('pointerenter', function (event) {
      if (event.pointerType !== 'touch') emphasize(card);
    });
    card.addEventListener('focusin', function () { emphasize(card); });
  });
  group.addEventListener('pointerleave', function () {
    emphasize(cards.find(function (card) { return card.contains(document.activeElement); }) || cards[0]);
  });
  group.addEventListener('focusout', function (event) {
    if (!group.contains(event.relatedTarget)) emphasize(cards[0]);
  });
})();
