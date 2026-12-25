/* utm.js — метки источника, реферальный код, язык и платформа: куки сайта (18.10.2026, владелец: «внедрить и использовать куки, баннер не нужен»).
   Было (09.10.2026): метки жили в sessionStorage и ЧЕРЕЗ ССЫЛКУ уходили на pay.meridianvpn.org; закрыл вкладку — источник и реферал потеряны.
   Стало: те же метки дополнительно лежат в СВОЁМ cookie mv_attr (30 дней, домен .meridianvpn.org — сайт и страница оплаты видят одно и то же);
   язык — mv_lang (1 год), выбранная платформа — mv_os (1 год). Только первичные (first-party) cookie, без сторонних; не содержат персональных
   данных (метка канала, код реферала, «ru/en», «windows/macos/ios»). Ссылки на оплату по-прежнему дописываются параметрами — это нужно
   зеркалу и другим доменам, где cookie с .meridianvpn.org не видны. Описано в политике конфиденциальности (раздел «Файлы cookie»). */
(function () {
  var ХОСТ = (location.hostname || '');
  var ДОМЕН = /(^|\.)meridianvpn\.org$/.test(ХОСТ) ? '; domain=.meridianvpn.org' : '';
  var БЕЗОП = location.protocol === 'https:' ? '; secure' : '';
  function поставить(имя, значение, дней) {
    try { document.cookie = имя + '=' + encodeURIComponent(значение) + '; max-age=' + (дней * 86400) + '; path=/' + ДОМЕН + '; samesite=lax' + БЕЗОП; } catch (e) {}
  }
  function прочесть(имя) {
    try {
      var m = document.cookie.match(new RegExp('(?:^|; )' + имя + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) { return ''; }
  }
  function чистое(s, n) { return String(s || '').replace(/[^A-Za-z0-9_.\-]/g, '').slice(0, n || 40); }

  // ---- метки и реферал ----
  try {
    var q = new URLSearchParams(window.location.search);
    var u = { source: чистое(q.get('utm_source')), medium: чистое(q.get('utm_medium')), campaign: чистое(q.get('utm_campaign')) };
    var r = чистое(q.get('ref'), 64);
    var к = null;
    try { к = JSON.parse(прочесть('mv_attr') || 'null'); } catch (e) { к = null; }
    к = к || { s: '', m: '', c: '', r: '', t: Date.now() };
    var менялось = false;
    // Первое касание: метки не перетираем, пока они живы (прямой заход без UTM не стирает источник).
    if ((u.source || u.medium || u.campaign) && !(к.s || к.m || к.c)) { к.s = u.source; к.m = u.medium; к.c = u.campaign; менялось = true; }
    if (r && !к.r) { к.r = r; менялось = true; }
    if (менялось) { к.t = Date.now(); поставить('mv_attr', JSON.stringify(к), 30); }

    // sessionStorage — как раньше (совместимость со страницей оплаты и существующим кодом главной)
    if ((u.source || u.medium || u.campaign) && !sessionStorage.getItem('meridian_utm')) sessionStorage.setItem('meridian_utm', JSON.stringify(u));
    if (r && !sessionStorage.getItem('meridian_ref')) sessionStorage.setItem('meridian_ref', r);
    var s = null;
    try { s = JSON.parse(sessionStorage.getItem('meridian_utm') || 'null'); } catch (e) {}
    if (!s && (к.s || к.m || к.c)) s = { source: к.s, medium: к.m, campaign: к.c };
    var ref = sessionStorage.getItem('meridian_ref') || к.r || '';
    if (s || ref) {
      var дописать = function () {
        var ссылки = document.querySelectorAll('a[href^="https://pay.meridianvpn.org"]');
        for (var i = 0; i < ссылки.length; i++) {
          var a = ссылки[i];
          try {
            var url = new URL(a.getAttribute('href'));
            if (s) {
              if (s.source && !url.searchParams.has('utm_source')) url.searchParams.set('utm_source', s.source);
              if (s.medium && !url.searchParams.has('utm_medium')) url.searchParams.set('utm_medium', s.medium);
              if (s.campaign && !url.searchParams.has('utm_campaign')) url.searchParams.set('utm_campaign', s.campaign);
            }
            if (ref && !url.searchParams.has('ref')) url.searchParams.set('ref', ref);
            a.setAttribute('href', url.toString());
          } catch (e) { /* чужая или битая ссылка — не трогаем */ }
        }
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', дописать); else дописать();
    }
  } catch (e) { /* приватный режим и т.п. — не размечаем визит */ }

  // ---- язык и платформа ----
  function поДокументу() {
    try {
      // Платформа: запомнить, куда человек нажал в списке платформ.
      document.addEventListener('click', function (e) {
        var t = e.target && e.target.closest ? e.target.closest('[data-os-link]') : null;
        var os = t ? t.getAttribute('data-os-link') : '';
        if (os === 'ios' || os === 'windows' || os === 'macos') поставить('mv_os', os, 365);
      });
      // Язык: запоминать выбор и восстанавливать при заходе (только там, где есть переключатель setLang).
      if (typeof window.setLang === 'function') {
        var исходная = window.setLang;
        window.setLang = function (l) { исходная(l); if (l === 'ru' || l === 'en') поставить('mv_lang', l, 365); };
        var сохранён = прочесть('mv_lang');
        var сейчас = document.documentElement.className === 'lang-en' ? 'en' : 'ru';
        if ((сохранён === 'ru' || сохранён === 'en') && сохранён !== сейчас) исходная(сохранён);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', поДокументу); else поДокументу();
})();
