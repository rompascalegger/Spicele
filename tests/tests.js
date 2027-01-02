/* Spicele – Datenprüfung, Regeltests und Balance-Simulation. Läuft im Browser über tests/index.html. */
(function (S) {
  'use strict';
  const liste = document.getElementById('liste');
  const fehler = [];
  let anzahl = 0;
  function test(name, f) {
    anzahl++;
    const li = document.createElement('li');
    try { f(); li.className = 'ok'; li.textContent = name; }
    catch (e) { li.className = 'fehler'; li.textContent = name + ' – ' + e.message; fehler.push(name + ': ' + e.message); }
    liste.appendChild(li);
  }
  function gleich(a, b, was) { if (a !== b) throw new Error((was || 'Wert') + ': erwartet ' + b + ', war ' + a); }
  function wahr(x, was) { if (!x) throw new Error(was || 'nicht wahr'); }

  const G = S.GEWUERZE, A = S.AROMEN, R = S.REGIONEN, D = S.GERICHTE, M = S.MISCHUNGEN;

  /* ---------- Daten ---------- */
  test('Jedes Aroma eines Gewürzes existiert und hat Gewicht 1 bis 3', function () {
    Object.values(G).forEach(function (g) {
      wahr(Object.keys(g.aromen).length, g.id + ' ohne Aroma');
      Object.keys(g.aromen).forEach(function (k) { wahr(A[k], g.id + ': ' + k); wahr([1, 2, 3].includes(g.aromen[k]), g.id + ': Gewicht ' + k); });
    });
  });
  test('Jedes Leitaroma hat mindestens ein Gewürz als Träger', function () {
    Object.keys(A).forEach(function (k) { wahr(S.traeger(k).length, k); });
  });
  test('Jedes Leitaroma hat eine gültige Familie, Formel und bekannte Träger', function () {
    Object.values(A).forEach(function (a) { wahr(S.FAMILIEN[a.familie], a.id); wahr(a.formel && a.geruch && a.traeger, a.id); });
  });
  test('Jedes Gewürz hat Region, Pflanzenteil, Preis, Farbe und Text', function () {
    Object.values(G).forEach(function (g) {
      wahr(g.regionen.length && g.regionen.every(function (r) { return R[r]; }), g.id + ' Region');
      gleich(new Set(g.regionen).size, g.regionen.length, g.id + ' doppelte Region');
      wahr(S.TEILE[g.teil], g.id + ' Teil'); wahr(g.preis > 0, g.id + ' Preis');
      wahr(/^#[0-9a-f]{6}$/i.test(g.farbe), g.id + ' Farbe'); wahr(g.text.length > 15, g.id + ' Text');
      if (g.wuchs) { wahr(S.WUCHS[g.wuchs], g.id + ' Wuchs'); wahr(S.KLIMA[g.klima], g.id + ' Klima'); }
    });
  });
  test('Gewürznamen sind eindeutig', function () {
    const n = Object.values(G).map(function (g) { return g.name; });
    n.forEach(function (x, i) { wahr(n.indexOf(x) === i, x); });
  });
  test('Jede Region hat mindestens zwölf Gewürze, ein Gericht und eine Mischung', function () {
    Object.keys(R).forEach(function (r) {
      wahr(S.vonRegion[r].length >= 12, r + ' hat nur ' + S.vonRegion[r].length);
      wahr(Object.values(D).some(function (d) { return d.region === r; }), r + ' Gericht');
      wahr(Object.values(M).some(function (m) { return m.region === r; }), r + ' Mischung');
      gleich(R[r].orte.length, 3, r + ' Fundorte'); wahr(R[r].vorliebe.every(function (f) { return S.FAMILIEN[f]; }), r + ' Vorliebe');
    });
  });
  test('Gerichte und Mischungen verweisen nur auf vorhandene Gewürze', function () {
    Object.values(D).forEach(function (d) {
      d.klassisch.forEach(function (k) { wahr(G[k], d.id + ': ' + k); });
      Object.keys(d.basis).forEach(function (k) { wahr(A[k], d.id + ': ' + k); });
      wahr(d.klassisch.length <= d.plaetze, d.id + ' Plätze'); wahr(d.preis > d.kosten, d.id + ' Preis');
    });
    Object.values(M).forEach(function (m) { m.kern.concat(m.extra).forEach(function (k) { wahr(G[k], m.id + ': ' + k); }); });
  });

  /* ---------- Chemie ---------- */
  test('Foodpairing: Koriandersamen passt chemisch besser zu Lavendel als zu Senf', function () {
    wahr(S.aehnlichkeit(G.koriandersamen.aromen, G.lavendel.aromen) > 0.3);
    gleich(S.aehnlichkeit(G.koriandersamen.aromen, G.schwarzer_senf.aromen), 0);
  });
  test('Ähnlichkeit ist symmetrisch und mit sich selbst 1', function () {
    const a = G.basilikum.aromen, b = G.gewuerznelke.aromen;
    gleich(S.aehnlichkeit(a, b).toFixed(6), S.aehnlichkeit(b, a).toFixed(6));
    gleich(S.aehnlichkeit(a, a).toFixed(6), '1.000000');
  });
  test('Jede traditionelle Mischung wird an ihren Pflichtgewürzen erkannt', function () {
    gleich(Object.values(M).filter(function (m) { return S.erkenneMischung(m.kern) !== m.id; }).map(function (m) { return m.id + '→' + S.erkenneMischung(m.kern); }).join(', '), '', 'verwechselt');
  });
  test('Jede traditionelle Mischung wird auch mit allen Ergänzungen erkannt', function () {
    gleich(Object.values(M).filter(function (m) {
      return m.kern.length + m.extra.length <= 12 && S.erkenneMischung(m.kern.concat(m.extra)) !== m.id;
    }).map(function (m) { return m.id + '→' + S.erkenneMischung(m.kern.concat(m.extra)); }).join(', '), '', 'verwechselt');
  });
  test('Jedes Gericht erreicht mit seinen klassischen Gewürzen mindestens zwei Sterne', function () {
    const z = S.neuesSpiel(1), schwach = [];
    Object.values(D).forEach(function (d) {
      const b = S.gerichtBewerte(z, d.id, d.klassisch);
      if (b.sterne < 2) schwach.push(d.name + ' ' + b.punkte);
    });
    gleich(schwach.join(', '), '', 'zu schwach');
  });
  test('Wahllos gewürzt gibt es selten drei Sterne', function () {
    const z = S.neuesSpiel(2), ids = Object.keys(G); let drei = 0, n = 0, i = 7;
    Object.values(D).forEach(function (d) {
      for (let k = 0; k < 20; k++) {
        const wahl = new Set(); while (wahl.size < d.plaetze) { i = (i * 1103515245 + 12345) & 0x7fffffff; wahl.add(ids[i % ids.length]); }
        if (S.gerichtBewerte(z, d.id, Array.from(wahl)).sterne === 3) drei++; n++;
      }
    });
    wahr(drei / n < 0.05, 'Anteil ' + (100 * drei / n).toFixed(1) + ' %');
  });

  /* ---------- Regeln ---------- */
  test('Der Händler kauft nur, was er nicht selbst hat', function () {
    const z = S.neuesSpiel(3);
    z.vorrat.kuemmel = 10; delete z.haendler.HH.hat.kuemmel;
    const geld = z.geld, a = S.verkaufe(z, 'kuemmel');
    wahr(a.ok); gleich(a.menge, 6); gleich(z.geld, geld + a.erloes); gleich(z.vorrat.kuemmel, 4);
    const b = S.verkaufe(z, 'kuemmel');
    gleich(b.ok, false, 'zweiter Verkauf'); gleich(z.vorrat.kuemmel, 4);
  });
  test('Nach dem Abverkauf kauft der Händler wieder', function () {
    const z = S.neuesSpiel(4);
    z.vorrat.wasabi = 12; delete z.haendler.HH.hat.wasabi; wahr(S.verkaufe(z, 'wasabi').ok);
    let tage = 0; while (S.haendlerHat(z, 'HH', 'wasabi') && tage < 40) { S.schlafe(z); tage++; }
    wahr(tage > 3 && tage < 40, 'Tage: ' + tage); wahr(S.verkaufe(z, 'wasabi').ok);
  });
  test('Weit gereiste Ware bringt mehr als heimische', function () {
    const z = S.neuesSpiel(5);
    wahr(S.ankauf(z, 'HH', 'muskatnuss') > S.ankauf(z, 'ID', 'muskatnuss'));
  });
  test('Einkaufen und beim selben Händler verkaufen lohnt nie', function () {
    const z = S.neuesSpiel(6);
    Object.keys(R).forEach(function (r) { Object.keys(G).forEach(function (id) { wahr(S.verkaufspreis(z, r, id) > S.ankauf(z, r, id), r + id); }); });
  });
  test('Reisen kostet Geld und Zeit, ohne Geld geht es nicht', function () {
    const z = S.neuesSpiel(7), r = S.reise('HH', 'NO');
    gleich(S.reiseNach(z, 'NO').ok, true); gleich(z.geld, 150 - r.kosten); gleich(z.tag, 1 + r.tage); gleich(z.ort, 'NO');
    z.geld = 5; gleich(S.reiseNach(z, 'AU').ok, false); gleich(z.ort, 'NO');
  });
  test('Garten: pflanzen, warten, ernten', function () {
    const z = S.neuesSpiel(8);
    wahr(S.pflanze(z, 0, 'kuemmel').ok); gleich(S.ernte(z, 0).ok, false, 'zu früh');
    for (let i = 0; i < 3; i++) S.schlafe(z);
    const v = z.vorrat.kuemmel, e = S.ernte(z, 0);
    wahr(e.ok); gleich(z.vorrat.kuemmel, v + e.menge); gleich(z.gaerten.HH.beete[0], null); wahr(z.samen.kuemmel >= 1);
  });
  test('Tropenpflanzen brauchen in Hamburg das Tropenhaus', function () {
    const z = S.neuesSpiel(9);
    z.samen.zitronengras = 1; gleich(S.pflanze(z, 0, 'zitronengras').ok, false);
    z.geld = 1000; wahr(S.kaufeGarten(z, 't').ok); wahr(S.pflanze(z, 0, 'zitronengras').ok);
  });
  test('Sträucher und Bäume tragen nach der Ernte weiter', function () {
    const z = S.neuesSpiel(10);
    z.samen.wacholder = 1; S.pflanze(z, 0, 'wacholder'); for (let i = 0; i < 5; i++) S.schlafe(z);
    wahr(S.ernte(z, 0).ok); wahr(z.gaerten.HH.beete[0], 'Strauch steht noch');
  });
  test('Erkunden führt zur Riechprobe, richtig raten lohnt sich', function () {
    const z = S.neuesSpiel(11); let e;
    do { z.kraft = 6; e = S.erkunde(z, 0); } while (e.art !== 'riechprobe');
    gleich(z.riech.optionen.length, 4); wahr(z.riech.optionen.includes(z.riech.id));
    gleich(S.schlafe(z).ok, false, 'Tag wechseln während der Riechprobe');
    const id = z.riech.id, a = S.rate(z, id);
    wahr(a.richtig); wahr(z.entdeckt[id]); wahr(z.vorrat[id] >= 2); gleich(z.riech, null);
  });
  test('Kochen verbraucht Gewürze, Geld und Kraft und merkt sich das beste Ergebnis', function () {
    const z = S.neuesSpiel(12); Object.assign(z.vorrat, { wacholder: 2, lorbeer: 2 });
    const a = S.koche(z, 'sauerkraut', ['kuemmel', 'wacholder', 'lorbeer', 'zwiebel']);
    wahr(a.ok); gleich(z.kraft, 5); gleich(z.vorrat.wacholder, 1); wahr(a.bewertung.sterne >= 2); gleich(a.bewertung.treffer.length, 4);
    const p = z.gerichte.sauerkraut.punkte; S.koche(z, 'sauerkraut', ['petersilie']); gleich(z.gerichte.sauerkraut.punkte, p);
    gleich(S.koche(z, 'tom_kha', ['kuemmel']).ok, false, 'unbekanntes Rezept');
    gleich(S.koche(z, 'sauerkraut', ['kuemmel', 'kuemmel']).ok, false, 'doppeltes Gewürz');
  });
  test('Mischungen: Garam Masala wird erkannt, benannt und ist verkäuflich', function () {
    const z = S.neuesSpiel(13); M.garam_masala.kern.forEach(function (k) { z.vorrat[k] = 3; });
    const t = {}; M.garam_masala.kern.forEach(function (k) { t[k] = 1; });
    const m = S.mische(z, t, ''); wahr(m.ok); gleich(m.mischung.tradition, 'garam_masala'); gleich(m.mischung.name, 'Garam Masala');
    gleich(z.vorrat['m:1'], 6); gleich(z.vorrat.kardamom, 2);
    wahr(S.verkaufe(z, 'm:1').ok); gleich(S.verkaufe(z, 'm:1').ok, false);
    S.mische(z, t, 'Andere'); gleich(z.mischungen.length, 1, 'gleiche Rezeptur nicht doppelt');
  });
  test('Restaurant: Gründung, Karte, Einnahmen und Gewürzverbrauch', function () {
    const z = S.neuesSpiel(14); z.geld = 5000; Object.assign(z.vorrat, { wacholder: 9, lorbeer: 9, kuemmel: 9, zwiebel: 9 });
    gleich(S.gruende(z, 'X').ok, false, 'ohne Gericht'); S.koche(z, 'sauerkraut', ['kuemmel', 'wacholder', 'lorbeer', 'zwiebel']);
    wahr(S.gruende(z, 'Krautkopf').ok); gleich(S.gruende(z, 'Y').ok, false, 'zwei in einer Region'); wahr(S.setzeKarte(z, 'HH', 'sauerkraut', true).ok);
    const v = z.vorrat.wacholder, geld = z.geld; S.schlafe(z); gleich(z.vorrat.wacholder, v - 1); wahr(z.geld > geld, 'verdient');
  });
  test('Partner: jeder Vorschlag teilt ein Aroma oder nennt einen Kontrast', function () {
    Object.keys(S.GEWUERZE).forEach(function (id) {
      const p = S.partner(id, 6);
      wahr(p.synergie.every(function (x) { return x.teilt.length; }), id + ' Synergie');
      wahr(p.kontrast.every(function (x) { return x.grund; }), id + ' Kontrast');
      wahr(p.synergie.length + p.kontrast.length, id + ' hat gar keinen Partner');
    });
  });
  test('Vollständige Bibliothek bringt Silphion', function () {
    const z = S.neuesSpiel(15); Object.keys(G).forEach(function (id) { z.entdeckt[id] = 1; }); delete z.entdeckt.wasabi;
    z.riech = { id: 'wasabi', optionen: ['wasabi'], ort: 0 }; const a = S.rate(z, 'wasabi'); wahr(a.silphion); gleich(z.vorrat.silphion, 3);
    wahr(S.verkaufe(z, 'silphion', 1).ok); wahr(S.entpacke(S.packe(z)).entdeckt.silphion); gleich(S.gefunden(z), S.GESAMT);
  });
  test('Speichern und Laden ergibt denselben Stand, Unsinn wird abgelehnt', function () {
    const z = S.neuesSpiel(16); S.schlafe(z); gleich(S.packe(S.entpacke(S.packe(z))), S.packe(z));
    gleich(S.entpacke('{"v":1}'), null); gleich(S.entpacke('kaputt'), null);
    z.restaurants = { HH: { name: '<img src=x onerror="alert(1)">' } }; z.gerichte['"><b>'] = {};
    wahr(!/[<>]/.test(S.packe(S.entpacke(S.packe(z)))), 'HTML aus fremden Dateien');
  });

  /* ---------- Simulation: ein einfacher Bot spielt ---------- */
  function bot(saat, tage, treffer) {
    const z = S.neuesSpiel(saat), werte = [], protokoll = {};
    let wuerfel = saat; const zuf = function () { wuerfel = (wuerfel * 16807) % 2147483647; return wuerfel / 2147483647; };
    while (z.tag < tage) {
      const garten = z.gaerten[z.ort];
      if (garten) garten.beete.forEach(function (b, i) {
        if (b && b.reif <= z.tag) S.ernte(z, i);
        if (!garten.beete[i]) { const s = Object.keys(z.samen).filter(function (id) { return S.waechstIn(z, z.ort, id); }).sort(function (a, b2) { return G[b2].preis - G[a].preis; })[0]; if (s) S.pflanze(z, i, s); }
      });
      Object.keys(z.vorrat).forEach(function (id) { if (z.vorrat[id] > 2 && !S.haendlerHat(z, z.ort, id)) S.verkaufe(z, id, z.vorrat[id] - 1); });
      /* bestes kochbares Gericht */
      Object.keys(D).filter(function (d) { return S.gerichtBekannt(z, d) && !z.satt[z.ort + ':' + d]; }).forEach(function (d) {
        if (z.kraft < 3) return;
        const da = D[d].klassisch.filter(function (k) { return z.vorrat[k]; });
        if (da.length >= 2 && S.gerichtBewerte(z, d, da).punkte >= 45) S.koche(z, d, da);
      });
      while (z.kraft > 0) {
        const e = S.erkunde(z, [0, 1, 2].sort(function (a, b) { return S.offenAn(z, z.ort, b).neu.length - S.offenAn(z, z.ort, a).neu.length; })[0]);
        if (!e.ok) break;
        if (e.art === 'riechprobe') S.rate(z, zuf() < treffer ? z.riech.id : 'falsch');
      }
      if (S.kartenfaehig(z).length >= 2 && z.geld > S.gruendungspreis(z) + 300 && !z.restaurants[z.ort]) S.gruende(z);
      Object.keys(z.restaurants).forEach(function (r) { S.kartenfaehig(z).sort(function (a, b) { return D[b].preis - D[a].preis; }).forEach(function (d) { S.setzeKarte(z, r, d, true); }); });
      S.pruefeZiele(z);
      werte.push(z.geld);
      if ([10, 25, 50, 100, 150].some(function (t) { return z.tag >= t && !protokoll[t] && (protokoll[t] = true); }))
        aus.push('  Tag ' + z.tag + ': ' + z.geld + ' €, ' + S.gefunden(z) + ' Gewürze, ' + S.aromenBekannt(z) + ' Aromen, ' + Object.keys(z.besucht).length + ' Regionen, ' + Object.keys(z.gerichte).length + ' Gerichte, ' + Object.keys(z.restaurants).length + ' Restaurants, Ruf ' + z.ruf);
      const offen = S.vonRegion[z.ort].filter(function (id) { return !z.entdeckt[id]; }).length;
      const ziel = Object.keys(R).filter(function (r) { return r !== z.ort && S.vonRegion[r].some(function (id) { return !z.entdeckt[id]; }); })
        .sort(function (a, b) { return S.reise(z.ort, a).kosten - S.reise(z.ort, b).kosten; })[0];
      if (ziel && offen < 8 && z.geld > S.reise(z.ort, ziel).kosten + 60) S.reiseNach(z, ziel); else S.schlafe(z);
    }
    return z;
  }
  const aus = [], zustand = [];
  [[21, 0.9], [22, 0.6], [23, 0.4]].forEach(function (p) {
    aus.push('Bot ' + p[0] + ', Trefferquote ' + p[1]);
    zustand.push(bot(p[0], 160, p[1]));
  });
  document.getElementById('simulation').textContent = aus.join('\n');
  test('Simulation: niemand geht pleite und alle kommen um die Welt', function () {
    zustand.forEach(function (z) { wahr(z.geld >= 0 && Object.keys(z.besucht).length >= 8, Object.keys(z.besucht).length + ' Regionen'); });
  });

  /* ---------- Gestaltung ---------- */
  test('Jede Stadt hat eigenes Papier mit lesbaren Farben', function () {
    const q = new Set();
    Object.keys(R).forEach(function (r) {
      const o = S.PAPIER[r]; wahr(o, r + ' ohne Papier'); q.add(o.p + o.q + o.m);
      const pruefe = function (a, b, soll, was) { const k = S.kontrast(a, b); wahr(k >= soll, r + ' ' + was + ' nur ' + k.toFixed(2)); };
      pruefe(o.p, '#ffffff', 4.5, 'Druck auf Weiß'); pruefe(o.p, o.q, 4.5, 'Druck auf Papier'); pruefe(S.TINTE, o.q, 7, 'Tinte auf Papier'); pruefe(o.p, S.grund(r), 4.5, 'Druck auf Grund');
      wahr(!/"[PQAWT]"|undefined|NaN/.test(decodeURIComponent(S.papierBild(r)) + S.landMuster(r)), r + ' Farbplatzhalter übrig');
    });
    gleich(q.size, Object.keys(R).length, 'verschiedene Papiere');
  });
  test('Jede Aromafamilie trägt lesbare Schrift', function () {
    Object.values(S.FAMILIEN).forEach(function (f) { const k = S.kontrast(f.farbe, S.schriftAuf(f.farbe)); wahr(k >= 4, f.name + ' nur ' + k.toFixed(2)); });
  });
  test('Jedes Gewürz hat ein Motiv und jede Tüte ist vollständig', function () {
    Object.values(G).concat(S.SILPHION).forEach(function (g) { wahr(S.MOTIVE[S.motiv(g)], g.id + ' ohne Motiv'); wahr(!/undefined|NaN/.test(S.tuete(g) + S.tuete(g, 'klein')), g.id + ' Tüte'); });
    wahr(!/undefined|NaN/.test(S.druckbogen()), 'Druckbogen');
  });
  test('Jeder Fundort hat ein Bild', function () {
    const bogen = S.druckbogen();
    Object.values(R).forEach(function (r) { r.orte.forEach(function (o) { wahr(bogen.includes('id="ort-' + S.ortsbild(o) + '"'), o); }); });
  });

  const text = fehler.length ? fehler.length + ' von ' + anzahl + ' Tests fehlgeschlagen' : 'Alle ' + anzahl + ' Tests bestanden';
  document.getElementById('ergebnis').textContent = text;
  const punkte = Object.values(D).map(function (d) { return S.gerichtBewerte(S.neuesSpiel(1), d.id, d.klassisch).punkte; }).sort(function (a, b) { return a - b; });
  aus.push('Klassisch gewürzt: Minimum ' + punkte[0] + ', Median ' + punkte[punkte.length >> 1] + ', drei Sterne bei ' + punkte.filter(function (p) { return p >= 85; }).length + ' von ' + punkte.length);
  document.getElementById('simulation').textContent = aus.join('\n');
  globalThis.testErgebnis = { text: text, fehler: fehler, simulation: aus };
})(globalThis.Spicele);
