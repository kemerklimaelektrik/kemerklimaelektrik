(function () {
  'use strict';
  var d = document, b = d.body;
  function ready(f) { d.readyState !== 'loading' ? f() : d.addEventListener('DOMContentLoaded', f); }

  ready(function () {
    /* ---- mobil menü ---- */
    var hdr = d.querySelector('.hdr'), mb = d.querySelector('.menu-btn');
    if (mb && hdr) {
      mb.addEventListener('click', function () {
        var o = hdr.classList.toggle('nav-open');
        mb.setAttribute('aria-expanded', o ? 'true' : 'false');
      });
      d.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && hdr.classList.contains('nav-open')) {
          hdr.classList.remove('nav-open'); mb.setAttribute('aria-expanded', 'false'); mb.focus();
        }
      });
    }

    /* ---- çerez tercihi (ölçümleme yalnızca onayla) ---- */
    var KEY = 'ke_consent';
    function getC() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
    function loadGA() {
      var id = b.getAttribute('data-ga');
      if (!id || window.__ga) return;
      window.__ga = 1;
      var s = d.createElement('script'); s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
      d.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', id, { anonymize_ip: true });
    }
    var bar = d.getElementById('ck');
    function paint() {
      var v = getC();
      if (bar) bar.hidden = !!v;
      d.querySelectorAll('[data-cs]').forEach(function (el) {
        el.hidden = el.getAttribute('data-cs') !== (v || 'unset');
      });
    }
    function setC(v) { try { localStorage.setItem(KEY, v); } catch (e) {} if (v === 'granted') loadGA(); paint(); }
    if (getC() === 'granted') loadGA();
    paint();
    d.querySelectorAll('[data-consent]').forEach(function (btn) {
      btn.addEventListener('click', function () { setC(btn.getAttribute('data-consent')); });
    });

    /* ---- harita: tıklayınca yükle ---- */
    d.querySelectorAll('[data-map]').forEach(function (box) {
      var btn = box.querySelector('button');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var f = d.createElement('iframe');
        f.src = box.getAttribute('data-src');
        f.loading = 'lazy';
        f.referrerPolicy = 'no-referrer-when-downgrade';
        f.title = box.getAttribute('data-title') || 'Map';
        box.innerHTML = '';
        box.appendChild(f);
      });
    });

    /* ---- WhatsApp formları ---- */
    d.querySelectorAll('form[data-wa-form]').forEach(function (f) {
      var cfg = JSON.parse(f.getAttribute('data-cfg'));
      var prev = f.querySelector('[data-preview]');
      var pre = prev.querySelector('pre');
      var openA = prev.querySelector('[data-open]');
      var editB = prev.querySelector('[data-edit]');
      var dist = f.elements['district'];
      var dl = f.querySelector('datalist');
      var files = f.elements['photo'];
      var fl = f.querySelector('[data-files]');

      function fillHoods() {
        dl.innerHTML = '';
        if (dist.value === cfg.kemer) {
          cfg.hoods.forEach(function (h) { var o = d.createElement('option'); o.value = h; dl.appendChild(o); });
        }
      }
      dist.addEventListener('change', fillHoods); fillHoods();

      if (files) files.addEventListener('change', function () {
        var n = []; for (var i = 0; i < files.files.length; i++) n.push(files.files[i].name);
        fl.textContent = n.length ? n.join(', ') : '';
      });

      function val(n) { var v = (f.elements[n].value || '').trim(); return v || '-'; }
      function build() {
        var L = cfg.labels;
        var t = f.elements['type'].selectedIndex;
        return [
          cfg.hello, cfg.lines[t < 0 ? 0 : t], '',
          L[0] + ': ' + val('name'), L[1] + ': ' + val('company'), L[2] + ': ' + val('phone'),
          L[3] + ': ' + val('district'), L[4] + ': ' + val('hood'), L[5] + ': ' + val('service'),
          L[6] + ': ' + val('device'), L[7] + ': ' + val('desc'), '', cfg.close
        ].join('\n');
      }

      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!f.checkValidity()) { f.reportValidity(); return; }
        var msg = build();
        pre.textContent = msg;
        openA.href = 'https://wa.me/' + cfg.wa + '?text=' + encodeURIComponent(msg);
        prev.hidden = false;
        prev.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        openA.focus({ preventScroll: true });
      });
      editB.addEventListener('click', function () { prev.hidden = true; f.elements['name'].focus(); });
    });
  });
})();
