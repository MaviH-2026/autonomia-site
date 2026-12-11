/* AUTONOM.IA · scripts comuns do site
   1. Guarda UTMs e identificadores de clique (primeiro e último toque, 90 dias)
   2. Aviso de cookies (LGPD) e preferências
   3. Microsoft Clarity, só com consentimento
   4. Agenda Cal.com embutida nos botões [data-book], com evento Schedule real
   5. Link de Privacidade no rodapé                                              */
(function () {
  'use strict';

  var CAL_LINK = 'autonomia-ia/sessao-estrategica';
  var CAL_ORIGIN = 'https://app.cal.com';
  var CAL_PUBLIC = 'https://cal.com/' + CAL_LINK;
  var CLARITY_ID = 'zqznew4epq';
  var BRAND = '#FF6A2C';
  var KEY = 'aut_consent';
  var DAY = 864e5;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function fb() { if (typeof window.fbq === 'function') window.fbq.apply(null, arguments); }
  function cl() { if (typeof window.clarity === 'function') window.clarity.apply(null, arguments); }

  var mode = window.AUT_CONSENT_MODE || 'opt-in';
  function choice() { return get(KEY); }
  function granted() { var c = choice(); return c === 'all' || (c === null && mode === 'opt-out'); }

  /* 1. UTMs -------------------------------------------------------------- */
  var PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
  var qs = new URLSearchParams(location.search);
  var now = {}, has = false;
  PARAMS.forEach(function (k) { var v = qs.get(k); if (v) { now[k] = v.slice(0, 200); has = true; } });
  function readTouch(k) {
    try { var o = JSON.parse(get(k) || 'null'); if (o && o._t && Date.now() - o._t < 90 * DAY) return o; } catch (e) {}
    return null;
  }
  if (has) {
    now._t = Date.now(); now._p = location.pathname;
    if (!readTouch('aut_first')) set('aut_first', JSON.stringify(now));
    set('aut_last', JSON.stringify(now));
  }
  var first = readTouch('aut_first') || {};
  var last = readTouch('aut_last') || {};

  function cookie(n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : ''; }
  function fbc() {
    var c = cookie('_fbc'); if (c) return c;
    var t = last.fbclid ? last : (first.fbclid ? first : null);
    return t ? 'fb.1.' + t._t + '.' + t.fbclid : '';
  }

  /* 3. Clarity ------------------------------------------------------------ */
  function loadClarity() {
    if (window.__autClarity || !CLARITY_ID) return; window.__autClarity = 1;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
    var src = last.utm_source || first.utm_source, camp = last.utm_campaign || first.utm_campaign;
    if (src) cl('set', 'utm_source', src);
    if (camp) cl('set', 'utm_campaign', camp);
  }

  function applyConsent() {
    if (granted()) { fb('consent', 'grant'); loadClarity(); }
    else { fb('consent', 'revoke'); if (window.__autClarity) cl('consent', false); }
  }

  /* 2. Aviso de cookies --------------------------------------------------- */
  var css = '' +
    '.autck{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:760px;margin:0 auto;padding:18px 20px;border-radius:22px;' +
    'background:linear-gradient(140deg,rgba(44,32,60,.92),rgba(16,12,26,.94));backdrop-filter:blur(18px) saturate(150%);-webkit-backdrop-filter:blur(18px) saturate(150%);' +
    'border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 24px 60px rgba(4,2,10,.55);color:#f4f0fb;' +
    "font:500 14.5px/1.5 'Hanken Grotesk',system-ui,sans-serif;display:flex;flex-wrap:wrap;align-items:center;gap:14px 18px;animation:autck .5s cubic-bezier(.3,.9,.3,1) both}" +
    '.autck p{margin:0;flex:1 1 320px;color:#cfc8dd}.autck p b{color:#f4f0fb}.autck a{color:#ff8a57}' +
    '.autck .bt{display:flex;gap:10px;flex-wrap:wrap}' +
    ".autck button{min-height:44px;padding:0 20px;border-radius:999px;font:800 14.5px 'Bricolage Grotesque',system-ui,sans-serif;cursor:pointer;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#f4f0fb}" +
    '.autck button.ok{border:0;background:linear-gradient(100deg,#ff6a2c,#ff2d78);color:#1a0706;box-shadow:0 10px 26px rgba(255,45,120,.35)}' +
    '.autck button:focus-visible,.autck a:focus-visible{outline:2px solid #ff8a57;outline-offset:3px}' +
    '@keyframes autck{from{opacity:0;transform:translateY(16px)}}' +
    '@media (max-width:560px){.autck{left:10px;right:10px;bottom:10px;padding:16px}.autck .bt{width:100%}.autck button{flex:1}}' +
    '@media (prefers-reduced-motion:reduce){.autck{animation:none}}' +
    '.autpv{display:inline-flex;gap:14px;flex-wrap:wrap}.autpv a,.autpv button{color:inherit;font:inherit;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-underline-offset:3px}';
  function addCss() {
    if (document.getElementById('autck-css')) return;
    var s = document.createElement('style'); s.id = 'autck-css'; s.textContent = css; document.head.appendChild(s);
  }

  function closeBanner() { var b = document.querySelector('.autck'); if (b) b.remove(); }
  function showBanner() {
    addCss(); closeBanner();
    var b = document.createElement('div');
    b.className = 'autck'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-live', 'polite'); b.setAttribute('aria-label', 'Preferências de cookies');
    b.innerHTML = '<p><b>Cookies, do seu jeito.</b> Usamos cookies para medir as visitas e melhorar nossos anúncios (Meta e Microsoft Clarity). ' +
      'Os essenciais ficam sempre ligados. <a href="/privacidade">Política de privacidade</a></p>' +
      '<div class="bt"><button type="button" data-c="essential">Só essenciais</button><button type="button" class="ok" data-c="all">Aceitar</button></div>';
    b.addEventListener('click', function (e) {
      var t = e.target.closest('button[data-c]'); if (!t) return;
      set(KEY, t.getAttribute('data-c')); set('aut_consent_at', new Date().toISOString());
      closeBanner(); applyConsent();
    });
    document.body.appendChild(b);
  }

  window.AUT = window.AUT || {};
  window.AUT.cookies = showBanner;
  window.AUT.consent = granted;

  /* 5. Rodapé ------------------------------------------------------------- */
  function footerLinks() {
    var f = document.querySelector('footer'); if (!f || f.querySelector('.autpv')) return;
    addCss();
    var d = document.createElement('div'); d.className = 'autpv';
    d.innerHTML = '<a href="/privacidade">Privacidade</a><button type="button">Preferências de cookies</button>';
    d.querySelector('button').addEventListener('click', showBanner);
    f.appendChild(d);
  }

  /* 4. Agenda Cal.com ----------------------------------------------------- */
  var books = [].slice.call(document.querySelectorAll('[data-book]'));
  var calOk = false;

  function calParams() {
    var o = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
      var v = last[k] || first[k]; if (v) o[k] = v;
    });
    if (first.utm_source) o['metadata[primeira_origem]'] = first.utm_source;
    if (first.utm_campaign) o['metadata[primeira_campanha]'] = first.utm_campaign;
    if (first._p) o['metadata[primeira_pagina]'] = first._p;
    o['metadata[pagina]'] = location.pathname;
    if (granted()) {
      var p = cookie('_fbp'); if (p) o['metadata[fbp]'] = p;
      var c = fbc(); if (c) o['metadata[fbc]'] = c;
      o['metadata[consentimento]'] = 'sim';
    }
    return o;
  }
  function toQuery(o) {
    return Object.keys(o).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(o[k]); }).join('&');
  }

  function onBooked(uid, start) {
    if (!uid || sget('aut_booked_' + uid)) return;
    sset('aut_booked_' + uid, '1');
    sset('aut_booking', JSON.stringify({ uid: uid, start: start || '' }));
    fb('track', 'Schedule', { content_name: 'Sessão Estratégica de IA' }, { eventID: 'cal_' + uid });
    cl('event', 'agendamento_confirmado');
    setTimeout(function () { location.href = '/obrigado'; }, 1600);
  }

  function initCal() {
    (function (C, A, L) {
      var p = function (a, ar) { a.q.push(ar); }; var d = C.document;
      C.Cal = C.Cal || function () {
        var cal = C.Cal; var ar = arguments;
        if (!cal.loaded) {
          cal.ns = {}; cal.q = cal.q || [];
          var s = d.createElement('script'); s.src = A; s.async = true;
          s.onload = function () { calOk = true; };
          s.onerror = function () { calOk = false; };
          d.head.appendChild(s); cal.loaded = true;
        }
        if (ar[0] === L) {
          var api = function () { p(api, arguments); }; var namespace = ar[1]; api.q = api.q || [];
          if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ['initNamespace', namespace]); }
          else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
    })(window, CAL_ORIGIN + '/embed/embed.js', 'init');

    window.Cal('init', 'sessao', { origin: CAL_ORIGIN });
    var ns = window.Cal.ns.sessao;
    ns('ui', {
      theme: 'dark',
      layout: 'month_view',
      hideEventTypeDetails: false,
      cssVarsPerTheme: { light: { 'cal-brand': BRAND }, dark: { 'cal-brand': BRAND } }
    });
    ns('on', { action: 'bookingSuccessfulV2', callback: function (e) {
      var d = (e && e.detail && e.detail.data) || {}; onBooked(d.uid, d.startTime);
    } });
    ns('on', { action: 'bookingSuccessful', callback: function (e) {
      var d = (e && e.detail && e.detail.data) || {}; var b = d.booking || {}; onBooked(b.uid, b.startTime || d.date);
    } });
  }

  function wireBooking() {
    if (!books.length) return;
    initCal();
    books.forEach(function (a) {
      a.href = CAL_PUBLIC + '?' + toQuery(calParams());
      a.target = '_blank'; a.rel = 'noopener';
      if (!a.getAttribute('aria-label')) a.setAttribute('aria-label', 'Agendar minha Sessão Estratégica de IA de 30 minutos');
      a.addEventListener('click', function (e) {
        fb('trackCustom', 'ScheduleIntent');
        cl('event', 'clique_agendar');
        if (!calOk || !window.Cal || !window.Cal.ns || !window.Cal.ns.sessao) {
          a.href = CAL_PUBLIC + '?' + toQuery(calParams());
          return; /* sem o embed: abre a página do Cal.com em nova aba */
        }
        e.preventDefault();
        var cfg = calParams(); cfg.layout = 'month_view'; cfg.theme = 'dark';
        window.Cal.ns.sessao('modal', { calLink: CAL_LINK, calOrigin: CAL_ORIGIN, config: cfg });
      });
    });
  }

  /* Início ----------------------------------------------------------------- */
  function start() {
    applyConsent();
    if (choice() === null) showBanner();
    footerLinks();
    wireBooking();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
