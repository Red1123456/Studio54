/* Panel emergente de descuento (cupón BOCATA1) — Studio 54 Barbería.
   Autocontenido: inyecta su propio CSS y HTML. Si algo falla, no hace nada
   y la página queda exactamente igual. No toca rutas, URL ni otros scripts. */
(function () {
  'use strict';
  try {
    var SLUG = 'fluxsofy-com-r-studio54';
    var CODE = 'BOCATA1';
    var API = 'https://api.fluxsofy.com/api/public/booking/' + SLUG + '?cupon=' + CODE;
    var BOOK_URL = 'https://fluxsofy.com/r/' + SLUG + '?cupon=' + CODE;
    var SEEN_KEY = 'studio54_promo_' + CODE;
    var TIMEOUT_MS = 3000;

    function seen() { try { return sessionStorage.getItem(SEEN_KEY) === '1'; } catch (e) { return false; } }
    function markSeen() { try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) {} }
    if (seen()) return;

    var FALLBACK = { title: '¡Tienes 15% de descuento!', sub: '15% de descuento con el cupón ' + CODE, until: '' };

    /* ---- 1) Consulta asíncrona (no bloquea la carga) ---- */
    function fetchCoupon() {
      return new Promise(function (resolve) {
        var done = false;
        function finish(v) { if (!done) { done = true; resolve(v); } }
        var timer = setTimeout(function () { finish({ state: 'fallback' }); if (ctrl) ctrl.abort(); }, TIMEOUT_MS);
        var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        try {
          fetch(API, { headers: { Accept: 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
            .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
            .then(function (d) {
              clearTimeout(timer);
              if (!d || !Array.isArray(d.coupons)) return finish({ state: 'fallback' });
              var c = null;
              for (var i = 0; i < d.coupons.length; i++) {
                if (d.coupons[i] && String(d.coupons[i].code).toUpperCase() === CODE) { c = d.coupons[i]; break; }
              }
              var rc = d.requestedCoupon;
              if (!c || (rc && rc.valid === false)) return finish({ state: 'none' });
              finish({ state: 'ok', coupon: c });
            })
            .catch(function () { clearTimeout(timer); finish({ state: 'fallback' }); });
        } catch (e) { clearTimeout(timer); finish({ state: 'fallback' }); }
      });
    }

    function describe(c) {
      var v = Number(c.discountValue);
      if (!isFinite(v) || v <= 0) return FALLBACK;
      var amount = c.discountType === 'AMOUNT' ? '$' + v : v + '%';
      var until = '';
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(c.endsOn || '');
      if (m) {
        var dt = new Date(+m[1], +m[2] - 1, +m[3]);
        try { until = dt.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
      }
      return {
        title: '¡Tienes ' + amount + ' de descuento!',
        sub: (c.description && String(c.description).trim()) || '',
        until: until
      };
    }

    /* ---- 2) Estilos ---- */
    var CSS =
      '.s54promo{position:fixed;inset:0;z-index:1100;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,4,3,.82);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0}' +
      '.s54promo.is-in{opacity:1;transition:opacity .35s ease}' +
      '.s54promo__box{position:relative;width:100%;max-width:440px;max-height:calc(100vh - 40px);overflow:auto;box-sizing:border-box;padding:40px 28px 28px;text-align:center;color:var(--cream,#f3ecdd);font-family:var(--font-body,"Montserrat","Segoe UI",Arial,sans-serif);background:linear-gradient(160deg,var(--charcoal-3,#242019),var(--charcoal,#131210));border:1px solid var(--hairline-strong,rgba(201,162,75,.32));border-radius:var(--radius-lg,8px);box-shadow:var(--shadow-strong,0 25px 70px rgba(0,0,0,.55));transform:translateY(18px) scale(.97)}' +
      '.s54promo.is-in .s54promo__box{transform:none;transition:transform .45s cubic-bezier(.22,1,.36,1)}' +
      '.s54promo__x{position:absolute;top:10px;right:10px;width:40px;height:40px;border-radius:50%;border:1px solid var(--hairline,rgba(201,162,75,.16));background:transparent;color:var(--cream,#f3ecdd);font-size:22px;line-height:1;cursor:pointer}' +
      '.s54promo__x:hover{border-color:var(--gold,#c9a24b);color:var(--gold-light,#f0d98a)}' +
      '.s54promo__kicker{margin:0 0 10px;font-size:11px;font-weight:600;letter-spacing:3px;text-transform:uppercase;color:var(--gold,#c9a24b)}' +
      '.s54promo__title{margin:0 0 8px;font-family:var(--font-display,Georgia,serif);font-weight:700;font-size:clamp(26px,7vw,34px);line-height:1.15;color:var(--white,#fff)}' +
      '.s54promo__sub{margin:0 0 6px;font-size:14px;color:var(--muted,#a89f8e)}' +
      '.s54promo__code{margin:18px 0 6px;padding:14px 10px;font-family:var(--font-display,Georgia,serif);font-weight:900;font-size:clamp(30px,9vw,42px);letter-spacing:5px;color:var(--gold-light,#f0d98a);border:2px dashed var(--gold,#c9a24b);border-radius:var(--radius,4px);background:rgba(201,162,75,.07);user-select:all}' +
      '.s54promo__note{margin:10px 0 0;font-size:14px;color:var(--cream,#f3ecdd)}' +
      '.s54promo__until{margin:4px 0 0;font-size:12px;color:var(--muted,#a89f8e)}' +
      '.s54promo__btn{display:block;width:100%;box-sizing:border-box;margin-top:12px;padding:14px 16px;border-radius:var(--radius,4px);font:600 13px/1.2 var(--font-body,"Montserrat",Arial,sans-serif);letter-spacing:1.6px;text-transform:uppercase;text-decoration:none;text-align:center;cursor:pointer;min-height:46px}' +
      '.s54promo__btn--copy{margin-top:0;background:transparent;color:var(--gold-light,#f0d98a);border:1px solid var(--gold,#c9a24b)}' +
      '.s54promo__btn--copy:hover{background:rgba(201,162,75,.12)}' +
      '.s54promo__btn--main{margin-top:18px;background:linear-gradient(135deg,var(--gold-light,#f0d98a),var(--gold,#c9a24b));color:#1a1408;border:1px solid var(--gold,#c9a24b)}' +
      '.s54promo__btn--main:hover{filter:brightness(1.07)}' +
      '.s54promo__btn--close{background:transparent;color:var(--muted,#a89f8e);border:1px solid transparent}' +
      '.s54promo__btn--close:hover{color:var(--cream,#f3ecdd)}' +
      '.s54promo button:focus-visible,.s54promo a:focus-visible{outline:2px solid var(--gold-light,#f0d98a);outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){.s54promo.is-in,.s54promo.is-in .s54promo__box{transition:none}.s54promo__box{transform:none}}';

    /* ---- 3) Construcción y comportamiento ---- */
    function open(info) {
      if (seen() || document.getElementById('s54promo')) return;
      var previouslyFocused = document.activeElement;
      var prevOverflow = document.body.style.overflow;

      var style = document.createElement('style');
      style.id = 's54promo-css';
      style.textContent = CSS;
      document.head.appendChild(style);

      var root = document.createElement('div');
      root.className = 's54promo';
      root.id = 's54promo';
      root.innerHTML =
        '<div class="s54promo__box" role="dialog" aria-modal="true" aria-labelledby="s54promoT" aria-describedby="s54promoD">' +
          '<button type="button" class="s54promo__x" aria-label="Cerrar">&times;</button>' +
          '<p class="s54promo__kicker">Oferta para ti</p>' +
          '<h2 class="s54promo__title" id="s54promoT"></h2>' +
          '<p class="s54promo__sub" id="s54promoD"></p>' +
          '<div class="s54promo__code" aria-label="Cupón ' + CODE + '">' + CODE + '</div>' +
          '<button type="button" class="s54promo__btn s54promo__btn--copy">Copiar código</button>' +
          '<p class="s54promo__note">Muéstralo en la barbería al llegar</p>' +
          '<p class="s54promo__until"></p>' +
          '<a class="s54promo__btn s54promo__btn--main" target="_blank" rel="noopener noreferrer">Reservar con mi cupón</a>' +
          '<button type="button" class="s54promo__btn s54promo__btn--close">Cerrar</button>' +
        '</div>';

      var box = root.firstChild;
      var q = function (s) { return root.querySelector(s); };
      q('.s54promo__title').textContent = info.title;
      var sub = q('.s54promo__sub');
      if (info.sub) sub.textContent = info.sub; else sub.hidden = true;
      var until = q('.s54promo__until');
      if (info.until) until.textContent = 'Válido hasta el ' + info.until; else until.hidden = true;
      q('.s54promo__btn--main').href = BOOK_URL;

      function close() {
        markSeen();
        document.removeEventListener('keydown', onKey, true);
        document.body.style.overflow = prevOverflow;
        root.remove();
        style.remove();
        try { if (previouslyFocused && previouslyFocused.focus && document.contains(previouslyFocused)) previouslyFocused.focus(); } catch (e) {}
      }

      function focusables() {
        return Array.prototype.slice.call(box.querySelectorAll('button:not([hidden]),a[href]'));
      }
      function onKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); close(); return; }
        if (e.key !== 'Tab') return;
        var f = focusables();
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (!box.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }

      var copyBtn = q('.s54promo__btn--copy');
      copyBtn.addEventListener('click', function () {
        function ok() {
          copyBtn.textContent = '¡Copiado!';
          setTimeout(function () { copyBtn.textContent = 'Copiar código'; }, 2000);
        }
        function legacy() {
          try {
            var t = document.createElement('textarea');
            t.value = CODE; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
            box.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); ok();
          } catch (e) {}
        }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(CODE).then(ok, legacy);
        else legacy();
      });
      q('.s54promo__x').addEventListener('click', close);
      q('.s54promo__btn--close').addEventListener('click', close);
      q('.s54promo__btn--main').addEventListener('click', markSeen);
      root.addEventListener('mousedown', function (e) { if (e.target === root) close(); });
      document.addEventListener('keydown', onKey, true);

      document.body.appendChild(root);
      document.body.style.overflow = 'hidden';
      q('.s54promo__btn--main').focus({ preventScroll: true });
      requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-in'); }); });
    }

    function whenReady(fn) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });
      else fn();
    }

    fetchCoupon().then(function (res) {
      if (res.state === 'none') return;
      var info = res.state === 'ok' ? describe(res.coupon) : FALLBACK;
      whenReady(function () { try { open(info); } catch (e) {} });
    }).catch(function () {});
  } catch (e) { /* silencioso: la página sigue igual */ }
})();
