/* Shared menu behaviour: click/hover dropdowns, Escape, outside click, burger, tab panes */
(function () {
  var desktop = matchMedia('(min-width:1080px) and (hover:hover)');
  var dds = [].slice.call(document.querySelectorAll('.dd'));
  function setOpen(d, on) {
    d.classList.toggle('open', on);
    d.querySelector('.dd-btn').setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function closeAll(except) { dds.forEach(function (d) { if (d !== except) setOpen(d, false); }); }
  function open(d) { closeAll(d); setOpen(d, true); }

  dds.forEach(function (d) {
    var b = d.querySelector('.dd-btn'), t;
    b.addEventListener('click', function () { d.classList.contains('open') ? setOpen(d, false) : open(d); });
    d.addEventListener('mouseenter', function () { if (!desktop.matches) return; clearTimeout(t); t = setTimeout(function () { open(d); }, 60); });
    d.addEventListener('mouseleave', function () { if (!desktop.matches) return; clearTimeout(t); t = setTimeout(function () { setOpen(d, false); }, 220); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setOpen(d, false); b.focus(); } });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.dd')) closeAll(); });

  var hd = document.querySelector('.hd'), burger = document.querySelector('.burger');
  if (burger) burger.addEventListener('click', function () {
    var o = hd.classList.toggle('nav-open'); burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });

  /* tab scopes: hovering/focusing a [data-tab] shows the matching [data-pane] */
  document.querySelectorAll('[data-tab-scope]').forEach(function (scope) {
    var tabs = [].slice.call(scope.querySelectorAll('[data-tab]')), panes = [].slice.call(scope.querySelectorAll('[data-pane]'));
    function set(k) {
      tabs.forEach(function (t) { t.classList.toggle('on', t.dataset.tab === k); });
      panes.forEach(function (p) { p.hidden = p.dataset.pane !== k; });
      scope.dataset.active = k;
    }
    tabs.forEach(function (t) {
      t.addEventListener('mouseenter', function () { set(t.dataset.tab); });
      t.addEventListener('focus', function () { set(t.dataset.tab); });
    });
    if (tabs.length) set(tabs[0].dataset.tab);
    scope._set = set;
  });

  /* lab helpers: ?open=group&tab=in&menu=1 to pin states for screenshots */
  var q = new URLSearchParams(location.search);
  if (q.get('menu')) { hd.classList.add('nav-open'); }
  if (q.get('open')) { var d = document.querySelector('.dd[data-dd="' + q.get('open') + '"]'); if (d) open(d); }
  if (q.get('tab')) document.querySelectorAll('[data-tab-scope]').forEach(function (s) { if (s.querySelector('[data-tab="' + q.get('tab') + '"]')) s._set(q.get('tab')); });
  if (q.get('fly')) document.querySelectorAll('.fly').forEach(function (f) { f.classList.add('fly-open'); });
})();
