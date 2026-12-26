/* Spielen ohne Internet. Diese Datei wird automatisch erstellt (werkzeuge/app-dateien.ps1), nicht von Hand ändern.
   Beim ersten Besuch werden alle Spieldateien auf dem Gerät gespeichert. Nach einem Update werden nur geänderte Dateien neu geholt. */
const STAND = '202612260310';
const CACHE = 'haus-der-13-uhren-dateien';
const DATEIEN = {
  'assets/bilder/spiel/figuren/beat.png': '90aaea053b',
  'assets/bilder/spiel/figuren/beat-kopf.png': 'f2558f2614',
  'assets/bilder/spiel/figuren/beat-oben.png': '82c22e84df',
  'assets/bilder/spiel/figuren/gast7.png': '9f463e6db9',
  'assets/bilder/spiel/figuren/gast7-kopf.png': '78a6f591ad',
  'assets/bilder/spiel/figuren/gast7-oben.png': '09738b0a36',
  'assets/bilder/spiel/figuren/kaspar.png': 'a8bea798d1',
  'assets/bilder/spiel/figuren/kaspar-kopf.png': '08ee2664bf',
  'assets/bilder/spiel/figuren/kaspar-oben.png': 'c31407fb1e',
  'assets/bilder/spiel/figuren/magnus.png': '7d28bf10ae',
  'assets/bilder/spiel/figuren/magnus-kopf.png': 'b437530b4f',
  'assets/bilder/spiel/figuren/magnus-oben.png': 'f0959d506e',
  'assets/bilder/spiel/figuren/mathilde.png': '4509b8c242',
  'assets/bilder/spiel/figuren/mathilde-kopf.png': 'c5f1713303',
  'assets/bilder/spiel/figuren/mathilde-oben.png': 'e5aa896c7d',
  'assets/bilder/spiel/figuren/melanie.png': '89091288fe',
  'assets/bilder/spiel/figuren/melanie-hand.png': '5c6a7163eb',
  'assets/bilder/spiel/figuren/melanie-hand-kopf.png': 'b8ee1984eb',
  'assets/bilder/spiel/figuren/melanie-hand-oben.png': '3fc6e134f3',
  'assets/bilder/spiel/figuren/melanie-kopf.png': '2583d853f3',
  'assets/bilder/spiel/figuren/melanie-oben.png': '31ffb5df48',
  'assets/bilder/spiel/figuren/melchior.png': 'a2a9d808ec',
  'assets/bilder/spiel/figuren/melchior-kopf.png': 'b4138d02c6',
  'assets/bilder/spiel/figuren/melchior-oben.png': 'ab22d483f3',
  'assets/bilder/spiel/figuren/michael.png': 'bd4e085830',
  'assets/bilder/spiel/figuren/michael-grinsen.png': '94286ff1a7',
  'assets/bilder/spiel/figuren/michael-grinsen-kopf.png': '03c1c7f1c9',
  'assets/bilder/spiel/figuren/michael-grinsen-oben.png': '32df85454c',
  'assets/bilder/spiel/figuren/michael-kopf.png': '6cb5cd398c',
  'assets/bilder/spiel/figuren/michael-oben.png': '1c83952e5f',
  'assets/bilder/spiel/figuren/mona.png': 'ab72d9d0f8',
  'assets/bilder/spiel/figuren/mona-kopf.png': '5ed9e6fb6c',
  'assets/bilder/spiel/figuren/mona-oben.png': '576b4ff326',
  'assets/bilder/spiel/figuren/selina.png': 'abf1f8e18e',
  'assets/bilder/spiel/figuren/selina-kopf.png': '34a75fd8b1',
  'assets/bilder/spiel/figuren/selina-oben.png': '139b938822',
  'assets/bilder/spiel/oberflaeche/ausrufezeichen.png': 'c649e2c5f2',
  'assets/bilder/spiel/oberflaeche/holz-hintergrund.jpg': '49c61b1799',
  'assets/bilder/spiel/oberflaeche/karte-brillenblick.png': 'df86ef516e',
  'assets/bilder/spiel/oberflaeche/karte-hinweis.png': '8a8e5be6af',
  'assets/bilder/spiel/oberflaeche/knopf.png': 'f80af93152',
  'assets/bilder/spiel/oberflaeche/knopf-gold.png': 'cf60347cfc',
  'assets/bilder/spiel/oberflaeche/pause-menue.jpg': '61f49843c8',
  'assets/bilder/spiel/oberflaeche/pause-menue-maske.png': '0c9893d799',
  'assets/bilder/spiel/oberflaeche/pfeil-schild.png': 'a83f100a2d',
  'assets/bilder/spiel/oberflaeche/plakette.png': 'e97b8151c4',
  'assets/bilder/spiel/oberflaeche/raetsel-hintergrund.jpg': '630fbd2451',
  'assets/bilder/spiel/objekte/diamant.png': '2ce3130a1c',
  'assets/bilder/spiel/objekte/knopf-blau.png': 'c5a4b610c6',
  'assets/bilder/spiel/objekte/knopf-gelb.png': '9a099a3537',
  'assets/bilder/spiel/objekte/knopf-gruen.png': '96b812b52a',
  'assets/bilder/spiel/objekte/knopf-rot.png': '3e8a757189',
  'assets/bilder/spiel/objekte/leiste.png': '4fb748e653',
  'assets/bilder/spiel/objekte/lok.png': '3d2f8eb745',
  'assets/bilder/spiel/objekte/muenze.png': '7bbec60eb4',
  'assets/bilder/spiel/objekte/notizbuch.png': '0f6cc626e6',
  'assets/bilder/spiel/objekte/notizbuch-buch.png': '86d0b22d64',
  'assets/bilder/spiel/objekte/notizbuch-stift.png': 'b5563ba835',
  'assets/bilder/spiel/objekte/papier.png': '52955151c0',
  'assets/bilder/spiel/objekte/wagen.png': 'e80a0fcdc4',
  'assets/bilder/spiel/raeume/abteil4.jpg': '580ef21b67',
  'assets/bilder/spiel/raeume/bibliothek.jpg': 'a97fac176d',
  'assets/bilder/spiel/raeume/galerie.jpg': '9f0aaa9fc8',
  'assets/bilder/spiel/raeume/geheimgang.jpg': '06dd4a0ae6',
  'assets/bilder/spiel/raeume/halle.jpg': 'd5f9fbc81f',
  'assets/bilder/spiel/raeume/intro-bruecke.jpg': 'fe81c61da1',
  'assets/bilder/spiel/raeume/intro-haus.jpg': 'a9c9ade029',
  'assets/bilder/spiel/raeume/intro-station.jpg': 'fbd410c649',
  'assets/bilder/spiel/raeume/kaminzimmer.jpg': '41165f15c4',
  'assets/bilder/spiel/raeume/kueche.jpg': 'aee6f58ddd',
  'assets/bilder/spiel/raeume/turmzimmer.jpg': '37cc1d7708',
  'assets/bilder/spiel/raeume/uhrenkammer.jpg': 'da470a57f5',
  'assets/bilder/spiel/raeume/vorplatz.jpg': '5d6b6a6a11',
  'assets/bilder/spiel/raeume/werkstatt.jpg': '63fdac230b',
  'assets/bilder/spiel/raeume/wintergarten.jpg': '967c50dae8',
  'css/haus.css': 'c39e56b0f4',
  'css/style.css': '4b24474a8c',
  'icon-180.png': '68fa676ac4',
  'icon-192.png': '928111acdd',
  'icon-32.png': '9c8735d085',
  'icon-512.png': 'd87f2090f9',
  'index.html': '4854911d7c',
  'js/laden.js': '5dbcff6536',
  'js/spiel.js': '644f0401fd',
  'manifest.webmanifest': '475bb0a137'
};
const BASIS = new URL('./', self.location).href;
const schluessel = (p) => BASIS + p + '?h=' + DATEIEN[p];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const da = new Set((await c.keys()).map((r) => r.url));
    const offen = Object.keys(DATEIEN).filter((p) => !da.has(schluessel(p)));
    const holen = async () => {
      while (offen.length) {
        const p = offen.shift();
        const r = await fetch(BASIS + p, { cache: 'no-cache' });
        if (!r.ok) throw new Error('fehlt: ' + p);
        await c.put(schluessel(p), r);
      }
    };
    await Promise.all([holen(), holen(), holen(), holen()]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const gut = new Set(Object.keys(DATEIEN).map(schluessel));
    for (const r of await c.keys()) if (!gut.has(r.url)) await c.delete(r);
    await self.clients.claim();
  })());
});

const gespeichert = async (p) => (await caches.open(CACHE)).match(schluessel(p));

/* Seite, Stil und Skripte: zuerst aus dem Internet (immer neuste Fassung), sonst vom Gerät */
async function netzZuerst(req, p) {
  const netz = fetch(req);
  const zuLangsam = new Promise((res) => setTimeout(res, 4000));
  try {
    const r = await Promise.race([netz, zuLangsam]);
    if (r && r.ok) return r;
  } catch (e) { /* kein Internet */ }
  return (await gespeichert(p)) || netz;
}

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(BASIS)) return;
  const p = decodeURIComponent(u.href.slice(BASIS.length).split(/[?#]/)[0]) || 'index.html';
  if (!Object.prototype.hasOwnProperty.call(DATEIEN, p)) return;
  // Seite ist schon neuer als dieser Speicher: nichts mischen, direkt aus dem Internet
  const v = u.searchParams.get('v');
  if (v && v !== STAND) return;
  if (/\.(html|js|css|webmanifest)$/.test(p)) e.respondWith(netzZuerst(e.request, p));
  else e.respondWith(gespeichert(p).then((r) => r || fetch(e.request)));
});
