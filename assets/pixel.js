/* AUTONOM.IA · Meta Pixel com consentimento (LGPD)
   Carregado no <head> de todas as páginas, antes de qualquer fbq() da página.

   MODE
   'opt-in'  : o Pixel só envia eventos depois que a pessoa toca em "Aceitar" no aviso de cookies.
   'opt-out' : o Pixel envia desde o início e para quando a pessoa toca em "Só essenciais".
   Para trocar, mude a linha abaixo e publique.                                              */
(function () {
  var MODE = 'opt-in';
  var PIXEL_ID = '152737685478279';

  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s)
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  var choice = null;
  try { choice = localStorage.getItem('aut_consent'); } catch (e) {}
  var granted = choice === 'all' || (choice === null && MODE === 'opt-out');

  window.AUT_CONSENT_MODE = MODE;
  window.AUT_PIXEL_ID = PIXEL_ID;

  if (!granted) fbq('consent', 'revoke');
  fbq('init', PIXEL_ID);
  fbq('track', 'PageView');
})();
