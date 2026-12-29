/* Spicele – Spiellogik ohne Oberfläche.
 * Alle Funktionen arbeiten auf einem einfachen Zustandsobjekt `z`, das sich als JSON speichern lässt.
 * Aktionen geben { ok: true, ... } oder { ok: false, grund: '...' } zurück.
 */
(function (S) {
  'use strict';

  const G = S.GEWUERZE, A = S.AROMEN, R = S.REGIONEN, D = S.GERICHTE, M = S.MISCHUNGEN;

  const REGELN = {
    startgeld: 150,
    kraftProTag: 6,
    beeteStart: 4,
    beeteMax: 12,
    feldpacht: 120,
    haeuser: { m: 220, t: 480, g: 220 },
    gaertner: 300,
    teller: 6,
    sattTage: 5,
    haendlerMaxGewuerz: 6,
    haendlerMaxMischung: 5,
    aufschlagEinkauf: 1.6,
    restaurantBasis: 600,
    restaurantStufen: [
      null,
      { name: 'Garküche', gaeste: 6, karte: 2, fix: 8, ausbau: 0 },
      { name: 'Bistro', gaeste: 10, karte: 3, fix: 18, ausbau: 550 },
      { name: 'Restaurant', gaeste: 16, karte: 4, fix: 35, ausbau: 1300 },
      { name: 'Gourmetlokal', gaeste: 24, karte: 5, fix: 60, ausbau: 2800 },
      { name: 'Sternehaus', gaeste: 34, karte: 6, fix: 95, ausbau: 5500 }
    ],
    lieferTage: 4
  };
  S.REGELN = REGELN;

  S.RAENGE = [
    [0, 'Küchenhilfe'], [15, 'Gewürzlehre'], [45, 'Würzkunst'], [90, 'Kontorleitung'],
    [160, 'Aromakunde'], [260, 'Gewürzmeisterschaft'], [400, 'Nase von Weltrang'], [600, 'Legende der Gewürzroute']
  ];

  /* ---------- Hilfen ---------- */

  function zufall(z) { // mulberry32, im Spielstand gespeichert und damit reproduzierbar
    z.saat = (z.saat + 0x6D2B79F5) | 0;
    let t = z.saat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function ganz(z, von, bis) { return von + Math.floor(zufall(z) * (bis - von + 1)); }
  function nein(grund) { return { ok: false, grund: grund }; }
  function gewichtet(z, liste, gewicht) {
    let summe = 0;
    const g = liste.map(function (x) { const w = gewicht(x); summe += w; return w; });
    let r = zufall(z) * summe;
    for (let i = 0; i < liste.length; i++) { r -= g[i]; if (r <= 0) return liste[i]; }
    return liste[liste.length - 1];
  }
  function addiere(topf, id, n) {
    topf[id] = (topf[id] || 0) + n;
    if (topf[id] <= 0) delete topf[id];
  }
  function chronik(z, text) {
    z.chronik.unshift({ tag: z.tag, text: text });
    if (z.chronik.length > 60) z.chronik.length = 60;
  }
  function verdiene(z, betrag) { z.geld += betrag; if (betrag > 0) z.stat.verdient += betrag; }

  const BOGEN = Math.PI / 180;
  S.entfernung = function (a, b) {
    const p = R[a], q = R[b];
    const dLat = (q.lat - p.lat) * BOGEN, dLon = (q.lon - p.lon) * BOGEN;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(p.lat * BOGEN) * Math.cos(q.lat * BOGEN) * Math.sin(dLon / 2) ** 2;
    return Math.round(12742 * Math.asin(Math.sqrt(h)));
  };
  S.reise = function (a, b) {
    const km = S.entfernung(a, b);
    return { km: km, kosten: Math.round(18 + km * 0.042), tage: km < 2500 ? 1 : km < 7500 ? 2 : 3 };
  };

  S.vonRegion = {};
  Object.keys(R).forEach(function (r) {
    S.vonRegion[r] = Object.values(G).filter(function (g) { return g.regionen.includes(r); }).map(function (g) { return g.id; });
  });
  /* Jedes Gewürz liegt in seiner Region fest an einem der drei Fundorte. */
  S.fundort = function (r, id) { return S.vonRegion[r].indexOf(id) % 3; };

  /* ---------- Aromachemie ---------- */

  /* Normiertes Profil: Summe aller Aromen = 1 */
  function normiere(aromen) {
    let s = 0; const n = {};
    Object.keys(aromen).forEach(function (k) { s += aromen[k]; });
    Object.keys(aromen).forEach(function (k) { n[k] = aromen[k] / s; });
    return n;
  }
  S.normiere = normiere;

  /* Überlappung zweier Profile, 0 = nichts gemeinsam, 1 = gleich */
  S.aehnlichkeit = function (a, b) {
    const p = normiere(a), q = normiere(b);
    let s = 0;
    Object.keys(p).forEach(function (k) { if (q[k]) s += Math.min(p[k], q[k]); });
    return s;
  };
  S.gemeinsam = function (a, b) {
    return Object.keys(a).filter(function (k) { return b[k]; })
      .sort(function (x, y) { return (a[y] * b[y]) - (a[x] * b[x]); });
  };
  S.familienAnteile = function (aromen) {
    const n = normiere(aromen), f = {};
    Object.keys(n).forEach(function (k) { const fam = A[k].familie; f[fam] = (f[fam] || 0) + n[k]; });
    return f;
  };

  S.istMischung = function (id) { return id.indexOf('m:') === 0; };
  S.mischung = function (z, id) { return z.mischungen.find(function (m) { return 'm:' + m.id === id; }); };
  /* Einheitlicher Zugriff auf Gewürz oder eigene Mischung */
  S.zutat = function (z, id) {
    if (!S.istMischung(id)) return G[id] || (id === 'silphion' ? S.SILPHION : null);
    const m = S.mischung(z, id);
    if (!m) return null;
    return { id: id, name: m.name, aromen: S.summe(m.teile), farbe: m.farbe, teil: 'pulver', preis: m.wert, mischung: m };
  };
  S.summe = function (teile) {
    const s = {};
    Object.keys(teile).forEach(function (id) {
      const n = normiere((G[id] || S.SILPHION).aromen);
      Object.keys(n).forEach(function (k) { s[k] = (s[k] || 0) + n[k] * teile[id]; });
    });
    return s;
  };

  /* Bewertet eine Kombination nach dem Foodpairing-Prinzip.
   * zutaten: [{ aromen, menge }], basis: Aromen der Grundzutaten oder null */
  S.bewerte = function (zutaten, basis) {
    const alle = zutaten.map(function (x) { return { p: normiere(x.aromen), menge: x.menge || 1, name: x.name }; });
    const partner = basis ? alle.concat([{ p: normiere(basis), menge: 1.5, basis: true }]) : alle;
    if (!alle.length) return { synergie: 0, kontrast: 0, note: 0, bruecken: [], kontraste: [], familien: {} };

    let summe = 0, gewicht = 0;
    const teilt = {};
    alle.forEach(function (a) {
      let offen = 1;
      partner.forEach(function (b) {
        if (a === b) return;
        let u = 0;
        Object.keys(a.p).forEach(function (k) {
          if (!b.p[k]) return;
          const m = Math.min(a.p[k], b.p[k]);
          u += m;
          if (!teilt[k]) teilt[k] = { id: k, staerke: 0, namen: [] };
          teilt[k].staerke += m;
          [a, b].forEach(function (x) {
            const n = x.basis ? 'Grundzutaten' : x.name;
            if (!teilt[k].namen.includes(n)) teilt[k].namen.push(n);
          });
        });
        offen *= 1 - Math.min(0.95, u * 1.7);
      });
      const w = Math.sqrt(a.menge);
      summe += (1 - offen) * w; gewicht += w;
    });
    const synergie = summe / gewicht;

    const gesamt = {};
    partner.forEach(function (a) {
      Object.keys(a.p).forEach(function (k) { gesamt[k] = (gesamt[k] || 0) + a.p[k] * a.menge; });
    });
    const familien = S.familienAnteile(gesamt);
    const kontraste = S.KONTRASTE.filter(function (k) { return familien[k[0]] >= 0.07 && familien[k[1]] >= 0.07; });
    const spitze = Math.max.apply(null, Object.values(familien));
    const kontrast = 0.7 * Math.min(1, kontraste.length / 6) + 0.3 * (1 - Math.max(0, (spitze - 0.35) / 0.65));

    return {
      synergie: synergie, kontrast: kontrast,
      note: Math.round(100 * (0.6 * synergie + 0.4 * kontrast)),
      bruecken: Object.values(teilt).sort(function (x, y) { return y.staerke - x.staerke; }),
      kontraste: kontraste, familien: familien, profil: gesamt
    };
  };

  /* Beste Partner eines Gewürzes: "synergie" = teilt Leitaromen, "kontrast" = ergänzende Familien */
  S.partner = function (id, anzahl) {
    const g = G[id] || S.SILPHION;
    const liste = Object.values(G).filter(function (x) { return x.id !== g.id && x.latein !== g.latein; });
    const eigen = S.familienAnteile(g.aromen);
    const synergie = liste.map(function (x) {
      return { id: x.id, wert: S.aehnlichkeit(g.aromen, x.aromen), teilt: S.gemeinsam(g.aromen, x.aromen) };
    }).filter(function (x) { return x.wert > 0; }).sort(function (a, b) { return b.wert - a.wert; }).slice(0, anzahl);
    const gerichte = {};
    Object.values(D).forEach(function (d) {
      if (d.klassisch.includes(id)) d.klassisch.forEach(function (k) { gerichte[k] = (gerichte[k] || 0) + 1; });
    });
    Object.values(M).forEach(function (m) {
      const alle = m.kern.concat(m.extra);
      if (alle.includes(id)) alle.forEach(function (k) { gerichte[k] = (gerichte[k] || 0) + 1; });
    });
    const kontrast = liste.map(function (x) {
      const f = S.familienAnteile(x.aromen);
      let w = 0, grund = null, best = 0;
      S.KONTRASTE.forEach(function (k) {
        const a = Math.min(eigen[k[0]] || 0, f[k[1]] || 0), b = Math.min(eigen[k[1]] || 0, f[k[0]] || 0);
        const v = Math.max(a, b);
        w += v; if (v > best) { best = v; grund = k; }
      });
      return { id: x.id, wert: w * (1 + 0.35 * (gerichte[x.id] || 0)), grund: grund };
    }).filter(function (x) { return x.grund; }).sort(function (a, b) { return b.wert - a.wert; }).slice(0, anzahl);
    return { synergie: synergie, kontrast: kontrast };
  };

  /* Wie bekannt ein Gewürz ist, messen wir daran, in wie vielen Gerichten und Mischungen es steckt. */
  const BEKANNT = {};
  Object.values(D).forEach(function (d) { d.klassisch.forEach(function (k) { BEKANNT[k] = (BEKANNT[k] || 0) + 1; }); });
  Object.values(M).forEach(function (m) {
    m.kern.forEach(function (k) { BEKANNT[k] = (BEKANNT[k] || 0) + 1; });
    m.extra.forEach(function (k) { BEKANNT[k] = (BEKANNT[k] || 0) + 0.5; });
  });
  /* Träger eines Leitaromas, die bekanntesten und stärksten zuerst */
  S.traeger = function (mol) {
    const rang = function (g) { return g.aromen[mol] + Math.min(1.8, (BEKANNT[g.id] || 0) / 5) + S.normiere(g.aromen)[mol] / 2; };
    return Object.values(G).filter(function (g) { return g.aromen[mol]; }).sort(function (a, b) { return rang(b) - rang(a); });
  };
  const HOECHST = {};
  Object.values(G).forEach(function (g) {
    Object.keys(g.aromen).forEach(function (k) { HOECHST[k] = Math.max(HOECHST[k] || 0, g.aromen[k]); });
  });
  /* Ein Leitaroma gilt als entschlüsselt, sobald ein prägender Träger entdeckt ist. */
  S.aromaBekannt = function (z, mol) {
    const grenze = Math.min(2, HOECHST[mol]);
    return Object.keys(z.entdeckt).some(function (id) { return G[id] && (G[id].aromen[mol] || 0) >= grenze; });
  };
  S.aromenBekannt = function (z) { return Object.keys(A).filter(function (k) { return S.aromaBekannt(z, k); }).length; };

  /* ---------- Neues Spiel ---------- */

  S.neuesSpiel = function (saat) {
    const z = {
      v: 1, saat: (saat === undefined ? Date.now() : saat) | 0, tag: 1, geld: REGELN.startgeld, ort: S.HEIMAT,
      kraft: REGELN.kraftProTag, ruf: 0,
      entdeckt: {}, vorrat: {}, samen: {},
      gaerten: {}, haendler: {}, gerichte: {}, satt: {},
      mischungen: [], naechsteMischung: 1, traditionen: {},
      restaurants: {}, ziele: {}, besucht: { HH: 1 }, chronik: [], riech: null,
      stat: { verdient: 0, verkauft: 0, km: 0, geerntet: 0, richtig: 0, falsch: 0 }
    };
    z.gaerten[S.HEIMAT] = neuerGarten();
    ['petersilie', 'schnittlauch', 'zwiebel', 'kuemmel', 'salz', 'schwarzer_pfeffer'].forEach(function (id) { z.entdeckt[id] = 1; });
    Object.assign(z.vorrat, { petersilie: 3, schnittlauch: 2, zwiebel: 3, kuemmel: 3, salz: 6, schwarzer_pfeffer: 2 });
    Object.assign(z.samen, { petersilie: 2, kuemmel: 2, schnittlauch: 1 });
    Object.keys(R).forEach(function (r) {
      z.haendler[r] = { hat: {} };
      Object.keys(G).forEach(function (id) {
        const lokal = G[id].regionen.includes(r);
        if (zufall(z) < (lokal ? 0.5 : 0.1)) z.haendler[r].hat[id] = z.tag + ganz(z, 2, 9);
      });
    });
    ['petersilie', 'kuemmel'].forEach(function (id) { delete z.haendler.HH.hat[id]; }); // Der erste Verkauf soll klappen.
    chronik(z, 'Du übernimmst einen kleinen Garten und ein Gewürzregal in Hamburg.');
    return z;
  };

  function neuerGarten() {
    const b = [];
    for (let i = 0; i < REGELN.beeteStart; i++) b.push(null);
    return { beete: b, haus: {}, gaertner: false };
  }

  /* ---------- Zeit ---------- */

  function haendlerTag(z) {
    Object.keys(R).forEach(function (r) {
      const hat = z.haendler[r].hat;
      Object.keys(hat).forEach(function (id) { if (hat[id] <= z.tag) delete hat[id]; });
      Object.keys(G).forEach(function (id) {
        if (hat[id]) return;
        const lokal = G[id].regionen.includes(r);
        if (zufall(z) < (lokal ? 0.12 : 0.013)) hat[id] = z.tag + ganz(z, 4, 9);
      });
    });
  }

  function gaertnerTag(z, bericht) {
    Object.keys(z.gaerten).forEach(function (r) {
      const g = z.gaerten[r];
      if (!g.gaertner) return;
      g.beete.forEach(function (b, i) {
        if (!b || b.reif > z.tag) return;
        const id = b.g;
        const e = ernteBeet(z, r, i);
        bericht.push('Gärtnerei ' + R[r].stadt + ': ' + e.menge + ' × ' + G[id].name);
        if (!g.beete[i] && z.samen[id]) pflanzeBeet(z, r, i, id);
      });
    });
  }

  function restaurantTag(z, bericht) {
    Object.keys(z.restaurants).forEach(function (r) {
      const l = z.restaurants[r], stufe = REGELN.restaurantStufen[l.stufe];
      let ertrag = 0;
      l.fehlt = {};
      const jeGericht = l.karte.length ? stufe.gaeste * Math.min(1, 0.55 + 0.15 * l.karte.length) / l.karte.length : 0;
      l.karte.forEach(function (d) {
        const eintrag = z.gerichte[d];
        if ((l.liefer[d] || 0) <= z.tag) {
          const fehlend = eintrag.gewuerze.filter(function (id) { return !z.vorrat[id]; });
          if (fehlend.length) { l.fehlt[d] = fehlend; }
          else {
            eintrag.gewuerze.forEach(function (id) { addiere(z.vorrat, id, -1); });
            l.liefer[d] = z.tag + REGELN.lieferTage;
          }
        }
        const f = S.restaurantFaktor(z, r, d) * (l.fehlt[d] ? 0.3 : 1);
        ertrag += jeGericht * (D[d].preis - D[d].kosten) * f;
      });
      const rein = Math.round(ertrag - stufe.fix);
      l.letzter = rein; l.gesamt += rein;
      z.geld += rein; if (rein > 0) z.stat.verdient += rein;
      bericht.push(l.name + ': ' + (rein >= 0 ? '+' : '−') + Math.abs(rein) + ' €' + (Object.keys(l.fehlt).length ? ' (Gewürze fehlen)' : ''));
    });
    if (z.geld < 0) z.geld = 0;
  }

  function tagVorbei(z, bericht) {
    z.tag += 1;
    haendlerTag(z);
    gaertnerTag(z, bericht);
    restaurantTag(z, bericht);
    Object.keys(z.satt).forEach(function (k) { if (z.satt[k] <= z.tag) delete z.satt[k]; });
  }

  S.schlafe = function (z) {
    if (z.riech) return nein('Rate zuerst, was du gerade riechst.');
    const bericht = [];
    tagVorbei(z, bericht);
    z.kraft = REGELN.kraftProTag;
    return { ok: true, bericht: bericht };
  };

  /* ---------- Reisen ---------- */

  S.reiseNach = function (z, ziel) {
    if (!R[ziel]) return nein('Unbekanntes Ziel.');
    if (ziel === z.ort) return nein('Du bist schon dort.');
    if (z.riech) return nein('Rate zuerst, was du gerade riechst.');
    const r = S.reise(z.ort, ziel);
    if (z.geld < r.kosten) return nein('Dafür fehlen dir ' + (r.kosten - z.geld) + ' €.');
    z.geld -= r.kosten;
    z.stat.km += r.km;
    const bericht = [];
    for (let i = 0; i < r.tage; i++) tagVorbei(z, bericht);
    z.ort = ziel;
    z.kraft = REGELN.kraftProTag;
    const neu = !z.besucht[ziel];
    z.besucht[ziel] = (z.besucht[ziel] || 0) + 1;
    if (neu) { z.ruf += 3; chronik(z, 'Zum ersten Mal in ' + R[ziel].stadt + ' (' + R[ziel].name + ').'); }
    return { ok: true, neu: neu, bericht: bericht, reise: r };
  };

  /* ---------- Erkunden ---------- */

  S.offenAn = function (z, r, ort) {
    const hier = S.vonRegion[r].filter(function (id) { return S.fundort(r, id) === ort; });
    return { alle: hier, neu: hier.filter(function (id) { return !z.entdeckt[id]; }) };
  };

  S.erkunde = function (z, ort) {
    if (z.riech) return nein('Rate zuerst, was du gerade riechst.');
    if (z.kraft < 1) return nein('Du bist müde. Beende erst den Tag.');
    const o = S.offenAn(z, z.ort, ort);
    if (!o.alle.length) return nein('Hier wächst nichts.');
    z.kraft -= 1;
    const id = gewichtet(z, o.alle, function (x) {
      return (z.entdeckt[x] ? 1 : 7) / Math.sqrt(4 + G[x].preis);
    });
    if (z.entdeckt[id]) {
      const menge = G[id].preis > 20 ? 1 : ganz(z, 2, 3);
      const samen = G[id].wuchs && zufall(z) < 0.6 ? 1 : 0;
      addiere(z.vorrat, id, menge); if (samen) addiere(z.samen, id, samen);
      return { ok: true, art: 'fund', id: id, menge: menge, samen: samen };
    }
    /* Riechprobe: drei falsche Antworten, die chemisch deutlich anders riechen */
    const fremd = Object.keys(G).filter(function (x) { return x !== id && S.aehnlichkeit(G[id].aromen, G[x].aromen) < 0.2; });
    const nah = fremd.filter(function (x) { return G[x].regionen.includes(z.ort); });
    const optionen = [id];
    while (optionen.length < 4) {
      const topf = nah.length > 4 && zufall(z) < 0.6 ? nah : fremd;
      const x = topf[ganz(z, 0, topf.length - 1)];
      if (!optionen.includes(x)) optionen.push(x);
    }
    for (let i = optionen.length - 1; i > 0; i--) {
      const j = ganz(z, 0, i), t = optionen[i]; optionen[i] = optionen[j]; optionen[j] = t;
    }
    z.riech = { id: id, optionen: optionen, ort: ort };
    return { ok: true, art: 'riechprobe', riech: z.riech };
  };

  S.rate = function (z, antwort) {
    if (!z.riech) return nein('Gerade gibt es nichts zu raten.');
    const id = z.riech.id, g = G[id], richtig = antwort === id;
    z.riech = null;
    const teuer = g.preis > 20;
    const menge = richtig ? (teuer ? 2 : 4) : 1;
    const samen = g.wuchs ? (richtig ? 2 : 1) : 0;
    z.entdeckt[id] = z.tag;
    addiere(z.vorrat, id, menge); if (samen) addiere(z.samen, id, samen);
    if (richtig) { z.ruf += 2; z.stat.richtig += 1; } else { z.stat.falsch += 1; }
    chronik(z, g.name + ' entdeckt (' + R[z.ort].stadt + ').');
    let silphion = false;
    if (Object.keys(G).every(function (x) { return z.entdeckt[x]; }) && !z.entdeckt.silphion) {
      z.entdeckt.silphion = z.tag; addiere(z.vorrat, 'silphion', 3); silphion = true;
      chronik(z, 'Deine Bibliothek ist vollständig. Zwischen den Gläsern liegt ein Stängel Silphion.');
    }
    return { ok: true, richtig: richtig, id: id, menge: menge, samen: samen, silphion: silphion };
  };

  /* ---------- Garten ---------- */

  S.waechstIn = function (z, r, id) {
    const g = G[id];
    if (!g || !g.wuchs) return false;
    const garten = z.gaerten[r];
    return g.klima === R[r].klima || g.regionen.includes(r) || !!(garten && garten.haus[g.klima]);
  };
  function pflanzeBeet(z, r, i, id) {
    addiere(z.samen, id, -1);
    z.gaerten[r].beete[i] = { g: id, seit: z.tag, reif: z.tag + S.WUCHS[G[id].wuchs].tage };
  }
  function ernteBeet(z, r, i) {
    const garten = z.gaerten[r], b = garten.beete[i], w = S.WUCHS[G[b.g].wuchs];
    let menge = w.ertrag + ganz(z, -1, 1);
    if (G[b.g].preis > 20) menge = Math.ceil(menge / 2);
    let samen = 0;
    if (w.dauer) {
      garten.beete[i] = { g: b.g, seit: z.tag, reif: z.tag + Math.ceil(w.tage * 0.6), alt: true };
      if (zufall(z) < 0.3) samen = 1;
    } else {
      garten.beete[i] = null;
      samen = zufall(z) < 0.45 ? 2 : 1;
    }
    addiere(z.vorrat, b.g, menge); if (samen) addiere(z.samen, b.g, samen);
    z.stat.geerntet += menge;
    return { menge: menge, samen: samen, id: b.g };
  }

  S.pflanze = function (z, i, id) {
    const garten = z.gaerten[z.ort];
    if (!garten) return nein('Hier hast du kein Feld.');
    if (i < 0 || i >= garten.beete.length) return nein('Dieses Beet gibt es nicht.');
    if (garten.beete[i]) return nein('Das Beet ist belegt.');
    if (!z.samen[id]) return nein('Dafür hast du kein Saatgut.');
    if (!S.waechstIn(z, z.ort, id)) return nein(G[id].name + ' braucht hier ein passendes Glashaus.');
    pflanzeBeet(z, z.ort, i, id);
    return { ok: true, reif: garten.beete[i].reif };
  };
  S.ernte = function (z, i) {
    const garten = z.gaerten[z.ort];
    if (!garten || !garten.beete[i]) return nein('Hier gibt es nichts zu ernten.');
    if (garten.beete[i].reif > z.tag) return nein('Noch nicht reif.');
    return Object.assign({ ok: true }, ernteBeet(z, z.ort, i));
  };
  S.rode = function (z, i) {
    const garten = z.gaerten[z.ort];
    if (!garten || !garten.beete[i]) return nein('Das Beet ist leer.');
    garten.beete[i] = null;
    return { ok: true };
  };
  S.beetpreis = function (garten) { return Math.round(45 * Math.pow(1.35, garten.beete.length - REGELN.beeteStart) / 5) * 5; };

  S.kaufeGarten = function (z, was) {
    const garten = z.gaerten[z.ort];
    let preis;
    if (was === 'feld') {
      if (garten) return nein('Du hast hier schon ein Feld.');
      preis = REGELN.feldpacht;
    } else {
      if (!garten) return nein('Pachte zuerst ein Feld.');
      if (was === 'beet') {
        if (garten.beete.length >= REGELN.beeteMax) return nein('Mehr Platz gibt es nicht.');
        preis = S.beetpreis(garten);
      } else if (was === 'gaertner') {
        if (garten.gaertner) return nein('Hier arbeitet schon jemand für dich.');
        preis = REGELN.gaertner;
      } else if (REGELN.haeuser[was]) {
        if (garten.haus[was] || R[z.ort].klima === was) return nein('Das brauchst du hier nicht.');
        preis = REGELN.haeuser[was];
      } else return nein('Das gibt es nicht zu kaufen.');
    }
    if (z.geld < preis) return nein('Dafür fehlen dir ' + (preis - z.geld) + ' €.');
    z.geld -= preis;
    if (was === 'feld') z.gaerten[z.ort] = neuerGarten();
    else if (was === 'beet') garten.beete.push(null);
    else if (was === 'gaertner') garten.gaertner = true;
    else garten.haus[was] = true;
    return { ok: true, preis: preis };
  };

  /* ---------- Handel ---------- */

  /* Was der Händler je Portion zahlt: heimisch wenig, weit gereist viel. */
  S.ankauf = function (z, r, id) {
    const x = S.zutat(z, id);
    if (id === 'silphion') return x.preis;
    let faktor;
    if (x.mischung) {
      const t = x.mischung.tradition;
      faktor = t ? (M[t].region === r ? 0.9 : 1.15) : 1;
    } else if (x.regionen.includes(r)) faktor = 0.75;
    else {
      const km = Math.min.apply(null, x.regionen.map(function (y) { return S.entfernung(y, r); }));
      faktor = 1 + 0.9 * Math.min(1, km / 9000);
    }
    return Math.max(1, Math.round(x.preis * faktor));
  };
  S.verkaufspreis = function (z, r, id) { return Math.max(2, Math.ceil(S.ankauf(z, r, id) * REGELN.aufschlagEinkauf)); };
  S.saatpreis = function (id) { return Math.round(3 + G[id].preis * 1.4); };
  S.haendlerHat = function (z, r, id) { return !!z.haendler[r].hat[id]; };

  S.verkaufe = function (z, id, menge) {
    const x = S.zutat(z, id);
    if (!x || !z.vorrat[id]) return nein('Davon hast du nichts.');
    if (S.haendlerHat(z, z.ort, id)) return nein('Das hat der Händler selbst. Er kauft nur, was ihm fehlt.');
    const max = x.mischung ? REGELN.haendlerMaxMischung : REGELN.haendlerMaxGewuerz;
    const n = Math.min(menge || max, max, z.vorrat[id]);
    const erloes = n * S.ankauf(z, z.ort, id);
    addiere(z.vorrat, id, -n);
    verdiene(z, erloes);
    z.stat.verkauft += n;
    z.haendler[z.ort].hat[id] = z.tag + 3 + n + ganz(z, 0, 2); // Je mehr er kauft, desto länger ist er versorgt.
    return { ok: true, menge: n, erloes: erloes };
  };
  S.kaufe = function (z, id, art) {
    if (S.istMischung(id) || !G[id]) return nein('Das verkauft er nicht.');
    if (!z.entdeckt[id]) return nein('Unbekannte Ware. Entdecke das Gewürz zuerst selbst.');
    if (!S.haendlerHat(z, z.ort, id)) return nein('Das hat der Händler gerade nicht.');
    if (art === 'samen' && !G[id].wuchs) return nein('Davon gibt es kein Saatgut.');
    const preis = art === 'samen' ? S.saatpreis(id) : S.verkaufspreis(z, z.ort, id);
    if (z.geld < preis) return nein('Dafür fehlen dir ' + (preis - z.geld) + ' €.');
    z.geld -= preis;
    addiere(art === 'samen' ? z.samen : z.vorrat, id, 1);
    return { ok: true, preis: preis };
  };

  /* ---------- Kochen ---------- */

  S.gerichtBekannt = function (z, d) { return !!z.besucht[D[d].region]; };

  S.gerichtBewerte = function (z, d, ids) {
    const gericht = D[d];
    const zutaten = ids.map(function (id) { const x = S.zutat(z, id); return { aromen: x.aromen, name: x.name, menge: 1 }; });
    const b = S.bewerte(zutaten, gericht.basis);
    const enthalten = new Set();
    ids.forEach(function (id) {
      const x = S.zutat(z, id);
      if (x.mischung) Object.keys(x.mischung.teile).forEach(function (t) { enthalten.add(t); }); else enthalten.add(id);
    });
    const treffer = gericht.klassisch.filter(function (k) { return enthalten.has(k); });
    b.treffer = treffer;
    b.tradition = treffer.length / gericht.klassisch.length;
    const harmonie = Math.min(1, (0.6 * b.synergie + 0.4 * b.kontrast) / 0.92);
    const fuelle = Math.min(1, ids.length / Math.min(3, gericht.plaetze));
    /* Zwei Wege zum Stern: über die Chemie (Foodpairing) oder über das überlieferte Rezept. Es zählt der bessere. */
    const chemie = 88 * harmonie + 25 * b.tradition, rezept = 62 * b.tradition + 45 * harmonie;
    b.punkte = Math.max(0, Math.min(100, Math.round(Math.max(chemie, rezept) * (0.55 + 0.45 * fuelle))));
    b.sterne = b.punkte >= 85 ? 3 : b.punkte >= 68 ? 2 : b.punkte >= 48 ? 1 : 0;
    /* Rückmeldung je Gewürz: klassisch, verwandt oder fremd */
    b.farben = ids.map(function (id) {
      const x = S.zutat(z, id);
      const teile = x.mischung ? Object.keys(x.mischung.teile) : [id];
      if (teile.some(function (t) { return gericht.klassisch.includes(t); })) return 'klassisch';
      const nah = gericht.klassisch.some(function (k) { return S.aehnlichkeit(G[k].aromen, x.aromen) >= 0.3; }) ||
        S.aehnlichkeit(gericht.basis, x.aromen) >= 0.25;
      return nah ? 'verwandt' : 'fremd';
    });
    return b;
  };

  S.geschmackVorOrt = function (z, r, d, ids) {
    const s = {};
    ids.forEach(function (id) {
      const x = S.zutat(z, id); if (!x) return;
      const n = normiere(x.aromen);
      Object.keys(n).forEach(function (k) { s[k] = (s[k] || 0) + n[k]; });
    });
    if (!Object.keys(s).length) return 1;
    const f = S.familienAnteile(s);
    const anteil = R[r].vorliebe.reduce(function (t, x) { return t + (f[x] || 0); }, 0);
    return 0.85 + 0.55 * anteil + (D[d].region === r ? 0.1 : 0);
  };

  S.koche = function (z, d, ids) {
    const gericht = D[d];
    if (!gericht || !S.gerichtBekannt(z, d)) return nein('Dieses Rezept kennst du noch nicht.');
    if (z.riech) return nein('Rate zuerst, was du gerade riechst.');
    if (z.kraft < 1) return nein('Du bist müde. Beende erst den Tag.');
    if (!ids.length) return nein('Ganz ohne Gewürz? Wähle mindestens eines.');
    if (ids.length > gericht.plaetze) return nein('Zu viele Gewürze für dieses Gericht.');
    if (new Set(ids).size !== ids.length) return nein('Jedes Gewürz nur einmal.');
    if (ids.some(function (id) { return !z.vorrat[id]; })) return nein('Ein Gewürz fehlt im Vorrat.');
    const kosten = gericht.kosten * REGELN.teller;
    const satt = z.satt[z.ort + ':' + d];
    if (z.geld < kosten) return nein('Die Zutaten kosten ' + kosten + ' €. So viel hast du nicht.');
    z.kraft -= 1;
    z.geld -= kosten;
    ids.forEach(function (id) { addiere(z.vorrat, id, -1); });
    const b = S.gerichtBewerte(z, d, ids);
    const ort = S.geschmackVorOrt(z, z.ort, d, ids);
    const einnahme = Math.round(gericht.preis * REGELN.teller * (0.3 + 0.8 * b.punkte / 100) * ort * (satt ? 0.45 : 1));
    verdiene(z, einnahme);
    z.satt[z.ort + ':' + d] = z.tag + REGELN.sattTage;
    const alt = z.gerichte[d];
    const besser = !alt || b.punkte > alt.punkte;
    const neueSterne = Math.max(0, b.sterne - (alt ? alt.sterne : 0));
    const gefunden = new Set((alt ? alt.gefunden : []).concat(b.treffer));
    z.gerichte[d] = besser
      ? { punkte: b.punkte, sterne: b.sterne, gewuerze: ids.slice(), gekocht: (alt ? alt.gekocht : 0) + 1 }
      : Object.assign({}, alt, { gekocht: alt.gekocht + 1 });
    z.gerichte[d].gefunden = Array.from(gefunden);
    z.ruf += neueSterne * 2;
    if (!alt) chronik(z, gericht.name + ' zum ersten Mal gekocht: ' + b.punkte + ' Punkte.');
    return { ok: true, bewertung: b, einnahme: einnahme, kosten: kosten, besser: besser, neueSterne: neueSterne, satt: !!satt, ort: ort };
  };

  /* ---------- Mischungen ---------- */

  S.erkenneMischung = function (ids) {
    const menge = new Set(ids);
    let best = null;
    Object.values(M).forEach(function (m) {
      if (!m.kern.every(function (k) { return menge.has(k); })) return;
      const fremd = ids.filter(function (id) { return !m.kern.includes(id) && !m.extra.includes(id); }).length;
      if (fremd > 1) return;
      const wert = m.kern.length * 10 + ids.length - fremd * 4;
      if (!best || wert > best.wert) best = { id: m.id, wert: wert };
    });
    return best ? best.id : null;
  };

  S.mischeBewerte = function (teile) {
    const ids = Object.keys(teile);
    const b = S.bewerte(ids.map(function (id) { return { aromen: G[id].aromen, name: G[id].name, menge: teile[id] }; }), null);
    const summe = ids.reduce(function (s, id) { return s + teile[id]; }, 0);
    const preis = summe ? ids.reduce(function (s, id) { return s + teile[id] * G[id].preis; }, 0) / summe : 0;
    b.tradition = S.erkenneMischung(ids);
    b.portionen = summe;
    b.wert = Math.max(1, Math.round(preis * (0.85 + 0.9 * b.note / 100) * (b.tradition ? 1.35 : 1) + 1));
    return b;
  };

  function mischfarbe(teile) {
    let r = 0, g = 0, b = 0, s = 0;
    Object.keys(teile).forEach(function (id) {
      const h = parseInt(G[id].farbe.slice(1), 16), n = teile[id];
      r += (h >> 16) * n; g += ((h >> 8) & 255) * n; b += (h & 255) * n; s += n;
    });
    return '#' + [r, g, b].map(function (x) { return Math.round(x / s).toString(16).padStart(2, '0'); }).join('');
  }
  S.mischfarbe = mischfarbe;

  S.mische = function (z, teile, name) {
    const ids = Object.keys(teile).filter(function (id) { return teile[id] > 0; });
    if (ids.length < 2) return nein('Eine Mischung braucht mindestens zwei Gewürze.');
    if (ids.length > 12) return nein('Mehr als zwölf Gewürze passen nicht in den Mörser.');
    if (ids.some(function (id) { return S.istMischung(id) || !G[id]; })) return nein('Nur einzelne Gewürze lassen sich mischen.');
    if (ids.some(function (id) { return (z.vorrat[id] || 0) < teile[id]; })) return nein('Dafür reicht dein Vorrat nicht.');
    const sauber = {};
    ids.sort().forEach(function (id) { sauber[id] = teile[id]; });
    const b = S.mischeBewerte(sauber);
    ids.forEach(function (id) { addiere(z.vorrat, id, -sauber[id]); });
    const schluessel = JSON.stringify(sauber);
    let m = z.mischungen.find(function (x) { return JSON.stringify(x.teile) === schluessel; });
    const neu = !m;
    let entdeckt = false;
    if (!m) {
      m = {
        id: String(z.naechsteMischung++), teile: sauber, note: b.note, wert: b.wert, tradition: b.tradition, farbe: mischfarbe(sauber),
        name: (name || '').replace(/[<>"]/g, '').trim().slice(0, 40) || (b.tradition ? M[b.tradition].name : S.namensvorschlag(z, sauber))
      };
      z.mischungen.push(m);
      if (b.tradition && !z.traditionen[b.tradition]) {
        z.traditionen[b.tradition] = z.tag; z.ruf += 5; entdeckt = true;
        chronik(z, M[b.tradition].name + ' nachgemischt.');
      } else { z.ruf += 1; }
    }
    addiere(z.vorrat, 'm:' + m.id, b.portionen);
    return { ok: true, mischung: m, bewertung: b, neu: neu, entdeckt: entdeckt };
  };

  const VORNE = { zitrus: 'Sonnen', blumig: 'Blüten', harzig: 'Wald', kuehl: 'Morgen', warm: 'Kamin', holzig: 'Erd', kraut: 'Hirten', schwefel: 'Schmiede', roest: 'Röst', gruen: 'Wiesen', scharf: 'Feuer', geschmack: 'Hafen' };
  const HINTEN = ['staub', 'zauber', 'gold', 'würze', 'wind', 'glut', 'pulver', 'traum'];
  S.namensvorschlag = function (z, teile) {
    const f = S.familienAnteile(S.summe(teile));
    const fam = Object.keys(f).sort(function (a, b) { return f[b] - f[a]; })[0];
    return VORNE[fam] + HINTEN[(z.naechsteMischung + Object.keys(teile).length) % HINTEN.length] + ' Nr. ' + z.naechsteMischung;
  };

  /* ---------- Restaurants ---------- */

  S.restaurantFaktor = function (z, r, d) {
    const e = z.gerichte[d];
    return (0.3 + 0.8 * e.punkte / 100) * S.geschmackVorOrt(z, r, d, e.gewuerze);
  };
  S.gruendungspreis = function (z) {
    return Math.round(REGELN.restaurantBasis * Math.pow(1.3, Object.keys(z.restaurants).length) / 10) * 10;
  };
  S.kartenfaehig = function (z) {
    return Object.keys(z.gerichte).filter(function (d) { return z.gerichte[d].sterne >= 1; });
  };
  S.gruende = function (z, name) {
    if (z.restaurants[z.ort]) return nein('In dieser Region führst du schon ein Restaurant.');
    if (!S.kartenfaehig(z).length) return nein('Du brauchst mindestens ein Gericht mit einem Stern für die Karte.');
    const preis = S.gruendungspreis(z);
    if (z.geld < preis) return nein('Dafür fehlen dir ' + (preis - z.geld) + ' €.');
    z.geld -= preis;
    const n = (name || '').replace(/[<>"]/g, '').trim().slice(0, 32) || 'Spicele ' + R[z.ort].stadt;
    z.restaurants[z.ort] = { name: n, stufe: 1, karte: [], liefer: {}, fehlt: {}, seit: z.tag, letzter: 0, gesamt: 0 };
    z.ruf += 8;
    chronik(z, 'Restaurant ' + n + ' in ' + R[z.ort].stadt + ' eröffnet.');
    return { ok: true, preis: preis };
  };
  S.baueAus = function (z, r) {
    const l = z.restaurants[r];
    if (!l) return nein('Dort führst du kein Restaurant.');
    const naechste = REGELN.restaurantStufen[l.stufe + 1];
    if (!naechste) return nein('Größer geht es nicht.');
    if (z.geld < naechste.ausbau) return nein('Dafür fehlen dir ' + (naechste.ausbau - z.geld) + ' €.');
    z.geld -= naechste.ausbau; l.stufe += 1; z.ruf += 6;
    chronik(z, l.name + ' ist jetzt ein ' + naechste.name + '.');
    return { ok: true };
  };
  S.setzeKarte = function (z, r, d, drauf) {
    const l = z.restaurants[r];
    if (!l) return nein('Dort führst du kein Restaurant.');
    if (!drauf) { l.karte = l.karte.filter(function (x) { return x !== d; }); return { ok: true }; }
    if (l.karte.includes(d)) return nein('Steht schon auf der Karte.');
    if (!z.gerichte[d] || z.gerichte[d].sterne < 1) return nein('Erst mit einem Stern kommt ein Gericht auf die Karte.');
    if (l.karte.length >= REGELN.restaurantStufen[l.stufe].karte) return nein('Die Karte ist voll.');
    l.karte.push(d);
    return { ok: true };
  };

  /* ---------- Ziele ---------- */

  const zaehle = function (o) { return Object.keys(o).length; };
  const gefunden = function (z) { return Object.keys(z.entdeckt).filter(function (id) { return G[id]; }).length; };
  S.gefunden = gefunden;
  const GESAMT = zaehle(G), AROMEN = zaehle(A);
  S.GESAMT = GESAMT;
  const sterne = function (z, n) { return Object.values(z.gerichte).filter(function (g) { return g.sterne >= n; }).length; };
  const kontinente = function (z) { return new Set(Object.keys(z.restaurants).map(function (r) { return R[r].kontinent; })).size; };

  S.ZIELE = [
    { id: 'erkunden', name: 'Folge deiner Nase', text: 'Entdecke dein erstes neues Gewürz.', wie: 'Vor Ort', soll: 1, ist: function (z) { return Math.max(0, gefunden(z) - 6); }, lohn: 20 },
    { id: 'garten', name: 'Grüner Daumen', text: 'Ernte zehn Portionen aus deinem Garten.', wie: 'Garten', soll: 10, ist: function (z) { return z.stat.geerntet; }, lohn: 30 },
    { id: 'handel', name: 'Was dem Händler fehlt', text: 'Verkaufe fünfzehn Portionen. Er kauft nur, was er nicht selbst hat.', wie: 'Markt', soll: 15, ist: function (z) { return z.stat.verkauft; }, lohn: 30 },
    { id: 'kochen', name: 'Erster Stern', text: 'Koche ein Gericht mit mindestens einem Stern.', wie: 'Küche', soll: 1, ist: function (z) { return sterne(z, 1); }, lohn: 40 },
    { id: 'reise', name: 'Leinen los', text: 'Reise in eine andere Region.', wie: 'Weltkarte', soll: 1, ist: function (z) { return zaehle(z.besucht) - 1; }, lohn: 50 },
    { id: 'mischung', name: 'Mörser und Stößel', text: 'Mische eine traditionelle Gewürzmischung nach.', wie: 'Mischlabor', soll: 1, ist: function (z) { return zaehle(z.traditionen); }, lohn: 60 },
    { id: 'restaurant', name: 'Tischlein deck dich', text: 'Gründe dein erstes Restaurant.', wie: 'Restaurants', soll: 1, ist: function (z) { return zaehle(z.restaurants); }, lohn: 100 },
    { id: 'drei_sterne', name: 'Perfekte Chemie', text: 'Koche drei Gerichte mit drei Sternen.', wie: 'Küche', soll: 3, ist: function (z) { return sterne(z, 3); }, lohn: 120 },
    { id: 'bib50', name: 'Gewürzregal', text: 'Entdecke 50 Gewürze.', wie: 'Vor Ort', soll: 50, ist: gefunden, lohn: 150 },
    { id: 'welt8', name: 'Auf der Gewürzroute', text: 'Besuche acht Regionen.', wie: 'Weltkarte', soll: 8, ist: function (z) { return zaehle(z.besucht); }, lohn: 200 },
    { id: 'aromen60', name: 'Feine Nase', text: 'Entschlüssele 60 Leitaromen.', wie: 'Bibliothek', soll: 60, ist: S.aromenBekannt, lohn: 200 },
    { id: 'misch10', name: 'Hausmischung', text: 'Mische zehn traditionelle Mischungen nach.', wie: 'Mischlabor', soll: 10, ist: function (z) { return zaehle(z.traditionen); }, lohn: 300 },
    { id: 'bib150', name: 'Gewürzkontor', text: 'Entdecke 150 Gewürze.', wie: 'Vor Ort', soll: 150, ist: gefunden, lohn: 400 },
    { id: 'kontinente', name: 'Fünf Kontinente', text: 'Führe Restaurants auf fünf Kontinenten.', wie: 'Restaurants', soll: 5, ist: kontinente, lohn: 1000 },
    { id: 'welt24', name: 'Einmal um die Erde', text: 'Besuche alle Regionen.', wie: 'Weltkarte', soll: zaehle(R), ist: function (z) { return zaehle(z.besucht); }, lohn: 800 },
    { id: 'gerichte30', name: 'Weltküche', text: 'Koche 30 Gerichte mit mindestens zwei Sternen.', wie: 'Küche', soll: 30, ist: function (z) { return sterne(z, 2); }, lohn: 800 },
    { id: 'aromen', name: 'Alle Leitaromen', text: 'Entschlüssele jedes Leitaroma.', wie: 'Bibliothek', soll: AROMEN, ist: S.aromenBekannt, lohn: 1500 },
    { id: 'misch_alle', name: 'Meisterschaft im Mörser', text: 'Mische jede traditionelle Mischung nach.', wie: 'Mischlabor', soll: zaehle(M), ist: function (z) { return zaehle(z.traditionen); }, lohn: 2000 },
    { id: 'bib', name: 'Die vollständige Bibliothek', text: 'Entdecke jedes Gewürz der Welt. Dann wartet eine Überraschung.', wie: 'Vor Ort', soll: GESAMT, ist: gefunden, lohn: 5000 }
  ];
  /* Schreibt erreichte Ziele gut und gibt die neuen zurück. */
  S.pruefeZiele = function (z) {
    return S.ZIELE.filter(function (t) {
      if (z.ziele[t.id] || t.ist(z) < t.soll) return false;
      z.ziele[t.id] = z.tag; verdiene(z, t.lohn); z.ruf += 3;
      chronik(z, 'Ziel erreicht: ' + t.name + '.');
      return true;
    });
  };
  S.rang = function (z) {
    let i = 0;
    while (S.RAENGE[i + 1] && z.ruf >= S.RAENGE[i + 1][0]) i++;
    return { name: S.RAENGE[i][1], ab: S.RAENGE[i][0], naechster: S.RAENGE[i + 1] || null };
  };

  /* ---------- Speichern ---------- */

  S.packe = function (z) { return JSON.stringify(z); };
  S.entpacke = function (text) {
    let z;
    /* Spielstände können aus fremden Dateien kommen: Zeichen, mit denen man HTML einschleusen könnte, fliegen raus. */
    const sauber = function (k, w) { return /[<>"]/.test(k) ? undefined : typeof w === 'string' ? w.replace(/[<>"]/g, '') : w; };
    try { z = JSON.parse(text, sauber); } catch (e) { return null; }
    if (!z || z.v !== 1 || !R[z.ort] || !z.vorrat || !z.entdeckt || !z.haendler || !z.gaerten || typeof z.geld !== 'number') return null;
    /* Gewürze, die es nach einem Datenupdate nicht mehr gibt, still entfernen */
    [z.entdeckt, z.vorrat, z.samen].forEach(function (topf) {
      Object.keys(topf).forEach(function (id) { if (!S.zutat(z, id)) delete topf[id]; });
    });
    if (z.riech && !G[z.riech.id]) z.riech = null;
    Object.keys(R).forEach(function (r) { if (!z.haendler[r]) z.haendler[r] = { hat: {} }; });
    return z;
  };
})(globalThis.Spicele = globalThis.Spicele || {});
