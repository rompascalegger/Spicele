/* Spicele – Zeichnungen: Gewürztüten, Pfanne, Aromaprofile und Weltkarte.
 * Alles wird aus den Daten erzeugt, es gibt keine Bilddateien. */
(function (S) {
  'use strict';

  /* ---------- Zufall und Farbe ---------- */

  function saat(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return function () {
      h = (h + 0x6D2B79F5) | 0;
      let t = Math.imul(h ^ (h >>> 15), h | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  /* f > 0 heller, f < 0 dunkler */
  function ton(hex, f, alpha) {
    const ziel = f > 0 ? 255 : 0, a = Math.abs(f);
    const c = rgb(hex).map(function (x) { return Math.round(x + (ziel - x) * a); });
    return 'rgba(' + c.join(',') + ',' + (alpha === undefined ? 1 : alpha) + ')';
  }
  S.ton = ton;

  /* ---------- Einzelne Gewürzstücke, je Pflanzenteil ---------- */

  const STUECK = {
    samen: { n: 95, g: 0.075, m: function (c, s, h, r) {
      c.fillStyle = ton(h, r() * 0.36 - 0.2); c.beginPath(); c.ellipse(0, 0, s, s * 0.45, 0, 0, 7); c.fill();
      c.strokeStyle = ton(h, 0.4, 0.55); c.lineWidth = s * 0.12; c.beginPath(); c.moveTo(-s * 0.7, 0); c.lineTo(s * 0.7, 0); c.stroke();
    } },
    beere: { n: 58, g: 0.085, m: function (c, s, h, r) {
      c.fillStyle = ton(h, r() * 0.3 - 0.22); c.beginPath(); c.arc(0, 0, s, 0, 7); c.fill();
      c.strokeStyle = ton(h, -0.45, 0.5); c.lineWidth = s * 0.14;
      c.beginPath(); c.arc(s * 0.2, s * 0.1, s * 0.55, 0.4, 2.2); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.34)'; c.beginPath(); c.arc(-s * 0.35, -s * 0.38, s * 0.2, 0, 7); c.fill();
    } },
    blatt: { n: 34, g: 0.2, m: function (c, s, h, r) {
      c.fillStyle = ton(h, r() * 0.44 - 0.24);
      c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(-s * 0.1, -s * 0.62, s, 0); c.quadraticCurveTo(-s * 0.1, s * 0.62, -s, 0); c.fill();
      c.strokeStyle = ton(h, 0.45, 0.6); c.lineWidth = s * 0.055;
      c.beginPath(); c.moveTo(-s * 0.95, 0); c.lineTo(s * 0.85, 0);
      for (let i = -2; i < 3; i++) { c.moveTo(i * s * 0.25, 0); c.lineTo(i * s * 0.25 + s * 0.2, -s * 0.2); c.moveTo(i * s * 0.25, 0); c.lineTo(i * s * 0.25 + s * 0.2, s * 0.2); }
      c.stroke();
    } },
    rinde: { n: 13, g: 0.34, m: function (c, s, h, r) {
      const b = s * 0.3;
      c.fillStyle = ton(h, r() * 0.3 - 0.16); c.fillRect(-s, -b, s * 2, b * 2);
      c.fillStyle = ton(h, -0.45); c.beginPath(); c.ellipse(-s, 0, b * 0.35, b, 0, 0, 7); c.fill();
      c.strokeStyle = ton(h, -0.4, 0.6); c.lineWidth = s * 0.05; c.beginPath();
      c.moveTo(-s, -b * 0.1); c.lineTo(s, -b * 0.2); c.moveTo(-s * 0.4, b * 0.55); c.lineTo(s * 0.7, b * 0.5); c.stroke();
    } },
    wurzel: { n: 24, g: 0.17, m: function (c, s, h, r) {
      c.fillStyle = ton(h, -0.35); c.beginPath(); c.ellipse(0, 0, s, s * 0.78, 0, 0, 7); c.fill();
      c.fillStyle = ton(h, r() * 0.34 - 0.06); c.beginPath(); c.ellipse(0, 0, s * 0.87, s * 0.66, 0, 0, 7); c.fill();
      c.strokeStyle = ton(h, -0.25, 0.55); c.lineWidth = s * 0.07; c.beginPath(); c.ellipse(0, 0, s * 0.5, s * 0.36, 0, 0, 7); c.stroke();
    } },
    bluete: { n: 25, g: 0.15, m: function (c, s, h, r) {
      c.fillStyle = ton(h, r() * 0.4 - 0.16);
      for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * 1.2566); c.beginPath(); c.ellipse(s * 0.55, 0, s * 0.52, s * 0.31, 0, 0, 7); c.fill(); c.restore(); }
      c.fillStyle = ton(h, -0.45); c.beginPath(); c.arc(0, 0, s * 0.2, 0, 7); c.fill();
    } },
    frucht: { n: 19, g: 0.22, m: function (c, s, h, r) {
      c.strokeStyle = ton(h, r() * 0.34 - 0.14); c.lineWidth = s * 0.5; c.lineCap = 'round'; c.beginPath(); c.arc(0, s * 0.5, s * 0.9, 3.7, 5.7); c.stroke();
      c.strokeStyle = ton(h, 0.62, 0.75); c.lineWidth = s * 0.12; c.beginPath(); c.arc(0, s * 0.5, s * 0.68, 3.8, 5.6); c.stroke();
    } },
    schote: { n: 15, g: 0.31, m: function (c, s, h, r) {
      c.fillStyle = ton(h, r() * 0.3 - 0.17);
      c.beginPath(); c.moveTo(-s, s * 0.08); c.quadraticCurveTo(-s * 0.4, -s * 0.42, s * 0.5, -s * 0.12); c.quadraticCurveTo(s * 0.9, 0, s, s * 0.22);
      c.quadraticCurveTo(s * 0.2, s * 0.32, -s, s * 0.08); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = s * 0.06; c.beginPath(); c.moveTo(-s * 0.7, -s * 0.05); c.quadraticCurveTo(-s * 0.2, -s * 0.22, s * 0.45, -s * 0.03); c.stroke();
      c.strokeStyle = '#6b7a3a'; c.lineWidth = s * 0.09; c.beginPath(); c.moveTo(-s, s * 0.08); c.lineTo(-s * 1.2, s * 0.16); c.stroke();
    } },
    harz: { n: 30, g: 0.14, m: function (c, s, h, r) {
      c.fillStyle = ton(h, r() * 0.5 - 0.16, 0.9); c.beginPath();
      for (let i = 0; i < 6; i++) { const w = i * 1.047, d = s * (0.65 + r() * 0.4); c.lineTo(Math.cos(w) * d, Math.sin(w) * d); }
      c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(-s * 0.4, -s * 0.3); c.lineTo(0, -s * 0.5); c.lineTo(-s * 0.1, -s * 0.1); c.fill();
    } },
    faden: { n: 80, g: 0.24, m: function (c, s, h, r) {
      c.strokeStyle = ton(h, r() * 0.4 - 0.2); c.lineWidth = s * 0.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(-s, 0); c.bezierCurveTo(-s * 0.3, -s * 0.5 * r(), s * 0.3, s * 0.6 * r(), s, -s * 0.15); c.stroke();
    } },
    pulver: { n: 520, g: 0.022, m: function (c, s, h, r) {
      c.fillStyle = ton(h, r() * 0.42 - 0.22); c.beginPath(); c.arc(0, 0, s * (0.6 + r() * 0.7), 0, 7); c.fill();
    } },
    pilz: { n: 16, g: 0.22, m: function (c, s, h, r) {
      c.fillStyle = ton(h, r() * 0.3 - 0.14); c.beginPath(); c.arc(0, 0, s * 0.8, 3.14, 6.28); c.quadraticCurveTo(s * 0.3, s * 0.1, s * 0.22, s * 0.75); c.lineTo(-s * 0.22, s * 0.75); c.quadraticCurveTo(-s * 0.3, s * 0.1, -s * 0.8, 0); c.fill();
      c.strokeStyle = ton(h, 0.4, 0.5); c.lineWidth = s * 0.06; c.beginPath(); c.arc(0, 0, s * 0.55, 3.3, 6.1); c.stroke();
    } },
    salz: { n: 130, g: 0.05, m: function (c, s, h, r) {
      c.fillStyle = ton(h, r() * 0.5 - 0.14); c.fillRect(-s, -s, s * 2, s * 2); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-s, -s, s * 2, s * 0.55);
      c.strokeStyle = 'rgba(70,95,130,.25)'; c.lineWidth = s * 0.14; c.strokeRect(-s, -s, s * 2, s * 2);
    } },
    nuss: { n: 21, g: 0.17, m: function (c, s, h, r) {
      c.fillStyle = ton(h, r() * 0.3 - 0.16); c.beginPath(); c.ellipse(0, 0, s, s * 0.68, 0, 0, 7); c.fill();
      c.strokeStyle = ton(h, -0.5, 0.65); c.lineWidth = s * 0.09; c.beginPath(); c.moveTo(-s * 0.75, 0); c.bezierCurveTo(-s * 0.2, s * 0.24, s * 0.2, -s * 0.24, s * 0.75, 0); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(-s * 0.25, -s * 0.32, s * 0.4, s * 0.12, -0.2, 0, 7); c.fill();
    } },
    zwiebel: { n: 15, g: 0.24, m: function (c, s, h, r) {
      c.fillStyle = ton(h, r() * 0.2 - 0.1); c.beginPath(); c.moveTo(-s * 0.9, 0); c.bezierCurveTo(-s * 0.4, -s, s * 0.5, -s * 0.7, s, 0); c.bezierCurveTo(s * 0.4, s * 0.4, -s * 0.4, s * 0.5, -s * 0.9, 0); c.fill();
      c.strokeStyle = ton(h, -0.3, 0.5); c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(-s * 0.85, 0); c.quadraticCurveTo(0, -s * 0.7, s * 0.95, 0); c.moveTo(-s * 0.85, 0); c.quadraticCurveTo(0, -s * 0.15, s * 0.95, 0); c.stroke();
    } }
  };

  function streue(c, teil, farbe, mitte, radius, r, anteil) {
    const st = STUECK[teil], n = Math.max(1, Math.round(st.n * (anteil || 1)));
    for (let i = 0; i < n; i++) {
      const w = r() * 6.283, d = Math.sqrt(r()) * radius;
      c.save();
      c.translate(mitte + Math.cos(w) * d, mitte + Math.sin(w) * d);
      c.rotate(r() * 6.283);
      st.m(c, radius * st.g * (0.85 + r() * 0.3), farbe, r);
      c.restore();
    }
  }

  /* ---------- Gewürztüte ----------
   * Papier = Herkunft, Motiv = Form des Gewürzes, Strichcode = Aromaprofil,
   * Form des Etiketts = Preisklasse. */

  const zacken = function (y, tiefe, rueck) { let s = ''; for (let i = 1; i <= 20; i++) s += 'L' + (rueck ? 100 - i * 5 : i * 5) + ' ' + (i % 2 ? y + tiefe : y); return s; };
  const UMRISS = 'M0 5' + zacken(5, -5) + 'V125' + zacken(125, 5, true) + 'Z';
  const ETIKETT = [
    '<circle cx="50" cy="57" r="40"/>',
    '<path d="M33 17H67L90 40V74L67 97H33L10 74V40Z"/>',
    '<path d="' + Array.from({ length: 32 }, function (_, i) { const r = i % 2 ? 38.5 : 43.5, w = i * Math.PI / 16; return (i ? 'L' : 'M') + (50 + r * Math.cos(w)).toFixed(1) + ' ' + (57 + r * Math.sin(w)).toFixed(1); }).join('') + 'Z"/>'
  ];
  function hell(hex) { const c = rgb(hex).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  S.hell = hell;
  S.kontrast = function (a, b) { const x = hell(a), y = hell(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  S.schriftAuf = function (farbe) { return hell(farbe) > 0.208 ? S.TINTE : '#ffffff'; };
  function strichcode(aromen, x, y, b, h) {
    const ids = Object.keys(aromen).sort(function (k, l) { return POS[k] - POS[l]; }), summe = ids.reduce(function (t, k) { return t + aromen[k] + 0.8; }, -0.8), e = Math.min(7, b / summe);
    let s = '', lauf = x + (b - summe * e) / 2;
    ids.forEach(function (k) { s += '<rect x="' + lauf.toFixed(1) + '" y="' + y + '" width="' + (aromen[k] * e).toFixed(1) + '" height="' + h + '" fill="' + S.FAMILIEN[S.AROMEN[k].familie].farbe + '"/>'; lauf += (aromen[k] + 0.8) * e; });
    return s;
  }
  function farben(f) { return '--c:' + f + ';--d:' + ton(f, hell(f) < 0.03 ? -0.5 : -0.3) + ';--h:' + ton(f, hell(f) < 0.03 ? 0.38 : 0.48); }
  S.motivBild = function (motiv, farbe, klasse) { return '<svg class="motiv ' + (klasse || '') + '" viewBox="0 0 100 100" aria-hidden="true" style="' + farben(farbe) + '"><use href="#motiv-' + motiv + '"/></svg>'; };

  /* x = Gewürz oder Mischung, null = unbedruckte Tüte. geheim lässt den Strichcode weg, er verriete die Lösung der Riechprobe. */
  S.tuete = function (x, klasse, geheim) {
    const klein = klasse === 'klein', kopf = '<svg class="tuete ' + (klasse || '') + '" viewBox="0 0 100 ' + (klein ? 100 : 130) + '" aria-hidden="true"';
    if (!x) return kopf + '><path d="' + (klein ? 'M0 0H100V100H0Z' : UMRISS) + '" fill="#e9e3ee"/>' + (klein ? '' : '<path d="M0 17H100" stroke="#c9bfd2" stroke-width="2" stroke-dasharray="5 4"/>') + '<text x="50" y="' + (klein ? 74 : 88) + '" text-anchor="middle" class="tuete-frage">?</text></svg>';
    const ort = x.mischung ? 'HAUS' : x.regionen[0], o = S.PAPIER[ort], blass = hell(x.farbe) > 0.56;
    const motiv = function (gr, ox, oy) { return '<use href="#motiv-' + S.motiv(x) + '" x="' + ox + '" y="' + oy + '" width="' + gr + '" height="' + gr + '"/>'; };
    const stil = ' style="' + farben(x.farbe) + '">';
    if (klein) return kopf + stil + '<rect width="100" height="100" fill="' + (blass ? o.p : ort === 'HAUS' ? '#f3d9e6' : o.q) + '"/>' + motiv(88, 6, 6) + '</svg>';
    const klasseP = x.mischung ? 2 : x.preis > 14 ? 2 : x.preis > 7 ? 1 : 0;
    return kopf + stil + '<path d="' + UMRISS + '" fill="url(#papier-' + ort + ')"/><g fill="' + (blass ? o.p : '#fff') + '" stroke="' + (blass ? '#fff' : o.p) + '" stroke-width="3">' + ETIKETT[klasseP] + '</g>' + motiv(70, 15, 22) +
      '<path d="M0 103H100V119H0Z" fill="#fff"/>' + (geheim ? '' : strichcode(x.aromen, 6, 105.5, 88, 11)) + '</svg>';
  };

  /* Pfanne mit Gericht, Gewürze werden sichtbar darübergestreut */
  S.malePfanne = function (leinwand, gericht, zutaten) {
    const g = leinwand.width, c = leinwand.getContext('2d'), m = g / 2, innen = m * 0.86;
    c.clearRect(0, 0, g, g);
    c.fillStyle = S.TINTE; c.beginPath(); c.arc(m, m, m * 0.98, 0, 7); c.fill();
    c.save(); c.beginPath(); c.arc(m, m, innen, 0, 7); c.clip();
    c.fillStyle = gericht.farbe; c.fillRect(0, 0, g, g);
    const r = saat(gericht.id);
    for (let i = 0; i < 46; i++) { // Stücke der Grundzutaten
      const w = r() * 6.283, d = Math.sqrt(r()) * innen;
      c.fillStyle = ton(gericht.farbe, r() * 0.5 - 0.27, 0.6);
      c.beginPath(); c.ellipse(m + Math.cos(w) * d, m + Math.sin(w) * d, m * (0.06 + r() * 0.11), m * (0.04 + r() * 0.07), r() * 3, 0, 7); c.fill();
    }
    zutaten.forEach(function (x) { streue(c, x.teil, x.farbe, m, innen * 0.9, saat(x.id), Math.min(0.5, 0.2 + 0.6 / (zutaten.length + 1))); });
    c.fillStyle = 'rgba(29,19,38,.22)'; c.beginPath(); c.arc(m, m, innen, 0, 7); c.arc(m + innen * 0.07, m + innen * 0.07, innen, 0, 7, true); c.fill(); // Schatten des Rands
    c.restore();
  };

  /* ---------- Aromaprofil im Stil eines Gaschromatogramms ---------- */

  const flucht = Object.values(S.AROMEN).filter(function (a) { return a.ri; }).sort(function (a, b) { return a.ri - b.ri; });
  const fest = Object.values(S.AROMEN).filter(function (a) { return !a.ri; });
  const POS = {}; // halb Retentionsindex, halb Rang: hält die Reihenfolge und entzerrt dichte Stellen
  flucht.forEach(function (a, i) { POS[a.id] = 0.03 + 0.74 * (0.45 * (a.ri - 650) / 1350 + 0.55 * i / (flucht.length - 1)); });
  fest.forEach(function (a, i) { POS[a.id] = 0.83 + 0.15 * i / (fest.length - 1); });

  /* Ein Zacken mit Licht- und Schattenseite */
  function spitze(x, y0, h, b, farbe) {
    const o = (y0 - h).toFixed(1);
    return '<path d="M' + (x - b).toFixed(1) + ' ' + y0 + 'L' + x.toFixed(1) + ' ' + o + 'L' + (x + b).toFixed(1) + ' ' + y0 + 'Z" fill="' + farbe + '"/><path d="M' + x.toFixed(1) + ' ' + o + 'L' + (x + b).toFixed(1) + ' ' + y0 + 'H' + x.toFixed(1) + 'Z" fill="' + ton(farbe, -0.32) + '"/>';
  }

  /* oben: Profil, optional unten gespiegelt ein zweites. Gemeinsame Aromen sind verbunden. */
  S.profilbild = function (oben, o) {
    o = o || {};
    const B = o.breite || 640, unten = o.unten, beschriftet = o.namen !== false;
    const H = o.hoehe || (unten ? 270 : 190), kopf = beschriftet ? 58 : 6, fuss = unten ? kopf : (beschriftet ? 20 : 2);
    const y0 = unten ? H / 2 : H - fuss, hoch = y0 - kopf;
    const b = Math.max(7, B * 0.0165);
    let s = '<svg class="profil" viewBox="0 0 ' + B + ' ' + H + '" role="img" aria-label="' + (o.titel || 'Aromaprofil') + '">';
    s += '<rect x="' + B * 0.805 + '" y="' + (unten ? 0 : kopf - 6) + '" width="' + B * 0.19 + '" height="' + (unten ? H : hoch + 6) + '" class="profil-zunge"/>';
    function reihe(profil, richtung) {
      const ids = Object.keys(profil).sort(function (x, y) { return POS[x] - POS[y]; });
      if (!ids.length) return '';
      const max = Math.max.apply(null, ids.map(function (k) { return profil[k]; }));
      let t = '', namen = '', belegt = [-99, -99, -99];
      ids.forEach(function (k) {
        const a = S.AROMEN[k], x = POS[k] * B, h = hoch * Math.max(0.06, profil[k] / max), farbe = S.FAMILIEN[a.familie].farbe;
        const geteilt = unten && oben[k] && unten[k];
        t += '<g' + (richtung < 0 ? ' transform="translate(0 ' + 2 * y0 + ') scale(1 -1)"' : '') + (geteilt || !unten ? '' : ' opacity=".45"') + '>' + spitze(x, y0, h, b, farbe) + '</g>';
        if (geteilt && richtung > 0) t += '<circle cx="' + x + '" cy="' + y0 + '" r="5.5" fill="#fff" stroke="' + S.TINTE + '" stroke-width="3"/>';
        const wichtig = unten ? (geteilt || profil[k] / max > 0.75) : profil[k] / max > (ids.length > 9 ? 0.45 : 0.3);
        if (beschriftet && wichtig) {
          const name = a.name.replace(/ \(.*| und .*/, ''), breite = name.length * 7.5 + 10;
          let links = Math.min(B - breite - 2, Math.max(2, x - breite / 2));
          for (let z = 0; z < 3; z++) {
            if (links > belegt[z]) {
              belegt[z] = links + breite;
              const ty = richtung > 0 ? kopf - 9 - z * 17 : H - kopf + 19 + z * 17;
              const spitzeY = richtung > 0 ? y0 - h : y0 + h;
              if (Math.abs(spitzeY - ty) > 16) t += '<line x1="' + x + '" x2="' + x + '" y1="' + (ty + (richtung > 0 ? 4 : -11)) + '" y2="' + (spitzeY - richtung * 3) + '" class="profil-faden"/>';
              namen += '<text x="' + (links + breite / 2) + '" y="' + ty + '" class="profil-name" text-anchor="middle">' + name + '</text>';
              break;
            }
          }
        }
      });
      return t + namen;
    }
    s += '<line x1="0" x2="' + B + '" y1="' + y0 + '" y2="' + y0 + '" class="profil-achse"/>';
    s += reihe(oben, 1) + (unten ? reihe(unten, -1) : '');
    if (beschriftet && !unten) s += '<text x="4" y="' + (H - 5) + '" class="profil-text">leicht flüchtig</text><text x="' + B * 0.795 + '" y="' + (H - 5) + '" text-anchor="end" class="profil-text">schwer flüchtig</text><text x="' + B * 0.9 + '" y="' + (H - 5) + '" text-anchor="middle" class="profil-text">' + (B < 480 ? 'Zunge' : 'auf der Zunge') + '</text>';
    return s + '</svg>';
  };

  /* ---------- Weltkarte (vereinfachte Küstenlinien, Equal-Earth-Projektion) ---------- */

  const LAND = `
-168 65.5 -166 68.5 -156 71.2 -141 69.7 -128 70.3 -115 68 -108 68 -96 67.5 -94 71.5 -88 68 -82 69.5 -81.5 67 -86 66 -93 62 -94.5 59 -92 57 -82.5 55.2 -82 52.5 -79.5 51.5 -79 54.5 -76.5 57 -78 61 -73.5 62.3 -69.5 61 -65 60 -61 56 -56 52.5 -60 50 -66 50 -64.5 48.5 -61 46 -65.5 43.5 -70 43.7 -70 41.7 -74 40.5 -76 37 -75.5 35.2 -81 31.5 -80 26.8 -80.5 25.2 -82 27 -84 30 -89.5 29.3 -94 29.5 -97.3 27.5 -97.8 22.5 -95 18.5 -91 18.7 -90.3 21.2 -87 21.5 -88.5 16 -83.2 15 -83.7 11 -81.5 9 -79.5 9.5 -77.3 8.5 -80 7.3 -83 8.3 -85.8 10.5 -87.5 13 -92 14.5 -95 16 -99 16.7 -105 20 -105.5 22.5 -109.5 26 -112.8 30 -114.7 31.7 -112.5 28 -109.5 23.2 -112 25 -115 29 -117.2 32.6 -120.6 34.5 -124.2 40.3 -124 46 -123 49 -127.5 51 -130.5 54.8 -135 58.5 -140 60 -148 60.3 -152 59 -158 56.5 -163 54.8 -158 58.5 -162 59 -165.5 61.5 -161 64.5
-45 60 -52 65 -54 70 -68 76 -60 82 -30 83.3 -20 79 -22 71 -33 68 -40 65
-65 62 -78 64.5 -73 68 -80 73.5 -70 71 -62 67
-115 69.5 -105 69 -102 72 -116 73.3
-80 76.5 -90 77 -92 81 -70 83 -65 80.5 -78 78
-59 47.6 -53 46.8 -55.5 51.5
-84.8 21.9 -82 23.1 -77 21.7 -74.2 20.2 -77.5 19.9 -78.5 21.3
-74.4 18.4 -72.8 19.9 -69.8 19.6 -68.4 18.5 -71.5 17.8
-78.3 18.4 -76.2 18.1 -77.3 17.8
-67.2 18.4 -65.7 18.4 -66.4 17.9
-77.3 8.5 -75 10.8 -71.8 12.3 -71.5 11 -68 11.5 -62 10.6 -57 6 -51.5 4.3 -50 0.5 -48 -1 -44 -2.5 -39 -3 -35.2 -5.5 -35 -8.5 -39 -13 -39.2 -18 -41 -22 -45 -23.5 -48.5 -26.5 -50 -30 -53.5 -34 -58 -34.3 -57 -36.5 -58 -38.3 -62.2 -39 -65 -41 -63.7 -42.6 -67.5 -46 -65.8 -47.8 -69 -51 -68.3 -53 -65.2 -54.7 -70 -55.3 -74 -52 -75.5 -48 -73 -42 -73.5 -37 -71.5 -32 -70.3 -25 -70.3 -18.4 -76 -14 -79.5 -7.5 -81.2 -5 -80 -2.5 -80 0.5 -77.5 3.5 -77.5 7
-5.8 35.8 -2 35.1 3 36.9 10 37.3 11 35 10.2 34 15 32.3 19.5 30.4 20 32.7 23 32.6 29 30.9 32.3 31.2 32.5 30 34 27 37 21.5 38.5 18 43 12.5 43.3 11.5 47 11.2 51.2 11.9 50 8 47.5 4 43 -0.5 39.7 -4 39 -7 40.6 -11 40.5 -15 35 -20 35.5 -24 32.8 -26.5 32 -29 28 -33 22 -34.2 18.4 -34.2 17.8 -31.5 15 -26.5 11.8 -17.5 13.6 -12 12.3 -6 9 -1 9.6 3.5 8.5 4.6 5 5.9 1 6 -4 5.2 -7.8 4.4 -13 8.5 -16.7 12.5 -17.4 14.8 -16.3 19.5 -17 21.5 -13 27.7 -9.7 30 -9.2 32.3 -6.2 35
49.3 -12 50.4 -15.5 47.5 -24.8 44 -25 43.3 -22 44.5 -16.3
-9 37 -9.4 38.8 -8.8 43.2 -1.8 43.4 -1.2 46 -4.7 48.4 -1.5 48.7 -1.8 49.7 1.6 50.9 4.5 52.5 8.5 53.6 8.2 57 10.5 57.7 10.8 56.2 10 54.5 14 54 18.5 54.7 21 55.3 21.5 57.5 24.3 57.2 23.5 59.2 30 59.9 22.5 60.2 21.3 61.5 25.3 65 22 65.7 17.3 62 18.9 60 16.5 57 14.3 55.5 12.8 55.6 11.2 59 8 58 5.3 59 5 61.8 10 64 14.5 68 20 70 26 71 31 70.3 41 67.5 40.5 66.3 33.5 66.7 37 64 40 64.6 44 66 44 68.4 54 68.3 60 69 68 68.5 67 72 80 73.5 87 75 104 77.6 113 74 128 72 140 72.5 160 69.7 171 70 179.9 68.8 179.9 65 177 62.5 170 60 163.5 59.5 162.5 56 157 51.2 155.8 56.8 163 61.5 155 59.2 143 59.3 135.5 54.7 141 53 140 48.5 135 43.5 130.8 42.4 127.6 39.7 129.4 36.5 129 35.2 126.4 34.5 126.7 37.7 125 39.6 121.5 39 122 40.7 118 39 119 37.2 122.5 37 119.3 35 121.8 31.5 121.5 28.5 118 24.5 114 22.3 110.3 21 108.2 21.6 105.8 19 109 14.5 109.2 11.8 105 8.7 104.8 10.4 102.5 12 100.9 13.4 99.3 10 100.3 7.5 103.3 4.5 104.2 1.4 101.3 2.9 100.3 5.8 98.4 8.2 98.7 13 97.5 16.5 94.3 16 94 19 91.8 22.5 88 21.7 86.8 20.5 82.3 16.7 80.2 15.5 79.9 10.3 77.6 8.1 76 11.5 73.5 16 72.7 21 69 22.3 67 24.8 61.6 25.2 57.2 26.9 54 26.6 50.5 30 48 30 50 26.5 51.6 24.2 54.2 24.1 56.3 26.2 56.6 24.5 59.8 22.5 57.8 19 55 17 52 15.6 45 12.8 43.3 12.8 42.6 16.5 39 21.3 37 25 34.9 29.5 34.3 27.8 32.6 29.9 32.4 31.2 34.3 31.3 35.9 35.5 36 36.8 32.5 36.1 30.5 36.6 27.4 36.9 26.2 39.2 29 41 33.3 42 38 41 41.5 41.5 39 44 37.5 46.8 35 46.2 33.5 44.5 32.5 46.1 30.7 46.3 28 43.3 28.5 41.6 26 40.8 23 40.4 24 38 22.8 36.5 21.2 37.5 19.4 41.5 15 44.3 13.7 45.6 12.3 45.2 13.7 43.5 16 41.9 18.5 40.2 17 40.4 17 39 15.7 38 15.7 40 12.3 41.8 10.3 43.6 8.8 44.4 5 43.3 3.1 42.8 3.2 41.8 0 40 -0.2 38.7 -2 36.8 -5.5 36.1
-5.2 50 1.4 51.2 1.7 52.7 0 53.5 -2 56 -1.8 57.5 -3 58.6 -5 58.6 -6 56.5 -3 54.5 -4.5 53.2 -5 51.8 -3 51.4
-10 51.6 -6.2 52.2 -5.8 54.5 -8 55.3 -10 54.2
-22.5 63.9 -18.5 63.4 -14 64.8 -16 66.4 -22 66.4 -24 65.5
12 78 17 76.7 22 78.5 26 80 12 79.8
52 71 57 70.7 61 75 68 76.7 56 74
12.4 38 15.6 38.3 15.1 36.7
8.2 39 9.7 39.2 9.5 41.2 8.3 40.8
23.6 35.4 26.2 35.2 24.8 34.9
32.3 34.8 34.5 35.6 33.6 34.8
79.9 9.7 81.8 7.5 80.6 6 79.8 8
95.3 5.6 98 4.5 103.5 0 106 -3 105.8 -5.8 102.3 -4 98.7 1.5
105.3 -6.7 108.5 -6.7 112.7 -7 114.5 -8.4 110 -8.1
109 1.5 111.5 2.5 115 5 117 7 119 5 117.7 1 116.4 -3.8 114 -3.5 110.2 -2.9
119.5 0.5 123 0.9 125 1.5 121 0.3 123.3 -0.9 121.8 -2 123 -4.5 121 -3 120.4 -5.5 119.5 -5.3 119 -3
131 -0.8 134 -0.9 138 -1.8 144.5 -3.9 147.8 -6.2 150.8 -10.3 147 -9.4 143.5 -8.6 141 -9.1 138 -8.3 137.8 -5.4 133 -4 132 -2.8
120.3 16 120.8 18.5 122.2 18.4 121.6 15.8 124 12.8 120.7 13.9
122 7.2 125.4 5.7 126.4 7.5 125.6 9.7 123.5 8.5
127.6 0 128 2 128.6 0.8
128 -3 130.7 -3.1 130 -3.7
119 -8.4 123 -8.4 122.5 -8.9 119.2 -8.9
123.6 -10.2 127 -8.4 126 -9.2
131 34.2 133 35.5 137 36.8 140 39.5 141 41.4 141.9 39.2 140.8 35.7 137 34.6 135.5 33.6
130 33.5 131.8 33.4 131.3 31.4 130.2 31.3
140.2 41.6 141.8 45.4 145.3 43.5 143.2 42
142 46 143.3 49.3 143 54 142 52
120.1 23 121.6 25.2 121 22
108.8 19.2 110.6 20 110 18.4
114 -22 114 -26 115.7 -32 115 -34.3 118 -35 123.5 -34 131 -31.5 135.5 -34.8 138 -33 138.2 -35.5 140.5 -38 146.3 -39 150 -37.3 153.3 -31 153 -25.3 149 -20.5 146 -19 145.3 -15 142.5 -10.8 141.5 -14 140.8 -17.5 136 -15.3 136.8 -12.2 132.5 -11.3 130 -13.5 129 -15 126 -14 122.2 -17.8 118 -20.3
144.8 -40.8 148.3 -40.9 147 -43.6
172.8 -34.5 175.5 -36.5 178.4 -37.7 175.3 -41.6 174 -39.2 174.7 -37
172.7 -40.6 174.2 -41.7 171 -45.8 168.5 -46.6 166.5 -45.9 171 -42.5`;
  const SEE = '47 45 51 47 53 45 51 44.5 53.5 42 52.8 40 53.9 37 50 37.4 49 40 47.5 43';

  function projektion(lon, lat) {
    const l = lon * Math.PI / 180, t = Math.asin(Math.sqrt(3) / 2 * Math.sin(lat * Math.PI / 180)), t2 = t * t, t6 = t2 * t2 * t2;
    const x = 2 * Math.sqrt(3) * l * Math.cos(t) / (3 * (9 * 0.003796 * t6 * t2 + 7 * 0.000893 * t6 + 3 * -0.081106 * t2 + 1.340264));
    const y = t * (0.003796 * t6 * t2 + 0.000893 * t6 - 0.081106 * t2 + 1.340264);
    return [500 + x * 184, 236 - y * 184];
  }
  S.projektion = projektion;
  function kueste(zeile) {
    const n = zeile.trim().split(' ').map(Number), p = [];
    for (let i = 0; i < n.length; i += 2) p.push(projektion(n[i], n[i + 1]));
    const f = function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); };
    const mitte = function (a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    let s = 'M' + f(mitte(p[p.length - 1], p[0]));
    p.forEach(function (q, i) { s += 'Q' + f(q) + ' ' + f(mitte(q, p[(i + 1) % p.length])); });
    return s + 'Z';
  }
  S.landpfad = LAND.trim().split('\n').map(kueste).join('');
  S.seepfad = kueste(SEE);
  S.flugbogen = function (a, b) {
    const p = projektion(S.REGIONEN[a].lon, S.REGIONEN[a].lat), q = projektion(S.REGIONEN[b].lon, S.REGIONEN[b].lat);
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'Q' + ((p[0] + q[0]) / 2).toFixed(1) + ' ' + (Math.min(p[1], q[1]) - d * 0.18 + Math.abs(p[1] - q[1]) * 0.25).toFixed(1) + ' ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
  };
})(globalThis.Spicele);
