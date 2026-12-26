/* Haus der dreizehn Uhren – Ladekontrolle (muss als erstes Skript stehen)
   Fehlt nach dem Laden eine Datei (z. B. kurzer Netzausfall), blieben sonst Rätsel ohne Bilder und Zahlen.
   Darum: einmal automatisch neu laden, danach eine klare Meldung mit Knopf zeigen. */
(function () {
  var fehlt = [];
  var KEY = 'alpenexpress2-neu-geladen';

  window.addEventListener('error', function (e) {
    var t = e.target;
    if (t && (t.tagName === 'SCRIPT' || t.tagName === 'LINK')) fehlt.push(t.getAttribute('src') || t.getAttribute('href'));
  }, true);

  function pruefen() {
    var AE = window.AE || {}, p = AE.DATA && AE.DATA.puzzles, types = AE.Puzzles && AE.Puzzles.types;
    if (!p || !types || !AE.Main || !AE.Game) { fehlt.push('Grundteile'); return; }
    Object.keys(p).forEach(function (id) { if (!types[p[id].type]) fehlt.push('Rätselart ' + p[id].type); });
  }

  window.addEventListener('load', function () {
    pruefen();
    var schon = false;
    try { schon = sessionStorage.getItem(KEY) === '1'; } catch (e) { schon = true; }
    if (!fehlt.length) {
      try { sessionStorage.removeItem(KEY); } catch (e) { /* egal */ }
      return;
    }
    if (!schon) {
      try { sessionStorage.setItem(KEY, '1'); location.reload(); return; } catch (e) { /* weiter zur Meldung */ }
    }
    var d = document.createElement('div');
    d.id = 'lade-fehler';
    d.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;z-index:9999;background:#1b2440;color:#f6ead0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;font:17px/1.5 sans-serif';
    d.innerHTML = '<b style="font-size:22px">Das Spiel wurde nicht ganz geladen.</b><p>Prüfe die Internetverbindung und lade neu. Dein Spielstand bleibt erhalten.</p>'
      + '<button style="min-height:48px;padding:10px 24px;font:bold 17px sans-serif;border-radius:12px;border:2px solid #c99a3b;background:#f1d27a;color:#3a2a20">Neu laden</button><small style="margin-top:16px;opacity:.7"></small>';
    d.querySelector('small').textContent = 'Fehlt: ' + fehlt.slice(0, 4).join(', ');
    d.querySelector('button').onclick = function () { location.reload(); };
    document.body.appendChild(d);
  });
})();
