/* Haus der dreizehn Uhren – Engine: Spielstand, Hilfsfunktionen, Bildschirme */
window.AE = window.AE || {};
AE.DATA = AE.DATA || {};

(function () {
  const SAVE_KEY = 'alpenexpress2-save-v1';
  const SETTINGS_KEY = 'alpenexpress-settings-v1'; // gemeinsam mit Teil 1

  AE.$ = (sel, root) => (root || document).querySelector(sel);
  AE.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  AE.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Einstellungen ---------- */
  AE.settings = { sound: true };
  AE.loadSettings = function () {
    try {
      const s = JSON.parse(localStorage.getItem(SETTINGS_KEY));
      if (s) Object.assign(AE.settings, s);
    } catch (e) { /* ignorieren */ }
  };
  AE.saveSettings = function () {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(AE.settings)); } catch (e) { /* voll/gesperrt */ }
  };

  /* ---------- Spielstand ---------- */
  AE.newState = function () {
    return {
      v: 1,
      introSeen: false,
      tutorialDone: false,
      chapter: 1,
      scene: 'halle',
      coins: 2,
      points: 0,
      solved: {},      // { R01: { points: 18 } }
      attempts: {},    // { R01: 1 }
      hints: {},       // { R01: 2 } = Anzahl geöffneter Hinweise
      coinsFound: [],
      clues: [],       // Reihenfolge = Fundreihenfolge
      seenClues: [],
      flags: {},
      visited: {},
      chapterDone: {}
    };
  };
  AE.state = null;

  AE.save = function () {
    if (!AE.state) return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(AE.state)); } catch (e) { /* voll/gesperrt */ }
  };
  AE.loadState = function () {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (s && s.v === 1) return Object.assign(AE.newState(), s);
    } catch (e) { /* kaputt */ }
    return null;
  };
  AE.clearState = function () {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* egal */ }
    AE.state = null;
  };

  /* ---------- Zustand abfragen/ändern ---------- */
  AE.flag = (name) => !!(AE.state && AE.state.flags[name]);
  AE.setFlag = function (name, val) {
    AE.state.flags[name] = val === undefined ? true : val;
    AE.save();
  };
  AE.solved = (id) => !!(AE.state && AE.state.solved[id]);
  AE.addCoins = function (n) {
    AE.state.coins += n;
    AE.save();
    if (AE.Game) AE.Game.renderHud(true);
  };
  AE.addClue = function (id) {
    if (!id || AE.state.clues.includes(id)) return;
    AE.state.clues.push(id);
    AE.save();
  };

  /* ---------- Bildschirme & Overlays ---------- */
  AE.showScreen = function (id) {
    ['menu', 'brief', 'intro', 'game'].forEach((s) => { AE.$('#' + s).hidden = s !== id; });
  };

  let toastTimer = null;
  AE.toast = function (text, ms) {
    const t = AE.$('#toast');
    t.textContent = text;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, ms || 1800);
  };

  /* Einfaches Auswahlfenster: buttons = [{label, cls, value}] → Promise(value) */
  AE.modal = function (title, text, buttons) {
    return new Promise((resolve) => {
      const m = AE.$('#modal');
      m.innerHTML = `<div class="modal-wrap"><div class="panel modal-box">
        <h2>${AE.esc(title)}</h2>${text ? `<p>${text}</p>` : ''}
        <div class="modal-btns">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${AE.esc(b.label)}</button>`).join('')}</div>
      </div></div>`;
      m.hidden = false;
      m.onclick = (e) => {
        const b = e.target.closest('button[data-i]');
        if (!b) return;
        if (AE.Audio) AE.Audio.sfx('tap');
        m.hidden = true;
        m.onclick = null;
        resolve(buttons[+b.dataset.i].value);
      };
    });
  };

  /* Texte aus data/geheim.js (kodiert, damit man die Auflösung beim Durchsehen nicht versehentlich liest) */
  let geheim = null;
  AE.X = function (key) {
    if (!geheim) {
      const bin = atob(AE.DATA.geheimKodiert), bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      geheim = JSON.parse(new TextDecoder('utf-8').decode(bytes));
    }
    return geheim[key];
  };

  AE.wait = (ms) => new Promise((r) => setTimeout(r, ms));
})();
;
/* Automatisch erzeugt von tools/bilder-vorbereiten.ps1 – nicht von Hand ändern.
   Liste der gemalten Bilder, die schon vorhanden sind. Fehlt ein Bild, zeigt das Spiel die SVG-Zeichnung. */
window.AE = window.AE || {};
AE.DATA = AE.DATA || {};
AE.DATA.bilder = {
  raeume: {
    'abteil1': { w: 1536, h: 1024 },
    'abteil3': { w: 1536, h: 1024 },
    'abteil4': { w: 1536, h: 1024 },
    'aussichtswagen': { w: 1536, h: 1024 },
    'gepaeckwagen': { w: 1536, h: 1024 },
    'intro-bruecke': { w: 1536, h: 1024 },
    'intro-tunnel': { w: 1536, h: 1024 },
    'kueche': { w: 1536, h: 1024 },
    'lokomotive': { w: 1536, h: 1024 },
    'schlafwagen-gang': { w: 1536, h: 1024 },
    'speisewagen': { w: 1536, h: 1024 }
  },
  figuren: {
    'melanie': { w: 340, h: 1000 },
    'michael': { w: 345, h: 1000 },
    'melanie-hand': { w: 399, h: 1000 },
    'michael-grinsen': { w: 386, h: 1000 },
    'graefin-diamant': { w: 387, h: 1000 },
    'graefin': { w: 366, h: 1000 },
    'schaffner': { w: 393, h: 1000 },
    'juwelier': { w: 366, h: 1000 },
    'koch': { w: 422, h: 1000 },
    'kellnerin': { w: 442, h: 1000 },
    'fremder': { w: 361, h: 1000 }
  },
  objekte: {
    'notizbuch': { w: 506, h: 640 },
    'leiste': { w: 1200, h: 141 },
    'papier': { w: 900, h: 387 },
    'knopf-rot': { w: 346, h: 137 },
    'knopf-gelb': { w: 346, h: 137 },
    'knopf-gruen': { w: 346, h: 138 },
    'knopf-blau': { w: 346, h: 138 },
    'diamant': { w: 400, h: 360 },
    'muenze': { w: 160, h: 137 },
    'lok': { w: 700, h: 230 },
    'wagen': { w: 700, h: 186 }
  },
  oberflaeche: {
    'raetsel-hintergrund': { w: 1200, h: 800 },
    'holz-hintergrund': { w: 480, h: 1440 },
    'pause-menue': { w: 900, h: 805 },
    'pfeil-schild': { w: 420, h: 159 },
    'ausrufezeichen': { w: 128, h: 126 },
    'knopf': { w: 360, h: 146 },
    'knopf-gold': { w: 360, h: 149 },
    'karte-hinweis': { w: 320, h: 207 },
    'karte-brillenblick': { w: 320, h: 206 },
    'plakette': { w: 135, h: 160 }
  }
};
;
(function (b) { Object.keys(b.figuren).forEach(function (n) { if (!/^(melanie|michael)/.test(n)) delete b.figuren[n]; }); Object.keys(b.raeume).forEach(function (n) { if (n !== 'intro-bruecke' && n !== 'abteil4') delete b.raeume[n]; }); })(AE.DATA.bilder);
/* Automatisch erzeugt von tools/bilder-teil2.ps1 – nicht von Hand ändern.
   Liste der gemalten Bilder von Teil 2. Was hier fehlt, zeigt das Spiel als eigene Zeichnung. */
window.AE = window.AE || {};
AE.DATA = AE.DATA || {};
AE.DATA.bilderEigen = {
  raeume: {
    'bibliothek': { w: 1535, h: 1024 },
    'galerie': { w: 1536, h: 1024 },
    'geheimgang': { w: 1536, h: 1024 },
    'halle': { w: 1536, h: 1024 },
    'intro-haus': { w: 1536, h: 1024 },
    'intro-station': { w: 1536, h: 1024 },
    'kaminzimmer': { w: 1536, h: 1024 },
    'kueche': { w: 1536, h: 1024 },
    'turmzimmer': { w: 1536, h: 1024 },
    'uhrenkammer': { w: 1536, h: 1024 },
    'vorplatz': { w: 1536, h: 1024 },
    'werkstatt': { w: 1536, h: 1024 },
    'wintergarten': { w: 1536, h: 1024 }
  },
  figuren: {
    'gast7': { w: 415, h: 1000 },
    'melchior': { w: 405, h: 1000 },
    'mathilde': { w: 390, h: 1000 },
    'mona': { w: 541, h: 1000 },
    'magnus': { w: 371, h: 1000 },
    'selina': { w: 371, h: 1000 },
    'kaspar': { w: 406, h: 1000 },
    'beat': { w: 368, h: 1000 }
  }
};
;
/* Haus der dreizehn Uhren – Audio: Ticken, Wind, Kaminfeuer, Glocken, Musik, Effekte (Web Audio API) und Erzählerstimme (Web Speech API) */
(function () {
  const A = AE.Audio = {};
  let ctx = null, master, musicGain, sfxGain, ambGain, ambFilter;
  let noiseBuf = null, brownBuf = null;
  let windSrc = null, windGain = null, tickTimer = null, nextTick = 0, tickStep = 0, raum = null;
  let musicTimer = null, musicMood = 'none', musicStep = 0, nextNote = 0;

  A.ready = () => !!ctx;

  A.init = function () {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = AE.settings.sound ? 1 : 0;
    master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.5; sfxGain.connect(master);
    ambFilter = ctx.createBiquadFilter(); ambFilter.type = 'lowpass'; ambFilter.frequency.value = 2400;
    ambGain = ctx.createGain(); ambGain.gain.value = 0;
    ambGain.connect(ambFilter); ambFilter.connect(master);
    noiseBuf = makeNoise(false);
    brownBuf = makeNoise(true);
    // iOS: stummen Ton abspielen, um die Ausgabe freizuschalten
    const o = ctx.createOscillator(), g = ctx.createGain();
    g.gain.value = 0; o.connect(g); g.connect(master); o.start(); o.stop(ctx.currentTime + 0.05);
    loadRecording();
  };

  function makeNoise(brown) {
    const len = ctx.sampleRate * 2;
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return b;
  }

  A.setEnabled = function (on) {
    AE.settings.sound = on;
    AE.saveSettings();
    if (ctx) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05);
    if (!on && window.speechSynthesis) speechSynthesis.cancel();
  };

  /* ---------- Bausteine ---------- */
  function tone(freq, dur, opts) {
    if (!ctx) return;
    opts = opts || {};
    const t = ctx.currentTime + (opts.delay || 0);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = opts.type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (opts.slide) o.frequency.exponentialRampToValueAtTime(opts.slide, t + dur);
    const vol = opts.vol || 0.3;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (opts.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(opts.out || sfxGain);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function noiseBurst(dur, freq, opts) {
    if (!ctx) return;
    opts = opts || {};
    const t = opts.when || ctx.currentTime;
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = opts.q || 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(opts.vol || 0.3, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(opts.out || sfxGain);
    s.start(t, Math.random()); s.stop(t + dur + 0.02);
  }
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  /* ---------- Effekte ---------- */
  A.sfx = function (name) {
    if (!ctx || !AE.settings.sound) return;
    switch (name) {
      case 'tap': tone(700, 0.07, { vol: 0.12 }); break;
      case 'coin': tone(1318, 0.09, { vol: 0.2, type: 'triangle' }); tone(1760, 0.35, { vol: 0.2, type: 'triangle', delay: 0.08 }); break;
      case 'correct': [60, 64, 67, 72, 76].forEach((n, i) => tone(midi(n + 12), 0.4, { vol: 0.18, type: 'triangle', delay: i * 0.09 })); break;
      case 'wrong': tone(220, 0.35, { vol: 0.14, type: 'sawtooth', slide: 130 }); break;
      case 'found': tone(988, 0.12, { vol: 0.16, type: 'triangle' }); tone(1480, 0.2, { vol: 0.14, type: 'triangle', delay: 0.07 }); break;
      case 'miss': tone(300, 0.12, { vol: 0.08, type: 'square', slide: 200 }); break;
      case 'clue': tone(880, 1.2, { vol: 0.16 }); tone(1320, 1.0, { vol: 0.09, delay: 0.02 }); tone(1760, 0.7, { vol: 0.05, delay: 0.04 }); break;
      case 'page': noiseBurst(0.18, 3200, { vol: 0.12, q: 0.7 }); break;
      case 'blip': tone(520, 0.03, { vol: 0.05, type: 'square' }); break;
      case 'bell': bell(0); break;
      case 'whistle': whistle(); break;
      case 'bells': bell(0); bell(1.1); bell(2.2); break;
      case 'door': noiseBurst(0.25, 500, { vol: 0.2 }); tone(110, 0.2, { vol: 0.15 }); break;
      case 'hint': tone(660, 0.15, { vol: 0.14, type: 'triangle' }); tone(990, 0.3, { vol: 0.12, type: 'triangle', delay: 0.1 }); break;
      case 'boom': tone(80, 1.2, { vol: 0.35, slide: 40 }); noiseBurst(0.8, 200, { vol: 0.25 }); break;
    }
  };

  /* Tiefer Glockenschlag (mehrere Teiltöne) */
  function bell(delay) {
    [[131, 0.3, 3.2], [262, 0.16, 2.4], [314, 0.12, 2], [393, 0.08, 1.6], [524, 0.06, 1.2]].forEach(([f, v, d]) => tone(f, d, { vol: v, delay }));
  }
  /* Zugpfeife (nur im Trailer) */
  function whistle() {
    const t = ctx.currentTime;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.08);
    g.gain.setValueAtTime(0.22, t + 1.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
    f.connect(g); g.connect(sfxGain);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 6;
    const lg = ctx.createGain(); lg.gain.value = 6; lfo.connect(lg);
    [587, 740, 880].forEach((fr) => {
      const o = ctx.createOscillator(); o.type = 'square';
      o.frequency.setValueAtTime(fr * 0.94, t);
      o.frequency.linearRampToValueAtTime(fr, t + 0.15);
      lg.connect(o.frequency);
      o.connect(f); o.start(t); o.stop(t + 1.55);
    });
    lfo.start(t); lfo.stop(t + 1.55);
    noiseBurst(1.4, 2500, { vol: 0.05, q: 0.5 });
  }
  A.pad = (i) => { if (ctx && AE.settings.sound) tone([392, 440, 523, 587, 659][i], 0.55, { vol: 0.24, type: 'triangle' }); };

  /* ---------- Haus-Atmosphäre: Wind und tickende Uhren ---------- */
  // Pro Raum: Wind (Lautstärke), Ticken (Tonhöhe, Abstand in s), Feuer
  const RAUM = {
    halle: { wind: 0.35, tick: 210, step: 1 }, kaminzimmer: { wind: 0.15, tick: 520, step: 0.5, fire: true }, turmzimmer: { wind: 0.6, tick: 150, step: 1 },
    galerie: { wind: 0.4, tick: 380, step: 1 }, bibliothek: { wind: 0.15, tick: 300, step: 1 }, kueche: { wind: 0.2, tick: 620, step: 0.5, fire: true },
    wintergarten: { wind: 0.7, tick: 0 }, geheimgang: { wind: 0.3, tick: 120, step: 1 }, werkstatt: { wind: 0.08, tick: 440, step: 0.33 },
    vorplatz: { wind: 1, tick: 0 }, uhrenkammer: { wind: 0, tick: 260, step: 0.25 }, zug: { wind: 0.6, tick: 0 }
  };
  A.ambience = function (on, level) {
    if (!ctx) return;
    ambGain.gain.setTargetAtTime(on ? (level || 0.5) : 0, ctx.currentTime, 0.6);
    if (on && !windSrc) {
      windSrc = ctx.createBufferSource();
      windSrc.buffer = brownBuf; windSrc.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 380; bp.Q.value = 0.8;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 170; lfo.connect(lg); lg.connect(bp.frequency); lfo.start();
      windGain = ctx.createGain(); windGain.gain.value = 0.4;
      windSrc.connect(bp); bp.connect(windGain); windGain.connect(ambGain);
      windSrc.start();
      nextTick = ctx.currentTime + 0.2;
      tickTimer = setInterval(scheduleTicks, 100);
    }
  };
  A.room = function (id) {
    raum = RAUM[id] || null;
    if (windGain && raum) windGain.gain.setTargetAtTime(raum.wind * 1.4, ctx.currentTime, 0.5);
  };
  function scheduleTicks() {
    const r = raum || RAUM.halle;
    if (r.fire && Math.random() < 0.35) noiseBurst(0.03, 1800 + Math.random() * 2500, { vol: 0.05 + Math.random() * 0.12, q: 2, out: ambGain });
    if (nextTick < ctx.currentTime) nextTick = ctx.currentTime + 0.05; // nach einer Pause (Bildschirm aus) nicht nachholen
    while (nextTick < ctx.currentTime + 0.3) {
      if (r.tick) noiseBurst(0.035, r.tick * (tickStep % 2 ? 4 : 5), { when: nextTick, vol: 0.22, q: 6, out: ambGain });
      nextTick += r.step || 1;
      tickStep++;
    }
  }

  /* ---------- Musik (einfacher Sequenzer) ---------- */
  const MOODS = {
    scene: { step: 0.36, chords: [[48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62]], pattern: [1, 2, 3, 2, 1, 2, 3, 2], vol: 0.5, type: 'triangle' },
    puzzle: { step: 0.42, chords: [[50, 62, 65, 69, 72], [43, 62, 65, 67, 71], [48, 60, 64, 67, 71], [45, 60, 64, 67, 69]], pattern: [1, 3, 2, 4, 1, 3, 2, 4], vol: 0.45, type: 'sine' },
    mystery: { step: 0.4, chords: [[45, 57, 60, 64], [41, 57, 60, 65], [38, 57, 62, 65], [40, 56, 59, 64]], pattern: [1, 2, 3, 2, 3, 2, 1, 2], vol: 0.55, type: 'triangle' },
    finale: { step: 0.24, chords: [[40, 52, 55, 59, 64], [41, 53, 56, 60, 65], [40, 52, 55, 59, 64], [39, 51, 54, 57, 63]], pattern: [1, 2, 1, 3, 1, 2, 1, 4], vol: 0.55, type: 'triangle' },
    happy: { step: 0.3, chords: [[48, 64, 67, 72], [53, 65, 69, 72], [43, 62, 67, 71], [48, 64, 67, 72]], pattern: [1, 2, 3, 2, 1, 2, 3, 2], vol: 0.5, type: 'triangle' }
  };
  A.music = function (mood) {
    if (!ctx || mood === musicMood) return;
    musicMood = mood;
    musicStep = 0;
    clearInterval(musicTimer);
    musicTimer = null;
    if (!MOODS[mood]) return;
    nextNote = ctx.currentTime + 0.2;
    musicTimer = setInterval(scheduleMusic, 60);
  };
  function scheduleMusic() {
    const m = MOODS[musicMood];
    if (!m) return;
    while (nextNote < ctx.currentTime + 0.25) {
      const bar = Math.floor(musicStep / m.pattern.length) % m.chords.length;
      const chord = m.chords[bar];
      const idx = m.pattern[musicStep % m.pattern.length];
      const t = nextNote;
      playNote(midi(chord[Math.min(idx, chord.length - 1)] + 12), m.step * 2.2, t, m.type, 0.22 * m.vol);
      if (musicStep % m.pattern.length === 0) playNote(midi(chord[0]), m.step * m.pattern.length, t, 'sine', 0.35 * m.vol);
      nextNote += m.step;
      musicStep++;
    }
  }
  function playNote(freq, dur, t, type, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(musicGain);
    o.start(t); o.stop(t + dur + 0.05);
  }

  /* ---------- Erzählerstimme ---------- */
  let voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    const vs = speechSynthesis.getVoices();
    voice = vs.find((v) => /de-CH/i.test(v.lang)) || vs.find((v) => /de-DE/i.test(v.lang)) || vs.find((v) => /^de/i.test(v.lang)) || null;
  }
  if (window.speechSynthesis) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
  /* Eigene Aufnahme (data/stimme.js): eine Datei, pro Satz Abschnitte [von, bis, Pause danach] */
  let recBuf = null, recLoad = null, recNodes = [], recStop = null;
  function recording() { return AE.DATA.stimme && AE.DATA.stimme.aufnahme; }
  function loadRecording() {
    const a = recording();
    if (!a || !a.datei || !ctx) return null;
    if (!recLoad) {
      recLoad = fetch(a.datei)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
        .then((ab) => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)))
        .then((b) => (recBuf = b))
        .catch(() => null);
    }
    return recLoad;
  }
  /* spielt die Abschnitte nacheinander ab (mit kurzem Ein-/Ausblenden), gibt die Gesamtdauer in s zurück */
  function playRecording(parts) {
    const t0 = ctx.currentTime + 0.05, F = 0.008;
    let t = t0;
    recNodes = parts.map(([a, b, pause]) => {
      const s = ctx.createBufferSource(), g = ctx.createGain(), len = b - a;
      s.buffer = recBuf; s.connect(g); g.connect(master);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + F);
      g.gain.setValueAtTime(1, t + len - F); g.gain.linearRampToValueAtTime(0, t + len);
      s.start(t, a, len);
      t += len + (pause || 0);
      return s;
    });
    return t - t0;
  }

  /* Spricht den Text (idx = Nummer des Satzes in data/stimme.js); ruft done() auf, wenn fertig. */
  A.speak = function (text, done, idx) {
    let finished = false;
    const finish = () => { if (!finished) { finished = true; done && done(); } };
    const synth = () => {
      const est = 1200 + text.length * 75;
      if (!AE.settings.sound || !window.speechSynthesis || !voice) { setTimeout(finish, est * 0.8); return; }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice; u.lang = voice.lang; u.rate = 0.93; u.pitch = 0.82; u.volume = 1;
      u.onend = finish; u.onerror = finish;
      speechSynthesis.speak(u);
      setTimeout(finish, est * 1.6);
    };
    const a = recording(), parts = a && a.teile && idx >= 0 && a.teile[idx];
    const load = parts && loadRecording();
    if (!load) { synth(); return; }
    // auf die Aufnahme warten (höchstens 4 s), sonst Computerstimme
    Promise.race([load, new Promise((r) => setTimeout(() => r(null), 4000))]).then((b) => {
      if (finished) return;
      if (!b) { synth(); return; }
      A.stopSpeech();
      const timer = setTimeout(() => { recStop = null; finish(); }, playRecording(parts) * 1000 + 150);
      recStop = () => { clearTimeout(timer); finish(); };
    });
  };
  A.stopSpeech = function () {
    if (window.speechSynthesis) speechSynthesis.cancel();
    recNodes.forEach((s) => { try { s.stop(); } catch (e) { /* schon fertig */ } });
    recNodes = [];
    if (recStop) { const f = recStop; recStop = null; f(); }
  };
})();
;
/* Haus der dreizehn Uhren – Grafik-Grundlagen: Melanie und Michael, Bild-Helfer, Symbole, Uhren */
(function () {
  const A = AE.Art = {};
  const INK = '#3a2a20';
  const S = (w) => `stroke="${INK}" stroke-width="${w || 2.2}" stroke-linejoin="round" stroke-linecap="round"`;
  A.S = S;

  /* Zufall mit festem Startwert, damit Bilder immer gleich aussehen */
  A.rng = function (seed) {
    let s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  };

  /* ================= FIGUREN (Brustbild, 120 × 140) ================= */
  const ear = (x, skin) => `<ellipse cx="${x}" cy="62" rx="4.5" ry="6.5" fill="${skin}" ${S(1.8)}/>`;
  const blush = (c) => `<circle cx="44" cy="70" r="5" fill="${c || '#f09a86'}" fill-opacity=".35"/><circle cx="76" cy="70" r="5" fill="${c || '#f09a86'}" fill-opacity=".35"/>`;

  const CHARS = A.CHARS = {};   // weitere Figuren in art-figuren.js
  const BODY = A.BODY = {};     // einfache Körper für stehende Figuren ohne gemaltes Bild
  A.ear = ear; A.blush = blush;

  CHARS.melanie = (o) => {
    const skin = '#f3cba8';
    return `
    <path d="M8 140 C10 113 29 101 60 99 C91 101 110 113 112 140Z" fill="#c9a877" ${S()}/>
    <path d="M30 118 L28 140 M92 118 L94 140" stroke="#a88a5c" stroke-width="2"/>
    <path d="M44 100 L60 127 L76 100 C70 97 50 97 44 100Z" fill="#8f8f93" ${S()}/>
    <path d="M44 100 L33 113 L44 119 L58 126Z" fill="#b8955f" ${S()}/>
    <path d="M76 100 L87 113 L76 119 L62 126Z" fill="#b8955f" ${S()}/>
    <path d="M50 83 L50 100 C55 104 65 104 70 100 L70 83Z" fill="${skin}" ${S()}/>
    <path d="M50 101 Q60 122 70 101" fill="none" stroke="#b08a2e" stroke-width="1.5" stroke-dasharray="2 1.5"/>
    <circle cx="60" cy="127" r="6.5" fill="#dfeef3" stroke="#b08a2e" stroke-width="2.4"/>
    <path d="M57 124 Q59 122 62 123" stroke="#fff" stroke-width="1.4" fill="none"/>
    <path d="M64 132 L68 137" stroke="#6b4a1e" stroke-width="3" stroke-linecap="round"/>
    ${ear(35.5, skin)}${ear(84.5, skin)}
    <ellipse cx="60" cy="60" rx="25" ry="29" fill="${skin}" ${S()}/>
    <path d="M34 60 C29 36 44 24 61 24 C80 24 93 36 86 60 C85 51 82 45 76 42 C70 46 56 45 47 37 C44 46 40 53 34 60Z" fill="#d9c79c" ${S()}/>
    <path d="M45 33 C55 29 69 30 79 38 M40 46 C42 40 46 36 50 34 M74 33 C80 36 85 42 86 50" stroke="#f0e7c9" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M52 36 C58 41 66 42 74 41" stroke="#b9a678" stroke-width="1.4" fill="none"/>
    <path d="M43 53 Q49 50 55 52.5" fill="none" stroke="#8a7550" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M65 52.5 Q71 50 77 53" fill="none" stroke="#8a7550" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="50" cy="60" rx="2.6" ry="3" fill="#2f4458"/><ellipse cx="70" cy="60" rx="2.6" ry="3" fill="#2f4458"/>
    <circle cx="51" cy="59" r=".9" fill="#fff"/><circle cx="71" cy="59" r=".9" fill="#fff"/>
    <rect x="41.5" y="54" width="17" height="12.5" rx="5.5" fill="#e6f6fb" fill-opacity=".28" stroke="#a9bfc8" stroke-width="1.1"/>
    <rect x="61.5" y="54" width="17" height="12.5" rx="5.5" fill="#e6f6fb" fill-opacity=".28" stroke="#a9bfc8" stroke-width="1.1"/>
    <path d="M58.5 58.5 Q60 56.5 61.5 58.5 M41.5 58 L35.5 59 M78.5 58 L84.5 59" stroke="#a9bfc8" stroke-width="1.2" fill="none"/>
    <path d="M60 62 Q56.5 70 61 71" fill="none" stroke="#c4906c" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M51 77.5 Q59 82.5 69 75.5" fill="none" stroke="#9c4a3c" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M69 75.5 l2.5 -1.2" stroke="#9c4a3c" stroke-width="1.6" stroke-linecap="round"/>
    ${blush()}
    <g class="hand">
      <path d="M24 140 L13 96 L29 93 L38 140Z" fill="#c9a877" ${S()}/>
      <path d="M12 96 L30 93 L29 99 L13 102Z" fill="#b8955f" ${S(1.8)}/>
      <rect x="10" y="70" width="20" height="25" rx="8" fill="${skin}" ${S(1.8)}/>
      <rect x="10.5" y="55" width="4.6" height="19" rx="2.3" fill="${skin}" ${S(1.6)}/>
      <rect x="15.2" y="52" width="4.6" height="21" rx="2.3" fill="${skin}" ${S(1.6)}/>
      <rect x="19.9" y="53" width="4.6" height="20" rx="2.3" fill="${skin}" ${S(1.6)}/>
      <rect x="24.6" y="57" width="4.4" height="17" rx="2.2" fill="${skin}" ${S(1.6)}/>
      <path d="M30 82 C35 79 37 74 35 71" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/>
      <path d="M30 82 C35 79 37 74 35 71" fill="none" stroke="${skin}" stroke-width="2.6" stroke-linecap="round"/>
    </g>`;
  };

  CHARS.michael = () => {
    const skin = '#ebbd97';
    return `
    <path d="M33 106 C34 88 86 88 87 106 L80 113 L40 113Z" fill="#7a2232" ${S()}/>
    <path d="M7 140 C9 114 28 102 60 100 C92 102 111 114 113 140Z" fill="#8e2b3d" ${S()}/>
    <path d="M13 140 C15 120 25 108 44 104 L51 140Z" fill="#6f6a48" ${S()}/>
    <path d="M107 140 C105 120 95 108 76 104 L69 140Z" fill="#6f6a48" ${S()}/>
    <rect x="21" y="121" width="17" height="13" rx="2" fill="#5d5939" ${S(1.6)}/>
    <rect x="82" y="121" width="17" height="13" rx="2" fill="#5d5939" ${S(1.6)}/>
    <rect x="25.5" y="109" width="3.6" height="13" fill="#f2c531" ${S(1.2)}/><path d="M25.5 109 L27.3 104 L29.1 109Z" fill="#f3d9b5" ${S(1)}/>
    <rect x="31" y="113" width="5" height="9" rx="1" fill="#fff" ${S(1)}/>
    <rect x="87" y="108" width="5.5" height="11" rx="1.6" fill="#d23b2b" ${S(1.2)}/><path d="M89.7 108 V101" stroke="#9aa3ab" stroke-width="2"/>
    <rect x="93.5" y="114" width="4" height="8" rx="1" fill="#3b7fd0" ${S(1)}/>
    <path d="M54 105 L52 125 M66 105 L68 125" stroke="#efe6d6" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M50 84 L50 102 C55 106 65 106 70 102 L70 84Z" fill="${skin}" ${S()}/>
    ${ear(35.5, skin)}${ear(84.5, skin)}
    <path d="M36 56 C36 36 46 29 60 29 C76 29 85 37 84 57 C84 74 78 87 60 89 C44 87 36 74 36 56Z" fill="${skin}" ${S()}/>
    <path d="M38 64 C40 80 48 89 60 90 C72 89 80 80 82 64 C79 73 73 78 67 76.5 C63 75 57 75 53 76.5 C47 78 41 73 38 64Z" fill="#4a4038" fill-opacity=".33"/>
    <path d="M35 54 C32 36 44 25 60 25 C78 25 89 35 85 54 C83 46 80 42 76 40 L72 35 L66 38 L60 33 L54 38 L48 34 L44 40 C40 43 37 48 35 54Z" fill="#4c4c50" ${S()}/>
    <path d="M44 32 L48 29 M56 29 L60 27 M68 30 L72 28 M78 36 L81 39" stroke="#8d8d93" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M43.5 51.5 L55 50.5" stroke="#3a3a3e" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M65 49.5 Q70.5 46.5 76.5 50" stroke="#3a3a3e" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    <circle cx="50" cy="59" r="2.6" fill="#4a2f1f"/><circle cx="70" cy="58.5" r="2.6" fill="#4a2f1f"/>
    <circle cx="50.9" cy="58.2" r=".9" fill="#fff"/><circle cx="70.9" cy="57.7" r=".9" fill="#fff"/>
    <path d="M41 54 H58 V62.5 Q58 65.5 55 65.5 H44 Q41 65.5 41 62.5Z" fill="#e6f6fb" fill-opacity=".2" stroke="#222" stroke-width="1.5"/>
    <path d="M62 54 H79 V62.5 Q79 65.5 76 65.5 H65 Q62 65.5 62 62.5Z" fill="#e6f6fb" fill-opacity=".2" stroke="#222" stroke-width="1.5"/>
    <path d="M41 54 H58 M62 54 H79" stroke="#151515" stroke-width="2.8"/>
    <path d="M58 57 Q60 55 62 57" stroke="#222" stroke-width="1.6" fill="none"/>
    <path d="M41 55.5 L34.5 58" stroke="#2b8be0" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M79 55.5 L85.5 58" stroke="#2b8be0" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M60 60 Q56 69 61 70" fill="none" stroke="#b9805c" stroke-width="1.8" stroke-linecap="round"/>
    <path class="mouth" d="M50 77.5 Q59 82 72 73.5" fill="none" stroke="#7a3a2c" stroke-width="2.3" stroke-linecap="round"/>
    <path class="mouth" d="M72 73.5 l3 -.6" stroke="#7a3a2c" stroke-width="1.6" stroke-linecap="round"/>
    <path class="mouth-grin" d="M49 75 Q60 87 74 71.5 Q63 79.5 49 75Z" fill="#fff" stroke="#7a3a2c" stroke-width="2" stroke-linejoin="round"/>`;
  };

  /* ---------- Gemalte Bilder (aus data/bilder.js), sonst SVG-Zeichnung ---------- */
  /* Melanie, Michael, Knöpfe, Rahmen usw. kommen aus Teil 1 (dessen data/bilder.js), alles Neue aus data/bilder.js */
  const EIGEN = 'assets/bilder/spiel/', GETEILT = 'assets/bilder/spiel/';
  const ARTEN = ['raeume', 'figuren', 'objekte', 'oberflaeche'];
  let alle = null;
  const bilder = () => {
    if (alle) return alle;
    const e = AE.DATA.bilderEigen || {}, g = AE.DATA.bilder || {}, m = {};
    ARTEN.forEach((k) => { m[k] = Object.assign({}, k === 'raeume' ? null : g[k], e[k]); });   // Räume nur aus Teil 2 (sonst käme die Zugküche)
    if (document.readyState !== 'loading') alle = m;
    return m;
  };
  const pfad = (art, name) => (((AE.DATA.bilderEigen || {})[art] || {})[name] ? EIGEN : GETEILT) + art + '/' + name;
  const VARIANTE = { hand: '-hand', grin: '-grinsen' };
  /* Name der Bilddatei für eine Figur (mit Pose-Variante, falls vorhanden) oder null */
  A.figImg = function (id, o) {
    o = o || {};
    const f = bilder().figuren;
    if (o.diamond && f[id + '-diamant']) return id + '-diamant';
    if (o.pose && VARIANTE[o.pose] && f[id + VARIANTE[o.pose]]) return id + VARIANTE[o.pose];
    return f[id] ? id : null;
  };
  /* Gemaltes Objekt (Münze, Notizbuch, Lok …) als Pfad oder null */
  A.obj = (name) => ((bilder().objekte || {})[name] ? pfad('objekte', name) + '.png' : null);
  /* Für das CSS: auf <html> eine Klasse obj-<name> je vorhandenem Objekt (Rahmen, Reiter, Leiste) */
  /* Gemalte Oberflächen-Teile (Holz, Pause-Menü, Rätsel-Rahmen, Knöpfe, Hinweis-Karten, Plakette, Pfeil-Schild, Ausrufezeichen) */
  const UI_JPG = { 'holz-hintergrund': 1, 'raetsel-hintergrund': 1, 'pause-menue': 1 };
  A.ui = (name) => ((bilder().oberflaeche || {})[name] ? pfad('oberflaeche', name) + (UI_JPG[name] ? '.jpg' : '.png') : null);
  document.addEventListener('DOMContentLoaded', () => {
    Object.keys(bilder().objekte || {}).forEach((n) => document.documentElement.classList.add('obj-' + n));
    Object.keys(bilder().oberflaeche || {}).forEach((n) => document.documentElement.classList.add('ui-' + n));
  });
  A.roomImg = (name) => (bilder().raeume[name] ? { src: pfad('raeume', name) + '.jpg', w: bilder().raeume[name].w, h: bilder().raeume[name].h } : null);
  /* Bilder aus Teil 1 nur für den Rückblick im Trailer */
  A.rueckblickImg = (name) => ((((AE.DATA.bilder || {}).raeume) || {})[name] ? { src: GETEILT + 'raeume/' + name + '.jpg' } : null);
  const imgTag = (src, x, y, w, h, extra) => `<image href="${src}" xlink:href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" ${extra || ''}/>`;
  A.imgTag = imgTag;
  /* Brustbild als <g> im Feld 120 × 140. o: { pose: 'hand' | 'grin', sil: true, diamond: true, cls } */
  A.bust = function (id, o) {
    o = o || {};
    const img = A.figImg(id, o);
    const cls = ['char', id, o.pose ? 'pose-' + o.pose : '', o.sil ? 'sil' : '', o.cls || '', img ? 'img' : ''].join(' ');
    if (img) return `<g class="${cls}">${imgTag(pfad('figuren', img) + '-oben.png', 0, 0, 120, 140, o.sil ? 'filter="url(#silF)"' : '')}</g>`;
    return `<g class="${cls}">${CHARS[id](o)}</g>`;
  };
  A.place = function (id, x, y, s, o) {
    return `<g transform="translate(${x} ${y}) scale(${s || 1})">${A.bust(id, o)}</g>`;
  };
  /* Ganze, stehende Figur: x = Mitte, y = Scheitel, h = Höhe bis zu den Füssen (Raum-Koordinaten).
     Ohne gemaltes Bild: gezeichnetes Brustbild mit einfachem Körper (Feld 120 × 340). */
  A.standing = function (id, x, y, h, o) {
    o = o || {};
    const img = A.figImg(id, o);
    if (img) {
      // Breite = echtes Seitenverhältnis des Bilds (aus data/bilder.js), damit der Rahmen genau um die Figur liegt
      const f = bilder().figuren[img];
      const r = f && f.w ? Math.min(0.5, f.w / f.h) : 0.5;
      return `<g class="char ${id} img">${imgTag(pfad('figuren', img) + '.png', x - h * r / 2, y, h * r, h, o.sil ? 'filter="url(#silF)"' : '')}</g>`;
    }
    const s = h / 340;
    return `<g transform="translate(${x - 60 * s} ${y}) scale(${s})"${o.sil ? ' filter="url(#silF)"' : ''}>${BODY[id] ? BODY[id]() : ''}${A.bust(id, o)}</g>`;
  };
  /* Kopf-Ausschnitt fürs Sprechblasen-Porträt */
  A.portrait = function (id, o) {
    const img = A.figImg(id, o);
    if (img) return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g class="char ${id} img">${imgTag(pfad('figuren', img) + '-kopf.png', 0, 0, 100, 100)}</g></svg>`;
    return `<svg viewBox="10 10 100 100" xmlns="http://www.w3.org/2000/svg">${A.bust(id, o)}</svg>`;
  };
  A.full = function (id, o) {
    return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg">${A.bust(id, o)}</svg>`;
  };
  A.duo = function () {
    return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(-6 8) scale(.68)">${A.bust('melanie')}</g>
      <g transform="translate(44 8) scale(.68)">${A.bust('michael')}</g></svg>`;
  };

  /* ================= ICONS ================= */
  A.icon = {
    coin: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e9b93c" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#a7791c" stroke-width="1.5"/><path d="M10 9 L12 7.5 V16.5" stroke="#a7791c" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
    star: `<svg viewBox="0 0 24 24"><path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6Z" fill="#f1c84a" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    book: `<svg viewBox="0 0 28 28"><rect x="5" y="3" width="18" height="22" rx="2" fill="#b4372f" stroke="${INK}" stroke-width="2"/><rect x="8" y="3" width="15" height="22" fill="#f6ead0" stroke="${INK}" stroke-width="1.6"/><path d="M11 9 H20 M11 13 H20 M11 17 H17" stroke="#7a8db0" stroke-width="1.6"/><path d="M5 7 H8 M5 12 H8 M5 17 H8 M5 22 H8" stroke="${INK}" stroke-width="1.4"/></svg>`,
    soundOn: `<svg viewBox="0 0 28 28"><path d="M4 11 H9 L15 6 V22 L9 17 H4Z" fill="#c99a3b" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M18.5 10 Q21 14 18.5 18 M21.5 7.5 Q26 14 21.5 20.5" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
    soundOff: `<svg viewBox="0 0 28 28"><path d="M4 11 H9 L15 6 V22 L9 17 H4Z" fill="#9b8f80" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M18 10 L25 18 M25 10 L18 18" stroke="#b4372f" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    menu: `<svg viewBox="0 0 28 28"><path d="M5 8 H23 M5 14 H23 M5 20 H23" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></svg>`,
    lock: `<svg viewBox="0 0 16 16"><rect x="3" y="7" width="10" height="8" rx="1.5" fill="#c99a3b" stroke="#1a120c" stroke-width="1.4"/><path d="M5 7 V5 a3 3 0 0 1 6 0 V7" fill="none" stroke="#1a120c" stroke-width="1.6"/></svg>`,
    close: `<svg viewBox="0 0 28 28"><path d="M7 7 L21 21 M21 7 L7 21" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/></svg>`,
    bulb: `<svg viewBox="0 0 24 24"><path d="M12 3 a6 6 0 0 0 -3.5 10.9 V17 H15.5 V13.9 A6 6 0 0 0 12 3Z" fill="#ffe27a" stroke="${INK}" stroke-width="1.8"/><path d="M9 19.5 H15 M10 22 H14" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    glasses: `<svg viewBox="0 0 24 24"><rect x="2" y="8" width="8.5" height="7" rx="3" fill="#e6f6fb" stroke="${INK}" stroke-width="1.6"/><rect x="13.5" y="8" width="8.5" height="7" rx="3" fill="#e6f6fb" stroke="${INK}" stroke-width="1.6"/><path d="M10.5 11 Q12 9.5 13.5 11" stroke="${INK}" stroke-width="1.6" fill="none"/></svg>`
  };

  /* Gemalte Münze / gemaltes Notizbuch statt der gezeichneten Symbole, sobald die Bilder da sind */
  const svgIcon = { coin: A.icon.coin, book: A.icon.book };
  const imgIcon = (src, vb) => `<svg viewBox="0 0 ${vb} ${vb}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${imgTag(src, 0, 0, vb, vb)}</svg>`;
  Object.defineProperty(A.icon, 'coin', { get: () => (A.obj('muenze') ? imgIcon(A.obj('muenze'), 24) : svgIcon.coin) });
  Object.defineProperty(A.icon, 'book', { get: () => (A.obj('notizbuch') ? imgIcon(A.obj('notizbuch'), 28) : svgIcon.book) });

  /* Wanduhr mit Zeigern */
  A.clock = function (cx, cy, r, hh, mm) {
    let ticks = '';
    for (let i = 0; i < 12; i++) {
      const a = (i * 30) * Math.PI / 180;
      const r1 = r * (i % 3 === 0 ? 0.68 : 0.78), r2 = r * 0.88;
      ticks += `<line x1="${(cx + Math.sin(a) * r1).toFixed(1)}" y1="${(cy - Math.cos(a) * r1).toFixed(1)}" x2="${(cx + Math.sin(a) * r2).toFixed(1)}" y2="${(cy - Math.cos(a) * r2).toFixed(1)}" stroke="${INK}" stroke-width="${i % 3 === 0 ? 3 : 1.6}" stroke-linecap="round"/>`;
    }
    const ha = ((hh % 12) + mm / 60) * 30 * Math.PI / 180, ma = mm * 6 * Math.PI / 180;
    return `<g>
      <circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#c99a3b" ${S(2.4)}/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#f8efd6" ${S(1.6)}/>
      ${ticks}
      <line x1="${cx}" y1="${cy}" x2="${(cx + Math.sin(ha) * r * 0.5).toFixed(1)}" y2="${(cy - Math.cos(ha) * r * 0.5).toFixed(1)}" stroke="${INK}" stroke-width="${Math.max(3, r / 7)}" stroke-linecap="round"/>
      <line x1="${cx}" y1="${cy}" x2="${(cx + Math.sin(ma) * r * 0.78).toFixed(1)}" y2="${(cy - Math.cos(ma) * r * 0.78).toFixed(1)}" stroke="${INK}" stroke-width="${Math.max(2, r / 11)}" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.max(2.5, r / 12)}" fill="#b4372f" ${S(1)}/>
    </g>`;
  };

  A.coinShape = (x, y, r) => {
    const m = A.obj('muenze');
    if (!m) return coinSvg(x, y, r);
    r = r || 9;
    return `<g transform="translate(${x} ${y})">${imgTag(m, -r * 1.3, -r * 1.3, r * 2.6, r * 2.6)}<path class="glint" d="M${r * 0.5} ${-r * 0.9} l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#fff"/></g>`;
  };
  const coinSvg = (x, y, r) => `<g transform="translate(${x} ${y})"><circle r="${r || 9}" fill="#e9b93c" ${S(2)}/><circle r="${(r || 9) * 0.62}" fill="none" stroke="#a7791c" stroke-width="1.4"/><path class="glint" d="M${(r || 9) * 0.4} ${-(r || 9) * 0.9} l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#fff"/></g>`;

  const DEFS = `<defs>
    <linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1533"/><stop offset="1" stop-color="#2d4274"/></linearGradient>
    <linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93603a"/><stop offset="1" stop-color="#6b3e22"/></linearGradient>
    <linearGradient id="gGreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#356650"/><stop offset="1" stop-color="#28503e"/></linearGradient>
    <linearGradient id="gSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa3ab"/><stop offset="1" stop-color="#5e666e"/></linearGradient>
    <linearGradient id="gMirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d4e8ee"/><stop offset="1" stop-color="#7fa2b0"/></linearGradient>
    <radialGradient id="gGlow"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>
    <pattern id="pCarpet" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#7c1f24"/><path d="M20 4 L36 20 L20 36 L4 20Z" fill="none" stroke="#9b3a2f" stroke-width="3"/><circle cx="20" cy="20" r="3" fill="#c99a3b"/><circle cx="0" cy="0" r="2" fill="#c99a3b"/><circle cx="40" cy="40" r="2" fill="#c99a3b"/></pattern>
    <pattern id="pCarpet2" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#5e1c2a"/><circle cx="18" cy="18" r="6" fill="none" stroke="#7d2a3a" stroke-width="3"/><circle cx="18" cy="18" r="1.8" fill="#c99a3b"/></pattern>
    <pattern id="pStripes" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#2f5a45"/><rect x="0" width="6" height="24" fill="#2a5040"/><circle cx="15" cy="12" r="1.6" fill="#c99a3b" fill-opacity=".5"/></pattern>
    <filter id="silF"><feColorMatrix type="matrix" values="0 0 0 0 .06  0 0 0 0 .04  0 0 0 0 .03  0 0 0 1 0"/></filter>
    <linearGradient id="gFade" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
    <mask id="mFade" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#gFade)"/></mask>
  </defs>`;
  A.DEFS = DEFS;

  /* Nur die Zeiger einer Uhr (für die gemalte Wanduhr) */
  A.clockHands = function (cx, cy, r, hh, mm) {
    const ha = ((hh % 12) + mm / 60) * 30 * Math.PI / 180, ma = mm * 6 * Math.PI / 180;
    const hand = (a, len, w, c) => `<line x1="${(cx - Math.sin(a) * r * 0.12).toFixed(1)}" y1="${(cy + Math.cos(a) * r * 0.12).toFixed(1)}" x2="${(cx + Math.sin(a) * r * len).toFixed(1)}" y2="${(cy - Math.cos(a) * r * len).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    return `<g>
      ${hand(ha, 0.52, r * 0.13 + 2, '#000')}${hand(ma, 0.8, r * 0.09 + 2, '#000')}
      ${hand(ha, 0.52, r * 0.13, '#2a1a10')}${hand(ma, 0.8, r * 0.09, '#2a1a10')}
      <circle cx="${cx}" cy="${cy}" r="${r * 0.09}" fill="#c99a3b" stroke="#2a1a10" stroke-width="2"/></g>`;
  };
  /* Wegweiser-Schild (Pfeil nach rechts), 112 × 42. Mit Bild: gemaltes Pfeil-Schild, Text mittig im Pergament.
     Die äussere Gruppe .clamp hält das Schild im sichtbaren Teil der Szene (siehe scenes.js). */
  A.signImg = (x, y, s, text, left) => {
    const src = A.ui('pfeil-schild');
    const tx = left ? 64 : 48;
    const img = left ? `<g transform="translate(112 0) scale(-1 1)">${imgTag(src, 0, 0, 112, 42, 'preserveAspectRatio="none"')}</g>` : imgTag(src, 0, 0, 112, 42, 'preserveAspectRatio="none"');
    return `<g class="clamp sign"><g transform="translate(${x} ${y}) scale(${s})" style="pointer-events:none">${img}
      <text x="${tx}" y="21.5" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-weight="bold" font-size="13" fill="#3a2410">${text}</text></g></g>`;
  };
  A.signRight = (x, y, s, text) => (A.ui('pfeil-schild') ? A.signImg(x, y, s, text, false) : `<g class="clamp sign"><g transform="translate(${x} ${y}) scale(${s})" style="pointer-events:none">
      <path d="M112 22 L92 2 H0 V42 H92Z" fill="#f6ead0" ${S(2.4)}/>
      <text x="47" y="27" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="bold" font-size="14" fill="${INK}">${text}</text></g></g>`);
  A.signLeft = (x, y, s, text) => (A.ui('pfeil-schild') ? A.signImg(x, y, s, text, true) : `<g class="clamp sign"><g transform="translate(${x} ${y}) scale(${s})" style="pointer-events:none">
      <path d="M0 22 L20 2 H112 V42 H20Z" fill="#f6ead0" ${S(2.4)}/>
      <text x="65" y="27" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="bold" font-size="14" fill="${INK}">${text}</text></g></g>`);
})();
;
/* Haus der dreizehn Uhren – Figuren und Hausplan (Inhalt, kein Code) */
AE.DATA.chars = {
  melanie:   { name: 'Melanie', side: 'right' },
  michael:   { name: 'Michael', side: 'right' },
  mathilde:  { name: 'Mathilde Zgraggen', side: 'left' },
  mona:      { name: 'Mona Arven', side: 'left' },
  magnus:    { get name() { return AE.flag('talk_magnus3') ? 'Magnus Oberholzer' : 'Prof. Oberholzer'; }, side: 'left' },
  selina:    { name: 'Dr. Camenisch', side: 'left' },
  kaspar:    { name: 'Notar Rüttimann', side: 'left' },
  beat:      { name: 'Beat Infanger', side: 'left' },
  melchior:  { name: 'Melchior Arven', side: 'left' },
  gast7:     { get name() { return AE.X('gast7name'); }, side: 'left' },
  erzaehler: { name: 'Erzähler', side: 'none' }
};

/* Reihenfolge der Steckbriefe im Notizbuch */
AE.DATA.suspects = [
  { id: 'mathilde', title: 'Mathilde Zgraggen', role: 'Haushälterin' },
  { id: 'mona',     title: 'Mona Arven',        role: 'Nichte, Schauspielerin' },
  { id: 'magnus',
    title: () => (AE.flag('talk_magnus3') ? 'Magnus Oberholzer' : 'Prof. Magnus Oberholzer'),
    role: () => (AE.flag('talk_magnus3') ? 'Sammler (doch kein Professor)' : 'Uhrensammler und Gelehrter') },
  { id: 'selina',   title: 'Dr. med. Selina Camenisch', role: 'Hausärztin' },
  { id: 'kaspar',   title: 'Dr. Kaspar Rüttimann', role: 'Notar' },
  { id: 'beat',     title: 'Beat Infanger',     role: 'Hauswart' }
];

/* Räume von oben nach unten (floor = Stockwerk auf dem Hausplan) */
AE.DATA.train = [
  { id: 'turm',       floor: 'Dach',   name: 'Turmzimmer',    short: 'Turm' },
  { id: 'galerie',    floor: 'Oben',   name: 'Galerie',       short: 'Galerie' },
  { id: 'bibliothek', floor: 'Oben',   name: 'Bibliothek',    short: 'Biblio' },
  { id: 'halle',      floor: 'Unten',  name: 'Eingangshalle', short: 'Halle' },
  { id: 'kamin',      floor: 'Unten',  name: 'Kaminzimmer',   short: 'Kamin' },
  { id: 'kueche',     floor: 'Unten',  name: 'Küche',         short: 'Küche' },
  { id: 'winter',     floor: 'Unten',  name: 'Wintergarten',  short: 'Garten' },
  { id: 'gang',       floor: 'Geheim', name: () => (AE.flag('gang_offen') ? 'Geheimgang' : 'Unbekannter Raum'), short: () => (AE.flag('gang_offen') ? 'Gang' : '???') },
  { id: 'werkstatt',  floor: 'Keller', name: 'Werkstatt',     short: 'Werk' },
  { id: 'kammer',     floor: 'Keller', name: () => (AE.solved('R29') ? 'Uhrenkammer' : 'Unbekannter Raum'), short: () => (AE.solved('R29') ? 'Kammer' : '???') },
  { id: 'draussen',   floor: 'Aussen', name: 'Vorplatz',      short: 'Platz' }
];
;
/* Texte, die erst im Spiel auftauchen sollen (verschluesselt, damit beim Lesen nichts verraten wird) */
AE.DATA.geheimKodiert = 'ewogICJnYXN0N25hbWUiOiAiTW9yaXR6IEFydmVuIiwKICAicTMiOiAiRGVyIE5vdGFyLCBpbiBkZW4gU3RpZWZlbG4gdm9uIERyLiBDYW1lbmlzY2guIiwKICAicTEwIjogIk1lbGNoaW9yIHNlbGJzdCwgYXVmIGRlbSBXZWcgaW4gc2VpbiBWZXJzdGVjay4iLAogICJyMTciOiB7CiAgICAiY2x1ZSI6IHsgInRpdGxlIjogIkRpZSBTcGllbHJlZ2VsIiwgInRleHQiOiAiTWVsY2hpb3IgaXN0IGZyZWl3aWxsaWcgdmVyc2Nod3VuZGVuLCBhbHMgUsOkdHNlbHNwaWVsIGbDvHIgc2VpbmUgR8Okc3RlLiBVbSAwMTowMCBVaHIgd29sbHRlIGVyIHp1csO8Y2sgc2Vpbi4gR2VuYXUgZWluZSBQZXJzb24gd2FyIGVpbmdld2VpaHQsIHVuZCBzaWUgc2Nod2VpZ3QuIiB9LAogICAgImFmdGVyIjogWwogICAgICBbIm1pY2hhZWwiLCAiRGFzIFJlZ2FsIGdlaHQgYXVmISBVbmQgZGEgZsOkbGx0IGV0d2FzIGhlcmF1cy4gRWluIFVtc2NobGFnLiIsICJncmluIl0sCiAgICAgIFsibWVsYW5pZSIsICJEYXJpbiBsaWVndCBkZXIgRXJzYXR6c2NobMO8c3NlbCB6dW0gVHVybS4gVW5kIGVpbiBCbGF0dCBpbiBNZWxjaGlvcnMgU2NocmlmdC4iXSwKICAgICAgWyJtZWxhbmllIiwgIuKAnlNwaWVscmVnZWwuIFVtIE1pdHRlcm5hY2h0IHZlcnNjaHdpbmRlIGljaC4gRnJlaXdpbGxpZyEgV2VyIG1pY2ggZmluZGV0LCBlcmbDpGhydCBhbHMgRXJzdGVyLCB3YXMgYXVzIG1laW5lbSBIYXVzIHdpcmQu4oCcIiwgImhhbmQiXSwKICAgICAgWyJtaWNoYWVsIiwgIkRhcyBpc3QgZWluIFNQSUVMPyBJY2ggYmluIGR1cmNoIGVpbiBTcGlubmVubmV0eiBnZWtyb2NoZW4hIl0sCiAgICAgIFsibWVsYW5pZSIsICJMaWVzIHdlaXRlci4g4oCeVW0gZWluIFVociBrb21tZSBpY2ggdm9uIHNlbGJzdCB3aWVkZXIgaGVydm9yLiBFaW5lIFBlcnNvbiB3ZWlzcyBCZXNjaGVpZCwgZGFtaXQgc2ljaCBuaWVtYW5kIFNvcmdlbiBtYWNodC7igJwiXSwKICAgICAgWyJtaWNoYWVsIiwgIlVtIGVpbiBVaHI/IERhcyBpc3QgbMOkbmdzdCB2b3JiZWkuIl0sCiAgICAgIFsibWVsYW5pZSIsICJFYmVuLiBFciB3b2xsdGUgenVyw7xja2tvbW1lbiB1bmQgaXN0IG5pY2h0IGdla29tbWVuLiBVbmQgZGllIGVpbmUgUGVyc29uLCBkaWUgQmVzY2hlaWQgd2Vpc3MsIGhhdCBkaWUgZ2FuemUgTmFjaHQga2VpbiBXb3J0IGdlc2FndC4iXSwKICAgICAgWyJtaWNoYWVsIiwgIkRhbm4gaXN0IGF1cyBkZW0gU3BpZWwgRXJuc3QgZ2V3b3JkZW4uIl0KICAgIF0KICB9LAogICJrNGludHJvIjogWwogICAgWyJtZWxhbmllIiwgIjAyOjMwIFVoci4gTWVsY2hpb3Igd29sbHRlIHVtIGVpbnMgenVyw7xjayBzZWluLiBJcmdlbmRqZW1hbmQgaGF0IGRhcyB2ZXJoaW5kZXJ0LiJdLAogICAgWyJtaWNoYWVsIiwgIkRhbm4gZnJhZ2VuIHdpciBlaW5mYWNoIGxhdXQsIHdlciBlaW5nZXdlaWh0IHdhci4iXSwKICAgIFsibWVsYW5pZSIsICJVbmQgd2FybmVuIGRhbWl0IGdlbmF1IGRpZSBmYWxzY2hlIFBlcnNvbj8gTmVpbi4gRGllIFNwaWVscmVnZWwgYmVoYWx0ZW4gd2lyIHZvcmVyc3QgZsO8ciB1bnMuIl0sCiAgICBbImJlYXQiLCAiS2VsbGVyIGlzdCBvZmZlbi4gU2NobG9zcyBnZcO2bHQuIFVuZCBkcmF1c3NlbiBzY2huZWl0IGVzIHdlbmlnZXIuIl0sCiAgICBbIm1pY2hhZWwiLCAiQmVhdCwgZGFzIHdhcmVuIGRyZWkgU8OkdHplLiBHZWh0IGVzIElobmVuIGd1dD8iXQogIF0sCiAgInIyMSI6IHsKICAgICJjbHVlIjogeyAidGl0bGUiOiAiRGllIFN0aW1tZSB2b24gZGVyIFBsYXR0ZSIsICJ0ZXh0IjogIk1lbGNoaW9ycyBTdGltbWUgdW0gMjM6NTUgVWhyIGthbSB2b24gZWluZXIgU2NoYWxscGxhdHRlLiBXaXJrbGljaCBnZXNlaGVuIHd1cmRlIGVyIHp1bGV0enQgdW0gMjM6MjAgVWhyLiIgfSwKICAgICJhZnRlciI6IFsKICAgICAgWyJtZWxhbmllIiwgIkRpZSBQbGF0dGUgZHJlaHQgc2ljaC4gSMO2ciB6dSEiXSwKICAgICAgWyJtZWxjaGlvciIsICIodm9tIEdyYW1tb2Zvbikg4oCeR2xlaWNoIGlzdCBlcyBzbyB3ZWl0IeKAnCJdLAogICAgICBbIm1pY2hhZWwiLCAiRGFzIGlzdCBNZWxjaGlvciEgVW5kIGdlbmF1IGRlciBTYXR6LCBkZW4gTW9uYSB1bSAyMzo1NSBVaHIgZ2Vow7ZydCBoYXQuIl0sCiAgICAgIFsibWVsYW5pZSIsICJWb20gVHJpY2h0ZXIgZsO8aHJ0IGVpbiBTcHJhY2hyb2hyIGhpbmF1ZiBpbiBkZW4gVHVybS4gQXVmIGRlbSBFdGlrZXR0IHN0ZWh0OiDigJ4yMzo1NSwgYXV0b21hdGlzY2jigJwuIiwgImhhbmQiXSwKICAgICAgWyJtZWxhbmllIiwgIlVtIDIzOjU1IFVociB3YXIgTWVsY2hpb3IgZ2FyIG5pY2h0IG1laHIgaW0gVHVybS4gV2lya2xpY2ggZ2VzZWhlbiB3dXJkZSBlciB6dWxldHp0IHVtIDIzOjIwIFVoci4iXSwKICAgICAgWyJtaWNoYWVsIiwgIkRhbm4gaGF0IE1vbmEgbmljaHQgZ2Vsb2dlbi4gU2llIHd1cmRlIGhlcmVpbmdlbGVndC4gVm9uIGVpbmVtIEdyYW1tb2ZvbiEiXQogICAgXQogIH0sCiAgInIyMyI6IHsKICAgICJjbHVlIjogeyAidGl0bGUiOiAiRGllIFTDvHIgb2huZSBLdXJiZWwiLCAidGV4dCI6ICJIaW50ZXIgZGVuIEtpc3RlbiBpc3QgZWluZSBzY2h3ZXJlIFTDvHIgbWl0IGVpbmVtIFppZmZlcmJsYXR0LiBEaWUgS3VyYmVsIHd1cmRlIGFiZ2V6b2dlbi4gQW0gUmFobWVuIGtsZWJ0IGVpbiBUcm9wZmVuIHJvdGVzIFNpZWdlbHdhY2hzLiIgfSwKICAgICJhZnRlciI6IFsKICAgICAgWyJtaWNoYWVsIiwgIkdlc2NoYWZmdCEgVW5kIGRpZSBTY2hsZWlmc3B1cmVuIGFtIEJvZGVuIHNpbmQgZ2FueiBmcmlzY2guIERpZSBLaXN0ZW4gc3RlaGVuIGVyc3Qgc2VpdCBoZXV0ZSBOYWNodCBoaWVyLiJdLAogICAgICBbIm1lbGFuaWUiLCAiRGFoaW50ZXIgaXN0IGVpbmUgVMO8ciBtaXQgZWluZW0gWmlmZmVyYmxhdHQuIERhcyBtdXNzIGRlciBSYXVtIHNlaW4sIGRlbiBlcyBuaWNodCBnZWJlbiBkw7xyZnRlLiIsICJoYW5kIl0sCiAgICAgIFsibWljaGFlbCIsICJIaWVyIHNhc3MgZWluZSBLdXJiZWwuIEplbWFuZCBoYXQgc2llIGFiZ2V6b2dlbi4gT2huZSBzaWUgZ2VodCBkaWUgVMO8ciBuaWNodCBhdWYuIFZvbiBrZWluZXIgU2VpdGUuIl0sCiAgICAgIFsibWVsYW5pZSIsICJVbmQgZGEsIGFtIFJhaG1lbjogZWluIGtsZWluZXIgcm90ZXIgVHJvcGZlbi4gS2VpbiBCbHV0LiBTaWVnZWx3YWNocy4iXSwKICAgICAgWyJtaWNoYWVsIiwgIihrbG9wZnQpIEhlcnIgQXJ2ZW4/IEhhbGxvPyDigKYgTmljaHRzLiBOdXIgVGlja2VuLiBTZWhyIHZpZWwgVGlja2VuLiJdLAogICAgICBbIm1lbGFuaWUiLCAiV2lyIGJyYXVjaGVuIGRpZXNlIEt1cmJlbC4gVW5kIHp3YXIgc2NobmVsbC4iXQogICAgXQogIH0sCiAgIms1aW50cm8iOiBbCiAgICBbIm1lbGFuaWUiLCAiMDM6MjAgVWhyLiBIaW50ZXIgZGllc2VyIFTDvHIgaXN0IE1lbGNoaW9yLCBkYSBiaW4gaWNoIHNpY2hlci4iXSwKICAgIFsibWljaGFlbCIsICJVbmQgamVtYW5kIGltIEhhdXMgaGF0IGRpZSBLdXJiZWwgdmVyc2Nod2luZGVuIGxhc3Nlbi4iXSwKICAgIFsibWVsYW5pZSIsICJGaW5kZW4gd2lyIGhlcmF1cywgd2VyIHVtIGhhbGIgZWlucyB3byB3YXIuIFVuZCB3byBtYW4gaW4gZGllc2VtIEhhdXMgZWluZSBLdXJiZWwgdmVyc3RlY2t0LiJdLAogICAgWyJtaWNoYWVsIiwgIkljaCBob2ZmZSBuaWNodCBpbSBLdWNoZW4uIERlbiBoYWJlIGljaCBhdWZnZWdlc3Nlbi4iXQogIF0sCiAgInIyNCI6IHsKICAgICJ0ZXh0IjogIjxwPlZpZXIgUGVyc29uZW4sIHZpZXIgUsOkdW1lLCB2aWVyIExpY2h0ZXIuIFdlciB3YXIgdW0gPGI+MDA6MzAgVWhyPC9iPiB3bywgdW5kIHdvbWl0PzwvcD48b2w+PGxpPk1vbmEgdW5kIE1hZ251cyB3YXJlbiBvYmVuLCBNYXRoaWxkZSB1bmQgQmVhdCB1bnRlbi48L2xpPjxsaT5NYWdudXMgd2FyIG5pY2h0IGF1ZiBkZXIgR2FsZXJpZS48L2xpPjxsaT5CZWF0IHdhciBuaWNodCBpbiBkZXIgS8O8Y2hlLjwvbGk+PGxpPkltIEtlbGxlciBsZXVjaHRldGUgZWluZSBUYXNjaGVubGFtcGUuPC9saT48bGk+T2JlbiBicmFubnRlIGtlaW5lIFBldHJvbGxhbXBlLjwvbGk+PGxpPk1hZ251cyBsYXMgbmljaHQgYmVpIEtlcnplbmxpY2h0LjwvbGk+PC9vbD4iLAogICAgIndlciI6IFsibWF0aGlsZGUiLCAibW9uYSIsICJtYWdudXMiLCAiYmVhdCJdLAogICAgImxpY2h0IjogWyJsYW1wZSIsICJrZXJ6ZSIsICJoYW5keSIsICJ0YXNjaGVubGFtcGUiXSwKICAgICJjbHVlIjogeyAidGl0bGUiOiAiV2VyIHdhciB1bSAwMDozMCBVaHIgd28/IiwgInRleHQiOiAiTWF0aGlsZGUgd2FyIGluIGRlciBLw7xjaGUsIE1vbmEgYXVmIGRlciBHYWxlcmllLCBNYWdudXMgaW4gZGVyIEJpYmxpb3RoZWssIEJlYXQgaW0gS2VsbGVyLiBGw7xyIERyLiBDYW1lbmlzY2ggdW5kIGRlbiBOb3RhciBnaWJ0IGVzIHVtIDAwOjMwIFVociBrZWluZSBaZXVnZW4uIiB9LAogICAgImFmdGVyIjogWwogICAgICBbIm1lbGFuaWUiLCAiTWF0aGlsZGUsIE1vbmEsIE1hZ251cyB1bmQgQmVhdCBoYWJlbiBlaW5hbmRlciBnZXNlaGVuIG9kZXIgZ2Vow7ZydC4gSWhyZSBBbGliaXMgc3RpbW1lbi4iLCAiaGFuZCJdLAogICAgICBbIm1pY2hhZWwiLCAiQmxlaWJlbiB6d2VpLCBkaWUgdW0gaGFsYiBlaW5zIG5pZW1hbmQgZ2VzZWhlbiBoYXQ6IGRpZSDDhHJ6dGluIHVuZCBkZXIgTm90YXIuIl0sCiAgICAgIFsibWVsYW5pZSIsICJEYXMgaGVpc3N0IG5vY2ggbmljaHRzLiBBbGxlaW4genUgc2VpbiBpc3QgbmljaHQgdmVyYm90ZW4uIl0KICAgIF0KICB9LAogICJyMjYiOiB7CiAgICAiY2x1ZSI6IHsgInRpdGxlIjogIlVocmVuw7ZsIGFuIGRlciBNYW5zY2hldHRlIiwgInRleHQiOiAiQW4gZWluZXIgd2Vpc3NlbiBNYW5zY2hldHRlIHp1bSBBbmtuw7ZwZmVuIGtsZWJ0IGRhcyBnbGVpY2hlIGdvbGRnZWxiZSBVaHJlbsO2bCB3aWUgYW4gZGVyIEt1cmJlbC4gU29sY2hlIE1hbnNjaGV0dGVuIHRyYWdlbiBNYWdudXMgdW5kIGRlciBOb3Rhci4iIH0sCiAgICAiYWZ0ZXIiOiBbCiAgICAgIFsibWVsYW5pZSIsICJQcm9iZSA1ISBHbGVpY2hlIEZhcmJlLCBnbGVpY2hlIEZvcm0sIGdsZWljaGVyIGdvbGRlbmVyIFJhbmQuIiwgImhhbmQiXSwKICAgICAgWyJtaWNoYWVsIiwgIkRhcyBpc3QgZWluZSBNYW5zY2hldHRlLiBXZWlzcywgZ2VzdMOkcmt0LCB6dW0gQW5rbsO2cGZlbi4gV2VyIHRyw6RndCBkZW5uIHNvIGV0d2FzIG5vY2g/Il0sCiAgICAgIFsibWVsYW5pZSIsICJJbiBkaWVzZW0gSGF1cyB6d2VpOiBNYWdudXMgdW5kIE5vdGFyIFLDvHR0aW1hbm4uIl0sCiAgICAgIFsibWljaGFlbCIsICJVbmQgZWluZXIgdm9uIGJlaWRlbiBoYXQgdW5zIGVya2zDpHJ0LCBlciBmYXNzZSBuaWUgZXR3YXMgbWl0IFphaG5yw6RkZXJuIGFuLiBOdXIgd2VsY2hlcj8iXQogICAgXQogIH0sCiAgImthbW1lciI6IHsgImNoYXJzIjogW3sgImlkIjogIm1lbGNoaW9yIiwgIngiOiA3NjgsICJ5IjogNDUyLCAiaCI6IDQ4MCwgIm8iOiB7ICJzbGVlcCI6IHRydWUgfSB9XSB9LAogICJyMjkiOiB7CiAgICAiY2x1ZSI6IHsgInRpdGxlIjogIk1lbGNoaW9yIGlzdCBnZWZ1bmRlbiIsICJ0ZXh0IjogIk1lbGNoaW9yIHNjaGzDpGZ0IHRpZWYgaW0gU2Vzc2VsIGRlciBVaHJlbmthbW1lciwgdW52ZXJsZXR6dC4gVW0gZWlucyB3b2xsdGUgZXIgd2llZGVyIGhpbmF1Zi4gQWJlciBvaG5lIEt1cmJlbCBnaW5nIGRpZSBUw7xyIG5pY2h0IG1laHIgYXVmLiBEaWUgTWFwcGUgZmVobHQuIiB9LAogICAgImFmdGVyIjogW1sibWljaGFlbCIsICIyNiwgMjYgdW5kIDI2LiBFcyBrbGlja3Qg4oCmIHVuZCBkaWUgVMO8ciBnZWh0IGF1ZiEiLCAiZ3JpbiJdXSwKICAgICJkcmluIjogWwogICAgICBbIm1pY2hhZWwiLCAiRWluIFN0ZXJuZW5oaW1tZWwgdW50ZXIgZGVyIEVyZGUuIFVuZCBtaXR0ZW4gZHJpbiBlaW4gU2Vzc2VsIOKApiJdLAogICAgICBbIm1lbGFuaWUiLCAiTWVsY2hpb3IhIiwgImhhbmQiXSwKICAgICAgWyJtaWNoYWVsIiwgIkVyIOKApiBlciBzY2huYXJjaHQuIEVyIHNjaG5hcmNodCBpbSBUYWt0IGRlciBVaHJlbiEiXSwKICAgICAgWyJzZWxpbmEiLCAiTGFzc2VuIFNpZSBtaWNoIGR1cmNoLiBQdWxzIHJ1aGlnLCBBdGVtIHRpZWYsIEjDpG5kZSB3YXJtLiBFciBzY2hsw6RmdCBudXIuIERlbSBIaW1tZWwgc2VpIERhbmshIl0sCiAgICAgIFsic2VsaW5hIiwgIldlY2tlbiBrw7ZubmVuIHdpciBpaG4gamV0enQgbmljaHQuIEJlaSBkaWVzZXIgTWVuZ2UgVHJvcGZlbiBzY2hsw6RmdCBlciBub2NoIGVpbmUgV2VpbGUuIEJlYXQgdW5kIGljaCB3ZWNoc2VsbiB1bnMgYmVpIGlobSBhYi4iXSwKICAgICAgWyJtZWxhbmllIiwgIkF1ZiBkZW0gVGlzY2hjaGVuIGxpZWd0IGVpbiBaZXR0ZWw6IOKAnlVtIGVpbnMga29tbWUgaWNoIHdpZWRlciBoaW5hdWYu4oCcIEVyIHdvbGx0ZS4gQWJlciBkYSB3YXIgZGllIEt1cmJlbCBzY2hvbiB3ZWcuIl0sCiAgICAgIFsibWljaGFlbCIsICJVbmQgc2VpbmUgTWFwcGUgYXVjaC4gSmV0enQgd2lzc2VuIHdpciwgd28gZXIgaXN0LiBGZWhsdCBudXIgbm9jaCwgd2VyIGlobiBoaWVyIGVpbmdlc2NobG9zc2VuIGhhdC4iXSwKICAgICAgWyJtZWxhbmllIiwgIkhvbGVuIHdpciBhbGxlIGlucyBLYW1pbnppbW1lci4gVW5kIGtlaW4gV29ydCBkYXLDvGJlciwgd28gZGllIEt1cmJlbCB3YXIuIl0KICAgIF0KICB9LAogICJzZXNzZWwiOiBbWyJtaWNoYWVsIiwgIkVyIGzDpGNoZWx0IGltIFNjaGxhZi4gV2FocnNjaGVpbmxpY2ggdHLDpHVtdCBlciB2b24gZWluZW0gUsOkdHNlbC4iXSwgWyJtZWxhbmllIiwgIkxhc3NlbiB3aXIgaWhuIHNjaGxhZmVuLiBCaXMgZXIgYXVmd2FjaHQsIGhhYmVuIHdpciBkaWUgQW50d29ydC4iXV0sCiAgImZvdG8iOiB7CiAgICAiY2x1ZSI6IHsgInRpdGxlIjogIkRhcyBMZWhybGluZ3Nmb3RvIiwgInRleHQiOiAiRWluIGFsdGVzIEZvdG86IE1lbGNoaW9yIG1pdCBlaW5lbSBMZWhybGluZy4gQXVmIGRlciBSw7xja3NlaXRlIHN0ZWh0OiDigJ5NZWluIGdlc2NoaWNrdGVzdGVyIExlaHJsaW5nLCBTb21tZXIgMTk4MS4gRnJpZXJ0IHNvZ2FyIGltIEF1Z3VzdC7igJwiIH0sCiAgICAidGV4dCI6IFsKICAgICAgWyJtaWNoYWVsIiwgIk1pdCBkZW0gw4RybWVsIGdlaHQgZGVyIFN0YXViIHdlZy4gU2NoYXUsIE1lbGNoaW9yIGluIGp1bmchIFVuZCBuZWJlbiBpaG0gZWluIExlaHJsaW5nLCBrYXVtIGFjaHR6ZWhuLiJdLAogICAgICBbIm1lbGFuaWUiLCAiRGFzIEdlc2ljaHQgaXN0IHVuc2NoYXJmLiBBYmVyIGF1ZiBkZXIgUsO8Y2tzZWl0ZSBzdGVodCBldHdhcy4iXSwKICAgICAgWyJtZWxhbmllIiwgIuKAnk1laW4gZ2VzY2hpY2t0ZXN0ZXIgTGVocmxpbmcsIFNvbW1lciAxOTgxLiBGcmllcnQgc29nYXIgaW0gQXVndXN0LuKAnCIsICJoYW5kIl0sCiAgICAgIFsibWljaGFlbCIsICJKZW1hbmQgaW4gZGllc2VtIEhhdXMga2FubiBhbHNvIFVocmVuIHJlcGFyaWVyZW4gdW5kIGhhdCBlcyB1bnMgbmljaHQgdmVycmF0ZW4uIl0KICAgIF0KICB9LAogICJyMzAiOiB7CiAgICAicm91bmRzIjogWwogICAgICB7ICJ3aG8iOiAibW9uYSIsICJjbHVlcyI6IFsiSzIxIl0sICJzdGF0ZW1lbnRzIjogWwogICAgICAgIHsgInRleHQiOiAiTmFjaCBNaXR0ZXJuYWNodCBzdGFuZCBpY2ggYXVmIGRlciBHYWxlcmllLiIgfSwKICAgICAgICB7ICJ0ZXh0IjogIlVtIDIzOjU1IFVociB3YXIgbWVpbiBPbmtlbCBub2NoIGltIFR1cm0uIEljaCBoYWJlIGlobiBqYSBnZWjDtnJ0ISIsICJsaWUiOiB0cnVlIH0sCiAgICAgICAgeyAidGV4dCI6ICJJY2gga2FubiBzZWluZSBTdGltbWUgbmFjaG1hY2hlbi4gQWJlciBoZXV0ZSBBYmVuZCBoYWJlIGljaCBlcyBuaWNodCBnZXRhbi4iIH0gXSB9LAogICAgICB7ICJ3aG8iOiAia2FzcGFyIiwgImNsdWVzIjogWyJLMjUiXSwgInN0YXRlbWVudHMiOiBbCiAgICAgICAgeyAidGV4dCI6ICJGw7xyIGhhbGIgZWlucyBoYWJlIGljaCBsZWlkZXIga2VpbmVuIFpldWdlbi4iIH0sCiAgICAgICAgeyAidGV4dCI6ICJIZXJyIEFydmVuIHdvbGx0ZSBkaWUgTWFwcGUgZGVyIFN0aWZ0dW5nIHVtIE1pdHRlcm5hY2h0IMO8YmVyZ2ViZW4uIiB9LAogICAgICAgIHsgInRleHQiOiAiRWluIEdsw7xjaywgZGFzcyBkaWUgS3VyYmVsIHdpZWRlciBkYSBpc3QuIFdlciBzY2hhdXQgYmVpIGVpbmVtIFNjaG5lZW1hbm4gc2Nob24gYXVmIGRlbiBBcm0/IiwgImxpZSI6IHRydWUgfSBdIH0sCiAgICAgIHsgIndobyI6ICJzZWxpbmEiLCAiY2x1ZXMiOiBbIkswNCIsICJLMTgiXSwgInN0YXRlbWVudHMiOiBbCiAgICAgICAgeyAidGV4dCI6ICJJY2ggaGFiZSBpaG0gZGllIFRyb3BmZW4gdmVyc2NocmllYmVuLiBIw7ZjaHN0ZW5zIGbDvG5mIHBybyBBYmVuZC4iIH0sCiAgICAgICAgeyAidGV4dCI6ICJNZWluZSBTdGllZmVsIHN0YW5kZW4gZGllIGdhbnplIE5hY2h0IHRyb2NrZW4gaW0gR2VzdGVsbC4iLCAibGllIjogdHJ1ZSB9LAogICAgICAgIHsgInRleHQiOiAiVW0gaGFsYiBlaW5zIHN0YW5kIGljaCBhbGxlaW4gYW0gRmVuc3Rlci4iIH0gXSB9CiAgICBdLAogICAgImNsdWUiOiB7ICJ0aXRsZSI6ICJFaW4gU2F0eiB6dSB2aWVsIiwgInRleHQiOiAiSW0gS3JldXp2ZXJow7ZyIHNwcmFjaCBqZW1hbmQgdm9tIEFybSBkZXMgU2NobmVlbWFubnMuIERhc3MgZG9ydCBkaWUgS3VyYmVsIHN0ZWNrdGUsIHd1c3N0ZW4gbnVyIE1lbGFuaWUsIE1pY2hhZWwgdW5kIGRpZSBQZXJzb24sIGRpZSBzaWUgdmVyc3RlY2t0IGhhdC4iIH0sCiAgICAiYWZ0ZXIiOiBbCiAgICAgIFsic2VsaW5hIiwgIk5hc3M/IERhbm4gaGF0IHNpZSBqZW1hbmQgYW5kZXJzIGdldHJhZ2VuLiBJY2ggd2FyIG5pY2h0IGRyYXVzc2VuISJdLAogICAgICBbIm1lbGFuaWUiLCAiRHJlaSBBdXNzYWdlbiwgZGllIG5pY2h0IHN0aW1tZW4uIEVpbmUgd2FyIGVpbiBJcnJ0dW0uIEVpbmUgZ2Vow7ZydCB6dSBlaW5lciBmYWxzY2hlbiBGw6RocnRlLCBkaWUgamVtYW5kIGdlbGVndCBoYXQuIl0sCiAgICAgIFsibWljaGFlbCIsICJVbmQgYmVpIGVpbmVyIGhhdCBqZW1hbmQgZXR3YXMgZ2V3dXNzdCwgZGFzIGVyIGdhciBuaWNodCB3aXNzZW4ga29ubnRlLiIsICJncmluIl0sCiAgICAgIFsibWVsYW5pZSIsICJJY2ggZ2xhdWJlLCB3aXIga8O2bm5lbiBlcyBqZXR6dCBiZXdlaXNlbi4iLCAiaGFuZCJdCiAgICBdCiAgfSwKICAiZmluYWxlIjogewogICAgImN1bHByaXQiOiAia2FzcGFyIiwKICAgICJwcm9vZnMiOiBbIksxOCIsICJLMjMiLCAiSzI0IiwgIksyNiIsICJLMzAiLCAiS19GT1RPIl0sCiAgICAid3JvbmdTdXNwZWN0IjogewogICAgICAibWF0aGlsZGUiOiAiTWF0aGlsZGUgd2FyIHVtIGhhbGIgZWlucyBpbiBkZXIgS8O8Y2hlLCBkYXMgaXN0IGJlc3TDpHRpZ3QuIFVuZCB3ZXIgZHJlaXNzaWcgSmFocmUgbGFuZyBVaHJlbiBhYnN0YXVidCwgc3BlcnJ0IGRlbiBVaHJtYWNoZXIgbmljaHQgZWluLiIsCiAgICAgICJtb25hIjogIk1vbmEgd3VyZGUgc2VsYnN0IGhlcmVpbmdlbGVndDogRGllIFN0aW1tZSBrYW0gdm9uIGRlciBQbGF0dGUuIFVuZCB1bSBoYWxiIGVpbnMgc3RhbmQgc2llIGF1ZiBkZXIgR2FsZXJpZS4iLAogICAgICAibWFnbnVzIjogIk1hZ251cyBpc3Qga2VpbiBQcm9mZXNzb3IsIGFiZXIgdW0gaGFsYiBlaW5zIHNhc3MgZXIgaW4gZGVyIEJpYmxpb3RoZWsuIERhcyBpc3QgYmVzdMOkdGlndC4iLAogICAgICAic2VsaW5hIjogIklocmUgU3RpZWZlbCB3YXJlbiBkcmF1c3NlbiwgZGFzIHN0aW1tdC4gQWJlciBkaWUgc3RhbmRlbiBmw7xyIGFsbGUgaW4gZGVyIEhhbGxlLiBXZXIgd3Vzc3RlLCB3YXMgZXIgaW0gS3JldXp2ZXJow7ZyIG5pY2h0IHdpc3NlbiBrb25udGU/IiwKICAgICAgImJlYXQiOiAiQmVhdCB3YXIgaW0gS2VsbGVyIGJlaSBkZXIgSGVpenVuZywgZGFzIGlzdCBiZXN0w6R0aWd0LiBVbmQgZXIgaMOkdHRlIGRpZSBLdXJiZWwgbmljaHQgaW4gZGVuIFNjaG5lZW1hbm4gZ2VzdGVja3QsIGRlbiBlciBzZWxic3QgZ2ViYXV0IGhhdC4iCiAgICB9LAogICAgIndyb25nUHJvb2YiOiAiRGllIFBlcnNvbiBrw7ZubnRlIHN0aW1tZW4sIGFiZXIgZGllc2UgZHJlaSBCZXdlaXNlIHJlaWNoZW4gbmljaHQuIFdlciB3YXIgdW0gaGFsYiBlaW5zIGFsbGVpbj8gV2FzIGtsZWJ0ZSBhbiBkZXIgVMO8ciB1bmQgYW4gZGVyIE1hbnNjaGV0dGU/IFVuZCB3ZXIgaGF0IHp1IHZpZWwgZ2VzYWd0PyIsCiAgICAiYWNjdXNlIjogWwogICAgICBbIm1lbGFuaWUiLCAiSGVyciBSw7x0dGltYW5uLiBCaXR0ZSBuZWhtZW4gU2llIGRlbiBTY2hhbCBhYi4iLCAiaGFuZCJdLAogICAgICBbImthc3BhciIsICJEZW4gU2NoYWw/IEFiZXIg4oCmIG1pY2ggZnJpZXJ0IGRvY2ggc28uIl0sCiAgICAgIFsibWVsYW5pZSIsICJJY2ggd2Vpc3MuIFNvZ2FyIGltIEF1Z3VzdC4gRGFzIHN0ZWh0IGF1ZiBkZXIgUsO8Y2tzZWl0ZSBJaHJlcyBMZWhybGluZ3Nmb3Rvcy4iXSwKICAgICAgWyJrYXNwYXIiLCAi4oCmIl0sCiAgICAgIFsibWljaGFlbCIsICJEZXIgTWFubiwgZGVyIGtlaW5lIEJhdHRlcmllIGluIGRlbiBXZWNrZXIgYnJpbmd0LCB3YXIgTWVsY2hpb3JzIGdlc2NoaWNrdGVzdGVyIExlaHJsaW5nISIsICJncmluIl0KICAgIF0sCiAgICAicmVzb2x1dGlvbiI6IFsKICAgICAgWyJtZWxhbmllIiwgIk1lbGNoaW9yIHdvbGx0ZSBlaW4gU3BpZWwgc3BpZWxlbi4gRXIgd2VpaHRlIG51ciBTaWUgZWluLCBkZW5uIFNpZSBzb2xsdGVuIHVtIE1pdHRlcm5hY2h0IGRpZSBTcGllbHJlZ2VsIHZvcmxlc2VuLiJdLAogICAgICBbIm1pY2hhZWwiLCAiQWJlciBTaWUgaGFiZW4gbmljaHRzIHZvcmdlbGVzZW4uIFNpZSBoYWJlbiBnZXNjaHdpZWdlbiB1bmQgZ2V3YXJ0ZXQuIl0sCiAgICAgIFsibWVsYW5pZSIsICJVbSAyMzoyMCBVaHIgZ2FiZW4gU2llIDM1IFRyb3BmZW4gaW4gc2VpbmVuIFRlZS4gRXIgZ2luZyBkdXJjaCBkZW4gR2FuZywgesO8bmRldGUgaW0gV2ludGVyZ2FydGVuIHNlaW5lIEtlcnplIGFuIHVuZCBzY2hsaWVmIGluIGRlciBLYW1tZXIgZWluLiJdLAogICAgICBbIm1lbGFuaWUiLCAiV8OkaHJlbmQgYWxsZSBzdWNodGVuLCBuYWhtZW4gU2llIGltIEtlbGxlciBkaWUgTWFwcGUgdW5kIHpvZ2VuIGRpZSBLdXJiZWwgYWIuIERhYmVpIGZpZWwgZWluIFRyb3BmZW4gU2llZ2Vsd2FjaHMgdm9uIElocmVtIMOEcm1lbC4iXSwKICAgICAgWyJtaWNoYWVsIiwgIkRhbm4gYWIgaW4gZGllIFN0aWVmZWwgdm9uIERva3RvciBDYW1lbmlzY2gsIGRhbWl0IGRpZSBTcHVyIHp1IGlociBmw7xocnQuIFVuZCBkaWUgS3VyYmVsIGFscyBBcm0gaW4gZGVuIFNjaG5lZW1hbm4uIERhcyB3YXIgZmFzdCBzY2hvbiBrdW5zdHZvbGwuIl0sCiAgICAgIFsia2FzcGFyIiwgIkljaCB3b2xsdGUgaWhtIG5pY2h0cyB0dW4hIE51ciBlaW4gcGFhciBTdHVuZGVuIFplaXQuIFVtIE1pdHRlcm5hY2h0IGjDpHR0ZSBlciBkaWUgTWFwcGUgw7xiZXJnZWJlbiwgdW5kIGFsbGUgaMOkdHRlbiBpbiBkaWUgQsO8Y2hlciBnZXNjaGF1dC4iXSwKICAgICAgWyJtZWxhbmllIiwgIlVuZCBnZXNlaGVuLCBkYXNzIGluIGRlciBTdGlmdHVuZyBHZWxkIGZlaGx0LiJdLAogICAgICBbImthc3BhciIsICJJY2ggaGFiZSBlcyBhdXNnZWxpZWhlbi4gWnVlcnN0IG51ciBlaW4gd2VuaWcuIEljaCB3b2xsdGUgYWxsZXMgenVyw7xja3phaGxlbi4gQmlzIERyZWlrw7ZuaWcuIFZvciBkcmVpIEphaHJlbi4iXSwKICAgICAgWyJtYXRoaWxkZSIsICJEZXNoYWxiIHdhciBuaWUgR2VsZCBmw7xyIGRpZSBIZWl6dW5nIGRhISBJY2ggaGFiZSBVaHJlbiB2ZXJrYXVmdCwgdW5kIFNpZSBzYXNzZW4gYmVpIG1pciBhbSBPZmVuIHVuZCBsaWVzc2VuIHNpY2ggVGVlIGJyaW5nZW4hIl0sCiAgICAgIFsiYmVhdCIsICJNYXBwZSBnZWZ1bmRlbi4gSW4gZGVyIEjDvGxsZSBzZWluZXIgV8Okcm1mbGFzY2hlLiJdLAogICAgICBbIm1pY2hhZWwiLCAiQmVhdCwgU2llIHNpbmQgZWluIE5hdHVydGFsZW50LiJdLAogICAgICBbIm1lbGNoaW9yIiwgIihnw6RobnQpIEhhYmUgaWNoIGV0d2FzIHZlcnBhc3N0PyJdLAogICAgICBbInNlbGluYSIsICJNZWxjaGlvciEgTGFuZ3NhbS4gU2V0emVuIFNpZSBzaWNoLiJdLAogICAgICBbIm1lbGNoaW9yIiwgIkthc3Bhci4gSWNoIGhhYmUgZGlyIGRhcyBVaHJtYWNoZW4gYmVpZ2VicmFjaHQuIERhc3MgbWFuIGVpbmUgVWhyIG5pY2h0IHp1csO8Y2tkcmVoZW4ga2FubiwgaGFzdCBkdSBvZmZlbmJhciBuaWNodCBnZWxlcm50LiJdLAogICAgICBbImthc3BhciIsICJFcyB0dXQgbWlyIGxlaWQuIFdpcmtsaWNoLiJdLAogICAgICBbIm1hdGhpbGRlIiwgIlNpZSB3YXJ0ZW4gaW4gZGVyIEvDvGNoZSBhdWYgZGllIFBvbGl6ZWkuIE1pdCBlaW5lciBEZWNrZS4gV2lyIHNpbmQgamEga2VpbmUgVW5tZW5zY2hlbi4iXSwKICAgICAgWyJtZWxjaGlvciIsICJVbmQgbnVuLCB3YXMgYXVzIG1laW5lbSBIYXVzIHdpcmQ6IEVzIGdlaMO2cnQgYWIgaGV1dGUgZGVyIFN0aWZ0dW5nLiBNYXRoaWxkZSB1bmQgQmVhdCBibGVpYmVuLCBzbyBsYW5nZSBzaWUgd29sbGVuLiBVbmQgamVkZXIsIGRlciBSw6R0c2VsIGxpZWJ0LCBpc3Qgd2lsbGtvbW1lbi4iXSwKICAgICAgWyJtb25hIiwgIlVuZCBpY2gsIE9ua2VsPyJdLAogICAgICBbIm1lbGNoaW9yIiwgIkR1IGJla29tbXN0IGRlbiBXaW50ZXJnYXJ0ZW4gYWxzIELDvGhuZS4gQWJlciBkaWUgTGF3aW5lIHNwaWVsc3QgZHUgYml0dGUgZHJhdXNzZW4uIl0KICAgIF0sCiAgICAiZXBpbG9nSW50cm8iOiBbCiAgICAgIFsibWljaGFlbCIsICJFcyB3aXJkIGhlbGwuIFVuZCBlcyBoYXQgYXVmZ2Vow7ZydCB6dSBzY2huZWllbiEiXSwKICAgICAgWyJtZWxhbmllIiwgIkVpbmUgRnJhZ2UgaXN0IG5vY2ggb2ZmZW4uIFdlciBoYXQgdW5zIGVpZ2VudGxpY2ggaGllcmhlcmdlc2NoaWNrdD8gV2VyIGlzdCBNLj8iXSwKICAgICAgWyJtZWxjaGlvciIsICJJY2ggd2FyIGVzIG5pY2h0LiBNZWluIEJyaWVmIGFuIFNpZSB3w6RyZSB2aWVsIGtvbXBsaXppZXJ0ZXIgZ2V3ZXNlbi4iXSwKICAgICAgWyJtZWxhbmllIiwgIk1vbWVudC4gQXVmIGRlciBSw7xja3NlaXRlIGRlcyBCcmllZnMgc2luZCBsYXV0ZXIga2xlaW5lIFVocmVuIGdlemVpY2huZXQuIERpZSBoYWJlIGljaCBmw7xyIFZlcnppZXJ1bmcgZ2VoYWx0ZW4uIiwgImhhbmQiXSwKICAgICAgWyJtZWxjaGlvciIsICJaZWlnZW4gU2llIGhlci4g4oCmIERpZXNlIFNjaHJpZnQuIERpZSBoYWJlIGljaCBzZWxic3QgZXJmdW5kZW4uIFZvciBzZWhyIGxhbmdlciBaZWl0LCBmw7xyIGVpbiBlaW56aWdlcyBLaW5kLiJdCiAgICBdLAogICAgInIzMSI6IHsKICAgICAgInRpdGxlIjogIldlciBpc3QgTS4/IiwKICAgICAgInRleHQiOiAiPHA+QXVmIGRlciBSw7xja3NlaXRlIGRlcyBCcmllZnMgc3RlaGVuIGtsZWluZSBVaHJlbi4gSmVkZSBVaHIgaXN0IGVpbiA8Yj5CdWNoc3RhYmU8L2I+LjwvcD48cD5NZWxjaGlvciBzYWd0OiDigJ5EZXIgcm90ZSBaZWlnZXIgemVpZ3QgYXVmIGVpbmUgTWludXRlLiBVbmQgZGllIE1pbnV0ZSBpc3QgZWluZSBOdW1tZXIu4oCcPC9wPiIsCiAgICAgICJwbGFpbiI6ICJNT1JJVFogTUVJTiBTT0hOIiwKICAgICAgImhpbnRzIjogW1sibWljaGFlbCIsICJCZWkgMjYgTWludXRlbiBpc3QgU2NobHVzcy4gWnVmYWxsPyBJY2ggZ2xhdWJlIG5pY2h0LiJdLCBbIm1lbGFuaWUiLCAiTWludXRlIDEgaXN0IEEsIE1pbnV0ZSAyIGlzdCBCLCBNaW51dGUgMyBpc3QgQy4iXSwgWyJtZWxhbmllIiwgIkRpZSBsYW5nZW4gU3RyaWNoZSBoZWxmZW4gYmVpbSBaw6RobGVuOiA1IGlzdCBFLCAxMCBpc3QgSiwgMTUgaXN0IE8sIDIwIGlzdCBULCAyNSBpc3QgWS4iXV0sCiAgICAgICJjbHVlIjogeyAidGl0bGUiOiAiV2VyIGlzdCBNLj8iLCAidGV4dCI6ICJNLiBpc3QgTW9yaXR6IEFydmVuLCBNZWxjaGlvcnMgU29obi4gRXIgaXN0IGRhcyBLaW5kIGF1ZiBkZW0gUG9ydHLDpHQuIiB9CiAgICB9LAogICAgImVwaWxvZ0FmdGVyIjogWwogICAgICBbIm1lbGNoaW9yIiwgIk1vcml0ei4gTWVpbiBTb2huLiBTZWluZW4gTmFtZW4gaGFiZSBpY2ggYXVmIGRlbSBCaWxkIHNlbGJzdCB6ZXJrcmF0enQuIEF1cyBUcm90ei4gRGFzIHdhciBkYXMgRMO8bW1zdGUsIHdhcyBpY2ggamUgZ2V0YW4gaGFiZS4iXSwKICAgICAgWyJtaWNoYWVsIiwgIkjDtnJ0IGlociBkYXM/IERhIGtvbW10IGV0d2FzIGRlbiBIYW5nIGhlcmF1Zi4gRWluZSBTY2huZWVzY2hsZXVkZXIhIl0sCiAgICAgIFsiZ2FzdDciLCAiR3V0ZW4gTW9yZ2VuISBJY2ggYmluIGRpZSBnYW56ZSBOYWNodCBnZWZhaHJlbi4gR2VodCBlcyBpaG0gZ3V0PyJdLAogICAgICBbIm1lbGFuaWUiLCAiU2llIGtlbm5lIGljaCBkb2NoLiBTaWUgc2luZCBkZXIgTG9rZsO8aHJlciB2b20gQWxwZW4tRXhwcmVzcyEiLCAiaGFuZCJdLAogICAgICBbImdhc3Q3IiwgIlVuZCBJaHIgQnJpZWZ0csOkZ2VyLiBJY2ggaGFiZSBJaG5lbiBkZW4gZXJzdGVuIEJyaWVmIHNlbGJzdCBpbiBkaWUgSGFuZCBnZWRyw7xja3QuIEljaCB3dXNzdGUsIGRhc3MgVmF0ZXIgd2llZGVyIGV0d2FzIHBsYW50LiBNaXIgaMO2cnQgZXIgamEgbmljaHQgenUuIl0sCiAgICAgIFsibWVsY2hpb3IiLCAiSWNoIGjDtnJlIGpldHp0IHp1LCBtZWluIEp1bmdlLiJdLAogICAgICBbImdhc3Q3IiwgIuKApiBEdSBoYXN0IEt1Y2hlbiBpbSBCYXJ0LCBWYXRlci4iXSwKICAgICAgWyJtZWxjaGlvciIsICJEZW4gaGF0IG1pciBkZXIgSGVyciBEZXRla3RpdiDDvGJyaWcgZ2VsYXNzZW4uIEVpbiBTdMO8Y2suIEVpbiBzZWhyIGtsZWluZXMuIl0sCiAgICAgIFsibWljaGFlbCIsICIodmVybGVnZW4pIEVzIHdhciBlaW5lIGxhbmdlIE5hY2h0LiIsICJncmluIl0sCiAgICAgIFsibWVsYW5pZSIsICJLb21tLCBNaWNoYWVsLiBEZXIgWnVnIHdhcnRldC4gVW5kIGRpZXNtYWwga2VubmVuIHdpciBkZW4gTG9rZsO8aHJlci4iXSwKICAgICAgWyJtZWxjaGlvciIsICJFaW5lbiBBdWdlbmJsaWNrIG5vY2guIEjDtnJlbiBTaWUgZGFzPyBEcmVpemVobiBVaHJlbiBoYWJlIGljaCBnZWJhdXQuIEFiZXIgd2FzIGRhIHVudGVyIGRlbSBCb2RlbiB0aWNrdCDigKYgaXN0IGRpZSB2aWVyemVobnRlLiJdCiAgICBdLAogICAgImVuZCI6ICJEYXMgSGF1cyBoYXQgd2llZGVyIGRyZWl6ZWhuIFVocmVuLCBkaWUgcmljaHRpZyBnZWhlbi4gVW5kIGVpbmUsIHZvbiBkZXIgbmllbWFuZCBldHdhcyB3dXNzdGUg4oCmIgogIH0KfQo=';
;
/* Haus der dreizehn Uhren – gezeichnete Figuren (Brustbild 120 × 140, Körper bis 340).
   Sie sind Platzhalter: Sobald ein gemaltes Bild da ist, zeigt das Spiel dieses. */
(function () {
  const A = AE.Art, C = A.CHARS, B = A.BODY, S = A.S, INK = '#3a2a20';

  /* ---------- Bausteine ---------- */
  const neck = (skin) => `<path d="M51 84 L51 101 C56 105 64 105 69 101 L69 84Z" fill="${skin}" ${S()}/>`;
  const head = (skin, rx, ry, cy) => `${A.ear(60 - rx, skin)}${A.ear(60 + rx, skin)}<ellipse cx="60" cy="${cy || 60}" rx="${rx}" ry="${ry}" fill="${skin}" ${S()}/>`;
  const eyes = (c, y) => [50, 70].map((x) => `<ellipse cx="${x}" cy="${y || 60}" rx="2.5" ry="2.9" fill="${c}"/><circle cx="${x + 0.9}" cy="${(y || 60) - 1}" r=".9" fill="#fff"/>`).join('');
  const lids = (y) => `<path d="M45 ${y} Q50 ${y - 3} 55 ${y} M65 ${y} Q70 ${y - 3} 75 ${y}" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`;
  const brows = (c, w, l, r) => `<path d="${l || 'M43 52 Q49 49 55 51.5'}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="${r || 'M65 51.5 Q71 49 77 52'}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const nose = (w) => `<path d="M60 60 Q${60 - (w || 3)} 69 61 70" fill="none" stroke="#c4906c" stroke-width="1.8" stroke-linecap="round"/>`;
  const mouth = (d, c) => `<path d="${d}" fill="none" stroke="${c || '#8c3c30'}" stroke-width="2.2" stroke-linecap="round"/>`;

  /* ---------- Körper ---------- */
  const shoes = (c) => `<path d="M30 330 q-12 0 -13 9 h38 v-9Z M90 330 q12 0 13 9 h-38 v-9Z" fill="${c}" ${S(2)}/>`;
  const arms = (c, skin) => `<path d="M10 132 Q2 170 10 208 L25 208 Q22 170 28 136Z M110 132 Q118 170 110 208 L95 208 Q98 170 92 136Z" fill="${c}" ${S()}/><circle cx="18" cy="214" r="8" fill="${skin}" ${S(1.8)}/><circle cx="102" cy="214" r="8" fill="${skin}" ${S(1.8)}/>`;
  const suit = (jacket, legs, skin, extra) => `<path d="M30 205 L28 332 H56 L60 230 L64 332 H92 L90 205Z" fill="${legs}" ${S()}/>${shoes('#2a1c14')}${arms(jacket, skin)}<path d="M22 130 L20 214 Q60 224 100 214 L98 130Z" fill="${jacket}" ${S()}/>${extra || ''}`;
  const dress = (c, skin, extra) => `${shoes('#2a1c14')}${arms(c, skin)}<path d="M24 130 L30 190 Q12 260 8 332 Q60 344 112 332 Q108 260 90 190 L96 130Z" fill="${c}" ${S()}/>${extra || ''}`;

  /* ---------- Mathilde: Haushälterin, Haarkranz, grünes Kleid, Schürze, Schlüsselbund ---------- */
  C.mathilde = () => {
    const skin = '#efc5a4';
    return `<path d="M10 140 C12 114 30 102 60 100 C90 102 108 114 110 140Z" fill="#2f5a45" ${S()}/>
      <path d="M40 140 V118 Q60 124 80 118 V140Z" fill="#fbf8f0" ${S(1.8)}/><path d="M42 118 L45 102 M78 118 L75 102" stroke="#fbf8f0" stroke-width="5"/>
      ${neck(skin)}<path d="M45 101 L60 112 L75 101 L70 97 Q60 103 50 97Z" fill="#fbf8f0" ${S(1.6)}/>
      ${head(skin, 23, 28)}
      <path d="M36 60 C33 38 44 29 60 29 C76 29 87 38 84 60 C82 46 74 41 60 41 C46 41 38 46 36 60Z" fill="#a5a19b" ${S()}/>
      <path d="M36 38 Q60 12 84 38 Q60 26 36 38Z" fill="#b8b4ad" ${S()}/>${[42, 49, 56, 63, 70, 77].map((x) => `<path d="M${x} ${34 - Math.abs(60 - x) * -0.05 - 8 + Math.abs(60 - x) * 0.35} l4 7" stroke="#86827b" stroke-width="1.8"/>`).join('')}
      ${brows('#7d7972', 2.6, 'M43 51 L55 54', 'M65 54 L77 51')}${eyes('#3b4a3e')}${lids(58)}${nose()}
      <path d="M44 66 Q47 68 50 67 M76 66 Q73 68 70 67" stroke="#c99a80" stroke-width="1.1" fill="none"/>${mouth('M52 78 Q60 76 68 78')}`;
  };
  B.mathilde = () => dress('#2f5a45', '#efc5a4', `<path d="M36 128 L38 190 Q26 260 26 318 Q60 326 94 318 Q94 260 82 190 L84 128Z" fill="#fbf8f0" ${S(1.8)}/>
    <g transform="translate(88 206)"><circle r="8" fill="none" stroke="#c99a3b" stroke-width="3"/>${[-12, 0, 12].map((a) => `<g transform="rotate(${a * 1.6})"><path d="M0 8 V30 M0 24 h6 M0 30 h6" stroke="#8a6a1e" stroke-width="3" fill="none"/></g>`).join('')}</g>`);

  /* ---------- Mona: Schauspielerin, kupferrote Wellen, blaues Abendkleid, Schal ---------- */
  C.mona = () => {
    const skin = '#f5d2b8';
    return `<path d="M31 70 C20 60 26 26 60 25 C94 26 100 60 89 70 C98 88 94 104 84 110 L36 110 C26 104 22 88 31 70Z" fill="#b5532a" ${S()}/>
      <path d="M14 140 C16 116 32 105 60 103 C88 105 104 116 106 140Z" fill="${skin}" ${S()}/>
      <path d="M22 140 C24 126 36 122 46 124 Q60 132 74 124 C84 122 96 126 98 140Z" fill="#1f2f63" ${S()}/>
      <path d="M12 128 C22 108 40 106 48 112 L40 122 C30 120 22 128 20 140 H10Z M108 128 C98 108 80 106 72 112 L80 122 C90 120 98 128 100 140 H110Z" fill="#8fb0dc" ${S(1.8)}/>
      ${neck(skin)}${head(skin, 22, 27)}
      <path d="M37 58 C34 36 48 30 58 31 C48 38 44 46 37 58Z M58 31 C76 26 90 42 83 62 C82 48 72 40 58 31Z" fill="#c9683a" ${S()}/>
      <path d="M46 34 C40 40 38 48 38 54 M70 34 C78 40 82 48 82 56" stroke="#e08a58" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      ${brows('#8a3f1f', 2, 'M43 51 Q49 45 55 50', 'M65 50 Q71 45 77 51')}${eyes('#2f6a5a')}${lids(58)}<path d="M44 57 l-3 -2 M76 57 l3 -2" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>${nose(2.5)}
      <path d="M52 76 Q56 73.5 60 75 Q64 73.5 68 76 Q60 84 52 76Z" fill="#c0303e" stroke="#7a1f28" stroke-width="1"/>
      <circle cx="37" cy="73" r="2.4" fill="#e9c66a" ${S(0.8)}/><circle cx="83" cy="73" r="2.4" fill="#e9c66a" ${S(0.8)}/>${A.blush('#ee8a86')}`;
  };
  B.mona = () => dress('#1f2f63', '#f5d2b8', `<path d="M34 150 Q50 230 30 326 M84 150 Q74 230 92 326" stroke="#3a4f94" stroke-width="3" fill="none"/>
    <path d="M14 128 Q4 200 20 260 L32 256 Q18 200 26 132Z" fill="#8fb0dc" ${S(1.8)}/>`);

  /* ---------- Magnus: Gelehrter, wilde graue Locken, Monokel, Tweed, senfgelbe Weste ---------- */
  C.magnus = () => {
    const skin = '#f0c09c';
    const locken = [[30, 52, 10], [31, 38, 11], [41, 27, 11], [54, 21, 11], [68, 21, 11], [80, 28, 11], [89, 39, 11], [90, 53, 10], [29, 65, 8], [91, 66, 8]];
    return `<path d="M5 140 C7 113 27 102 60 100 C93 102 113 113 115 140Z" fill="#7a5636" ${S()}/>
      <path d="M20 126 l8 8 M30 116 l8 8 M90 116 l-8 8 M100 126 l-8 8" stroke="#94704c" stroke-width="2"/>
      <path d="M42 102 L60 140 L78 102Z" fill="#c99a2e" ${S()}/><path d="M48 101 L60 118 L72 101Z" fill="#f5f1e6" ${S(1.6)}/>
      <path d="M50 105 L60 110 L50 115Z M70 105 L60 110 L70 115Z" fill="#3a5a3a" ${S(1.2)}/>
      <circle cx="60" cy="128" r="1.8" fill="#7a4a12"/><circle cx="60" cy="136" r="1.8" fill="#7a4a12"/>
      ${neck(skin)}${locken.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a8a49e" ${S()}/>`).join('')}
      ${head(skin, 26, 27, 62)}<path d="M38 46 Q48 34 60 40 Q72 34 82 46 Q72 42 60 45 Q48 42 38 46Z" fill="#b9b5ae" ${S(1.6)}/>
      ${brows('#8a867f', 3)}${eyes('#3a3a4a', 61)}<circle cx="70" cy="61" r="8" fill="#e6f6fb" fill-opacity=".3" stroke="#c99a3b" stroke-width="2.2"/><path d="M77 65 Q88 84 84 108" stroke="#c99a3b" stroke-width="1.3" fill="none"/>
      <ellipse cx="60" cy="70" rx="5.4" ry="4.8" fill="#e59f7e" ${S(1.5)}/>${mouth('M50 79 Q60 85 71 78')}
      <circle cx="42" cy="73" r="6" fill="#e8846c" fill-opacity=".4"/><circle cx="78" cy="75" r="6" fill="#e8846c" fill-opacity=".4"/>`;
  };
  B.magnus = () => suit('#7a5636', '#5e4129', '#f0c09c', `<path d="M42 130 Q60 226 78 130Z" fill="#c99a2e" ${S(1.8)}/><rect x="92" y="150" width="20" height="44" rx="3" fill="#7a2232" ${S(1.8)}/><path d="M14 203 h12 M94 203 h12" stroke="#f5f1e6" stroke-width="5"/>`);

  /* ---------- Selina: Ärztin, dunkles schulterlanges Haar, cremefarbener Pullover ---------- */
  C.selina = () => {
    const skin = '#e6b692';
    return `<path d="M34 60 C28 30 46 24 60 24 C74 24 92 30 86 60 C92 78 90 94 84 100 L36 100 C30 94 28 78 34 60Z" fill="#2e211c" ${S()}/>
      <path d="M10 140 C12 114 30 103 60 101 C90 103 108 114 110 140Z" fill="#ece0c4" ${S()}/>
      ${[24, 36, 48, 60, 72, 84, 96].map((x) => `<path d="M${x} ${118 + Math.abs(60 - x) * 0.12} V140" stroke="#cdbf9e" stroke-width="2"/>`).join('')}
      ${neck(skin)}<path d="M46 98 Q60 110 74 98 L76 108 Q60 119 44 108Z" fill="#f4ead2" ${S(1.8)}/>
      ${head(skin, 22, 27)}<path d="M37 60 C34 40 46 30 62 30 C76 30 87 40 83 60 C81 48 74 42 66 38 C58 46 44 46 37 60Z" fill="#2e211c" ${S()}/>
      <path d="M50 34 C58 31 68 32 74 37" stroke="#5a463c" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      ${brows('#2e211c', 2.1)}${eyes('#3a2a1c')}${lids(58)}${nose()}${mouth('M52 77 Q60 81 68 77', '#9c4a3c')}${A.blush('#d98a70')}`;
  };
  B.selina = () => suit('#ece0c4', '#3a3a48', '#e6b692', `<g transform="translate(102 214)"><path d="M-8 0 V-8 H12 V0" fill="none" ${S(3)}/><path d="M-20 0 H24 L28 36 H-24Z" fill="#7a4a24" ${S(2)}/><path d="M2 10 v16 M-6 18 h16" stroke="#f3ead6" stroke-width="4"/></g>`);

  /* ---------- Kaspar: Notar, schütteres weisses Haar, Nickelbrille, Fliege, Wollschal ---------- */
  C.kaspar = () => {
    const skin = '#f2cfb4';
    return `<path d="M10 140 C12 114 30 103 60 101 C90 103 108 114 110 140Z" fill="#7f848c" ${S()}/>
      <path d="M46 102 L60 134 L74 102Z" fill="#f5f1e6" ${S(1.6)}/>
      <path d="M46 102 L38 116 L50 122 L58 136Z M74 102 L82 116 L70 122 L62 136Z" fill="#6c7179" ${S(1.8)}/>
      ${neck(skin)}<path d="M36 100 Q60 116 84 100 L88 110 Q60 126 32 110Z" fill="#a89a7c" ${S()}/><path d="M34 108 L26 140 H42 L46 114Z" fill="#b8aa8a" ${S()}/><path d="M42 106 l3 7 M54 110 l1 7 M66 110 l-1 7 M78 106 l-3 7" stroke="#8a7c60" stroke-width="1.6"/>
      <path d="M50 118 L60 123 L50 128Z M70 118 L60 123 L70 128Z" fill="#7a2232" ${S(1.3)}/>
      ${head(skin, 22, 28)}
      <path d="M37 58 C32 50 34 42 40 40 C38 46 40 52 40 58Z M83 58 C88 50 86 42 80 40 C82 46 80 52 80 58Z" fill="#efece4" ${S(1.8)}/>
      <path d="M46 34 Q56 28 68 32 M50 31 Q60 26 74 36" stroke="#e6e2d8" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${brows('#cfcac0', 2.4)}${eyes('#54616e')}<circle cx="50" cy="60" r="8" fill="#e6f6fb" fill-opacity=".25" stroke="#8a939b" stroke-width="1.7"/><circle cx="70" cy="60" r="8" fill="#e6f6fb" fill-opacity=".25" stroke="#8a939b" stroke-width="1.7"/><path d="M58 59 Q60 57 62 59 M42 59 L37 58 M78 59 L83 58" stroke="#8a939b" stroke-width="1.6" fill="none"/>
      <path d="M60 62 Q57 71 61 72" fill="none" stroke="#c4906c" stroke-width="1.8" stroke-linecap="round"/><path d="M46 72 Q48 76 47 80 M74 72 Q72 76 73 80" stroke="#c99a80" stroke-width="1.1" fill="none"/>
      ${mouth('M53 79 Q60 82 67 79')}<circle cx="61" cy="71" r="3" fill="#e8846c" fill-opacity=".45"/>`;
  };
  B.kaspar = () => suit('#7f848c', '#6c7179', '#f2cfb4', `<path d="M28 128 L24 190 h16 l4 -60Z" fill="#b8aa8a" ${S(1.8)}/><path d="M14 203 h12 M94 203 h12" stroke="#f5f1e6" stroke-width="5"/>
    <g transform="translate(102 214)"><path d="M-6 0 V-8 H10 V0" fill="none" ${S(3)}/><path d="M-22 0 H26 V34 H-22Z" fill="#6b4a2c" ${S(2)}/><path d="M-22 12 H26" ${S(1.6)}/><rect x="-3" y="8" width="10" height="9" fill="#c99a3b" ${S(1.2)}/></g>`);

  /* ---------- Beat: Hauswart, Wollmütze, dunkler Bart, kariertes Hemd, Hosenträger ---------- */
  C.beat = () => {
    const skin = '#e3a983';
    return `<path d="M5 140 C7 112 27 101 60 99 C93 101 113 112 115 140Z" fill="#a23a2e" ${S()}/>
      ${[18, 34, 86, 102].map((x) => `<path d="M${x} ${112 + Math.abs(60 - x) * 0.1} V140" stroke="#5e1c18" stroke-width="3" opacity=".7"/>`).join('')}<path d="M10 124 H110" stroke="#5e1c18" stroke-width="3" opacity=".7"/>
      <path d="M36 103 L32 140 M84 103 L88 140" stroke="#2f4f86" stroke-width="7"/>
      ${neck(skin)}<path d="M46 100 L60 114 L74 100 L70 96 Q60 103 50 96Z" fill="#b9493b" ${S(1.6)}/>
      ${head(skin, 26, 28)}
      <path d="M34 58 C34 82 46 92 60 92 C74 92 86 82 86 58 C82 70 76 72 70 71 C64 69 56 69 50 71 C44 72 38 70 34 58Z" fill="#3a2a22" ${S()}/>
      <path d="M32 48 C30 22 48 16 60 16 C72 16 90 22 88 48Z" fill="#4f6a52" ${S()}/><path d="M29 42 Q60 34 91 42 L91 52 Q60 44 29 52Z" fill="#5f7d62" ${S()}/>${[38, 48, 60, 72, 82].map((x) => `<path d="M${x} 40 v9" stroke="#46604a" stroke-width="2"/>`).join('')}
      ${brows('#2e211c', 3.4, 'M42 55 L55 55', 'M65 55 L78 55')}${eyes('#2a2a2a', 61)}<ellipse cx="60" cy="69" rx="5.4" ry="4.6" fill="#d8916c" ${S(1.6)}/>${mouth('M53 79 H67', '#c98a78')}`;
  };
  B.beat = () => suit('#a23a2e', '#2f4f86', '#e3a983', `<path d="M36 130 L34 214 M84 130 L86 214" stroke="#2f4f86" stroke-width="7"/><path d="M24 196 Q60 206 96 196 L98 216 Q60 226 22 216Z" fill="#2f4f86" ${S(1.8)}/>
    <g transform="translate(16 214) rotate(14)"><rect x="-4" y="-34" width="8" height="52" rx="3" fill="#9aa3ab" ${S(1.8)}/><path d="M-9 -46 l4 14 h10 l4 -14 -5 4 v6 h-8 v-6Z" fill="#9aa3ab" ${S(1.8)}/></g>`);

  /* ---------- Melchior: Uhrmacher, langer weisser Bart, Lupe auf der Stirn, Samtjacke ---------- */
  C.melchior = (o) => {
    const skin = '#f0c8a8';
    return `<path d="M8 140 C10 114 28 103 60 101 C92 103 110 114 112 140Z" fill="#6e1c28" ${S()}/>
      <path d="M44 102 L30 140 H46 L60 118Z M76 102 L90 140 H74 L60 118Z" fill="#56141e" ${S(1.8)}/>
      ${neck(skin)}${head(skin, 24, 28)}
      <path d="M35 60 C28 46 34 36 42 34 C38 44 40 52 39 60Z M85 60 C92 46 86 36 78 34 C82 44 80 52 81 60Z" fill="#f3f1ec" ${S()}/>
      <path d="M44 32 Q60 24 76 32" stroke="#f3f1ec" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M36 62 C36 84 44 96 46 116 Q60 146 74 116 C76 96 84 84 84 62 C80 72 72 74 66 72 Q60 76 54 72 C48 74 40 72 36 62Z" fill="#fbfaf6" ${S()}/>
      <path d="M50 88 Q52 106 56 122 M70 88 Q68 106 64 122 M60 86 V128" stroke="#d6d2c8" stroke-width="1.8" fill="none"/>
      ${brows('#f3f1ec', 3.6)}${o.sleep ? lids(61) + '<path d="M45 61 Q50 65 55 61 M65 61 Q70 65 75 61" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>' : eyes('#3f6a9a') + '<path d="M44 65 Q48 68 52 66 M76 65 Q72 68 68 66" stroke="#c99a80" stroke-width="1.2" fill="none"/>'}
      <ellipse cx="60" cy="69" rx="4.6" ry="4.2" fill="#e8a688" ${S(1.4)}/>${mouth('M54 79 Q60 84 67 78')}
      <path d="M38 40 Q60 32 82 40" stroke="#4a2a16" stroke-width="3.4" fill="none"/><circle cx="68" cy="35" r="7" fill="#2c2c2c" ${S(1.6)}/><circle cx="68" cy="35" r="4.4" fill="#a9d1e0"/>`;
  };
  B.melchior = () => suit('#6e1c28', '#3a3038', '#f0c8a8', `<path d="M46 128 Q60 170 74 128Z" fill="#fbfaf6"/><path d="M44 176 Q60 190 76 172" stroke="#e0b84a" stroke-width="2.4" fill="none"/><circle cx="78" cy="176" r="8" fill="#e9c66a" ${S(1.6)}/><circle cx="78" cy="176" r="5" fill="#fbf7ea"/>`);

  /* ---------- Besuch am Morgen (Name und Rolle stehen kodiert in data/geheim.js) ---------- */
  C.gast7 = () => {
    const skin = '#eab894';
    return `<path d="M7 140 C9 113 28 101 60 99 C92 101 111 113 113 140Z" fill="#2f4a6e" ${S()}/>
      <path d="M48 101 L60 118 L72 101Z" fill="#f0ece0" ${S(1.6)}/><path d="M38 100 Q60 116 82 100 L86 111 Q60 126 34 111Z" fill="#b4372f" ${S()}/>
      ${neck(skin)}<path d="M40 101 Q60 114 80 101 L82 109 Q60 121 38 109Z" fill="#b4372f" ${S(1.8)}/>
      <circle cx="50" cy="132" r="2.6" fill="#d4a937"/><circle cx="70" cy="132" r="2.6" fill="#d4a937"/>
      ${head(skin, 24, 28)}<path d="M36 58 C36 80 46 90 60 90 C74 90 84 80 84 58 C81 72 74 74 68 73 C62 71 58 71 52 73 C46 74 39 72 36 58Z" fill="#8a8078" fill-opacity=".45"/>
      <path d="M35 50 C34 26 48 20 60 20 C72 20 86 26 85 50Z" fill="#23374f" ${S()}/><path d="M32 46 Q60 38 88 46 Q92 54 84 56 Q60 47 36 56 Q28 54 32 46Z" fill="#1b2a3e" ${S()}/>
      <path d="M52 32 h16 M60 26 v12" stroke="#d4a937" stroke-width="2.6"/>
      ${brows('#6a5f56', 3)}${eyes('#3f6a9a')}<path d="M44 65 Q48 68 52 66 M76 65 Q72 68 68 66" stroke="#c48c6e" stroke-width="1.3" fill="none"/>
      <ellipse cx="60" cy="69" rx="4.8" ry="4.2" fill="#dc9c7c" ${S(1.5)}/>${mouth('M51 78 Q60 84 69 78')}`;
  };
  B.gast7 = () => suit('#2f4a6e', '#33333c', '#eab894');
})();
;
/* Haus der dreizehn Uhren – gezeichnete Räume (1536 × 1024), Symbole für den Hausplan und kleine Dinge in den Szenen.
   Die Räume sind Platzhalter: Liegt ein gemaltes Bild vor, zeigt das Spiel dieses. */
(function () {
  const A = AE.Art, INK = '#2c1c14';
  const S = (w) => `stroke="${INK}" stroke-width="${w || 5}" stroke-linejoin="round" stroke-linecap="round"`;
  const R = (x, y, w, h, f, e) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e === undefined ? S() : e}/>`;
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  /* ---------- Farben und Verläufe ---------- */
  const DEFS = `<defs>
    <linearGradient id="hWand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3520"/><stop offset=".6" stop-color="#8a5a34"/><stop offset="1" stop-color="#6e4326"/></linearGradient>
    <linearGradient id="hBoden" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2a16"/><stop offset="1" stop-color="#7a4a28"/></linearGradient>
    <linearGradient id="hStein" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c4a52"/><stop offset="1" stop-color="#7a7680"/></linearGradient>
    <linearGradient id="hNacht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1330"/><stop offset="1" stop-color="#33497c"/></linearGradient>
    <linearGradient id="hKupfer" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a4a24"/><stop offset=".4" stop-color="#e09a5c"/><stop offset="1" stop-color="#7a3a1a"/></linearGradient>
    <radialGradient id="hLicht"><stop offset="0" stop-color="#ffdf96" stop-opacity=".62"/><stop offset="1" stop-color="#ffdf96" stop-opacity="0"/></radialGradient>
    <radialGradient id="hFeuer"><stop offset="0" stop-color="#ffb040" stop-opacity=".75"/><stop offset="1" stop-color="#ff7a20" stop-opacity="0"/></radialGradient>
    <radialGradient id="hRand" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#100804" stop-opacity="0"/><stop offset="1" stop-color="#100804" stop-opacity=".62"/></radialGradient></defs>`;

  A.DEFS = A.DEFS.replace('</defs>', DEFS.replace('<defs>', ''));

  /* ---------- Bausteine ---------- */
  const licht = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#hLicht)"/>`;
  function wand(o) {
    o = o || {};
    const f = o.boden || 780;
    return `${R(0, 0, 1536, f, o.wand || 'url(#hWand)', '')}
      ${rep(17, (i) => `<path d="M${i * 96} 60 V${f}" stroke="#2c1c14" stroke-opacity=".28" stroke-width="4"/>`)}
      ${R(0, f - 130, 1536, 130, '#4a2a16', 'opacity=".55"')}<path d="M0 ${f - 130} H1536" stroke="#c99a3b" stroke-opacity=".7" stroke-width="7"/>
      ${R(0, f, 1536, 1024 - f, 'url(#hBoden)', '')}
      ${rep(9, (i) => `<path d="M${768 + (i - 4) * 150} ${f} L${768 + (i - 4) * 330} 1024" stroke="#2c1c14" stroke-opacity=".4" stroke-width="4"/>`)}
      <path d="M0 ${f} H1536" ${S(6)}/>${R(-10, -10, 1556, 72, '#3a2114')}<path d="M0 74 H1536" stroke="#c99a3b" stroke-width="5"/>`;
  }
  const rand = () => R(0, 0, 1536, 1024, 'url(#hRand)', 'style="pointer-events:none"');
  function sturm(x, y, w, h, id) {
    const r = A.rng(Math.round(x + w * 3 + h));
    const fl = Array.from({ length: Math.min(60, Math.round(w * h / 2600)) }, () => [x + r() * w, r() * h, 2 + r() * 4]);
    return `<clipPath id="st${id}">${`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`}</clipPath><g clip-path="url(#st${id})">${R(x, y, w, h, 'url(#hNacht)', '')}
      <path d="M${x} ${y + h} V${y + h * 0.7} L${x + w * 0.25} ${y + h * 0.45} L${x + w * 0.45} ${y + h * 0.68} L${x + w * 0.7} ${y + h * 0.38} L${x + w} ${y + h * 0.7} V${y + h}Z" fill="#4a5f92"/>
      <g class="snow" style="--fall:${h}px;animation-duration:5s">${rep(2, (k) => fl.map(([a, b, c]) => `<circle cx="${a.toFixed(0)}" cy="${(y - h + b + k * h).toFixed(0)}" r="${c.toFixed(1)}" fill="#fff" fill-opacity=".85"/>`).join(''))}</g></g>`;
  }
  const fenster = (x, y, w, h, id) => `${sturm(x, y, w, h, id)}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#6b3e22" stroke-width="18"/><rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" fill="none" ${S(5)}/>
    <path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="#6b3e22" stroke-width="12"/><path d="M${x + 4} ${y + h - 6} q${w / 4} -26 ${w / 2} -6 t${w / 2 - 8} -4 v12 H${x + 4}Z" fill="#fff" fill-opacity=".9"/>`;
  const tuer = (x, y, w, h, o) => `${R(x, y, w, h, (o && o.c) || '#5a3018')}${R(x + w * 0.13, y + h * 0.08, w * 0.74, h * 0.36, '#74421f', S(3))}${R(x + w * 0.13, y + h * 0.52, w * 0.74, h * 0.4, '#74421f', S(3))}
    <circle cx="${x + w * 0.88}" cy="${y + h * 0.5}" r="10" fill="#e0b84a" ${S(3)}/>${o && o.nr ? `${R(x + w / 2 - 26, y + h * 0.13, 52, 38, '#e9c66a', S(3))}<text x="${x + w / 2}" y="${y + h * 0.13 + 29}" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="28" fill="${INK}">${o.nr}</text>` : ''}`;
  /* Uhr mit leerem Zifferblatt, die Zeiger kommen als Ebene darüber */
  const uhr = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r * 1.2}" fill="${c || '#b4862a'}" ${S(5)}/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#f8efd6" ${S(3)}/>
    ${rep(12, (i) => { const a = i * Math.PI / 6; return `<line x1="${(cx + Math.sin(a) * r * 0.8).toFixed(1)}" y1="${(cy - Math.cos(a) * r * 0.8).toFixed(1)}" x2="${(cx + Math.sin(a) * r * 0.92).toFixed(1)}" y2="${(cy - Math.cos(a) * r * 0.92).toFixed(1)}" stroke="${INK}" stroke-width="${i % 3 ? r * 0.04 : r * 0.08}"/>`; })}`;
  A.zahnrad = function (cx, cy, r, n, c, dreh) {
    let d = '';
    for (let i = 0; i < n * 2; i++) {
      const a0 = i * Math.PI / n, a1 = (i + 0.55) * Math.PI / n, k = i % 2 ? r : r * 1.16;
      d += `${i ? 'L' : 'M'}${(Math.cos(a0) * k).toFixed(1)} ${(Math.sin(a0) * k).toFixed(1)} L${(Math.cos(a1) * k).toFixed(1)} ${(Math.sin(a1) * k).toFixed(1)}`;
    }
    return `<g transform="translate(${cx} ${cy})"><g ${dreh ? `class="dreht" style="animation-duration:${Math.abs(dreh)}s${dreh < 0 ? ';animation-direction:reverse' : ''}"` : ''}><path d="${d}Z" fill="${c || '#c99a3b'}" ${S(Math.max(2, r * 0.05))}/><circle r="${r * 0.62}" fill="none" stroke="#7a5a18" stroke-width="${r * 0.08}"/>${rep(4, (i) => `<path d="M0 0 V${-r * 0.62}" stroke="#7a5a18" stroke-width="${r * 0.12}" transform="rotate(${i * 90 + 20})"/>`)}<circle r="${r * 0.16}" fill="#7a5a18" ${S(2)}/></g></g>`;
  };
  const lampe = (x, y) => `${licht(x, y, 190)}<path d="M${x - 5} ${y - 40} h10 v24 h-10Z" fill="#c99a3b" ${S(3)}/><path d="M${x - 34} ${y + 22} L${x - 18} ${y - 18} H${x + 18} L${x + 34} ${y + 22}Z" fill="#fff0c2" ${S(4)}/>`;
  const kiste = (x, y, w, h, c) => `${R(x, y, w, h, c || '#9a6a3a')}<path d="M${x} ${y + h * 0.33} H${x + w} M${x} ${y + h * 0.66} H${x + w}" ${S(3)}/>${R(x, y, w * 0.13, h, '#7a5028', S(3))}${R(x + w * 0.87, y, w * 0.13, h, '#7a5028', S(3))}`;
  function buecher(x, y, w, h, seed) {
    const r = A.rng(seed), cs = ['#7a2232', '#2f5a45', '#2c3e6e', '#8a5a2c', '#5b2a6e', '#b4862a', '#3a3a48'];
    let s = '', p = x + 6;
    while (p < x + w - 22) { const b = 14 + r() * 16, k = h * (0.66 + r() * 0.28); s += R(p.toFixed(0), (y + h - k).toFixed(0), b.toFixed(0), k.toFixed(0), cs[Math.floor(r() * 7)], S(2)); p += b + 1; }
    return s;
  }
  const regal = (x, y, w, h, n, seed) => `${R(x, y, w, h, '#3a2114')}${rep(n, (i) => buecher(x + 8, y + 8 + i * (h - 12) / n, w - 16, (h - 12) / n - 14, seed + i * 7) + R(x, y + (i + 1) * (h - 12) / n - 8, w, 14, '#6b3e22', S(3)))}`;
  const tisch = (x, y, w, h, c) => `<path d="M${x + 30} ${y + 24} V${y + h} M${x + w - 30} ${y + 24} V${y + h}" stroke="#2c1c14" stroke-width="30"/><path d="M${x + 30} ${y + 24} V${y + h - 3} M${x + w - 30} ${y + 24} V${y + h - 3}" stroke="${c || '#6b3e22'}" stroke-width="21"/>${R(x, y, w, 32, c || '#7a4824')}`;
  const sessel = (x, y, w, h, c) => `<path d="M${x + w * 0.14} ${y + h * 0.6} V${y + h * 0.16} Q${x + w * 0.16} ${y} ${x + w / 2} ${y} Q${x + w * 0.84} ${y} ${x + w * 0.86} ${y + h * 0.16} V${y + h * 0.6}Z" fill="${c}" ${S()}/>${R(x + w * 0.1, y + h * 0.55, w * 0.8, h * 0.28, c)}<path d="M${x} ${y + h * 0.42} q${w * 0.1} -${h * 0.09} ${w * 0.2} 0 V${y + h * 0.88} H${x}Z M${x + w * 0.8} ${y + h * 0.42} q${w * 0.1} -${h * 0.09} ${w * 0.2} 0 V${y + h * 0.88} H${x + w * 0.8}Z" fill="${c}" ${S()}/><path d="M${x + w * 0.1} ${y + h * 0.88} v${h * 0.1} M${x + w * 0.9} ${y + h * 0.88} v${h * 0.1}" ${S(12)}/>`;
  const feuer = (x, y, s) => `<circle cx="${x}" cy="${y - 40 * s}" r="${230 * s}" fill="url(#hFeuer)"/><g class="flamme"><path d="M${x - 62 * s} ${y} Q${x - 74 * s} ${y - 70 * s} ${x - 30 * s} ${y - 110 * s} Q${x - 28 * s} ${y - 70 * s} ${x - 8 * s} ${y - 90 * s} Q${x - 4 * s} ${y - 140 * s} ${x + 24 * s} ${y - 160 * s} Q${x + 20 * s} ${y - 100 * s} ${x + 48 * s} ${y - 96 * s} Q${x + 76 * s} ${y - 50 * s} ${x + 60 * s} ${y}Z" fill="#ff8a24"/><path d="M${x - 34 * s} ${y} Q${x - 34 * s} ${y - 54 * s} ${x} ${y - 90 * s} Q${x + 36 * s} ${y - 50 * s} ${x + 32 * s} ${y}Z" fill="#ffd45a"/></g>`;
  const kerze = (x, y, h) => `${licht(x, y - h, 130)}${R(x - 11, y - h, 22, h, '#f6ecd0', S(3))}<ellipse cx="${x}" cy="${y}" rx="34" ry="9" fill="#c99a3b" ${S(3)}/><g class="flamme"><path d="M${x} ${y - h - 46} q16 24 0 40 q-16 -16 0 -40Z" fill="#ffc83a" stroke="#ff8a24" stroke-width="3"/></g>`;
  const bild = (x, y, w, h, id) => `${R(x, y, w, h, '#c99a3b')}${R(x + 14, y + 14, w - 28, h - 28, '#3a2c28', S(3))}${id ? `<svg x="${x + 16}" y="${y + 16}" width="${w - 32}" height="${h - 32}" viewBox="0 10 120 130" preserveAspectRatio="xMidYMax slice"><g opacity=".85">${id}</g></svg>` : ''}`;

  /* ---------- Räume ---------- */
  const H = A.haus = {};
  const raum = (html) => `${DEFS}${html}${rand()}`;

  H.halle = () => raum(`${wand()}${lampe(580, 150)}${lampe(1050, 150)}
    ${tuer(50, 260, 220, 520, { c: '#4a2614' })}${sturm(118, 310, 84, 130, 'h1')}<rect x="118" y="310" width="84" height="130" fill="none" stroke="#c99a3b" stroke-width="8"/>
    ${R(310, 280, 230, 18, '#3a2114')}${[340, 395, 450, 505].map((x, i) => `<path d="M${x - 26} 480 Q${x - 30} 340 ${x} 306 Q${x + 30} 340 ${x + 26} 480Z" fill="${['#3c4048', '#2f5a45', '#6b1f2a', '#8a6a3a'][i]}" ${S(4)}/>`).join('')}
    ${R(300, 690, 310, 26, '#6b3e22')}<path d="M320 716 v64 M590 716 v64" ${S(12)}/>${H.stiefelReihe(312, 604, 1)}
    <path d="M620 780 L700 170 H960 L1040 780Z" fill="#3a2114" ${S()}/>${rep(11, (i) => { const y = 780 - i * 54, w = 420 - i * 15; return R(830 - w / 2, y - 26, w, 26, '#8a5530', S(3)) + R(830 - w * 0.3, y - 26, w * 0.6, 26, '#8e2b3d', S(2)); })}
    <path d="M612 780 L694 190 M1048 780 L966 190" stroke="#2c1c14" stroke-width="26"/><path d="M612 780 L694 190 M1048 780 L966 190" stroke="#a86a38" stroke-width="16"/>
    ${R(1090, 210, 150, 570, '#5a3018')}${R(1112, 440, 106, 280, '#2a1810', S(4))}<path d="M1165 440 V640" stroke="#e0b84a" stroke-width="6"/><g class="pendel" style="transform-origin:1165px 440px"><circle cx="1165" cy="650" r="30" fill="#e9c66a" ${S(4)}/></g>${uhr(1165, 310, 54)}
    ${R(1290, 280, 210, 160, '#6b3e22')}${rep(2, (r) => rep(4, (i) => (r === 0 && i === 2 ? `<circle cx="${1320 + i * 50}" cy="312" r="5" fill="#e0b84a"/>` : H.schluessel(1320 + i * 50, 312 + r * 66, 0.9))))}
    ${R(1410, 610, 80, 170, '#8a5a2c')}<path d="M1430 610 V520 q0 -24 22 -24 M1465 610 V540 q0 -20 20 -20" fill="none" ${S(9)}/>
    <path d="M430 1024 L560 800 H1100 L1230 1024Z" fill="#8e2b3d" ${S()}/><path d="M476 1010 L590 814 H1070 L1184 1010" fill="none" stroke="#e0b84a" stroke-width="6"/>`);

  H.schluessel = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="5" fill="#e0b84a"/><circle cy="13" r="8" fill="none" stroke="#e0b84a" stroke-width="5"/><path d="M0 21 V46 M0 38 h9 M0 46 h9" stroke="#e0b84a" stroke-width="5" fill="none"/></g>`;
  /* ein Paar Stiefel (72 × 86) */
  H.stiefel = (c, sohle) => `<g>${[0, 30].map((x) => `<path d="M${x + 4} 4 H${x + 24} V56 Q${x + 40} 60 ${x + 40} 76 H${x + 4}Z" fill="${c}" ${S(3)}/><path d="M${x + 2} 76 H${x + 42} v7 H${x + 2}Z" fill="${sohle || '#1c1410'}" ${S(2)}/><path d="M${x + 5} 14 H${x + 23}" stroke="#fff" stroke-opacity=".4" stroke-width="4"/>`).join('')}</g>`;
  H.stiefelReihe = (x, y, s) => ['#5a3a22', '#7a2232', '#3a3a40', '#2f4f6e'].map((c, i) => `<g transform="translate(${x + i * 74 * s} ${y}) scale(${s})">${H.stiefel(c)}</g>`).join('');

  H.kaminzimmer = () => raum(`${wand()}${licht(1290, 640, 520)}
    ${fenster(70, 200, 250, 320, 'k1')}${sessel(40, 540, 230, 270, '#2f5a45')}${sessel(250, 560, 200, 250, '#7a2232')}
    ${uhr(480, 250, 42, '#7a4a24')}${uhr(600, 210, 34, '#c99a3b')}${uhr(700, 290, 46, '#4a2614')}${uhr(830, 220, 38, '#b4862a')}${uhr(960, 270, 36, '#7a4a24')}
    ${R(1090, 400, 410, 420, 'url(#hStein)')}${rep(6, (r) => rep(4, (i) => `<rect x="${1096 + i * 102 - (r % 2) * 40}" y="${406 + r * 68}" width="96" height="62" rx="8" fill="#6a6670" fill-opacity=".55" ${S(3)}/>`))}
    ${R(1070, 380, 450, 40, '#6b3e22')}<path d="M1180 820 V580 Q1295 500 1410 580 V820Z" fill="#140a06" ${S()}/>${feuer(1295, 812, 1)}<path d="M1225 806 l130 14 M1230 822 l130 -14" ${S(18)}/>
    <path d="M1215 380 V300 Q1290 210 1365 300 V380Z" fill="#8a4a24" ${S()}/>${uhr(1290, 318, 40)}
    ${tisch(470, 690, 600, 210)}<path d="M462 690 h616 l-10 50 q-150 -22 -300 0 t-296 0Z" fill="#f6efdc" ${S(4)}/>${H.kuchen(690, 610, 1)}
    ${[540, 940].map((x) => `<ellipse cx="${x}" cy="690" rx="46" ry="11" fill="#fbf8f0" ${S(3)}/>`).join('')}${[620, 1010].map((x) => `<path d="M${x - 14} 636 h28 q0 30 -14 30 q-14 0 -14 -30Z M${x} 666 v22 M${x - 12} 690 h24" fill="#cfe6ee" fill-opacity=".7" ${S(3)}/>`).join('')}
    <g transform="translate(1160 830)"><path d="M0 40 Q60 -14 130 4 Q210 -10 250 40Z" fill="#6a6468" ${S(4)}/><path d="M50 24 l26 -20 14 18Z M130 26 l34 -16 6 22Z" fill="#f3e2bb" ${S(3)}/></g>`);
  /* Dreikönigskuchen (200 × 90) mit Papierkrone */
  H.kuchen = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="100" cy="76" rx="112" ry="16" fill="#c9ced4" ${S(4)}/>${[[34, 52], [66, 62], [134, 62], [166, 52], [150, 34], [50, 34], [100, 66], [100, 34]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="33" ry="25" fill="#d99a4a" ${S(4)}/><path d="M${a - 14} ${b - 11} q14 -8 26 0" stroke="#fbe6b8" stroke-width="6" fill="none"/>`).join('')}
    <path d="M62 24 L56 -26 L80 -4 L100 -34 L120 -4 L144 -26 L138 24Z" fill="#f1c84a" ${S(4)}/><circle cx="100" cy="8" r="6" fill="#c0303e"/></g>`;

  H.turmzimmer = () => raum(`${wand({ wand: 'url(#hStein)' })}${rep(8, (r) => rep(12, (i) => `<rect x="${i * 136 - (r % 2) * 68}" y="${66 + r * 74}" width="130" height="68" rx="8" fill="#5a5660" fill-opacity=".5" stroke="#2c1c14" stroke-opacity=".35" stroke-width="3"/>`))}
    ${A.zahnrad(500, 250, 92, 14, '#a87a2a')}${A.zahnrad(1010, 500, 80, 12, '#8a4a24')}${A.zahnrad(470, 470, 66, 11, '#c99a3b')}${A.zahnrad(1040, 170, 62, 10, '#c99a3b')}
    ${uhr(760, 340, 205, '#8a5a2c')}${licht(760, 340, 420)}
    ${[1090, 1150, 1210].map((x, i) => `<path d="M${x} 74 v${22 + i * 8}" ${S(5)}/><path d="M${x - 24} ${150 + i * 8} Q${x - 20} ${100 + i * 8} ${x} ${96 + i * 8} Q${x + 20} ${100 + i * 8} ${x + 24} ${150 + i * 8}Z" fill="#d4a937" ${S(4)}/><circle cx="${x}" cy="${156 + i * 8}" r="6" fill="${INK}"/>`).join('')}
    ${regal(60, 210, 240, 570, 5, 31)}${kiste(60, 760, 150, 130)}${kiste(220, 790, 120, 100, '#7a5a3a')}${kiste(110, 660, 110, 100, '#a87a44')}
    ${fenster(1080, 330, 110, 170, 't1')}${tuer(1240, 270, 220, 510, { c: '#4a2614' })}${R(1226, 380, 40, 26, '#8a939b', S(3))}${R(1226, 620, 40, 26, '#8a939b', S(3))}<path d="M1433 540 v34 M1433 560 h12" stroke="#e0b84a" stroke-width="7"/>
    ${sessel(660, 560, 210, 240, '#7a2232')}${tisch(520, 740, 480, 180)}
    <path d="M560 736 l70 -12 26 12Z M880 738 l60 -16 40 16Z" fill="#f6ead0" ${S(3)}/><circle cx="800" cy="722" r="17" fill="#cfe6ee" stroke="#c99a3b" stroke-width="6"/><path d="M812 734 l22 6" ${S(7)}/>${A.zahnrad(710, 726, 14, 8, '#c99a3b')}${kerze(540, 738, 40)}`);

  H.galerie = () => raum(`${wand()}${lampe(340, 210)}${lampe(720, 210)}${lampe(1500, 210)}
    ${fenster(50, 210, 190, 290, 'g1')}${R(0, 560, 330, 30, '#a86a38')}${rep(8, (i) => R(12 + i * 42, 590, 16, 170, '#8a5530', S(3)))}${R(0, 752, 330, 28, '#a86a38')}
    ${bild(390, 180, 260, 330, `<g transform="translate(-14 12) scale(.8)">${A.CHARS.melchior({})}</g><g transform="translate(66 62) scale(.5)"><path d="M10 140 C12 112 108 112 110 140Z" fill="#2f5a45"/><ellipse cx="60" cy="64" rx="25" ry="28" fill="#f3cba8"/><path d="M34 60 C30 30 90 30 86 60 C70 44 50 44 34 60Z" fill="#8a5a2c"/><circle cx="50" cy="64" r="3"/><circle cx="70" cy="64" r="3"/></g>`)}${R(470, 512, 100, 30, '#e9c66a', S(3))}<path d="M482 520 l70 14 M490 534 l60 -14 M500 518 l40 18" stroke="#6a4a12" stroke-width="3"/>
    ${bild(270, 270, 90, 120)}${bild(672, 300, 70, 100)}
    ${rep(5, (i) => tuer(770 + i * 150, 260, 126, 520, { nr: i + 1 }))}
    <path d="M330 1024 L520 800 H1400 L1536 960 V1024Z" fill="#8e2b3d" ${S()}/><path d="M390 1010 L544 816 H1386 L1520 980" fill="none" stroke="#e0b84a" stroke-width="6"/>`);

  H.bibliothek = () => raum(`${wand()}${regal(30, 90, 500, 690, 6, 11)}${regal(540, 90, 480, 690, 6, 53)}
    ${R(548, 424, 464, 118, '#2a1810', S(3))}${rep(8, (i) => `${R(566 + i * 54, 432, 46, 102, ['#b4372f', '#2f5a45', '#2c5a9a', '#c99a2e', '#5b2a6e', '#1f7a7a', '#8a4a24', '#444'][i], S(3))}<path d="M${572 + i * 54} 452 h34 M${572 + i * 54} 512 h34" stroke="#f1d27a" stroke-width="4"/>`)}
    <path d="M230 800 L330 80 M320 800 L420 80" ${S(20)}/><path d="M230 800 L330 80 M320 800 L420 80" stroke="#a86a38" stroke-width="12"/>${rep(9, (i) => `<path d="M${246 + i * 10.5} ${690 - i * 76} h92" stroke="#a86a38" stroke-width="12"/>`)}
    ${uhr(1240, 250, 66)}${licht(1240, 300, 300)}
    <path d="M1170 800 L1190 700 M1310 800 L1290 700 M1120 640 Q1240 760 1360 640" fill="none" ${S(14)}/><circle cx="1240" cy="590" r="104" fill="#4a7a9a" ${S()}/><path d="M1180 520 q40 -30 70 6 q-10 50 -50 40 q-34 -10 -20 -46Z M1260 590 q50 -20 66 20 q-20 60 -60 40 q-20 -30 -6 -60Z M1180 630 q30 -10 40 20 l-14 18 q-24 -12 -26 -38Z" fill="#c8a86a" ${S(3)}/>
    ${tisch(400, 730, 420, 170)}<path d="M560 726 v-60" ${S(9)}/><path d="M506 668 q54 -58 108 0Z" fill="#3f8a5a" ${S(4)}/>${licht(560, 700, 210)}<path d="M650 728 l60 -14 60 14 -60 6Z" fill="#f6ead0" ${S(3)}/>`);

  H.kueche = () => raum(`${wand({ wand: '#9a7a54' })}${licht(220, 620, 420)}
    ${fenster(470, 190, 220, 240, 'q1')}${R(60, 500, 330, 300, '#4a4a52')}${R(40, 480, 370, 34, '#2e2e34')}${R(100, 570, 190, 150, '#140a06')}${feuer(195, 716, 0.6)}<path d="M330 480 V70" stroke="#2c1c14" stroke-width="58"/><path d="M330 478 V70" stroke="#55555e" stroke-width="46"/>
    <path d="M100 480 q-6 -70 50 -70 q56 0 50 70Z" fill="url(#hKupfer)" ${S(4)}/><path d="M118 420 q32 -50 64 0" fill="none" ${S(6)}/>
    ${R(740, 150, 400, 14, '#3a2114', S(3))}${[790, 880, 975, 1070].map((x, i) => `<path d="M${x} 164 v30" ${S(5)}/><circle cx="${x}" cy="${240 - i * 4}" r="${46 - i * 5}" fill="url(#hKupfer)" ${S(4)}/>`).join('')}
    ${tisch(480, 690, 660, 180)}
    ${H.krug(560, 690, 1.3, '#7a9ab8')}${H.krug(680, 690, 1.02, '#c98a5a')}${H.krug(775, 690, 0.78, '#8aa878')}
    <g transform="translate(860 612)"><path d="M10 78 Q-6 30 34 20 H86 Q126 30 110 78Z" fill="#f3ead6" ${S(4)}/><path d="M112 40 Q146 40 138 6 M8 36 Q-28 30 -14 66" fill="none" ${S(8)}/><path d="M34 20 h52 l-8 -12 h-36Z" fill="#e0d3b4" ${S(3)}/><circle cx="60" cy="2" r="7" fill="#c99a3b" ${S(3)}/></g>
    <g transform="translate(1050 622)"><path d="M0 68 V26 q0 -8 8 -10 V4 h20 v12 q8 2 8 10 V68Z" fill="#7a3f1c" ${S(4)}/><path d="M6 -10 h24 v14 h-24Z" fill="#222" ${S(3)}/>${R(4, 36, 28, 20, '#f6ead0', S(2))}</g>
    ${[1210, 1270, 1330, 1395].map((x, i) => `<path d="M${x} 74 v34" ${S(4)}/><path d="M${x - 22} ${190 + i * 6} Q${x - 26} 120 ${x} 104 Q${x + 26} 120 ${x + 22} ${190 + i * 6}Z" fill="${['#6a8a4a', '#8a7a4a', '#5a7a5a', '#9a8ab0'][i]}" ${S(4)}/>`).join('')}
    ${R(1230, 330, 250, 460, '#6b3e22')}${rep(3, (i) => R(1250, 350 + i * 100, 210, 86, '#2a1810', S(3)) + rep(4, (k) => `<ellipse cx="${1276 + k * 52}" cy="${400 + i * 100}" rx="21" ry="28" fill="#fbf8f0" ${S(3)}/>`))}${R(1250, 660, 210, 110, '#7a4824', S(3))}`);
  H.krug = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0 Q-48 -52 -24 -84 H24 Q48 -52 34 0Z" fill="${c}" ${S(4)}/><path d="M38 -66 q30 6 24 32 q-6 20 -26 20" fill="none" ${S(8)}/><path d="M-26 -84 h52 l10 -10 h-70Z" fill="${c}" ${S(4)}/></g>`;

  H.wintergarten = () => raum(`${R(0, 0, 1536, 1024, '#2e2620', '')}${sturm(0, 0, 1536, 780, 'w1')}<rect width="1536" height="780" fill="#a8c4d8" fill-opacity=".16"/>
    ${rep(9, (i) => `<path d="M${i * 192} 0 V780" ${S(20)}/><path d="M${i * 192} 0 V780" stroke="#7a6a54" stroke-width="11"/>`)}${[180, 420].map((y) => `<path d="M0 ${y} H1536" ${S(16)}/><path d="M0 ${y} H1536" stroke="#7a6a54" stroke-width="8"/>`).join('')}
    ${R(0, 780, 1536, 244, '#8a6a54', '')}${rep(3, (r) => rep(10, (i) => R(i * 170 - (r % 2) * 85, 784 + r * 80, 166, 76, '#a07a5e', 'stroke="#5a4234" stroke-width="5"')))}
    ${H.palme(300, 800, 1.15)}${H.palme(60, 820, 0.7)}${H.farn(480, 820, 1)}${H.farn(170, 860, 1.1)}${H.farn(690, 800, 0.7)}
    ${sessel(560, 600, 210, 240, '#b8925a')}
    ${R(830, 250, 290, 540, '#6b3e22')}${rep(4, (i) => R(850 + i * 64, 270, 58, 500, '#855029', S(3)))}${AE.flag('gang_offen') ? `<path d="M866 790 V330 Q975 230 1084 330 V790Z" fill="#0c0604" ${S(8)}/><path d="M900 790 l20 -60 h110 l20 60 M930 730 l14 -50 h62 l14 50" fill="none" stroke="#7a5030" stroke-width="8"/>` : ''}
    ${kerze(AE.flag('gang_offen') ? 800 : 975, 800, 60)}
    ${R(1210, 380, 260, 400, 'url(#hKupfer)')}<path d="M1210 380 Q1340 270 1470 380Z" fill="url(#hKupfer)" ${S()}/>${uhrDruck(1340, 480)}<path d="M1270 330 V200 H1536 M1410 330 V130 H1120 V250" fill="none" ${S(30)}/><path d="M1270 330 V200 H1536 M1410 330 V130 H1120 V250" fill="none" stroke="#d08a4c" stroke-width="20"/>${R(1270, 640, 140, 100, '#140a06')}${feuer(1340, 738, 0.45)}${rep(6, (i) => `<circle cx="${1226 + i * 46}" cy="590" r="6" fill="#5a2c12"/>`)}`);
  const uhrDruck = (x, y) => `<circle cx="${x}" cy="${y}" r="52" fill="#f3ead6" stroke="#c99a3b" stroke-width="10"/><circle cx="${x}" cy="${y}" r="58" fill="none" ${S(4)}/><path d="M${x} ${y} L${x + 28} ${y - 24}" stroke="#b4372f" stroke-width="7" stroke-linecap="round"/>`;
  H.palme = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 -60 Q-34 -260 -4 -420 H16 Q-4 -260 18 -60Z" fill="#8a6038" ${S(4)}/>${rep(8, (i) => `<path d="M-20 ${-90 - i * 42} l36 -10" ${S(3)}/>`)}${[-160, -130, -100, -70, -40, -15, 15, 195].map((a) => `<path transform="translate(4 -420) rotate(${a})" d="M0 0 Q90 -70 210 -6 Q120 -20 0 14Z" fill="#3f7a4a" ${S(3)}/>`).join('')}<path d="M-64 -70 H64 L46 20 H-46Z" fill="#b8623a" ${S(5)}/><path d="M-72 -92 H72 V-66 H-72Z" fill="#c9764c" ${S(4)}/></g>`;
  H.farn = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[-150, -125, -100, -80, -55, -30].map((a, i) => `<path transform="rotate(${a})" d="M0 0 Q70 -30 ${140 + (i % 2) * 30} 0 Q70 16 0 10Z" fill="${i % 2 ? '#4f8a50' : '#2f6a42'}" ${S(3)}/>`).join('')}</g>`;

  H.geheimgang = () => raum(`${R(0, 0, 1536, 1024, '#1c120c', '')}${rep(10, (i) => R(i * 160, 0, 26, 1024, '#4a3020', S(4)))}${rep(5, (i) => `<path d="M0 ${120 + i * 200} L1536 ${60 + i * 200}" stroke="#3a2416" stroke-width="22"/>`)}
    ${licht(700, 560, 640)}
    <path d="M520 940 L640 90 H900 L1010 940Z" fill="#120a06" ${S()}/>${rep(13, (i) => { const y = 930 - i * 62, w = 470 - i * 17; return R(765 - w / 2, y - 30, w, 30, i % 2 ? '#7a5030' : '#6b4426', S(4)); })}
    <path d="M80 880 V480 Q230 360 380 480 V880Z" fill="#050302" ${S(8)}/>
    <path d="M0 0 L260 0 Q180 60 160 160 Q90 120 0 220Z M0 0 L190 190 M0 0 L230 90 M0 0 L80 210 M70 0 Q60 60 0 80 M150 0 Q120 110 0 150" fill="none" stroke="#cfc6b8" stroke-opacity=".5" stroke-width="3"/>
    ${R(1040, 210, 460, 330, '#3a2416')}${A.zahnrad(1100, 380, 36, 9, '#c99a3b')}${A.zahnrad(1188, 380, 44, 11, '#a86a38')}${A.zahnrad(1274, 380, 34, 9, '#c99a3b')}${A.zahnrad(1356, 380, 40, 10, '#a86a38')}${A.zahnrad(1448, 380, 46, 13, '#e0b84a')}<path d="M1100 380 V470 h-34" fill="none" ${S(10)}/><circle cx="1060" cy="470" r="13" fill="#b4372f" ${S(4)}/>
    ${kerze(470, 940, 80)}<path d="M700 0 L560 1024 H900 L800 0Z" fill="#ffe7a0" opacity=".07"/>`);

  H.werkstatt = () => raum(`${R(0, 0, 1536, 780, 'url(#hStein)', '')}${rep(9, (r) => rep(11, (i) => `<rect x="${i * 150 - (r % 2) * 75}" y="${10 + r * 86}" width="142" height="78" rx="10" fill="#5e5a64" fill-opacity=".5" stroke="#2c1c14" stroke-opacity=".35" stroke-width="3"/>`))}<path d="M0 260 Q380 -60 768 90 Q1160 -60 1536 260 V0 H0Z" fill="#3a363e" ${S(6)}/>
    ${R(0, 780, 1536, 244, 'url(#hBoden)', '')}<path d="M0 780 H1536" ${S(6)}/>${licht(330, 500, 460)}
    ${tisch(70, 650, 600, 240, '#7a5030')}${A.zahnrad(130, 610, 30, 9)}${A.zahnrad(188, 628, 20, 8, '#a86a38')}
    <g transform="translate(96 520)"><path d="M10 40 Q0 10 34 8 Q64 8 60 40 L84 34 L58 54 Q40 64 20 54Z" fill="#4a8a9a" ${S(4)}/><circle cx="30" cy="22" r="4" fill="#111"/><path d="M10 24 l-14 6 14 5Z" fill="#e0b84a" ${S(2)}/><path d="M34 58 v24" ${S(5)}/></g>
    <g transform="translate(300 640)"><path d="M0 8 V-90 L60 -150" fill="none" ${S(10)}/><path d="M36 -190 L104 -150 L70 -104Z" fill="#c99a3b" ${S(4)}/>${licht(92, -128, 110)}${[[-60, -60], [-96, -20], [120, -40]].map(([x, y]) => `<path d="M${x} ${y} l34 -34" stroke="#cfe6ee" stroke-width="11"/><path d="M${x + 17} ${y - 17} V6" ${S(4)}/>`).join('')}</g>
    <g transform="translate(500 640)">${R(-20, -50, 150, 58, '#6b3e22', S(4))}<ellipse cx="54" cy="-52" rx="62" ry="13" fill="#1c1a20" ${S(3)}/><path d="M96 -56 Q130 -110 90 -150" fill="none" ${S(9)}/><path d="M92 -146 L20 -240 Q86 -272 150 -214Z" fill="#e0b84a" ${S(5)}/></g>
    ${R(720, 320, 170, 170, '#6a7078')}${R(738, 338, 134, 134, '#8a939b', S(4))}<circle cx="805" cy="405" r="32" fill="#4a5058" ${S(4)}/><path d="M805 380 v50 M780 405 h50" stroke="#c9ced4" stroke-width="6"/>
    ${[[930, 250, -4], [1010, 236, 3], [962, 340, 2]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${R(x, y, 74, 84, '#f3ead6', S(3))}${R(x + 8, y + 8, 58, 52, '#8a7a64', S(2))}<circle cx="${x + 28}" cy="${y + 30}" r="9" fill="#e8d8c0"/><circle cx="${x + 48}" cy="${y + 34}" r="7" fill="#e8d8c0"/></g>`).join('')}
    ${AE.flag('kisten_weg') ? H.kellertuer(1130, 330) : ''}
    ${AE.flag('kisten_weg') ? kiste(1000, 700, 130, 120) + kiste(1410, 690, 126, 130, '#7a5a3a') : kiste(1100, 620, 200, 200) + kiste(1300, 660, 180, 160, '#7a5a3a') + kiste(1130, 450, 170, 170, '#a87a44') + kiste(1300, 500, 160, 160) + kiste(1200, 330, 150, 130, '#8a6a44')}`);
  /* Tür mit Zifferblatt; die Kurbel steckt erst später drin */
  H.kellertuer = (x, y) => `<g transform="translate(${x} ${y})">${R(0, 0, 270, 470, '#8a5a2c', S(8))}${R(20, 20, 230, 430, '#6b3e22')}${AE.solved('R29') ? `<rect x="24" y="24" width="222" height="422" fill="#ffd98a"/>${licht(135, 230, 260)}<path d="M24 24 L90 54 V420 L24 446Z" fill="#6b3e22" ${S(5)}/>` : `${uhr(135, 150, 78, '#c99a3b')}<circle cx="135" cy="330" r="20" fill="#140a06" ${S(5)}/>${AE.flag('kurbel_drin') ? `<path d="M135 330 h58 v44" fill="none" ${S(18)}/><path d="M135 330 h58 v44" fill="none" stroke="#8a939b" stroke-width="10"/><circle cx="193" cy="380" r="12" fill="#b4372f" ${S(4)}/>` : ''}<g fill="#b4232e"><circle cx="112" cy="376" r="7"/><circle cx="124" cy="392" r="5"/></g>`}</g>`;

  H.vorplatz = () => raum(`${sturm(0, 0, 1536, 800, 'v1')}<circle cx="260" cy="130" r="58" fill="#f6efd0"/><circle cx="260" cy="130" r="130" fill="#f6efd0" opacity=".14"/>
    <path d="M0 640 L180 380 L330 560 L520 330 L700 620 L1536 520 V800 H0Z" fill="#5a6ea2" ${S(3)}/>
    ${R(640, 360, 640, 380, '#5a3520')}<path d="M590 370 L960 150 L1330 370Z" fill="#3a2114" ${S(6)}/><path d="M590 370 L960 150 L1330 370 L1290 372 L960 190 L640 372Z" fill="#f2f6fc" ${S(3)}/>
    ${R(1090, 110, 180, 400, '#6b3e22')}<path d="M1066 116 L1180 -30 L1294 116Z" fill="#3a2114" ${S(6)}/><path d="M1066 116 L1180 -30 L1294 116 L1262 116 L1180 14 L1100 116Z" fill="#f2f6fc" ${S(3)}/>${uhr(1180, 210, 56, '#b4862a')}${licht(1180, 210, 170)}
    ${[[700, 430], [820, 430], [940, 430], [700, 580], [940, 580]].map(([x, y]) => `${licht(x + 35, y + 45, 110)}${R(x, y, 70, 90, '#ffcf6a')}<path d="M${x + 35} ${y} v90 M${x} ${y + 45} h70" ${S(4)}/>`).join('')}${tuer(820, 570, 90, 170)}
    ${[[40, 760, 1.2], [470, 720, 0.8], [1470, 780, 1.4], [1370, 720, 0.8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -300 L70 -180 H40 L96 -80 H54 L120 20 H-120 L-54 -80 H-96 L-40 -180 H-70Z" fill="#1e3a34" ${S(4)}/><path d="M0 -300 L70 -180 Q20 -210 -70 -180Z M40 -180 L96 -80 Q20 -120 -96 -80 L-40 -180 Q0 -190 40 -180Z" fill="#e8f0fa" opacity=".85"/></g>`).join('')}
    <path d="M0 760 Q400 700 768 744 T1536 740 V1024 H0Z" fill="#dfe8f6" ${S(4)}/><path d="M0 860 Q500 800 900 860 T1536 850 V1024 H0Z" fill="#f4f8fe"/>
    ${H.schneemann(280, 900, 1)}
    ${rep(7, (i) => `<g transform="translate(${880 - i * 62} ${790 + i * 28 + (i % 2) * 18}) rotate(-58) scale(${0.8 + i * 0.06})"><path d="M0 0 C22 -4 28 16 26 34 C24 48 6 48 4 32 C0 18 -8 4 0 0Z" fill="#9ab0d2" stroke="#6a80a8" stroke-width="3"/></g>`)}
    <path d="M1330 800 V430" ${S(18)}/><path d="M1330 800 V430" stroke="#3a3a42" stroke-width="10"/>${licht(1330, 400, 230)}<path d="M1296 440 L1308 360 H1352 L1364 440Z" fill="#ffe08a" ${S(5)}/><path d="M1300 360 L1330 326 L1360 360Z" fill="#2e2e34" ${S(4)}/>`);
  H.schneemann = (x, y, s, ohneArm) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="150" ry="30" fill="#b8c8e0"/><circle cx="0" cy="-90" r="118" fill="#fbfdff" ${S()}/><circle cx="0" cy="-262" r="84" fill="#fbfdff" ${S()}/><circle cx="0" cy="-392" r="62" fill="#fbfdff" ${S()}/>
    <path d="M-70 -430 H70 V-446 H42 V-520 H-42 V-446 H-70Z" fill="#2a2a32" ${S()}/><path d="M-42 -460 H42" stroke="#8e2b3d" stroke-width="14"/><path d="M-60 -344 Q0 -310 60 -344 L66 -322 Q0 -286 -66 -322Z M34 -318 l14 70 h28 l-14 -78Z" fill="#b4372f" ${S(4)}/>
    <circle cx="-20" cy="-404" r="7" fill="${INK}"/><circle cx="20" cy="-404" r="7" fill="${INK}"/><path d="M0 -390 L54 -378 L0 -374Z" fill="#e8843a" ${S(3)}/><path d="M-24 -358 Q0 -346 24 -358" fill="none" ${S(5)}/>${[-290, -256, -222].map((q) => `<circle cx="0" cy="${q}" r="7" fill="${INK}"/>`).join('')}
    <path d="M78 -270 L172 -340 M140 -316 l26 6 M148 -322 l4 -28" fill="none" ${S(9)}/>${AE.flag('kurbel_weg') || ohneArm ? '' : `<path d="M-78 -270 L-150 -300 V-370 h-34" fill="none" ${S(18)}/><path d="M-78 -270 L-150 -300 V-370 h-34" fill="none" stroke="#5a626c" stroke-width="10"/><circle cx="-190" cy="-370" r="12" fill="#5a626c" ${S(4)}/>`}</g>`;

  H.uhrenkammer = () => raum(`${R(0, 0, 1536, 1024, '#2a1a14', '')}<path d="M0 420 Q768 -260 1536 420 V0 H0Z" fill="#141c3c" ${S(6)}/>${(() => { const r = A.rng(77); return rep(40, () => { const x = 200 + r() * 1140, y = 14 + r() * 180; return `<path d="M${x.toFixed(0)} ${(y - 9).toFixed(0)} l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3Z" fill="#f1d27a"/>`; }); })()}
    ${A.zahnrad(150, 420, 130, 18, '#a87a2a', 26)}${A.zahnrad(350, 300, 92, 14, '#8a4a24', -19)}${A.zahnrad(1390, 420, 136, 18, '#a87a2a', -27)}${A.zahnrad(1190, 290, 90, 14, '#c99a3b', 18)}${A.zahnrad(120, 690, 80, 12, '#c99a3b', -16)}${A.zahnrad(1420, 700, 76, 12, '#8a4a24', 16)}${A.zahnrad(768, 190, 84, 13, '#e0b84a', 20)}
    ${uhr(520, 330, 56)}${uhr(1010, 320, 52)}${uhr(420, 560, 44, '#8a4a24')}${uhr(1130, 550, 46, '#8a4a24')}
    ${[620, 920].map((x, i) => `<g class="pendel" style="transform-origin:${x}px 120px;animation-delay:-${i * 0.9}s"><path d="M${x} 120 V430" stroke="#e0b84a" stroke-width="7"/><circle cx="${x}" cy="440" r="30" fill="#e9c66a" ${S(4)}/></g>`).join('')}
    ${R(0, 800, 1536, 224, 'url(#hBoden)', '')}<path d="M0 800 H1536" ${S(6)}/><ellipse cx="768" cy="900" rx="430" ry="80" fill="#8e2b3d" ${S()}/><ellipse cx="768" cy="900" rx="394" ry="66" fill="none" stroke="#e0b84a" stroke-width="6"/>${licht(768, 600, 560)}
    ${sessel(590, 420, 360, 470, '#a2283a')}${tisch(1090, 720, 210, 150)}${kerze(1240, 718, 50)}<path d="M1110 716 l70 -12 22 12Z" fill="#f6ead0" ${S(3)}/>
    <path d="M1360 1000 V640 Q1430 580 1500 640 V1000Z" fill="#1a0e08" ${S()}/>`);

  /* ---------- Zeiger auf den Uhren der Räume ----------
     Zwölf Uhren gehen genau (Zeit je Kapitel), die dreizehnte steht seit Mitternacht auf zwölf. */
  const ZEIT = { 1: [0, 50], 2: [1, 12], 3: [1, 34], 4: [2, 30], 5: [3, 20] };
  A.zeit = () => (AE.state && ZEIT[AE.state.chapter]) || ZEIT[1];
  A.zeiger = (liste) => () => liste.map(([x, y, r, steht]) => { const [h, m] = steht || A.zeit(); return A.clockHands(x, y, r, h, m); }).join('');

  /* ---------- Symbole für den Hausplan (46 × 22) ---------- */
  const ic = (p) => `<svg viewBox="0 0 46 22"><g fill="none" stroke="#f1d27a" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${p}</g></svg>`;
  const ICON = {
    turm: ic('<path d="M17 21 V9 L23 2 L29 9 V21Z"/><circle cx="23" cy="12" r="3"/>'),
    galerie: ic('<path d="M10 21 V6 H18 V21 M19 21 V6 H27 V21 M28 21 V6 H36 V21"/><path d="M16 14 v.5 M25 14 v.5 M34 14 v.5"/>'),
    bibliothek: ic('<path d="M12 20 V4 H17 V20Z M17 20 V7 H22 V20Z M23 20 L26 5 L31 6 L28 21Z"/>'),
    halle: ic('<path d="M15 21 V8 Q23 0 31 8 V21Z M8 21 H38"/><circle cx="28" cy="14" r=".8"/>'),
    kamin: ic('<path d="M10 21 V5 H36 V21 M15 21 V11 H31 V21"/><path d="M23 20 q-5 -3 0 -8 q5 5 0 8Z" fill="#ffb040"/>'),
    kueche: ic('<path d="M14 9 H30 V17 Q30 20 27 20 H17 Q14 20 14 17Z M30 11 H37 M18 6 q2 -2 0 -4 M24 6 q2 -2 0 -4"/>'),
    winter: ic('<path d="M23 21 V9 M23 9 Q16 2 10 8 M23 9 Q30 2 36 8 M23 9 Q15 8 12 15 M23 9 Q31 8 34 15 M18 21 H28"/>'),
    gang: ic('<path d="M10 21 H16 V16 H22 V11 H28 V6 H34 V2"/>'),
    werkstatt: ic('<circle cx="19" cy="11" r="5"/><path d="M19 3 V5 M19 17 V19 M11 11 H13 M25 11 H27 M13.5 5.5 L15 7 M23 15 L24.5 16.5 M24.5 5.5 L23 7 M15 15 L13.5 16.5"/><path d="M31 20 L37 6"/>'),
    kammer: ic('<circle cx="23" cy="11" r="8.5"/><path d="M23 11 V5 M23 11 L27 13"/>'),
    draussen: ic('<path d="M23 2 V20 M14.5 6.5 L31.5 15.5 M31.5 6.5 L14.5 15.5"/>')
  };
  A.roomIcon = (id) => ICON[id] || ICON.halle;
})();
;
/* Haus der dreizehn Uhren – Zeichnungen für die Rätsel (bleiben auch mit gemalten Bildern im Spiel) */
(function () {
  const A = AE.Art, H = A.haus, Z = A.raetsel = {}, INK = '#2c1c14';
  const S = (w) => `stroke="${INK}" stroke-width="${w || 2.4}" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = (w, h, html) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${html}</svg>`;
  const R = (x, y, w, h, f, e) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e === undefined ? S() : e}/>`;
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const T = (x, y, t, s, c, e) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="${s}" fill="${c || INK}" ${e || ''}>${t}</text>`;

  /* R01 – Standuhr, zwölf Pausen zwischen dreizehn Schlägen */
  Z.schlaege = () => svg(300, 130, `${R(0, 0, 300, 130, '#5a3a24', '')}${A.clock(52, 62, 38, 12, 0)}
    ${rep(4, (i) => `<g transform="translate(${122 + i * 52} 42)"><path d="M-15 16 Q-13 -14 0 -16 Q13 -14 15 16Z" fill="#e0b84a" ${S()}/><circle cy="20" r="4" fill="${INK}"/></g>`)}
    ${rep(3, (i) => `<path d="M${130 + i * 52} 78 q18 16 36 0" fill="none" stroke="#f1d27a" stroke-width="3"/>${T(148 + i * 52, 106, '2 s', 15, '#fff3d6')}`)}${T(291, 84, '…', 18, '#fff3d6')}`);

  /* R02 – die Halle vorher und jetzt (300 × 220) */
  Z.halle = (jetzt) => svg(300, 220, `${R(0, 0, 300, 220, '#7d5232', '')}${rep(13, (i) => `<path d="M${i * 25} 0 V150" stroke="${INK}" stroke-opacity=".22" stroke-width="1.5"/>`)}${R(0, 150, 300, 70, '#5a3720', '')}<path d="M0 150 H300" ${S(3)}/>
    ${R(14, 34, 50, 116, '#4a2614')}${R(23, 44, 32, 36, '#1d2a50', S(2))}<circle cx="57" cy="95" r="3" fill="#e0b84a"/>
    ${jetzt ? '' : `<g transform="translate(83 128)"><path d="M-9 -20 q9 -13 18 0" fill="none" ${S(2.5)}/><path d="M-10 -18 H10 L13 20 H-13Z" fill="#ffe08a" ${S()}/><path d="M-12 -18 H12 M-14 20 H14 M0 -18 V20" ${S(2.5)}/></g>`}
    <g transform="translate(140 62) rotate(${jetzt ? -13 : 0})">${R(-28, -30, 56, 60, '#c99a3b')}${R(-21, -23, 42, 46, '#a9c4dc', S(1.6))}<path d="M-21 14 L-6 -10 L4 4 L12 -6 L21 12 V23 H-21Z" fill="#5a6ea2"/></g>
    ${R(188, 30, 88, 58, '#6b3e22')}${rep(2, (r) => rep(4, (i) => (jetzt && r === 0 && i === 2 ? `<circle cx="${201 + i * 21}" cy="40" r="2" fill="#e0b84a"/>` : `<g transform="translate(${201 + i * 21} ${40 + r * 25}) scale(.42)">${H.schluessel(0, 0, 1)}</g>`)))}
    ${R(238, 108, 32, 44, '#8a5a2c')}<path d="M247 108 V84 q0 -9 8 -9" fill="none" ${S(3.6)}/>${jetzt ? '' : '<path d="M260 108 V74 q0 -8 9 -8" fill="none" stroke="#e0b84a" stroke-width="4" stroke-linecap="round"/>'}
    <path d="M70 212 L98 164 H220 L246 212Z" fill="#8e2b3d" ${S()}/><path d="M84 207 L104 169 H214 L234 207Z" fill="none" stroke="#e0b84a" stroke-width="2"/>${jetzt ? `<path d="M246 212 L214 212 L236 192Z" fill="#5a3720"/><path d="M214 212 L236 192 L206 186Z" fill="#c98a90" ${S()}/>` : ''}
    <path d="M176 150 V104 h-9 M176 118 h9" fill="none" ${S(4)}/><path d="M160 104 q-5 24 4 30 l12 -2 V104Z" fill="#2f5a45" ${S()}/>`);

  /* R03 – ein Kuchenstück mit Zettel */
  Z.kuchenstueck = (b, satz) => svg(120, 104, `<ellipse cx="60" cy="86" rx="52" ry="12" fill="#c9ced4" ${S()}/><ellipse cx="60" cy="58" rx="44" ry="30" fill="#d99a4a" ${S()}/><path d="M28 48 q30 -22 62 -2" fill="none" stroke="#fbe6b8" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="60" r="15" fill="#f6ead0" ${S(2)}/>${T(60, 67, b, 20)}`) + `<span style="display:none">${satz || ''}</span>`;

  /* R04 – Stiefelpaar auf dem Gestell */
  Z.stiefel = (i) => svg(90, 96, `${H.stiefel(['#5a3a22', '#7a2232', '#3a3a40', '#2f4f6e'][i]).replace('<g>', '<g transform="translate(10 6)">')}`);

  /* R05 – vier gemalte Uhren über dem Schloss */
  Z.vierUhren = () => svg(320, 92, `${R(0, 0, 320, 92, '#6a6670')}${[[1, 30], [3, 0], [4, 30]].map(([h, m], i) => A.clock(42 + i * 79, 46, 30, h, m)).join('')}
    <circle cx="279" cy="46" r="35" fill="#c99a3b" ${S()}/><circle cx="279" cy="46" r="30" fill="#f8efd6" ${S(1.6)}/>${T(279, 58, '?', 34, '#b4372f')}`);

  /* R06 – Zimmertür */
  Z.zimmer = (n) => svg(60, 44, `${R(14, 2, 32, 42, '#74421f')}${R(22, 8, 16, 13, '#e9c66a', S(1.4))}${T(30, 19, n, 12)}<circle cx="41" cy="28" r="2" fill="#e0b84a"/>`);

  /* R07 – Familienporträt (300 × 300), Messingschild unten in der Mitte */
  Z.portraet = () => `<rect width="300" height="300" fill="#c99a3b"/><rect x="10" y="10" width="280" height="280" fill="#4a3a34" stroke="${INK}" stroke-width="3"/>
    <path d="M10 60 Q80 20 150 50 T290 40 V200 H10Z" fill="#6a5a44"/><circle cx="222" cy="72" r="30" fill="#f8efd6" stroke="${INK}" stroke-width="3"/><path d="M222 72 V50 M222 72 L236 80" stroke="${INK}" stroke-width="3"/>
    <svg x="22" y="38" width="190" height="222" viewBox="0 0 120 140">${A.bust('melchior', {})}</svg>
    <g transform="translate(160 118) scale(.98)"><path d="M12 146 C14 114 28 102 60 100 C92 102 106 114 108 146Z" fill="#2f5a45" ${S()}/><path d="M46 101 L60 120 L74 101Z" fill="#f5f1e6" ${S(1.6)}/><path d="M51 86 V100 C56 104 64 104 69 100 V86Z" fill="#f3cba8" ${S()}/>${A.ear(36, '#f3cba8')}${A.ear(84, '#f3cba8')}<ellipse cx="60" cy="62" rx="24" ry="27" fill="#f3cba8" ${S()}/>
      <path d="M35 60 C28 34 44 24 62 26 C82 26 92 42 85 60 C82 48 74 44 66 46 C56 50 42 46 35 60Z" fill="#8a5a2c" ${S()}/><circle cx="51" cy="63" r="2.8" fill="#3f6a9a"/><circle cx="69" cy="63" r="2.8" fill="#3f6a9a"/><path d="M52 76 Q60 82 68 76" fill="none" stroke="#8c3c30" stroke-width="2.2" stroke-linecap="round"/>${A.blush()}</g>
    <path d="M150 208 a11 11 0 1 1 1 0" fill="#e9c66a" ${S()}/><circle cx="150" cy="197" r="7" fill="#fbf7ea" stroke="${INK}" stroke-width="1.4"/>
    <rect x="106" y="252" width="88" height="34" rx="3" fill="#e9c66a" ${S(2)}/>${T(150, 267, 'Melchior und', 11)}<path d="M114 276 l70 4 M118 281 l60 -9 M126 272 l46 11 M116 273 l40 8" stroke="#5a3c10" stroke-width="2.4"/>`;

  /* R11 – halb verbrannter Brief (300 × 200, sechs Teile) */
  Z.brief = () => `<rect width="300" height="200" fill="#2a1c14"/><path d="M8 6 L70 4 L140 8 L214 4 L292 9 L295 70 L287 92 L294 128 L280 150 L286 172 L262 196 L236 184 L206 197 L170 186 L140 196 L96 188 L58 197 L26 186 L6 193 L10 120 L4 64Z" fill="#8a5a2c"/>
    <path d="M14 11 L70 9 L140 13 L214 9 L286 14 L288 68 L280 92 L286 126 L272 148 L276 168 L258 187 L236 176 L206 188 L170 178 L140 187 L96 180 L58 188 L28 178 L13 184 L16 120 L10 64Z" fill="#f3e4bf"/>
    <g font-family="Georgia" font-style="italic" font-size="17" fill="#2a2a4a"><text x="22" y="40">Lieber Herr der Uhren</text><text x="22" y="68">Dein Spiel um Mitternacht macht</text><text x="22" y="96">mir Angst. Denk an dein Herz.</text><text x="22" y="126">Bitte hör auf damit, bevor</text><text x="22" y="154">etwas passiert.</text><text x="214" y="160" font-size="38">M.</text></g>`;

  /* R12 – die Kerze früher und jetzt */
  Z.kerze = () => svg(300, 170, `${R(0, 0, 300, 170, '#efe0bf')}${[[70, 120, '20 cm'], [200, 72, '12 cm']].map(([x, h, t], i) => `${i ? `<circle cx="${x}" cy="${148 - h}" r="34" fill="#ffd45a" opacity=".5"/>` : ''}${R(x - 13, 150 - h, 26, h, '#fffdf4')}<ellipse cx="${x}" cy="152" rx="32" ry="8" fill="#c99a3b" ${S()}/><path d="M${x} ${150 - h} v-7" ${S()}/>${i ? `<path d="M${x} ${118 - h} q10 16 0 25 q-10 -9 0 -25Z" fill="#ffb02a" stroke="#e0701a" stroke-width="2"/>` : ''}<path d="M${x + 34} ${150 - h} V150 M${x + 29} ${150 - h} h10 M${x + 29} 150 h10" stroke="#b4372f" stroke-width="2.5"/><text x="${x + 42}" y="${154 - h / 2}" font-family="Georgia" font-weight="bold" font-size="17" fill="#b4372f">${t}</text>`).join('')}${T(118, 24, 'neu', 16)}${T(250, 24, 'um 01:30', 16)}`);

  /* R13 – Dschungel aus Glas (500 × 420) */
  const blatt = (x, y, l, a, c) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0 Q${l * 0.5} ${-l * 0.26} ${l} 0 Q${l * 0.5} ${l * 0.2} 0 0Z" fill="${c}" stroke="#1c3a26" stroke-width="2"/>`;
  const busch = (x, y, l, seed) => { const r = A.rng(seed); return rep(13, (i) => blatt(x, y, l * (0.7 + r() * 0.5), -170 + i * 13.3 + r() * 6, ['#2f6a42', '#3f7a4a', '#4f8a50', '#5b9a5a'][Math.floor(r() * 4)])); };
  const topf = (x, y, w, h, c) => `<path d="M${x - w / 2} ${y} H${x + w / 2} L${x + w * 0.36} ${y + h} H${x - w * 0.36}Z" fill="${c}" ${S()}/>${R(x - w * 0.56, y - 12, w * 1.12, 16, c)}`;
  Z.dschungel = () => svg(500, 420, `${R(0, 0, 500, 420, '#22344e', '')}${rep(6, (i) => `<path d="M${i * 100} 0 V300" stroke="#7a6a54" stroke-width="7"/>`)}<path d="M0 90 H500 M0 200 H500" stroke="#7a6a54" stroke-width="6"/>${(() => { const r = A.rng(8); return rep(60, () => `<circle cx="${(r() * 500).toFixed(0)}" cy="${(r() * 280).toFixed(0)}" r="${(1 + r() * 2.4).toFixed(1)}" fill="#fff" fill-opacity=".6"/>`); })()}
    ${R(0, 300, 500, 120, '#8a6a54', '')}${rep(3, (r) => rep(8, (i) => R(i * 72 - (r % 2) * 36, 302 + r * 40, 69, 37, '#a07a5e', 'stroke="#5a4234" stroke-width="2.5"')))}
    <path d="M118 300 Q104 190 122 96 H136 Q122 190 140 300Z" fill="#8a6038" ${S()}/>${[-165, -138, -110, -82, -55, -28, -5, 18, 170].map((a, i) => blatt(129, 98, 92 + (i % 3) * 12, a, i % 2 ? '#3f7a4a' : '#5b9a5a')).join('')}${topf(130, 296, 122, 82, '#b8623a')}
    <g transform="translate(140 290)"><circle cx="-13" cy="0" r="9" fill="#dff0f6" fill-opacity=".8" stroke="#c99a3b" stroke-width="3"/><circle cx="11" cy="0" r="9" fill="#dff0f6" fill-opacity=".8" stroke="#c99a3b" stroke-width="3"/><path d="M-4 -1 q3 -4 6 0 M20 -2 l12 -6" stroke="#c99a3b" stroke-width="3" fill="none"/></g>
    ${busch(300, 330, 96, 21)}${topf(300, 330, 90, 60, '#c9764c')}${busch(438, 300, 100, 5)}${topf(440, 298, 96, 74, '#8a5a78')}
    <g transform="translate(336 262)"><ellipse rx="17" ry="12" fill="#4f9a48" ${S(2)}/><circle cx="-8" cy="-11" r="6" fill="#4f9a48" ${S(2)}/><circle cx="8" cy="-11" r="6" fill="#4f9a48" ${S(2)}/><circle cx="-8" cy="-11" r="2.4"/><circle cx="8" cy="-11" r="2.4"/><path d="M-9 2 q9 7 18 0" fill="none" ${S(1.8)}/></g>
    <g transform="translate(232 196) rotate(16)"><path d="M-9 26 V-2 q0 -7 5 -11 V-26 h8 v13 q5 4 5 11 V26Z" fill="#3f8a55" fill-opacity=".9" ${S(2)}/><path d="M-5 2 v16" stroke="#c8f0d0" stroke-width="3"/></g>
    <g transform="translate(406 218) rotate(-24)"><path d="M-14 22 V-2 q0 -9 4 -9 q4 0 4 7 V-18 q0 -6 4 -6 q4 0 4 6 V-20 q0 -6 4 -6 q4 0 4 6 V-14 q0 -6 4 -6 q4 0 4 6 V22Z" fill="#4a7a3e" ${S(2)}/><path d="M-14 16 H18" stroke="#c9e0a8" stroke-width="4"/></g>
    <g transform="translate(48 372)"><path d="M-20 -14 H18 L14 20 H-16Z" fill="#8fa8b8" ${S()}/><path d="M16 -4 L38 -22 l6 7 M-19 -8 q-20 8 -6 24" fill="none" ${S(5)}/><path d="M-14 -14 q14 -16 26 0" fill="none" ${S(4)}/></g>
    <g transform="translate(214 392) rotate(-30)"><path d="M-4 0 L30 -9 M-4 0 L30 9" stroke="#c9ced4" stroke-width="6" stroke-linecap="round"/><circle cx="-14" cy="-8" r="8" fill="none" stroke="#b4372f" stroke-width="5"/><circle cx="-14" cy="8" r="8" fill="none" stroke="#b4372f" stroke-width="5"/></g>
    <g transform="translate(470 60) rotate(24)">${H.schluessel(0, -14, 0.9)}</g>
    <g transform="translate(372 390)"><path d="M-16 -12 H16 q0 24 -16 24 q-16 0 -16 -24Z" fill="#fbf8f0" ${S(2)}/><path d="M16 -8 q12 0 8 10 q-3 6 -11 6" fill="none" ${S(3)}/><ellipse cy="14" rx="22" ry="4" fill="#fbf8f0" ${S(2)}/><path d="M-14 -4 H14" stroke="#b4372f" stroke-width="3"/></g>
    <g class="star"><ellipse cx="264" cy="296" rx="4" ry="6" fill="#ffe27a"/><ellipse cx="280" cy="296" rx="4" ry="6" fill="#ffe27a"/><path d="M264 291 v10 M280 291 v10" stroke="#111" stroke-width="2"/></g>`);
  Z.dschungelDinge = [
    { id: 'brille', label: 'Brille', x: 142, y: 290, r: 26 }, { id: 'frosch', label: 'Frosch', x: 336, y: 258, r: 24 },
    { id: 'flasche', label: 'Flasche', x: 232, y: 196, r: 28 }, { id: 'handschuh', label: 'Handschuh', x: 406, y: 214, r: 27 },
    { id: 'kanne', label: 'Giesskanne', x: 48, y: 370, r: 34 }, { id: 'schere', label: 'Gartenschere', x: 214, y: 390, r: 28 },
    { id: 'schluessel', label: 'Schlüssel', x: 464, y: 66, r: 28 }, { id: 'tasse', label: 'Teetasse', x: 374, y: 390, r: 26 }
  ];

  /* R16 – fünf Zahnräder in einer Reihe */
  Z.raeder = () => svg(440, 172, `${R(0, 0, 440, 172, '#4a3426')}${A.zahnrad(48, 82, 21, 12, '#e0b84a')}${A.zahnrad(101, 82, 27, 15, '#a86a38')}${A.zahnrad(160, 82, 27, 15, '#a86a38')}${A.zahnrad(222, 82, 31, 17, '#a86a38')}${A.zahnrad(320, 82, 58, 36, '#e0b84a')}
    <path d="M48 82 V34 h-24" fill="none" ${S(7)}/><circle cx="22" cy="34" r="8" fill="#b4372f" ${S()}/>${T(48, 132, '12 Zähne', 13, '#fff3d6')}${T(320, 162, '36 Zähne', 14, '#fff3d6')}
    <path d="M388 52 A74 74 0 0 1 390 110" fill="none" stroke="#fff3d6" stroke-width="4"/><path d="M382 104 l8 10 8 -10Z" fill="#fff3d6"/>${T(420, 87, '2×', 15, '#fff3d6')}${T(162, 132, '2. bis 4. Rad', 12, '#cdb89a')}`);

  /* R18 – Fussspur mit Neuschnee */
  Z.spur = () => svg(300, 130, `${R(0, 0, 300, 130, '#33497c', '')}${rep(26, (i) => `<circle cx="${(i * 47) % 300}" cy="${(i * 29) % 60}" r="2.2" fill="#fff"/>`)}<path d="M0 58 H96 Q104 58 106 70 L112 104 H178 L184 70 Q186 58 194 58 H300 V130 H0Z" fill="#dfe8f6" ${S()}/><path d="M110 92 Q146 78 180 92 L178 104 H112Z" fill="#fff" stroke="#9ab0d2" stroke-width="2"/><path d="M200 84 V104 M195 84 h10 M195 104 h10" stroke="#b4372f" stroke-width="3"/><text x="211" y="100" font-family="Georgia" font-weight="bold" font-size="17" fill="#b4372f">6 cm neu</text>${T(52, 98, 'alter Schnee', 14, '#5a6ea2')}`);

  /* R19 – Tresor mit Zahlenreihe */
  Z.tresor = () => svg(300, 150, `${R(0, 0, 300, 150, '#5e5a64')}${R(56, 10, 188, 130, '#8a939b', S(4))}${R(70, 22, 160, 106, '#9aa3ab')}${R(80, 32, 140, 32, '#22180f')}${T(150, 55, '1 1 2 3 5 8 ? ?', 18, '#ffd76a')}<circle cx="150" cy="96" r="24" fill="#5e666e" ${S(3)}/><path d="M150 76 V116 M130 96 H170" stroke="#dfe5ea" stroke-width="5"/>`);

  /* R22 – Tropfenflasche */
  Z.flasche = () => svg(300, 170, `${R(0, 0, 300, 170, '#efe0bf')}<path d="M86 160 V66 q0 -12 14 -16 V32 h30 v18 q14 4 14 16 V160Z" fill="#b0703a" fill-opacity=".45" ${S(3)}/><path d="M88 83 H142 V158 H88Z" fill="#7a3f1c" fill-opacity=".75"/><path d="M97 8 h36 v26 h-36Z" fill="#2a2a2a" ${S()}/>${R(90, 104, 50, 34, '#fffaf0', S(1.6))}${T(115, 119, 'Tropfen', 10)}${T(115, 132, '20 ml', 11)}
    ${rep(5, (i) => `<path d="M144 ${158 - i * 18.7} h${i % 5 === 0 || i === 4 ? 14 : 8}" ${S(2)}/><text x="163" y="${163 - i * 18.7}" font-family="Georgia" font-weight="bold" font-size="13" fill="${INK}">${i * 4 + (i === 4 ? 0 : 0)}${i === 4 ? ' ml heute' : ''}</text>`)}<path d="M240 22 q14 22 0 32 q-14 -10 0 -32Z" fill="#7a3f1c" ${S(2)}/>${T(240, 118, '1 ml =', 15)}${T(240, 138, '20 Tropfen', 15)}`);

  /* R25 – der Schneemann aus der Nähe (500 × 420) */
  Z.schneemann = () => svg(500, 420, `<defs><linearGradient id="zNacht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1a3c"/><stop offset="1" stop-color="#4a5f92"/></linearGradient></defs>${R(0, 0, 500, 420, 'url(#zNacht)', '')}${(() => { const r = A.rng(3); return rep(70, () => `<circle cx="${(r() * 500).toFixed(0)}" cy="${(r() * 320).toFixed(0)}" r="${(1 + r() * 2.5).toFixed(1)}" fill="#fff" fill-opacity=".8"/>`); })()}
    <path d="M0 330 Q250 296 500 330 V420 H0Z" fill="#e6eef9"/>
    <path d="M410 360 L452 120" ${S(10)}/><path d="M410 360 L452 120" stroke="#a86a38" stroke-width="6"/><path d="M440 128 l28 6 14 -74 -34 -8Z" fill="#d9a94a" ${S()}/>
    <circle cx="250" cy="300" r="92" fill="#fbfdff" ${S(3)}/><circle cx="250" cy="180" r="66" fill="#fbfdff" ${S(3)}/><circle cx="250" cy="88" r="47" fill="#fbfdff" ${S(3)}/>
    <path d="M196 62 H304 V48 H284 V4 H216 V48 H196Z" fill="#2a2a32" ${S(3)}/><path d="M216 42 H284" stroke="#8e2b3d" stroke-width="9"/>${A.zahnrad(268, 34, 11, 9, '#e0b84a')}
    <circle cx="234" cy="80" r="5" fill="${INK}"/><circle cx="266" cy="80" r="5" fill="${INK}"/><path d="M250 90 L292 100 L250 102Z" fill="#e8843a" ${S()}/>
    <g transform="translate(250 118) rotate(-6)"><path d="M-26 0 H8" stroke="#c9ced4" stroke-width="6" stroke-linecap="round"/><path d="M-26 0 H8" stroke="${INK}" stroke-width="1.4" transform="translate(0 3.5)"/><ellipse cx="18" cy="0" rx="12" ry="7.5" fill="#dfe5ea" ${S(2)}/></g>
    <path d="M204 126 Q250 154 296 126 L302 144 Q250 174 198 144Z M282 144 l8 60 h22 l-10 -66Z" fill="#b4372f" ${S()}/>
    <path d="M306 178 L394 128 M362 146 l22 4 M370 141 l2 -24" fill="none" stroke="#5a3a20" stroke-width="7" stroke-linecap="round"/>
    <path d="M194 178 L132 154 V108 h-28" fill="none" stroke="${INK}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/><path d="M194 178 L132 154 V108 h-28" fill="none" stroke="#77818c" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><circle cx="102" cy="108" r="9" fill="#77818c" ${S()}/>
    ${[190, 218].map((y) => `<circle cx="250" cy="${y}" r="6.5" fill="${INK}"/>`).join('')}<circle cx="250" cy="262" r="6.5" fill="${INK}"/><circle cx="250" cy="288" r="6.5" fill="${INK}"/>
    <g transform="translate(214 208)"><path d="M0 -30 V-10" stroke="#e0b84a" stroke-width="2.4" stroke-dasharray="3 2"/><circle r="12" fill="#e9c66a" ${S(2)}/><circle r="8" fill="#fbf7ea" stroke="${INK}" stroke-width="1.2"/><path d="M0 0 V-6 M0 0 L4 3" stroke="${INK}" stroke-width="1.6"/></g>
    <g transform="translate(318 296) rotate(52)"><path d="M-24 0 H4" stroke="#c9ced4" stroke-width="5"/><rect x="4" y="-6" width="26" height="12" rx="5" fill="#2f6fb0" ${S(2)}/></g>
    <g transform="translate(92 372) rotate(-24)"><path d="M0 0 V-20" stroke="#8a5a34" stroke-width="1"/>${H.schluessel(0, -26, 0.95)}</g><path d="M58 388 Q92 366 132 386 V404 H58Z" fill="#f4f8fe"/>
    <g transform="translate(388 384)"><path d="M-10 0 a13 13 0 1 1 20 0 l-3 9 h-14Z" fill="#ffe9a0" ${S(2)}/><path d="M-6 -4 l4 -7 4 6 4 -7" fill="none" stroke="#c9862a" stroke-width="1.8"/></g><path d="M352 398 Q388 376 428 396 V412 H352Z" fill="#f4f8fe"/>
    <path d="M0 402 Q250 384 500 402 V420 H0Z" fill="#fff"/>`);
  Z.schneemannDinge = [
    { id: 'kurbel', label: '?', x: 138, y: 138, r: 46 }, { id: 'zahnrad', label: '?', x: 268, y: 34, r: 20 }, { id: 'loeffel', label: '?', x: 248, y: 118, r: 26 },
    { id: 'taschenuhr', label: '?', x: 214, y: 206, r: 22 }, { id: 'schrauber', label: '?', x: 320, y: 299, r: 28 }, { id: 'schluessel', label: '?', x: 86, y: 358, r: 26 }, { id: 'birne', label: '?', x: 388, y: 376, r: 24 }
  ];

  /* R26 – Fleck auf Löschpapier. art: Umriss, farbe, goldrand */
  const FLECK = {
    a: 'M50 22 C68 20 80 34 76 50 C74 64 60 66 58 78 C56 90 40 88 40 74 C40 62 24 60 24 44 C24 30 36 24 50 22Z M82 72 a6 6 0 1 0 .1 0Z M22 80 a5 5 0 1 0 .1 0Z',
    b: 'M50 20 C70 20 82 36 78 54 C76 72 62 84 48 82 C32 80 22 66 24 48 C26 30 36 20 50 20Z M86 82 a6 6 0 1 0 .1 0Z M18 20 a5 5 0 1 0 .1 0Z',
    c: 'M30 24 C46 16 58 30 72 28 C86 28 86 46 74 50 C62 54 70 72 56 78 C42 84 38 66 28 60 C16 52 16 32 30 24Z M80 72 a6 6 0 1 0 .1 0Z M22 82 a5 5 0 1 0 .1 0Z'
  };
  Z.fleck = (form, farbe, gold, nr) => svg(100, 100, `${R(3, 3, 94, 94, '#fbf6e8')}<path d="${FLECK[form]}" fill="${farbe}" fill-opacity=".85" stroke="${gold ? '#e0a92a' : farbe}" stroke-width="${gold ? 4.5 : 1}"/>${nr ? `<circle cx="14" cy="14" r="10" fill="#f1d27a" ${S(1.6)}/>${T(14, 18.5, nr, 13)}` : ''}`);
  Z.fleckVorlage = () => `<div class="ref-sample"><span>Fleck auf<br>der Kurbel:</span>${Z.fleck('a', '#6a5320', true)}</div>`;

  /* R28 – drei Glocken */
  Z.glocken = () => svg(320, 120, `${R(0, 0, 320, 120, '#5a5660')}${[[60, 4], [160, 6], [260, 10]].map(([x, n]) => `<path d="M${x} 0 V18" ${S(4)}/><path d="M${x - 30} 74 Q${x - 26} 20 ${x} 18 Q${x + 26} 20 ${x + 30} 74Z" fill="#e0b84a" ${S(3)}/><circle cx="${x}" cy="80" r="7" fill="${INK}"/>${T(x, 58, n, 24)}${T(x, 108, `alle ${n} Min.`, 14, '#fff3d6')}`).join('')}`);

  /* R31 – Uhr als Buchstabe: der Minutenzeiger zeigt die Nummer im Alphabet */
  Z.uhrZeichen = (min) => svg(60, 60, `<circle cx="30" cy="30" r="28" fill="#c99a3b" ${S(2)}/><circle cx="30" cy="30" r="24" fill="#f8efd6" ${S(1.2)}/>${rep(60, (i) => { const a = i * Math.PI / 30, r1 = i % 5 ? 21.5 : 18.5; return `<path d="M${(30 + Math.sin(a) * r1).toFixed(1)} ${(30 - Math.cos(a) * r1).toFixed(1)} L${(30 + Math.sin(a) * 23.4).toFixed(1)} ${(30 - Math.cos(a) * 23.4).toFixed(1)}" stroke="${INK}" stroke-width="${i % 5 ? 0.7 : 1.7}"/>`; })}
    <path d="M30 30 L${(30 + Math.sin(min * Math.PI / 30) * 20).toFixed(1)} ${(30 - Math.cos(min * Math.PI / 30) * 20).toFixed(1)}" stroke="#b4372f" stroke-width="2.6" stroke-linecap="round"/><circle cx="30" cy="30" r="2.6" fill="${INK}"/>`);

  /* dieselbe Uhr gross, mit Minutenzahlen auf dem Rand: So lassen sich die Minuten auch auf dem Handy ablesen */
  Z.uhrGross = (min) => `<svg viewBox="-7 -7 74 74" xmlns="http://www.w3.org/2000/svg"><circle cx="30" cy="30" r="36" fill="#c99a3b" ${S(1.6)}/><g>${Z.uhrZeichen(min).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><circle cx="30" cy="30" r="30.2" fill="none" stroke="#c99a3b" stroke-width="11.4"/><circle cx="30" cy="30" r="24" fill="none" ${S(1.2)}/>${rep(12, (i) => { const m = (i + 1) * 5, a = m * Math.PI / 30; return `<text x="${(30 + Math.sin(a) * 30).toFixed(1)}" y="${(32.3 - Math.cos(a) * 30).toFixed(1)}" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="6.6" fill="${INK}">${m}</text>`; })}</svg>`;

  /* Karierte Wolldecke über dem grossen Sessel (Bild 1536 × 1024) */
  Z.wolldecke = () => `<path d="M646 742 Q768 700 890 742 L902 924 Q850 948 812 926 Q768 954 724 926 Q686 948 634 924Z" fill="#b4372f" ${S(4)}/>${[676, 720, 768, 816, 860].map((x, i) => `<path d="M${x} ${726 - (i === 2 ? 8 : 0)} L${x + (x - 768) * 0.1} 930" stroke="#f1d27a" stroke-width="5" stroke-opacity=".7"/>`).join('')}${[776, 826, 876].map((y) => `<path d="M643 ${y} Q768 ${y - 26} 893 ${y}" fill="none" stroke="#2f5a45" stroke-width="8" stroke-opacity=".7"/>`).join('')}`;
  /* R17 / R23 – Kisten und das bewegliche Stück */
  Z.kiste = (p, w, h) => {
    const x = 3, y = 3, W = w - 6, HH = h - 6, c = p.c || ['#a87a44', '#8a6a44', '#9a6a3a', '#7a5a3a'][p.id.charCodeAt(0) % 4];
    return `${R(x, y, W, HH, c, S(2.6) + ' rx="5"')}${p.dir === 'h' ? rep(p.len * 2 - 1, (i) => `<path d="M${x + (i + 1) * W / (p.len * 2)} ${y} v${HH}" stroke="${INK}" stroke-opacity=".28" stroke-width="2"/>`) : rep(p.len * 2 - 1, (i) => `<path d="M${x} ${y + (i + 1) * HH / (p.len * 2)} h${W}" stroke="${INK}" stroke-opacity=".28" stroke-width="2"/>`)}<path d="M${x + 6} ${y + 6} h7 M${x + W - 13} ${y + HH - 6} h7" ${S(3)}/>`;
  };
  Z.regal = (w, h) => `${R(3, 3, w - 6, h - 6, '#6b2a1c', S(3) + ' rx="4"')}${R(9, 9, w - 18, h - 18, '#2a1810', S(1.6))}${rep(Math.floor((w - 24) / 11), (i) => R(12 + i * 11, 12 + (i * 5) % 9, 9, h - 24 - (i * 5) % 9, ['#b4372f', '#c99a2e', '#2f5a9a', '#3f7a4a', '#7a4aa0'][i % 5], S(1.2)))}`;
  Z.werkbank = (w, h) => `${R(3, 3, w - 6, h - 6, '#c99a3b', S(3) + ' rx="5"')}<path d="M10 ${h / 2} H${w - 10}" ${S(2)}/>${A.zahnrad(w / 2, h / 2, 15, 9, '#8a4a24')}<path d="M${w - 26} ${h / 2 - 12} v24" ${S(5)}/>`;
})();
;
/* Haus der dreizehn Uhren – kleine Ergänzungen auf den gemalten Räumen:
   Zifferblätter mit Zeigern, Dinge aus der Geschichte und Zustände, die sich im Lauf des Falls ändern.
   Alles liegt über dem Raumbild, aber hinter den Figuren. Koordinaten im Bild 1536 × 1024. */
(function () {
  const A = AE.Art, INK = '#2c1408';
  const Z = A.zusatz = {};
  const ROEM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

  /* Striche (und bei grossen Uhren römische Zahlen) samt Zeigern auf ein leeres Zifferblatt; ry staucht für die Schrägansicht */
  A.zifferblatt = function (x, y, rx, ry, h, m) {
    let s = '';
    for (let i = 0; i < 12; i++) {
      const a = i * 30, gross = i % 3 === 0;
      s += rx > 60
        ? `<text transform="rotate(${a}) translate(0 ${(-rx * 0.76).toFixed(1)})" text-anchor="middle" dominant-baseline="central" font-family="Georgia" font-weight="bold" font-size="${(rx * 0.16).toFixed(1)}" fill="${INK}" fill-opacity=".82">${ROEM[i]}</text>`
        : `<path transform="rotate(${a})" d="M0 ${(-rx * 0.88).toFixed(1)} V${(-rx * (gross ? 0.68 : 0.77)).toFixed(1)}" stroke="${INK}" stroke-opacity=".8" stroke-width="${(rx * (gross ? 0.08 : 0.045)).toFixed(1)}" stroke-linecap="round"/>`;
    }
    return `<g transform="translate(${x} ${y}) scale(1 ${(ry / rx).toFixed(3)})">${s}${A.clockHands(0, 0, rx * (rx > 60 ? 0.82 : 0.9), h, m)}</g>`;
  };
  /* Liste [x, y, rx, ry, [h, m]?] → Zeichnung; ohne feste Zeit gilt die Uhrzeit des Kapitels */
  A.uhren = (liste) => () => liste.map(([x, y, rx, ry, steht]) => { const [h, m] = steht || A.zeit(); return A.zifferblatt(x, y, rx, ry, h, m); }).join('');

  /* ---------- Ausschnitt aus einem Raumbild an eine andere Stelle legen ---------- */
  let nr = 0;
  const DEF = '<radialGradient id="zWeich"><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>';
  function stueck(name, [sx, sy, sw, sh], [x, y, w, h], weich) {
    const p = A.roomImg(name);
    if (!p) return '';
    const bild = `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${sx} ${sy} ${sw} ${sh}" preserveAspectRatio="none">${A.imgTag(p.src, 0, 0, 1536, 1024, 'preserveAspectRatio="none"')}</svg>`;
    if (!weich) return bild;
    const id = 'zm' + (nr++);
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" fill="url(#zWeich)"/></mask><g mask="url(#${id})">${bild}</g>`;
  }

  /* ---------- Räume ---------- */
  /* der dritte Haken oben ist leer */
  Z.halle = () => stueck('halle', [1433, 316, 14, 88], [1438, 316, 48, 88], true);

  /* die Katze liegt unter dem Tisch */
  Z.kaminzimmer = () => `<g transform="translate(742 924)"><path d="M-52 22 Q-60 -14 -30 -20 L-30 -42 L-14 -30 Q-4 -34 6 -30 L22 -42 L22 -18 Q74 -16 70 22 Q10 32 -52 22Z" fill="#120806" stroke="#5a3018" stroke-width="2"/>
    ${[-16, 8].map((x) => `<ellipse cx="${x}" cy="-14" rx="6.5" ry="5.5" fill="#e8d25a"><animate attributeName="ry" values="5.5;5.5;.4;5.5;5.5" keyTimes="0;.9;.94;.98;1" dur="4.5s" repeatCount="indefinite"/></ellipse><ellipse cx="${x}" cy="-14" rx="1.7" ry="4" fill="#120806"/>`).join('')}</g>`;

  /* drei kleine Messingglocken über der Lampe */
  const glocke = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -30 V-14" stroke="#2c1408" stroke-width="5"/><path d="M0 -30 V-14" stroke="#a8762c" stroke-width="2"/><path d="M-24 40 Q-20 32 -17 8 Q-15 -12 0 -14 Q15 -12 17 8 Q20 32 24 40Z" fill="url(#zMessing)" stroke="#2c1408" stroke-width="3"/><path d="M-20 31 H20" stroke="#6a3c10" stroke-width="2"/><circle cy="44" r="5.5" fill="#8a5418" stroke="#2c1408" stroke-width="2"/></g>`;
  const MESSING = '<linearGradient id="zMessing"><stop offset="0" stop-color="#6a3a0e"/><stop offset=".35" stop-color="#f3c560"/><stop offset=".55" stop-color="#c98a2c"/><stop offset="1" stop-color="#5a2e0a"/></linearGradient>';
  Z.turmzimmer = () => `<defs>${MESSING}</defs><path d="M1040 98 H1186" stroke="#2c1408" stroke-width="10" stroke-linecap="round"/><path d="M1040 97 H1186" stroke="#a8762c" stroke-width="5" stroke-linecap="round"/>${glocke(1066, 126, 1)}${glocke(1116, 124, 0.86)}${glocke(1161, 122, 0.74)}`;

  /* Zimmernummern und das Familienbild im grossen Rahmen */
  Z.galerie = () => `${[[1403, 316, 58, 3], [1113, 358, 30, 2], [967, 375, 17, 1]].map(([x, y, g, n]) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Georgia" font-weight="bold" font-size="${g}" fill="#3a1c08">${n}</text>`).join('')}
    <svg x="627" y="273" width="110" height="171" viewBox="0 0 110 171"><rect width="110" height="171" fill="#2a1a10"/><rect width="110" height="171" fill="url(#gGlow)" opacity=".35"/><g filter="url(#zAlt)"><g transform="translate(-16 26) scale(.95)">${A.bust('melchior', {})}</g>${kind()}</g></svg>
    <rect x="652" y="448" width="60" height="15" rx="2" fill="#d2a044" stroke="#3a1c08" stroke-width="1.5"/><path d="M657 452 l48 7 M660 460 l40 -8 M668 451 l30 10" stroke="#4a2a0c" stroke-width="1.6"/>`;
  /* Kind mit Taschenuhr (Gesicht absichtlich nur angedeutet: das Bild ist alt und dunkel) */
  const kind = () => `<g transform="translate(52 84) scale(.62)"><path d="M6 146 C8 112 26 100 48 98 C70 100 88 112 90 146Z" fill="#33503c" stroke="${INK}" stroke-width="2.5"/><path d="M36 98 L48 114 L60 98Z" fill="#e8d6b0"/><ellipse cx="48" cy="66" rx="23" ry="27" fill="#d99c6c" stroke="${INK}" stroke-width="2"/><path d="M24 66 C17 36 34 28 50 30 C70 30 80 46 73 66 C70 52 62 48 54 50 C44 54 30 50 24 66Z" fill="#5a3216" stroke="${INK}" stroke-width="2"/><path d="M36 66 h7 M53 66 h7 M42 80 q6 4 12 0" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="48" cy="126" r="8" fill="#e9c66a" stroke="${INK}" stroke-width="2"/></g>`;

  /* offene Wandplatte hinter der Kerze */
  Z.wintergarten = () => (AE.flag('gang_offen') ? `<path d="M1418 196 L1457 176 V700 L1418 690Z" fill="#070302"/><path d="M1418 640 l39 6 M1424 596 l33 5 M1430 554 l27 4 M1436 514 l21 3" stroke="#5a3216" stroke-width="5"/><path d="M1457 176 V612" stroke="#d08a3c" stroke-width="4"/><path d="M1418 196 V690" stroke="#1a0a04" stroke-width="5"/>${stueck('wintergarten', [1445, 610, 60, 104], [1445, 610, 60, 104])}` : '');

  /* fünf farbige Tasten am Grammofon, drei alte Fotos an der Steinwand und die Kellertür hinter den Kisten */
  const foto = (x, y, w, inhalt) => `<g transform="translate(${x} ${y}) rotate(${w})"><rect width="56" height="66" fill="#d8c49a" stroke="${INK}" stroke-width="2"/><svg x="5" y="5" width="46" height="46" viewBox="0 0 46 46"><rect width="46" height="46" fill="#4a3420"/><g filter="url(#zAlt)">${inhalt}</g></svg><circle cx="28" cy="2" r="3.5" fill="#b4372f" stroke="${INK}" stroke-width="1"/></g>`;
  Z.werkstatt = () => `${['#c0392b', '#d9a322', '#3f8a4a', '#2f6fb0', '#8a4aa0'].map((c, i) => `<circle cx="${121 + i * 25}" cy="540" r="8.5" fill="${c}" stroke="${INK}" stroke-width="3"/><circle cx="${118.5 + i * 25}" cy="537" r="2.4" fill="#fff" fill-opacity=".6"/>`).join('')}
    ${foto(1226, 132, -4, stueck('werkstatt', [380, 420, 240, 240], [0, 0, 46, 46]))}${foto(1284, 104, 4, stueck('turmzimmer', [560, 80, 350, 350], [0, 0, 46, 46]))}${foto(1254, 212, 3, `<g transform="translate(-9 0) scale(.52)">${A.bust('melchior', {})}</g>`)}
    ${AE.flag('kisten_weg') ? kellertuer() : ''}`;
  function kellertuer() {
    const offen = AE.solved('R29');
    return `<defs>${MESSING}<clipPath id="zKt"><rect x="1370" y="396" width="166" height="376"/></clipPath></defs><g clip-path="url(#zKt)">
      ${stueck('halle', [40, 190, 290, 660], [1370, 392, 216, 492])}
      ${offen
        ? `<radialGradient id="zTor" cx=".55" cy=".55" r=".75"><stop offset="0" stop-color="#ffe3a0"/><stop offset=".45" stop-color="#e09a3c"/><stop offset="1" stop-color="#4a1e08"/></radialGradient><rect x="1384" y="424" width="152" height="350" fill="url(#zTor)"/><path d="M1384 424 L1410 446 V772 H1384Z" fill="#3a1c0c" stroke="${INK}" stroke-width="3"/>`
        : `<rect x="1412" y="462" width="118" height="142" rx="4" fill="#3a1a0a" stroke="${INK}" stroke-width="4"/><rect x="1419" y="469" width="104" height="128" rx="3" fill="none" stroke="#8a4a1c" stroke-width="2"/><circle cx="1470" cy="522" r="62" fill="url(#zMessing)" stroke="${INK}" stroke-width="4"/><circle cx="1470" cy="522" r="50" fill="#d9b67c" stroke="${INK}" stroke-width="3"/>${A.zifferblatt(1470, 522, 50, 50, 12, 0)}
          <circle cx="1470" cy="650" r="20" fill="url(#zMessing)" stroke="${INK}" stroke-width="3"/><circle cx="1470" cy="650" r="9" fill="#0a0402"/>${AE.flag('kurbel_drin') ? kurbel(1470, 650) : ''}<g fill="#a8202a"><circle cx="1436" cy="700" r="6"/><circle cx="1446" cy="714" r="4.5"/></g>`}
      </g><path d="M1372 396 V772" stroke="${INK}" stroke-width="4"/>`;
  }
  const kurbel = (x, y) => `<path d="M${x} ${y} h46 v46" fill="none" stroke="#0e0806" stroke-width="17" stroke-linejoin="round"/><path d="M${x} ${y} h46 v46" fill="none" stroke="#6e757c" stroke-width="10" stroke-linejoin="round"/><path d="M${x} ${y - 3} h46" stroke="#c2c8cc" stroke-width="2"/><circle cx="${x + 46}" cy="${y + 50}" r="11" fill="#7a2a1c" stroke="#0e0806" stroke-width="3"/>`;

  /* der dünne Arm des Schneemanns: zuerst aus Eisen, später weg */
  Z.vorplatz = () => (AE.flag('kurbel_weg')
    ? `${stueck('vorplatz', [112, 540, 46, 62], [112, 624, 46, 62], true)}${stueck('vorplatz', [146, 672, 56, 44], [146, 616, 56, 44], true)}`
    : `<path d="M196 640 L122 664 V612 H92" fill="none" stroke="#07090d" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><path d="M196 640 L122 664 V612 H92" fill="none" stroke="#2f3842" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M176 641 L128 656 M116 608 H98" fill="none" stroke="#b8c8e0" stroke-width="3" stroke-linecap="round"/><circle cx="88" cy="612" r="8" fill="#232a32" stroke="#07090d" stroke-width="3"/>`);

  /* Wolldecke über dem Sessel (liegt vor der Figur) */
  const lid = (x, y, w) => `<g transform="translate(${x} ${y}) rotate(${w})"><ellipse rx="7.2" ry="3.8" fill="#be7f50"/><path d="M-7 1.5 Q0 6 7 1.5" fill="none" stroke="#3a1c0c" stroke-width="1.8" stroke-linecap="round"/></g>`;
  A.decke = () => `${lid(773.7, 573.5, -14)}${lid(792.8, 569, -12)}<defs><clipPath id="zDecke"><path d="M700 742 Q812 696 926 742 L950 852 Q900 880 862 862 Q812 884 764 862 Q726 880 676 852Z"/></clipPath></defs><g clip-path="url(#zDecke)">${stueck('halle', [420, 880, 620, 140], [670, 690, 290, 200])}<path d="M676 690 h280 v26 h-280Z" fill="#fff" opacity=".06"/></g><path d="M700 742 Q812 696 926 742 L950 852 Q900 880 862 862 Q812 884 764 862 Q726 880 676 852Z" fill="none" stroke="${INK}" stroke-width="4"/>`;

  A.ergaenze = (name) => () => (Z[name] ? `<defs>${DEF}<filter id="zAlt" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".42 .42 .14 0 0  .33 .36 .1 0 0  .2 .24 .1 0 0  0 0 0 1 0"/></filter></defs>${Z[name]()}` : '');
})();
;
/* Haus der dreizehn Uhren – die Räume mit ihren festen Dingen (Inhalt, kein Code).
   Koordinaten im Bild 1536 × 1024: Tippflächen [x, y, Breite, Höhe], Münzen [x, y], spätere Flächen liegen oben. uhren: Zifferblätter [x, y, Breite/2, Höhe/2, feste Zeit?].
   Personen und Rätsel kommen aus kapitel1.js … kapitel5.js dazu. */
AE.DATA.chapters = {};
AE.DATA.scenes = {};
AE.DATA.puzzles = {};
AE.DATA.clues = {};
AE.DATA.questions = [];
AE.DATA.facts = [];

/* Hilfen für die Kapitel-Dateien */
AE.DATA.H = (who, text) => ({ who, text });
/* Personen in einen Raum stellen: [id, x (Mitte), y (Scheitel), Höhe, tap, mark]; weg: Personen, die nicht mehr da sind */
AE.DATA.leute = function (liste, weg, dinge) {
  return {
    chars: (weg || []).map((id) => ({ id, hide: true })).concat(liste.map(([id, x, y, h]) => ({ id, x, y, h }))),
    hotspots: (weg || []).map((id) => ({ id, hide: () => true })).concat(liste.map(([id, x, y, h, tap, mark]) => ({ id, img: [x - 92, y, 184, h], tap, mark, hide: null })), dinge || [])
  };
};
/* einfaches Ding: spricht nur */
AE.DATA.ding = (id, ...zeilen) => ({ id, tap: async (G) => { await G.say(zeilen); } });

(function () {
  const D = AE.DATA.ding;
  const raum = (id, wagon, title, o) => {
    AE.DATA.scenes[id] = {
      wagon, title, art: () => AE.Art.haus[id](),
      bild: { name: id, focusX: o.focus, grund: [AE.Art.ergaenze(id)].concat(o.uhren ? AE.Art.uhren(o.uhren) : []), chars: [], coins: o.coins, spots: o.spots },
      onEnter: o.enter, hotspots: o.dinge
    };
  };
  /* beim ersten Betreten etwas sagen */
  const erstes = (id, ...zeilen) => async (G) => { if (G.once('besuch_' + id)) await G.say(zeilen); };

  raum('halle', 'halle', 'Eingangshalle', {
    focus: 1100, uhren: [[1240, 300, 69, 74]],
    coins: { c_ha1: [880, 925], c_ha2: [660, 255], c_ha3: [1320, 925] },
    spots: { tuer: [45, 210, 265, 640], garderobe: [355, 170, 295, 460], stiefel: [365, 635, 290, 190], teppich: [260, 850, 980, 170], treppe: [655, 350, 470, 480], uhr: [1140, 105, 220, 785], schirm: [1355, 505, 165, 400], brett: [1362, 285, 174, 215] },
    dinge: [
      D('tuer', ['michael', 'Draussen schneit es waagrecht. Ich wusste nicht, dass Schnee das kann.'], ['melanie', 'Die Strasse ist zu, das Telefon tot. Bis zum Morgen kommt hier niemand weg.']),
      D('garderobe', ['melanie', 'Mäntel, Hut und Schal hängen noch da. Wer im Haus ist, hat das Haus nicht verlassen. Zumindest nicht im Mantel.']),
      D('stiefel', ['michael', 'Die Stiefel stehen in Reih und Glied. Meine stehen im Zimmer. Zur Sicherheit aller.']),
      D('teppich', ['michael', 'Unter dem Teppich ist … Boden. Ich habe mehr erwartet.']),
      D('treppe', ['melanie', 'Die Treppe führt zur Galerie und weiter hinauf zum Turm.']),
      D('uhr', ['melanie', 'Die grosse Standuhr. Sie geht auf die Sekunde genau, wie alle zwölf.'], ['michael', 'Meine Armbanduhr schämt sich gerade.']),
      D('schirm', ['michael', 'Ein Schirmständer. Bei diesem Wetter braucht man eher ein Zelt.']),
      D('brett', ['melanie', 'Jeder Haken ist angeschrieben. Nur einer ist leer: „Turm, Ersatz“.'])
    ]
  });

  raum('kaminzimmer', 'kamin', 'Kaminzimmer', {
    focus: 780, uhren: [[613, 251, 36, 45], [747, 388, 27, 30], [1312, 188, 53, 58]],
    coins: { c_ka1: [530, 965], c_ka2: [1095, 300], c_ka3: [1300, 925] },
    spots: { fenster: [115, 110, 330, 350], sessel: [10, 435, 390, 330], uhren: [560, 170, 225, 275], tisch: [145, 690, 1100, 180], kuchen: [580, 560, 310, 165], kamin: [1165, 430, 275, 330], kaminuhr: [1205, 25, 230, 270], katze: [672, 872, 150, 90] },
    dinge: [
      D('fenster', ['melanie', 'Eisblumen am Glas. Wer hier hinausgestiegen wäre, hätte sie zerbrochen.']),
      D('sessel', ['michael', 'Weich. Sehr weich. Hilf mir bitte wieder raus.']),
      D('uhren', ['michael', 'Zwei Uhren im Regal, eine auf dem Kamin, und alle ticken im Takt.'], ['melanie', 'Zwölf sind es im ganzen Haus. Und die dreizehnte oben im Turm.']),
      D('tisch', ['melanie', 'Der Tisch ist noch gedeckt. Beim ersten Glockenschlag sind alle aufgesprungen.']),
      D('kuchen', ['michael', 'Der Kuchen ist ein Beweisstück. Leider.']),
      D('kamin', ['melanie', 'Das Feuer brennt ruhig. Hier war es den ganzen Abend am wärmsten.']),
      D('kaminuhr', ['melanie', 'Eine schöne alte Kaminuhr. Hinten hat sie ein Türchen.']),
      D('katze', ['michael', 'Der Teppich hat geblinzelt!'], ['melanie', 'Das ist die Katze, Michael. Sie heisst Unruh, sagt Mathilde. Wie das Rädchen in der Uhr.'])
    ]
  });

  raum('turmzimmer', 'turm', 'Turmzimmer', {
    focus: 780, uhren: [[731, 265, 145, 147, [12, 0]]],
    coins: { c_tu1: [600, 990], c_tu2: [1165, 470], c_tu3: [1140, 985] },
    spots: { fenster: [85, 0, 100, 475], regal: [185, 200, 260, 515], kisten: [0, 595, 265, 330], zahnraeder: [495, 340, 130, 160], uhr: [540, 70, 385, 390], glocken: [1030, 80, 165, 120], tuer: [1245, 220, 265, 640], sessel: [525, 475, 315, 240], schreibtisch: [265, 715, 920, 280] },
    enter: erstes('turm', ['michael', 'Riecht nach Uhrenöl, Papier und Geheimnis.'], ['melanie', 'Und nach Kerzenrauch. Hier sass noch vor Kurzem jemand.']),
    dinge: [
      D('regal', ['melanie', 'Bücher über Uhren, Bücher über Rätsel, Bücher über rätselhafte Uhren.']),
      D('kisten', ['michael', 'Schwere Kisten, direkt vor dem Regal. Wer stellt so etwas hierhin?']),
      D('zahnraeder', ['michael', 'Alles frisch geputzt. Dreissig Jahre Staub sehen anders aus.']),
      D('uhr', ['melanie', 'Die dreizehnte Uhr. Nach ihren dreizehn Schlägen ist sie wieder stehen geblieben. Genau auf zwölf.']),
      D('glocken', ['michael', 'Drei Glocken. Ich fasse nichts an. … Fast nichts.']),
      D('fenster', ['melanie', 'Von innen verriegelt. Und draussen auf dem Sims liegt unberührter Schnee.']),
      D('tuer', ['melanie', 'Der Schlüssel steckt noch immer innen im Schloss.']),
      D('sessel', ['michael', 'Der Sessel ist leer. Aber das Kissen ist noch eingedrückt.']),
      D('schreibtisch', ['melanie', 'Zeichnungen von Zahnrädern, eine Lupe, feines Werkzeug. Und keine Mappe. Auf dem Pult sieht man noch ihren Abdruck.'])
    ]
  });

  raum('galerie', 'galerie', 'Galerie', {
    focus: 800, uhren: [[824, 342, 29, 32]],
    coins: { c_ga1: [470, 985], c_ga2: [535, 520], c_ga3: [1240, 960] },
    spots: { fenster: [110, 255, 235, 230], gelaender: [0, 545, 515, 440], portraet: [595, 235, 172, 240], zimmer: [1045, 190, 455, 720] },
    enter: erstes('galerie', ['michael', 'Fünf Zimmer, ein Flur. Und jede Diele knarrt. Hier schleicht niemand heimlich.'], ['melanie', 'Es sei denn, er kennt die richtigen Dielen.']),
    dinge: [
      D('fenster', ['michael', 'Ich sehe Schnee. Und dahinter vermute ich noch mehr Schnee.']),
      D('gelaender', ['melanie', 'Von hier sieht man in die Halle hinunter. Ein guter Platz, um alles mitzubekommen.']),
      D('portraet', ['melanie', 'Melchior und ein Kind. Den Namen auf dem Schild hat jemand zerkratzt.']),
      D('zimmer', ['michael', 'Fünf Zimmer, fünf Nummern. Unseres ist die Drei, in der Mitte.'])
    ]
  });

  raum('bibliothek', 'bibliothek', 'Bibliothek', {
    focus: 950, uhren: [[1209, 236, 68, 78]],
    coins: { c_bi1: [540, 975], c_bi2: [1450, 925], c_bi3: [1350, 325] },
    spots: { regal: [495, 60, 905, 760], leiter: [690, 90, 220, 730], buecher: [972, 392, 380, 155], uhr: [1100, 85, 225, 275], globus: [470, 355, 230, 290], tisch: [100, 655, 595, 325] },
    enter: erstes('bibliothek', ['michael', 'So viele Bücher. Und ich habe schon mit der Speisekarte Mühe.']),
    dinge: [
      D('regal', ['melanie', '„Die Uhr und ich“, „Mein Leben im Minutentakt“, „Tick. Ein Roman“ …'], ['michael', 'Und Band zwei heisst sicher „Tack“.']),
      D('leiter', ['michael', 'Die Leiter rollt! Darf ich? Nur einmal? … Na gut.']),
      D('buecher', ['melanie', 'Die acht Bücher stehen jetzt richtig.']),
      D('uhr', ['melanie', 'Auch diese Uhr geht genau.']),
      D('globus', ['michael', 'Auf dem Globus ist Val Sursass eingezeichnet. Grösser als Italien.'], ['melanie', 'Melchior hängt offenbar sehr an seinem Dorf.']),
      D('tisch', ['melanie', 'Eine Leselampe und ein aufgeschlagenes Wörterbuch bei „Geheimnis“.'])
    ]
  });

  raum('kueche', 'kueche', 'Küche', {
    focus: 860,
    coins: { c_ku1: [440, 985], c_ku2: [690, 800], c_ku3: [1170, 330] },
    spots: { herd: [1140, 470, 340, 330], fenster: [135, 160, 335, 340], pfannen: [665, 320, 445, 215], kruege: [445, 518, 300, 205], kessel: [795, 552, 145, 112], tee: [760, 665, 155, 90], flasche: [920, 632, 105, 120], kraeuter: [645, 15, 330, 190], schrank: [655, 206, 420, 112] },
    enter: erstes('kueche', ['michael', 'Endlich! Der wichtigste Raum im Haus.'], ['melanie', 'Wir suchen Spuren, Michael. Keine Resten.'], ['michael', 'Man kann beides verbinden.']),
    dinge: [
      D('herd', ['michael', 'Der Holzherd glüht. Hier friert nicht einmal der Notar.']),
      D('kessel', ['melanie', 'Das Wasser war um elf noch heiss. Aus diesem Kessel kam der Tee für Melchior.']),
      D('fenster', ['melanie', 'Auf dem Fensterbrett liegt eine Schicht Schnee. Niemand hat es geöffnet.']),
      D('pfannen', ['michael', 'Kupferpfannen, der Grösse nach geordnet. Mathilde macht keine halben Sachen.']),
      D('kruege', ['michael', 'Acht, fünf und drei Deziliter. Damit kann man alles abmessen. Mit etwas Geduld.']),
      D('tee', ['melanie', 'Zweimal wurde Tee gebracht: einmal um 23:20 Uhr, und die zweite Kanne blieb vor der Turmtür stehen.']),
      D('flasche', ['melanie', 'Eine kleine braune Flasche: Melchiors Schlaftropfen. Sie steht einfach so da, für alle erreichbar.']),
      D('kraeuter', ['michael', 'Salbei, Thymian, Minze und … Heu?'], ['melanie', 'Das ist Rosmarin, Michael.']),
      D('schrank', ['michael', 'Einmachgläser, jedes mit gelbem Bienenwachs versiegelt. „Zwetschge, nicht für Michael.“ Wie hat sie das so schnell geschrieben?'])
    ]
  });

  raum('wintergarten', 'winter', 'Wintergarten', {
    focus: 1260,
    coins: { c_wi1: [430, 985], c_wi2: [850, 610], c_wi3: [1190, 965] },
    spots: { glas: [110, 0, 900, 590], palme: [885, 420, 170, 405], farne: [1245, 685, 235, 260], sessel: [550, 590, 265, 270], heizung: [1125, 330, 255, 350], wand: [1385, 170, 151, 330], kerze: [1420, 502, 112, 215] },
    enter: erstes('wintergarten', ['michael', 'Palmen! Im Januar! Auf 1700 Metern!'], ['melanie', 'Und eine brennende Kerze. Mitten in der Nacht, vor einer leeren Wand.']),
    dinge: [
      D('glas', ['michael', 'Schnee auf dem Glasdach, Dschungel darunter. Mein Kopf weiss nicht, was er anziehen soll.']),
      D('palme', ['melanie', 'Der Topf der grossen Palme ist gross genug, um etwas darin zu verlieren.']),
      D('farne', ['michael', 'Der Farn hat mich gekitzelt. Oder die Katze.']),
      D('sessel', ['melanie', 'Ein Korbsessel mit Blick auf die Wand. Nicht auf die Berge. Seltsam.']),
      D('wand', ['melanie', 'Eine getäfelte Wand ohne Bild, ohne Haken. Fast zu leer.']),
      D('heizung', ['michael', 'Die alte Dampfheizung. Sie zischt mich an. Ich zische zurück.']),
      D('kerze', ['melanie', 'Die Flamme neigt sich zur Seite. Hier zieht es.'])
    ]
  });

  raum('geheimgang', 'gang', 'Geheimgang', {
    focus: 860,
    coins: { c_gg1: [330, 770], c_gg2: [1425, 740], c_gg3: [930, 975] },
    spots: { spinnweben: [350, 40, 200, 200], nische: [430, 245, 440, 650], raeder: [870, 85, 535, 790], kerze: [70, 310, 310, 390], unten: [0, 790, 370, 234] },
    enter: erstes('geheimgang', ['michael', 'Ein echter Geheimgang! Ich habe mein Leben lang darauf gewartet.'], ['melanie', 'Und jetzt?'], ['michael', 'Jetzt habe ich Staub in der Nase. Aber schönen Staub.']),
    dinge: [
      D('spinnweben', ['michael', 'Die Spinne sitzt am Rand und schaut beleidigt. Hier ist heute schon jemand durchgelaufen.']),
      D('nische', ['melanie', 'Eine schmale Treppe. Sie führt hinauf bis hinter das Regal im Turmzimmer.']),
      D('unten', ['melanie', 'Hier führte der Gang einmal nach unten weiter. Jetzt stehen Kisten davor, und dahinter ist er zugemauert.']),
      D('raeder', ['michael', 'Lauter Zahnräder. Die laufen wie geschmiert. Weil sie geschmiert sind.']),
      D('kerze', ['melanie', 'Der Luftzug kommt von oben. Dort muss ein Ausgang sein.'])
    ]
  });

  raum('werkstatt', 'werkstatt', 'Werkstatt', {
    focus: 1130,
    coins: { c_we1: [300, 985], c_we2: [1150, 610], c_we3: [70, 610] },
    spots: { bank: [315, 600, 930, 335], vogel: [640, 365, 265, 130], lampe: [935, 265, 235, 385], grammofon: [80, 290, 200, 285], tresor: [1180, 362, 190, 218], fotos: [1212, 92, 142, 196], kisten: [1235, 435, 301, 555] },
    enter: erstes('werkstatt', ['michael', 'Eine Werkstatt! Drehbank, Zahnräder, Schraubenzieher in 37 Grössen. Lass mich hier.'], ['melanie', 'In zwei Stunden hole ich dich wieder ab. Aber zuerst arbeiten wir.']),
    dinge: [
      D('bank', ['michael', 'Alles liegt an seinem Platz. Wie bei mir. Nur umgekehrt.']),
      D('vogel', ['michael', 'Ein Vogel zum Aufziehen. Er kann ein einziges Lied: Happy Birthday.']),
      D('lampe', ['melanie', 'Eine starke Lampe mit Spiegeln an kleinen Armen.']),
      D('grammofon', ['melanie', 'Ein altes Grammofon mit fünf farbigen Tasten.']),
      D('tresor', ['melanie', 'Der Tresor ist leer. Nur das Etikett ist noch da.']),
      D('fotos', ['melanie', 'Alte Fotos von Melchior bei der Arbeit. Sie sind so staubig, dass man kaum etwas erkennt.']),
      D('kisten', ['michael', 'Ein Berg aus Kisten. Dahinter zieht es durch die Ritzen.'])
    ]
  });

  raum('vorplatz', 'draussen', 'Vorplatz', {
    focus: 510, uhren: [[592, 264, 64, 70, [12, 0]]],
    coins: { c_vo1: [560, 985], c_vo2: [1190, 960], c_vo3: [600, 775] },
    spots: { haus: [760, 0, 776, 860], turm: [478, 0, 280, 560], tannen: [0, 0, 185, 380], schneemann: [80, 385, 400, 560], spuren: [500, 850, 480, 165], laterne: [915, 400, 130, 255] },
    enter: erstes('vorplatz', ['michael', 'Kalt! Kalt, kalt, kalt!'], ['melanie', 'Fünf Minuten, Michael. Schnee vergisst nichts. Ausser wenn neuer darauf fällt.']),
    dinge: [
      D('haus', ['melanie', 'Haus Arven. In jedem Fenster brennt Licht. Heute Nacht schläft hier niemand.'], ['michael', 'Fast niemand.']),
      D('turm', ['melanie', 'Die Turmuhr steht auf zwölf. Unter dem Fenster liegt der Schnee glatt. Dort ist niemand hinuntergeklettert.']),
      D('tannen', ['michael', 'Die Tanne hat mir gerade Schnee in den Kragen geworfen. Mit Absicht!']),
      D('schneemann', ['michael', 'Mona und Beat haben ihn am Nachmittag gebaut. Er schaut mich komisch an.']),
      D('spuren', ['melanie', 'Die Spur führt vom Haus zum Schneemann und wieder zurück.']),
      D('laterne', ['michael', 'Die Laterne flackert. Oder zittere ich?'])
    ]
  });

  raum('uhrenkammer', 'kammer', 'Uhrenkammer', {
    focus: 812, uhren: [[451, 366, 47, 52], [789, 334, 105, 107], [1366, 321, 52, 67], [1157, 496, 35, 41]],
    coins: { c_uk1: [330, 965], c_uk2: [1330, 965] },
    spots: { decke: [340, 0, 800, 170], uhren: [660, 190, 265, 280], raeder: [930, 235, 350, 215], tisch: [950, 480, 205, 380], fernrohr: [490, 420, 160, 415], sessel: [655, 500, 320, 365] },
    dinge: [
      D('decke', ['michael', 'Ein Sternenhimmel, gemalt. Unter der Erde. Ich glaube, ich mag diesen Mann.']),
      D('uhren', ['melanie', 'Hier unten schlägt das Herz des Hauses. Alle zwölf Uhren hängen an diesem Werk.']),
      D('raeder', ['michael', 'So viele Zahnräder. Das ist wie Weihnachten, nur mit mehr Öl.']),
      D('tisch', ['melanie', 'Eine Kerze, eine leere Teetasse und ein Zettel: „Um eins komme ich wieder hinauf.“']),
      D('fernrohr', ['michael', 'Ein Fernrohr. Im Keller.'], ['melanie', 'Es zeigt genau auf die gemalten Sterne an der Decke.']),
      { id: 'sessel', tap: async (G) => { await G.say(AE.X('sessel')); } }
    ]
  });
})();
;
/* Haus der dreizehn Uhren – Kapitel 1 „Dreizehn Schläge“
   Dialogzeilen: [Figur, Text] oder [Figur, Text, Pose]. */
(function () {
  const { H, leute } = AE.DATA, s = AE.solved, f = AE.flag;
  const R = () => AE.Art.raetsel;

  /* ---------- Der zweite Brief und das Gespräch im Zug ---------- */
  AE.DATA.brief = {
    text: [
      'Liebe Melanie, lieber Michael',
      'Schön, dass Sie gekommen sind. Im Alpen-Express haben Sie bewiesen, dass Sie auch im Dunkeln klar sehen. Genau das brauche ich jetzt.',
      'Steigen Sie an der nächsten Station aus. Über dem Dorf steht ein Haus mit dreizehn Uhren. Zwölf gehen genau. Die dreizehnte steht seit dreissig Jahren still. Ich fürchte, dass sie heute Nacht schlägt.',
      'Der Schlüssel passt zur Haustür. Trauen Sie dort niemandem. Auch niemandem, dessen Name mit M beginnt.'
    ],
    dialog: [
      ['michael', 'Kein Wort über einen Speisewagen.'],
      ['melanie', 'Dafür eines zu viel über die Uhr. Wer hat Angst vor einem Glockenschlag?'],
      ['michael', 'Moment mal. Mein Name beginnt auch mit M. Und deiner auch!', 'grin'],
      ['melanie', 'Dann passen wir eben gut aufeinander auf.']
    ]
  };

  const vorTurm = () => s('R02') && s('R03') && s('R04');

  AE.DATA.chapters[1] = {
    nr: 1, title: 'Dreizehn Schläge', puzzles: ['R01', 'R02', 'R03', 'R04', 'R05'], startScene: 'halle',
    wagons: {
      halle: { scene: 'halle', open: () => true },
      kamin: { scene: 'kaminzimmer', open: () => s('R01'), locked: 'Zuerst die Standuhr hier in der Halle. Dann gehen wir zu den anderen ins Kaminzimmer.' },
      turm: { scene: 'turmzimmer', open: () => s('R05'), locked: 'Der Turm ist verschlossen. Und Melchior gibt keine Antwort. Wir brauchen zuerst mehr Hinweise.' }
    },
    lockedText: 'Dort waren wir noch nicht. Eins nach dem anderen, das Haus ist gross genug.',
    tutorial: [
      ['michael', 'Kaum angekommen, schon schlägt die Uhr, die nie schlägt. Und unser Gastgeber ist weg. Wir haben ein Talent.'],
      ['melanie', 'Dreizehn Schläge, Michael. Und seit Melchior um 23:20 Uhr in den Turm hinaufging, hat ihn niemand mehr gesehen.'],
      ['michael', 'Kurze Einführung für dich: Oben siehst du den Hausplan. Tipp auf ein Zimmer, um hinzugehen. Wisch zur Seite, um alle Stockwerke zu sehen. Räume mit Schloss sind noch zu.'],
      ['michael', 'Im Raum kannst du Personen und Dinge antippen. Ein rotes Ausrufezeichen heisst: Da gibt es etwas Neues.'],
      ['michael', 'Irgendwo glänzt immer eine Münze. Damit kaufst du Hinweise, wenn ein Rätsel klemmt. Und alles Wichtige landet im roten Notizbuch.'],
      ['melanie', 'Fangen wir mit der grossen Standuhr hier in der Halle an. Wie lange hat die dreizehnte Uhr wohl geschlagen?']
    ],
    objective: () => {
      if (!s('R01')) return ['Sieh dir die grosse Standuhr in der Halle an.'];
      const l = [];
      if (!s('R02')) l.push('Vergleiche das Schlüsselbrett in der Halle mit dem Foto.');
      if (!s('R04')) l.push('Wem gehören die Stiefel in der Halle?');
      if (!s('R03')) l.push('Im Kaminzimmer steht ein angeschnittener Kuchen.');
      if (l.length) return l;
      if (!s('R05')) return ['Öffne das Schloss am Turm (Treppe in der Halle).'];
      return ['Kapitel 1 ist gelöst!'];
    },
    scenes: {
      halle: leute([
        ['beat', 150, 440, 540, async (G) => {
          if (!f('talk_beat1')) {
            await G.say([
              ['beat', 'Infanger. Hauswart.'],
              ['michael', 'Und wo waren Sie nach Mitternacht, Herr Infanger?'],
              ['beat', 'Keller. Heizung.'],
              ['michael', 'Ein Mann der klaren Worte. Ich mag ihn.'],
              ['beat', 'Der Chef wollte mich Ende Monat loswerden. Sag ich lieber gleich. Erfahrt ihr sowieso.']
            ]);
            G.setFlag('talk_beat1');
          } else if (s('R04') && !f('talk_beat_stiefel')) {
            await G.say([
              ['melanie', 'Ihre Stiefel sind nass, Herr Infanger.'],
              ['beat', 'Holz geholt. Halb zwölf. Für das Kamin.'],
              ['michael', 'Klingt vernünftig. Leider.']
            ]);
            G.setFlag('talk_beat_stiefel');
          } else await G.say([['beat', 'Strasse zu. Telefon tot. Heizung läuft.'], ['michael', 'Zwei von drei schlecht. Ich habe schon schlimmere Nächte erlebt.']]);
        }, () => s('R01') && !f('talk_beat1')],
        ['mathilde', 1385, 470, 530, async (G) => {
          if (!f('talk_mathilde1')) {
            await G.say([
              ['mathilde', 'Zgraggen, Haushälterin. Seit dreissig Jahren. Und bevor Sie fragen: Ja, die Schuhe werden ausgezogen.'],
              ['melanie', 'Wann haben Sie Herrn Arven zuletzt gesehen?'],
              ['mathilde', 'Um 23:20 Uhr. Er nahm seine Tasse Tee aus der Küche und ging hinauf. „Um Mitternacht erfahrt ihr, was aus meinem Haus wird“, sagte er.'],
              ['mathilde', 'Das Haus hat er mir versprochen. Schon vor Jahren. Das sage ich nur, damit Sie es nicht von anderen hören.'],
              ['michael', '(leise) Sie hat an jedem Finger einen Schlüssel. Nur den zum Turm nicht.']
            ]);
            G.setFlag('talk_mathilde1');
          } else await G.say([['mathilde', 'Nach Mitternacht war ich in der Küche. Jemand muss ja denken, wenn alle anderen rennen.']]);
        }, () => s('R01') && !f('talk_mathilde1')]
      ], [], [
        { id: 'uhr', mark: () => !s('R01'), tap: async (G) => {
          if (s('R01')) { await G.say([['melanie', '24 Sekunden lang hat die dreizehnte Uhr geschlagen. Diese hier hat brav bei zwölf aufgehört.']]); return; }
          await G.say([
            ['melanie', 'Ich habe mitgehört. Der erste Schlag kam genau um Mitternacht, danach alle zwei Sekunden einer.'],
            ['michael', 'Dreizehn Stück. Beim dreizehnten hat der Notar seine Tasse fallen lassen.']
          ]);
          if (G.once('tip_hints')) await G.say([
            ['michael', 'Kleiner Tipp: Unten im Rätsel gibt es drei Hinweis-Knöpfe. Der erste ist von mir, die anderen zwei sind Melanies „Brillenblick“.'],
            ['michael', 'Hinweise kosten eine Münze, aber mein erster ist heute gratis. Und ein Fehlversuch kostet nur ein paar Punkte.']
          ]);
          G.puzzle('R01');
        } },
        { id: 'brett', mark: () => s('R01') && !s('R02'), tap: async (G) => {
          if (s('R02')) { await G.say([['melanie', 'Der Haken „Turm, Ersatz“ ist leer. Jemand wollte nicht, dass wir den Turm einfach aufschliessen.']]); return; }
          if (!s('R01')) { await G.say([['melanie', 'Das Schlüsselbrett sehen wir uns gleich an. Zuerst die Uhr.']]); return; }
          await G.say([
            ['mathilde', 'Beim Empfang um acht habe ich die Halle fotografiert. Für das Gästebuch. Da war alles noch an seinem Platz.'],
            ['melanie', 'Ein Foto von vorher! Das ist besser als sechs Zeugen.']
          ]);
          G.puzzle('R02');
        } },
        { id: 'stiefel', mark: () => s('R01') && !s('R04'), tap: async (G) => {
          if (s('R04')) { await G.say([['melanie', 'Beats und Selinas Stiefel sind nass. Die von Mona und dem Notar sind trocken.']]); return; }
          if (!s('R01')) { await G.say([['michael', 'Vier Paar Stiefel. Die laufen uns nicht weg. Haha. Zuerst die Uhr.']]); return; }
          await G.say([
            ['michael', 'Vier Paar Stiefel, und zwei davon tropfen.'],
            ['melanie', 'Dann sollten wir wissen, wem sie gehören.']
          ]);
          G.puzzle('R04');
        } },
        { id: 'treppe', mark: () => vorTurm() && !s('R05'), tap: async (G) => {
          if (s('R05')) { G.goto('turmzimmer'); return; }
          if (!vorTurm()) { await G.say([['melanie', 'Oben ist der Turm. Die Tür ist zu, innen steckt der Schlüssel, und niemand antwortet.'], ['michael', 'Schauen wir uns zuerst hier unten um. Vielleicht hat jemand den Ersatzschlüssel.']]); return; }
          await G.say([
            ['melanie', 'Kein Ersatzschlüssel, keine Antwort. Aber hier, über dem Türgriff, ist noch ein zweites Schloss.'],
            ['beat', 'Uhrenschloss. Für Notfälle. Hebt den Riegel auch, wenn innen der Schlüssel steckt. Man muss nur wissen, wie.'],
            ['michael', 'Vier gemalte Uhren, und die letzte hat keine Zeiger. Der Mann ist sogar beim Abschliessen verspielt.']
          ]);
          G.puzzle('R05');
        } }
      ]),
      kaminzimmer: leute([
        ['mona', 150, 430, 560, async (G) => {
          if (!f('talk_mona1')) {
            await G.say([
              ['mona', 'Mona Arven. Die Nichte. Vielleicht kennen Sie mich von der Bühne? „Die Lawine“, dritte Reihe, sehr ergreifend.'],
              ['melanie', 'Wo waren Sie nach Mitternacht, Frau Arven?'],
              ['mona', 'Auf der Galerie! Und um 23:55 habe ich den Onkel noch gehört. Laut und deutlich, oben im Turm. „Gleich ist es so weit“, rief er.'],
              ['michael', 'Um 23:55 war er also noch da.'],
              ['mona', 'Natürlich! Und jetzt ist er weg, mein armer Onkel. Und mein Erbe. Ich meine: mein Onkel!']
            ]);
            G.setFlag('talk_mona1');
          } else await G.say([['mona', 'Ich zittere am ganzen Leib. Sieht man das von dort drüben gut?']]);
        }, () => !f('talk_mona1')],
        ['selina', 385, 445, 540, async (G) => {
          if (!f('talk_selina1')) {
            await G.say([
              ['selina', 'Camenisch, Hausärztin. Ich habe nach Mitternacht am Fenster gestanden und Empfang gesucht. Umsonst.'],
              ['melanie', 'Sie haben vor Kurzem mit Herrn Arven gestritten, sagt man.'],
              ['selina', 'Das stimmt. Worüber, darf ich Ihnen nicht sagen. Schweigepflicht.'],
              ['selina', 'Nur so viel: Wenn er irgendwo in der Kälte liegt, zählt jede Stunde. Bitte beeilen Sie sich.']
            ]);
            G.setFlag('talk_selina1');
          } else if (s('R04') && !f('talk_selina_stiefel')) {
            await G.say([
              ['melanie', 'Frau Doktor, Ihre Stiefel sind nass.'],
              ['selina', 'Nass? Das kann nicht sein. Ich bin um sieben gekommen und seither nicht mehr draussen gewesen.'],
              ['michael', '(leise) Sechs Stunden später sollten Stiefel eigentlich trocken sein.']
            ]);
            G.setFlag('talk_selina_stiefel');
          } else await G.say([['selina', 'Ich bleibe hier beim Feuer. Falls ihn jemand findet, bin ich sofort bereit.']]);
        }, () => !f('talk_selina1')],
        ['magnus', 1010, 435, 550, async (G) => {
          if (!f('talk_magnus1')) {
            await G.say([
              ['magnus', 'Professor Magnus Oberholzer! Verfasser von „Das Pendel und die Welt“, in vier Bänden. Den fünften schreibe ich gerade.'],
              ['michael', 'Worum geht es im fünften?'],
              ['magnus', 'Um die ersten vier. Nun, nach Mitternacht war ich in der Bibliothek. Wo sonst?'],
              ['magnus', 'Melchior hatte eine neue Erfindung. Die letzte und grösste, sagte er. Ich hätte ein Vermögen dafür bezahlt! Und er? Er lachte nur.']
            ]);
            G.setFlag('talk_magnus1');
          } else await G.say([['magnus', 'Wussten Sie, dass die erste Pendeluhr 1656 gebaut wurde? Nein? Setzen Sie sich, ich beginne beim Urknall.'], ['michael', 'Wir müssen leider weiter. Sehr dringend. Jetzt.']]);
        }, () => !f('talk_magnus1')],
        ['kaspar', 1440, 440, 545, async (G) => {
          if (!f('talk_kaspar1')) {
            await G.say([
              ['kaspar', 'Rüttimann, Notar. Entschuldigen Sie den Schal, mich friert immer. Sogar im August.'],
              ['melanie', 'Sie verwalten das Testament von Herrn Arven?'],
              ['kaspar', 'Gewiss, gewiss. Alles sauber beurkundet und mit rotem Wachs gesiegelt, wie es sich gehört. Ich hatte sogar eine Kopie dabei. Irgendwo.'],
              ['kaspar', 'Nach Mitternacht war ich in meinem Zimmer. Ich wollte mir einen zweiten Schal holen. Dann habe ich vergessen, warum ich hinaufging.'],
              ['michael', '(leise) Er hat die Brille auf der Nase gesucht. Zweimal.']
            ]);
            G.setFlag('talk_kaspar1');
          } else await G.say([['kaspar', 'Haben Sie zufällig meine Kopie gesehen? Weisses Papier, schwarze Schrift.'], ['michael', 'Das grenzt es ein.']]);
        }, () => !f('talk_kaspar1')]
      ], [], [
        { id: 'kuchen', mark: () => s('R01') && !s('R03'), tap: async (G) => {
          if (s('R03')) { await G.say([['michael', 'Statt eines Königs ein Zahnrad. Zum Glück habe ich nicht zugebissen.']]); return; }
          await G.say([
            ['mathilde', 'Halt! Bevor jemand davon isst: Herr Arven hat den Kuchen heute selbst gefüllt. Er hat dabei gekichert.'],
            ['melanie', 'Und auf drei Stücken steckt ein Zettel. Der erste Gruss vom Hausherrn.']
          ]);
          G.puzzle('R03');
        } }
      ])
    }
  };

  /* ================= RÄTSEL ================= */
  const P = AE.DATA.puzzles;
  P.R01 = {
    nr: 1, chapter: 1, title: 'Dreizehn Schläge', kind: 'Zahlen', place: 'Eingangshalle', points: 20, min: 10, penalty: 2, freeHints: 1, type: 'keypad',
    text: '<p>Die Uhr im Turm hat <b>13 Mal</b> geschlagen. Zwischen zwei Schlägen liegen immer <b>2 Sekunden</b>. Der erste Schlag kam genau um Mitternacht.</p><p><b>Nach wie vielen Sekunden kam der letzte Schlag?</b></p>',
    cfg: { answer: '24', max: 3, suffix: 'Sekunden', art: () => R().schlaege(), wrongMsg: 'Das stimmt noch nicht. Zähl genau nach.' },
    hints: [H('michael', '26! … Moment. Warum schaut Melanie so?'), H('melanie', 'Zähl nicht die Schläge, sondern die Pausen dazwischen.'), H('melanie', 'Bei 3 Schlägen gibt es 2 Pausen. Und bei 13?')],
    clue: 'K01',
    after: [
      ['melanie', '24 Sekunden. So lange läuft kein altes, verrostetes Uhrwerk von allein.', 'hand'],
      ['michael', 'Also hat jemand nachgeholfen. Geölt, geputzt und aufgezogen.'],
      ['melanie', 'Und zwar für genau heute Nacht. Sehen wir uns um. Das Kaminzimmer ist jetzt offen, dort sitzen die anderen.']
    ]
  };
  P.R02 = {
    nr: 2, chapter: 1, title: 'Das Schlüsselbrett', kind: 'Suchbild', place: 'Eingangshalle', points: 20, min: 10, penalty: 2, type: 'spotdiff',
    text: '<p>Das erste Bild ist Mathildes Foto vom Empfang, das zweite zeigt die Halle jetzt.</p><p><b>Finde die 5 Unterschiede.</b> Tippe sie in einem der beiden Bilder an.</p>',
    cfg: { before: () => R().halle(false), after: () => R().halle(true), labels: ['Um 20 Uhr', 'Jetzt'],
      diffs: [{ x: 243, y: 48, r: 14 }, { x: 263, y: 88, r: 19 }, { x: 83, y: 128, r: 24 }, { x: 228, y: 200, r: 20 }, { x: 140, y: 62, r: 34 }] },
    hints: [H('michael', 'Ich hätte gesagt: Es ist unordentlicher. Zählt das?'), H('melanie', 'Drei Dinge fehlen, zwei haben sich nur bewegt.'), H('melanie', 'Schau aufs Schlüsselbrett, zum Schirmständer und auf den Boden.')],
    clue: 'K02',
    after: [
      ['melanie', 'Der Ersatzschlüssel zum Turm ist weg. Dazu eine Laterne und ein Spazierstock.', 'hand'],
      ['michael', 'Laterne und Stock? Da wollte jemand einen Spaziergang im Dunkeln machen.'],
      ['melanie', 'Und der Teppich ist umgeschlagen, das Bild hängt schief. Dieser Jemand war in Eile.']
    ]
  };
  P.R03 = {
    nr: 3, chapter: 1, title: 'Der König im Kuchen', kind: 'Logik', place: 'Kaminzimmer', points: 20, min: 10, penalty: 2, type: 'choice',
    text: '<p>In einem der drei Kuchenstücke steckt der kleine König. Auf jedem Stück steht ein Satz, aber <b>nur ein einziger Satz ist wahr</b>.</p><p><b>In welchem Stück steckt der König?</b></p>',
    cfg: { cols: 3, answer: 'b', options: [['a', 'A', '„Der König ist in mir.“'], ['b', 'B', '„Der König ist nicht in mir.“'], ['c', 'C', '„Der König ist nicht in A.“']].map(([id, b, t]) => ({ id, label: `${b}<small>${t}</small>`, art: () => R().kuchenstueck(b), why: id === 'a' ? 'Wäre er in A, dann wären A und B wahr.' : 'Wäre er in C, dann wären B und C wahr.' })) },
    hints: [H('michael', 'Wir könnten auch einfach alle drei essen.'), H('melanie', 'Nimm an, er ist in A. Wie viele Sätze stimmen dann?'), H('melanie', 'A und C sagen genau das Gegenteil. Einer von beiden stimmt also immer.')],
    clue: 'K03',
    after: [
      ['michael', 'Stück B! Darf ich? … Aua. Das ist kein König. Das ist ein Zahnrad.'],
      ['melanie', 'Und ein Zettel in Melchiors Schrift: „Sucht mich.“', 'hand'],
      ['magnus', '„Sucht mich“? Das heisst, er wusste, dass er verschwinden würde?'],
      ['melanie', 'Oder er hat befürchtet, dass ihn jemand verschwinden lässt.']
    ]
  };
  P.R04 = {
    nr: 4, chapter: 1, title: 'Vier Paar Stiefel', kind: 'Logik', place: 'Eingangshalle', points: 20, min: 10, penalty: 2, type: 'assign',
    text: '<p>Wem gehört welches Paar? Gezählt wird von links nach rechts.</p><ol><li>Beats Stiefel stehen ganz links.</li><li>Monas Stiefel stehen direkt neben denen von Beat.</li><li>Die Stiefel des Notars stehen <b>nicht</b> ganz rechts.</li></ol><p>Tippe eine Person an und dann ein Paar.</p>',
    cfg: {
      slots: [0, 1, 2, 3].map((i) => ({ id: 'p' + (i + 1), label: `Paar ${i + 1}`, art: () => R().stiefel(i) })),
      chips: [['selina', 'Selina'], ['kaspar', 'Kaspar'], ['beat', 'Beat'], ['mona', 'Mona']].map(([id, label]) => ({ id, label, art: () => AE.Art.portrait(id) })),
      solution: { p1: 'beat', p2: 'mona', p3: 'kaspar', p4: 'selina' }
    },
    hints: [H('michael', 'Meine erkennt man am Geruch. Die lassen wir weg.'), H('melanie', 'Regel 1 und 2 legen schon zwei Plätze fest.'), H('melanie', 'Für den Notar bleiben Platz 3 und 4. Einer ist verboten.')],
    clue: 'K04',
    after: [
      ['melanie', 'Beat, Mona, der Notar und die Ärztin.', 'hand'],
      ['michael', 'Und nass sind Paar eins und Paar vier. Beat und Frau Doktor Camenisch.'],
      ['melanie', 'Jemand war also nach dem Nachtessen noch draussen. Fragen wir die beiden.']
    ]
  };
  P.R05 = {
    nr: 5, chapter: 1, title: 'Das Turmschloss', kind: 'Zahlen', place: 'Turmtreppe', points: 20, min: 10, penalty: 2, type: 'time4',
    text: '<p>Über dem Schloss sind vier Uhren gemalt: <b>1:30</b>, <b>3:00</b>, <b>4:30</b> und eine ohne Zeiger.</p><p><b>Welche Zeit gehört auf die letzte Uhr?</b> Stell sie ein.</p>',
    cfg: { answer: ['0600', '1800'], art: () => R().vierUhren(), wrongMsg: 'Es klickt, aber der Riegel bleibt zu.' },
    hints: [H('michael', 'Halb zwei, drei, halb fünf … so sehen meine Kaffeepausen aus.'), H('melanie', 'Wie viel Zeit liegt zwischen zwei Uhren?'), H('melanie', 'Zähl zu 4:30 nochmals anderthalb Stunden dazu.')],
    clue: 'K05',
    after: [
      ['melanie', 'Sechs Uhr. Immer anderthalb Stunden mehr. Der Riegel hebt sich!', 'hand'],
      ['michael', 'Achtung, wir kommen herein! … Hallo?']
    ],
    onSolved: async (G) => {
      await G.goto('turmzimmer');
      await G.say([
        ['michael', 'Niemand da. Kein Mensch. Nicht einmal unter dem Tisch.'],
        ['melanie', 'Der Schlüssel steckt innen. Das Fenster ist verriegelt, davor liegt glatter Schnee.'],
        ['selina', 'Aber er war doch hier drin! Mona hat ihn um 23:55 noch gehört!'],
        ['kaspar', 'Und die Mappe? Er wollte doch um Mitternacht … Die Mappe ist auch weg! Das ist, wie sagt man, höchst unerfreulich.'],
        ['melanie', 'Ein Mann verschwindet aus einem verschlossenen Zimmer. Entweder kann er zaubern …'],
        ['michael', '… oder dieses Haus kann mehr, als es zugibt.', 'grin']
      ]);
      await G.chapterEnd(1);
    }
  };

  Object.assign(AE.DATA.clues, {
    K01: { title: 'Die Uhr wurde vorbereitet', text: 'Die 13. Uhr stand 30 Jahre still. Jemand hat sie für heute Nacht in Gang gesetzt. Sie schlug 24 Sekunden lang.' },
    K02: { title: 'Der Turmschlüssel fehlt', text: 'Der Ersatzschlüssel zum Turm fehlt am Brett. Auch eine Laterne und ein Spazierstock sind weg.' },
    K03: { title: 'Das Zahnrad im Kuchen', text: 'Statt des Königs steckte ein Zahnrad im Kuchen, dazu ein Zettel von Melchior: „Sucht mich.“' },
    K04: { title: 'Nasse Stiefel', text: 'Von links: Beat, Mona, Notar Rüttimann, Dr. Camenisch. Um 00:50 Uhr waren die Stiefel von Beat und Dr. Camenisch noch nass. Jemand war nach dem Nachtessen draussen.' },
    K05: { title: 'Das leere Turmzimmer', text: 'Das Turmzimmer ist leer. Der Schlüssel steckt innen, das Fenster ist verriegelt. Melchior und seine Mappe sind weg.' }
  });

  AE.DATA.questions.push(
    { id: 'Q1', text: 'Warum schlägt eine Uhr, die 30 Jahre still stand?', show: () => true, done: () => s('R01'), answer: 'Jemand hat sie für heute Nacht vorbereitet.' },
    { id: 'Q2', text: 'Wer hat den Ersatzschlüssel zum Turm genommen?', show: () => s('R02'), done: () => s('R17'), answer: 'Er lag im Umschlag hinter dem Regal.' },
    { id: 'Q3', text: 'Wer war nach dem Nachtessen draussen?', show: () => s('R04'), done: () => f('finale_geloest'), get answer() { return AE.X('q3'); } },
    { id: 'Q4', text: 'Wie kam Melchior aus dem verschlossenen Turmzimmer?', show: () => s('R05'), done: () => s('R15'), answer: 'Durch den Geheimgang hinter dem Regal.' },
    { id: 'Q5', text: 'Wo ist Melchior Arven?', show: () => true, done: () => s('R29'), answer: 'Gefunden!' },
    { id: 'Q6', text: 'Wer ist „M.“?', show: () => true, done: () => s('R31'), answer: 'Das weisst du jetzt.' }
  );

  AE.DATA.facts.push(
    { who: 'mathilde', text: 'Streng, trocken, hat für alles einen Schlüssel. Arbeitet seit 30 Jahren hier.', show: () => true },
    { who: 'mathilde', text: 'Sagt: war nach Mitternacht in der Küche. Melchior hatte ihr das Haus versprochen.', show: () => f('talk_mathilde1') },
    { who: 'mona', text: 'Schauspielerin, grosser Auftritt, grosse Worte.', show: () => true },
    { who: 'mona', text: 'Sagt: war nach Mitternacht auf der Galerie. Hörte um 23:55 Uhr Melchiors Stimme aus dem Turm. Hofft auf das Erbe.', show: () => f('talk_mona1') },
    { who: 'magnus', text: 'Redet gern und viel, am liebsten über Uhren.', show: () => true },
    { who: 'magnus', text: 'Sagt: war nach Mitternacht in der Bibliothek. Will Melchiors letzte Erfindung um jeden Preis.', show: () => f('talk_magnus1') },
    { who: 'selina', text: 'Ruhig, sachlich, hilfsbereit.', show: () => true },
    { who: 'selina', text: 'Sagt: suchte nach Mitternacht am Fenster Handy-Empfang. Stritt vor Kurzem mit Melchior und darf nicht sagen, warum.', show: () => f('talk_selina1') },
    { who: 'selina', text: 'Ihre Stiefel sind nass. Sie sagt, sie sei seit 19 Uhr nicht mehr draussen gewesen.', show: () => f('talk_selina_stiefel') },
    { who: 'kaspar', text: 'Höflich, vergesslich, friert immer.', show: () => true },
    { who: 'kaspar', text: 'Sagt: war nach Mitternacht in seinem Zimmer. Verwaltet Melchiors Testament und siegelt Urkunden noch mit rotem Wachs.', show: () => f('talk_kaspar1') },
    { who: 'beat', text: 'Wortkarg, praktisch, versteht sich sofort mit Michael.', show: () => true },
    { who: 'beat', text: 'Sagt: war nach Mitternacht im Keller bei der Heizung. Melchior wollte ihn entlassen.', show: () => f('talk_beat1') },
    { who: 'beat', text: 'Seine Stiefel sind nass: Er holte um 23:30 Uhr Holz.', show: () => f('talk_beat_stiefel') }
  );
})();
;
/* Haus der dreizehn Uhren – Kapitel 2 „Das Haus schläft nicht“ */
(function () {
  const { H, leute } = AE.DATA, s = AE.solved, f = AE.flag;
  const R = () => AE.Art.raetsel;
  const vorKamin = () => ['R06', 'R07', 'R08', 'R09', 'R10'].every(s);

  AE.DATA.chapters[2] = {
    nr: 2, title: 'Das Haus schläft nicht', puzzles: ['R06', 'R07', 'R08', 'R09', 'R10', 'R11'], startScene: 'galerie',
    wagons: {
      turm: { scene: 'turmzimmer', open: () => true },
      galerie: { scene: 'galerie', open: () => true },
      bibliothek: { scene: 'bibliothek', open: () => true },
      halle: { scene: 'halle', open: () => true },
      kamin: { scene: 'kaminzimmer', open: () => true },
      kueche: { scene: 'kueche', open: () => true },
      winter: { scene: 'wintergarten', open: () => false, locked: 'Der Wintergarten ist abgeschlossen, und drinnen ist es dunkel. Schauen wir zuerst die anderen Räume an.' }
    },
    lockedText: 'Dieser Raum ist noch zu. Oder er tut nur so.',
    intro: [
      ['melanie', '01:12 Uhr. Alle sagen, sie wären allein gewesen. Niemand kann es beweisen.'],
      ['michael', 'Sechs Gäste, sechs Geschichten und ein Hausherr, der sich in Luft auflöst. Ich brauche einen zweiten Kaffee.'],
      ['melanie', 'Galerie, Bibliothek und Küche sind jetzt offen. Schauen wir, wer wo schläft. Oder eben nicht schläft.']
    ],
    objective: () => {
      const l = [];
      if (!s('R06')) l.push('Finde in der Galerie heraus, wer in welchem Zimmer schläft.');
      else if (!s('R09')) l.push('Kläre in der Galerie, wer um 23:40 Uhr am Turm war.');
      if (!s('R07')) l.push('Sieh dir das Familienporträt in der Galerie an.');
      if (!s('R08')) l.push('In der Bibliothek stehen acht Bücher falsch.');
      if (!s('R10')) l.push('Untersuche in der Küche den Tee.');
      if (l.length) return l;
      if (!s('R11')) return ['Im Kamin im Kaminzimmer liegt verbranntes Papier.'];
      return ['Kapitel 2 ist gelöst!'];
    },
    scenes: {
      galerie: leute([
        ['mona', 905, 440, 555, async (G) => {
          if (!f('talk_mona2')) {
            await G.say([
              ['mona', 'Hier stand ich, als es dreizehn schlug! Genau hier, die Hand am Geländer. So. Oder nein, so.'],
              ['melanie', 'Haben Sie danach jemanden gesehen?'],
              ['mona', 'Niemanden. Aber gehört! Unten ging die Haustür. Oder die Küchentür. Türen klingen im Theater alle gleich.'],
              ['michael', '(leise) Sie hat uns gerade drei Versionen von derselben Handbewegung gezeigt.']
            ]);
            G.setFlag('talk_mona2');
          } else await G.say([['mona', 'Ich habe Schulden, na und? Alle grossen Künstlerinnen haben Schulden. Fragen Sie meinen Vermieter.']]);
        }, () => !f('talk_mona2')]
      ], [], [
        { id: 'zimmer', mark: () => !s('R06') || !s('R09'), tap: async (G) => {
          if (!s('R06')) {
            await G.say([
              ['michael', 'Fünf Zimmer. Wer wohnt wo? Mathilde hat mir fünf Merksätze gegeben statt einer Liste.'],
              ['mona', 'So ist sie. Bei ihr muss man sich sogar das Frühstück verdienen.']
            ]);
            G.puzzle('R06'); return;
          }
          if (!s('R09')) {
            await G.say([
              ['melanie', 'Vom letzten Zimmer aus hört man die Turmtreppe. Um 23:40 Uhr ist dort jemand hinaufgegangen.'],
              ['michael', 'Ich habe alle gefragt. Jeder zeigt auf einen anderen. Und nur einer von ihnen sagt die Wahrheit.']
            ]);
            G.puzzle('R09'); return;
          }
          await G.say([['melanie', 'Eins Kaspar, zwei Mona, drei wir, vier Selina, fünf Magnus. Beat und Mathilde schlafen unten.']]);
        } },
        { id: 'portraet', mark: () => !s('R07'), tap: async (G) => {
          if (s('R07')) { await G.say([['melanie', 'Melchior und ein Kind. „Melchior und …“, dann nur noch Kratzer.'], ['michael', 'Wer zerkratzt den Namen eines Kindes?']]); return; }
          await G.say([
            ['michael', 'Ups. Ich habe das Bild nur angeschaut! Es ist in neun Teile zerfallen.'],
            ['melanie', 'Es ist ein Schiebebild, Michael. Der Hausherr macht selbst aus seiner Familie ein Rätsel.']
          ]);
          G.puzzle('R07');
        } }
      ]),
      bibliothek: leute([
        ['magnus', 800, 440, 545, async (G) => {
          if (!f('talk_magnus2')) {
            await G.say([
              ['magnus', 'Pst! Eine Bibliothek! Obwohl ich gerade die ganze Zeit selbst geredet habe.'],
              ['melanie', 'Mit wem denn?'],
              ['magnus', 'Mit Band drei. Nun, ich war hier, als alle Melchior suchten. Jemand musste ja bei den Büchern bleiben.'],
              ['magnus', 'Unter uns: Melchiors letzte Erfindung ist angeblich eine Uhr, die nicht die Zeit misst, sondern Geduld. Unbezahlbar!'],
              ['michael', 'Bei mir würde sie nach vier Sekunden klingeln.']
            ]);
            G.setFlag('talk_magnus2');
          } else await G.say([['magnus', 'Wenn Sie Melchior finden: Ich hätte da nur eine kleine Frage. Oder vierzig.']]);
        }, () => !f('talk_magnus2')]
      ], [], [
        { id: 'buecher', mark: () => !s('R08'), tap: async (G) => {
          if (s('R08')) { await G.say([['melanie', 'K, A, M, I, N, U, H, R. Die Bücher haben uns ins Kaminzimmer geschickt.']]); return; }
          await G.say([
            ['melanie', 'Alle Bücher sind nach Jahr sortiert. Nur diese acht nicht.'],
            ['michael', 'Vielleicht war der Staubwedel schuld.'],
            ['melanie', 'Der Staub liegt überall, nur vor diesen acht nicht. Jemand hat sie erst vor Kurzem umgestellt.']
          ]);
          G.puzzle('R08');
        } }
      ]),
      kueche: leute([
        ['mathilde', 1350, 465, 525, async (G) => {
          if (s('R09') && !f('talk_mathilde_tee')) {
            await G.say([
              ['melanie', 'Frau Zgraggen, Sie waren um 23:40 Uhr am Turm.'],
              ['mathilde', 'Ich habe ihm frischen Tee gebracht. Na und? Ich habe dreimal geklopft. Keine Antwort. Da habe ich die Kanne vor die Tür gestellt.'],
              ['michael', 'Warum haben Sie das nicht gleich gesagt?'],
              ['mathilde', 'Weil eine gute Haushälterin merkt, wenn etwas nicht stimmt. Und ich habe es nicht gemerkt.']
            ]);
            G.setFlag('talk_mathilde_tee');
          } else if (!f('talk_mathilde2')) {
            await G.say([
              ['mathilde', 'Schuhe abputzen. Hände waschen. Dann dürfen Sie fragen.'],
              ['melanie', 'Wer war heute Abend alles in der Küche?'],
              ['mathilde', 'Alle! Um elf wollte plötzlich jeder etwas. Tee, Wasser, eine Wärmflasche, einen Schraubenzieher. Hier ging es zu wie am Bahnhof.'],
              ['mathilde', 'Um 23:20 Uhr stand Herrn Arvens Tasse bereit, dort beim Fenster. Er hat sie selbst geholt.'],
              ['michael', 'Und ich habe den Verdacht, dass es noch Kuchen gibt.'],
              ['mathilde', 'Gab.']
            ]);
            G.setFlag('talk_mathilde2');
          } else await G.say([['mathilde', 'Finden Sie ihn. Der Mann vergisst sogar, seine Socken paarweise anzuziehen. Der kommt da draussen keine Stunde zurecht.']]);
        }, () => !f('talk_mathilde2') || (s('R09') && !f('talk_mathilde_tee'))]
      ], [], [
        { id: 'tee', mark: () => !s('R10'), tap: async (G) => {
          if (s('R10')) { await G.say([['melanie', 'In der Kanne von 23:20 Uhr sind Schlaftropfen. In der zweiten, die vor der Tür stand, ist nur Tee.']]); return; }
          await G.say([
            ['melanie', 'Der Tee in dieser Kanne riecht seltsam bitter. Doktor Camenisch hat mir einen Teststreifen gegeben.'],
            ['michael', 'Auf der Packung steht: „In genau 4 Deziliter Wasser auflösen.“ Und wir haben Krüge mit 8, 5 und 3 Deziliter. Natürlich.']
          ]);
          G.puzzle('R10');
        } },
        { id: 'kruege', tap: async (G) => {
          if (!s('R10')) { await G.say([['michael', 'Acht, fünf und drei Deziliter. Vielleicht brauchen wir die für den Tee.']]); return; }
          await G.say([['michael', 'Ich habe die Krüge abgetrocknet. Mathilde hat sie danach nochmals abgetrocknet.']]);
        } }
      ]),
      kaminzimmer: leute([
        ['selina', 385, 445, 540, async (G) => {
          if (s('R10') && !f('talk_selina_tropfen')) {
            await G.say([
              ['melanie', 'Der Teststreifen ist blau geworden. Es waren Schlaftropfen im Tee.'],
              ['selina', 'Blau? Dann war es viel. Diese Tropfen habe ich ihm verschrieben. Gegen das Nachdenken mitten in der Nacht.'],
              ['michael', 'Und wer wusste davon?'],
              ['selina', 'Jeder, der in der Küche Augen im Kopf hat. Die Flasche steht neben dem Zucker. Davor habe ich ihn gewarnt.']
            ]);
            G.setFlag('talk_selina_tropfen');
          } else if (!f('talk_selina2')) {
            await G.say([
              ['selina', 'Ich habe um halb eins wieder am Fenster gestanden, mit dem Handy in der Luft. Kein einziger Balken.'],
              ['melanie', 'Hat Sie jemand gesehen?'],
              ['selina', 'Nur mein Spiegelbild. Das sagt leider nicht aus.']
            ]);
            G.setFlag('talk_selina2');
          } else await G.say([['selina', 'Wenn er schläft, soll er es wenigstens warm haben. Das ist das Wichtigste.']]);
        }, () => !f('talk_selina2') || (s('R10') && !f('talk_selina_tropfen'))],
        ['kaspar', 1000, 435, 545, async (G) => {
          if (!f('talk_kaspar2')) {
            await G.say([
              ['kaspar', 'Ich muss Ihnen etwas gestehen. Es ist mir ausserordentlich peinlich.'],
              ['melanie', 'Wir hören.'],
              ['kaspar', 'Meine Kopie des Testaments. Ich habe sie verloren! Ein Notar, der ein Testament verliert. Wenn das die Kammer erfährt!'],
              ['michael', 'Wo haben Sie die Kopie zuletzt gesehen?'],
              ['kaspar', 'In der Hand. Dann habe ich mir die Hände gewärmt. Mit Technik und Ordnung habe ich es leider nicht so. Ich bringe ja nicht einmal eine Batterie in den Wecker.']
            ]);
            G.setFlag('talk_kaspar2');
          } else await G.say([['kaspar', 'Kein Zettel im Schal, keiner im anderen Schal. Ich suche weiter.']]);
        }, () => !f('talk_kaspar2')]
      ], ['mona', 'magnus'], [
        { id: 'kaminuhr', mark: () => s('R08') && !f('skizze'), tap: async (G) => {
          if (!s('R08')) { await G.say([['melanie', 'Eine schöne alte Kaminuhr. Hinten hat sie ein Türchen, aber ohne Grund öffne ich nichts Fremdes.']]); return; }
          if (f('skizze')) { await G.say([['michael', 'In der Uhr lag die Skizze mit den Geheimgängen. Leider ohne „Sie sind hier“.']]); return; }
          await skizze(G);
        } },
        { id: 'kamin', mark: () => vorKamin() && !s('R11'), tap: async (G) => {
          if (s('R11')) { await G.say([['melanie', '„Bitte hör auf damit, bevor etwas passiert.“ Jemand hat Melchior gewarnt.']]); return; }
          if (!vorKamin()) { await G.say([['michael', 'In der Asche liegt Papier! Autsch. Und sie glüht noch.'], ['melanie', 'Dann lassen wir sie abkühlen und machen zuerst oben und in der Küche fertig.']]); return; }
          await G.say([
            ['michael', 'Jetzt ist die Asche kalt. Sechs Papierstücke, angesengt, aber lesbar.'],
            ['melanie', 'Jemand wollte diesen Brief loswerden. Setzen wir ihn zusammen.']
          ]);
          G.puzzle('R11');
        } }
      ]),
      halle: leute([
        ['beat', 420, 455, 530, async (G) => {
          if (!f('talk_beat2')) {
            await G.say([
              ['michael', 'Beat, ganz unter Praktikern: Gibt es in diesem Haus Wege, die nicht auf dem Plan stehen?'],
              ['beat', '…'],
              ['michael', 'War das ein Ja?'],
              ['beat', 'Das war ein Punkt-Punkt-Punkt.']
            ]);
            G.setFlag('talk_beat2');
          } else await G.say([['beat', 'Fragt mich was zu Heizungen.'], ['michael', 'Wie geht es der Heizung?'], ['beat', 'Gut.']]);
        }, () => !f('talk_beat2')]
      ], ['mathilde'])
    }
  };

  async function skizze(G) {
    await G.say([
      ['melanie', 'Hinter dem Türchen der Kaminuhr steckt ein gefaltetes Blatt. Eine Skizze des Hauses!', 'hand'],
      ['michael', 'Mit gestrichelten Linien IN den Wänden. Das sind keine Leitungen. Das sind Geheimgänge!', 'grin'],
      ['melanie', 'Dann war das Turmzimmer vielleicht gar nie so verschlossen, wie alle glauben.']
    ]);
    G.setFlag('skizze');
  }

  /* ================= RÄTSEL ================= */
  const P = AE.DATA.puzzles;
  P.R06 = {
    nr: 6, chapter: 2, title: 'Wer schläft wo?', kind: 'Logik', place: 'Galerie', points: 30, min: 15, penalty: 3, type: 'assign',
    text: '<p>Fünf Gästezimmer liegen in einer Reihe. Zimmer 1 ist bei der Treppe.</p><ol><li>Melanie und Michael haben das mittlere Zimmer.</li><li>Magnus wohnt <b>nicht</b> neben ihnen.</li><li>Selina wohnt direkt neben Magnus.</li><li>Monas Zimmernummer ist kleiner als Selinas.</li><li>Kaspar wohnt bei der Treppe.</li></ol>',
    cfg: {
      slots: [1, 2, 3, 4, 5].map((n) => ({ id: 'z' + n, label: `Zimmer ${n}`, art: () => R().zimmer(n) })),
      chips: [['magnus', 'Magnus'], ['mm', 'Melanie & Michael'], ['selina', 'Selina'], ['kaspar', 'Kaspar'], ['mona', 'Mona']].map(([id, label]) => ({ id, label, art: () => AE.Art.portrait(id === 'mm' ? 'melanie' : id) })),
      solution: { z1: 'kaspar', z2: 'mona', z3: 'mm', z4: 'selina', z5: 'magnus' }
    },
    hints: [H('michael', 'Wir sind in der Mitte. Man hört beide Seiten schnarchen.'), H('melanie', 'Magnus kann nur in 1 oder 5 wohnen.'), H('melanie', 'Zimmer 1 ist vergeben. Und Selina wohnt neben ihm.')],
    clue: 'K06',
    after: [
      ['melanie', 'Kaspar, Mona, wir, Selina, Magnus.', 'hand'],
      ['michael', 'Dann liegt Zimmer 5 direkt unter der Turmtreppe. Und Magnus sagt, um 23:40 Uhr habe es dort oben geknarrt.'],
      ['melanie', 'Also war jemand am Turm. Fragen wir nach, wer.']
    ]
  };
  P.R07 = {
    nr: 7, chapter: 2, title: 'Das Familienporträt', kind: 'Schiebepuzzle', place: 'Galerie', points: 30, min: 15, penalty: 3, type: 'slide',
    text: '<p>Schieb die Teile zurecht, bis das Bild stimmt. Tippe ein Teil neben der Lücke an, dann rutscht es hinein.</p>',
    cfg: { n: 3, seed: 13, moves: 70, art: () => R().portraet() },
    hints: [H('michael', 'Obere Reihe zuerst. Hat im Zug auch geklappt.'), H('melanie', 'Danach die linke Spalte.'), H('melanie', 'Das Teil mit dem Messingschild gehört unten in die Mitte.')],
    clue: 'K07',
    after: [
      ['melanie', 'Melchior mit einem Kind. Das Kind hält eine Taschenuhr.', 'hand'],
      ['michael', '„Melchior und …“ Der zweite Name ist zerkratzt. Mona, sind Sie das?'],
      ['mona', 'Ich? Mit diesen Haaren? Niemals. Über dieses Bild spricht hier niemand. Der Onkel am wenigsten.']
    ]
  };
  P.R08 = {
    nr: 8, chapter: 2, title: 'Die Buchrücken', kind: 'Logik', place: 'Bibliothek', points: 30, min: 15, penalty: 3, type: 'order',
    text: '<p>Acht Bücher stehen falsch. Stell sie nach der <b>Jahreszahl</b> auf. Dann ergeben die <b>Anfangsbuchstaben</b> ein Wort.</p>',
    cfg: {
      items: [['kuck', 'Kuckucksuhren', 1789, '#7a3324'], ['alp', 'Alpenblumen', 1803, '#2f5a45'], ['mond', 'Mondkalender', 1821, '#24406a'], ['ins', 'Insekten', 1848, '#6a5a1e'], ['neb', 'Nebelsagen', 1866, '#4a4a5a'], ['uhr', 'Uhrwerke', 1879, '#8a5a1e'], ['heil', 'Heilkräuter', 1902, '#3f6a3a'], ['raet', 'Rätselbuch', 1927, '#6a2a4a']].map(([id, title, year, color]) => ({ id, title, year, color })),
      start: ['raet', 'ins', 'heil', 'kuck', 'uhr', 'mond', 'neb', 'alp'],
      answer: ['kuck', 'alp', 'mond', 'ins', 'neb', 'uhr', 'heil', 'raet'],
      wrongMsg: 'Die Jahreszahlen steigen noch nicht überall an.'
    },
    hints: [H('michael', 'Ich sortiere Bücher sonst nach Dicke.'), H('melanie', 'Das älteste Buch kommt ganz nach links.'), H('melanie', 'Es ist etwas aus dem Kaminzimmer.')],
    clue: 'K08',
    after: [
      ['melanie', 'K, A, M, I, N, U, H, R. Kaminuhr!', 'hand'],
      ['michael', 'Die im Kaminzimmer. Die mit dem Türchen. Los!']
    ],
    onSolved: async (G) => {
      await G.goto('kaminzimmer');
      if (!f('skizze')) await skizze(G);
    }
  };
  P.R09 = {
    nr: 9, chapter: 2, title: 'Wer war am Turm?', kind: 'Logik', place: 'Galerie', points: 30, min: 15, penalty: 3, type: 'choice',
    text: '<p>Genau eine dieser vier Personen war um 23:40 Uhr am Turm. Und nur <b>ein einziger Satz ist wahr</b>:</p><ul><li><b>Mona:</b> „Es war Magnus.“</li><li><b>Magnus:</b> „Es war Kaspar.“</li><li><b>Kaspar:</b> „Magnus lügt.“</li><li><b>Mathilde:</b> „Ich war es nicht.“</li></ul><p><b>Wer war am Turm?</b></p>',
    cfg: { cols: 2, answer: 'mathilde', options: [['mona', 'Mona'], ['magnus', 'Magnus'], ['kaspar', 'Kaspar'], ['mathilde', 'Mathilde']].map(([id, label]) => ({ id, label, art: () => AE.Art.portrait(id), why: 'Dann wäre mehr als ein Satz wahr.' })) },
    hints: [H('michael', 'Probier alle vier durch. So mach ich’s auch bei Schlüsseln.'), H('melanie', 'Magnus und Kaspar widersprechen sich. Einer von beiden sagt die Wahrheit.'), H('melanie', 'Der wahre Satz ist also schon vergeben. Mathildes Satz muss falsch sein.')],
    clue: 'K09',
    after: [
      ['melanie', 'Mathilde. Nur dann ist genau ein Satz wahr.', 'hand'],
      ['michael', 'Sie hat uns etwas verschwiegen. Ausgerechnet die Frau, die nie etwas vergisst.'],
      ['melanie', 'Fragen wir sie. Sie ist in der Küche.']
    ]
  };
  P.R10 = {
    nr: 10, chapter: 2, title: 'Vier Deziliter', kind: 'Umfüllen', place: 'Küche', points: 30, min: 15, penalty: 3, type: 'pour',
    text: '<p>Der grosse Krug ist mit <b>8 dl</b> voll. Die beiden kleinen fassen <b>5 dl</b> und <b>3 dl</b> und sind leer.</p><p><b>Miss genau 4 dl ab</b>, nur durch Umgiessen.</p>',
    cfg: { caps: [8, 5, 3], start: [8, 0, 0], goal: 4, color: '#7fb8d8' },
    hints: [H('michael', 'Augenmass zählt leider nicht.'), H('melanie', 'Füll zuerst den 5er, daraus den 3er.'), H('melanie', 'Giess den 3er zurück und bring die restlichen 2 dl in den 3er. Dann füll den 5er nochmals und giess damit den 3er voll.')],
    clue: 'K10',
    after: [
      ['melanie', 'Genau 4 Deziliter. Und jetzt der Teststreifen … Blau!', 'hand'],
      ['michael', 'Blau heisst: Schlaftropfen. Und zwar in der Kanne, aus der Melchior um 23:20 Uhr getrunken hat.'],
      ['melanie', 'Dann ist er irgendwo in diesem Haus eingeschlafen. Wir müssen ihn finden.']
    ]
  };
  P.R11 = {
    nr: 11, chapter: 2, title: 'Asche im Kamin', kind: 'Puzzle', place: 'Kaminzimmer', points: 30, min: 15, penalty: 3, type: 'tiles',
    text: '<p>Setz den halb verbrannten Brief wieder zusammen. Du musst die Teile <b>tauschen</b> und manche <b>drehen</b>.</p>',
    cfg: { cols: 3, rows: 2, art: () => R().brief(), start: [[4, 0], [2, 2], [0, 0], [5, 0], [1, 2], [3, 0]] },
    hints: [H('michael', 'Verbrannte Ränder gehören nach aussen. Wie bei meinem Toast.'), H('melanie', 'Die Anrede kommt nach oben links.'), H('melanie', 'Zwei Teile stehen auf dem Kopf.')],
    clue: 'K11',
    after: [
      ['melanie', '„Bitte hör auf damit, bevor etwas passiert. M.“', 'hand'],
      ['michael', 'Schon wieder dieses M! Mathilde, Mona, Magnus, Melchior … Melanie, Michael.'],
      ['melanie', '„Lieber Herr der Uhren.“ So schreibt nur jemand, der ihn gut kennt. Und der ihn gewarnt hat.'],
      ['michael', 'Moment. Hast du das gesehen? Da, im Wintergarten! Ein Licht hat geflackert.', 'grin']
    ],
    onSolved: async (G) => { await G.chapterEnd(2); }
  };

  Object.assign(AE.DATA.clues, {
    K06: { title: 'Der Zimmerplan', text: 'Zimmer 1 Kaspar, 2 Mona, 3 Melanie und Michael, 4 Selina, 5 Magnus. Zimmer 5 liegt gleich unter der Turmtreppe.' },
    K07: { title: 'Das Kind auf dem Porträt', text: 'Neben Melchior steht ein Kind mit einer Taschenuhr. Der Name auf dem Schild wurde zerkratzt.' },
    K08: { title: 'Die Skizze in der Kaminuhr', text: 'In der Kaminuhr lag eine Skizze: In den Wänden von Haus Arven gibt es Geheimgänge.' },
    K09: { title: 'Mathildes zweite Kanne', text: 'Mathilde brachte Melchior um 23:40 Uhr frischen Tee an die Turmtür. Aber niemand öffnete ihr.' },
    K10: { title: 'Schlaftropfen im Tee', text: 'In der Teekanne von 23:20 Uhr sind Reste von Schlaftropfen. Aus ihr kam der Tee, den Melchior mitnahm.' },
    K11: { title: 'Der halb verbrannte Brief', text: '„Lieber Herr der Uhren … Bitte hör auf damit, bevor etwas passiert. M.“ Jemand hat Melchior gewarnt.' }
  });

  AE.DATA.questions.push(
    { id: 'Q7', text: 'Warum hat Mathilde ihren Gang zum Turm verschwiegen?', show: () => s('R09'), done: () => f('talk_mathilde_tee'), answer: 'Sie macht sich Vorwürfe, weil sie nichts gemerkt hat.' },
    { id: 'Q8', text: 'Wer hat die Schlaftropfen in den Tee getan?', show: () => s('R10'), done: () => f('finale_geloest'), answer: 'Das weisst du jetzt.' },
    { id: 'Q9', text: 'Wer ist das Kind auf dem Porträt?', show: () => s('R07'), done: () => s('R31'), answer: 'Auch das weisst du jetzt.' }
  );
  AE.DATA.facts.push(
    { who: 'mathilde', text: 'Brachte um 23:40 Uhr frischen Tee an die Turmtür. Niemand öffnete.', show: () => f('talk_mathilde_tee') },
    { who: 'mona', text: 'Hörte nach Mitternacht unten eine Tür. Hat Schulden.', show: () => f('talk_mona2') },
    { who: 'magnus', text: 'Glaubt, Melchiors letzte Erfindung sei eine Uhr, die Geduld misst.', show: () => f('talk_magnus2') },
    { who: 'selina', text: 'Hat Melchior die Schlaftropfen verschrieben. Die Flasche stand offen in der Küche.', show: () => f('talk_selina_tropfen') },
    { who: 'kaspar', text: 'Hat seine Kopie des Testaments verloren. Sagt, mit Technik habe er es nicht so.', show: () => f('talk_kaspar2') },
    { who: 'beat', text: 'Antwortet auf die Frage nach Geheimgängen mit „Punkt-Punkt-Punkt“.', show: () => f('talk_beat2') }
  );
})();
;
/* Haus der dreizehn Uhren – Kapitel 3 „Hinter den Wänden“ */
(function () {
  const { H, leute } = AE.DATA, s = AE.solved, f = AE.flag;
  const R = () => AE.Art.raetsel;

  AE.DATA.chapters[3] = {
    nr: 3, title: 'Hinter den Wänden', puzzles: ['R12', 'R13', 'R14', 'R15', 'R16', 'R17'], startScene: 'wintergarten',
    wagons: {
      turm: { scene: 'turmzimmer', open: () => true },
      galerie: { scene: 'galerie', open: () => true },
      bibliothek: { scene: 'bibliothek', open: () => true },
      halle: { scene: 'halle', open: () => true },
      kamin: { scene: 'kaminzimmer', open: () => true },
      kueche: { scene: 'kueche', open: () => true },
      winter: { scene: 'wintergarten', open: () => true },
      gang: { scene: 'geheimgang', open: () => f('gang_offen'), locked: 'Irgendwo in den Wänden muss es einen Gang geben. Der Eingang fehlt uns noch.' }
    },
    lockedText: 'Der Keller ist abgeschlossen. Beat sagt, der Schlüssel klemmt. Und Beat sagt nicht viel, also stimmt es.',
    intro: [
      ['michael', 'Der Wintergarten ist offen! Und hier brennt tatsächlich eine Kerze. Ganz allein.'],
      ['melanie', '01:30 Uhr. Wer stellt eine Kerze vor eine leere Wand?'],
      ['beat', 'Heizung prüfen. Bin gleich weg.'],
      ['michael', '(leise) Beat steht verdächtig zufällig hier herum.']
    ],
    objective: () => {
      const l = [];
      if (!s('R12')) l.push('Untersuche die Kerze im Wintergarten.');
      if (!s('R13')) l.push('Such zwischen den Pflanzen im Wintergarten.');
      if (l.length) return l;
      if (!s('R14')) return ['Die alte Dampfheizung im Wintergarten hat ein Rohr, das in die leere Wand führt.'];
      if (!s('R15')) return ['Der Geheimgang ist offen. Folge ihm im Dunkeln (dunkle Treppe im Gang).'];
      if (!s('R16')) return ['Bring im Geheimgang die fünf Zahnräder in Bewegung.'];
      if (!s('R17')) return ['Im Turmzimmer versperren Kisten das Bücherregal.'];
      return ['Kapitel 3 ist gelöst!'];
    },
    scenes: {
      wintergarten: leute([
        ['beat', 800, 455, 530, async (G) => {
          if (s('R14') && !f('talk_beat3')) {
            await G.say([
              ['michael', 'Beat. Die Wand ist gerade aufgegangen. Sie haben nicht einmal geblinzelt.'],
              ['beat', '… Ich kenne die Gänge. Schon lange.'],
              ['melanie', 'Und das sagen Sie erst jetzt?'],
              ['beat', 'Der Chef hat mich schwören lassen. Kein Wort. Ich halte, was ich verspreche. Auch wenn er mich rauswirft.'],
              ['michael', 'Das ist ärgerlich. Und irgendwie anständig.'],
              ['beat', 'War heute nicht drin. Kein Mal. Seht in den Staub, wenn ihr mir nicht glaubt.']
            ]);
            G.setFlag('talk_beat3');
          } else if (!f('talk_beat3a')) {
            await G.say([
              ['beat', 'Heizung zischt.'],
              ['michael', 'Darf ich mal?'],
              ['beat', 'Du darfst.'],
              ['michael', '(gerührt) Er hat Du gesagt.']
            ]);
            G.setFlag('talk_beat3a');
          } else await G.say([['beat', 'Rechts herum ist zu. Links herum ist auf. Beim Leben oft umgekehrt.']]);
        }, () => !f('talk_beat3a') || (s('R14') && !f('talk_beat3'))]
      ], [], [
        { id: 'kerze', mark: () => !s('R12'), tap: async (G) => {
          if (s('R12')) { await G.say([['melanie', 'Um 23:30 Uhr angezündet. Da war Melchior angeblich noch oben im Turm.']]); return; }
          await G.say([
            ['mathilde', 'Das ist eine von meinen guten Kerzen! Zwanzig Zentimeter, brennt vier Zentimeter pro Stunde. Ich kaufe nur Qualität.'],
            ['melanie', 'Es ist genau 01:30 Uhr, und ich habe sie gerade gemessen: zwölf Zentimeter. Dann können wir ausrechnen, seit wann sie brennt.']
          ]);
          G.puzzle('R12');
        } },
        { id: 'palme', mark: () => !s('R13'), tap: dschungel },
        { id: 'farne', tap: dschungel },
        { id: 'heizung', mark: () => s('R12') && s('R13') && !s('R14'), tap: async (G) => {
          if (s('R14')) { await G.say([['michael', 'Volldampf! Die Wandplatte bleibt offen, solange der Kessel heiss ist.']]); return; }
          if (!s('R12') || !s('R13')) { await G.say([['michael', 'Die Rohre sind falsch zusammengesteckt. Da kommt kein Dampf durch. Schauen wir uns zuerst fertig um.']]); return; }
          await G.say([
            ['melanie', 'Die Kerze brannte vor dieser Wand, damit jemand etwas sieht. Und schau: Vom Kessel führt ein Rohr genau dahinter.'],
            ['michael', 'Aber jemand hat die Rohrstücke verdreht. Dampf kommt so keiner an. Gib mir die Zange!']
          ]);
          G.puzzle('R14');
        } },
        { id: 'wand', tap: async (G) => {
          if (f('gang_offen')) { G.goto('geheimgang'); return; }
          await G.say([['melanie', 'Eine getäfelte Wand ohne Bild, ohne Haken. Wenn ich klopfe, klingt es hohl.'], ['michael', 'Ich finde keinen Griff. Irgendetwas muss sie öffnen.']]);
        } }
      ]),
      geheimgang: {
        hotspots: [
          { id: 'nische', mark: () => !s('R15'), tap: async (G) => {
            if (s('R15')) { await G.say([['michael', 'Einmal im Dunkeln hinauf reicht mir. Ich habe jetzt eine persönliche Beziehung zu einer Spinne.']]); return; }
            await G.say([
              ['michael', 'Der Gang verzweigt sich oben an der Treppe. Und unsere Taschenlampe hat keine Lust mehr.'],
              ['melanie', 'Dann nehmen wir die Kerze. Schau, wie sich die Flamme neigt. Der Luftzug kennt den Weg.']
            ]);
            G.puzzle('R15');
          } },
          { id: 'raeder', mark: () => s('R15') && !s('R16'), tap: async (G) => {
            if (s('R16')) { await G.say([['melanie', 'Der Mechanismus wurde frisch geölt. Goldgelbes Uhrenöl, das feinste.']]); return; }
            if (!s('R15')) { await G.say([['michael', 'Zahnräder und eine Kurbel. Wofür? Finden wir zuerst heraus, wohin der Gang führt.']]); return; }
            await G.say([
              ['melanie', 'Diese Räder bewegen das Bücherregal oben im Turm. An der Wand steht: „Letztes Rad: 2 Mal nach rechts.“'],
              ['michael', 'Aber ich habe die Kurbel am ersten Rad. Wenn ich falsch drehe, klemmt alles.']
            ]);
            G.puzzle('R16');
          } }
        ]
      },
      turmzimmer: { hotspots: ['kisten', 'regal'].map((id) => ({ id, mark: () => id === 'kisten' && s('R16') && !s('R17'), tap: async (G) => {
        if (s('R17')) { await G.say([['michael', 'Das Regal gleitet jetzt wie Butter. Dahinter liegt der Geheimgang.']]); return; }
        if (!s('R16')) { await G.say(id === 'regal' ? [['melanie', 'Bücher über Uhren und Rätsel. Und am Boden davor sind Kratzspuren. Dieses Regal bewegt sich manchmal.']] : [['michael', 'Schwere Kisten, direkt vor dem Regal. Wer stellt so etwas hierhin?']]); return; }
        await G.say([
          ['michael', 'Das Regal will aufgehen, aber die Kisten stehen im Weg.'],
          ['melanie', 'Dann räumen wir auf. Aber mit Köpfchen, der Platz ist knapp.']
        ]);
        G.puzzle('R17');
      } })) },
      bibliothek: leute([
        ['magnus', 800, 440, 545, async (G) => {
          if (!f('talk_magnus3')) {
            await G.say([
              ['melanie', 'Herr Oberholzer, ich habe Ihr Werk gesucht. „Das Pendel und die Welt“, vier Bände.'],
              ['magnus', 'Ah! Und? Hat es Ihnen gefallen?'],
              ['melanie', 'Es gibt es nicht. Nicht im Regal, nicht im Katalog und nicht in der Fussnote, die Sie zitiert haben.'],
              ['magnus', '… Der Drucker hatte Lieferschwierigkeiten?'],
              ['michael', 'Professor?'],
              ['magnus', 'Nun ja. Kein Professor. Ich verkaufe Regenschirme. In Olten. Aber einem Regenschirmverkäufer zeigt niemand seine Uhren!'],
              ['melanie', 'Und Melchior? Wusste er es?'],
              ['magnus', 'Er hat es am ersten Abend gemerkt und mir trotzdem alles gezeigt. Er sagte, ein guter Schirm sei auch ein Uhrwerk.']
            ]);
            G.setFlag('talk_magnus3');
          } else await G.say([['magnus', 'Falls Sie einmal einen Schirm brauchen: Sechzehn Speichen, Eschengriff, Ihnen mache ich einen Preis.']]);
        }, () => !f('talk_magnus3')]
      ]),
      galerie: leute([
        ['mona', 905, 440, 555, async (G) => {
          if (!f('talk_mona3')) {
            await G.say([
              ['mona', '(mit Michaels Stimme) „Gibt es noch Kuchen?“'],
              ['michael', 'Moment. Das war ich. Aber ich habe gar nichts gesagt!'],
              ['mona', 'Hihi! Das war ich, mein Lieber. Stimmen nachmachen ist mein Fach. Ich kann Sie, ich kann Mathilde, ich kann sogar eine Lawine.'],
              ['melanie', 'Können Sie auch Ihren Onkel?'],
              ['mona', 'Natür… Oh. Nein! Um 23:55 Uhr, das war ich nicht! Das kam aus dem Turm, das schwöre ich bei meiner Garderobe!'],
              ['michael', '(leise) Bei ihr ist nicht einmal die Lawine echt.']
            ]);
            G.setFlag('talk_mona3');
          } else await G.say([['mona', '(mit Kaspars Stimme) „Gewiss, gewiss.“ Gut, nicht wahr?']]);
        }, () => !f('talk_mona3')]
      ]),
      kaminzimmer: leute([
        ['selina', 385, 445, 540, async (G) => {
          await G.say([['selina', 'Wie viele Tropfen es waren, lässt sich ausrechnen. Die Flasche in der Küche ist angeschrieben. Aber zuerst: Finden Sie ihn.']]);
        }],
        ['kaspar', 1000, 435, 545, async (G) => {
          if (!f('talk_kaspar3')) {
            await G.say([
              ['michael', 'Herr Rüttimann, die Katze sitzt auf einem Stapel Papier.'],
              ['kaspar', 'Meine Kopie! Sie hat ein Nest daraus gebaut! Seite drei hat sie sogar beglaubigt. Mit der Pfote.'],
              ['melanie', 'Steht darin, wer das Haus bekommt?'],
              ['kaspar', 'Das darf ich nicht sagen. Aber Seite drei ist ohnehin nicht mehr zu lesen.']
            ]);
            G.setFlag('talk_kaspar3');
          } else await G.say([['kaspar', 'Brr. Gibt es in diesem Haus einen Raum, in dem es nicht zieht?']]);
        }, () => !f('talk_kaspar3')]
      ]),
      halle: leute([], ['beat']),
      kueche: leute([
        ['mathilde', 1350, 465, 525, async (G) => {
          await G.say([['mathilde', 'Eine meiner guten Kerzen fehlt. Und ein Stück Kuchen. Die Kerze verzeihe ich.']]);
        }]
      ])
    }
  };

  async function dschungel(G) {
    if (s('R13')) { await G.say([['melanie', 'Melchiors Brille lag im Topf der Palme. Ohne sie kommt er im Dunkeln nicht weit.']]); return; }
    await G.say([
      ['michael', 'Hier liegt ja mehr herum als in meiner Weste!'],
      ['melanie', 'Dann suchen wir genau. Vielleicht hat jemand im Dunkeln etwas verloren.']
    ]);
    G.puzzle('R13');
  }

  /* ================= RÄTSEL ================= */
  const P = AE.DATA.puzzles;
  P.R12 = {
    nr: 12, chapter: 3, title: 'Die Kerze', kind: 'Mathe', place: 'Wintergarten', points: 40, min: 20, penalty: 4, type: 'time4',
    text: '<p>Die Kerze war neu <b>20 cm</b> lang. Sie brennt <b>4 cm pro Stunde</b> ab. Um <b>01:30 Uhr</b> war sie noch <b>12 cm</b> lang.</p><p><b>Wann wurde sie angezündet?</b></p>',
    cfg: { answer: '2330', art: () => R().kerze(), wrongMsg: 'Rechne nochmals nach.' },
    hints: [H('michael', 'Endlich eine Uhr, die man essen könnte. Fast.'), H('melanie', 'Rechne zuerst aus, wie viel abgebrannt ist.'), H('melanie', '8 cm bei 4 cm pro Stunde. Zähl das von 01:30 zurück.')],
    clue: 'K12',
    after: [
      ['melanie', '23:30 Uhr. Eine halbe Stunde vor Mitternacht.', 'hand'],
      ['michael', 'Da sassen doch alle im Kaminzimmer. Oder nicht alle?'],
      ['melanie', 'Und warum ausgerechnet vor einer leeren Wand?']
    ]
  };
  P.R13 = {
    nr: 13, chapter: 3, title: 'Dschungel aus Glas', kind: 'Suchbild', place: 'Wintergarten', points: 40, min: 20, penalty: 4, type: 'hidden',
    text: '<p>Zwischen den Pflanzen liegen <b>8 Dinge</b>, die dort nichts zu suchen haben. Finde sie alle.</p>',
    cfg: { art: () => R().dschungel(), items: R().dschungelDinge },
    hints: [H('michael', 'Wenn sich etwas bewegt: Das ist die Katze.'), H('melanie', 'Drei Dinge sind grün wie die Blätter.'), H('melanie', 'Schau in den Topf der grossen Palme.')],
    clue: 'K13',
    after: [
      ['melanie', 'Eine Brille! Mit Gravur: „M. Arven“.', 'hand'],
      ['michael', 'Melchior war hier. Und jetzt läuft er ohne Brille herum. Der sieht ja kaum die Hand vor den Augen.'],
      ['melanie', 'Er ist also aus dem Turm hierhergekommen. Ohne dass ihn jemand gesehen hat.']
    ]
  };
  P.R14 = {
    nr: 14, chapter: 3, title: 'Unter Dampf', kind: 'Technik', place: 'Wintergarten', points: 40, min: 20, penalty: 4, type: 'pipes',
    text: '<p>Dreh die Rohrstücke, bis der Dampf vom <b>Kessel</b> (links oben) zum <b>Ventil</b> (rechts unten) kommt. Du brauchst nicht alle Stücke.</p>',
    cfg: {
      w: 5, h: 4, from: [0, 0, 3], to: [4, 3, 1],
      cells: [['L', 0], ['L', 2], ['L', 3], ['I', 0], ['L', 1], ['I', 1], ['I', 0], ['I', 1], ['L', 0], ['I', 1], ['L', 2], ['I', 0], ['L', 1], ['L', 3], ['I', 1], ['L', 0], ['I', 1], ['L', 2], ['I', 0], ['L', 2]]
    },
    hints: [H('michael', 'Fang beim Kessel an, nicht beim Zischen.'), H('melanie', 'Am Rand darf das Dampfrohr nicht nach aussen zeigen.'), H('melanie', 'Der Weg führt zuerst nach unten, dann nach rechts. In der Mitte geht es nochmals ganz hinauf.')],
    clue: 'K14',
    after: [
      ['michael', 'Es zischt! Es klopft! Es … bewegt sich!', 'grin'],
      ['melanie', 'Die Wandplatte gleitet zur Seite. Der Geheimgang!', 'hand']
    ],
    onSolved: async (G) => {
      G.setFlag('gang_offen');
      AE.Audio.sfx('door');
      await G.say([
        ['michael', 'Nach dir. … Nein, warte. Nach mir. Es könnte Spinnen geben.'],
        ['melanie', 'Du hast Angst vor Spinnen, Michael.'],
        ['michael', 'Eben. Dann habe ich es hinter mir.']
      ]);
      await G.goto('geheimgang');
    }
  };
  P.R15 = {
    nr: 15, chapter: 3, title: 'Im Dunkeln', kind: 'Labyrinth', place: 'Geheimgang', points: 40, min: 20, penalty: 4, type: 'maze',
    text: '<p>Führ Melanie und Michael zur <b>Treppe oben rechts</b>. Du siehst nur, was die Kerze beleuchtet. Benutze die Pfeile oder tippe ins Bild.</p>',
    cfg: { w: 9, h: 9, seed: 37, start: 72, goal: 8 },
    hints: [H('michael', 'Rechte Hand an die Wand und los. Igitt, Spinnweben.'), H('melanie', 'Folge dem Luftzug, die Kerzenflamme zeigt ihn an.'), H('melanie', 'Die Flamme neigt sich bei jedem Schritt dorthin, wo es weitergeht. Zeigt sie zurück, dann kehr um.')],
    clue: 'K15',
    after: [
      ['michael', 'Eine Treppe. Noch eine Treppe. Und jetzt … Holz. Ich sehe Buchrücken von hinten!'],
      ['melanie', 'Wir stehen hinter dem Bücherregal im Turmzimmer!', 'hand'],
      ['melanie', 'Melchior ging nie durch die Tür. Er verliess den Turm durch diesen Gang.'],
      ['michael', 'Das Regal klemmt. Aber unten waren doch Zahnräder.']
    ]
  };
  P.R16 = {
    nr: 16, chapter: 3, title: 'Fünf Zahnräder', kind: 'Mathe / Technik', place: 'Geheimgang', points: 40, min: 20, penalty: 4, type: 'choice',
    text: '<p>Fünf Räder greifen in einer Reihe ineinander. Das erste hat <b>12 Zähne</b> und die Kurbel, das letzte hat <b>36 Zähne</b>. Das letzte Rad soll sich genau <b>2 Mal nach rechts</b> drehen.</p><p><b>Wie drehst du die Kurbel?</b></p>',
    cfg: {
      cols: 2, answer: 'r6', art: () => R().raeder(),
      options: [['l3', '3 Mal nach links', 'Weder die Anzahl noch die Richtung stimmt.'], ['r3', '3 Mal nach rechts', 'Die Richtung stimmt, die Anzahl nicht.'], ['l6', '6 Mal nach links', 'Die Anzahl stimmt, die Richtung nicht.'], ['r6', '6 Mal nach rechts', ''], ['r12', '12 Mal nach rechts', 'Die Richtung stimmt, die Anzahl nicht.'], ['l12', '12 Mal nach links', 'Weder die Anzahl noch die Richtung stimmt.']].map(([id, label, why]) => ({ id, label, why }))
    },
    hints: [H('michael', 'Nachbarräder streiten sich immer: Dreht eins links, dreht das andere rechts.'), H('melanie', 'Die Räder dazwischen ändern nur die Richtung, nicht die Anzahl.'), H('melanie', '2 Umdrehungen sind 72 Zähne. Wie oft passt 12 hinein?')],
    clue: 'K16',
    after: [
      ['michael', 'Sechs Mal rechts … und oben rumpelt es! Dann stockt es wieder.'],
      ['melanie', 'Auf der anderen Seite versperrt etwas das Regal. Die Kisten im Turmzimmer!'],
      ['melanie', 'Und noch etwas: Die Räder sind frisch geölt. Mit feinem, goldgelbem Uhrenöl.', 'hand'],
      ['michael', 'Also nichts wie hinauf. Diesmal bitte über die normale Treppe.']
    ]
  };
  const stueck = (t) => ({ id: t[0], x: +t[1], y: +t[2], len: +t[3], dir: t[4], target: t[0] === 't' });
  P.R17 = {
    nr: 17, chapter: 3, title: 'Das klemmende Regal', kind: 'Schieberätsel', place: 'Turmzimmer', points: 40, min: 20, penalty: 4, type: 'blocks',
    text: '<p>Schieb die Kisten aus dem Weg, damit das <b>rote Bücherregal</b> ganz nach rechts gleiten kann.</p>',
    cfg: {
      w: 6, h: 6, exit: { side: 'right', row: 2 },
      pieces: ['t122h', 'a432h', 'b252h', 'c303h', 'd143h', 'e412v', 'f132h', 'g313v', 'h052h', 'i012v', 'j102v'].map(stueck),
      pieceArt: (p, w, h) => (p.target ? R().regal(w, h) : R().kiste(p, w, h))
    },
    hints: [H('michael', 'Die langen Kisten zuerst. Und Achtung, Zehen!'), H('melanie', 'Das Regal braucht nur einen freien Weg nach rechts.'), H('melanie', 'Die lange senkrechte Kiste muss ganz nach unten.')],
    clue: 'K17',
    get after() { return AE.X('r17').after; },
    onSolved: async (G) => { await G.chapterEnd(3); }
  };

  Object.assign(AE.DATA.clues, {
    K12: { title: 'Die Kerze vor der Wand', text: 'Um 23:30 Uhr zündete jemand im Wintergarten eine Kerze an. Direkt vor der Wand, hinter der der Geheimgang liegt.' },
    K13: { title: 'Melchiors Brille', text: 'Melchiors Brille lag im Topf der grossen Palme. Ohne sie sieht er kaum die Hand vor den Augen.' },
    K14: { title: 'Der Geheimgang', text: 'Dampf aus der alten Heizung öffnet eine Wandplatte im Wintergarten. Dahinter beginnt ein Geheimgang.' },
    K15: { title: 'Hinter dem Regal', text: 'Der Gang endet hinter dem Bücherregal im Turmzimmer. Melchior ging nie durch die Tür!' },
    K16: { title: 'Frisches Uhrenöl', text: 'Der Mechanismus im Geheimgang wurde vor Kurzem geölt, mit feinem, goldgelbem Uhrenöl.' },
    get K17() { return AE.X('r17').clue; }
  });

  AE.DATA.questions.push(
    { id: 'Q10', text: 'Wer zündete um 23:30 Uhr die Kerze an?', show: () => s('R12'), done: () => s('R29'), get answer() { return AE.X('q10'); } },
    { id: 'Q11', text: 'Wer kennt die Geheimgänge?', show: () => s('R08'), done: () => f('talk_beat3'), answer: 'Melchior und Beat. Beat musste schwören, nichts zu verraten.' }
  );
  AE.DATA.facts.push(
    { who: 'beat', text: 'Kennt die Geheimgänge seit Jahren. Er hatte Melchior versprochen zu schweigen.', show: () => f('talk_beat3') },
    { who: 'magnus', text: 'Ist gar kein Professor. Er verkauft Regenschirme in Olten.', show: () => f('talk_magnus3') },
    { who: 'mona', text: 'Kann Stimmen täuschend echt nachmachen, auch die von Melchior.', show: () => f('talk_mona3') },
    { who: 'kaspar', text: 'Seine Testament-Kopie ist wieder da. Die Katze hatte sie.', show: () => f('talk_kaspar3') }
  );
})();
;
/* Haus der dreizehn Uhren – Kapitel 4 „Spuren im Schnee“
   Texte, die etwas verraten würden, stehen kodiert in data/geheim.js (AE.X). */
(function () {
  const { H, leute } = AE.DATA, s = AE.solved, f = AE.flag;
  const R = () => AE.Art.raetsel;
  const vorKisten = () => ['R18', 'R19', 'R20', 'R21', 'R22'].every(s);

  AE.DATA.chapters[4] = {
    nr: 4, title: 'Spuren im Schnee', puzzles: ['R18', 'R19', 'R20', 'R21', 'R22', 'R23'], startScene: 'halle',
    wagons: {
      turm: { scene: 'turmzimmer', open: () => true },
      galerie: { scene: 'galerie', open: () => true },
      bibliothek: { scene: 'bibliothek', open: () => true },
      halle: { scene: 'halle', open: () => true },
      kamin: { scene: 'kaminzimmer', open: () => true },
      kueche: { scene: 'kueche', open: () => true },
      winter: { scene: 'wintergarten', open: () => true },
      gang: { scene: 'geheimgang', open: () => true },
      werkstatt: { scene: 'werkstatt', open: () => true },
      draussen: { scene: 'vorplatz', open: () => true }
    },
    lockedText: 'Dieser Raum steht auf keinem Plan. Vielleicht finden wir ihn trotzdem.',
    get intro() { return AE.X('k4intro'); },
    objective: () => {
      const l = [];
      if (!s('R18')) l.push('Untersuche die Fussspur auf dem Vorplatz.');
      if (!s('R19')) l.push('Öffne den Tresor in der Werkstatt.');
      else if (!s('R20')) l.push('Richte in der Werkstatt den Lichtstrahl auf das Glasauge.');
      if (!s('R21')) l.push('Probiere das Grammofon in der Werkstatt aus.');
      if (s('R18') && !s('R22')) l.push('Rechne in der Küche nach, wie viele Tropfen aus der Flasche fehlen.');
      if (l.length) return l;
      if (!s('R23')) return ['Räum in der Werkstatt die Kisten weg.'];
      return ['Kapitel 4 ist gelöst!'];
    },
    scenes: {
      vorplatz: { hotspots: [
        { id: 'spuren', mark: () => !s('R18'), tap: async (G) => {
          if (s('R18')) { await G.say([['melanie', 'Um halb eins ging hier jemand zum Schneemann und wieder zurück.']]); return; }
          await G.say([
            ['melanie', 'Eine einzelne Spur. Sie führt vom Haus zum Schneemann und wieder zurück.'],
            ['michael', 'Darin liegen genau sechs Zentimeter Neuschnee. Ich habe mit dem Kuchenmesser gemessen.'],
            ['melanie', 'Du hast ein Kuchenmesser dabei?'],
            ['michael', 'Man weiss ja nie.']
          ]);
          G.puzzle('R18');
        } }
      ] },
      werkstatt: leute([
        ['beat', 610, 465, 520, async (G) => {
          if (!f('talk_beat4')) {
            await G.say([
              ['melanie', 'Herr Infanger, war der Keller heute Nacht immer abgeschlossen?'],
              ['beat', 'Um Mitternacht offen. Um eins zu. Schlüssel steckte verdreht.'],
              ['michael', 'Und Sie waren nebenan bei der Heizung. Haben Sie nichts gehört?'],
              ['beat', 'Hat gerumpelt. Dachte, das sind die Rohre.'],
              ['beat', 'Der Chef hat mir übrigens heute einen neuen Vertrag hingelegt. Fünf Jahre. Lag unter meiner Zange. Hab ihn erst jetzt gesehen.']
            ]);
            G.setFlag('talk_beat4');
          } else await G.say([['beat', 'Gute Werkbank. Nichts anfassen. Du darfst, Michael.']]);
        }, () => !f('talk_beat4')]
      ], [], [
        { id: 'tresor', mark: () => !s('R19'), tap: async (G) => {
          if (s('R19')) { await G.say([['melanie', '„Stiftung – um Mitternacht übergeben“. Aber übergeben wurde nichts.']]); return; }
          await G.say([
            ['michael', 'Ein Tresor mit vier Stellen! Und auf der Tür steht: 1 – 1 – 2 – 3 – 5 – 8 – Fragezeichen – Fragezeichen.'],
            ['melanie', 'Melchior kann nicht einmal einen Tresor abschliessen, ohne ein Rätsel daraus zu machen.']
          ]);
          G.puzzle('R19');
        } },
        { id: 'lampe', mark: () => s('R19') && !s('R20'), tap: async (G) => {
          if (s('R20')) { await G.say([['melanie', 'An der Wand sieht man den Hausplan. Mit einem Raum zu viel, genau hinter den Kisten.']]); return; }
          if (!s('R19')) { await G.say([['michael', 'Eine Lampe und fünf Spiegel. Hübsch. Aber zuerst will ich wissen, was im Tresor ist.']]); return; }
          await G.say([
            ['melanie', 'Im Tresor klebte ein Zettel: „Das Auge zeigt, was fehlt.“ Und dort oben an der Wand ist ein Auge aus Glas.'],
            ['michael', 'Und hier ist eine Lampe. Und dazwischen stehen fünf Spiegel im Weg. Oder eben nicht im Weg.']
          ]);
          G.puzzle('R20');
        } },
        { id: 'grammofon', mark: () => !s('R21'), tap: async (G) => {
          if (s('R21')) { await G.say(AE.X('r21').after.slice(1, 2)); return; }
          await G.say([
            ['michael', 'Es will nicht spielen. Aber die fünf Tasten leuchten der Reihe nach auf.'],
            ['melanie', 'Vielleicht müssen wir die Folge nachspielen, damit der Arm sich senkt.']
          ]);
          G.puzzle('R21');
        } },
        { id: 'kisten', mark: () => vorKisten() && !s('R23'), hide: () => f('kisten_weg'), tap: async (G) => {
          if (!vorKisten()) { await G.say([['michael', 'Ein Berg aus Kisten. Den räume ich nicht weg, bevor ich weiss, wozu.'], ['melanie', 'Dann schauen wir uns zuerst alles andere an.']]); return; }
          await G.say([
            ['melanie', 'Der Raum auf dem Plan liegt genau hinter diesen Kisten.'],
            ['michael', 'Natürlich liegt er dort. Er liegt nie hinter einem Sofa.']
          ]);
          G.puzzle('R23');
        } },
        { id: 'kellertuer', img: [1366, 392, 170, 382], hide: () => !f('kisten_weg'), tap: async (G) => { await G.say([['michael', 'Die Tür rührt sich nicht. Ohne Kurbel haben wir keine Chance.']]); } }
      ]),
      kueche: leute([
        ['mathilde', 1350, 465, 525, async (G) => {
          if (!f('talk_mathilde4')) {
            await G.say([
              ['melanie', 'Frau Zgraggen, im Küchenschrank liegt eine Quittung. „Taschenuhr, 800 Franken.“'],
              ['mathilde', '… Ich verkaufe alte Uhren. Kleine, kaputte, die niemand vermisst. Seit zwei Jahren.'],
              ['michael', 'Für einen neuen Mantel?'],
              ['mathilde', 'Für die Heizung! Das Holz, das Öl, das Dach. Früher hat die Stiftung bezahlt. Seit zwei Jahren kommt nichts mehr. Fragen Sie mich nicht, warum.'],
              ['mathilde', 'Herr Arven weiss von nichts. Er denkt, warm wird es von allein.']
            ]);
            G.setFlag('talk_mathilde4');
          } else await G.say([['mathilde', 'Dreissig Jahre lang habe ich in diesem Haus nie gefroren. Und so soll es bleiben.']]);
        }, () => !f('talk_mathilde4')]
      ], [], [
        { id: 'flasche', mark: () => s('R18') && !s('R22'), tap: async (G) => {
          if (s('R22')) { await G.say([['melanie', '35 Tropfen statt 5. Das war kein Versehen.']]); return; }
          if (!s('R18')) { await G.say([['melanie', 'Melchiors Schlaftropfen. 16 Milliliter sind noch drin. Das rechnen wir später nach, zuerst schauen wir draussen nach der Spur, bevor sie zuschneit.']]); return; }
          await G.say([
            ['melanie', 'Zu Beginn waren 20 Milliliter in der Flasche. Mathilde führt über alles Buch: neun Abende, je fünf Tropfen.'],
            ['michael', 'Und heute? Heute hat jemand nicht Buch geführt.']
          ]);
          G.puzzle('R22');
        } }
      ]),
      kaminzimmer: leute([
        ['selina', 385, 445, 540, async (G) => {
          if (s('R22') && !f('talk_selina4')) {
            await G.say([
              ['melanie', 'Es waren 35 Tropfen, Frau Doktor. Sie müssen uns jetzt sagen, was das bedeutet.'],
              ['selina', '… Gut. Wenn es um seine Gesundheit geht, darf ich. Sein Herz ist nicht mehr das jüngste. Er soll schlafen statt nächtelang Räder zu feilen. Darum haben wir gestritten.'],
              ['selina', '35 Tropfen bringen ihn nicht in Gefahr, aber er schläft davon viele Stunden wie ein Stein. Er darf nur nicht auskühlen.'],
              ['michael', 'Dann hoffen wir, dass er ein warmes Versteck hat.']
            ]);
            G.setFlag('talk_selina4');
          } else if (s('R18') && !f('talk_selina4a')) {
            await G.say([
              ['michael', 'Die Spur im Schnee stammt von Ihren Stiefeln, Frau Doktor.'],
              ['selina', 'Von meinen Stiefeln vielleicht. Aber nicht von meinen Füssen! Die Stiefel standen die ganze Zeit in der Halle. Da kann jeder hineinschlüpfen.'],
              ['melanie', 'Das stimmt leider.']
            ]);
            G.setFlag('talk_selina4a');
          } else await G.say([['selina', 'Ich habe drei Decken bereitgelegt. Für den Moment, in dem Sie ihn finden.']]);
        }, () => (s('R22') && !f('talk_selina4')) || (s('R18') && !f('talk_selina4a'))],
        ['kaspar', 1000, 435, 545, async (G) => {
          if (s('R19') && !f('talk_kaspar4')) {
            await G.say([
              ['melanie', 'Herr Rüttimann, was ist das für eine Stiftung?'],
              ['kaspar', 'Die Arven-Stiftung. Sie hilft jungen Uhrmachern und zahlt den Unterhalt des Hauses. Ich führe die Bücher. Zahlen, nichts als Zahlen, sehr langweilig.'],
              ['michael', 'Und was war in der Mappe?'],
              ['kaspar', 'Nun, eben die Bücher. Und der Entscheid, was mit dem Haus geschieht. Höchst bedauerlich, dass sie weg ist.']
            ]);
            G.setFlag('talk_kaspar4');
          } else await G.say([['kaspar', 'Dürfte ich um eine zweite Wärmflasche bitten? Die erste ist nur noch eine Flasche.']]);
        }, () => s('R19') && !f('talk_kaspar4')]
      ]),
      bibliothek: leute([
        ['magnus', 800, 440, 545, async (G) => {
          if (!f('talk_magnus4')) {
            await G.say([
              ['magnus', 'Darf ich etwas beichten? Ich wollte Melchior heute 9000 Franken bieten. Für seine letzte Erfindung. Meine ganzen Ersparnisse.'],
              ['melanie', 'Und hätten Sie auch etwas anderes getan, um sie zu bekommen?'],
              ['magnus', 'Ich habe an der Werkstatttür gelauscht. Zweimal. Ich hörte nur Ticken und einen Mann, der über seine eigenen Witze lacht.']
            ]);
            G.setFlag('talk_magnus4');
          } else await G.say([['magnus', 'Regenschirme sind ehrlich. Entweder man wird nass oder nicht.']]);
        }, () => !f('talk_magnus4')]
      ]),
      galerie: leute([
        ['mona', 905, 440, 555, async (G) => {
          if (s('R21') && !f('talk_mona4')) {
            await G.say([
              ['mona', 'Eine Platte? Ich, eine Schauspielerin, falle auf eine SCHALLPLATTE herein?'],
              ['michael', 'Sie war sehr überzeugend.'],
              ['mona', 'Natürlich war sie das. Das Talent liegt in der Familie.']
            ]);
            G.setFlag('talk_mona4');
          } else await G.say([['mona', 'Ich übe gerade „besorgte Nichte“. Dabei bin ich wirklich besorgt. Das ist sehr verwirrend.']]);
        }, () => s('R21') && !f('talk_mona4')]
      ]),
      wintergarten: leute([], ['beat'])
    }
  };

  /* ================= RÄTSEL ================= */
  const P = AE.DATA.puzzles;
  P.R18 = {
    nr: 18, chapter: 4, title: 'Neuschnee', kind: 'Mathe', place: 'Vorplatz', points: 50, min: 25, penalty: 5, type: 'time4',
    text: '<p>Es schneit die ganze Nacht gleichmässig: <b>3 cm pro Stunde</b>. Um <b>02:30 Uhr</b> liegen in der Fussspur <b>6 cm Neuschnee</b>.</p><p><b>Wann ist die Spur entstanden?</b></p>',
    cfg: { answer: '0030', art: () => R().spur(), wrongMsg: 'Zu dieser Zeit wäre die Schneeschicht anders hoch.' },
    hints: [H('michael', 'Schneeschaufeln hat mich noch nie etwas gelehrt. Bis jetzt.'), H('melanie', 'Wie lange braucht es für 6 cm?'), H('melanie', 'Zähl diese Zeit von 02:30 zurück.')],
    clue: 'K18',
    after: [
      ['melanie', '00:30 Uhr. Da suchten alle im Haus nach Melchior.', 'hand'],
      ['michael', 'Alle bis auf einen. Und das Profil kenne ich: Das sind die Stiefel von Doktor Camenisch!'],
      ['melanie', 'Die Stiefel, ja. Aber die standen in der Halle, für alle erreichbar. Und was sucht man mitten in der Nacht bei einem Schneemann?']
    ]
  };
  P.R19 = {
    nr: 19, chapter: 4, title: 'Melchiors Tresor', kind: 'Zahlenfolge', place: 'Werkstatt', points: 50, min: 25, penalty: 5, type: 'code',
    text: '<p>Auf dem Tresor steht: <b>1 – 1 – 2 – 3 – 5 – 8 – ? – ?</b></p><p>Die beiden nächsten Zahlen ergeben zusammen den vierstelligen <b>Code</b>.</p>',
    cfg: { answer: '1321', art: () => R().tresor(), wrongMsg: 'Der Griff bewegt sich nicht.' },
    hints: [H('michael', 'Die Schnecken in Mamas Garten rechnen auch so. Ehrlich!'), H('melanie', 'Schau dir immer zwei Zahlen nebeneinander an.'), H('melanie', '3 + 5 = 8. Und 5 + 8?')],
    clue: 'K19',
    after: [
      ['michael', '13 und 21! Offen. Und drin ist … Luft. Beste Bergluft.'],
      ['melanie', 'Auf dem Etikett steht: „Stiftung – um Mitternacht übergeben“. Hier lag also die Mappe.', 'hand'],
      ['melanie', 'Und innen klebt ein Zettel: „Das Auge zeigt, was fehlt.“']
    ]
  };
  P.R20 = {
    nr: 20, chapter: 4, title: 'Licht um die Ecke', kind: 'Technik', place: 'Werkstatt', points: 50, min: 25, penalty: 5, type: 'mirrors',
    text: '<p>Dreh die <b>5 Spiegel</b> so, dass der Lichtstrahl der Lampe das <b>Glasauge</b> oben rechts trifft.</p>',
    cfg: { w: 7, h: 5, lamp: [0, 4, 1], eye: [6, 0], mirrors: [[2, 4], [2, 1], [4, 1], [4, 3], [6, 3]], walls: [[1, 2], [3, 3], [5, 1], [0, 1]], start: [1, 3, 0, 1, 2] },
    hints: [H('michael', 'Bitte nicht in meine Augen.'), H('melanie', 'Beginn beim Glasauge und geh rückwärts.'), H('melanie', 'Der dritte Spiegel schickt das Licht nach unten.')],
    clue: 'K20',
    after: [
      ['michael', 'Volltreffer! Und jetzt erscheint an der Wand … ein Hausplan!'],
      ['melanie', 'Zähl die Räume. Hier unten ist einer eingezeichnet, der auf keinem anderen Plan steht.', 'hand'],
      ['michael', 'Direkt neben der Werkstatt. Da steht aber nur ein Berg Kisten.']
    ]
  };
  P.R21 = {
    nr: 21, chapter: 4, title: 'Das Grammofon', kind: 'Merken', place: 'Werkstatt', points: 50, min: 25, penalty: 5, type: 'melody',
    text: '<p>Spiel die Tonfolge nach. Jede Taste hat eine <b>Farbe</b> und ein <b>Symbol</b> und leuchtet auf. Es geht also auch ohne Ton.</p><p>Die Folge kommt in drei Teilen und wird jedes Mal um vier Töne länger.</p>',
    cfg: { parts: [[0, 2, 4, 3], [0, 2, 4, 1], [0, 2, 3, 0]] },
    hints: [H('michael', 'Ich habe die Musikalität eines Schraubenziehers. Das ist deins.'), H('melanie', 'Die Folge besteht aus drei gleichen Anfängen.'), H('melanie', 'Merk dir immer nur vier Töne aufs Mal. Jede Gruppe beginnt mit Kreis und Quadrat.')],
    clue: 'K21',
    get after() { return AE.X('r21').after; }
  };
  P.R22 = {
    nr: 22, chapter: 4, title: 'Die Tropfenflasche', kind: 'Mathe', place: 'Küche', points: 50, min: 25, penalty: 5, type: 'keypad',
    text: '<p>Eine volle Flasche hat <b>20 ml</b>. <b>1 ml sind 20 Tropfen.</b> An den letzten <b>9 Abenden</b> nahm Melchior je <b>5 Tropfen</b>. Heute Nacht sind noch <b>16 ml</b> übrig.</p><p><b>Wie viele Tropfen kamen heute in den Tee?</b></p>',
    cfg: { answer: '35', max: 3, suffix: 'Tropfen', art: () => R().flasche(), wrongMsg: 'Rechne nochmals nach.' },
    hints: [H('michael', 'Ich nehme meinen Kaffee ja ohne.'), H('melanie', 'Wie viele Tropfen fehlen insgesamt?'), H('melanie', 'Zieh die neun Abende davon ab.')],
    clue: 'K22',
    after: [
      ['melanie', '35 Tropfen. Sieben Mal so viele wie sonst.', 'hand'],
      ['michael', 'Da ist niemandem die Hand ausgerutscht. Das war Absicht.'],
      ['melanie', 'Und die Flasche stand für alle offen in der Küche. Reden wir mit Doktor Camenisch.']
    ]
  };
  const stueck = (t) => ({ id: t[0], x: +t[1], y: +t[2], len: +t[3], dir: t[4], target: t[0] === 't' });
  P.R23 = {
    nr: 23, chapter: 4, title: 'Kisten im Keller', kind: 'Schieberätsel', place: 'Werkstatt', points: 50, min: 25, penalty: 5, type: 'blocks',
    text: '<p>Schieb die Kisten so, dass die goldene <b>Werkbank auf Rollen</b> nach rechts hinausfahren kann. Dann ist der Weg frei.</p>',
    cfg: {
      w: 6, h: 6, exit: { side: 'right', row: 2 },
      pieces: ['t122h', 'a033v', 'b342h', 'c353h', 'd002h', 'e502v', 'f302h', 'g413v', 'h113h', 'i532v', 'j232v', 'k322v'].map(stueck),
      pieceArt: (p, w, h) => (p.target ? R().werkbank(w, h) : R().kiste(p, w, h))
    },
    hints: [H('michael', 'Wer lagert so? Ach so, ich.'), H('melanie', 'Die Werkbank muss zuerst selbst ein Stück ausweichen, nach links.'), H('melanie', 'Die lange senkrechte Kiste rechts muss am Schluss ganz unten stehen.')],
    clue: 'K23',
    flag: 'kisten_weg',
    get after() { return AE.X('r23').after; },
    onSolved: async (G) => { await G.chapterEnd(4); }
  };
  Object.assign(AE.DATA.clues, {
    K18: { title: 'Die Spur um halb eins', text: 'Um 00:30 Uhr ging jemand zum Schneemann und zurück, während alle anderen Melchior suchten. Der Abdruck passt zu den Stiefeln von Dr. Camenisch, die für alle in der Halle standen.' },
    K19: { title: 'Der leere Tresor', text: 'Der Tresor ist leer. Auf dem Etikett steht: „Stiftung – um Mitternacht übergeben“. Hier lag die Mappe.' },
    K20: { title: 'Ein Raum zu viel', text: 'Das Licht zeigt einen Hausplan mit einem Raum, den es nicht geben dürfte. Er liegt gleich neben der Werkstatt.' },
    K21: AE.X('r21').clue,
    K22: { title: '35 Tropfen', text: 'In den Tee kamen 35 Schlaftropfen, sieben Mal so viele wie sonst. Das war kein Versehen. Die Flasche stand für alle offen in der Küche.' },
    K23: AE.X('r23').clue
  });
  AE.DATA.questions.push(
    { id: 'Q12', text: 'Wo ist die Mappe der Stiftung?', show: () => s('R19'), done: () => f('finale_geloest'), answer: 'In der Hülle einer Wärmflasche.' },
    { id: 'Q13', text: 'Was hat jemand nachts beim Schneemann gemacht?', show: () => s('R18'), done: () => s('R25'), answer: 'Eine Kurbel versteckt.' }
  );
  AE.DATA.facts.push(
    { who: 'mathilde', text: 'Verkauft heimlich alte Uhren, um die Heizung zu bezahlen. Von der Stiftung kommt seit zwei Jahren kein Geld mehr.', show: () => f('talk_mathilde4') },
    { who: 'selina', text: 'Sagt, jemand anders müsse ihre Stiefel getragen haben.', show: () => f('talk_selina4a') },
    { who: 'selina', text: 'Stritt mit Melchior, weil er sein Herz schonen und mehr schlafen soll.', show: () => f('talk_selina4') },
    { who: 'kaspar', text: 'Führt die Bücher der Arven-Stiftung.', show: () => f('talk_kaspar4') },
    { who: 'magnus', text: 'Wollte Melchior seine ganzen Ersparnisse für die letzte Erfindung bieten.', show: () => f('talk_magnus4') },
    { who: 'beat', text: 'Hörte nach Mitternacht im Keller etwas rumpeln. Melchior hat ihm einen neuen Vertrag hingelegt.', show: () => f('talk_beat4') }
  );
})();
;
/* Haus der dreizehn Uhren – Kapitel 5 „Die dreizehnte Uhr“
   Texte, die etwas verraten würden, stehen kodiert in data/geheim.js (AE.X). */
(function () {
  const { H, leute } = AE.DATA, s = AE.solved, f = AE.flag, X = AE.X;
  const R = () => AE.Art.raetsel;
  const vorTuer = () => s('R25') && s('R28');
  const vorVerhoer = () => ['R24', 'R26', 'R29'].every(s);

  AE.DATA.chapters[5] = {
    nr: 5, title: 'Die dreizehnte Uhr', puzzles: ['R24', 'R25', 'R26', 'R27', 'R28', 'R29', 'R30'], startScene: 'kaminzimmer',
    wagons: Object.assign({}, AE.DATA.chapters[4].wagons, {
      kammer: { scene: 'uhrenkammer', open: () => s('R29'), locked: 'Die Tür im Keller geht nicht auf. Uns fehlen die Kurbel und der richtige Zeitpunkt.' }
    }),
    lockedText: 'Dort kommen wir noch nicht hinein.',
    get intro() { return X('k5intro'); },
    objective: () => {
      if (AE.state.caseSolved) return ['Der Fall ist gelöst! Tippe im Kaminzimmer auf den Tisch.'];
      if (s('R30')) return ['Tippe im Kaminzimmer auf den Tisch und sag, wer es war.'];
      const l = [];
      if (!s('R24')) l.push('Kläre im Kaminzimmer, wer um 00:30 Uhr wo war.');
      if (!s('R25')) l.push('Sieh dir den Schneemann auf dem Vorplatz genau an.');
      else if (!s('R26')) l.push('Vergleiche in der Werkstatt den Ölfleck (Werkbank).');
      if (!s('R27')) l.push('In der dreizehnten Uhr im Turm ist etwas eingraviert.');
      else if (!s('R28')) l.push('Finde heraus, wann die drei Glocken im Turm zusammen läuten.');
      if (vorTuer() && !s('R29')) l.push('Öffne mit der Kurbel die Tür in der Werkstatt.');
      if (l.length) return l;
      return ['Alle sind im Kaminzimmer. Zeit für ein Kreuzverhör am Tisch.'];
    },
    scenes: {
      kaminzimmer: leute([
        ['mona', 150, 430, 560, async (G) => { await G.say([['mona', s('R29') ? 'Er lebt! Ich weine. Echte Tränen, sehen Sie? Die sind viel nasser als die anderen.' : 'Drei Uhr nachts, und ich habe noch keinen Applaus bekommen.']]); }],
        ['selina', 385, 445, 540, async (G) => { await G.say([['selina', s('R29') ? 'Ihm geht es gut. Er schläft tief und fest. Mehr müssen Sie im Moment nicht wissen.' : 'Jede Stunde zählt. Was brauchen Sie von mir?']]); }],
        ['magnus', 1010, 435, 550, async (G) => { await G.say([['magnus', s('R29') ? 'Eine Uhrenkammer! Unter meinen Füssen! Und ich habe die ganze Zeit in der Bibliothek gesucht.' : 'Ich sage nichts mehr. Nur noch Tatsachen. Tatsache ist: Mir ist nicht wohl.']]); }],
        ['kaspar', 1440, 440, 545, async (G) => { await G.say([['kaspar', s('R29') ? 'Er ist gefunden? Welch eine … Erleichterung. Gewiss, gewiss.' : 'Meine Füsse sind zwei Eiszapfen. Aber fragen Sie ruhig.']]); }]
      ], [], [
        { id: 'tisch', mark: () => !s('R24') || (vorVerhoer() && !AE.state.gameFinished), tap: async (G) => {
          if (s('R30')) { await AE.Finale.start(G); return; }
          if (!s('R24')) {
            await G.say([
              ['michael', 'Ich habe alle nochmals befragt. Diesmal nicht „Wo waren Sie?“, sondern „Wen haben Sie gesehen?“'],
              ['melanie', 'Sehr gut. Mach eine Tabelle, dann sehen wir, wer einen Zeugen hat.']
            ]);
            G.puzzle('R24'); return;
          }
          if (!vorVerhoer()) { await G.say([['melanie', 'Vier Alibis sind geklärt. Für den Rest brauchen wir noch mehr als Aussagen.']]); return; }
          await G.say([
            ['melanie', 'Bitte setzen Sie sich alle. Wir haben noch ein paar Fragen.'],
            ['michael', 'Und diesmal hören wir ganz genau hin.']
          ]);
          G.puzzle('R30');
        } }
      ]),
      vorplatz: { hotspots: [
        { id: 'schneemann', mark: () => !s('R25'), tap: async (G) => {
          if (s('R25')) { await G.say([['michael', 'Jetzt hat er nur noch einen Arm. Tut mir leid, Kumpel.']]); return; }
          await G.say([
            ['melanie', 'Um halb eins war jemand genau hier. Was hat er mit dem Schneemann gemacht?'],
            ['michael', 'Beat sagt, sie hätten ihm nur Hut, Schal, Besen, Knöpfe und eine Rübe gegeben. Und zwei Arme aus Holz.']
          ]);
          G.puzzle('R25');
        } }
      ] },
      werkstatt: { hotspots: [
        { id: 'bank', mark: () => s('R25') && !s('R26'), tap: async (G) => {
          if (s('R26')) { await G.say([['melanie', 'Probe 5. Das gleiche Öl, der gleiche goldene Rand.']]); return; }
          if (!s('R25')) { await G.say([['michael', 'Hier wäre genug Licht, um etwas ganz genau anzuschauen. Wir brauchen nur noch das Etwas.']]); return; }
          await G.say([
            ['melanie', 'An der Kurbel klebt ein Ölfleck. Wer sie abgezogen hat, hat sich schmutzig gemacht.'],
            ['michael', 'Alle haben ihre staubigen Sachen zum Lüften in den Keller gehängt. Ohne Namen, leider. Ich habe von jedem Fleck einen Abdruck gemacht. Sechs Stück.']
          ]);
          G.puzzle('R26');
        } },
        { id: 'fotos', mark: () => !f('foto'), tap: async (G) => {
          await G.say(X('foto').text);
          if (!f('foto')) { G.setFlag('foto'); AE.addClue('K_FOTO'); AE.Audio.sfx('clue'); AE.toast('Neuer Hinweis im Notizbuch: ' + X('foto').clue.title, 2600); }
        } },
        { id: 'kellertuer', mark: () => vorTuer() && !s('R29'), tap: async (G) => {
          if (s('R29')) { G.goto('uhrenkammer'); return; }
          if (!s('R25')) { await G.say([['michael', 'Ohne Kurbel haben wir keine Chance. Wo versteckt man so ein Ding?']]); return; }
          if (!vorTuer()) { await G.say([['michael', 'Die Kurbel passt! Aber die Tür will noch wissen, wie spät es sein soll.'], ['melanie', 'Dann suchen wir die Antwort im Turm, bei der dreizehnten Uhr.']]); return; }
          G.setFlag('kurbel_drin');
          AE.Game.refresh();
          await G.say([
            ['michael', 'Kurbel drauf, Zeiger auf ein Uhr … Sie dreht sich! Aber jetzt leuchtet das Zifferblatt.'],
            ['melanie', 'Es fehlt noch ein letztes Rätsel. „Teile die Zeit gerecht.“']
          ]);
          G.puzzle('R29');
        } }
      ] },
      turmzimmer: { hotspots: [
        { id: 'uhr', mark: () => !s('R27'), tap: async (G) => {
          if (s('R27')) { await G.say([['melanie', '„Die Tür öffnet sich um eins.“ Es stand die ganze Zeit in der Uhr.']]); return; }
          await G.say([
            ['michael', 'Schau, im Zifferblatt ist etwas eingraviert! „QVR GHRE …“ Das ist Rätoromanisch, oder?'],
            ['melanie', 'Nein. Das ist eine Geheimschrift. Und wir stehen vor der dreizehnten Uhr.']
          ]);
          G.puzzle('R27');
        } },
        { id: 'glocken', mark: () => s('R27') && !s('R28'), tap: async (G) => {
          if (s('R28')) { await G.say([['michael', 'Alle drei zusammen um eins. Meine Ohren haben es sich gemerkt.']]); return; }
          if (!s('R27')) { await G.say([['michael', 'Drei Glocken. Auf jeder steht eine Zahl. Noch weiss ich nicht, wozu.']]); return; }
          await G.say([
            ['melanie', 'Die Tür öffnet sich um eins. Aber woher weiss sie, dass es eins ist?'],
            ['michael', 'Von den Glocken? Wenn alle drei gleichzeitig läuten, spürt man das bis in den Keller.']
          ]);
          G.puzzle('R28');
        } }
      ] },
      uhrenkammer: { chars: X('kammer').chars.map((c) => Object.assign({}, c, { x: 812, y: 524, h: 560, clip: 862 })), overlay: () => (AE.state.caseSolved ? '' : AE.Art.decke()) },
      kueche: leute([
        ['mathilde', 1350, 465, 525, async (G) => { await G.say([['mathilde', s('R29') ? 'Ich koche Hühnersuppe. Wenn er aufwacht, hat er Hunger. Und dann bekommt er zuerst die Suppe und danach die Meinung gesagt.' : 'Es ist halb vier. Wer jetzt noch Kuchen will, muss mir zuerst Herrn Arven bringen.']]); }]
      ]),
      halle: leute([
        ['beat', 420, 455, 530, async (G) => { await G.say([['beat', s('R29') ? 'Gut, dass ihr ihn habt. Sehr gut.' : 'Schneemann ist komisch. Hat einen dünneren Arm als gestern.'], ['michael', s('R29') ? '(leise) Er hat „sehr“ gesagt.' : 'Wie meinen Sie das?']]); }]
      ]),
      bibliothek: leute([], ['magnus']),
      galerie: leute([], ['mona'])
    }
  };
  AE.DATA.chapters[5].scenes.werkstatt.chars = [{ id: 'beat', hide: true }];
  AE.DATA.chapters[5].scenes.werkstatt.hotspots.push({ id: 'beat', hide: () => true });

  /* ================= RÄTSEL ================= */
  const P = AE.DATA.puzzles;
  const LICHT = { lampe: 'Petrollampe', kerze: 'Kerze', taschenlampe: 'Taschenlampe', handy: 'Handy' };
  P.R24 = {
    nr: 24, chapter: 5, title: 'Wer war wo?', kind: 'Logik', place: 'Kaminzimmer', points: 60, min: 30, penalty: 6, type: 'table',
    get text() { return X('r24').text; },
    cfg: {
      slots: ['Küche', 'Galerie', 'Bibliothek', 'Keller'],
      cats: [
        { id: 'wer', label: 'Person', values: [['beat', 'Beat'], ['magnus', 'Magnus'], ['mathilde', 'Mathilde'], ['mona', 'Mona']].map(([id, label]) => ({ id, label })) },
        { id: 'licht', label: 'Licht', values: ['handy', 'kerze', 'lampe', 'taschenlampe'].map((id) => ({ id, label: LICHT[id] })) }
      ],
      get solution() { return { wer: X('r24').wer, licht: X('r24').licht }; },
      slotArt: (v) => (v.wer ? AE.Art.portrait(v.wer.id) : '<svg viewBox="0 0 120 140"><text x="60" y="96" text-anchor="middle" font-family="Georgia" font-size="80" font-weight="bold" fill="#8a6a3a">?</text></svg>')
    },
    hints: [H('michael', 'Mach eine Tabelle. Ich halte den Stift.'), H('melanie', 'Streich zuerst, was unmöglich ist.'), H('melanie', 'Zwei waren oben, zwei unten. Bei den Lichtern beginnst du am besten im Keller.')],
    clue: 'K24',
    get after() { return X('r24').after; }
  };
  P.R25 = {
    nr: 25, chapter: 5, title: 'Der Schneemann', kind: 'Suchbild', place: 'Vorplatz', points: 60, min: 30, penalty: 6, type: 'hidden',
    text: '<p>Hut, Schal, Besen, Knöpfe, Rübe und <b>ein</b> Holzarm sind in Ordnung.</p><p><b>Finde 7 Dinge, die nicht an einen Schneemann gehören.</b></p>',
    cfg: { art: () => R().schneemann(), items: R().schneemannDinge },
    hints: [H('michael', 'Er schaut mich komisch an.'), H('melanie', 'Zwei Dinge sind fast ganz unter dem Neuschnee.'), H('melanie', 'Schau dir seinen rechten Arm genau an. Von dir aus ist es der linke.')],
    clue: 'K25',
    flag: 'kurbel_weg',
    after: [
      ['michael', 'Moment. Das ist kein Ast. Das ist Eisen! Das ist eine Kurbel!', 'grin'],
      ['melanie', 'Ein Zahnrad im Hutband, ein Schraubenzieher im Bauch, und als Arm die Kurbel aus dem Keller.', 'hand'],
      ['michael', 'Das ist das beste Versteck, das ich je gesehen habe. Alle laufen daran vorbei und winken.'],
      ['melanie', 'Kein Wort zu den anderen, wo sie war. Das wissen nur wir zwei. Und die Person, die sie hier versteckt hat.']
    ]
  };
  P.R26 = {
    nr: 26, chapter: 5, title: 'Unter der Lampe', kind: 'Vergleichen', place: 'Werkstatt', points: 60, min: 30, penalty: 6, type: 'choice',
    text: '<p>Welche der sechs Proben zeigt <b>denselben Ölfleck</b> wie die Kurbel? Farbe <b>und</b> Form müssen stimmen.</p>',
    cfg: {
      cols: 3, answer: 'p5', art: () => R().fleckVorlage(),
      options: [['a', '#5a5a62', false, 'Die Farbe stimmt nicht.'], ['b', '#6a5320', true, 'Die Farbe stimmt, die Form nicht.'], ['a', '#7a2a34', false, 'Die Farbe stimmt nicht.'], ['c', '#6a5320', true, 'Die Farbe stimmt, die Form nicht.'], ['a', '#6a5320', true, ''], ['a', '#3f5a2e', false, 'Die Farbe stimmt nicht.']]
        .map(([form, farbe, gold, why], i) => ({ id: 'p' + (i + 1), label: `Probe ${i + 1}`, why, art: () => R().fleck(form, farbe, gold, i + 1) }))
    },
    hints: [H('michael', 'Diesmal frage ich nicht nach Socken.'), H('melanie', 'Uhrenöl hat einen goldenen Rand.'), H('melanie', 'Drei Proben fallen wegen der Farbe weg, zwei wegen der Form.')],
    clue: 'K26',
    get after() { return X('r26').after; }
  };
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  P.R27 = {
    nr: 27, chapter: 5, title: 'Die Dreizehner-Schrift', kind: 'Geheimschrift', place: 'Turmzimmer', points: 60, min: 30, penalty: 6, type: 'decode',
    text: '<p>In der 13. Uhr ist eine Geheimschrift eingraviert. Jeder Buchstabe wurde im Alphabet um <b>gleich viele Stellen</b> verschoben.</p><p>Gleiche Zeichen füllen sich von allein.</p>',
    cfg: {
      words: 'QVR GHRE BRSSARG FVPU HZ RVAF'.split(' ').map((w) => w.split('')), plain: 'DIE TUER OEFFNET SICH UM EINS', propagate: true,
      table: `<p class="pz-note" style="font-family:Consolas,monospace;font-weight:bold;line-height:1.5">${ABC.slice(0, 13).split('').join(' ')}<br>${ABC.slice(13).split('').join(' ')}</p>`
    },
    hints: [H('michael', 'Klingt wie Michael vor dem ersten Kaffee. Also ich.'), H('melanie', 'Alle Buchstaben sind gleich weit verschoben. Welche Zahl ist in diesem Haus wichtig?'), H('melanie', '13 Stellen: Aus A wird N, aus N wird A.')],
    clue: 'K27',
    after: [
      ['melanie', '„Die Tür öffnet sich um eins.“', 'hand'],
      ['michael', 'Die Tür im Keller! Sie geht nur um ein Uhr auf. Und jetzt ist es halb vier.'],
      ['melanie', 'Dann müssen wir ihr weismachen, dass es eins ist. Schauen wir uns die Glocken an.']
    ]
  };
  P.R28 = {
    nr: 28, chapter: 5, title: 'Drei Pendel', kind: 'Mathe', place: 'Turmzimmer', points: 60, min: 30, penalty: 6, type: 'time4',
    text: '<p>Um <b>Mitternacht</b> läuten alle drei Glocken zusammen. Danach läutet die erste alle <b>4 Minuten</b>, die zweite alle <b>6 Minuten</b> und die dritte alle <b>10 Minuten</b>.</p><p><b>Wann läuten sie das nächste Mal alle gleichzeitig?</b></p>',
    cfg: { answer: '0100', art: () => R().glocken(), wrongMsg: 'Dann läuten nicht alle drei. Oder sie haben es vorher schon getan.' },
    hints: [H('michael', 'Ohrenstöpsel. Das ist mein Hinweis.'), H('melanie', 'Gesucht ist eine Zahl aus allen drei Reihen.'), H('melanie', 'Nimm die Zehnerreihe und prüf jede Zahl mit 4 und 6.')],
    clue: 'K28',
    after: [
      ['melanie', 'Nach genau 60 Minuten. Um ein Uhr!', 'hand'],
      ['michael', 'Alle drei Glocken zusammen sind das Signal. Dann hätte die Tür aufgehen müssen.'],
      ['melanie', 'Aber ohne Kurbel blieb sie zu. Genau das war der Plan von jemandem. Ab in die Werkstatt!']
    ]
  };
  P.R29 = {
    nr: 29, chapter: 5, title: 'Das geteilte Zifferblatt', kind: 'Mathe', place: 'Kellertür', points: 60, min: 30, penalty: 6, type: 'dial',
    text: '<p>Teil das Zifferblatt mit <b>zwei geraden Linien</b> in <b>drei Teile</b>. Die Zahlen in jedem Teil müssen zusammen <b>gleich viel</b> ergeben.</p>',
    cfg: { sum: 26 },
    hints: [H('michael', 'Torte teilen kann ich. Uhren teilen ist neu.'), H('melanie', 'Alle Zahlen zusammen ergeben 78. Was gibt das pro Teil?'), H('melanie', 'Die Linien kreuzen sich nicht. Beginn oben mit 11, 12, 1 und 2.')],
    clue: 'K29',
    get after() { return X('r29').after; },
    onSolved: async (G) => { await G.goto('uhrenkammer'); await G.say(X('r29').drin); }
  };
  P.R30 = {
    nr: 30, chapter: 5, title: 'Das Kreuzverhör', kind: 'Logik', place: 'Kaminzimmer', points: 60, min: 30, penalty: 6, type: 'crossexam',
    text: '<p>In jeder Runde passt <b>eine Aussage</b> nicht zu dem, was ihr wisst. Tippe sie an und leg den passenden <b>Hinweis aus dem Notizbuch</b> daneben.</p>',
    cfg: { get rounds() { return X('r30').rounds; } },
    hints: [H('michael', 'Irgendwer weiss etwas, das wir nie erzählt haben.'), H('melanie', 'Vergleich die Aussagen mit den Uhrzeiten und mit den Dingen, die ihr gefunden habt.'), H('melanie', 'Achte darauf, wer etwas beschreibt, das er nicht gesehen haben kann.')],
    clue: 'K30',
    get after() { return X('r30').after; },
    onSolved: async (G) => { await AE.Finale.start(G); }
  };

  Object.assign(AE.DATA.clues, {
    K24: X('r24').clue,
    K25: { title: 'Der Arm des Schneemanns', text: 'Der rechte Arm des Schneemanns ist kein Ast, sondern die eiserne Kurbel aus dem Keller! Das wissen nur Melanie und Michael.' },
    K26: X('r26').clue,
    K27: { title: 'Die Tür öffnet sich um eins', text: 'In der 13. Uhr steht: „Die Tür öffnet sich um eins.“' },
    K28: { title: 'Drei Glocken um 01:00 Uhr', text: 'Um 01:00 Uhr läuteten alle drei Glocken. Da hätte die Tür aufgehen müssen. Ohne Kurbel blieb sie zu.' },
    K29: X('r29').clue,
    K30: X('r30').clue,
    K_FOTO: X('foto').clue
  });
})();
;
/* Haus der dreizehn Uhren – Extras: Freischaltungen, Galerie, Minispiele und Bonusrätsel (Inhalt, kein Code) */
AE.DATA.extras = {
  /* Ab dieser Punktzahl wird das Extra frei (der Hauptfall braucht keine Punkte) */
  unlocks: [
    { id: 'galerie', points: 150, title: 'Figuren-Galerie', text: 'Alle Figuren mit ihren Steckbriefen.' },
    { id: 'schleuder', points: 300, title: 'Schneeschleuder', text: 'Minispiel: Räum das Gleis frei, ohne umzukehren.' },
    { id: 'B1', points: 450, title: 'Bonusrätsel 1', text: 'Der fleissige Kuckuck.' },
    { id: 'uhren', points: 600, title: 'Uhren stellen', text: 'Minispiel: Halte zwölf Uhren gleichzeitig am Laufen.' },
    { id: 'B2', points: 750, title: 'Bonusrätsel 2', text: 'Neun Säcke Zahnräder.' },
    { id: 'kuchen', points: 900, title: 'Dreikönigskuchen', text: 'Minispiel: Hol den Kuchen im richtigen Moment heraus.' },
    { id: 'B3', points: 1000, title: 'Bonusrätsel 3', text: 'Licht in allen Fenstern.' }
  ],

  /* Galerie: Melanie und Michael (die anderen kommen aus dem Notizbuch) */
  heroes: [
    { id: 'melanie', title: 'Detektivin Melanie', role: 'Detektivin', facts: [
      'Kurze, blond-graue Haare, randlose Brille, beiger Trenchcoat.',
      'Bemerkt Details, die alle anderen übersehen. Ihre Tipps heissen „Brillenblick“.',
      'Hat im Haus der dreizehn Uhren kein einziges Mal auf die Uhr geschaut.',
      'Hebt die Hand, wenn ein Rätsel gelöst ist.'
    ] },
    { id: 'michael', title: 'Detektiv Michael', role: 'Detektiv', facts: [
      'Dreitagebart, Brille mit blauen Bügeln, weinroter Kapuzenpullover.',
      'Seine Weste hat 14 Taschen. In einer steckt seit heute ein Kuchenmesser.',
      'Kriecht durch Geheimgänge, obwohl er Spinnen nicht mag.',
      'Ist mit Beat jetzt per Du. Darauf ist er sehr stolz.'
    ] }
  ],

  /* Schneeschleuder: S = Start, . = Schnee, # = Fels. Jedes Schneefeld genau einmal befahren. */
  schleuder: [
    { intro: 'Ein kleines Gleisfeld zum Aufwärmen.', map: ['....', '...#', '....', '#..S'] },
    { intro: 'Mehr Schnee, mehr Felsen.', map: ['.S...', '.#...', '....#', '....#', '.....'] },
    { intro: 'Der ganze Bahnhof ist verschneit!', map: ['......', '...#..', '.#...#', '....S.', '#.....', '.....#'] }
  ],

  /* Uhren stellen: Sekunden, wie lange eine Uhr läuft, wie viele stehen bleiben dürfen */
  uhren: [
    { zeit: 25, lauf: 15, fehler: 3, intro: 'Zwölf Uhren, 25 Sekunden.' },
    { zeit: 35, lauf: 11, fehler: 3, intro: 'Die Federn werden schwächer. 35 Sekunden!' },
    { zeit: 45, lauf: 8.5, fehler: 3, intro: 'Jetzt ticken sie um die Wette. 45 Sekunden!' }
  ],

  /* Kuchen backen: Tempo des Zeigers und Breite des richtigen Bereichs (in % des Balkens) */
  kuchen: [
    { tempo: 26, breite: 18, intro: 'Drei Kuchen für den Anfang. Mathilde schaut noch weg.' },
    { tempo: 38, breite: 13, intro: 'Der Holzherd ist jetzt richtig heiss.' },
    { tempo: 54, breite: 10, intro: 'Mathilde schaut genau hin. Sehr genau.' }
  ]
};

(function () {
  const H = AE.DATA.H, P = AE.DATA.puzzles;
  P.B1 = {
    nr: 32, bonus: true, title: 'Der fleissige Kuckuck', kind: 'Zahlen', place: 'Bonus', points: 40, min: 20, penalty: 4, type: 'keypad',
    text: '<p>Eine Kuckucksuhr ruft zu jeder vollen Stunde so oft, wie sie anzeigt (um 1 Uhr ein Mal, um 2 Uhr zwei Mal …). Zu jeder halben Stunde ruft sie <b>ein Mal</b>.</p><p>Wie oft ruft der Kuckuck zwischen <b>12:15 und 18:15 Uhr</b>?</p>',
    cfg: { answer: '27', max: 3, suffix: 'Rufe', wrongMsg: 'Der Kuckuck schüttelt den Kopf.' },
    hints: [H('michael', 'Ich würde den Kuckuck fragen. Aber der ruft nur zurück.'), H('melanie', 'Volle Stunden: 1, 2, 3, 4, 5 und 6 Uhr. Zähl die Rufe zusammen.'), H('melanie', 'Das sind 21 Rufe. Dazu kommen die halben Stunden: 12:30, 13:30 und so weiter bis 17:30.')]
  };
  P.B2 = {
    nr: 33, bonus: true, title: 'Neun Säcke Zahnräder', kind: 'Logik', place: 'Bonus', points: 40, min: 20, penalty: 4, type: 'weigh',
    text: '<p>In der Werkstatt stehen <b>9 Säcke</b> mit Zahnrädern. Acht sind gleich schwer, <b>einer ist schwerer</b>. Darin ist Gold!</p><p>Finde ihn mit nur <b>2 Wägungen</b>.</p>',
    cfg: { n: 9, weighings: 2 },
    hints: [H('michael', 'Alle anheben? Mein Rücken sagt Nein.'), H('melanie', 'Teile die Säcke in drei gleiche Gruppen.'), H('melanie', 'Wieg 3 gegen 3. Danach weisst du, in welcher Dreiergruppe der schwere Sack ist. Davon wiegst du 1 gegen 1.')]
  };
  P.B3 = {
    nr: 34, bonus: true, title: 'Licht in allen Fenstern', kind: 'Technik', place: 'Bonus', points: 40, min: 20, penalty: 4, type: 'lights',
    text: '<p>Jeder Schalter schaltet sein Licht <b>und die Lichter direkt daneben</b> (oben, unten, links, rechts) um.</p><p>Bring <b>alle neun Lichter</b> zum Leuchten.</p>',
    cfg: { n: 3, start: [0, 4, 5] },
    hints: [H('michael', 'Beat hat die Leitungen gelegt. Er sagt: „Geht.“'), H('melanie', 'Drei Schalter genügen, jeder nur ein Mal.'), H('melanie', 'Zwei davon liegen nebeneinander in der mittleren Reihe. Der dritte ist eine Ecke.')]
  };
})();
;
/* Haus der dreizehn Uhren – Erzählerstimme im Trailer.
   texte:    die Sätze des Erzählers (auch Untertitel).
   aufnahme: eigene Aufnahme als EINE Datei, pro Satz eine Liste von Abschnitten [von, bis, Pause danach] in Sekunden.
             Fehlt die Aufnahme, spricht die Computerstimme. */
AE.DATA.stimme = {
  texte: [
    'Im Alpen-Express verschwand der wertvollste Diamant der Schweiz. Melanie und Michael haben den Fall gelöst.',
    'Doch schon wartet ein neuer Brief auf sie. Darin ein alter Schlüssel und ein einziger Buchstabe: M.',
    'Über dem Dorf steht das Haus der dreizehn Uhren. Zwölf gehen genau. Die dreizehnte steht seit dreissig Jahren still.',
    'Hinter jeder Tür tickt es. Und hinter jeder Tür wartet ein Geheimnis.',
    'Doch heute um Mitternacht schlägt sie. Dreizehn Mal. Und der Hausherr ist verschwunden.',
    'Sechs Gäste, ein eingeschneites Haus und kein Weg hinaus. Hilf Melanie und Michael, das Geheimnis zu lüften!'
  ]
};
;
/* Haus der dreizehn Uhren – Dialoge: Comic-Sprechblasen mit Figurenporträt */
(function () {
  const D = AE.Dialog = {};
  let queue = [], resolveFn = null, typing = null, full = '', active = false, current = Promise.resolve();

  D.isActive = () => active;

  /* lines: [[who, text, pose?], …] → Promise, wenn alle Zeilen durch sind */
  D.play = function (lines) {
    // Spricht gerade noch jemand, zuerst ausreden lassen (sonst ginge der erste Dialog verloren und das Spiel bliebe stehen)
    if (active) return current.then(() => D.play(lines));
    current = new Promise((resolve) => {
      if (!lines || !lines.length) { resolve(); return; }
      queue = lines.map((l) => Array.isArray(l) ? { who: l[0], text: l[1], pose: l[2] } : l);
      resolveFn = resolve;
      active = true;
      AE.$('#dialog-block').hidden = false;
      next();
    });
    return current;
  };

  function next() {
    const box = AE.$('#dialog');
    if (!queue.length) {
      box.hidden = true;
      AE.$('#dialog-block').hidden = true;
      active = false;
      const r = resolveFn; resolveFn = null;
      r && r();
      return;
    }
    const line = queue.shift();
    const ch = AE.DATA.chars[line.who] || { name: line.who, side: 'left' };
    box.className = ch.side === 'right' ? 'right' : (ch.side === 'none' ? 'narrator' : '');
    const por = box.querySelector('.dlg-portrait');
    if (ch.side === 'none') { por.className = 'dlg-portrait none'; por.innerHTML = ''; }
    else {
      por.className = 'dlg-portrait';
      por.innerHTML = line.pose === 'hand' ? AE.Art.full(line.who, { pose: 'hand' }) : AE.Art.portrait(line.who, { pose: line.pose });
    }
    box.querySelector('.dlg-name').textContent = typeof ch.name === 'function' ? ch.name() : ch.name;
    box.hidden = false;
    // Animation neu starten
    box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
    typeText(line.text);
  }

  function typeText(text) {
    const el = AE.$('#dialog .dlg-text');
    const nextMark = AE.$('#dialog .dlg-next');
    full = text;
    let i = 0;
    el.textContent = '';
    nextMark.style.visibility = 'hidden';
    clearInterval(typing);
    typing = setInterval(() => {
      i += 2;
      el.textContent = full.slice(0, i);
      if (i % 6 === 0) AE.Audio.sfx('blip');
      if (i >= full.length) finishTyping();
    }, 28);
  }
  function finishTyping() {
    clearInterval(typing);
    typing = null;
    AE.$('#dialog .dlg-text').textContent = full;
    AE.$('#dialog .dlg-next').style.visibility = 'visible';
  }

  function advance(e) {
    if (!active) return;
    e && e.preventDefault();
    if (typing) { finishTyping(); return; }
    AE.Audio.sfx('tap');
    next();
  }

  document.addEventListener('DOMContentLoaded', () => {
    AE.$('#dialog-block').addEventListener('click', advance);
    AE.$('#dialog').addEventListener('click', advance);
  });
})();
;
/* Haus der dreizehn Uhren – Notizbuch: Hinweise, Steckbriefe, offene Fragen, Rätselliste */
(function () {
  const N = AE.Notebook = {};
  let tab = 'hinweise';

  const TABS = [
    { id: 'hinweise', label: 'Hinweise' },
    { id: 'verdaechtige', label: 'Verdächtige' },
    { id: 'fragen', label: 'Fragen' },
    { id: 'raetsel', label: 'Rätsel' }
  ];

  N.open = function (startTab) {
    if (startTab) tab = startTab;
    AE.Audio.sfx('page');
    render();
    AE.$('#notebook').hidden = false;
  };
  N.close = function () {
    AE.$('#notebook').hidden = true;
    // Hinweise gelten jetzt als gelesen
    AE.state.seenClues = AE.state.clues.slice();
    AE.save();
    AE.Game.renderHud();
  };
  N.unseen = () => AE.state.clues.filter((c) => !AE.state.seenClues.includes(c)).length;

  function render() {
    const nb = AE.$('#notebook');
    nb.innerHTML = `<div class="nb">
      <div class="nb-head"><h2>Michaels Notizbuch</h2><button class="icon-btn" data-close aria-label="Schliessen">${AE.Art.icon.close}</button></div>
      <div class="nb-tabs">${TABS.map((t) => `<button class="nb-tab ${t.id === tab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`).join('')}</div>
      <div class="nb-page">${page()}</div>
    </div>`;
    nb.onclick = (e) => {
      if (e.target === nb || e.target.closest('[data-close]')) { AE.Audio.sfx('tap'); N.close(); return; }
      const t = e.target.closest('[data-tab]');
      if (t) { tab = t.dataset.tab; AE.Audio.sfx('page'); render(); }
    };
  }

  function page() {
    const s = AE.state;
    if (tab === 'hinweise') {
      if (!s.clues.length) return '<p class="nb-empty">Noch keine Hinweise. Löse Rätsel, um Hinweise zu sammeln.</p>';
      return s.clues.slice().reverse().map((id) => {
        const c = AE.DATA.clues[id];
        const isNew = !s.seenClues.includes(id);
        return `<div class="nb-card ${isNew ? 'new' : ''}"><b>${isNew ? '★ ' : ''}${AE.esc(c.title)}</b>${AE.esc(c.text)}</div>`;
      }).join('');
    }
    if (tab === 'verdaechtige') {
      return AE.DATA.suspects.map((sp) => {
        const facts = AE.DATA.facts.filter((f) => f.who === sp.id && f.show());
        return `<div class="suspect"><div class="sp">${AE.Art.portrait(sp.id)}</div><div>
          <h3>${AE.esc(typeof sp.title === 'function' ? sp.title() : sp.title)}</h3><small>${AE.esc(typeof sp.role === 'function' ? sp.role() : sp.role)}</small>
          <ul>${facts.map((f) => `<li>${AE.esc(f.text)}</li>`).join('')}</ul></div></div>`;
      }).join('');
    }
    if (tab === 'fragen') {
      const qs = AE.DATA.questions.filter((q) => q.show());
      return qs.map((q) => {
        const d = q.done();
        return `<div class="q-item ${d ? 'done' : ''}"><span class="qi">${d ? '✔' : '?'}</span><div>${AE.esc(q.text)}${d && q.answer ? `<small>${AE.esc(q.answer)}</small>` : ''}</div></div>`;
      }).join('');
    }
    // Rätselliste: alle Kapitel bis zum aktuellen, das aktuelle zuerst
    let html = '';
    for (let n = s.chapter; n >= 1; n--) {
      const ch = AE.DATA.chapters[n];
      if (!ch) continue;
      html += `<p><b>Kapitel ${ch.nr}: ${AE.esc(ch.title)}</b></p>` + ch.puzzles.map((id) => {
        const p = AE.DATA.puzzles[id];
        const sol = s.solved[id];
        return `<div class="pz-list-item ${sol ? 'ok' : ''}"><span class="n">${p.nr}</span><span>${sol ? AE.esc(p.title) : '???'}<br><small>${AE.esc(p.kind)} · ${AE.esc(p.place)}</small></span><b>${sol ? sol.points + ' P' : '–'}</b></div>`;
      }).join('');
    }
    return html + `<p style="margin-top:12px">Gesamtpunkte: <b>${s.points}</b></p>`;
  }
})();
;
/* Haus der dreizehn Uhren – Rätsel-Engine: Rahmen, Punkte, Hinweise und Rätseltypen */
(function () {
  const P = AE.Puzzles = {};
  P.types = {};
  let cur = null;

  const HINT_LABELS = ['Hinweis 1<br><small>Michael</small>', 'Brillenblick 1<br><small>Melanie</small>', 'Brillenblick 2<br><small>Melanie</small>'];

  P.value = function (id) {
    const d = AE.DATA.puzzles[id];
    const a = AE.state.attempts[id] || 0;
    return Math.max(d.min, d.points - d.penalty * a);
  };

  P.open = function (id) {
    const def = AE.DATA.puzzles[id];
    if (!def || AE.solved(id)) return;
    cur = { id, def, check: null };
    const el = AE.$('#puzzle');
    el.innerHTML = `
      <div class="pz-head">
        <div class="pz-num">${String(def.nr).padStart(2, '0')}</div>
        <div class="pz-title"><b>${AE.esc(def.title)}</b><small>${AE.esc(def.kind)} · ${AE.esc(def.place)}</small></div>
        <div class="pz-value">Wert<b id="pz-val">${P.value(id)}</b>Punkte</div>
        <button class="icon-btn" id="pz-close" aria-label="Rätsel verlassen">${AE.Art.icon.close}</button>
      </div>
      <div class="pz-body">
        <div class="pz-text panel">${def.text}</div>
        <div class="pz-play" id="pz-play"></div>
        <div class="pz-msg" id="pz-msg"></div>
        <div class="pz-side-hints"><div class="pz-hints" id="pz-hints"></div><div id="pz-hintboxes"></div></div>
      </div>
      <button id="pz-more" type="button" hidden>▼ Weiter unten geht es weiter</button>
      <div class="pz-foot">
        <button class="btn" id="pz-back">Zurück</button>
        <button class="btn btn-green" id="pz-check" disabled>Prüfen</button>
      </div>`;
    el.hidden = false;
    AE.$('#pz-close').onclick = P.close;
    AE.$('#pz-back').onclick = P.close;
    AE.$('#pz-check').onclick = () => { if (cur && cur.check) { AE.Audio.sfx('tap'); cur.check(); } };
    renderHints();
    // nur einmal werten, und nur solange genau dieses Raetsel offen ist (schnelles Doppeltippen, Schliessen kurz vor dem Ende)
    const me = cur;
    const live = () => cur === me && !AE.solved(id);
    const api = {
      solve: () => { if (live()) solve(); },
      wrong: (msg) => { if (live()) wrong(msg); },
      canCheck: (on) => { AE.$('#pz-check').disabled = !on; },
      onCheck: (fn) => { cur.check = fn; },
      noCheck: () => { AE.$('#pz-check').hidden = true; },
      msg: (t, ok) => { const m = AE.$('#pz-msg'); m.textContent = t || ''; m.className = 'pz-msg' + (ok ? ' ok' : ''); }
    };
    const draw = () => {
      try { P.types[def.type].render(AE.$('#pz-play'), def.cfg, api); }
      catch (e) { problem(id, e); }
      watchMore();
    };
    AE.Audio.music('puzzle');
    if (P.types[def.type]) { draw(); return; }
    // Rätselteile fehlen (Datei beim Start nicht angekommen): jetzt nachladen
    AE.$('#pz-play').innerHTML = '<p class="pz-note">Rätsel wird geladen …</p>';
    const nachladen = (datei, fertig) => {
      const s = document.createElement('script');
      s.src = 'js/' + datei + '.js?neu=' + Date.now();
      s.onload = s.onerror = fertig;
      document.body.appendChild(s);
    };
    nachladen('puzzles2', () => nachladen('puzzles3', () => { if (cur === me) draw(); }));
  };

  /* Statt einer leeren Fläche: Meldung mit Knopf */
  function problem(id, e) {
    if (window.console) console.error('Rätsel ' + id, e);
    AE.$('#pz-play').innerHTML = `<div class="panel pz-text"><p><b>Dieses Rätsel konnte nicht geladen werden.</b></p><p>Prüfe die Internetverbindung und lade das Spiel neu. Dein Spielstand bleibt erhalten.</p>
      <button class="btn btn-gold" id="pz-reload">Neu laden</button><p><small>${AE.esc(id + ': ' + (e && e.message))}</small></p></div>`;
    AE.$('#pz-reload').onclick = () => location.reload();
  }

  /* Kleine Bildschirme: Knopf „Weiter unten“, solange ein Teil des Rätsels noch verdeckt ist */
  function watchMore() {
    const body = AE.$('#puzzle .pz-body'), more = AE.$('#pz-more');
    const check = () => {
      const play = AE.$('#pz-play');
      if (!play || !play.lastElementChild) return;
      const keys = play.querySelector('.dc-unten, .dc-keys'), cell = play.querySelector('.dc-cell');
      if (keys && cell) {
        // Geheimschrift: die Buchstaben-Tastatur klebt unten, der Knopf steht darüber
        const top = keys.getBoundingClientRect().top;
        more.style.bottom = Math.round(window.innerHeight - top + 6) + 'px';
        more.hidden = cell.getBoundingClientRect().bottom <= top;
        return;
      }
      more.hidden = play.lastElementChild.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom < 30;
    };
    body.onscroll = check;
    more.onclick = () => { AE.Audio.sfx('tap'); body.scrollTop += Math.round(body.clientHeight * 0.7); };
    check();
    setTimeout(check, 400);
    window.onresize = () => { if (AE.$('#pz-more') === more) check(); };
  }

  // Rätsel können auch aus den Extras im Hauptmenü geöffnet werden: dann gibt es keine Szene zum Auffrischen
  const inGame = () => !AE.$('#game').hidden;
  const backToPlace = () => {
    AE.Audio.music(inGame() ? 'scene' : 'mystery');
    if (inGame()) AE.Game.refresh();
    if (AE.Extras) AE.Extras.refresh();
  };

  P.close = function () {
    AE.Audio.sfx('tap');
    AE.$('#puzzle').hidden = true;
    AE.$('#puzzle').innerHTML = '';
    cur = null;
    backToPlace();
  };

  /* ---------- Hinweise ---------- */
  function renderHints() {
    const { id, def } = cur;
    const opened = AE.state.hints[id] || 0;
    const free = def.freeHints || 0;
    AE.$('#pz-hints').innerHTML = def.hints.map((h, i) => {
      let cls = 'hint-btn ' + (i === 0 ? 'h-michael' : 'h-melanie'), cost = '';
      if (i < opened) { cls += ' open'; cost = '<span class="cost done">✓ offen</span>'; }
      else if (i > opened) { cls += ' locked'; cost = `<span class="cost">${AE.Art.icon.lock.replace('<svg', '<svg width="16" height="16"')}</span>`; }
      else cost = i < free ? '<span class="cost">gratis</span>' : `<span class="cost">${AE.Art.icon.coin} 1</span>`;
      return `<button class="${cls}" data-h="${i}">${i === 0 ? AE.Art.icon.bulb.replace('<svg', '<svg width="18" height="18"') : AE.Art.icon.glasses.replace('<svg', '<svg width="18" height="18"')}<span>${HINT_LABELS[i]}</span>${cost}</button>`;
    }).join('');
    AE.$('#pz-hintboxes').innerHTML = def.hints.slice(0, opened).map((h, i) => hintBox(h, i)).join('');
    AE.$('#pz-hints').onclick = (e) => {
      const b = e.target.closest('[data-h]');
      if (b) buyHint(+b.dataset.h);
    };
  }
  function hintBox(h, i) {
    const name = i === 0 ? 'Michael' : 'Brillenblick ' + i;
    return `<div class="hint-box"><div class="hp">${AE.Art.portrait(h.who)}</div><div><b>${name}</b><p>${AE.esc(h.text)}</p></div></div>`;
  }
  function buyHint(i) {
    const { id, def } = cur;
    const opened = AE.state.hints[id] || 0;
    if (i < opened) {
      const box = AE.$$('#pz-hintboxes .hint-box')[i];
      box && box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    if (i > opened) { AE.toast('Erst den vorherigen Hinweis öffnen.'); return; }
    const free = i < (def.freeHints || 0);
    if (!free && AE.state.coins < 1) {
      AE.Audio.sfx('wrong');
      AE.toast('Keine Münzen mehr! Such in den Szenen nach glänzenden Stellen.', 2600);
      return;
    }
    if (!free) AE.state.coins -= 1;
    AE.state.hints[id] = opened + 1;
    AE.save();
    AE.Audio.sfx('hint');
    AE.Game.renderHud(!free);
    renderHints();
    const boxes = AE.$$('#pz-hintboxes .hint-box');
    const last = boxes[boxes.length - 1];
    last && last.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ---------- Ergebnis ---------- */
  function wrong(msg) {
    const { id } = cur;
    AE.state.attempts[id] = (AE.state.attempts[id] || 0) + 1;
    AE.save();
    AE.Audio.sfx('wrong');
    const v = P.value(id);
    AE.$('#pz-val').textContent = v;
    const play = AE.$('#pz-play');
    play.classList.remove('shake'); void play.offsetWidth; play.classList.add('shake');
    const m = AE.$('#pz-msg');
    m.className = 'pz-msg';
    m.textContent = (msg || 'Das stimmt leider noch nicht.') + ` Wert jetzt: ${v} Punkte.`;
    // Kleine Bildschirme: so weit rollen, dass die Meldung sichtbar ist
    const body = AE.$('#puzzle .pz-body');
    const under = m.getBoundingClientRect().bottom - (body.getBoundingClientRect().bottom - body.clientTop - 4);
    if (under > 0) body.scrollTop += Math.ceil(under);
  }

  function solve() {
    const { id, def } = cur;
    const pts = P.value(id);
    AE.state.solved[id] = { points: pts };
    if (def.flag) AE.state.flags[def.flag] = true;   // etwas im Raum hat sich dadurch veraendert
    AE.state.points += pts;
    AE.addClue(def.clue);
    AE.save();
    AE.Audio.sfx('correct');
    setTimeout(() => AE.Audio.sfx('clue'), 500);
    const c = AE.DATA.clues[def.clue];
    const conf = Array.from({ length: 24 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${['#e8463a', '#f1c84a', '#5fa56a', '#3b7fd0', '#c99a3b'][i % 5]};animation-delay:${(i % 8) * 0.08}s"></i>`).join('');
    const box = AE.$('#solved');
    box.innerHTML = `<div class="panel solved-box"><div class="confetti">${conf}</div>
      <h2>Gelöst!</h2>
      <div class="solved-por">${AE.Art.full('melanie', { pose: 'hand' })}</div>
      <div class="solved-pts">${AE.Art.icon.star.replace('<svg', '<svg width="24" height="24" style="vertical-align:-4px"')} +${pts} Punkte</div>
      ${c ? `<div class="clue-card"><b>Neuer Hinweis: ${AE.esc(c.title)}</b>${AE.esc(c.text)}</div>` : ''}
      <button class="btn btn-gold" id="solved-ok">Weiter</button></div>`;
    box.hidden = false;
    AE.$('#solved-ok').onclick = async () => {
      AE.Audio.sfx('tap');
      box.hidden = true;
      AE.$('#puzzle').hidden = true;
      AE.$('#puzzle').innerHTML = '';
      cur = null;
      backToPlace();
      if (def.bonus) return;
      if (def.after) await AE.Dialog.play(def.after);
      if (def.onSolved) await def.onSolved(AE.Game.api);
      AE.Game.refresh();
    };
  }

  /* SVG-Koordinaten eines Tipps */
  function svgPoint(svg, e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  const NS = 'http://www.w3.org/2000/svg';
  function addSvg(svg, tag, attrs) {
    const n = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k]));
    svg.appendChild(n);
    return n;
  }
  function missMark(svg, x, y) {
    const g = addSvg(svg, 'g', {});
    const s = 9;
    addSvg(g, 'path', { d: `M${x - s} ${y - s} L${x + s} ${y + s} M${x + s} ${y - s} L${x - s} ${y + s}`, class: 'miss-x' });
    g.firstChild.setAttribute('class', 'miss-x');
    setTimeout(() => g.remove(), 800);
  }

  /* ================= TYP: Uhrzeit mit 4 Ziffern ================= */
  P.types.time4 = {
    render(el, cfg, api) {
      const d = [0, 0, 0, 0];
      const max = (i) => i === 0 ? 2 : i === 1 ? (d[0] === 2 ? 3 : 9) : i === 2 ? 5 : 9;
      el.innerHTML = `${cfg.art ? `<div class="pz-art">${cfg.art()}</div>` : ''}
        <div class="digits">${[0, 1, 2, 3].map((i) => `${i === 2 ? '<span class="colon">:</span>' : ''}<div class="digit">
          <button data-d="${i}" data-s="1" aria-label="höher">▲</button><div class="val" id="dg${i}">0</div><button data-d="${i}" data-s="-1" aria-label="tiefer">▼</button></div>`).join('')}</div>`;
      const show = () => d.forEach((v, i) => { AE.$('#dg' + i).textContent = v; });
      el.querySelector('.digits').onclick = (e) => {
        const b = e.target.closest('[data-d]');
        if (!b) return;
        const i = +b.dataset.d, s = +b.dataset.s, m = max(i);
        d[i] = (d[i] + s + m + 1) % (m + 1);
        if (d[0] === 2 && d[1] > 3) d[1] = 3;
        AE.Audio.sfx('blip');
        show();
        api.msg('');
      };
      api.canCheck(true);
      api.onCheck(() => {
        if ([].concat(cfg.answer).includes(d.join(''))) api.solve();
        else api.wrong(cfg.wrongMsg);
      });
    }
  };

  /* ================= TYP: Unterschiede finden ================= */
  P.types.spotdiff = {
    render(el, cfg, api) {
      api.noCheck();
      const found = new Set();
      let misses = 0;
      el.innerHTML = `<div class="pics">
          <div class="pic"><span class="pic-label">${(cfg.labels && cfg.labels[0]) || 'Vorher'}</span>${cfg.before()}</div>
          <div class="pic"><span class="pic-label">${(cfg.labels && cfg.labels[1]) || 'Jetzt'}</span>${cfg.after()}</div>
        </div><div class="found-count" id="fc">Gefunden: 0 / ${cfg.diffs.length}</div>`;
      const svgs = AE.$$('.pic svg', el);
      // gefundene Ringe wieder anzeigen (falls neu geöffnet)
      svgs.forEach((svg) => svg.addEventListener('click', (e) => {
        const p = svgPoint(svg, e);
        const idx = cfg.diffs.findIndex((d, i) => !found.has(i) && Math.hypot(d.x - p.x, d.y - p.y) <= d.r + 6);
        if (idx >= 0) {
          found.add(idx);
          const d = cfg.diffs[idx];
          svgs.forEach((s) => addSvg(s, 'circle', { cx: d.x, cy: d.y, r: d.r, class: 'found-ring' }));
          AE.Audio.sfx('found');
          AE.$('#fc').textContent = `Gefunden: ${found.size} / ${cfg.diffs.length}`;
          misses = 0;
          if (found.size === cfg.diffs.length) setTimeout(api.solve, 700);
        } else if (!cfg.diffs.some((d) => Math.hypot(d.x - p.x, d.y - p.y) <= d.r + 6)) {
          missMark(svg, p.x, p.y);
          AE.Audio.sfx('miss');
          misses++;
          if (misses >= 5) { misses = 0; api.wrong('Zu viele Fehltipps!'); }
        }
      }));
    }
  };

  /* ================= TYP: Versteckte Gegenstände ================= */
  P.types.hidden = {
    render(el, cfg, api) {
      api.noCheck();
      const found = new Set();
      let misses = 0;
      el.innerHTML = `<div class="pics single"><div class="pic">${cfg.art()}</div></div>
        <div class="find-list" id="fl">${cfg.items.map((it) => `<span data-it="${it.id}">${AE.esc(it.label)}</span>`).join('')}</div>`;
      const svg = AE.$('.pic svg', el);
      svg.addEventListener('click', (e) => {
        const p = svgPoint(svg, e);
        const it = cfg.items.find((x) => !found.has(x.id) && Math.hypot(x.x - p.x, x.y - p.y) <= x.r);
        if (it) {
          found.add(it.id);
          addSvg(svg, 'circle', { cx: it.x, cy: it.y, r: it.r, class: 'found-ring' });
          AE.$(`[data-it="${it.id}"]`, el).classList.add('done');
          AE.Audio.sfx(it.coin ? 'coin' : 'found');
          if (it.coin && !AE.flag('pz_muenze_' + it.id)) { AE.setFlag('pz_muenze_' + it.id); AE.addCoins(1); }
          misses = 0;
          if (found.size === cfg.items.length) setTimeout(api.solve, 700);
        } else if (!cfg.items.some((x) => Math.hypot(x.x - p.x, x.y - p.y) <= x.r)) {
          missMark(svg, p.x, p.y);
          AE.Audio.sfx('miss');
          misses++;
          if (misses >= 6) { misses = 0; api.wrong('Zu viele Fehltipps!'); }
        }
      });
    }
  };

  /* ================= TYP: Zuordnen (Personen → Abteile, Schlüssel → Türen) ================= */
  P.types.assign = {
    render(el, cfg, api) {
      const place = {};   // slotId → chipId
      let sel = null;
      const chipHtml = (c, inSlot) => `<div class="chip ${sel === c.id && !inSlot ? 'sel' : ''}" data-chip="${c.id}">${c.art()}<span>${AE.esc(c.label)}</span></div>`;
      const draw = () => {
        const placed = Object.values(place);
        el.innerHTML = `<div class="assign">
          <div class="slots${cfg.slots.length === 5 ? ' fuenf' : ''}">${cfg.slots.map((s) => {
            const c = place[s.id] && cfg.chips.find((x) => x.id === place[s.id]);
            return `<div class="slot ${sel && !c ? 'target' : ''}" data-slot="${s.id}">
              <div class="slot-art">${s.art()}</div><div class="slot-label">${AE.esc(s.label)}</div>
              <div class="slot-place">${c ? chipHtml(c, true) : ''}</div></div>`;
          }).join('')}</div>
          <div class="chips">${cfg.chips.filter((c) => !placed.includes(c.id)).map((c) => chipHtml(c, false)).join('')}</div>
        </div>`;
        api.canCheck(Object.keys(place).length === cfg.slots.length);
      };
      el.onclick = (e) => {
        const slotEl = e.target.closest('[data-slot]');
        const chipEl = e.target.closest('[data-chip]');
        api.msg('');
        if (slotEl) {
          const sid = slotEl.dataset.slot;
          if (sel) {
            // Chip aus anderem Slot entfernen
            Object.keys(place).forEach((k) => { if (place[k] === sel) delete place[k]; });
            place[sid] = sel;
            sel = null;
            AE.Audio.sfx('found');
          } else if (place[sid]) {
            sel = place[sid];
            delete place[sid];
            AE.Audio.sfx('tap');
          }
          draw();
          return;
        }
        if (chipEl) {
          const cid = chipEl.dataset.chip;
          sel = sel === cid ? null : cid;
          AE.Audio.sfx('tap');
          draw();
        }
      };
      api.onCheck(() => {
        const ok = cfg.slots.every((s) => place[s.id] === cfg.solution[s.id]);
        if (ok) api.solve();
        else api.wrong();
      });
      draw();
    }
  };
})();
;
/* Haus der dreizehn Uhren – weitere Rätseltypen (Kapitel 2–5 und Bonus)
   code      Zahlenschloss mit Rädchen
   keypad    Zifferntastatur (Zahl eintippen)
   choice    eine Antwort auswählen
   multi     mehrere Antworten auswählen
   decode    Geheimschrift Buchstabe für Buchstabe entschlüsseln
   slide     Schiebepuzzle (n × n)
   tiles     Schnipsel drehen und tauschen
   blocks    Klötze/Koffer schieben (wie im Gepäckwagen)
   lights    Lichter-Schalträtsel
   weigh     Balkenwaage mit 2 Wägungen
   table     Logik-Tabelle (pro Platz Werte wählen)
   rub       Durchdruck freirubbeln
   crossexam Kreuzverhör: Aussage + widersprechender Hinweis */
(function () {
  const P = AE.Puzzles;
  const T = P.types;
  const esc = AE.esc;
  const NS = 'http://www.w3.org/2000/svg';

  function svgPoint(svg, e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  const art = (cfg) => (cfg.art ? `<div class="pz-art">${cfg.art()}</div>` : '');
  const use = (id) => `<use href="#${id}" xlink:href="#${id}"/>`;

  /* ================= Zahlenschloss ================= */
  T.code = {
    render(el, cfg, api) {
      const n = cfg.answer.length;
      const d = Array(n).fill(0);
      el.innerHTML = `<div class="code-wrap">${art(cfg)}<div class="digits lock">${d.map((_, i) => `<div class="digit">
        <button data-d="${i}" data-s="1" aria-label="höher">▲</button><div class="val" id="cd${i}">0</div><button data-d="${i}" data-s="-1" aria-label="tiefer">▼</button></div>`).join('')}</div></div>`;
      el.querySelector('.digits').onclick = (e) => {
        const b = e.target.closest('[data-d]');
        if (!b) return;
        const i = +b.dataset.d;
        d[i] = (d[i] + +b.dataset.s + 10) % 10;
        AE.$('#cd' + i).textContent = d[i];
        AE.Audio.sfx('blip');
        api.msg('');
      };
      api.canCheck(true);
      api.onCheck(() => (d.join('') === cfg.answer ? api.solve() : api.wrong(cfg.wrongMsg)));
    }
  };

  /* ================= Zifferntastatur ================= */
  T.keypad = {
    render(el, cfg, api) {
      let v = '';
      const max = cfg.max || 6;
      el.innerHTML = `<div class="kp-wrap">${art(cfg)}<div class="kp-feld">
        <div class="kp-display"><span id="kp-val"></span>${cfg.suffix ? `<small>${esc(cfg.suffix)}</small>` : ''}</div>
        <div class="kp">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((k) => `<button data-k="${k}" aria-label="${k === '⌫' ? 'löschen' : k === 'C' ? 'alles löschen' : k}">${k}</button>`).join('')}</div></div></div>`;
      const show = () => { AE.$('#kp-val').textContent = v || '–'; api.canCheck(v.length > 0); };
      el.querySelector('.kp').onclick = (e) => {
        const b = e.target.closest('[data-k]');
        if (!b) return;
        const k = b.dataset.k;
        if (k === '⌫') v = v.slice(0, -1);
        else if (k === 'C') v = '';
        else if (v.length < max) v += k;
        AE.Audio.sfx('blip');
        api.msg('');
        show();
      };
      api.onCheck(() => {
        if (v === cfg.answer) api.solve();
        else { api.wrong(cfg.wrongMsg); v = ''; show(); }
      });
      show();
    }
  };

  /* ================= Auswahl (eine / mehrere) ================= */
  function optionsHtml(cfg, sel) {
    return `<div class="opts${cfg.cols ? ' cols' + cfg.cols : ''}">${cfg.options.map((o) => `<button class="opt${sel.has(o.id) ? ' sel' : ''}${o.art ? '' : ' text'}" data-o="${o.id}">
      ${o.art ? `<span class="opt-art">${o.art()}</span>` : ''}<span class="opt-label">${o.label}</span></button>`).join('')}</div>`;
  }
  T.choice = {
    render(el, cfg, api) {
      let sel = null;
      const draw = () => { el.innerHTML = art(cfg) + optionsHtml(cfg, new Set(sel ? [sel] : [])); api.canCheck(!!sel); };
      el.onclick = (e) => {
        const b = e.target.closest('[data-o]');
        if (!b) return;
        sel = b.dataset.o;
        AE.Audio.sfx('tap');
        api.msg('');
        draw();
      };
      api.onCheck(() => {
        if (sel === cfg.answer) api.solve();
        else { const o = cfg.options.find((x) => x.id === sel); api.wrong(o && o.why); }
      });
      draw();
    }
  };
  T.multi = {
    render(el, cfg, api) {
      const sel = new Set();
      const draw = () => { el.innerHTML = art(cfg) + optionsHtml(cfg, sel) + '<p class="pz-note">Du kannst mehrere antippen.</p>'; api.canCheck(sel.size > 0); };
      el.onclick = (e) => {
        const b = e.target.closest('[data-o]');
        if (!b) return;
        const id = b.dataset.o;
        if (sel.has(id)) sel.delete(id); else sel.add(id);
        AE.Audio.sfx('tap');
        api.msg('');
        draw();
      };
      api.onCheck(() => {
        const ok = cfg.answer.length === sel.size && cfg.answer.every((a) => sel.has(a));
        if (ok) api.solve(); else api.wrong(cfg.wrongMsg);
      });
      draw();
    }
  };

  /* ================= Geheimschrift ================= */
  T.decode = {
    render(el, cfg, api) {
      const plainWords = cfg.plain.split(' ');
      const cells = [];
      cfg.words.forEach((w, wi) => w.forEach((t, i) => cells.push({ tok: t, ans: plainWords[wi][i] })));
      const given = cfg.given || {};
      const val = cells.map((c) => given[c.tok] || '');
      let cur = val.findIndex((v) => !v), follow = false;
      const draw = () => {
        let k = 0;
        el.innerHTML = `${cfg.table ? `<div class="dc-table">${cfg.table}</div>` : ''}
          <div class="dc-words${cfg.tokClass ? ' wrap' : ''}">${cfg.words.map((w) => `<div class="dc-word">${w.map(() => {
            const i = k++;
            const c = cells[i];
            const hl = cur >= 0 && i !== cur && cfg.propagate && cells[cur].tok === c.tok;
            return `<button class="dc-cell${cfg.tokClass ? ' wide' : ''}${i === cur ? ' cur' : ''}${hl ? ' hl' : ''}${given[c.tok] ? ' given' : ''}" data-c="${i}"><small class="${cfg.tokClass || ''}">${cfg.tokArt ? cfg.tokArt(c.tok) : esc(c.tok)}</small><b>${val[i] || ''}</b></button>`;
          }).join('')}</div>`).join('')}</div>
          ${cfg.gross ? `<div class="dc-unten">${cur >= 0 ? `<div class="dc-gross">${(cfg.tokGross || cfg.tokArt)(cells[cur].tok)}</div>` : ''}` : ''}
          <div class="dc-keys">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => `<button data-l="${ch}">${ch}</button>`).join('')}<button data-l="del" class="wide" aria-label="löschen">⌫</button></div>${cfg.gross ? '</div>' : ''}`;
        api.canCheck(val.every((v) => v));
        // nach einer Eingabe zum naechsten leeren Feld mitscrollen
        if (follow) { follow = false; const n = el.querySelector('.dc-cell.cur'); if (n) n.scrollIntoView({ block: 'nearest' }); }
      };
      const setVal = (i, l) => {
        if (cfg.propagate) cells.forEach((c, j) => { if (c.tok === cells[i].tok) val[j] = l; });
        else val[i] = l;
      };
      el.onclick = (e) => {
        const c = e.target.closest('[data-c]');
        const l = e.target.closest('[data-l]');
        if (c) { cur = +c.dataset.c; AE.Audio.sfx('tap'); draw(); return; }
        if (!l || cur < 0 || given[cells[cur].tok]) return;
        if (l.dataset.l === 'del') setVal(cur, '');
        else {
          setVal(cur, l.dataset.l);
          for (let s = 1; s <= cells.length; s++) { const j = (cur + s) % cells.length; if (!val[j]) { cur = j; break; } }
          follow = true;
        }
        AE.Audio.sfx('blip');
        api.msg('');
        draw();
      };
      api.onCheck(() => {
        const bad = cells.filter((c, i) => val[i] !== c.ans).length;
        if (!bad) api.solve();
        else api.wrong(bad === 1 ? 'Ein Buchstabe stimmt noch nicht.' : `${bad} Buchstaben stimmen noch nicht.`);
      });
      draw();
    }
  };

  /* ================= Schiebepuzzle ================= */
  T.slide = {
    render(el, cfg, api) {
      api.noCheck();
      const n = cfg.n, S = 300 / n, N = n * n, B = N - 1;
      const nb = (c) => { const x = c % n, y = Math.floor(c / n), a = []; if (x > 0) a.push(c - 1); if (x < n - 1) a.push(c + 1); if (y > 0) a.push(c - n); if (y < n - 1) a.push(c + n); return a; };
      const r = AE.Art.rng(cfg.seed || 7);
      const pos = [...Array(N).keys()]; // pos[Feld] = Teil
      let blank = B, prev = -1;
      const solved = () => pos.every((t, c) => t === c);
      for (let k = 0; k < (cfg.moves || 90) || solved(); k++) {
        const opts = nb(blank).filter((c) => c !== prev);
        const c = opts[Math.floor(r() * opts.length)];
        [pos[blank], pos[c]] = [pos[c], pos[blank]];
        prev = blank; blank = c;
      }
      let moves = 0;
      el.innerHTML = `<div class="pic slide-pic"><svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
          <defs><g id="slArt">${cfg.art()}</g></defs><rect width="300" height="300" fill="#2a1d14"/>
          <g id="slTiles">${[...Array(B).keys()].map((t) => `<g class="sl-tile" data-t="${t}"><svg width="${S}" height="${S}" viewBox="${(t % n) * S} ${Math.floor(t / n) * S} ${S} ${S}">${use('slArt')}</svg><rect class="sl-edge" width="${S}" height="${S}" rx="3"/></g>`).join('')}</g>
          <g id="slFull" opacity="0" pointer-events="none" style="transition:opacity .6s">${use('slArt')}</g></svg></div>
        <div class="found-count">Züge: <span id="sl-m">0</span></div>`;
      const place = () => pos.forEach((t, c) => {
        if (t === B) return;
        const g = el.querySelector(`[data-t="${t}"]`);
        g.style.transform = `translate(${(c % n) * S}px, ${Math.floor(c / n) * S}px)`;
      });
      place();
      el.querySelector('#slTiles').onclick = (e) => {
        const g = e.target.closest('[data-t]');
        if (!g) return;
        const c = pos.indexOf(+g.dataset.t);
        if (!nb(blank).includes(c)) { AE.Audio.sfx('miss'); return; }
        [pos[blank], pos[c]] = [pos[c], pos[blank]];
        blank = c;
        AE.$('#sl-m').textContent = ++moves;
        AE.Audio.sfx('blip');
        place();
        if (solved()) { el.querySelector('#slFull').setAttribute('opacity', '1'); setTimeout(api.solve, 900); }
      };
    }
  };

  /* ================= Schnipsel drehen und tauschen ================= */
  T.tiles = {
    render(el, cfg, api) {
      api.noCheck();
      const C = cfg.cols, R = cfg.rows, S = 100;
      const at = cfg.start.map(([t, rot]) => ({ t, rot }));
      let sel = -1, done = false, rotated = false;
      el.innerHTML = `<div class="pic tiles-pic"><svg viewBox="0 0 ${C * S} ${R * S}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
          <defs><g id="tlArt">${cfg.art()}</g></defs><rect width="${C * S}" height="${R * S}" fill="#4a2f1c"/><g id="tlTiles"></g></svg></div>
        <p class="pz-note">Teil antippen: auswählen · gleiches Teil nochmal antippen: drehen · ausgewähltes Teil, dann ein anderes antippen: tauschen</p>`;
      const g = el.querySelector('#tlTiles');
      const draw = () => {
        g.innerHTML = at.map((a, c) => {
          const cx = (c % C) * S, cy = Math.floor(c / C) * S, tx = (a.t % C) * S, ty = Math.floor(a.t / C) * S;
          return `<g data-c="${c}" transform="translate(${cx} ${cy})"><g transform="rotate(${a.rot * 90} 50 50)"><svg width="100" height="100" viewBox="${tx} ${ty} 100 100">${use('tlArt')}</svg></g>
            <rect class="tl-edge${sel === c ? ' sel' : ''}" x="2" y="2" width="96" height="96" rx="4"/></g>`;
        }).join('');
      };
      g.onclick = (e) => {
        if (done) return;
        const t = e.target.closest('[data-c]');
        if (!t) return;
        const c = +t.dataset.c;
        // Nach dem Drehen wählt ein Tipp auf ein anderes Teil dieses aus (statt zu tauschen)
        if (sel === -1 || (rotated && sel !== c)) { sel = c; rotated = false; AE.Audio.sfx('tap'); }
        else if (sel === c) { at[c].rot = (at[c].rot + 1) % 4; rotated = true; AE.Audio.sfx('blip'); }
        else { [at[sel], at[c]] = [at[c], at[sel]]; sel = -1; AE.Audio.sfx('found'); }
        draw();
        if (at.every((a, i) => a.t === i && a.rot === 0)) { done = true; sel = -1; draw(); setTimeout(api.solve, 800); }
      };
      draw();
    }
  };

  /* ================= Klötze schieben ================= */
  /* Löser (Breitensuche), auch zum Prüfen der Level: gibt die Mindestzahl Züge zurück oder -1 */
  P.blocksSolve = function (cfg) {
    const W = cfg.w, H = cfg.h, ps = cfg.pieces;
    const key = (st) => st.join(',');
    const start = ps.map((p) => (p.dir === 'h' ? p.x : p.y));
    const win = (st) => {
      const ti = ps.findIndex((p) => p.target), p = ps[ti];
      return cfg.exit.side === 'right' ? st[ti] + p.len === W : st[ti] + p.len === H;
    };
    const grid = (st) => {
      const g = Array(W * H).fill(-1);
      ps.forEach((p, i) => { for (let k = 0; k < p.len; k++) { const x = p.dir === 'h' ? st[i] + k : p.x, y = p.dir === 'h' ? p.y : st[i] + k; g[y * W + x] = i; } });
      return g;
    };
    const seen = new Map([[key(start), 0]]);
    let q = [start];
    while (q.length) {
      const nq = [];
      for (const st of q) {
        const d = seen.get(key(st));
        if (win(st)) return d;
        const g = grid(st);
        ps.forEach((p, i) => {
          for (const dir of [-1, 1]) {
            for (let s = 1; ; s++) {
              const v = st[i] + dir * s;
              const lo = v, hi = v + p.len - 1;
              if (lo < 0 || hi >= (p.dir === 'h' ? W : H)) break;
              const cell = dir < 0 ? lo : hi;
              const x = p.dir === 'h' ? cell : p.x, y = p.dir === 'h' ? p.y : cell;
              if (g[y * W + x] !== -1 && g[y * W + x] !== i) break;
              const ns = st.slice(); ns[i] = v;
              const k = key(ns);
              if (!seen.has(k)) { seen.set(k, d + 1); nq.push(ns); }
            }
          }
        });
      }
      q = nq;
    }
    return -1;
  };
  T.blocks = {
    render(el, cfg, api) {
      api.noCheck();
      const W = cfg.w, H = cfg.h, S = 60;
      const right = cfg.exit.side === 'right';
      let pcs, moves, done;
      const reset = () => { pcs = cfg.pieces.map((p) => Object.assign({}, p)); moves = 0; done = false; };
      reset();
      const vbW = W * S + (right ? 50 : 0), vbH = H * S + (right ? 0 : 50);
      el.innerHTML = `<div class="pic blocks-pic"><svg viewBox="-8 -8 ${vbW + 16} ${vbH + 16}" style="touch-action:none" xmlns="http://www.w3.org/2000/svg">
          ${cfg.board ? cfg.board(W * S, H * S) : `<rect x="-8" y="-8" width="${W * S + 16}" height="${H * S + 16}" rx="10" fill="#3b2414"/>`}
          ${[...Array(W * H).keys()].map((i) => `<rect x="${(i % W) * S + 2}" y="${Math.floor(i / W) * S + 2}" width="${S - 4}" height="${S - 4}" rx="6" fill="#000" fill-opacity=".18"/>`).join('')}
          ${right ? `<path d="M${W * S} ${cfg.exit.row * S + 4} h40 v${S - 8} h-40" fill="#f1d27a" fill-opacity=".35" stroke="#f1d27a" stroke-width="3"/><text x="${W * S + 22}" y="${cfg.exit.row * S + S / 2 + 6}" text-anchor="middle" font-size="18" font-weight="bold" fill="#fff3d6">▶</text>`
          : `<path d="M${cfg.exit.col * S + 4} ${H * S} v40 h${S - 8} v-40" fill="#f1d27a" fill-opacity=".35" stroke="#f1d27a" stroke-width="3"/><text x="${cfg.exit.col * S + S / 2}" y="${H * S + 32}" text-anchor="middle" font-size="18" font-weight="bold" fill="#fff3d6">▼</text>`}
          <g id="bk"></g></svg></div>
        <div class="found-count">Züge: <span id="bk-m">0</span></div>
        <p class="pz-note">Teile mit dem Finger in ihrer Längsrichtung schieben.</p>
        <button class="btn btn-small" id="bk-reset">Neu anfangen</button>`;
      const svg = el.querySelector('svg');
      const g = el.querySelector('#bk');
      const occ = (skip) => {
        const o = Array(W * H).fill(false);
        pcs.forEach((p, i) => { if (i === skip) return; for (let k = 0; k < p.len; k++) o[(p.dir === 'h' ? p.y : p.y + k) * W + (p.dir === 'h' ? p.x + k : p.x)] = true; });
        return o;
      };
      const draw = () => {
        g.innerHTML = pcs.map((p, i) => {
          const w = p.dir === 'h' ? p.len * S : S, h = p.dir === 'h' ? S : p.len * S;
          return `<g class="bk-p" data-p="${i}" style="transform:translate(${p.x * S}px,${p.y * S}px)">${cfg.pieceArt(p, w, h)}</g>`;
        }).join('');
        AE.$('#bk-m').textContent = moves;
      };
      let drag = null;
      svg.addEventListener('pointerdown', (e) => {
        if (done) return;
        const pe = e.target.closest('[data-p]');
        if (!pe) return;
        const i = +pe.dataset.p, p = pcs[i];
        const o = occ(i);
        // freier Bereich in Längsrichtung
        let min = p.dir === 'h' ? p.x : p.y, max = min;
        if (p.dir === 'h') { while (min > 0 && !o[p.y * W + min - 1]) min--; while (max + p.len < W && !o[p.y * W + max + p.len]) max++; }
        else { while (min > 0 && !o[(min - 1) * W + p.x]) min--; while (max + p.len < H && !o[(max + p.len) * W + p.x]) max++; }
        drag = { i, el: pe, start: svgPoint(svg, e), from: p.dir === 'h' ? p.x : p.y, min, max };
        svg.setPointerCapture(e.pointerId);
        e.preventDefault();
      });
      svg.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const p = pcs[drag.i], pt = svgPoint(svg, e);
        const delta = (p.dir === 'h' ? pt.x - drag.start.x : pt.y - drag.start.y) / S;
        const v = Math.max(drag.min, Math.min(drag.max, drag.from + delta));
        drag.v = v;
        drag.el.style.transform = p.dir === 'h' ? `translate(${v * S}px,${p.y * S}px)` : `translate(${p.x * S}px,${v * S}px)`;
      });
      const end = () => {
        if (!drag) return;
        const p = pcs[drag.i];
        const v = Math.round(drag.v === undefined ? drag.from : drag.v);
        if (v !== drag.from) { if (p.dir === 'h') p.x = v; else p.y = v; moves++; AE.Audio.sfx('blip'); }
        drag = null;
        draw();
        const t = pcs.find((q) => q.target);
        if (right ? t.x + t.len === W && t.y === cfg.exit.row : t.y + t.len === H && t.x === cfg.exit.col) {
          done = true;
          AE.Audio.sfx('found');
          const te = g.querySelector(`[data-p="${pcs.indexOf(t)}"]`);
          te.style.transition = 'transform .7s ease-in';
          te.style.transform = right ? `translate(${(t.x + 2) * S}px,${t.y * S}px)` : `translate(${t.x * S}px,${(t.y + 2) * S}px)`;
          setTimeout(api.solve, 900);
        }
      };
      svg.addEventListener('pointerup', end);
      svg.addEventListener('pointercancel', end);
      el.querySelector('#bk-reset').onclick = () => { AE.Audio.sfx('tap'); reset(); draw(); };
      draw();
    }
  };

  /* ================= Lichter-Schalträtsel ================= */
  T.lights = {
    render(el, cfg, api) {
      api.noCheck();
      const n = cfg.n || 3;
      let on, presses, done = false;
      const press = (i) => {
        const x = i % n, y = Math.floor(i / n);
        [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx, Y = y + dy; if (X >= 0 && X < n && Y >= 0 && Y < n) on[Y * n + X] = !on[Y * n + X]; });
      };
      const reset = () => { on = Array(n * n).fill(true); cfg.start.forEach(press); presses = 0; };
      reset();
      const lamp = (lit) => `<svg viewBox="0 0 60 70"><circle cx="30" cy="28" r="${lit ? 26 : 0}" fill="#ffe7a0" opacity=".45"/><path d="M30 8 a16 16 0 0 0 -9 29 V46 H39 V37 A16 16 0 0 0 30 8Z" fill="${lit ? '#ffe27a' : '#6b6152'}" stroke="#3a2a20" stroke-width="2.5"/><path d="M22 52 H38 M24 58 H36" stroke="#3a2a20" stroke-width="3" stroke-linecap="round"/></svg>`;
      const draw = () => {
        el.innerHTML = `${art(cfg)}<div class="lt-grid" style="grid-template-columns:repeat(${n},1fr)">${on.map((v, i) => `<button class="lt${v ? ' on' : ''}" data-i="${i}" aria-label="Schalter ${i + 1}">${lamp(v)}<span class="lt-sw"></span></button>`).join('')}</div>
          <div class="found-count">Schaltungen: ${presses}</div><button class="btn btn-small" id="lt-reset">Neu anfangen</button>`;
      };
      el.onclick = (e) => {
        if (done) return;
        if (e.target.closest('#lt-reset')) { AE.Audio.sfx('tap'); reset(); draw(); return; }
        const b = e.target.closest('[data-i]');
        if (!b) return;
        press(+b.dataset.i);
        presses++;
        AE.Audio.sfx('blip');
        draw();
        if (on.every(Boolean)) { done = true; AE.Audio.sfx('found'); setTimeout(api.solve, 800); }
      };
      draw();
    }
  };

  /* ================= Balkenwaage =================
     Der schwere Sack wird erst festgelegt, wenn es nicht mehr anders geht:
     So kann man nur mit klugen Wägungen sicher gewinnen, nicht durch Glück. */
  T.weigh = {
    render(el, cfg, api) {
      api.noCheck();
      const N = cfg.n || 9, MAXW = cfg.weighings || 2;
      let loc, cand, used, picking, tilt, log;
      const reset = () => { loc = Array(N).fill(''); cand = new Set([...Array(N).keys()]); used = 0; picking = false; tilt = 0; log = []; };
      reset();
      const sack = (nr, small) => `<svg viewBox="0 0 40 46"><path d="M10 12 Q6 40 12 44 H28 Q34 40 30 12Z" fill="#c8a06a" stroke="#3a2a20" stroke-width="2"/><path d="M10 12 Q20 4 30 12 L27 8 Q20 2 13 8Z" fill="#a8804a" stroke="#3a2a20" stroke-width="2"/>${small ? '' : `<text x="20" y="34" text-anchor="middle" font-size="14" font-weight="bold" fill="#3a2a20">${nr}</text>`}</svg>`;
      const draw = () => {
        const L = [], R = [];
        loc.forEach((l, i) => { if (l === 'L') L.push(i); if (l === 'R') R.push(i); });
        const a = tilt * 9;
        const pan = (list, x) => list.map((i, k) => `<g transform="translate(${x - 44 + (k % 4) * 22} ${-34 - Math.floor(k / 4) * 18})"><svg width="22" height="25" viewBox="0 0 40 46">${sack(i + 1, true).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`).join('');
        el.innerHTML = `<svg class="wg-scale" viewBox="0 0 320 180">
            <path d="M150 170 h20 l-4 -110 h-12Z" fill="#8a6a1e" stroke="#3a2a20" stroke-width="2"/><rect x="110" y="168" width="100" height="10" rx="4" fill="#5a3a22" stroke="#3a2a20" stroke-width="2"/>
            <g transform="rotate(${a} 160 60)"><rect x="40" y="56" width="240" height="8" rx="4" fill="#c99a3b" stroke="#3a2a20" stroke-width="2"/></g>
            ${[[-1, 50, L], [1, 270, R]].map(([s, x, list]) => { const y = 60 + s * Math.sin(a * Math.PI / 180) * 110; return `<g transform="translate(${x} ${y.toFixed(1)})"><path d="M0 0 L-40 60 M0 0 L40 60" stroke="#3a2a20" stroke-width="1.5"/><path d="M-48 60 h96 q-8 16 -48 16 q-40 0 -48 -16Z" fill="#d4a937" stroke="#3a2a20" stroke-width="2"/><g transform="translate(0 60)">${pan(list, 0)}</g></g>`; }).join('')}
            <circle cx="160" cy="60" r="6" fill="#3a2a20"/></svg>
          <div class="wg-sacks">${loc.map((l, i) => `<button class="wg-sack${l ? ' on' + l : ''}${picking ? ' pick' : ''}" data-s="${i}">${sack(i + 1)}<span>${l === 'L' ? 'links' : l === 'R' ? 'rechts' : '&nbsp;'}</span></button>`).join('')}</div>
          <div class="wg-btns"><button class="btn" id="wg-weigh" ${used >= MAXW || picking ? 'disabled' : ''}>Wiegen (noch ${MAXW - used})</button><button class="btn ${picking ? 'btn-gold' : ''}" id="wg-pick">${picking ? 'Welcher Sack? Antippen!' : 'Schweren Sack wählen'}</button></div>
          <div class="wg-log">${log.map((t) => `<div>${t}</div>`).join('') || '<div>Tippe Säcke an, um sie links oder rechts auf die Waage zu legen.</div>'}</div>`;
      };
      el.onclick = (e) => {
        if (e.target.closest('#wg-pick')) { picking = !picking; AE.Audio.sfx('tap'); draw(); return; }
        if (e.target.closest('#wg-weigh')) {
          const L = [], R = [];
          loc.forEach((l, i) => { if (l === 'L') L.push(i); if (l === 'R') R.push(i); });
          if (!L.length || L.length !== R.length) { AE.Audio.sfx('miss'); api.msg('Leg links und rechts gleich viele Säcke auf die Waage.'); return; }
          const A = [...cand].filter((i) => L.includes(i)), B = [...cand].filter((i) => R.includes(i)), C = [...cand].filter((i) => !L.includes(i) && !R.includes(i));
          let res = C, t = 0;
          if (A.length > res.length) { res = A; t = -1; }
          if (B.length > res.length) { res = B; t = 1; }
          cand = new Set(res);
          tilt = t;
          used++;
          log.push(`Wägung ${used}: ${L.map((i) => i + 1).join(', ')} gegen ${R.map((i) => i + 1).join(', ')} → ${t === 0 ? 'Gleichgewicht' : t < 0 ? 'links schwerer' : 'rechts schwerer'}`);
          AE.Audio.sfx('door');
          api.msg('');
          draw();
          return;
        }
        const b = e.target.closest('[data-s]');
        if (!b) return;
        const i = +b.dataset.s;
        if (picking) {
          if (cand.size === 1 && cand.has(i)) { AE.Audio.sfx('found'); setTimeout(api.solve, 500); return; }
          const other = [...cand].filter((x) => x !== i);
          const truth = other.length ? other[0] : [...Array(N).keys()].find((x) => x !== i);
          api.wrong(`Leider nein, der schwere Sack war Nr. ${truth + 1}. Mit klugen Wägungen findet man ihn sicher.`);
          reset();
          setTimeout(draw, 50);
          return;
        }
        loc[i] = loc[i] === '' ? 'L' : loc[i] === 'L' ? 'R' : '';
        AE.Audio.sfx('blip');
        api.msg('');
        draw();
      };
      draw();
    }
  };

  /* ================= Logik-Tabelle ================= */
  T.table = {
    render(el, cfg, api) {
      const sel = {};
      cfg.cats.forEach((c) => { sel[c.id] = cfg.slots.map(() => -1); });
      const draw = () => {
        el.innerHTML = `<div class="tb">${cfg.slots.map((s, si) => {
          const vals = {};
          cfg.cats.forEach((c) => { vals[c.id] = sel[c.id][si] >= 0 ? c.values[sel[c.id][si]] : null; });
          return `<div class="tb-col"><div class="tb-head">${esc(s)}</div><div class="tb-art">${cfg.slotArt(vals)}</div>
            ${cfg.cats.map((c) => `<button class="tb-btn" data-c="${c.id}" data-s="${si}"><small>${esc(c.label)}</small><b>${vals[c.id] ? esc(vals[c.id].label) : '?'}</b></button>`).join('')}</div>`;
        }).join('')}</div><p class="pz-note">Tippe auf ein Feld, um den nächsten Wert zu wählen.</p>`;
        api.canCheck(cfg.cats.every((c) => sel[c.id].every((v) => v >= 0)));
      };
      el.onclick = (e) => {
        const b = e.target.closest('[data-c]');
        if (!b) return;
        const c = cfg.cats.find((x) => x.id === b.dataset.c), si = +b.dataset.s;
        sel[c.id][si] = (sel[c.id][si] + 1) % c.values.length;
        AE.Audio.sfx('blip');
        api.msg('');
        draw();
      };
      api.onCheck(() => {
        const ok = cfg.cats.every((c) => sel[c.id].every((v, si) => c.values[v].id === cfg.solution[c.id][si]));
        if (ok) api.solve(); else api.wrong(cfg.wrongMsg);
      });
      draw();
    }
  };

  /* ================= Durchdruck freirubbeln ================= */
  T.rub = {
    render(el, cfg, api) {
      api.noCheck();
      el.innerHTML = `<div class="pic rub-pic"><svg viewBox="0 0 300 200" style="touch-action:none" xmlns="http://www.w3.org/2000/svg">
          <defs><mask id="rbM" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="200"><rect width="300" height="200" fill="#000"/><g id="rbS" fill="#fff"></g></mask>
          <filter id="rbN"><feTurbulence baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .3  0 0 0 0 .32  0 0 0 .9 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
          ${cfg.paper()}
          <g opacity=".035">${cfg.text('#3a3a44')}</g>
          <g mask="url(#rbM)"><rect width="300" height="200" fill="#55555e" opacity=".55"/><g>${cfg.text('#f3eedf')}</g></g>
        </svg></div><div class="found-count" id="rb-p">Reib mit dem Finger über das Blatt.</div>`;
      const svg = el.querySelector('svg'), strokes = el.querySelector('#rbS');
      const pts = cfg.samples;
      const hit = pts.map(() => false);
      let down = false, last = null, done = false;
      const add = (p) => {
        if (last && Math.hypot(p.x - last.x, p.y - last.y) < 4) return;
        last = p;
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1)); c.setAttribute('r', 11);
        strokes.appendChild(c);
        pts.forEach((q, i) => { if (!hit[i] && Math.hypot(q[0] - p.x, q[1] - p.y) < 13) hit[i] = true; });
        const share = hit.filter(Boolean).length / pts.length;
        AE.$('#rb-p').textContent = `Freigelegt: ${Math.round(share * 100)} %`;
        if (share >= 0.8 && !done) {
          done = true;
          const r = document.createElementNS(NS, 'rect');
          r.setAttribute('width', 300); r.setAttribute('height', 200);
          strokes.appendChild(r);
          AE.Audio.sfx('found');
          setTimeout(api.solve, 1400);
        }
      };
      svg.addEventListener('pointerdown', (e) => { down = true; svg.setPointerCapture(e.pointerId); add(svgPoint(svg, e)); e.preventDefault(); });
      svg.addEventListener('pointermove', (e) => { if (down && !done) add(svgPoint(svg, e)); });
      const up = () => { down = false; last = null; };
      svg.addEventListener('pointerup', up);
      svg.addEventListener('pointercancel', up);
    }
  };

  /* ================= Kreuzverhör ================= */
  T.crossexam = {
    render(el, cfg, api) {
      let round = 0, sS = -1, sC = null;
      const draw = () => {
        const r = cfg.rounds[round];
        const ch = AE.DATA.chars[r.who];
        el.innerHTML = `<div class="cx">
          <div class="cx-head"><div class="cx-por">${AE.Art.portrait(r.who)}</div><div><small>Runde ${round + 1} von ${cfg.rounds.length}</small><b>${esc(ch.name)}</b></div></div>
          <div class="cx-st">${r.statements.map((s, i) => `<button class="cx-s${sS === i ? ' sel' : ''}" data-st="${i}">„${esc(s.text)}“</button>`).join('')}</div>
          <div class="cx-q">Welcher Hinweis aus dem Notizbuch widerspricht?</div>
          <div class="cx-clues">${AE.state.clues.map((id) => `<button class="cx-c${sC === id ? ' sel' : ''}" data-cl="${id}">${esc(AE.DATA.clues[id].title)}</button>`).join('')}</div></div>`;
        api.canCheck(sS >= 0 && !!sC);
      };
      el.onclick = (e) => {
        const s = e.target.closest('[data-st]'), c = e.target.closest('[data-cl]');
        if (s) sS = +s.dataset.st;
        else if (c) sC = c.dataset.cl;
        else return;
        AE.Audio.sfx('tap');
        api.msg('');
        draw();
      };
      api.onCheck(() => {
        const r = cfg.rounds[round], st = r.statements[sS];
        if (st.lie && r.clues.includes(sC)) {
          AE.Audio.sfx('found');
          round++;
          sS = -1; sC = null;
          if (round >= cfg.rounds.length) { api.solve(); return; }
          api.msg('Widerspruch gefunden! Nächste Runde.', true);
          draw();
        } else api.wrong(st.lie ? 'Die Aussage ist verdächtig, aber dieser Hinweis passt nicht dazu.' : 'Diese Aussage passt zu den Hinweisen.');
      });
      draw();
    }
  };
})();
;
/* Haus der dreizehn Uhren – neue Rätseltypen von Teil 2
   order    Bücher in die richtige Reihenfolge tauschen
   pour     Krüge umfüllen
   pipes    Rohrstücke drehen, bis der Dampf ankommt
   maze     Labyrinth mit wenig Licht
   mirrors  Lichtstrahl mit Spiegeln lenken
   melody   Tonfolge nachspielen (Farbe + Symbol, geht auch ohne Ton)
   dial     Zifferblatt mit zwei Linien teilen */
(function () {
  const P = AE.Puzzles, T = P.types, esc = AE.esc;
  const INK = '#2c1c14', XN = 'xmlns="http://www.w3.org/2000/svg"';
  const again = '<button class="btn btn-small" data-again>Neu anfangen</button>';

  function svgPoint(svg, e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }

  /* ================= Reihenfolge (Buchrücken) ================= */
  T.order = {
    render(el, cfg, api) {
      const at = cfg.start.map((id) => cfg.items.find((x) => x.id === id));
      let sel = -1;
      const draw = () => {
        el.innerHTML = `<div class="od-shelf">${at.map((b, i) => `<button class="od-book${sel === i ? ' sel' : ''}" data-i="${i}" style="background:${b.color}">
            <b>${esc(b.title.charAt(0))}</b><span>${esc(b.title)}</span><i>${b.year}</i></button>`).join('')}</div>
          <p class="pz-note">Tippe zwei Bücher an, um sie zu tauschen.</p>`;
      };
      el.onclick = (e) => {
        const b = e.target.closest('[data-i]');
        if (!b) return;
        const i = +b.dataset.i;
        if (sel < 0) { sel = i; AE.Audio.sfx('tap'); }
        else { if (sel !== i) [at[sel], at[i]] = [at[i], at[sel]]; AE.Audio.sfx(sel === i ? 'tap' : 'found'); sel = -1; }
        api.msg('');
        draw();
      };
      api.canCheck(true);
      api.onCheck(() => (at.every((b, i) => b.id === cfg.answer[i]) ? api.solve() : api.wrong(cfg.wrongMsg)));
      draw();
    }
  };

  /* ================= Umfüllen ================= */
  /* Mindestzahl Schritte (Breitensuche), zum Prüfen */
  P.pourSolve = function (cfg) {
    const seen = new Set([cfg.start.join()]);
    let q = [cfg.start], d = 0;
    while (q.length) {
      if (q.some((s) => s.includes(cfg.goal))) return d;
      const nq = [];
      q.forEach((s) => s.forEach((_, a) => s.forEach((__, b) => {
        const m = Math.min(s[a], cfg.caps[b] - s[b]);
        if (a === b || !m) return;
        const n = s.slice(); n[a] -= m; n[b] += m;
        if (!seen.has(n.join())) { seen.add(n.join()); nq.push(n); }
      })));
      q = nq; d++;
    }
    return -1;
  };
  T.pour = {
    render(el, cfg, api) {
      api.noCheck();
      let v, sel, steps, done = false;
      const reset = () => { v = cfg.start.slice(); sel = -1; steps = 0; };
      reset();
      const jug = (i) => {
        const cap = cfg.caps[i], H = 40 + cap * 17, y0 = 190 - H, wh = v[i] * 17, W = 74;
        return `<svg viewBox="0 -14 120 210" ${XN}><path d="M${60 - W / 2} ${y0} L${60 - W / 2 + 5} 190 H${60 + W / 2 - 5} L${60 + W / 2} ${y0}Z" fill="#eef6fa" fill-opacity=".75" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M${60 + W / 2 - 1} ${y0 + 14} q24 4 18 34 q-6 22 -22 20" fill="none" stroke="${INK}" stroke-width="5"/>
          ${wh ? `<rect class="pr-water" x="${60 - W / 2 + 5}" y="${187 - wh}" width="${W - 10}" height="${wh}" rx="3" fill="${cfg.color || '#c98a3a'}" fill-opacity=".85"/>` : ''}
          ${Array.from({ length: cap }, (_, k) => `<path d="M${60 - W / 2 + 6} ${187 - (k + 1) * 17} h${(k + 1) % 5 ? 9 : 16}" stroke="${INK}" stroke-width="1.6"/>`).join('')}
          <text x="60" y="${y0 - 8}" text-anchor="middle" font-size="17" font-weight="bold" fill="${INK}">${cap} dl</text></svg>`;
      };
      const draw = () => {
        el.innerHTML = `<div class="pr-jugs">${cfg.caps.map((_, i) => `<button class="pr-jug${sel === i ? ' sel' : ''}" data-j="${i}" aria-label="Krug ${cfg.caps[i]} Deziliter, Inhalt ${v[i]}">${jug(i)}<b>${v[i]} dl</b></button>`).join('')}</div>
          <p class="pz-note">Tippe zuerst den Krug an, aus dem du giesst, dann den, in den du giesst.</p>
          <div class="found-count">Schritte: ${steps}</div>${again}`;
      };
      el.onclick = (e) => {
        if (done) return;
        if (e.target.closest('[data-again]')) { AE.Audio.sfx('tap'); reset(); draw(); return; }
        const b = e.target.closest('[data-j]');
        if (!b) return;
        const i = +b.dataset.j;
        if (sel < 0) { if (!v[i]) { AE.Audio.sfx('miss'); api.msg('Dieser Krug ist leer.'); return; } sel = i; AE.Audio.sfx('tap'); }
        else if (sel === i) { sel = -1; AE.Audio.sfx('tap'); }
        else {
          const m = Math.min(v[sel], cfg.caps[i] - v[i]);
          if (!m) { AE.Audio.sfx('miss'); api.msg('Dieser Krug ist schon voll.'); sel = -1; draw(); return; }
          v[sel] -= m; v[i] += m; sel = -1; steps++;
          AE.Audio.sfx('door');
        }
        api.msg('');
        draw();
        if (v.includes(cfg.goal)) { done = true; AE.Audio.sfx('found'); api.msg(`Genau ${cfg.goal} dl!`, true); setTimeout(api.solve, 1000); }
      };
      draw();
    }
  };

  /* ================= Rohre drehen =================
     Richtungen: 0 oben, 1 rechts, 2 unten, 3 links. I verbindet 0+2, L verbindet 0+1 (jeweils plus Drehung). */
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  const ends = (c) => (c[0] === 'I' ? [0, 2] : [0, 1]).map((d) => (d + c[1]) % 4);
  P.pipesTrace = function (cfg, grid) {
    let x = cfg.from[0], y = cfg.from[1], come = cfg.from[2];
    const path = [];
    for (;;) {
      if (x < 0 || y < 0 || x >= cfg.w || y >= cfg.h) return { path, ok: false };
      const e = ends(grid[y * cfg.w + x]);
      if (!e.includes(come)) return { path, ok: false };
      path.push(y * cfg.w + x);
      const out = e[0] === come ? e[1] : e[0];
      if (x === cfg.to[0] && y === cfg.to[1] && out === cfg.to[2]) return { path, ok: true };
      if (path.length > cfg.w * cfg.h) return { path, ok: false };
      x += DX[out]; y += DY[out]; come = (out + 2) % 4;
    }
  };
  T.pipes = {
    render(el, cfg, api) {
      api.noCheck();
      const S = 60, W = cfg.w, H = cfg.h;
      const g = cfg.cells.map((c) => c.slice());
      const ang = g.map((c) => c[1] * 90);
      let turns = 0, done = false;
      const piece = (t, hot) => {
        const c = hot ? '#ffb25a' : '#c07a44', d = t === 'I' ? 'M30 0 V60' : 'M30 0 V30 H60';
        return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="25" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="17" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity="${hot ? 0.75 : 0.25}" stroke-width="5" stroke-linejoin="round" transform="translate(-3 -3)"/>`;
      };
      const [fx, fy] = cfg.from, [tx, ty] = cfg.to;
      el.innerHTML = `<div class="pic pp-pic"><svg viewBox="-62 -14 ${W * S + 124} ${H * S + 28}" ${XN}><rect x="-62" y="-14" width="${W * S + 124}" height="${H * S + 28}" fill="#4a2f1f"/>
          ${g.map((_, i) => `<rect x="${(i % W) * S + 2}" y="${Math.floor(i / W) * S + 2}" width="56" height="56" rx="7" fill="#6b4a32"/>`).join('')}
          <g transform="translate(-60 ${fy * S})"><rect x="2" y="2" width="42" height="56" rx="8" fill="#c0703a" stroke="${INK}" stroke-width="3"/><circle cx="22" cy="22" r="10" fill="#f3ead6" stroke="${INK}" stroke-width="2"/><path d="M22 22 l6 -5" stroke="#b4372f" stroke-width="3"/><rect x="44" y="18" width="16" height="24" fill="#ffb25a" stroke="${INK}" stroke-width="3"/><text x="23" y="51" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff3d6">Kessel</text></g>
          <g transform="translate(${W * S} ${ty * S})"><rect x="0" y="18" width="14" height="24" fill="#c07a44" stroke="${INK}" stroke-width="3"/><circle cx="33" cy="30" r="19" fill="#b4372f" stroke="${INK}" stroke-width="3"/><path d="M33 14 V46 M17 30 H49" stroke="${INK}" stroke-width="4"/><text x="32" y="${ty === H - 1 ? 8 : 64}" text-anchor="middle" font-size="12" font-weight="bold" fill="#fff3d6">Ventil</text></g>
          <g class="pp-g">${g.map((c, i) => `<g data-i="${i}" style="cursor:pointer" transform="translate(${(i % W) * S} ${Math.floor(i / W) * S})"><rect width="60" height="60" fill="#fff" fill-opacity="0"/><g class="pp-r"></g></g>`).join('')}</g></svg></div>
        <div class="found-count">Drehungen: <span id="pp-n">0</span></div><p class="pz-note">Tippe ein Rohrstück an, um es zu drehen. Rohre mit Dampf leuchten hell.</p>`;
      void fx; void tx;
      const show = () => {
        const tr = P.pipesTrace(cfg, g);
        AE.$$('.pp-r', el).forEach((n, i) => { n.innerHTML = piece(g[i][0], tr.path.includes(i)); n.style.transform = `rotate(${ang[i]}deg)`; });
        return tr.ok;
      };
      el.querySelector('.pp-g').onclick = (e) => {
        const c = e.target.closest('[data-i]');
        if (!c || done) return;
        const i = +c.dataset.i;
        g[i][1] = (g[i][1] + 1) % 4; ang[i] += 90;
        AE.$('#pp-n').textContent = ++turns;
        AE.Audio.sfx('blip');
        if (show()) { done = true; AE.Audio.sfx('door'); setTimeout(api.solve, 1100); }
      };
      show();
    }
  };

  /* ================= Labyrinth =================
     Wird mit festem Startwert erzeugt (Tiefensuche), hat also immer genau einen Weg. */
  P.mazeMake = function (cfg) {
    const W = cfg.w, H = cfg.h, r = AE.Art.rng(cfg.seed);
    const open = Array.from({ length: W * H }, () => [false, false, false, false]);
    const seen = new Set([0]), st = [0];
    while (st.length) {
      const c = st[st.length - 1], x = c % W, y = Math.floor(c / W);
      const o = [0, 1, 2, 3].filter((d) => { const X = x + DX[d], Y = y + DY[d]; return X >= 0 && Y >= 0 && X < W && Y < H && !seen.has(Y * W + X); });
      if (!o.length) { st.pop(); continue; }
      const d = o[Math.floor(r() * o.length)], n = (y + DY[d]) * W + x + DX[d];
      open[c][d] = true; open[n][(d + 2) % 4] = true;
      seen.add(n); st.push(n);
    }
    // Richtung zum Ziel für jedes Feld (Breitensuche vom Ziel aus)
    const dir = Array(W * H).fill(-1), dist = Array(W * H).fill(-1);
    dist[cfg.goal] = 0;
    let q = [cfg.goal];
    while (q.length) {
      const nq = [];
      q.forEach((c) => [0, 1, 2, 3].forEach((d) => { if (!open[c][d]) return; const n = c + DX[d] + DY[d] * W; if (dist[n] >= 0) return; dist[n] = dist[c] + 1; dir[n] = (d + 2) % 4; nq.push(n); }));
      q = nq;
    }
    return { open, dir, dist };
  };
  T.maze = {
    render(el, cfg, api) {
      api.noCheck();
      const W = cfg.w, H = cfg.h, S = 40, m = P.mazeMake(cfg);
      let at = cfg.start, steps = 0, done = false;
      const seen = new Set([at]);
      const walls = m.open.map((o, i) => {
        const x = (i % W) * S, y = Math.floor(i / W) * S;
        return `${o[0] ? '' : `M${x} ${y} h${S}`} ${o[3] ? '' : `M${x} ${y} v${S}`} ${o[1] ? '' : `M${x + S} ${y} v${S}`} ${o[2] ? '' : `M${x} ${y + S} h${S}`}`;
      }).join('');
      const gx = (cfg.goal % W) * S, gy = Math.floor(cfg.goal / W) * S;
      el.innerHTML = `<div class="mz"><div class="pic mz-pic"><svg viewBox="-6 -6 ${W * S + 12} ${H * S + 12}" style="touch-action:none" ${XN}>
          <defs><radialGradient id="mzL"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
          <mask id="mzM" maskUnits="userSpaceOnUse" x="-6" y="-6" width="${W * S + 12}" height="${H * S + 12}"><rect x="-6" y="-6" width="${W * S + 12}" height="${H * S + 12}" fill="#1c1c1c"/><circle id="mzC" r="${S * 2.3}" fill="url(#mzL)"/></mask></defs>
          <rect x="-6" y="-6" width="${W * S + 12}" height="${H * S + 12}" fill="#0c0806"/>
          <g mask="url(#mzM)"><rect width="${W * S}" height="${H * S}" fill="#8a6038"/><g id="mzT"></g>
            <path d="${walls}" fill="none" stroke="#2a160b" stroke-width="7" stroke-linecap="round"/><path d="${walls}" fill="none" stroke="#5a3a20" stroke-width="2.5" stroke-linecap="round"/>
            <g transform="translate(${gx} ${gy})"><path d="M6 36 h8 v-7 h8 v-7 h8 v-7 h6" fill="none" stroke="#ffe08a" stroke-width="4"/><path d="M12 14 l6 -8 6 8" fill="none" stroke="#ffe08a" stroke-width="4"/></g></g>
          <g id="mzP"><circle r="13" fill="#c9a877" stroke="${INK}" stroke-width="2.5" cx="-6"/><circle r="11" fill="#8e2b3d" stroke="${INK}" stroke-width="2.5" cx="8" cy="3"/><circle r="5" cx="-6" cy="-2" fill="#f3cba8"/><circle r="4.5" cx="8" cy="1" fill="#ebbd97"/><g id="mzF"><path d="M0 -6 q6 -8 0 -17 q-6 9 0 17Z" fill="#ffc83a" stroke="#ff8a24" stroke-width="1.5"/></g></g></svg></div>
        <div class="mz-pad">${[['0', '▲', 'oben'], ['3', '◀', 'links'], ['1', '▶', 'rechts'], ['2', '▼', 'unten']].map(([d, z, n]) => `<button class="mz-b d${d}" data-d="${d}" aria-label="nach ${n}">${z}</button>`).join('')}</div></div>
        <div class="found-count">Schritte: <span id="mz-n">0</span></div>`;
      const svg = el.querySelector('svg');
      const show = () => {
        const x = (at % W + 0.5) * S, y = (Math.floor(at / W) + 0.5) * S;
        el.querySelector('#mzP').style.transform = `translate(${x}px,${y}px)`;
        const c = el.querySelector('#mzC');
        c.setAttribute('cx', x); c.setAttribute('cy', y);
        el.querySelector('#mzT').innerHTML = [...seen].map((i) => `<circle cx="${(i % W + 0.5) * S}" cy="${(Math.floor(i / W) + 0.5) * S}" r="4" fill="#ffe08a" fill-opacity=".45"/>`).join('');
        // die Flamme neigt sich zum Ausgang
        const d = m.dir[at];
        el.querySelector('#mzF').style.transform = d < 0 ? '' : `rotate(${[0, 60, 180, -60][d]}deg)`;
        AE.$('#mz-n').textContent = steps;
      };
      const go = (d) => {
        if (done) return;
        if (!m.open[at][d]) { AE.Audio.sfx('miss'); return; }
        at += DX[d] + DY[d] * W; seen.add(at); steps++;
        AE.Audio.sfx('blip');
        show();
        if (at === cfg.goal) { done = true; AE.Audio.sfx('door'); setTimeout(api.solve, 800); }
      };
      el.querySelector('.mz-pad').onclick = (e) => { const b = e.target.closest('[data-d]'); if (b) go(+b.dataset.d); };
      // auch direkt im Bild: antippen oder ziehen
      let drag = false;
      const toward = (e) => {
        const p = svgPoint(svg, e), dx = p.x - (at % W + 0.5) * S, dy = p.y - (Math.floor(at / W) + 0.5) * S;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < S * 0.55) return -1;
        return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
      };
      svg.addEventListener('pointerdown', (e) => { drag = true; const d = toward(e); if (d >= 0) go(d); e.preventDefault(); });
      svg.addEventListener('pointermove', (e) => { if (!drag) return; const d = toward(e); if (d >= 0 && m.open[at][d]) go(d); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => svg.addEventListener(n, () => { drag = false; }));
      show();
    }
  };

  /* ================= Lichtstrahl mit Spiegeln =================
     Stellung: 0 „/“, 1 „—“, 2 „\“, 3 „|“ */
  P.beam = function (cfg, pos) {
    let [x, y, d] = cfg.lamp;
    const pts = [[x, y]];
    let hits = 0;
    for (let n = 0; n < 60; n++) {
      x += DX[d]; y += DY[d];
      if (x < 0 || y < 0 || x >= cfg.w || y >= cfg.h) { pts.push([x, y]); return { pts, ok: false, hits }; }
      if (x === cfg.eye[0] && y === cfg.eye[1]) { pts.push([x, y]); return { pts, ok: true, hits }; }
      if (cfg.walls.some(([a, b]) => a === x && b === y) || (x === cfg.lamp[0] && y === cfg.lamp[1])) { pts.push([x - DX[d] * 0.5, y - DY[d] * 0.5]); return { pts, ok: false, hits }; }
      const i = cfg.mirrors.findIndex(([a, b]) => a === x && b === y);
      if (i < 0) continue;
      const m = pos[i];
      if (m === 0) d = [1, 0, 3, 2][d];
      else if (m === 2) d = [3, 2, 1, 0][d];
      else if ((m === 1) === (d % 2 === 1)) continue;   // Strahl läuft am Spiegel entlang
      else { pts.push([x, y]); return { pts, ok: false, hits }; }  // Strahl kommt zurück
      hits++;
      pts.push([x, y]);
    }
    return { pts, ok: false, hits };
  };
  T.mirrors = {
    render(el, cfg, api) {
      api.noCheck();
      const S = 60, pos = cfg.start.slice(), ang = pos.map((p) => p * 45);
      let turns = 0, done = false;
      const c = (v) => v * S + 30;
      el.innerHTML = `<div class="pic mr-pic"><svg viewBox="-6 -6 ${cfg.w * S + 12} ${cfg.h * S + 12}" ${XN}><rect x="-6" y="-6" width="${cfg.w * S + 12}" height="${cfg.h * S + 12}" fill="#2a2430"/>
          ${Array.from({ length: cfg.w * cfg.h }, (_, i) => `<rect x="${(i % cfg.w) * S + 1.5}" y="${Math.floor(i / cfg.w) * S + 1.5}" width="57" height="57" rx="5" fill="#3b3442"/>`).join('')}
          ${cfg.walls.map(([x, y]) => `<g transform="translate(${x * S} ${y * S})"><rect x="5" y="5" width="50" height="50" rx="4" fill="#8a5a34" stroke="${INK}" stroke-width="3"/><path d="M5 5 L55 55 M55 5 L5 55" stroke="${INK}" stroke-opacity=".5" stroke-width="3"/></g>`).join('')}
          <g id="mrB"></g>
          <g transform="translate(${c(cfg.lamp[0])} ${c(cfg.lamp[1])}) rotate(${cfg.lamp[2] * 90 - 90})"><path d="M-22 -14 H4 L20 -21 V21 L4 14 H-22Z" fill="#c99a3b" stroke="${INK}" stroke-width="3"/><path d="M20 -19 V19" stroke="#fff6c8" stroke-width="5"/></g>
          <g transform="translate(${c(cfg.eye[0])} ${c(cfg.eye[1])})"><ellipse rx="26" ry="17" fill="#f3ead6" stroke="${INK}" stroke-width="3"/><circle id="mrE" r="11" fill="#4a8a9a" stroke="${INK}" stroke-width="2.5"/><circle r="4.5" fill="#111"/></g>
          ${cfg.mirrors.map(([x, y], i) => `<g data-m="${i}" style="cursor:pointer" transform="translate(${c(x)} ${c(y)})"><rect x="-30" y="-30" width="60" height="60" fill="#fff" fill-opacity="0"/><circle r="26" fill="#5a5064" stroke="#c99a3b" stroke-width="2.5"/><g class="mr-m"><path d="M-19 19 L19 -19" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M-19 19 L19 -19" stroke="#cfe6ee" stroke-width="6" stroke-linecap="round"/></g><text x="17" y="24" font-size="11" font-weight="bold" fill="#f1d27a">${i + 1}</text></g>`).join('')}
          </svg></div><div class="found-count">Drehungen: <span id="mr-n">0</span></div><p class="pz-note">Tippe einen Spiegel an, um ihn zu drehen.</p>`;
      const show = () => {
        AE.$$('.mr-m', el).forEach((n, i) => { n.style.transform = `rotate(${ang[i]}deg)`; });
        const b = P.beam(cfg, pos), d = 'M' + b.pts.map(([x, y]) => `${c(x)} ${c(y)}`).join(' L');
        el.querySelector('#mrB').innerHTML = `<path d="${d}" fill="none" stroke="#ffd24a" stroke-opacity=".35" stroke-width="15" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff3b0" stroke-width="5" stroke-linejoin="round"/>`;
        if (b.ok) el.querySelector('#mrE').setAttribute('fill', '#ffd24a');
        return b.ok;
      };
      el.querySelector('svg').onclick = (e) => {
        const g = e.target.closest('[data-m]');
        if (!g || done) return;
        const i = +g.dataset.m;
        pos[i] = (pos[i] + 1) % 4; ang[i] += 45;
        AE.$('#mr-n').textContent = ++turns;
        AE.Audio.sfx('blip');
        if (show()) { done = true; AE.Audio.sfx('found'); setTimeout(api.solve, 1100); }
      };
      show();
    }
  };

  /* ================= Melodie nachspielen ================= */
  const KEYS = [['#c0392b', '●', 'Kreis'], ['#d9a21b', '▲', 'Dreieck'], ['#2f8a55', '■', 'Quadrat'], ['#2f6fb0', '★', 'Stern'], ['#7a4aa0', '♥', 'Herz']];
  T.melody = {
    render(el, cfg, api) {
      api.noCheck();
      const parts = cfg.parts, me = {};
      el._mel = me;                       // beim Schliessen oder Neuöffnen hört das Vorspielen auf
      let stage = 0, inp = [], playing = false;
      const target = () => parts.slice(0, stage + 1).reduce((a, p) => a.concat(p), []);
      el.innerHTML = `<div class="ml-info"><b id="ml-t"></b><div class="ml-dots" id="ml-d"></div></div>
        <div class="ml-keys">${KEYS.map((k, i) => `<button class="ml-k" data-k="${i}" style="--c:${k[0]}" aria-label="Taste ${k[2]}"><span>${k[1]}</span></button>`).join('')}</div>
        <button class="btn btn-gold" id="ml-p">♪ Vorspielen</button><p class="pz-note">Hör oder schau zu, dann tippe die gleiche Folge. Es geht auch ohne Ton.</p>`;
      const alive = () => el.isConnected && el._mel === me && !!el.querySelector('.ml-keys');
      const flash = (i, ms) => { const b = el.querySelector(`[data-k="${i}"]`); b.classList.add('on'); AE.Audio.pad(i); setTimeout(() => b.classList.remove('on'), ms); };
      const show = () => {
        const t = target();
        el.querySelector('#ml-t').textContent = `Teil ${stage + 1} von ${parts.length}: ${t.length} Töne`;
        el.querySelector('#ml-d').innerHTML = t.map((_, i) => `<i class="${i < inp.length ? 'ok' : ''}${i % 4 === 3 ? ' gap' : ''}"></i>`).join('');
        el.querySelector('#ml-p').disabled = playing;
      };
      const play = async () => {
        if (playing) return;
        playing = true; inp = []; show();
        await AE.wait(350);
        const t = target();
        for (let i = 0; i < t.length; i++) {
          if (!alive()) return;
          flash(t[i], 380);
          await AE.wait(i % 4 === 3 ? 820 : 540);
        }
        playing = false;
        if (alive()) show();
      };
      el.querySelector('#ml-p').onclick = play;
      el.querySelector('.ml-keys').onclick = (e) => {
        const b = e.target.closest('[data-k]');
        if (!b || playing) return;
        const k = +b.dataset.k, t = target();
        flash(k, 200);
        if (k !== t[inp.length]) { inp = []; show(); api.wrong('Das war ein falscher Ton. Tippe auf „Vorspielen“ und versuch es nochmals.'); return; }
        inp.push(k); api.msg(''); show();
        if (inp.length < t.length) return;
        if (stage + 1 === parts.length) { playing = true; AE.Audio.sfx('found'); setTimeout(api.solve, 900); return; }
        stage++; inp = [];
        api.msg('Richtig! Jetzt kommt noch ein Stück dazu.', true);
        setTimeout(() => { if (alive()) play(); }, 900);
      };
      show();
    }
  };

  /* ================= Zifferblatt teilen ================= */
  /* Lücke g (0–11) liegt zwischen der Zahl g (0 = 12) und g + 1. Liefert die Zahlen-Gruppen oder null, wenn sich die Linien kreuzen. */
  P.dialParts = function (a, b) {
    const side = ([p, q], n) => { const lo = Math.min(p, q), hi = Math.max(p, q); return n > lo && n <= hi ? 1 : 0; };
    const g = {};
    for (let n = 0; n < 12; n++) { const k = side(a, n) + '' + (b ? side(b, n) : ''); (g[k] = g[k] || []).push(n || 12); }
    return Object.values(g);
  };
  T.dial = {
    render(el, cfg, api) {
      let lines = [], first = -1;
      const pt = (g, r) => { const a = (g + 0.5) * Math.PI / 6; return [150 + Math.sin(a) * r, 150 - Math.cos(a) * r]; };
      const num = (n) => { const a = n * Math.PI / 6; return `<text x="${(150 + Math.sin(a) * 98).toFixed(1)}" y="${(150 - Math.cos(a) * 98).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="Georgia" font-weight="bold" font-size="27" fill="${INK}">${n || 12}</text>`; };
      el.innerHTML = `<div class="dl-wrap"><svg class="dl-svg" viewBox="0 0 300 300" ${XN}></svg><div class="dl-sum"></div></div>
        <p class="pz-note">Tippe zwei Punkte am Rand an, um eine Linie zu ziehen.</p><button class="btn btn-small" data-again>Linien löschen</button>`;
      const svg = el.querySelector('svg'), COL = ['#f3c9b8', '#cfe3c4', '#c9d8f0', '#efe0a8'];
      const draw = () => {
        const parts = lines.length ? P.dialParts(lines[0], lines[1]) : [];
        const colOf = (n) => COL[Math.max(0, parts.findIndex((p) => p.includes(n || 12)))];
        svg.innerHTML = `<circle cx="150" cy="150" r="146" fill="#c99a3b" stroke="${INK}" stroke-width="4"/><circle cx="150" cy="150" r="126" fill="#f8efd6" stroke="${INK}" stroke-width="3"/>
          ${lines.length ? Array.from({ length: 12 }, (_, n) => { const a = n * Math.PI / 6; return `<circle cx="${150 + Math.sin(a) * 98}" cy="${150 - Math.cos(a) * 98}" r="22" fill="${colOf(n)}"/>`; }).join('') : ''}
          ${Array.from({ length: 12 }, (_, n) => num(n)).join('')}
          ${lines.map(([a, b]) => { const p = pt(a, 126), q = pt(b, 126); return `<path d="M${p} L${q}" stroke="#b4372f" stroke-width="6" stroke-linecap="round"/>`; }).join('')}
          ${Array.from({ length: 12 }, (_, g) => { const p = pt(g, 134); return `<g data-g="${g}" style="cursor:pointer"><circle cx="${p[0]}" cy="${p[1]}" r="27" fill="#fff" fill-opacity="0"/><circle cx="${p[0]}" cy="${p[1]}" r="${first === g ? 12 : 8}" fill="${first === g ? '#e8463a' : '#fff6dc'}" stroke="${INK}" stroke-width="2.5"/></g>`; }).join('')}`;
        el.querySelector('.dl-sum').innerHTML = parts.length ? parts.map((p, i) => `<span style="background:${COL[i]}">${p.join(' + ')} = <b>${p.reduce((x, y) => x + y, 0)}</b></span>`).join('') : '<span>Noch keine Linie</span>';
        api.canCheck(lines.length === 2);
      };
      el.onclick = (e) => {
        if (e.target.closest('[data-again]')) { lines = []; first = -1; AE.Audio.sfx('tap'); api.msg(''); draw(); return; }
        const n = e.target.closest('[data-g]');
        if (!n) return;
        const g = +n.dataset.g;
        api.msg('');
        if (first < 0) { if (lines.length === 2) lines = []; first = g; AE.Audio.sfx('tap'); }
        else if (first === g) { first = -1; AE.Audio.sfx('tap'); }
        else { lines.push([first, g]); first = -1; AE.Audio.sfx('blip'); }
        draw();
      };
      api.onCheck(() => {
        const p = P.dialParts(lines[0], lines[1]);
        if (p.length === 3 && p.every((x) => x.reduce((a, b) => a + b, 0) === cfg.sum)) api.solve();
        else api.wrong(p.length > 3 ? 'Die Linien kreuzen sich. So entstehen vier Teile.' : p.length < 3 ? 'So entstehen keine drei Teile.' : 'Die drei Summen sind noch nicht gleich.');
      });
      draw();
    }
  };
})();
;
/* Haus der dreizehn Uhren – Szenen, Hausplan, Anzeige oben, Seitenleiste.
   Ein "wagon" ist hier ein Raum auf dem Hausplan (Name aus der Technik von Teil 1). */
(function () {
  const G = AE.Game = {};
  let busy = false;

  const chapter = () => AE.DATA.chapters[AE.state.chapter];

  /* Schnittstelle für die Inhalte in data/*.js */
  G.api = {
    say: (lines) => AE.Dialog.play(lines),
    puzzle: (id) => AE.Puzzles.open(id),
    setFlag: (n) => AE.setFlag(n),
    once: (n) => { if (AE.flag(n)) return false; AE.setFlag(n); return true; },
    goto: (id) => G.goto(id),
    coin: (id, x, y) => giveCoin(id, x, y),
    chapterEnd: (nr) => chapterEnd(nr)
  };

  G.start = async function () {
    AE.showScreen('game');
    AE.Audio.ambience(true);
    AE.Audio.music('scene');
    G.renderAll();
    if (!AE.state.tutorialDone) {
      await AE.wait(400);
      await AE.Dialog.play(chapter().tutorial);
      AE.state.tutorialDone = true;
      AE.save();
      G.refresh();
    } else if (AE.state.chapterDone[AE.state.chapter] && AE.DATA.chapters[AE.state.chapter + 1]) {
      await G.nextChapter();
    } else {
      await enterScene(true);
    }
  };

  G.renderAll = function () {
    renderTrain();
    G.renderHud();
    renderScene();
    renderSide();
  };
  G.refresh = function () {
    if (AE.$('#game').hidden) return;
    G.renderAll();
  };

  G.goto = async function (id) {
    if (id === AE.state.scene) return;
    AE.Audio.sfx('door');
    AE.state.scene = id;
    AE.save();
    const sc = AE.$('#scene');
    sc.style.transition = 'opacity .25s';
    sc.style.opacity = '0';
    await AE.wait(250);
    G.renderAll();
    sc.style.opacity = '1';
    await enterScene(false);
  };

  async function enterScene() {
    const conf = sceneConf(AE.state.scene);
    if (conf.onEnter) { await conf.onEnter(G.api); G.refresh(); }
  }

  /* Nächstes Kapitel beginnen */
  G.nextChapter = async function () {
    const n = AE.state.chapter + 1;
    const ch = AE.DATA.chapters[n];
    if (!ch) return;
    AE.state.chapter = n;
    AE.save();
    AE.Audio.sfx('bell');
    const card = document.createElement('div');
    card.className = 'chapter-card';
    card.innerHTML = `<small>Kapitel ${n}</small><b>${AE.esc(ch.title)}</b>`;
    AE.$('#game').appendChild(card);
    setTimeout(() => card.remove(), 2600);
    AE.state.scene = ch.startScene;
    AE.save();
    G.renderAll();
    await AE.wait(1600);
    if (ch.intro) await AE.Dialog.play(ch.intro);
    G.refresh();
    await enterScene();
  };

  /* ---------- Hausplan ---------- */
  const val = (v) => (typeof v === 'function' ? v() : v);
  function renderTrain() {
    const ch = chapter();
    const curWagon = AE.DATA.scenes[AE.state.scene].wagon;
    const bar = AE.$('#trainmap');
    let floor = '';
    bar.innerHTML = AE.DATA.train.map((w) => {
      const conf = ch.wagons[w.id];
      const open = conf && conf.open();
      const isNew = open && w.id !== curWagon && !AE.state.visited[w.id];
      const head = w.floor !== floor ? `<span class="floor">${w.floor}</span>` : '';
      floor = w.floor;
      return head + `<button class="wagon ${w.id === curWagon ? 'current' : ''} ${open ? '' : 'locked'} ${isNew ? 'new' : ''}" data-wagon="${w.id}" aria-label="${AE.esc(val(w.name))}">
        ${AE.Art.roomIcon(w.id)}<span>${AE.esc(val(w.short))}</span>${open ? '' : `<span class="lock">${AE.Art.icon.lock}</span>`}</button>`;
    }).join('');
    AE.state.visited[curWagon] = true;
    // aktuellen Raum in der Leiste sichtbar halten
    const c = bar.querySelector('.current');
    if (c) bar.scrollLeft = c.offsetLeft - bar.clientWidth / 2 + c.offsetWidth / 2;
  }

  /* ---------- Anzeige oben ---------- */
  G.renderHud = function (bumpCoins) {
    const s = AE.state;
    AE.$('#hud-coins').innerHTML = `${AE.Art.icon.coin}<span>${s.coins}</span>`;
    AE.$('#hud-points').innerHTML = `${AE.Art.icon.star}<span>${s.points}</span>`;
    const unseen = AE.Notebook.unseen();
    AE.$('#btn-notebook').innerHTML = AE.Art.icon.book + (unseen ? `<span class="badge">${unseen}</span>` : '');
    AE.$('#btn-sound').innerHTML = AE.settings.sound ? AE.Art.icon.soundOn : AE.Art.icon.soundOff;
    AE.$('#btn-menu').innerHTML = AE.Art.icon.menu;
    if (bumpCoins) {
      const c = AE.$('#hud-coins');
      c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
    }
  };

  /* ---------- Szene ---------- */
  let cur = null;          // aktives gemaltes Raumbild { def, room, k } oder null
  let lastScene = null;    // für das Beibehalten der Wisch-Position

  function sceneBild(def) {
    // gemaltes Bild, sonst die eigene Zeichnung in der gleichen Grösse (1536 × 1024)
    const room = AE.Art.roomImg(def.bild.name) || { w: 1536, h: 1024, art: def.art };
    return { b: def.bild, room, k: def.bild.k || 2.5 };
  }

  /* Szene mit allen Ergänzungen aus den Kapiteln 1 … aktuelles Kapitel.
     Ein Kapitel kann pro Szene Tippflächen ersetzen/ergänzen (gleiche id = ersetzen),
     Figuren ein-/ausblenden (hide: true), Münzen, eine Zusatzgrafik (overlay) und onEnter festlegen. */
  function sceneConf(id) {
    const def = AE.DATA.scenes[id];
    const conf = {
      def, title: def.title, onEnter: def.onEnter,
      hotspots: def.hotspots.slice(),
      chars: def.bild ? (def.bild.chars || []).slice() : [],
      coins: (def.coins || []).slice(),
      overlays: [],
      svgOverlays: []
    };
    for (let n = 1; n <= AE.state.chapter; n++) {
      const ch = AE.DATA.chapters[n];
      const o = ch && ch.scenes && ch.scenes[id];
      if (!o) continue;
      (o.hotspots || []).forEach((h) => {
        const i = conf.hotspots.findIndex((x) => x.id === h.id);
        if (i >= 0) conf.hotspots[i] = Object.assign({}, conf.hotspots[i], h);
        else conf.hotspots.push(h);
      });
      (o.chars || []).forEach((c) => {
        const i = conf.chars.findIndex((x) => x.id === c.id);
        if (i >= 0) { if (c.hide) conf.chars.splice(i, 1); else conf.chars[i] = Object.assign({}, conf.chars[i], c); }
        else if (!c.hide) conf.chars.push(c);
      });
      (o.coins || []).forEach((c) => conf.coins.push(c));
      if (o.overlay) conf.overlays.push(o.overlay);
      if (o.svgOverlay) conf.svgOverlays.push(o.svgOverlay);
      if (o.onEnter) conf.onEnter = o.onEnter;
      if (o.title) conf.title = o.title;
    }
    // Münzen, die nur im Bild-Eintrag stehen, gehören ebenfalls zur Szene
    if (def.bild && def.bild.coins) Object.keys(def.bild.coins).forEach((cid) => { if (!conf.coins.some((c) => c.id === cid)) conf.coins.push({ id: cid }); });
    conf.hotspots = conf.hotspots.filter((h) => !h.hide || !h.hide());
    conf.chars = conf.chars.filter((c) => !c.show || c.show());
    return conf;
  }
  G.sceneConf = sceneConf;

  function renderScene() {
    const def = AE.DATA.scenes[AE.state.scene];
    const sc = AE.$('#scene');
    const keepScroll = lastScene === AE.state.scene ? sc.scrollLeft : null;
    lastScene = AE.state.scene;
    cur = sceneBild(def);
    const conf = sceneConf(AE.state.scene);
    renderImageScene(conf, keepScroll);
    AE.Audio.room(AE.state.scene);
    AE.$('#scene-title').textContent = conf.title;
    const obj = chapter().objective();
    AE.$('#objective-bar').innerHTML = `<b>Ziel:</b><span>${AE.esc(obj[0])}${obj.length > 1 ? ` <small>(+${obj.length - 1})</small>` : ''}</span>`;
  }

  /* Raumbild mit Figuren, Tippflächen und Münzen darüber */
  function renderImageScene(conf, keepScroll) {
    const { b, room, k } = cur;
    const coins = conf.coins.filter((c) => !AE.state.coinsFound.includes(c.id) && (b.coins[c.id] || c.img))
      .map((c) => {
        const [x, y] = b.coins[c.id] || c.img;
        return `<g class="clamp"><g class="coin" data-coin="${c.id}"><circle class="hit" cx="${x}" cy="${y}" r="${26 * k}"/>${AE.Art.coinShape(x, y, 8 * k)}</g></g>`;
      }).join('');
    const order = Object.keys(b.spots).concat(conf.hotspots.filter((h) => h.img && !b.spots[h.id]).map((h) => h.id));
    const hs = order.map((id) => {
      const h = conf.hotspots.find((x) => x.id === id);
      if (!h) return '';
      const [x, y, w, hh] = h.img || b.spots[id];
      // bei Personen schwebt das Zeichen über dem Kopf, nicht vor dem Gesicht
      const my = Math.max(16 * k, y + (conf.chars.some((c) => c.id === id) ? -11 : 4) * k);
      const mark = h.mark && h.mark() && AE.state.tutorialDone
        ? `<g class="clamp"><g transform="translate(${x + w / 2} ${my}) scale(${k})">${markShape()}</g></g>` : '';
      return `<g class="hs" data-hs="${id}"><rect class="hs-area" x="${x}" y="${y}" width="${w}" height="${hh}" rx="${12 * k}"/>${mark}</g>`;
    }).join('');
    let clips = '';
    const chars = conf.chars.map((c, i) => {
      const fig = c.h ? AE.Art.standing(c.id, c.x, c.y, c.h, c.o) : AE.Art.place(c.id, c.x - 60 * c.s, c.y, c.s, c.o);
      if (c.clip) {
        clips += `<clipPath id="cc${i}"><rect x="-99" y="-99" width="${room.w + 200}" height="${c.clip + 99}"/></clipPath>`;
        return `<g clip-path="url(#cc${i})">${fig}</g>`;
      }
      // ganze Figuren (nicht absichtlich angeschnittene) bleiben ganz im Bild
      return c.fade ? `<g mask="url(#mFade)">${fig}</g>` : `<g class="clamp fig">${fig}</g>`;
    }).join('');
    const sc = AE.$('#scene');
    sc.innerHTML = `<svg class="room" viewBox="0 0 ${room.w} ${room.h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
      ${AE.Art.DEFS}<defs>${clips}</defs>
      ${room.src ? AE.Art.imgTag(room.src, 0, 0, room.w, room.h, 'preserveAspectRatio="none"') : room.art()}${room.src ? (b.grund || []).map((f) => f()).join('') : ''}
      ${chars}${conf.overlays.map((f) => f()).join('')}
      <g>${hs}</g><g>${coins}</g></svg>`;
    fitScene();
    if (sc.classList.contains('pan')) {
      const scale = sc.scrollWidth / room.w;
      sc.scrollLeft = keepScroll !== null ? keepScroll : (b.focusX || room.w / 2) * scale - sc.clientWidth / 2;
      if (keepScroll === null && G.api.once('tip_wischen')) {
        // Tipp erst zeigen, wenn gerade niemand spricht (sonst überdeckt er die erste Sprechblase)
        const tip = () => (AE.Dialog.isActive() ? setTimeout(tip, 600) : AE.toast('Tipp: Wische zur Seite, um den ganzen Raum zu sehen.', 3200));
        setTimeout(tip, 900);
      }
    }
    updateArrows();
  }

  /* Ausrufezeichen über Personen und Gegenständen (Mittelpunkt 0/0, ca. 30 × 30): gemalt oder gezeichnet */
  function markShape(cx, cy) {
    const src = AE.Art.ui('ausrufezeichen');
    const x = cx || 0, y = cy || 0;
    return src
      ? `<g class="hs-mark img">${AE.Art.imgTag(src, x - 15, y - 15, 30, 30)}</g>`
      : `<g class="hs-mark"><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y}">!</text></g>`;
  }

  /* Bildgrösse an den Platz anpassen.
     Schmaler Platz → Höhe füllen und seitlich wischen; breiter Platz → Breite füllen, oben/unten etwas abschneiden. */
  function fitScene() {
    const svg = AE.$('#scene svg');
    const wrap = AE.$('#scene-wrap');
    if (!svg || !wrap.clientWidth) return;
    const w = wrap.clientWidth, h = wrap.clientHeight;
    const sc = AE.$('#scene');
    {
      const { room, b } = cur;
      if (w / h < room.w / room.h) {
        svg.style.width = Math.round(h * room.w / room.h) + 'px';
        svg.style.height = h + 'px';
        svg.setAttribute('viewBox', `0 0 ${room.w} ${room.h}`);
        sc.classList.add('pan');
      } else {
        svg.style.width = w + 'px';
        svg.style.height = h + 'px';
        const vh = room.w * h / w;
        const fy = b.focusY || room.h / 2;
        let y = fy - vh / 2;
        // Ausschnitt so legen, dass alle ganzen Figuren hineinpassen (wenn möglich)
        const m = 10 * room.w / w;
        let f0 = Infinity, f1 = -Infinity;
        AE.$$('.clamp.fig', svg).forEach((g) => { g.removeAttribute('transform'); const bb = g.getBBox(); f0 = Math.min(f0, bb.y); f1 = Math.max(f1, bb.y + bb.height); });
        if (f1 > f0 && f1 - f0 <= vh - 2 * m) y = Math.min(Math.max(y, f1 + m - vh), f0 - m);
        y = Math.max(0, Math.min(room.h - vh, y));
        svg.setAttribute('viewBox', `0 ${y.toFixed(1)} ${room.w} ${vh.toFixed(1)}`);
        sc.classList.remove('pan');
      }
      clampItems(svg);
    }
  }
  /* Alles mit der Klasse .clamp (Ausrufezeichen, Schilder, Münzen, ganze Figuren) vollständig in den sichtbaren
     Ausschnitt schieben, mit etwas Abstand zum Rand. Unten bleibt Platz für die Ziel-Leiste (nur Hochformat);
     Figuren dürfen hinter der Ziel-Leiste stehen, aber nie aus dem Bild ragen. */
  function clampItems(svg) {
    const vb = svg.viewBox.baseVal;
    if (!vb || !vb.height || !svg.clientHeight) return;
    const u = vb.height / svg.clientHeight;            // Bild-Einheiten pro Bildschirm-Pixel
    const ob = AE.$('#objective-bar');
    const obPx = ob && ob.offsetParent && getComputedStyle(ob).display !== 'none' ? ob.offsetHeight + 14 : 0;
    // oben: Platz für das Ortsschild (bleibt beim Wischen stehen, würde sonst ein „!“ verdecken)
    const tl = AE.$('#scene-title');
    const tPx = tl && tl.offsetHeight ? tl.offsetTop + tl.offsetHeight + 12 : 10;
    const m = 10 * u;
    AE.$$('.clamp', svg).forEach((g) => {
      g.removeAttribute('transform');
      const bb = g.getBBox();
      if (!bb.width && !bb.height) return;
      const fig = g.classList.contains('fig');
      const L = vb.x + m, R = vb.x + vb.width - m, T = vb.y + (fig ? 4 * u : Math.max(m, tPx * u));
      const B = vb.y + vb.height - (fig ? 4 * u : Math.max(m, obPx * u));
      let dx = 0, dy = 0;
      if (bb.width <= R - L) { if (bb.x < L) dx = L - bb.x; else if (bb.x + bb.width > R) dx = R - bb.x - bb.width; }
      if (bb.height <= B - T) { if (bb.y < T) dy = T - bb.y; else if (bb.y + bb.height > B) dy = B - bb.y - bb.height; } else dy = T - bb.y;
      if (dx || dy) g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    });
  }

  window.addEventListener('resize', () => {
    if (AE.$('#game').hidden) return;
    const sc = AE.$('#scene');
    const mid = sc.scrollWidth ? (sc.scrollLeft + sc.clientWidth / 2) / sc.scrollWidth : 0.5;
    fitScene();
    if (sc.classList.contains('pan')) sc.scrollLeft = mid * sc.scrollWidth - sc.clientWidth / 2;
    updateArrows();
  });

  /* Pfeile links/rechts, wenn man den Raum seitlich verschieben kann */
  function updateArrows() {
    const sc = AE.$('#scene');
    const l = AE.$('#pan-left'), r = AE.$('#pan-right');
    if (!l) return;
    const pan = sc.classList.contains('pan');
    l.hidden = !pan || sc.scrollLeft < 8;
    r.hidden = !pan || sc.scrollLeft > sc.scrollWidth - sc.clientWidth - 8;
  }
  function panBy(dir) {
    const sc = AE.$('#scene');
    AE.Audio.sfx('tap');
    sc.scrollBy({ left: dir * sc.clientWidth * 0.6, behavior: 'smooth' });
  }
  /* Koordinaten einer Münze im aktuellen Bild */
  function coinXY(id, x, y) {
    if (cur && cur.b.coins[id]) return cur.b.coins[id];
    const extra = sceneConf(AE.state.scene).coins.find((c) => c.id === id && c.img);
    return extra ? extra.img : x === undefined ? null : [x, y];
  }

  /* ---------- Seitenleiste (Tablet quer) ---------- */
  function renderSide() {
    const obj = chapter().objective();
    const last = AE.state.clues.slice(-3).reverse();
    AE.$('#side-info').innerHTML = `
      <div class="side-sec"><h3>Kapitel ${chapter().nr}: ${AE.esc(chapter().title)}</h3>
        <div class="side-card"><b>Ziel</b><ul>${obj.map((o) => `<li>${AE.esc(o)}</li>`).join('')}</ul></div></div>
      <div class="side-sec"><h3>Neueste Hinweise</h3>
        ${last.length ? last.map((id) => `<div class="side-card"><b>${AE.esc(AE.DATA.clues[id].title)}</b><br>${AE.esc(AE.DATA.clues[id].text)}</div>`).join('') : '<div class="side-card"><i>Noch keine Hinweise.</i></div>'}
        <button class="btn btn-small" data-open-nb style="width:100%">${AE.Art.icon.book.replace('<svg', '<svg width="24" height="24"')} Notizbuch öffnen</button></div>`;
  }

  /* ---------- Münzen ---------- */
  function giveCoin(id, x, y) {
    if (AE.state.coinsFound.includes(id)) return false;
    AE.state.coinsFound.push(id);
    AE.addCoins(1);
    AE.Audio.sfx('coin');
    const p = coinXY(id, x, y);
    if (p) {
      const svg = AE.$('#scene svg');
      if (svg) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.innerHTML = AE.Art.coinShape(p[0], p[1], 9 * (cur ? cur.k : 1));
        g.setAttribute('class', 'coin taken');
        svg.appendChild(g);
        setTimeout(() => g.remove(), 800);
      }
    }
    AE.toast('+1 Münze', 1000);
    return true;
  }

  /* ---------- Kapitel-Ende ---------- */
  async function chapterEnd(nr) {
    AE.state.chapterDone[nr] = true;
    AE.save();
    AE.Audio.music('happy');
    AE.Audio.sfx('bell');
    const ch = AE.DATA.chapters[nr];
    const next = AE.DATA.chapters[nr + 1];
    const sum = ch.puzzles.reduce((a, id) => a + (AE.state.solved[id] ? AE.state.solved[id].points : 0), 0);
    const max = ch.puzzles.reduce((a, id) => a + AE.DATA.puzzles[id].points, 0);
    const box = AE.$('#solved');
    box.innerHTML = `<div class="panel solved-box chapter-box">
      <h2>Kapitel ${nr} gelöst!</h2>
      <p style="margin:4px 0 0;font-family:Georgia;font-size:1.15rem"><b>„${AE.esc(ch.title)}“</b></p>
      <div style="display:flex;justify-content:center;gap:4px;height:150px">
        <div style="width:130px">${AE.Art.full('melanie', { pose: 'hand' })}</div>
        <div style="width:130px">${AE.Art.full('michael', { pose: 'grin' })}</div>
      </div>
      <div class="solved-pts">${AE.Art.icon.star.replace('<svg', '<svg width="24" height="24" style="vertical-align:-4px"')} ${sum} von ${max} Punkten</div>
      ${next ? `<p>Die Nacht ist noch lang … Weiter geht es mit <b>Kapitel ${nr + 1}: „${AE.esc(next.title)}“</b>.</p>` : ''}
      <div class="modal-btns">${next ? `<button class="btn btn-gold" data-v="next">Weiter zu Kapitel ${nr + 1}</button>` : `<button class="btn btn-gold" data-v="stay">Weiter</button>`}<button class="btn" data-v="menu">Zum Hauptmenü</button></div></div>`;
    box.hidden = false;
    const choice = await new Promise((res) => {
      box.onclick = (e) => {
        const b = e.target.closest('[data-v]');
        if (!b) return;
        AE.Audio.sfx('tap');
        box.hidden = true;
        box.onclick = null;
        AE.Audio.music('scene');
        if (b.dataset.v === 'menu') AE.Main.toMenu();
        res(b.dataset.v);
      };
    });
    if (choice === 'next') await G.nextChapter();
  }

  /* ---------- Pause-Menü ---------- */
  const PAUSE = [
    { label: 'Weiterspielen', cls: 'btn-gold', value: 'go' },
    { label: 'Extras', value: 'extras' },
    { label: 'Intro ansehen', value: 'intro' },
    { label: 'Zum Hauptmenü', value: 'menu' }
  ];
  const PAUSE_TEXT = 'Dein Spielstand wird automatisch gespeichert.';
  // Lage der 4 gemalten Schilder im Bild pause-menue (in % von Breite/Höhe, ausgemessen)
  const PLATE = { left: 5.67, width: 88.78, height: 14.16, tops: [27.70, 43.11, 58.39, 73.42] };
  function pauseMenu() {
    if (!AE.Art.ui('pause-menue')) return AE.modal('Pause', PAUSE_TEXT, PAUSE);
    return new Promise((resolve) => {
      const m = AE.$('#modal');
      m.innerHTML = `<div class="modal-wrap"><div class="pause-shadow"><div class="pause-panel" role="dialog" aria-label="Pause">
        <div class="pause-top"><h2>Pause</h2><p>${PAUSE_TEXT}</p></div>
        ${PAUSE.map((b, i) => `<button class="pause-btn${i === 0 ? ' gold' : ''}" data-i="${i}" style="left:${PLATE.left}%;width:${PLATE.width}%;height:${PLATE.height}%;top:${PLATE.tops[i]}%">${AE.esc(b.label)}</button>`).join('')}
      </div></div></div>`;
      m.hidden = false;
      m.onclick = (e) => {
        const b = e.target.closest('button[data-i]');
        if (!b) return;
        AE.Audio.sfx('tap');
        m.hidden = true;
        m.onclick = null;
        resolve(PAUSE[+b.dataset.i].value);
      };
    });
  }

  /* ---------- Eingaben ---------- */
  function ripple(e) {
    const wrap = AE.$('#scene-wrap');
    const r = wrap.getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'ripple';
    d.style.left = (e.clientX - r.left) + 'px';
    d.style.top = (e.clientY - r.top) + 'px';
    wrap.appendChild(d);
    setTimeout(() => d.remove(), 500);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const wrap = AE.$('#scene-wrap');
    wrap.insertAdjacentHTML('beforeend', '<button id="pan-left" class="pan-arrow left" aria-label="Nach links schauen" hidden>‹</button><button id="pan-right" class="pan-arrow right" aria-label="Nach rechts schauen" hidden>›</button>');
    AE.$('#pan-left').addEventListener('click', () => panBy(-1));
    AE.$('#pan-right').addEventListener('click', () => panBy(1));
    AE.$('#scene').addEventListener('scroll', updateArrows, { passive: true });

    AE.$('#scene').addEventListener('click', async (e) => {
      if (busy || AE.Dialog.isActive()) return;
      const coin = e.target.closest('[data-coin]');
      if (coin) {
        const id = coin.dataset.coin;
        const cf = sceneConf(AE.state.scene);
        const c = cf.coins.find((x) => x.id === id) || { id };
        coin.remove();
        giveCoin(c.id, c.x, c.y);
        return;
      }
      const h = e.target.closest('[data-hs]');
      if (!h) return;
      ripple(e);
      AE.Audio.sfx('tap');
      const def = sceneConf(AE.state.scene).hotspots.find((x) => x.id === h.dataset.hs);
      busy = true;
      try { await def.tap(G.api); } finally { busy = false; }
      G.refresh();
    });

    AE.$('#trainmap').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-wagon]');
      if (!b || busy || AE.Dialog.isActive()) return;
      const conf = chapter().wagons[b.dataset.wagon];
      if (!conf || !conf.open()) {
        AE.Audio.sfx('miss');
        busy = true;
        await AE.Dialog.play([['michael', (conf && conf.locked) || chapter().lockedText]]);
        busy = false;
        return;
      }
      G.goto(conf.scene);
    });

    AE.$('#btn-notebook').addEventListener('click', () => AE.Notebook.open());
    AE.$('#side-info').addEventListener('click', (e) => { if (e.target.closest('[data-open-nb]')) AE.Notebook.open(); });
    AE.$('#objective-bar').addEventListener('click', () => AE.Notebook.open('fragen'));
    AE.$('#btn-sound').addEventListener('click', () => {
      AE.Audio.setEnabled(!AE.settings.sound);
      AE.Audio.sfx('tap');
      G.renderHud();
    });
    AE.$('#btn-menu').addEventListener('click', async () => {
      AE.Audio.sfx('tap');
      const v = await pauseMenu();
      if (v === 'menu') AE.Main.toMenu();
      if (v === 'extras') AE.Extras.open();
      if (v === 'intro') AE.Intro.play(() => { AE.showScreen('game'); AE.Audio.music('scene'); AE.Audio.ambience(true); G.refresh(); });
    });
  });
})();
;
/* Haus der dreizehn Uhren – Finale (Person wählen und mit 3 Beweisen belegen), Auflösung, Epilog und Schlussbild.
   Der Inhalt steht kodiert in data/geheim.js. */
(function () {
  const F = AE.Finale = {};
  const PENALTY = 20;
  const data = () => AE.X('finale');
  const starIcon = () => AE.Art.icon.star.replace('<svg', '<svg width="24" height="24" style="vertical-align:-4px"');
  const paar = (h, w) => `<div style="display:flex;justify-content:center;gap:4px;height:${h}px"><div style="width:${w}px">${AE.Art.full('melanie', { pose: 'hand' })}</div><div style="width:${w}px">${AE.Art.full('michael', { pose: 'grin' })}</div></div>`;

  /* ---------- Epilog-Rätsel R31: jede Uhr ist ein Buchstabe ---------- */
  function ensureR31() {
    if (AE.DATA.puzzles.R31) return;
    const d = data();
    AE.DATA.clues.K31 = d.r31.clue;
    AE.DATA.puzzles.R31 = {
      nr: 31, chapter: 5, title: d.r31.title, kind: 'Geheimschrift', place: 'Kaminzimmer',
      points: 50, min: 25, penalty: 5, type: 'decode', text: d.r31.text,
      cfg: {
        words: d.r31.plain.split(' ').map((w) => w.split('').map((c) => String(c.charCodeAt(0) - 64))), plain: d.r31.plain, propagate: true, tokClass: 'uhr', gross: true,
        tokArt: (t) => AE.Art.raetsel.uhrZeichen(+t), tokGross: (t) => AE.Art.raetsel.uhrGross(+t)
      },
      hints: d.r31.hints.map(([who, text]) => ({ who, text })), clue: 'K31',
      after: d.epilogAfter, onSolved: async () => { showEnd(); }
    };
  }

  /* ---------- Einstieg ---------- */
  F.start = async function () {
    if (AE.state.caseSolved) {
      if (AE.solved('R31')) { showEnd(); return; }
      if (AE.once_epilog !== AE.state) { AE.once_epilog = AE.state; await AE.Dialog.play(data().epilogIntro); }
      AE.Puzzles.open('R31');
      return;
    }
    AE.Audio.music('finale');
    if (!AE.flag('finale_intro')) {
      await AE.Dialog.play([
        ['melanie', 'Alle sind hier. Zeit für die Wahrheit.'],
        ['michael', 'Kleiner Tipp: Du wählst jetzt, wer es war, und belegst es mit drei Beweisen aus dem Notizbuch. Ein falscher Versuch kostet 20 Punkte, aber du kannst es immer wieder probieren.']
      ]);
      AE.setFlag('finale_intro');
    }
    choose(null);
  };

  /* ---------- Auswahl ---------- */
  function overlay() {
    let o = AE.$('#finale');
    if (!o) {
      o = document.createElement('div');
      o.id = 'finale';
      o.className = 'overlay';
      AE.$('#app').insertBefore(o, AE.$('#solved'));
    }
    o.hidden = false;
    return o;
  }
  function closeOverlay() { const o = AE.$('#finale'); if (o) { o.hidden = true; o.innerHTML = ''; } }

  function choose(preset) {
    const o = overlay();
    let who = preset;
    const sel = new Set();
    const draw = () => {
      const fin = o.querySelector('.fin'), top = fin ? fin.scrollTop : 0;
      const list = o.querySelector('.fin-clues'), ltop = list ? list.scrollTop : 0;
      o.innerHTML = `<div class="fin">
        <div class="fin-head"><h2>Wer wollte Melchior schaden?</h2>
          <div class="fin-pts">${AE.Art.icon.star.replace('<svg', '<svg width="22" height="22"')} ${AE.state.points}</div>
          <button class="icon-btn" data-x aria-label="Später">${AE.Art.icon.close}</button></div>
        <p class="fin-step"><b>Schritt 1:</b> Tippe auf die Person.</p>
        <div class="fin-sus">${AE.DATA.suspects.map((sp) => `<button class="fin-s${who === sp.id ? ' sel' : ''}" data-s="${sp.id}">
          <span class="fin-por">${AE.Art.portrait(sp.id)}</span><span>${AE.esc(typeof sp.title === 'function' ? sp.title() : sp.title)}</span></button>`).join('')}</div>
        ${who ? `<p class="fin-step"><b>Schritt 2:</b> Wähle genau <b>3 Beweise</b> (${sel.size} / 3).</p>
        <div class="fin-clues">${AE.state.clues.filter((id) => AE.DATA.clues[id]).map((id) => `<button class="fin-c${sel.has(id) ? ' sel' : ''}" data-c="${id}"><b>${AE.esc(AE.DATA.clues[id].title)}</b><small>${AE.esc(AE.DATA.clues[id].text)}</small></button>`).join('')}</div>` : ''}
        <div class="fin-foot"><button class="btn btn-gold" data-go ${who && sel.size === 3 ? '' : 'disabled'}>Anklagen!</button></div></div>`;
      o.querySelector('.fin').scrollTop = top;
      if (list && o.querySelector('.fin-clues')) o.querySelector('.fin-clues').scrollTop = ltop;
    };
    o.onclick = async (e) => {
      if (e.target.closest('[data-x]')) { AE.Audio.sfx('tap'); closeOverlay(); AE.Audio.music('scene'); AE.Game.refresh(); return; }
      const s = e.target.closest('[data-s]'), c = e.target.closest('[data-c]');
      if (s) { who = s.dataset.s; AE.Audio.sfx('tap'); draw(); return; }
      if (c) {
        const id = c.dataset.c;
        if (sel.has(id)) sel.delete(id); else if (sel.size < 3) sel.add(id); else { AE.toast('Höchstens 3 Beweise. Tippe einen an, um ihn abzuwählen.'); return; }
        AE.Audio.sfx('blip');
        draw();
        return;
      }
      if (e.target.closest('[data-go]') && who && sel.size === 3) { AE.Audio.sfx('tap'); await accuse(who, [...sel]); }
    };
    draw();
  }

  async function accuse(who, proofs) {
    const d = data();
    closeOverlay();
    const okWho = who === d.culprit;
    if (okWho && proofs.every((id) => d.proofs.includes(id))) { await solved(); return; }
    AE.Audio.sfx('wrong');
    const before = AE.state.points;
    AE.state.points = Math.max(0, before - PENALTY);
    AE.state.finaleTries = (AE.state.finaleTries || 0) + 1;
    AE.save();
    AE.Game.renderHud();
    await AE.Dialog.play([
      okWho ? ['michael', 'Hm. Alle schauen uns fragend an.'] : [who, 'Ich? Das ist doch lächerlich!'],
      ['melanie', okWho ? d.wrongProof : d.wrongSuspect[who]],
      ['michael', before > 0 ? `Das kostet uns ${before - AE.state.points} Punkte. Aber wir versuchen es nochmals!` : 'Punkte haben wir keine mehr, aber aufgeben gilt nicht!']
    ]);
    choose(okWho ? who : null);
  }

  async function solved() {
    const d = data();
    AE.Audio.music('finale');
    await AE.Dialog.play(d.accuse);
    await AE.Dialog.play(d.resolution);
    AE.state.caseSolved = true;
    AE.state.chapterDone[5] = true;
    AE.setFlag('finale_geloest');
    AE.Audio.music('happy');
    AE.Audio.sfx('bells');
    await caseCard();
    AE.Game.refresh();
    await F.start();
  }

  /* Zwischenbild „Fall gelöst“ */
  function caseCard() {
    return new Promise((res) => {
      const box = AE.$('#solved');
      box.innerHTML = `<div class="panel solved-box chapter-box">
        <h2>Fall gelöst!</h2>
        <p style="margin:4px 0 0;font-family:Georgia;font-size:1.15rem"><b>„Das Haus der dreizehn Uhren“</b></p>
        ${paar(150, 130)}
        <div class="solved-pts">${starIcon()} ${AE.state.points} Punkte</div>
        <p>Die Nacht ist vorbei. Doch eine Frage ist noch offen …</p>
        <div class="modal-btns"><button class="btn btn-gold" data-v="ok">Weiter</button></div></div>`;
      box.hidden = false;
      box.onclick = (e) => {
        if (!e.target.closest('[data-v]')) return;
        AE.Audio.sfx('tap');
        box.hidden = true;
        box.onclick = null;
        res();
      };
    });
  }

  /* Schlussbild nach dem Epilog */
  function showEnd() {
    AE.state.gameFinished = true;
    AE.save();
    AE.Audio.music('happy');
    const s = AE.state;
    const ids = Object.keys(AE.DATA.puzzles).filter((id) => !AE.DATA.puzzles[id].bonus);
    const max = ids.reduce((a, id) => a + AE.DATA.puzzles[id].points, 0);
    // Punkte aus dem Fall: gelöste Rätsel minus Abzüge für falsche Anklagen (ohne Bonusrätsel)
    const casePts = Math.max(0, ids.reduce((a, id) => a + ((s.solved[id] && s.solved[id].points) || 0), 0) - PENALTY * (s.finaleTries || 0));
    const share = casePts / max;
    const rank = share > 0.9 ? 'Meisterhafte Spürnase' : share > 0.75 ? 'Scharfer Blick' : share > 0.5 ? 'Guter Spürsinn' : 'Hartnäckige Spürnase';
    const box = AE.$('#solved');
    box.innerHTML = `<div class="panel solved-box chapter-box end-box">
      <h2>Ende</h2>
      <p style="margin:2px 0 6px;font-family:Georgia;font-size:1.2rem"><b>Das Haus der dreizehn Uhren</b></p>
      ${paar(140, 120)}
      <div class="solved-pts">${starIcon()} ${casePts} von ${max} Punkten</div>
      <p>Rang: <b>${rank}</b></p>
      <p><i>${AE.esc(data().end)}</i></p>
      <p style="font-size:.9rem">Mit deinen Punkten schaltest du im Hauptmenü Extras frei.</p>
      <div class="modal-btns"><button class="btn btn-gold" data-v="menu">Zum Hauptmenü</button><button class="btn" data-v="stay">Im Haus bleiben</button></div></div>`;
    box.hidden = false;
    box.onclick = (e) => {
      const b = e.target.closest('[data-v]');
      if (!b) return;
      AE.Audio.sfx('tap');
      box.hidden = true;
      box.onclick = null;
      AE.Audio.music('scene');
      if (b.dataset.v === 'menu') AE.Main.toMenu();
      else AE.Game.refresh();
    };
  }
  F.showEnd = showEnd;

  ensureR31();
})();
;
/* Haus der dreizehn Uhren – Extras: Übersicht, Figuren-Galerie, Minispiele und Bonusrätsel */
(function () {
  const X = AE.Extras = {};
  const esc = AE.esc, INK = '#2c1c14';
  const D = () => AE.DATA.extras;
  const val = (v) => (typeof v === 'function' ? v() : v);
  const ex = () => { AE.state.extras = AE.state.extras || {}; return AE.state.extras; };
  const isOpen = (u) => AE.state.points >= u.points;
  let el = null, lauf = 0;     // lauf: jede neue Ansicht beendet das laufende Minispiel

  /* ---------- Rahmen ---------- */
  function frame(title, body, back) {
    lauf++;
    el.innerHTML = `<div class="ex">
      <div class="ex-head">
        ${back ? '<button class="icon-btn ex-back" data-back aria-label="Zurück zur Übersicht">‹</button>' : ''}
        <h2>${esc(title)}</h2>
        <div class="fin-pts">${AE.Art.icon.star.replace('<svg', '<svg width="22" height="22"')} ${AE.state.points}</div>
        <button class="icon-btn" data-close aria-label="Extras schliessen">${AE.Art.icon.close}</button>
      </div>
      <div class="ex-body">${body}</div></div>`;
    el.querySelector('[data-close]').onclick = () => { AE.Audio.sfx('tap'); X.close(); };
    const b = el.querySelector('[data-back]');
    if (b) b.onclick = () => { AE.Audio.sfx('tap'); home(); };
    return lauf;
  }
  X.open = function () {
    if (!AE.state) AE.state = AE.loadState();
    if (!AE.state) { AE.toast('Starte zuerst ein Spiel.'); return; }
    el = AE.$('#extras');
    el.hidden = false;
    home();
  };
  X.close = function () {
    if (!el) return;
    lauf++;
    el.hidden = true;
    el.innerHTML = '';
    if (!AE.$('#game').hidden) AE.Game.refresh();
  };
  X.refresh = function () { if (el && !el.hidden) home(); };

  /* ---------- Übersicht ---------- */
  function status(u) {
    if (AE.DATA.puzzles[u.id]) return AE.solved(u.id) ? '✓ gelöst' : 'neu';
    if (u.id === 'galerie') return '';
    const n = D()[u.id].length, done = ex()[u.id] || 0;
    return done >= n ? '✓ alle Level' : `Level ${done + 1} von ${n}`;
  }
  const SPIELE = { galerie: () => gallery(), schleuder: () => schleuder(), uhren: () => uhren(), kuchen: () => kuchen() };
  function home() {
    const list = D().unlocks.map((u) => {
      const open = isOpen(u);
      return `<button class="ex-card${open ? '' : ' locked'}" data-u="${u.id}"><b>${open ? '' : '🔒 '}${esc(u.title)}</b>
        <small>${open ? esc(u.text) : `Frei ab ${u.points} Punkten (noch ${u.points - AE.state.points})`}</small>
        ${open ? (status(u) ? `<span class="ex-st">${status(u)}</span>` : '') : `<span class="ex-bar"><i style="width:${Math.min(100, Math.round(AE.state.points / u.points * 100))}%"></i></span>`}</button>`;
    }).join('');
    frame('Extras', `<p class="ex-intro">Mit deinen Punkten aus dem Fall schaltest du Extras frei. Der Fall selbst bleibt immer lösbar, auch mit wenigen Punkten.</p><div class="ex-grid">${list}</div>`);
    el.querySelector('.ex-grid').onclick = (e) => {
      const c = e.target.closest('[data-u]');
      if (!c) return;
      const u = D().unlocks.find((x) => x.id === c.dataset.u);
      if (!isOpen(u)) { AE.Audio.sfx('wrong'); AE.toast(`Noch ${u.points - AE.state.points} Punkte bis „${u.title}“.`); return; }
      AE.Audio.sfx('tap');
      if (SPIELE[u.id]) SPIELE[u.id]();
      else if (AE.solved(u.id)) AE.toast('Schon gelöst. Gut gemacht!');
      else AE.Puzzles.open(u.id);
    };
  }

  /* ---------- Figuren-Galerie ---------- */
  function people() {
    const l = D().heroes.concat(AE.DATA.suspects.map((s) => ({ id: s.id, title: val(s.title), role: val(s.role), facts: AE.DATA.facts.filter((f) => f.who === s.id && f.show()).map((f) => f.text) })));
    if (AE.state.caseSolved) l.push({ id: 'melchior', title: 'Melchior Arven', role: 'Uhrmacher und Hausherr', facts: ['Liebt Rätsel, Streiche und Kuchen.', 'Hat versprochen, das nächste Mal vorher Bescheid zu sagen.'] });
    if (AE.solved('R31')) l.push({ id: 'gast7', title: AE.X('gast7name'), role: AE.X('finale').r31.title.replace('Wer ist ', '').replace('?', ''), facts: [AE.X('finale').r31.clue.text] });
    return l;
  }
  function gallery() {
    const ps = people();
    frame('Figuren-Galerie', `<div class="gal-grid">${ps.map((p) => `<button class="gal-card" data-p="${p.id}"><span class="gal-fig">${AE.Art.full(p.id)}</span><b>${esc(p.title)}</b><small>${esc(p.role)}</small></button>`).join('')}</div>`, true);
    el.querySelector('.gal-grid').onclick = (e) => {
      const c = e.target.closest('[data-p]');
      if (!c) return;
      AE.Audio.sfx('tap');
      const p = ps.find((x) => x.id === c.dataset.p);
      frame(p.title, `<div class="gal-detail"><div class="gal-big">${AE.Art.full(p.id, p.id === 'melanie' ? { pose: 'hand' } : p.id === 'michael' ? { pose: 'grin' } : undefined)}</div>
        <div class="panel gal-text"><p class="gal-role">${esc(p.role)}</p><ul>${p.facts.map((f) => `<li>${esc(f)}</li>`).join('') || '<li>Noch nichts bekannt.</li>'}</ul>
        <button class="btn" data-gal>Zur Galerie</button></div></div>`, true);
      el.querySelector('[data-gal]').onclick = () => { AE.Audio.sfx('tap'); gallery(); };
    };
  }

  /* ---------- Levelwahl (nur bis zum nächsten ungelösten Level) ---------- */
  function tabs(key, cur) {
    const done = ex()[key] || 0;
    return `<div class="ex-tabs">${D()[key].map((_, i) => `<button class="ex-tab${i === cur ? ' sel' : ''}" data-lv="${i}" ${i > done ? 'disabled' : ''}>${i < done ? '✓ ' : ''}Level ${i + 1}</button>`).join('')}</div>`;
  }
  function onTabs(fn) {
    el.querySelector('.ex-tabs').onclick = (e) => { const b = e.target.closest('[data-lv]'); if (b && !b.disabled) { AE.Audio.sfx('tap'); fn(+b.dataset.lv); } };
  }
  function levelDone(key, lv, msg, again) {
    ex()[key] = Math.max(ex()[key] || 0, lv + 1);
    AE.save();
    AE.Audio.sfx('correct');
    const box = el.querySelector('.ex-result');
    box.innerHTML = `<div class="panel ex-win"><b>${esc(msg)}</b><div class="modal-btns">${lv + 1 < D()[key].length ? '<button class="btn btn-gold" data-next>Nächstes Level</button>' : '<p>Alle Level geschafft!</p>'}<button class="btn" data-again>Nochmals</button><button class="btn" data-home>Zur Übersicht</button></div></div>`;
    box.hidden = false;
    box.scrollIntoView({ block: 'nearest' });
    box.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      AE.Audio.sfx('tap');
      if ('next' in b.dataset) again(lv + 1); else if ('again' in b.dataset) again(lv); else home();
    };
  }
  const firstOpen = (key) => Math.min(ex()[key] || 0, D()[key].length - 1);
  const fuss = (knopf) => `<div class="ws-foot"><span class="ws-msg"></span>${knopf}</div><div class="ex-result" hidden></div>`;

  /* ---------- Schneeschleuder ---------- */
  /* Prüft ein Level: gibt einen Weg (Feldnummern) zurück oder null */
  X.schleuderSolve = function (map) {
    const w = map[0].length, h = map.length, c = map.join('').split(''), need = c.filter((x) => x !== '#').length;
    const seen = Array(c.length).fill(false), path = [];
    const nb = (i) => [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w].filter((n) => n >= 0 && n < w * h && c[n] !== '#');
    const go = (i) => {
      seen[i] = true; path.push(i);
      if (path.length === need) return true;
      for (const n of nb(i).filter((k) => !seen[k]).sort((a, b) => nb(a).filter((k) => !seen[k]).length - nb(b).filter((k) => !seen[k]).length)) if (go(n)) return true;
      seen[i] = false; path.pop();
      return false;
    };
    return go(c.indexOf('S')) ? path : null;
  };
  function schleuder(lv) {
    if (lv === undefined) lv = firstOpen('schleuder');
    const L = D().schleuder[lv], w = L.map[0].length, h = L.map.length, c = L.map.join('').split(''), S = 60;
    let path = [c.indexOf('S')], done = false;
    const need = c.filter((x) => x !== '#').length;
    frame('Schneeschleuder', `${tabs('schleuder', lv)}<p class="ex-intro">${esc(L.intro)} <b>Tippe das nächste Feld an oder zieh mit dem Finger.</b> Jedes Schneefeld genau ein Mal, zurück geht es nicht.</p>
      <svg class="mg-pic" viewBox="-6 -6 ${w * S + 12} ${h * S + 12}"></svg>${fuss('<div class="mg-row"><button class="btn" data-undo>Schritt zurück</button><button class="btn" data-neu>Neu anfangen</button></div>')}`, true);
    onTabs(schleuder);
    const svg = el.querySelector('.mg-pic'), msg = el.querySelector('.ws-msg');
    const mid = (i) => [(i % w + 0.5) * S, (Math.floor(i / w) + 0.5) * S];
    const draw = () => {
      const at = path[path.length - 1], [ax, ay] = mid(at), prev = path.length > 1 ? mid(path[path.length - 2]) : [ax - 1, ay];
      svg.innerHTML = `<rect x="-6" y="-6" width="${w * S + 12}" height="${h * S + 12}" rx="8" fill="#5a6a8a"/>
        ${c.map((k, i) => { const x = (i % w) * S, y = Math.floor(i / w) * S; return `<g data-i="${i}"><rect x="${x + 2}" y="${y + 2}" width="56" height="56" rx="7" fill="${path.includes(i) ? '#8a7a68' : '#f4f8fe'}"/>${k === '#' ? `<path d="M${x + 8} ${y + 50} L${x + 18} ${y + 18} L${x + 34} ${y + 10} L${x + 52} ${y + 50}Z" fill="#6a6670" stroke="${INK}" stroke-width="3"/>` : path.includes(i) ? '' : `<circle cx="${x + 20}" cy="${y + 24}" r="4" fill="#cfdcee"/><circle cx="${x + 38}" cy="${y + 38}" r="5" fill="#cfdcee"/>`}</g>`; }).join('')}
        <polyline points="${path.map((i) => mid(i).join(',')).join(' ')}" fill="none" stroke="#3a2a20" stroke-width="7" stroke-dasharray="4 6"/>
        <g transform="translate(${ax} ${ay}) rotate(${Math.atan2(ay - prev[1], ax - prev[0]) * 180 / Math.PI})"><rect x="-24" y="-17" width="36" height="34" rx="6" fill="#b3261e" stroke="${INK}" stroke-width="3"/><path d="M12 -22 L26 -12 V12 L12 22Z" fill="#c99a3b" stroke="${INK}" stroke-width="3"/><rect x="-16" y="-9" width="14" height="18" fill="#ffd979" stroke="${INK}" stroke-width="2"/></g>`;
      msg.textContent = `Geräumt: ${path.length} von ${need}`;
    };
    const go = (i) => {
      const at = path[path.length - 1], dx = Math.abs(i % w - at % w), dy = Math.abs(Math.floor(i / w) - Math.floor(at / w));
      if (done || dx + dy !== 1 || c[i] === '#' || path.includes(i)) return false;
      path.push(i); AE.Audio.sfx('blip'); draw();
      if (path.length === need) { done = true; levelDone('schleuder', lv, ['Freie Fahrt!', 'Alles geräumt. Beat nickt. Einmal.', 'Der ganze Bahnhof ist schneefrei. Bravo!'][lv], schleuder); }
      return true;
    };
    let drag = false;
    const cell = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()), x = Math.floor(q.x / S), y = Math.floor(q.y / S); return x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x; };
    svg.onpointerdown = (e) => { drag = true; const i = cell(e); if (i >= 0 && i !== path[path.length - 1] && !go(i)) AE.Audio.sfx('miss'); e.preventDefault(); };
    svg.onpointermove = (e) => { if (drag) { const i = cell(e); if (i >= 0) go(i); } };
    svg.onpointerup = svg.onpointerleave = svg.onpointercancel = () => { drag = false; };
    el.querySelector('[data-undo]').onclick = () => { if (!done && path.length > 1) { path.pop(); AE.Audio.sfx('tap'); draw(); } };
    el.querySelector('[data-neu]').onclick = () => { if (!done) { path = [path[0]]; AE.Audio.sfx('tap'); draw(); } };
    draw();
  }

  /* ---------- Uhren stellen ---------- */
  function uhren(lv) {
    if (lv === undefined) lv = firstOpen('uhren');
    const L = D().uhren[lv];
    const me = frame('Uhren stellen', `${tabs('uhren', lv)}<p class="ex-intro">${esc(L.intro)} <b>Tippe eine Uhr an, um sie aufzuziehen,</b> bevor der farbige Ring leer ist. Höchstens ${L.fehler - 1} dürfen stehen bleiben.</p>
      <div class="mg-uhren">${Array.from({ length: 12 }, (_, i) => `<button class="mg-uhr" data-i="${i}" aria-label="Uhr ${i + 1}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#5a3a22"/><circle class="ring" cx="50" cy="50" r="41" fill="none" stroke="#5fa56a" stroke-width="9" stroke-dasharray="257.6" transform="rotate(-90 50 50)"/><circle cx="50" cy="50" r="34" fill="#f8efd6" stroke="${INK}" stroke-width="3"/>${[0, 3, 6, 9].map((k) => `<rect x="48" y="19" width="4" height="8" fill="${INK}" transform="rotate(${k * 30} 50 50)"/>`).join('')}<path class="zg" d="M50 50 V24" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="${INK}"/></svg></button>`).join('')}</div>
      ${fuss('<button class="btn btn-gold" data-go>Los!</button>')}`, true);
    onTabs(uhren);
    const btns = AE.$$('.mg-uhr', el), msg = el.querySelector('.ws-msg'), go = el.querySelector('[data-go]');
    let e = Array(12).fill(1), rate = [], on = false, rest = L.zeit, tot = 0;
    const show = () => btns.forEach((b, i) => {
      const r = b.querySelector('.ring');
      r.setAttribute('stroke-dashoffset', (257.6 * (1 - Math.max(0, e[i]))).toFixed(1));
      r.setAttribute('stroke', e[i] > 0.5 ? '#5fa56a' : e[i] > 0.25 ? '#e0a92a' : '#e8463a');
      b.classList.toggle('tot', e[i] <= 0);
    });
    btns.forEach((b, i) => { b.onpointerdown = (ev) => { ev.preventDefault(); if (!on || e[i] <= 0) return; e[i] = 1; AE.Audio.sfx('blip'); show(); }; });
    go.onclick = () => {
      if (on) return;
      const r = AE.Art.rng(31 + lv * 7);
      e = e.map(() => 0.45 + r() * 0.55); rate = e.map(() => (0.75 + r() * 0.5) / L.lauf);
      on = true; rest = L.zeit; tot = 0; go.disabled = true;
      AE.Audio.sfx('bell');
      let last = performance.now();
      const step = (now) => {
        if (lauf !== me) return;
        const dt = Math.min(0.2, (now - last) / 1000); last = now; rest -= dt;
        e = e.map((v, i) => { if (v <= 0) return 0; const n = v - rate[i] * dt; if (n <= 0) { tot++; AE.Audio.sfx('wrong'); return 0; } return n; });
        btns.forEach((b, i) => { if (e[i] > 0) b.querySelector('.zg').setAttribute('transform', `rotate(${(now / 1000 * 60 + i * 30) % 360} 50 50)`); });
        show();
        msg.textContent = `Noch ${Math.max(0, Math.ceil(rest))} Sekunden · stehen geblieben: ${tot}`;
        if (tot >= L.fehler) { on = false; go.disabled = false; go.textContent = 'Nochmals!'; msg.textContent = `${tot} Uhren sind stehen geblieben. Versuch es nochmals!`; return; }
        if (rest <= 0) { on = false; levelDone('uhren', lv, ['Alles tickt im Takt!', 'Magnus applaudiert. Leise, wegen der Uhren.', 'Melchior könnte es nicht besser!'][lv], uhren); return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    show();
  }

  /* ---------- Dreikönigskuchen backen ---------- */
  function kuchen(lv) {
    if (lv === undefined) lv = firstOpen('kuchen');
    const L = D().kuchen[lv];
    const me = frame('Dreikönigskuchen', `${tabs('kuchen', lv)}<p class="ex-intro">${esc(L.intro)} <b>Tippe auf „Herausnehmen“, wenn der rote Zeiger im grünen Bereich ist.</b> Du brauchst drei gute Kuchen, höchstens zwei dürfen misslingen.</p>
      <svg class="mg-pic" viewBox="0 0 300 150"></svg><div class="mg-ofen"><i></i><b></b></div>${fuss('<button class="btn btn-gold" data-go>In den Ofen!</button>')}`, true);
    onTabs(kuchen);
    const svg = el.querySelector('.mg-pic'), zone = el.querySelector('.mg-ofen i'), nadel = el.querySelector('.mg-ofen b'), msg = el.querySelector('.ws-msg'), go = el.querySelector('[data-go]');
    const r = AE.Art.rng(17 + lv * 5);
    let pos = 0, from = 50, on = false, gut = 0, weg = 0;
    const pic = (p) => {
      const f = Math.min(1, p / 100), mix = (a, b) => Math.round(a + (b - a) * f), col = `rgb(${mix(246, 60)},${mix(226, 28)},${mix(178, 14)})`;
      svg.innerHTML = `<rect width="300" height="150" rx="10" fill="#3a2a20"/><rect x="14" y="12" width="272" height="126" rx="10" fill="#1c0f08"/><path d="M14 118 H286" stroke="#8a939b" stroke-width="4"/><ellipse cx="150" cy="138" rx="110" ry="14" fill="#ff8a24" opacity=".5"/>
        ${Array.from({ length: 7 }, (_, i) => { const a = i * Math.PI * 2 / 7, y = 82 + Math.sin(a) * 20; return `<ellipse cx="${(150 + Math.cos(a) * 46).toFixed(0)}" cy="${y.toFixed(0)}" rx="${22 + f * 5}" ry="${15 + f * 5}" fill="${col}" stroke="${INK}" stroke-width="2.5"/>`; }).join('')}<ellipse cx="150" cy="80" rx="26" ry="18" fill="${col}" stroke="${INK}" stroke-width="2.5"/>`;
    };
    const neu = () => { from = 48 + r() * (46 - L.breite); zone.style.left = from + '%'; zone.style.width = L.breite + '%'; pos = 0; nadel.style.left = '0%'; pic(0); };
    const stand = () => `Gelungen: ${gut} von 3 · misslungen: ${weg}`;
    const ende = (ok, t) => {
      on = false;
      if (ok) gut++; else weg++;
      AE.Audio.sfx(ok ? 'found' : 'wrong');
      msg.textContent = `${t} ${stand()}`;
      if (gut >= 3) { levelDone('kuchen', lv, ['Drei goldene Kuchen!', 'Es duftet im ganzen Haus.', 'Mathilde sagt: „Nicht schlecht.“ Das ist ihr höchstes Lob.'][lv], kuchen); return; }
      if (weg >= 3) { gut = weg = 0; msg.textContent = 'Drei Kuchen sind misslungen. Michael isst sie trotzdem. Fang nochmals an!'; }
      go.textContent = 'Nächster Kuchen';
    };
    go.onclick = () => {
      if (gut >= 3) return;
      if (on) {
        const ok = pos >= from && pos <= from + L.breite;
        ende(ok, ok ? 'Goldbraun!' : pos < from ? 'Noch roh!' : 'Zu dunkel!');
        return;
      }
      neu(); on = true; go.textContent = 'Herausnehmen!'; msg.textContent = stand(); AE.Audio.sfx('door');
      let last = performance.now();
      const step = (now) => {
        if (lauf !== me || !on) return;
        pos += L.tempo * Math.min(0.2, (now - last) / 1000); last = now;
        nadel.style.left = Math.min(100, pos) + '%'; pic(pos);
        if (pos >= 100) { ende(false, 'Verkohlt!'); return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    neu();
  }
})();
;
/* Haus der dreizehn Uhren – Trailer (SVG/CSS/JS), ca. 45 Sekunden:
   1) Rückblick auf den Alpen-Express  2) der Zettel von M.  3) das Haus von aussen  4) Blick in die Zimmer
   5) die dreizehnte Uhr schlägt  6) die Gäste, Melanie und Michael, Titel.
   Bühne 1600 × 900. Bilder (1536 × 1024) liegen darauf mit voller Breite, oben 80 abgeschnitten. */
(function () {
  const I = AE.Intro = {};
  const A = AE.Art, H = A.haus, INK = '#2c1c14';
  const LINES = AE.DATA.stimme.texte;      // Erzählertexte stehen in data/stimme.js
  let token = null;

  /* Zimmer im Rundgang: [Raum, Name, Bildmitte x/y, Uhren]. Nur Räume, die nichts verraten. */
  const ZIMMER = [
    ['kaminzimmer', 'Kaminzimmer', 800, 480, [[613, 251, 36, 45, [11, 58]], [747, 388, 27, 30, [11, 58]], [1312, 188, 53, 58, [11, 58]]]],
    ['bibliothek', 'Bibliothek', 1080, 420, [[1209, 236, 68, 78, [11, 58]]]],
    ['kueche', 'Küche', 860, 520, []],
    ['wintergarten', 'Wintergarten', 1180, 500, []]
  ];

  /* ---------- Bilder vorher laden, damit keine Szene schwarz bleibt ---------- */
  const geladen = {};
  const pfade = (namen) => namen.map((n) => (A.roomImg(n) || A.rueckblickImg(n) || {}).src || A.obj(n)).filter(Boolean);
  function lade(src) {
    if (!geladen[src]) {
      geladen[src] = new Promise((res) => {
        const b = new Image();
        b.onload = b.onerror = () => res(b);     // das Bild bleibt über das Ergebnis im Speicher
        b.src = src;
      });
    }
    return geladen[src];
  }
  const SZENEN = [['intro-bruecke', 'lok', 'wagen', 'abteil4', 'diamant'], ['intro-haus'], ZIMMER.map((z) => z[0]), ['turmzimmer'], ['halle']];
  I.vorladen = () => SZENEN.reduce((p, s) => p.then(() => Promise.all(pfade(s).map(lade))), Promise.resolve());
  /* höchstens 5 s warten, dann läuft der Trailer trotzdem weiter */
  const bereit = (nr) => Promise.race([Promise.all(pfade(SZENEN[nr]).map(lade)), new Promise((r) => setTimeout(r, 5000))]);

  /* ---------- Bausteine ---------- */
  function schnee(n, seed) {
    let s = '';
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
      const r = A.rng((seed + i * 13) * 99991);
      s += `<circle cx="${(r() * 1600).toFixed(0)}" cy="${(r() * 900 - 900 + k * 900).toFixed(0)}" r="${(1.5 + r() * 4).toFixed(1)}" fill="#fff" fill-opacity=".85"/>`;
    }
    return `<g class="snow" style="--fall:900px;animation-duration:5s">${s}</g>`;
  }
  const flaeche = (innen) => `<svg x="0" y="-80" width="1600" height="1067" viewBox="0 0 1536 1024">${innen}</svg>`;
  /* gemaltes Bild oder Zeichnung */
  function raum(name, zeichnung, extra) {
    const p = A.roomImg(name);
    return flaeche((p ? A.imgTag(p.src, 0, 0, 1536, 1024, 'preserveAspectRatio="xMidYMid slice"') : zeichnung()) + (extra || ''));
  }
  const altesBild = (name, extra) => {
    const p = A.rueckblickImg(name);
    return p ? flaeche(A.imgTag(p.src, 0, 0, 1536, 1024, 'preserveAspectRatio="xMidYMid slice"') + (extra || '')) : `<rect width="1600" height="900" fill="#1b2440"/>`;
  };
  /* Kamera: Punkt (x, y) im Bild 1536 × 1024 in die Mitte holen, s-fach vergrössert, ohne dass ein Rand sichtbar wird */
  function blick(x, y, s) {
    const a = window.innerWidth / window.innerHeight, vw = a >= 16 / 9 ? 1600 : 900 * a, vh = a >= 16 / 9 ? 1600 / a : 900;
    const px = x * 1600 / 1536, py = y * 1067 / 1024 - 80;
    const zw = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const tx = zw(800 - px * s, 800 + vw / 2 - 1600 * s, 800 - vw / 2);
    const ty = zw(450 - py * s, 450 + vh / 2 - 987 * s, 450 - vh / 2 + 80 * s);
    return `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${s})`;
  }
  const KAM = 'class="i-cam" style="transform-origin:0 0"';

  /* 1) Rückblick: der Zug auf der Brücke, danach der Diamant wieder im Tresor */
  function zug() {
    if (!A.obj('lok') || !A.obj('wagen')) return '';
    const W = 330, wh = 88, lh = 108, x0 = -272, y = 593;
    const dampf = [0, 0.27, 0.53, 0.8, 1.07, 1.33].map((d) => `<circle class="puff" cx="${x0 + 3 * (W + 4) + 274}" cy="${y - lh - 2}" r="22" fill="url(#iPuff)" style="animation-delay:${d}s"/>`).join('');
    return `${[0, 1, 2].map((i) => A.imgTag(A.obj('wagen'), x0 + i * (W + 4), y - wh, W, wh)).join('')}${A.imgTag(A.obj('lok'), x0 + 3 * (W + 4), y - lh, W, lh)}${dampf}`;
  }
  function rueckblick(portrait) {
    const g = portrait ? 34 : 46, funkel = (x, y, s, d) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3Z" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="1.3s" begin="${d}s" repeatCount="indefinite"/></path>`;
    return `<defs><radialGradient id="iPuff"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#eef1f6" stop-opacity=".65"/><stop offset="1" stop-color="#d8dee8" stop-opacity="0"/></radialGradient>
        <radialGradient id="iAlt" cx=".5" cy=".45" r=".75"><stop offset=".35" stop-color="#6a3c10" stop-opacity=".16"/><stop offset="1" stop-color="#1a0a02" stop-opacity=".85"/></radialGradient></defs>
      <g id="r1">${altesBild('intro-bruecke')}<g transform="translate(0 -924) scale(2.29)"><g id="train" style="transform:translateX(-820px)">${zug()}</g></g>${schnee(60, 5)}</g>
      <g id="r2" class="i-fade" opacity="0"><g id="cam" ${KAM}>${altesBild('abteil4', A.obj('diamant') ? `<circle cx="1075" cy="450" r="85" fill="url(#gGlow)"/>${A.imgTag(A.obj('diamant'), 1026, 414, 98, 88)}${funkel(1050, 428, 1, 0)}${funkel(1104, 440, 0.8, 0.45)}${funkel(1076, 478, 0.7, 0.8)}` : '')}</g></g>
      <rect width="1600" height="900" fill="url(#iAlt)"/>
      <g text-anchor="middle" font-family="Georgia" font-weight="bold"><text x="800" y="${portrait ? 130 : 110}" font-size="${g}" font-style="italic" fill="#f7e3b0" stroke="${INK}" stroke-width="5" paint-order="stroke">Was bisher geschah</text>
        <g transform="translate(800 ${portrait ? 650 : 640}) rotate(-7)"><g id="stempel" class="i-pop" style="opacity:0;transform:scale(1.8)"><rect x="-172" y="-44" width="344" height="88" rx="10" fill="#f7edd3" fill-opacity=".94" stroke="#a8202a" stroke-width="7"/><text y="15" font-size="42" fill="#a8202a" letter-spacing="2">FALL GELÖST</text></g></g></g>`;
  }

  /* 2) Der Zettel liegt auf dem Tisch; dahinter wartet schon das Haus (3) */
  const ZETTEL = ['Liebe Melanie, lieber Michael', '', 'Über dem Dorf steht ein Haus', 'mit dreizehn Uhren.', 'Zwölf gehen genau. Die', 'dreizehnte steht seit dreissig', 'Jahren still. Ich fürchte,', 'dass sie heute Nacht schlägt.'];
  function zettelUndHaus(portrait) {
    const zeilen = ZETTEL.map((z, i) => (z ? `<text class="zz" x="-152" y="${-186 + i * 38}" style="opacity:0;transition:opacity .5s">${z}</text>` : '')).join('');
    return `<g id="cam" ${KAM}>${raum('intro-haus', H.vorplatz, A.roomImg('intro-haus') ? A.zifferblatt(1033, 266, 47, 55, 11, 58) : '')}</g>${schnee(90, 9)}
      <g id="tisch" style="transition:opacity 1.3s ease-in"><defs><radialGradient id="iTisch" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#7a4522"/><stop offset=".55" stop-color="#3f1f0e"/><stop offset="1" stop-color="#120704"/></radialGradient></defs>
        <rect width="1600" height="900" fill="url(#iTisch)"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M0 ${70 + i * 160} H1600" stroke="#1a0a04" stroke-opacity=".5" stroke-width="4"/>`).join('')}
        <g transform="translate(800 400)"><g id="blatt" style="transform:translateY(900px) rotate(9deg)"><g transform="scale(${portrait ? 1 : 1.18})">
          <rect x="-178" y="-252" width="372" height="520" fill="#000" fill-opacity=".45"/><path d="M-186 -260 L184 -262 L187 254 L-184 258Z" fill="#f7edd3"/><path d="M-186 -88 H186 M-186 84 H186" stroke="#c9ad78" stroke-opacity=".55" stroke-width="2"/>
          <g font-family="Georgia" font-style="italic" font-size="21.5" fill="#2a2a4a">${zeilen}</g>
          <path id="strich" d="M84 -102 Q104 -99 130 -101 M-152 -64 Q-90 -59 -30 -63 T42 -62" fill="none" stroke="#b4372f" stroke-width="4" stroke-linecap="round" stroke-dasharray="300" stroke-dashoffset="300" style="transition:stroke-dashoffset .9s ease-out"/>
          <text class="zz" x="-150" y="206" font-family="Georgia" font-style="italic" font-size="76" fill="#2a2a4a" style="opacity:0;transition:opacity .5s">M.</text>
          <g class="zz" style="opacity:0;transition:opacity .5s"><g transform="translate(128 176) rotate(68) scale(2.5)"><g transform="translate(2 2)" opacity=".35">${H.schluessel(0, 0, 1).replace(/#e0b84a/g, '#000')}</g>${H.schluessel(0, 0, 1)}</g></g>
        </g></g></g></g>`;
  }

  /* 4) Blick in vier Zimmer */
  const rundgang = (portrait) => `<rect width="1600" height="900" fill="#000"/>${ZIMMER.map(([id, name, , , uhren]) => `<g class="zi" opacity="0" style="transition:opacity .45s"><g class="i-cam zk" style="transform-origin:0 0">${raum(id, H[id], (id === 'kaminzimmer' ? A.ergaenze(id)() : '') + A.uhren(uhren)())}</g>
      <text x="800" y="${portrait ? 150 : 120}" text-anchor="middle" font-family="Georgia" font-style="italic" font-weight="bold" font-size="${portrait ? 42 : 56}" fill="#f7e3b0" stroke="${INK}" stroke-width="6" paint-order="stroke">${name}</text></g>`).join('')}`;

  /* 5) Die dreizehnte Uhr schlägt, der Sessel ist leer */
  const turm = () => `<g id="cam" class="i-cam" style="transform-origin:762px 196px">${raum('turmzimmer', H.turmzimmer, `<g id="z1">${A.zifferblatt(731, 265, 145, 147, 11, 58)}</g><g id="z2" opacity="0">${A.zifferblatt(731, 265, 145, 147, 12, 0)}</g>`)}</g>
    <rect id="blitz" width="1600" height="900" fill="#fff3c8" opacity="0" style="transition:opacity .25s"/><rect id="blackout" width="1600" height="900" fill="#000" opacity="0" class="i-fade"/>`;

  /* 6) Sechs Schatten auf der Treppe, dann Melanie und Michael */
  function halle(portrait) {
    const ids = AE.DATA.suspects.map((s) => s.id);
    const sils = ids.map((id, i) => {
      const s = portrait ? 0.95 : 1.25, x = portrait ? 612 + (i % 3) * 126 : 330 + i * 160, y = portrait ? 330 + Math.floor(i / 3) * 150 : 400 - (i % 2) * 40;
      return `<g transform="translate(${x} ${y}) scale(${s})"><g class="i-pop sil-pop" style="opacity:0;transform:scale(.4)">${A.bust(id, { sil: true })}</g></g>`;
    }).join('');
    const s = portrait ? 1.7 : 2.3, floor = portrait ? 700 : 690, w = 120 * s, top = floor - 140 * s, ts = portrait ? 40 : 68, ty = portrait ? 250 : 170;
    return `${raum('halle', H.halle, A.roomImg('halle') ? A.zifferblatt(1240, 300, 69, 74, 0, 10) : '')}<radialGradient id="iWarm"><stop offset="0" stop-color="#ffc766" stop-opacity=".8"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient><rect width="1600" height="900" fill="#0a0604" opacity=".3"/><ellipse cx="800" cy="${portrait ? 480 : 450}" rx="${portrait ? 420 : 760}" ry="330" fill="url(#iWarm)"/>
      <g id="sils" style="transition:opacity .8s">${sils}</g><circle cx="800" cy="520" r="520" fill="url(#iWarm)" opacity=".22"/>
      <g mask="url(#mFade)"><g id="mel" class="i-slide" style="transform:translateX(-900px)"><g transform="translate(${800 - w - 4} ${top}) scale(${s})">${A.bust('melanie', { cls: 'mel-char' })}</g></g>
        <g id="mic" class="i-slide" style="transform:translateX(900px)"><g transform="translate(804 ${top}) scale(${s})">${A.bust('michael', { cls: 'mic-char' })}</g></g></g>
      <g id="logo" class="i-fade" opacity="0" text-anchor="middle" font-family="Georgia" font-weight="bold" font-style="italic" fill="#8e2b3d" stroke="#f1d27a" stroke-width="5" paint-order="stroke">
        ${portrait ? `<text x="800" y="${ty}" font-size="${ts}">Das Haus der</text><text x="800" y="${ty + ts * 1.1}" font-size="${ts}">dreizehn Uhren</text>` : `<text x="800" y="${ty}" font-size="${ts}">Das Haus der dreizehn Uhren</text>`}
        <text x="800" y="${ty + ts * (portrait ? 1.9 : 0.75)}" font-size="${ts * (portrait ? 0.5 : 0.44)}" font-style="normal" font-family="Trebuchet MS, sans-serif" fill="#fff3d6" stroke="${INK}" stroke-width="4">Melanie &amp; Michael ermitteln</text></g>`;
  }

  /* ---------- Ablauf ---------- */
  const W = (t, ms) => new Promise((res, rej) => setTimeout(() => (t.cancel ? rej(new Error('skip')) : res()), ms));
  const setStage = (html) => { AE.$('#intro-stage').innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${A.DEFS}${html}</svg>`; };
  function sub(text) {
    const el = AE.$('#intro-sub');
    if (text) el.textContent = text;
    el.classList.toggle('show', !!text);
  }
  const narrate = (t, delay, i) => W(t, delay).then(() => new Promise((res) => { if (t.cancel) { res(); return; } sub(LINES[i]); AE.Audio.speak(LINES[i], res, i); }));
  const $ = (sel) => AE.$('#intro-stage ' + sel);
  function anim(el, from, to, transition) {
    if (!el) return;
    el.style.transition = 'none';
    el.style.transform = from;
    void el.getBoundingClientRect();
    el.style.transition = transition;
    el.style.transform = to;
  }
  /* Tablet wird während des Trailers gedreht: Kamera neu ausrichten, Schlussbild neu aufbauen */
  const hoch = () => window.innerHeight > window.innerWidth;
  let ziel = null, umbau = null;
  window.addEventListener('resize', () => setTimeout(() => {
    if (!token || token.done) return;
    if (ziel && ziel[0].isConnected) weiter(ziel[0], blick(ziel[1], ziel[2], ziel[3]), 'transform .6s ease-out');
    if (umbau) umbau();
  }, 120));
  function weiter(el, to, transition) { if (el) { el.style.transition = transition; el.style.transform = to; } }

  async function run(t) {
    let portrait = hoch();
    ziel = umbau = null;
    I.vorladen();

    // 1) Rückblick
    await bereit(0);
    await W(t, 0);
    setStage(rueckblick(portrait));
    AE.Audio.ambience(true, 0.6);
    AE.Audio.room('zug');
    await W(t, 60);
    anim($('#train'), 'translateX(-820px)', 'translateX(-380px)', 'transform 4.6s linear');
    AE.Audio.sfx('whistle');
    const n1 = narrate(t, 400, 0);
    await W(t, 3700);
    ziel = [$('#cam'), 1075, 450, 2.1];
    anim($('#cam'), blick(1075, 450, 1.15), blick(1075, 450, 2.1), 'transform 4.4s ease-out');
    $('#r2').setAttribute('opacity', '1');
    AE.Audio.sfx('clue');
    await W(t, 2300);
    const st = $('#stempel');
    st.style.opacity = '1';
    st.style.transform = 'scale(1)';
    AE.Audio.sfx('door');
    await Promise.all([W(t, 1900), n1.then(() => W(t, 300))]);
    sub('');

    // 2) Der Zettel
    await bereit(1);
    setStage(zettelUndHaus(portrait = hoch()));
    await W(t, 60);
    anim($('#blatt'), 'translateY(900px) rotate(9deg)', 'translateY(0px) rotate(-1.5deg)', 'transform .9s cubic-bezier(.2,.9,.3,1)');
    AE.Audio.sfx('page');
    const n2 = narrate(t, 700, 1);
    await W(t, 900);
    for (const z of AE.$$('#intro-stage .zz')) { z.style.opacity = '1'; await W(t, 480); }
    $('#strich').style.strokeDashoffset = '0';
    await Promise.all([W(t, 1500), n2.then(() => W(t, 200))]);
    sub('');

    // 3) In den Zettel hinein und hinaus zum Haus: von der Tür hoch zur Turmuhr
    const kam = $('#cam');
    ziel = [kam, 895, 700, 1.7];
    anim(kam, blick(895, 740, 1.9), blick(895, 700, 1.7), 'transform 2.2s ease-out');
    weiter($('#blatt'), 'translate(40px,420px) rotate(0deg) scale(4)', 'transform 1.5s ease-in');
    await W(t, 350);
    $('#tisch').style.opacity = '0';
    AE.Audio.room('vorplatz');
    const n3 = narrate(t, 900, 2);
    await W(t, 1700);
    ziel = [kam, 800, 500, 1];
    weiter(kam, blick(800, 500, 1), 'transform 3.4s ease-in-out');
    await W(t, 3500);
    ziel = [kam, 1033, 300, portrait ? 1.9 : 2.3];
    weiter(kam, blick(1033, 300, portrait ? 1.9 : 2.3), 'transform 4.2s ease-in-out');
    await Promise.all([W(t, 4300), n3.then(() => W(t, 300))]);
    sub('');

    // 4) Blick in die Zimmer
    await bereit(2);
    setStage(rundgang(portrait = hoch()));
    AE.Audio.room('kaminzimmer');
    await W(t, 60);
    const n4 = narrate(t, 300, 3), zi = AE.$$('#intro-stage .zi'), zk = AE.$$('#intro-stage .zk');
    for (let i = 0; i < zi.length; i++) {
      const [, , x, y] = ZIMMER[i];
      ziel = [zk[i], x + 60, y, 1.28];
      anim(zk[i], blick(x - 60, y, 1.1), blick(x + 60, y, 1.28), 'transform 2.6s linear');
      zi[i].setAttribute('opacity', '1');
      if (i) zi[i - 1].lastElementChild.setAttribute('opacity', '0');     // alter Name weg, sonst liegen zwei übereinander
      AE.Audio.sfx('door');
      await W(t, 1700);
    }
    await n4;
    await W(t, 200);
    sub('');

    // 5) Mitternacht im Turm
    await bereit(3);
    portrait = hoch();
    setStage(turm());
    AE.Audio.room('turmzimmer');
    await W(t, 60);
    anim($('#cam'), portrait ? 'translateY(120px) scale(1.15)' : 'scale(1.7)', portrait ? 'translateY(120px) scale(1.25)' : 'scale(1.9)', 'transform 2.4s linear');
    AE.Audio.music('finale');
    const n5 = narrate(t, 300, 4);
    await W(t, 1500);
    $('#z1').setAttribute('opacity', '0');
    $('#z2').setAttribute('opacity', '1');
    AE.Audio.sfx('bells');
    for (let i = 0; i < 3; i++) { $('#blitz').setAttribute('opacity', '.45'); await W(t, 200); $('#blitz').setAttribute('opacity', '0'); await W(t, 800); }
    // Kamera schwenkt zum leeren Sessel
    weiter($('#cam'), 'translate(120px,-300px) scale(1.6)', 'transform 2.6s ease-in-out');
    await Promise.all([W(t, 3000), n5.then(() => W(t, 300))]);
    sub('');
    $('#blackout').setAttribute('opacity', '1');
    await W(t, 700);

    // 6) Gäste, Melanie und Michael, Titel
    await bereit(4);
    setStage(halle(portrait = hoch()));
    umbau = () => {
      if (portrait === hoch()) return;
      const war = ['#sils', '#mel', '#mic'].map((s) => $(s).getAttribute('style')), logo = $('#logo').getAttribute('opacity');
      setStage(halle(portrait = hoch()));
      ['#sils', '#mel', '#mic'].forEach((s, i) => $(s).setAttribute('style', war[i]));
      $('#logo').setAttribute('opacity', logo);
      AE.$$('#intro-stage .sil-pop').forEach((p) => { p.style.opacity = '1'; p.style.transform = 'scale(1)'; });
    };
    AE.Audio.room('halle');
    AE.Audio.music('mystery');
    const n6 = narrate(t, 500, 5);
    for (const p of AE.$$('#intro-stage .sil-pop')) { p.style.opacity = '1'; p.style.transform = 'scale(1)'; AE.Audio.sfx('miss'); await W(t, 340); }
    await W(t, 700);
    $('#sils').style.opacity = '.22';
    AE.Audio.music('happy');
    $('#mel').style.transform = 'translateX(0)';
    $('#mic').style.transform = 'translateX(0)';
    await W(t, 1500);
    const mel = $('.mel-char'), mic = $('.mic-char');
    if (mel) mel.classList.add('pose-hand');
    AE.Audio.sfx('found');
    await W(t, 700);
    if (mic) mic.classList.add('pose-grin');
    $('#logo').setAttribute('opacity', '1');
    AE.Audio.sfx('bell');
    await Promise.all([W(t, 3000), n6.then(() => W(t, 800))]);
  }

  I.play = function (done) {
    if (token) token.cancel = true;
    const t = token = { cancel: false, done: false };
    AE.showScreen('intro');
    AE.Audio.init();
    AE.Audio.music('mystery');
    const finish = () => {
      if (t.done) return;
      t.done = true;
      t.cancel = true;
      AE.Audio.stopSpeech();
      sub('');
      AE.$('#intro-stage').innerHTML = '';
      done && done();
    };
    AE.$('#intro-skip').onclick = () => { AE.Audio.sfx('tap'); finish(); };
    run(t).then(finish).catch((e) => { if (!t.cancel) { if (window.console) console.error('Trailer', e); finish(); } });
  };
})();
;
/* Vollbild, "Als App speichern" und Spielen ohne Internet.
   Gemeinsame Datei für beide Spiele (Teil 2 bindet sie von hier ein). */
(function () {
  const A = AE.App = {};
  const root = document.documentElement;
  const mq = (m) => !!(window.matchMedia && matchMedia('(display-mode: ' + m + ')').matches);
  // Vom Startbildschirm geöffnet? Dann läuft das Spiel schon als App (nur beim Start prüfen, der Vollbild-Knopf ändert diesen Wert auch)
  const alsApp = navigator.standalone === true || mq('standalone') || mq('fullscreen');
  const ua = navigator.userAgent;
  const iPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const iOS = iPad || /iPhone|iPod/.test(ua);
  let angebot = null;   // Installations-Angebot des Browsers (Chrome, Edge, Samsung)

  /* ---------- Vollbild ---------- */
  const an = root.requestFullscreen || root.webkitRequestFullscreen;
  const aus = document.exitFullscreen || document.webkitExitFullscreen;
  const moeglich = !alsApp && !!an && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const istVoll = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  A.istVoll = istVoll;

  A.umschalten = async function () {
    try {
      if (istVoll()) await aus.call(document);
      else await an.call(root, { navigationUI: 'hide' });
    } catch (e) {
      AE.toast('Vollbild geht in diesem Browser leider nicht.', 2600);
    }
  };

  const INK = '#3a2a20';
  const bild = (voll) => `<svg viewBox="0 0 28 28"><path d="${voll
    ? 'M11 5 V11 H5 M17 5 V11 H23 M11 23 V17 H5 M17 23 V17 H23'
    : 'M5 11 V5 H11 M17 5 H23 V11 M23 17 V23 H17 M11 23 H5 V17'}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  function zeigen() {
    const v = istVoll(), m = AE.$('#m-voll'), h = AE.$('#btn-voll');
    if (m) { m.hidden = !moeglich; m.textContent = v ? 'Vollbild aus' : 'Vollbild'; }
    if (h) { h.innerHTML = bild(v); h.setAttribute('aria-label', v ? 'Vollbild beenden' : 'Vollbild'); }
    const a = AE.$('#m-app');
    if (a) a.hidden = alsApp;
  }

  /* ---------- Als App speichern ---------- */
  function anleitung() {
    const stand = '<br><br>Dein jetziger Spielstand wird dabei nicht übernommen. Speichere das Spiel darum am besten, bevor du anfängst.';
    if (iOS) {
      return 'So geht es in Safari:<br><b>1.</b> Tippe auf das Teilen-Symbol (Viereck mit Pfeil nach oben).'
        + '<br><b>2.</b> Wähle «Zum Home-Bildschirm» und dann «Hinzufügen».<br><b>3.</b> Öffne das Spiel über das neue Symbol.' + stand;
    }
    if (/Android/.test(ua)) {
      return 'So geht es in Chrome:<br><b>1.</b> Tippe oben rechts auf die drei Punkte.'
        + '<br><b>2.</b> Wähle «Zum Startbildschirm hinzufügen» oder «App installieren».<br><b>3.</b> Öffne das Spiel über das neue Symbol.';
    }
    return 'In Chrome oder Edge: Klicke rechts in der Adresszeile auf das Symbol zum Installieren. Danach startet das Spiel in einem eigenen Fenster.';
  }

  A.speichern = async function () {
    if (angebot) {
      const e = angebot;
      angebot = null;
      e.prompt();
      return;
    }
    await AE.modal('Als App speichern', anleitung(), [{ label: 'Verstanden', cls: 'btn-gold', value: true }]);
  };
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); angebot = e; });

  /* ---------- Ohne Internet (nur in der hochgeladenen Fassung, siehe werkzeuge/) ---------- */
  function offline() {
    if (!root.hasAttribute('data-offline') || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('sw.js').catch(() => { /* Spiel läuft trotzdem, einfach nur mit Internet */ });
    // bereit = alle Dateien sind auf dem Gerät
    navigator.serviceWorker.ready.then(() => {
      const f = AE.$('.menu-foot');
      if (f && !f.querySelector('.off')) f.insertAdjacentHTML('beforeend', '<span class="off"><br>✓ Auch ohne Internet spielbar</span>');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const tipp = (el, fn) => { if (el) el.addEventListener('click', () => { AE.Audio.init(); AE.Audio.sfx('tap'); fn(); }); };
    if (moeglich) {
      AE.$('#btn-sound').insertAdjacentHTML('afterend', '<button id="btn-voll" class="icon-btn"></button>');
      tipp(AE.$('#btn-voll'), A.umschalten);
    }
    tipp(AE.$('#m-voll'), A.umschalten);
    tipp(AE.$('#m-app'), A.speichern);
    ['fullscreenchange', 'webkitfullscreenchange'].forEach((n) => document.addEventListener(n, zeigen));
    zeigen();
  });
  window.addEventListener('load', offline);
})();
;
/* Haus der dreizehn Uhren – Start, Hauptmenü und der zweite Brief */
(function () {
  const M = AE.Main = {};

  function menuBackground() {
    let flakes = '';
    for (let k = 0; k < 2; k++) for (let i = 0; i < 55; i++) {
      const q = AE.Art.rng((500 + i * 7) * 99991);
      flakes += `<circle cx="${(q() * 1536).toFixed(0)}" cy="${(q() * 1024 - 1024 + k * 1024).toFixed(0)}" r="${(1.5 + q() * 3).toFixed(1)}" fill="#fff" fill-opacity=".8"/>`;
    }
    const pic = AE.Art.roomImg('intro-haus'), uhr = AE.Art.zifferblatt(1033, 266, 47, 55, 0, 0);
    return `<svg viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${AE.Art.DEFS}
      ${pic ? AE.Art.imgTag(pic.src, 0, 0, 1536, 1024, 'preserveAspectRatio="xMidYMid slice"') + uhr : AE.Art.haus.vorplatz() + AE.Art.zeiger([[1180, 210, 56, [0, 0]]])()}
      <g class="snow" style="--fall:1024px;animation-duration:11s">${flakes}</g></svg>`;
  }

  M.toMenu = function () {
    AE.Audio.stopSpeech();
    AE.Audio.ambience(false);
    AE.Audio.music('mystery');
    AE.showScreen('menu');
    updateMenu();
  };

  function updateMenu() {
    const has = !!AE.loadState();
    ['continue', 'reset', 'extras'].forEach((n) => { AE.$('#m-' + n).hidden = !has; });
    AE.$('#m-new').classList.toggle('btn-gold', !has);
    AE.$('#m-sound').textContent = 'Ton: ' + (AE.settings.sound ? 'an' : 'aus');
    teil1Hinweis();
  }

  /* Hinweis im Menü: Bonus für Teil 1 (beide Spiele liegen auf derselben Seite, darum sieht Teil 2 den Spielstand von Teil 1) */
  function teil1Hinweis() {
    const box = AE.$('#m-teil1');
    if (!box) return;
    let t1 = null, t2 = null;
    try { t1 = JSON.parse(localStorage.getItem('alpenexpress-save-v1')); } catch (e) { t1 = null; }
    try { t2 = AE.loadState(); } catch (e) { t2 = null; }
    const geloest = !!(t1 && t1.gameFinished), erhalten = !!(t2 && t2.flags && t2.flags.bonus_teil1);
    if (erhalten) box.innerHTML = '✓ Bonus für den Alpen-Express erhalten';
    else if (geloest) box.innerHTML = '✓ Alpen-Express gelöst: Beim Spielen gibt es <b>3 Bonus-Münzen</b>!';
    else box.innerHTML = 'Teil 1 schon gespielt? Wer den <b>Alpen-Express</b> löst, bekommt hier <b>3 Bonus-Münzen</b>.'
      + '<br><a class="menu-teil-link" href="https://23domenik09.github.io/alpen-express/">Teil 1 spielen ▸</a>';
  }

  /* Der zweite Brief, danach das kurze Gespräch im Zug */
  function brief() {
    return new Promise((res) => {
      const b = AE.$('#brief'), d = AE.DATA.brief;
      b.innerHTML = `<div class="br-blatt">${d.text.map((t) => `<p>${AE.esc(t)}</p>`).join('')}
        <div class="br-fuss"><p class="br-m">M.</p><svg viewBox="0 0 130 58"><g transform="translate(118 29) rotate(90) scale(1.5)">${AE.Art.haus.schluessel(0, 0, 1)}</g></svg></div>
        <div class="br-btn"><button class="btn btn-gold" data-ok>Weiter</button></div></div>`;
      AE.showScreen('brief');
      AE.Audio.music('mystery');
      AE.Audio.room('zug');
      AE.Audio.sfx('page');
      b.querySelector('[data-ok]').onclick = async (e) => {
        e.currentTarget.disabled = true;
        AE.Audio.sfx('tap');
        await AE.Dialog.play(d.dialog);
        b.innerHTML = '';
        res();
      };
    });
  }

  /* Kleines Dankeschön, wenn im gleichen Browser Teil 1 gelöst wurde */
  function teil1Bonus() {
    try {
      const t = JSON.parse(localStorage.getItem('alpenexpress-save-v1'));
      if (!t || !t.gameFinished || AE.flag('bonus_teil1')) return;
      AE.setFlag('bonus_teil1');
      AE.addCoins(3);
      setTimeout(() => AE.toast('Du hast den Alpen-Express gelöst: +3 Münzen!', 3200), 1200);
    } catch (e) { /* ohne Bonus weiter */ }
  }

  async function startNew() {
    AE.state = AE.newState();
    AE.save();
    await new Promise((res) => AE.Intro.play(res));   // zuerst der Trailer, dann beginnt die Geschichte mit dem Brief
    await brief();
    AE.state.introSeen = true;
    AE.save();
    AE.Game.start();
    teil1Bonus();
  }

  document.addEventListener('DOMContentLoaded', () => {
    AE.loadSettings();
    // Farbverläufe einmal ganz vorne und immer sichtbar ablegen: Verläufe in ausgeblendeten Bildschirmen (z. B. Menü) malt der Browser nicht
    document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${AE.Art.DEFS}</svg>`);
    AE.$('#menu-bg').innerHTML = menuBackground();
    updateMenu();
    const on = (id, fn) => { AE.$(id).onclick = () => { AE.Audio.init(); AE.Audio.sfx('tap'); fn(); }; };

    on('#m-new', async () => {
      if (AE.loadState()) {
        const v = await AE.modal('Neues Spiel?', 'Dein bisheriger Spielstand von Teil 2 wird dabei überschrieben.', [
          { label: 'Ja, neu beginnen', cls: 'btn-gold', value: true }, { label: 'Abbrechen', value: false }
        ]);
        if (!v) return;
      }
      startNew();
    });
    on('#m-continue', () => {
      AE.state = AE.loadState();
      if (!AE.state.introSeen) { startNew(); return; }
      AE.Game.start();
      teil1Bonus();
    });
    on('#m-extras', () => { AE.state = AE.loadState(); AE.Extras.open(); });
    on('#m-intro', () => AE.Intro.play(() => M.toMenu()));
    AE.$('#m-sound').onclick = () => {
      AE.Audio.init();
      AE.Audio.setEnabled(!AE.settings.sound);
      AE.Audio.sfx('tap');
      updateMenu();
    };
    on('#m-reset', async () => {
      const v = await AE.modal('Spielstand löschen?', 'Alle Fortschritte, Punkte und Münzen von Teil 2 gehen verloren. Das kann man nicht rückgängig machen.', [
        { label: 'Ja, löschen', value: true }, { label: 'Abbrechen', cls: 'btn-gold', value: false }
      ]);
      if (v) { AE.clearState(); updateMenu(); AE.toast('Spielstand gelöscht.'); }
    });
    // Musik im Menü startet beim ersten Tippen (Browser-Regel)
    document.addEventListener('pointerdown', function first() {
      AE.Audio.init();
      if (!AE.$('#menu').hidden) AE.Audio.music('mystery');
      document.removeEventListener('pointerdown', first);
    });
  });
})();
;
