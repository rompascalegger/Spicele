/* Spicele – Oberfläche. Zeichnet den Zustand und leitet Klicks an die Spiellogik weiter. */
(function (S) {
  'use strict';

  const G = S.GEWUERZE, A = S.AROMEN, F = S.FAMILIEN, R = S.REGIONEN, D = S.GERICHTE, M = S.MISCHUNGEN, X = S.REGELN;
  const SPEICHER = 'spicele-spielstand';
  const $ = function (id) { return document.getElementById(id); };

  document.body.insertAdjacentHTML('afterbegin', S.druckbogen());
  $('marke').insertAdjacentHTML('afterbegin', S.motivBild('sternanis', '#b5481a'));

  let z = null;
  /* Was gerade angezeigt wird. Gehört nicht zum Spielstand. */
  const u = {
    ansicht: 'karte', ziel: null, fund: null, gericht: null, auswahl: [], ergebnis: null,
    misch: {}, mischName: '', mischErgebnis: null, bib: 'gewuerze', suche: '', region: '', teil: '', familie: '', alles: false, unterwegs: false
  };

  /* ---------- Helfer ---------- */

  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function euro(n) { return Math.round(n).toLocaleString('de-DE') + '\u00a0€'; }
  function mal(n, eins, viele) { return n + ' ' + (n === 1 ? eins : viele); }
  function prozent(x) { return Math.round(x * 100); }
  function formel(f) { return f.replace(/(\d+)/g, '<sub>$1</sub>'); }
  function sterne(n) { let t = ''; for (let i = 0; i < 3; i++) t += S.motivBild('sternanis', i < n ? '#b5481a' : '#d8cfe0'); return '<span class="sterne" role="img" aria-label="' + n + ' von 3 Sternen">' + t + '</span>'; }
  function zutat(id) { return S.zutat(z, id); }
  function gewuerz(id) { return G[id] || S.SILPHION; }
  function balken(ist, soll) { return '<span class="balken"><i style="width:' + Math.min(100, 100 * ist / soll) + '%"></i></span>'; }
  function aroma(k, extra) {
    return '<button class="aroma" style="' + streifen(A[k].familie) + '" data-a="aroma" data-x="' + k + '">' + A[k].name + (extra ? ' ' + extra : '') + '</button>';
  }
  function streifen(f) { return '--f:' + F[f].farbe + ';--t:' + S.schriftAuf(F[f].farbe); }
  function familienMarke(f) { return '<span class="aroma" style="' + streifen(f) + '">' + F[f].name + '</span>'; }
  function leitaromen(aromen, n) { return Object.keys(aromen).sort(function (a, b) { return aromen[b] - aromen[a]; }).slice(0, n || 99); }
  /* Diagramme auf schmalen Schirmen in echter Breite zeichnen, sonst schrumpft die Schrift mit */
  function breit(w) { return Math.min(w, Math.max(270, document.documentElement.clientWidth - 58)); }
  function kurz(k) { return A[k].name.replace(/ \(.*| und .*/, ''); }
  function gewuerzName(id) { return '<button class="name-knopf" data-a="gewuerz" data-x="' + id + '">' + esc(zutat(id).name) + '</button>'; }

  function meldung(text, art) {
    const d = document.createElement('div');
    d.className = 'meldung ' + (art || '');
    d.textContent = text;
    $('meldungen').appendChild(d);
    while ($('meldungen').children.length > 4) $('meldungen').firstChild.remove();
    setTimeout(function () { d.remove(); }, Math.max(3200, text.length * 65));
  }
  function speichere() { try { localStorage.setItem(SPEICHER, S.packe(z)); } catch (e) { /* privater Modus: Spiel läuft ohne Speichern */ } }

  /* Führt eine Aktion der Spiellogik aus, zeigt Fehler, prüft Ziele und zeichnet neu. */
  function tu(ergebnis, danach) {
    if (!ergebnis.ok) { meldung(ergebnis.grund, 'fehler'); return false; }
    if (danach) danach(ergebnis);
    S.pruefeZiele(z).forEach(function (t) { meldung('Ziel erreicht: ' + t.name + '. Belohnung ' + euro(t.lohn) + '.', 'ziel-da'); });
    speichere();
    zeige();
    return true;
  }
  function berichte(b) {
    if (!b.length) return;
    meldung(b.slice(0, 5).join(' · ') + (b.length > 5 ? ' · und ' + (b.length - 5) + ' weitere' : ''));
  }

  /* ---------- Rahmen ---------- */

  const BEREICHE = [
    ['karte', 'Weltkarte'], ['ort', 'Vor Ort'], ['markt', 'Markt'], ['garten', 'Garten'], ['kueche', 'Küche'],
    ['labor', 'Mischlabor'], ['restaurants', 'Restaurants'], ['bibliothek', 'Bibliothek'], ['ziele', 'Ziele']
  ];

  /* Zieht dem Spiel das Papier der Stadt an */
  let papier = null;
  function kleide(ort) {
    if (papier === ort) return;
    papier = ort;
    const o = S.PAPIER[ort], w = document.documentElement.style;
    w.setProperty('--p', o.p); w.setProperty('--q', o.q); w.setProperty('--grund', S.grund(ort));
    w.setProperty('--band', S.papierBild(ort)); w.setProperty('--etikett', S.etikett(o.p));
    $('papier-land').outerHTML = S.landMuster(ort);
    document.querySelector('meta[name=theme-color]').content = S.grund(ort);
  }

  function rahmen() {
    kleide(z.ort);
    let kraft = '';
    for (let i = 0; i < X.kraftProTag; i++) kraft += S.motivBild('chili', i < z.kraft ? '#d2222d' : '#ffffff');
    const ziel = S.ZIELE.find(function (t) { return !z.ziele[t.id]; });
    $('werte').innerHTML =
      (ziel ? '<button class="zettel" data-a="gehe" data-x="ziele"><b>' + ziel.name + '</b><span>' + ziel.text + '</span></button>' : '') +
      '<span class="neben">' + R[z.ort].stadt + '</span><span class="neben">' + S.rang(z).name + '</span>' +
      '<span class="kraft" role="img" aria-label="Kraft: ' + z.kraft + ' von ' + X.kraftProTag + '" title="Kraft: ' + z.kraft + ' von ' + X.kraftProTag + '">' + kraft + '</span>' +
      '<span class="geld">' + euro(z.geld) + '</span>' +
      '<button class="knopf klein" data-a="schlafe"' + (z.riech || u.unterwegs ? ' disabled' : '') + '>Tag ' + z.tag + ' beenden</button>';
    const reif = z.gaerten[z.ort] ? z.gaerten[z.ort].beete.filter(function (b) { return b && b.reif <= z.tag; }).length : 0;
    const schiene = $('schiene'), rollt = schiene.scrollLeft;
    schiene.innerHTML = BEREICHE.map(function (b) {
      return '<button data-a="gehe" data-x="' + b[0] + '"' + (u.ansicht === b[0] ? ' aria-current="page"' : '') + '>' + b[1] +
        (b[0] === 'garten' && reif ? '<span class="punkt" title="erntereif">' + reif + '</span>' : '') +
        (b[0] === 'ort' && z.riech ? '<span class="punkt">!</span>' : '') + '</button>';
    }).join('');
    schiene.scrollLeft = rollt;
    const aktiv = schiene.querySelector('[aria-current]');
    if (aktiv.offsetLeft < rollt || aktiv.offsetLeft + aktiv.offsetWidth > rollt + schiene.clientWidth) schiene.scrollLeft = aktiv.offsetLeft - (schiene.clientWidth - aktiv.offsetWidth) / 2;
  }

  function zeige() {
    document.title = BEREICHE.find(function (b) { return b[0] === u.ansicht; })[1] + ' – Spicele';
    rahmen();
    const haupt = $('ansicht'), aktiv = document.activeElement;
    let merke = null;
    if (aktiv && haupt.contains(aktiv)) {
      const d = aktiv.dataset;
      merke = { wahl: d.i ? '[data-i="' + d.i + '"]' : d.a ? '[data-a="' + d.a + '"]' + (d.x ? '[data-x="' + d.x + '"]' : '') : null, von: aktiv.selectionStart, bis: aktiv.selectionEnd };
    }
    const rollen = {};
    haupt.querySelectorAll('[data-rollt]').forEach(function (e) { rollen[e.dataset.rollt] = [e.scrollTop, e.scrollLeft]; });
    haupt.innerHTML = '<div class="ansicht' + (u.angekommen ? ' angekommen' : '') + '">' + ANSICHT[u.ansicht]() + '</div>';
    u.angekommen = false;
    haupt.querySelectorAll('[data-rollt]').forEach(function (e) {
      const r = rollen[e.dataset.rollt]; if (r) { e.scrollTop = r[0]; e.scrollLeft = r[1]; }
    });
    const pfanne = haupt.querySelector('canvas.pfanne');
    if (pfanne) malePfanne(pfanne);
    if (merke && merke.wahl) {
      const e = haupt.querySelector(merke.wahl);
      if (e && !e.disabled) { e.focus({ preventScroll: true }); if (e.dataset.i && e.setSelectionRange && merke.von !== undefined && merke.von !== null) try { e.setSelectionRange(merke.von, merke.bis); } catch (f) { /* Auswahlfelder */ } }
    }
  }
  function malePfanne(l) {
    l.width = l.height = 600;
    if (u.ansicht === 'kueche') S.malePfanne(l, D[u.gericht], u.auswahl.map(zutat));
    else S.malePfanne(l, { id: 'moerser', farbe: '#c9a06a' }, Object.keys(u.misch).map(zutat));
  }
  function gehe(a) {
    u.ansicht = a; u.fund = a === 'ort' ? u.fund : null;
    if (a !== 'kueche') { u.gericht = null; u.auswahl = []; u.ergebnis = null; }
    zeige(); window.scrollTo(0, 0);
  }
  /* Papierbahn mit Etikett, daneben drei Tüten: passende Gewürze, sonst aus dem eigenen Regal, je Bereich andere */
  function vorspann(titel, text, ids) {
    const alle = Object.keys(z.entdeckt).reverse(), ab = 3 * BEREICHE.findIndex(function (b) { return b[0] === u.ansicht; }) % alle.length;
    const da = (ids || []).concat(alle.slice(ab), alle).filter(function (id, i, l) { return z.entdeckt[id] && l.indexOf(id) === i; }).slice(0, 3);
    return '<div class="vorspann"><div class="etikett"><h1>' + titel + '</h1>' + (text ? '<p>' + text + '</p>' : '') + '</div><div class="faecher" aria-hidden="true">' + da.map(function (id) { return S.tuete(gewuerz(id)); }).join('') + '</div></div>';
  }

  /* Weiche Trennstellen für lange Zusammensetzungen wie Koriandersamen */
  function silben(name) { return name.replace(/([a-zäöüß]{4,})(blätter|blatt|blüte|samen|wurzel|pfeffer|schale|basilikum|beere|kraut|kresse|klee|körner|kerne|rinde|melisse|verbene|thymian|salbei|lauch|sellerie|chili|knospe|erbse|muskat|sprosse|kümmel|pulver|rauke|ranke|blume|baum|myrte|pollen|strauch|zwiebel|pflanze)/gi, '$1\u00AD$2'); }

  const ANSICHT = {};

  /* ---------- Weltkarte ---------- */

  const BESCHRIFTUNG = { // Versatz x, y und Ausrichtung, damit sich Namen nicht überdecken
    HH: [17, 2, 'start'], NO: [-16, 0, 'end'], MM: [-15, 9, 'end'], KA: [14, -8, 'start'], TR: [-4, -16, 'middle'], MA: [-16, 5, 'end'], AR: [14, 13, 'start'], IR: [16, 3, 'start'],
    ET: [-16, 5, 'end'], ZA: [16, 5, 'start'], WA: [-8, 26, 'end'], SA: [-16, 6, 'end'], MG: [16, 5, 'start'], NI: [16, 5, 'start'], SI: [15, 11, 'start'], CN: [0, -17, 'middle'],
    JP: [16, 5, 'start'], TH: [16, 8, 'start'], ID: [5, 27, 'middle'], AU: [-16, 5, 'end'], MX: [-16, 6, 'end'], KB: [16, 4, 'start'], SD: [-16, 5, 'end'], US: [0, -17, 'middle']
  };

  ANSICHT.karte = function () {
    const ziel = u.ziel || z.ort, r = R[ziel], reise = ziel === z.ort ? null : S.reise(z.ort, ziel);
    let svg = '<svg class="weltkarte" viewBox="8 -12 984 452" aria-label="Weltkarte mit 24 Reisezielen"><path class="land" fill="url(#papier-land)" d="' + S.landpfad + '"/><path class="see" d="' + S.seepfad + '"/>';
    if (reise) svg += '<path class="flug" d="' + S.flugbogen(z.ort, ziel) + '"/>';
    Object.values(R).forEach(function (o) {
      const p = S.projektion(o.lon, o.lat), alle = S.vonRegion[o.id].length, da = S.vonRegion[o.id].filter(function (id) { return z.entdeckt[id]; }).length;
      const b = BESCHRIFTUNG[o.id], um = 2 * Math.PI * 8.5;
      svg += '<g class="ort' + (z.besucht[o.id] ? ' besucht' : '') + (o.id === z.ort ? ' hier' : '') + (o.id === ziel ? ' gewaehlt' : '') + '" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')" data-a="ziel" data-x="' + o.id + '" tabindex="0" role="button" aria-label="' + o.stadt + ', ' + o.name + ', ' + da + ' von ' + alle + ' Gewürzen entdeckt">' +
        '<circle r="17" fill="transparent"/><circle class="scheibe" r="12"/><circle class="ring" r="8.5" transform="rotate(-90)" stroke-dasharray="' + (um * da / alle).toFixed(1) + ' 99"/><circle class="kern" r="5"/><circle class="wahl" r="15"/>' +
        '<text x="' + b[0] + '" y="' + b[1] + '" text-anchor="' + b[2] + '">' + o.stadt + '</text></g>';
    });
    if (u.unterwegs) svg += '<circle r="8" fill="#fff" stroke="#1d1326" stroke-width="4"><animateMotion dur="1s" fill="freeze" path="' + S.flugbogen(z.ort, ziel) + '"/></circle>';
    svg += '</svg>';
    const alle = S.vonRegion[ziel], da = alle.filter(function (id) { return z.entdeckt[id]; }).length;
    const rezepte = Object.values(D).filter(function (d) { return d.region === ziel; }), misch = Object.values(M).filter(function (m) { return m.region === ziel; });
    const zuTeuer = reise && z.geld < reise.kosten;
    return '<div class="atlas"><div class="karte-rahmen" data-rollt="karte">' + svg + '</div><div class="etikett"><h1>Weltkarte</h1><p>Der Ring um jede Stadt zeigt, wie viele ihrer Gewürze du schon entdeckt hast.</p></div></div>' +
      '<div class="spalten"><section class="tafel stapel"><div><h2 class="gross">' + r.stadt + '</h2><p class="leise">' + r.name + ', ' + r.kontinent + '</p></div><p>' + r.text + '</p>' +
      '<dl class="daten"><dt>Gewürze</dt><dd>' + da + ' von ' + alle.length + ' entdeckt</dd><dt>Klima</dt><dd>' + S.KLIMA[r.klima] + '</dd>' +
      '<dt>Gäste mögen</dt><dd class="aromen">' + r.vorliebe.map(familienMarke).join('') + '</dd>' +
      '<dt>Zu lernen</dt><dd>' + mal(rezepte.length, 'Rezept', 'Rezepte') + ' und ' + mal(misch.length, 'Gewürzmischung', 'Gewürzmischungen') + (z.besucht[ziel] ? ' (schon gelernt)' : '') + '</dd></dl>' +
      (reise
        ? '<div class="zeile"><button class="knopf" data-a="reise" data-x="' + ziel + '"' + (zuTeuer || z.riech || u.unterwegs ? ' disabled' : '') + '>Nach ' + r.stadt + ' reisen</button><span class="leise">' + euro(reise.kosten) + ', ' + mal(reise.tage, 'Tag', 'Tage') + ', ' + reise.km.toLocaleString('de-DE') + ' km' + (zuTeuer ? '. Dir fehlen ' + euro(reise.kosten - z.geld) + '.' : '') + '</span></div>'
        : '<div class="zeile"><button class="knopf" data-a="gehe" data-x="ort">In ' + r.stadt + ' umsehen</button><span class="leise">Du bist hier.</span></div>') +
      '</section><section class="tafel"><h2>Nächste Ziele</h2><div class="tabelle"><table><thead><tr><th>Stadt</th><th class="rechts">Neu</th><th class="rechts">Reise</th></tr></thead><tbody>' +
      Object.keys(R).filter(function (x) { return x !== z.ort; }).map(function (x) { return { x: x, r: S.reise(z.ort, x), neu: S.vonRegion[x].filter(function (id) { return !z.entdeckt[id]; }).length }; })
        .sort(function (a, b) { return a.r.kosten - b.r.kosten; }).slice(0, 8).map(function (o) {
          return '<tr><td><button class="name-knopf" data-a="ziel" data-x="' + o.x + '">' + R[o.x].stadt + '</button></td><td class="rechts">' + (o.neu || '✓') + '</td><td class="rechts">' + euro(o.r.kosten) + '</td></tr>';
        }).join('') + '</tbody></table></div></section></div>';
  };

  /* ---------- Vor Ort ---------- */

  function riechprobe() {
    const g = G[z.riech.id];
    return vorspann('Was riechst du da?', R[z.ort].orte[z.riech.ort] + ': Ein unbekannter Duft liegt in der Luft. Lies das Aromaprofil und rate, welches Gewürz es ist.') +
      '<section class="tafel stapel">' + S.profilbild(g.aromen, { breite: breit(940), hoehe: 230, titel: 'Aromaprofil des unbekannten Gewürzes' }) +
      '<ul class="nase">' + leitaromen(g.aromen, 4).map(function (k) { return '<li style="--f:' + F[A[k].familie].farbe + '"><span><b>' + A[k].name + '</b>' + A[k].geruch + '</span></li>'; }).join('') + '</ul>' +
      '<div class="antworten">' + z.riech.optionen.map(function (id) { return '<button class="antwort" data-a="rate" data-x="' + id + '">' + S.tuete(G[id], '', true) + '<span>' + G[id].name + '</span></button>'; }).join('') + '</div>' +
      '<p class="leise">Richtig geraten bringt vier Portionen und zweimal Saatgut. Daneben geraten bleibt dir immerhin eine Probe.</p></section>';
  }

  function fundkarte(f) {
    const g = gewuerz(f.id);
    const beute = f.menge + ' ' + (f.menge === 1 ? 'Portion' : 'Portionen') + (f.samen ? ' und ' + f.samen + '\u00A0×\u00A0Saatgut' : '');
    return '<section class="tafel fundkarte">' + S.tuete(g, 'gross') + '<div class="stapel" style="gap:11px">' +
      (f.art === 'fund' ? '<p class="urteil">Bekannter Duft</p>' : f.richtig ? '<p class="urteil gut">Richtig gerochen!</p>' : '<p class="urteil schlecht">Knapp daneben. Es war:</p>') +
      '<h2 class="gross">' + g.name + '</h2><p>' + g.text + '</p><div class="aromen">' + leitaromen(g.aromen, 4).map(function (k) { return aroma(k); }).join('') + '</div>' +
      '<div class="zeile"><b>' + beute + '</b><button class="text-knopf" data-a="gewuerz" data-x="' + g.id + '">Mehr in der Bibliothek</button></div></div></section>' +
      (f.silphion ? '<section class="tafel fundkarte">' + S.tuete(S.SILPHION, 'gross') + '<div class="stapel" style="gap:11px"><p class="urteil gut">Deine Bibliothek ist vollständig!</p><h2 class="gross">Silphion</h2><p>' + S.SILPHION.text + ' Und jetzt liegt ein Stängel zwischen deinen Tüten.</p></div></section>' : '');
  }

  ANSICHT.ort = function () {
    if (z.riech) return riechprobe();
    const r = R[z.ort], ids = S.vonRegion[z.ort], neu = ids.filter(function (id) { return !z.entdeckt[id]; }).length;
    return vorspann(r.stadt, r.text, ids.slice().sort(function (a, b) { return (G[b].regionen[0] === z.ort) - (G[a].regionen[0] === z.ort); })) + (u.fund ? fundkarte(u.fund) : '') +
      '<div class="fundorte">' + r.orte.map(function (o, i) {
        const x = S.offenAn(z, z.ort, i);
        return '<button class="fundort" data-a="erkunde" data-x="' + i + '"' + (z.kraft < 1 ? ' disabled' : '') + '><svg aria-hidden="true"><use href="#ort-' + S.ortsbild(o) + '" width="100%" height="100%"/></svg><span><b>' + o + '</b>' + (x.neu.length ? mal(x.neu.length, 'unbekannter Duft', 'unbekannte Düfte') : 'Alles entdeckt, Nachschub sammeln') + '</span></button>';
      }).join('') + '</div>' +
      (z.kraft < 1 ? '<div class="zeile"><p>Du bist müde. Morgen geht es weiter.</p><button class="knopf" data-a="schlafe">Tag beenden</button></div>' : '<p>Jede Suche kostet eine Kraft. Du hast noch ' + z.kraft + '.</p>') +
      '<section class="tafel"><h2>Gewürze dieser Region</h2><p class="leise" style="margin-bottom:20px">' + (ids.length - neu) + ' von ' + ids.length + ' entdeckt</p><div class="regal">' +
      ids.slice().sort(function (a, b) { return !!z.entdeckt[b] - !!z.entdeckt[a] || G[a].name.localeCompare(G[b].name, 'de'); }).map(glas).join('') + '</div></section>';
  };

  function glas(id) {
    const g = gewuerz(id), da = z.entdeckt[id] || u.alles && u.ansicht === 'bibliothek';
    return '<button class="glas' + (da ? '' : ' unbekannt') + '" data-a="gewuerz" data-x="' + id + '"' + (da ? '' : ' aria-label="Unbekanntes Gewürz"') + '>' + S.tuete(da ? g : null, 'mittel') + '<span>' + (da ? silben(g.name.replace(/ \(.*/, '')) : '?') + '</span>' +
      (z.vorrat[id] ? '<small>' + z.vorrat[id] + ' im Vorrat</small>' : '') + '</button>';
  }

  /* ---------- Markt ---------- */

  ANSICHT.markt = function () {
    const r = R[z.ort], hat = z.haendler[z.ort].hat;
    const eigene = Object.keys(z.vorrat).filter(zutat);
    const will = eigene.filter(function (id) { return !hat[id]; }).map(function (id) {
      const x = zutat(id), max = x.mischung ? X.haendlerMaxMischung : X.haendlerMaxGewuerz;
      return { id: id, x: x, n: Math.min(max, z.vorrat[id]), preis: S.ankauf(z, z.ort, id) };
    }).sort(function (a, b) { return b.n * b.preis - a.n * a.preis; });
    const willNicht = eigene.filter(function (id) { return hat[id]; });
    const sortiment = Object.keys(hat).filter(function (id) { return G[id]; });
    const bekannt = sortiment.filter(function (id) { return z.entdeckt[id]; }).sort(function (a, b) { return G[a].name.localeCompare(G[b].name, 'de'); });
    return vorspann(r.haendler, 'Hier wird nur gekauft, was im eigenen Regal fehlt. Was du verkaufst, hat der Laden danach selbst, bis es ausverkauft ist.', will.map(function (v) { return v.id; })) +
      '<div class="spalten"><section class="tafel"><h2>Das fehlt im Laden</h2>' +
      (will.length ? '<ul class="posten">' + will.map(function (v) {
        return '<li>' + S.tuete(v.x) + '<div>' + gewuerzName(v.id) + '<span class="leise">' + z.vorrat[v.id] + ' im Vorrat, ' + euro(v.preis) + ' je Portion</span></div><div class="tun">' +
          (v.n > 1 ? '<button class="knopf zweit klein" data-a="verkaufe" data-x="' + v.id + '" data-y="1">1 verkaufen</button>' : '') +
          '<button class="knopf klein" data-a="verkaufe" data-x="' + v.id + '" data-y="' + v.n + '">' + v.n + ' für ' + euro(v.n * v.preis) + '</button></div></li>';
      }).join('') + '</ul>' : '<p>Nichts aus deinem Vorrat fehlt hier. Sammle, ernte oder mische etwas Neues, oder reise weiter: In der Ferne sind deine Gewürze seltener und teurer.</p>') +
      (willNicht.length ? '<h2 style="margin:22px 0 8px">Das hat er selbst</h2><ul class="posten">' + willNicht.map(function (id) {
        return '<li class="aus">' + S.tuete(zutat(id)) + '<div>' + gewuerzName(id) + '<span class="leise">' + z.vorrat[id] + ' im Vorrat. Kauft er in ' + mal(Math.max(1, hat[id] - z.tag), 'Tag', 'Tagen') + ' wieder.</span></div></li>';
      }).join('') + '</ul>' : '') + '</section>' +
      '<section class="tafel"><h2>Sein Regal</h2><p class="leise" style="margin-bottom:8px">' + mal(sortiment.length - bekannt.length, 'Tüte trägt', 'Tüten tragen') + ' eine Schrift, die du noch nicht lesen kannst. Kaufen kannst du nur Gewürze, die du schon entdeckt hast.</p>' +
      (bekannt.length ? '<ul class="posten">' + bekannt.map(function (id) {
        const p = S.verkaufspreis(z, z.ort, id), s = S.saatpreis(id);
        return '<li>' + S.tuete(G[id]) + '<div>' + gewuerzName(id) + '<span class="leise">' + (z.vorrat[id] || 0) + ' im Vorrat' + (z.samen[id] ? ', ' + z.samen[id] + '\u00A0×\u00A0Saatgut' : '') + '</span></div><div class="tun"><button class="knopf zweit klein" data-a="kaufe" data-x="' + id + '" data-y="portion"' + (z.geld < p ? ' disabled' : '') + '>Portion ' + euro(p) + '</button>' +
          (G[id].wuchs ? '<button class="knopf zweit klein" data-a="kaufe" data-x="' + id + '" data-y="samen"' + (z.geld < s ? ' disabled' : '') + '>Saatgut ' + euro(s) + '</button>' : '') + '</div></li>';
      }).join('') + '</ul>' : '') + '</section></div>';
  };

  /* ---------- Garten ---------- */

  function pflanze(anteil) {
    const h = 14 + 74 * anteil, blatt = function (y, s) { return '<path d="M50 ' + y + 'C' + (50 + 14 * s) + ' ' + (y - 22) + ' ' + (50 + 36 * s) + ' ' + (y - 20) + ' ' + (50 + 40 * s) + ' ' + (y - 16) + 'C' + (50 + 34 * s) + ' ' + (y - 2) + ' ' + (50 + 16 * s) + ' ' + (y + 4) + ' 50 ' + y + 'Z" fill="' + (s < 0 ? '#3d9152' : '#23683b') + '"/>'; };
    let s = '<svg width="100" height="100" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 100V' + (100 - h) + '" stroke="#23683b" stroke-width="5"/>';
    [[0.05, 96, -1], [0.05, 92, 1], [0.35, 72, -1], [0.45, 64, 1], [0.7, 46, -1], [0.8, 38, 1]].forEach(function (b) { if (anteil >= b[0]) s += blatt(b[1], b[2]); });
    return s + '</svg>';
  }

  ANSICHT.garten = function () {
    const g = z.gaerten[z.ort], r = R[z.ort];
    const andere = Object.keys(z.gaerten).filter(function (x) { return x !== z.ort; });
    const fern = andere.length ? '<section class="tafel"><h2>Deine anderen Gärten</h2><ul class="posten">' + andere.map(function (x) {
      const b = z.gaerten[x].beete, reif = b.filter(function (y) { return y && y.reif <= z.tag; }).length;
      return '<li class="ohne"><div><b>' + R[x].stadt + '</b><span class="leise">' + b.filter(Boolean).length + ' von ' + b.length + ' Beeten bepflanzt, ' + reif + ' reif' + (z.gaerten[x].gaertner ? '. Die Gärtnerei erntet für dich.' : '') + '</span></div></li>';
    }).join('') + '</ul></section>' : '';
    if (!g) return vorspann('Ein Feld in ' + r.stadt, 'Das Klima ist ' + S.KLIMA[r.klima] + '. Heimische Gewürze wachsen hier ohne Glashaus.') +
      '<section class="tafel stapel"><p>Mit einem eigenen Feld baust du hier Gewürze an, die in Hamburg nur im Glashaus gedeihen. Es hat vier Beete.</p><div><button class="knopf" data-a="gartenkauf" data-x="feld"' + (z.geld < X.feldpacht ? ' disabled' : '') + '>Feld pachten für ' + euro(X.feldpacht) + '</button></div></section>' + fern;
    const reif = g.beete.filter(function (b) { return b && b.reif <= z.tag; }).length, frei = g.beete.filter(function (b) { return !b; }).length;
    const saat = Object.keys(z.samen).filter(function (id) { return G[id]; }).map(function (id) { return { id: id, ok: S.waechstIn(z, z.ort, id) }; })
      .sort(function (a, b) { return b.ok - a.ok || G[b.id].preis - G[a.id].preis; });
    const haus = { m: 'Mittelmeerhaus', t: 'Tropenhaus', g: 'Kühlhaus' };
    const kauf = function (was, name, text, preis) { return '<li class="ohne"><div><b>' + name + '</b><span class="leise">' + text + '</span></div><div class="tun"><button class="knopf zweit klein" data-a="gartenkauf" data-x="' + was + '"' + (z.geld < preis ? ' disabled' : '') + '>' + euro(preis) + '</button></div></li>'; };
    return vorspann('Garten in ' + r.stadt, 'Klima: ' + S.KLIMA[r.klima] + '. Kräuter und Samen sät man neu, Sträucher und Bäume tragen immer wieder.', g.beete.filter(Boolean).map(function (b) { return b.g; })) +
      '<section class="tafel stapel" style="gap:14px"><div class="zeile zwischen"><h2>' + mal(g.beete.length, 'Beet', 'Beete') + '</h2>' + (reif ? '<button class="knopf" data-a="ernteAlle">' + (reif === 1 ? 'Reifes Beet ernten' : 'Alle ' + reif + ' reifen Beete ernten') + '</button>' : '') + '</div><div class="beete">' +
      g.beete.map(function (b, i) {
        if (!b) return '<div class="beet leer"><div class="halm"></div><div class="erde">Leeres Beet</div></div>';
        const x = G[b.g], rest = b.reif - z.tag, a = rest <= 0 ? 1 : Math.max(b.alt ? 0.6 : 0.1, (z.tag - b.seit) / (b.reif - b.seit));
        return '<div class="beet"><div class="halm">' + pflanze(a) + (rest <= 0 ? S.motivBild(x.teil !== 'pulver' ? S.motiv(x) : x.familie === 'Nachtschattengewächse' ? 'chili' : 'beeren', x.farbe) : '') + '</div><div class="erde"><span>' + silben(x.name) + '</span>' + (rest <= 0
          ? '<button class="knopf hell klein" data-a="ernte" data-x="' + i + '">Ernten</button>'
          : '<span class="leise">reif in ' + mal(rest, 'Tag', 'Tagen') + '</span>') +
          (S.WUCHS[x.wuchs].dauer ? '<button class="text-knopf" data-a="rode" data-x="' + i + '">Roden</button>' : '') + '</div></div>';
      }).join('') + '</div></section><div class="spalten"><section class="tafel"><h2>Saatgut</h2>' +
      (saat.length ? '<ul class="posten">' + saat.map(function (s) {
        const x = G[s.id], w = S.WUCHS[x.wuchs];
        return '<li class="' + (s.ok ? '' : 'aus') + '">' + S.tuete(x) + '<div>' + gewuerzName(s.id) + '<span class="leise">' + z.samen[s.id] + '-mal. ' + w.name + ', reif in ' + mal(w.tage, 'Tag', 'Tagen') + ', etwa ' + w.ertrag + ' Portionen' + (s.ok ? '' : '. Braucht hier ein ' + haus[x.klima] + '.') + '</span></div><div class="tun"><button class="knopf klein" data-a="pflanze" data-x="' + s.id + '"' + (s.ok && frei ? '' : ' disabled') + '>Säen</button></div></li>';
      }).join('') + '</ul>' : '<p>Du hast kein Saatgut. Du findest es beim Erkunden oder kaufst es auf dem Markt.</p>') +
      '</section><div class="stapel"><section class="tafel"><h2>Ausbauen</h2><ul class="posten">' +
      (g.beete.length < X.beeteMax ? kauf('beet', 'Weiteres Beet', 'Bis zu zwölf Beete je Garten.', S.beetpreis(g)) : '') +
      Object.keys(haus).filter(function (k) { return k !== r.klima && !g.haus[k]; }).map(function (k) { return kauf(k, haus[k], 'Hier wächst dann alles aus ' + { m: 'mediterranem', t: 'tropischem', g: 'gemäßigtem' }[k] + ' Klima.', X.haeuser[k]); }).join('') +
      (g.gaertner ? '<li class="ohne"><div><b>Gärtnerei angestellt</b><span class="leise">Erntet und sät nach, auch wenn du reist.</span></div></li>' : kauf('gaertner', 'Gärtnerei anstellen', 'Erntet und sät nach, auch wenn du reist.', X.gaertner)) +
      '</ul></section>' + fern + '</div></div>';
  };

  /* ---------- Bewertungstafel (Küche und Labor) ---------- */

  function analyse(b, basis) {
    if (!b.bruecken.length && !b.kontraste.length) return '<p class="leise">Noch teilen die Zutaten kein Leitaroma. Suche Gewürze, die mit ' + (basis ? 'den Grundzutaten' : 'der ersten Zutat') + ' etwas gemeinsam haben.</p>';
    return (b.bruecken.length ? '<div class="stapel" style="gap:8px"><h3>Synergie durch gemeinsame Aromen</h3><ul class="bruecken">' + b.bruecken.slice(0, 5).map(function (x) {
      return '<li style="--f:' + F[A[x.id].familie].farbe + '"><span><b>' + A[x.id].name + '</b> verbindet ' + x.namen.map(esc).join(', ').replace(/, ([^,]*)$/, ' und $1') + '</span></li>';
    }).join('') + '</ul></div>' : '') +
      (b.kontraste.length ? '<div class="stapel" style="gap:8px"><h3>Kontrast durch Gegensätze</h3><ul class="bruecken">' + b.kontraste.slice(0, 4).map(function (k) {
        return '<li class="paar" style="--f:' + F[k[0]].farbe + ';--g:' + F[k[1]].farbe + '"><span><b>' + F[k[0]].name + ' und ' + F[k[1]].name + '</b>: ' + k[2] + '</span></li>';
      }).join('') + '</ul></div>' : '');
  }
  function messer(b) {
    return '<div class="messer"><div><span>Synergie</span><span class="balken"><i style="width:' + prozent(b.synergie) + '%"></i></span><span>' + prozent(b.synergie) + ' %</span></div>' +
      '<div class="kontrast"><span>Kontrast</span><span class="balken"><i style="width:' + prozent(b.kontrast) + '%"></i></span><span>' + prozent(b.kontrast) + ' %</span></div></div>';
  }
  /* Vorrat, sortiert nach Nähe zu dem, was schon im Topf ist */
  function vorratNachNaehe(im, basis, ohneMischung) {
    const partner = im.map(function (id) { const x = zutat(id); return { name: x.name, aromen: x.aromen }; });
    if (basis) partner.push({ name: 'Grundzutaten', aromen: basis });
    return Object.keys(z.vorrat).filter(function (id) { return zutat(id) && !(ohneMischung && (S.istMischung(id) || !G[id])); }).map(function (id) {
      const x = zutat(id); let best = { wert: 0 };
      partner.forEach(function (p) {
        if (p.name === x.name) return;
        const w = S.aehnlichkeit(p.aromen, x.aromen);
        if (w > best.wert) best = { wert: w, text: 'teilt ' + kurz(S.gemeinsam(p.aromen, x.aromen)[0]) };
      });
      return { id: id, x: x, wert: best.wert, text: best.text || 'eigenständig' };
    }).sort(function (a, b) { return b.wert - a.wert || a.x.name.localeCompare(b.x.name, 'de'); });
  }

  /* ---------- Küche ---------- */

  ANSICHT.kueche = function () {
    if (u.gericht) return kochen();
    const regionen = Object.keys(R).filter(function (r) { return z.besucht[r]; });
    const offen = Object.keys(D).filter(function (d) { return !S.gerichtBekannt(z, d); }).length;
    return vorspann('Küche', 'Du kochst an deinem Stand für sechs Gäste. Jede bereiste Region bringt neue Rezepte mit' + (offen ? '; ' + offen + ' warten noch auf dich.' : '.')) +
      '<section class="tafel stapel">' + regionen.map(function (r) {
        return '<div><h2>' + R[r].name + '</h2><div class="gerichte">' + Object.values(D).filter(function (d) { return d.region === r; }).map(function (d) {
          const e = z.gerichte[d.id], da = d.klassisch.filter(function (k) { return z.vorrat[k]; }).length;
          return '<button class="gericht" data-a="gericht" data-x="' + d.id + '"><span>' + d.name + '<br><span class="leise">' + (e ? e.gefunden.length + ' von ' + d.klassisch.length + ' klassischen Gewürzen gefunden' : 'noch nie gekocht') + (z.satt[z.ort + ':' + d.id] ? ', Gäste sind gerade satt' : '') + '</span></span>' + (e ? sterne(e.sterne) : da ? '<span class="leise" title="passendes Gewürz im Vorrat">kochbar</span>' : '') + '</button>';
        }).join('') + '</div></div>';
      }).join('') + '</section>';
  };

  function kochen() {
    const d = D[u.gericht], e = z.gerichte[d.id], im = u.auswahl.filter(function (id) { return z.vorrat[id]; });
    u.auswahl = im;
    const b = im.length ? S.gerichtBewerte(z, d.id, im) : null, kosten = d.kosten * X.teller;
    const steine = im.map(function (id) { const x = zutat(id); return '<button class="stein drin" data-a="gewuerzRaus" data-x="' + id + '" aria-label="' + esc(x.name) + ' entfernen">' + S.tuete(x, 'klein') + '<span>' + esc(x.name) + '</span></button>'; }).join('') +
      '<span class="stein leer">' + (d.plaetze - im.length ? 'Noch ' + mal(d.plaetze - im.length, 'Platz', 'Plätze') : 'Alle Plätze belegt') + '</span>';
    const gefunden = e && e.gefunden.length ? '<p class="leise">Klassisch und schon gefunden: ' + e.gefunden.map(function (id) { return G[id].name; }).join(', ') + ' (' + e.gefunden.length + ' von ' + d.klassisch.length + ')</p>' : '<p class="leise">Dieses Rezept kennt ' + mal(d.klassisch.length, 'klassisches Gewürz', 'klassische Gewürze') + '. Finde heraus, welche.</p>';
    return vorspann(d.name, d.text, im.length ? im : e ? e.gefunden : []) + '<div class="zeile"><button class="knopf klein" data-a="gerichtZu">Alle Rezepte</button></div>' + (u.ergebnis ? kochErgebnis(u.ergebnis) : '') +
      '<div class="spalten"><section class="tafel stapel"><div class="stapel" style="gap:6px"><h2>Im Topf</h2><p>Grundzutaten: ' + d.zutaten + '</p>' + gefunden + '</div><div class="wahl">' + steine + '</div>' +
      '<div class="zeile"><button class="knopf" data-a="koche"' + (im.length && z.kraft && z.geld >= kosten ? '' : ' disabled') + '>Kochen und servieren</button><span class="leise">Zutaten ' + euro(kosten) + ', eine Kraft, je eine Portion Gewürz' + (z.kraft ? '' : '. Du bist müde.') + (z.geld < kosten ? '. Dein Geld reicht nicht.' : '') + '</span>' +
      (e ? '<button class="text-knopf" data-a="besteWahl">Bestes Rezept einfüllen (' + e.punkte + ' Punkte)</button>' : '') + '</div>' +
      '<div class="stapel" style="gap:10px"><h2>Dein Vorrat</h2><p class="leise">Oben steht, was chemisch am besten zu dem passt, was schon im Topf ist.</p><div class="wahl vorrat" data-rollt="vorrat">' +
      (vorratNachNaehe(im, d.basis).filter(function (v) { return !im.includes(v.id); }).map(function (v) {
        return '<button class="stein" data-a="gewuerzRein" data-x="' + v.id + '"' + (im.length >= d.plaetze ? ' disabled' : '') + '>' + S.tuete(v.x, 'klein') + '<span>' + esc(v.x.name) + '<small>' + v.text + ', ' + z.vorrat[v.id] + ' da</small></span></button>';
      }).join('') || '<p>Dein Regal ist leer. Sammle vor Ort oder kaufe auf dem Markt.</p>') + '</div></div></section>' +
      '<section class="tafel stapel"><canvas class="pfanne" aria-hidden="true"></canvas>' + (b ? messer(b) +
        '<div><p class="leise">Oben deine Gewürze, unten die Grundzutaten. Ringe markieren gemeinsame Aromen.</p>' + S.profilbild(S.bewerte(im.map(function (id) { return zutat(id); }), null).profil, { unten: d.basis, breite: breit(460), hoehe: 250, titel: 'Aromaprofil von Gewürzen und Grundzutaten im Vergleich' }) + '</div>' + analyse(b, true)
        : '<div><p class="leise">Aromaprofil der Grundzutaten</p>' + S.profilbild(d.basis, { breite: 460, titel: 'Aromaprofil der Grundzutaten' }) + '</div>') + '</section></div>';
  }

  function kochErgebnis(k) {
    const b = k.bewertung, urteil = ['Die Gäste essen höflich auf.', 'Solide gewürzt.', 'Die Teller kommen leer zurück.', 'Stille am Tisch, dann Applaus.'][b.sterne];
    return '<section class="tafel stapel" style="gap:12px"><div class="zeile zwischen"><h2 class="gross">' + sterne(b.sterne) + ' ' + b.punkte + ' Punkte</h2><b>' + euro(k.einnahme) + ' eingenommen' + (k.satt ? ', weil viele schon satt waren nur wenig' : '') + '</b></div><p>' + urteil + ' ' + b.treffer.length + ' von ' + D[k.gericht].klassisch.length + ' klassischen Gewürzen waren dabei.</p>' +
      '<div class="wahl">' + k.ids.map(function (id, i) { return '<span class="stein ' + b.farben[i] + '">' + S.tuete(k.schalen[i], 'klein') + '<span>' + esc(k.schalen[i].name) + '</span></span>'; }).join('') + '</div>' +
      '<p class="leise">Grün gehört klassisch hinein, gelb ist chemisch verwandt, grau passt nicht dazu.</p></section>';
  }

  /* ---------- Mischlabor ---------- */

  ANSICHT.labor = function () {
    Object.keys(u.misch).forEach(function (id) { if (!z.vorrat[id]) delete u.misch[id]; else u.misch[id] = Math.min(u.misch[id], z.vorrat[id]); });
    const im = Object.keys(u.misch), b = im.length ? S.mischeBewerte(u.misch) : null;
    const buch = Object.values(M).sort(function (a, c) { return !!z.traditionen[c.id] - !!z.traditionen[a.id] || !!z.besucht[c.region] - !!z.besucht[a.region] || a.name.localeCompare(c.name, 'de'); });
    const lesbar = buch.filter(function (m) { return z.traditionen[m.id] || z.besucht[m.region]; });
    const e = u.mischErgebnis;
    return vorspann('Mischlabor', 'Eine gute Mischung teilt Leitaromen und setzt einen Gegenpol. Je höher beide Werte, desto mehr zahlt der Händler.') +
      (e ? '<section class="tafel fundkarte">' + S.tuete(zutat('m:' + e.mischung.id), 'gross') + '<div class="stapel" style="gap:8px"><p class="urteil gut">' + (e.entdeckt ? 'Traditionelle Mischung nachgemischt!' : e.neu ? 'Neue Hausmischung' : 'Nachschub gemischt') + '</p><h2 class="gross">' + esc(e.mischung.name) + '</h2><p>' + (e.mischung.tradition ? M[e.mischung.tradition].text : 'Harmonie ' + e.mischung.note + ' von 100. Vielleicht wird daraus einmal ein Klassiker.') + '</p><b>' + mal(e.bewertung.portionen, 'Portion', 'Portionen') + ' zu je etwa ' + euro(e.mischung.wert) + '</b></div></section>' : '') +
      '<div class="spalten"><section class="tafel stapel"><h2>Im Mörser</h2>' +
      (im.length ? '<ul class="posten">' + im.map(function (id) {
        return '<li>' + S.tuete(G[id]) + '<div>' + gewuerzName(id) + '<span class="leise">' + z.vorrat[id] + ' im Vorrat</span></div><div class="menge"><button data-a="weniger" data-x="' + id + '" aria-label="Weniger ' + G[id].name + '">−</button><b>' + u.misch[id] + '</b><button data-a="mehr" data-x="' + id + '" aria-label="Mehr ' + G[id].name + '"' + (u.misch[id] >= Math.min(9, z.vorrat[id]) ? ' disabled' : '') + '>+</button></div></li>';
      }).join('') + '</ul><div class="zeile"><input class="feld" data-i="mischName" maxlength="40" placeholder="Name deiner Mischung" aria-label="Name deiner Mischung" value="' + esc(u.mischName) + '"><button class="knopf" data-a="mische"' + (im.length < 2 ? ' disabled' : '') + '>Mischen</button><button class="text-knopf" data-a="leere">Mörser leeren</button></div>' : '<p>Wähle unten mindestens zwei Gewürze aus deinem Vorrat.</p>') +
      '<div class="stapel" style="gap:10px"><h2>Dein Vorrat</h2><div class="wahl vorrat" data-rollt="vorrat">' + vorratNachNaehe(im, null, true).filter(function (v) { return !im.includes(v.id); }).map(function (v) {
        return '<button class="stein" data-a="mehr" data-x="' + v.id + '"' + (im.length >= 12 ? ' disabled' : '') + '>' + S.tuete(v.x, 'klein') + '<span>' + v.x.name + '<small>' + (im.length ? v.text + ', ' : '') + z.vorrat[v.id] + ' da</small></span></button>';
      }).join('') + '</div></div></section><section class="tafel stapel"><canvas class="pfanne" aria-hidden="true"></canvas>' +
      (b && im.length > 1 ? messer(b) + '<p><b>Harmonie ' + b.note + ' von 100.</b> ' + mal(b.portionen, 'Portion', 'Portionen') + ' zu je etwa ' + euro(b.wert) + '.' + (b.tradition ? ' Das riecht nach einem alten Bekannten …' : '') + '</p>' + S.profilbild(b.profil, { breite: 460, titel: 'Aromaprofil der Mischung' }) + analyse(b, false) : '<p class="leise">Hier siehst du Synergie und Kontrast, sobald zwei Gewürze im Mörser liegen.</p>') + '</section></div>' +
      (z.mischungen.length ? '<section class="tafel"><h2>Deine Mischungen</h2><ul class="posten">' + z.mischungen.slice().reverse().map(function (m) {
        return '<li>' + S.tuete(zutat('m:' + m.id)) + '<div><b>' + esc(m.name) + '</b><span class="leise">Harmonie ' + m.note + ', ' + (z.vorrat['m:' + m.id] || 0) + ' im Vorrat. ' + Object.keys(m.teile).map(function (id) { return m.teile[id] + ' ' + G[id].name; }).join(', ') + '</span></div><div class="tun"><button class="knopf zweit klein" data-a="fuelle" data-x="m:' + m.id + '">Nachmischen</button></div></li>';
      }).join('') + '</ul></section>' : '') +
      '<section class="tafel"><h2>Buch der Mischungen</h2><p class="leise" style="margin-bottom:8px">' + Object.keys(z.traditionen).length + ' von ' + buch.length + ' nachgemischt. Weitere ' + (buch.length - lesbar.length) + ' Rezepte lernst du in Regionen, die du noch nicht besucht hast.</p><ul class="posten">' + lesbar.map(function (m) {
        const da = m.kern.every(function (k) { return z.vorrat[k]; });
        return '<li class="ohne"><div><b>' + m.name + '</b> ' + (z.traditionen[m.id] ? '<span class="gut" aria-label="nachgemischt">✓</span>' : '') + '<span class="leise">' + m.text + '</span><span class="leise">' + m.kern.map(function (k) { return z.entdeckt[k] ? (z.vorrat[k] ? '<b class="gut">' + G[k].name + '</b>' : G[k].name) : 'unbekanntes Gewürz (' + R[G[k].regionen[0]].stadt + ')'; }).join(', ') + '</span></div><div class="tun"><button class="knopf zweit klein" data-a="fuelle" data-x="' + m.id + '"' + (da ? '' : ' disabled') + '>Einfüllen</button></div></li>';
      }).join('') + '</ul></section>';
  };

  /* ---------- Restaurants ---------- */

  ANSICHT.restaurants = function () {
    const hier = z.restaurants[z.ort], preis = S.gruendungspreis(z), karte = S.kartenfaehig(z), r = R[z.ort];
    let s = vorspann('Restaurants', 'Jeden Tag kommen Gäste, auch wenn du reist. Jedes Gericht auf der Karte braucht alle ' + X.lieferTage + ' Tage je eine Portion seiner Gewürze aus deinem Vorrat.');
    if (!hier) s += '<section class="tafel stapel"><h2>Neues Restaurant in ' + r.stadt + '</h2><p>Die Gäste hier mögen es:</p><div class="aromen">' + r.vorliebe.map(familienMarke).join('') + '</div>' +
      (karte.length ? '<div class="zeile"><input class="feld" id="restaurantname" maxlength="32" placeholder="Name, z. B. Zum Sternanis" aria-label="Name des Restaurants"><button class="knopf" data-a="gruende"' + (z.geld < preis ? ' disabled' : '') + '>Gründen für ' + euro(preis) + '</button></div>' + (z.geld < preis ? '<p class="leise">Dir fehlen ' + euro(preis - z.geld) + '.</p>' : '')
        : '<p>Koche zuerst ein Gericht mit mindestens einem Stern. Nur solche Gerichte kommen auf die Karte.</p><div><button class="knopf" data-a="gehe" data-x="kueche">Zur Küche</button></div>') + '</section>';
    return s + Object.keys(z.restaurants).sort(function (a, b) { return (b === z.ort) - (a === z.ort); }).map(function (o) {
      const l = z.restaurants[o], st = X.restaurantStufen[l.stufe], n = X.restaurantStufen[l.stufe + 1];
      const frei = karte.filter(function (d) { return !l.karte.includes(d); }).map(function (d) { return { d: d, f: S.restaurantFaktor(z, o, d) * (D[d].preis - D[d].kosten) }; }).sort(function (a, b) { return b.f - a.f; });
      return '<section class="tafel stapel" style="gap:14px"><div class="zeile zwischen"><div><h2 style="font-size:1.6rem">' + esc(l.name) + '</h2><p class="leise">' + st.name + ' in ' + R[o].stadt + ', ' + st.gaeste + ' Gäste am Tag, seit Tag ' + l.seit + '</p></div><div class="rechts"><b>' + (l.letzter >= 0 ? '+' : '−') + euro(Math.abs(l.letzter)) + ' gestern</b><p class="leise">' + euro(l.gesamt) + ' insgesamt</p></div></div>' +
        '<div><h3>Karte (' + l.karte.length + ' von ' + st.karte + ')</h3>' + (l.karte.length ? '<ul class="posten">' + l.karte.map(function (d) {
          const fehlt = l.fehlt && l.fehlt[d];
          return '<li class="ohne"><div><b>' + D[d].name + '</b> ' + sterne(z.gerichte[d].sterne) + '<span class="leise">' + (fehlt ? '<b class="schlecht">Es fehlt: ' + fehlt.map(function (id) { const x = zutat(id); return x ? esc(x.name) : 'Mischung'; }).join(', ') + '</b>' : 'Gewürze: ' + z.gerichte[d].gewuerze.map(function (id) { const x = zutat(id); return esc(x.name) + ' (' + (z.vorrat[id] || 0) + ')'; }).join(', ')) + '</span></div><div class="tun"><button class="knopf zweit klein" data-a="karteRunter" data-x="' + o + '" data-y="' + d + '">Streichen</button></div></li>';
        }).join('') + '</ul>' : '<p>Die Karte ist noch leer.</p>') + '</div>' +
        (l.karte.length < st.karte && frei.length ? '<div class="stapel" style="gap:8px"><h3>Auf die Karte setzen</h3><div class="wahl">' + frei.slice(0, 12).map(function (x) { return '<button class="stein" data-a="karteRauf" data-x="' + o + '" data-y="' + x.d + '"><span>' + D[x.d].name + '<small>etwa ' + euro(x.f) + ' Gewinn je Gast</small></span></button>'; }).join('') + '</div></div>' : '') +
        (n ? '<div class="zeile"><button class="knopf zweit" data-a="baueAus" data-x="' + o + '"' + (z.geld < n.ausbau ? ' disabled' : '') + '>Ausbauen zum ' + n.name + ' für ' + euro(n.ausbau) + '</button><span class="leise">' + n.gaeste + ' Gäste, ' + n.karte + ' Gerichte</span></div>' : '') + '</section>';
    }).join('');
  };

  /* ---------- Bibliothek ---------- */

  ANSICHT.bibliothek = function () {
    const n = S.gefunden(z), a = S.aromenBekannt(z);
    return vorspann('Bibliothek', n + ' von ' + S.GESAMT + ' Gewürzen entdeckt, ' + a + ' von ' + Object.keys(A).length + ' Leitaromen entschlüsselt.') +
      '<div class="zeile zwischen"><div class="reiter"><button data-a="bib" data-x="gewuerze" aria-pressed="' + (u.bib === 'gewuerze') + '">Gewürze</button><button data-a="bib" data-x="aromen" aria-pressed="' + (u.bib === 'aromen') + '">Leitaromen</button></div>' +
      '<label class="haken"><input type="checkbox" data-i="alles"' + (u.alles ? ' checked' : '') + '>Nachschlagen: alles zeigen</label></div>' + (u.bib === 'gewuerze' ? regal() : aromenListe());
  };
  function wahl(name, wert, alle, optionen) {
    return '<select class="feld" data-i="' + name + '" aria-label="' + alle + '"><option value="">' + alle + '</option>' + optionen.map(function (o) { return '<option value="' + o[0] + '"' + (wert === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';
  }
  function regal() {
    const q = u.suche.trim().toLowerCase();
    const treffer = Object.values(G).filter(function (g) {
      const da = z.entdeckt[g.id] || u.alles;
      if (u.region && !g.regionen.includes(u.region)) return false;
      if ((q || u.teil || u.familie) && !da) return false;
      if (u.teil && g.teil !== u.teil) return false;
      if (u.familie && !Object.keys(g.aromen).some(function (k) { return A[k].familie === u.familie && g.aromen[k] >= 2; })) return false;
      return !q || (g.name + ' ' + g.latein + ' ' + g.familie + ' ' + Object.keys(g.aromen).map(function (k) { return A[k].name; }).join(' ')).toLowerCase().includes(q);
    }).sort(function (a, b) { return !!(z.entdeckt[b.id]) - !!(z.entdeckt[a.id]) || a.name.localeCompare(b.name, 'de'); });
    if (z.entdeckt.silphion && !u.region && !u.teil && !u.familie && (!q || 'silphion'.includes(q))) treffer.unshift(S.SILPHION);
    return '<section class="tafel stapel"><div class="filter"><input class="feld" type="search" data-i="suche" placeholder="Name, Lateinisch oder Aroma" aria-label="Gewürze suchen" value="' + esc(u.suche) + '">' +
      wahl('region', u.region, 'Alle Regionen', Object.values(R).map(function (r) { return [r.id, r.name]; })) + wahl('teil', u.teil, 'Alle Pflanzenteile', Object.entries(S.TEILE)) +
      wahl('familie', u.familie, 'Alle Aromafamilien', Object.keys(F).map(function (f) { return [f, F[f].name]; })) + '</div>' +
      (treffer.length ? '<p class="legende leise"><span><b>' + mal(treffer.length, 'Gewürz', 'Gewürze') + '</b></span><span>Papier: Herkunft</span><span>Streifen: Leitaromen</span><span>Etikett: rund günstig, achteckig mittel, gezackt kostbar</span></p><div class="regal">' + treffer.map(function (g) { return glas(g.id); }).join('') + '</div>' : '<p>Nichts gefunden. Gesucht wird nur unter entdeckten Gewürzen. Mit „Nachschlagen: alles zeigen“ durchsuchst du die ganze Bibliothek.</p>') + '</section>';
  }
  function aromenListe() {
    return '<section class="tafel stapel aromenbuch">' + Object.keys(F).map(function (f) {
      const liste = Object.values(A).filter(function (a) { return a.familie === f; });
      return '<div class="familie"><div class="familie-kopf" style="' + streifen(f) + '"><h2>' + F[f].name + '</h2><p>' + F[f].text + '</p></div>' + liste.map(function (a) {
        const da = u.alles || S.aromaBekannt(z, a.id), t = S.traeger(a.id);
        return '<div class="leitaroma' + (da ? '' : ' zu') + '"><div><button class="name-knopf" data-a="aroma" data-x="' + a.id + '">' + a.name + '</button><div class="formel">' + formel(a.formel) + '</div></div><div>' + a.geruch + '</div><div>' +
          (da ? t.filter(function (g) { return u.alles || z.entdeckt[g.id]; }).slice(0, 5).map(function (g) { return g.name; }).join(', ') : mal(t.length, 'Gewürz trägt', 'Gewürze tragen') + ' dieses Aroma. Finde eines davon.') + '<div class="formel">Auch in: ' + a.traeger + '</div></div></div>';
      }).join('') + '</div>';
    }).join('') + '</section>';
  }

  /* ---------- Fenster ---------- */

  function fenster(html, ort) {
    const d = $('fenster'), o = ort && S.PAPIER[ort];
    if (o) { d.style.setProperty('--p', o.p); d.style.setProperty('--q', o.q); d.style.setProperty('--band', S.papierBild(ort)); } else d.removeAttribute('style');
    d.innerHTML = '<div class="fenster-band"></div>' + ZU + '<div class="fenster-inhalt">' + html + '</div>';
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }
  const ZU = '<button class="schliessen" data-a="zu" aria-label="Schließen">×</button>';

  function steinchen(ids) {
    return '<div class="wahl">' + ids.map(function (x) {
      const g = gewuerz(x.id), da = z.entdeckt[x.id] || u.alles;
      return '<button class="stein" data-a="gewuerz" data-x="' + x.id + '">' + S.tuete(da ? g : null, 'klein') + '<span>' + (da ? g.name.replace(/ \(.*/, '') : 'Unbekannt') + '<small>' + x.text + '</small></span></button>';
    }).join('') + '</div>';
  }

  function zeigeGewuerz(id) {
    const g = gewuerz(id);
    if (S.istMischung(id)) return;
    const da = z.entdeckt[id] || u.alles;
    if (!da) return fenster('<div class="fenster-kopf">' + S.tuete(null, 'gross') + '<div class="stapel" style="gap:8px"><h2>Unbekanntes Gewürz</h2><p>Du findest es in ' + g.regionen.map(function (r) { return R[r].stadt; }).join(', ').replace(/, ([^,]*)$/, ' oder $1') + '.</p><p class="leise">Wer lieber gleich nachschlägt, schaltet in der Bibliothek „alles zeigen“ ein.</p></div></div>');
    const p = S.partner(id, 6);
    const gerichte = Object.values(D).filter(function (d) { return d.klassisch.includes(id) && (S.gerichtBekannt(z, d.id) && z.gerichte[d.id] && z.gerichte[d.id].gefunden.includes(id) || u.alles); });
    const misch = Object.values(M).filter(function (m) { return (m.kern.includes(id) || m.extra.includes(id)) && (z.besucht[m.region] || u.alles); });
    fenster('<div class="fenster-kopf">' + S.tuete(g, 'gross') + '<div class="stapel" style="gap:6px"><h2>' + g.name + '</h2><p class="leise"><i>' + g.latein + '</i>, ' + g.familie + '</p><p>' + g.text + '</p></div></div>' +
      (g.hinweis ? '<p class="hinweis">' + g.hinweis + '</p>' : '') +
      '<div>' + S.profilbild(g.aromen, { breite: breit(700), hoehe: 200, titel: 'Aromaprofil von ' + g.name }) + '</div><div class="aromen">' + leitaromen(g.aromen).map(function (k) { return aroma(k); }).join('') + '</div>' +
      '<dl class="daten"><dt>Verwendet werden</dt><dd>' + S.TEILE[g.teil] + '</dd><dt>Zu finden in</dt><dd>' + (g.legende ? 'nirgends mehr' : g.regionen.map(function (r) { return R[r].stadt; }).join(', ')) + '</dd><dt>Anbau</dt><dd>' + (g.wuchs ? S.WUCHS[g.wuchs].name + ', ' + S.KLIMA[g.klima] + 'es Klima, reif nach ' + mal(S.WUCHS[g.wuchs].tage, 'Tag', 'Tagen') : 'nicht möglich, nur Sammeln oder Handwerk') + '</dd><dt>Richtpreis</dt><dd>' + euro(g.preis) + ' je Portion, du hast ' + (z.vorrat[id] || 0) + '</dd></dl>' +
      '<div class="zwei"><div class="stapel" style="gap:10px;align-content:start"><h3>Verstärkt sich mit</h3>' + (p.synergie.length ? steinchen(p.synergie.map(function (x) { return { id: x.id, text: prozent(x.wert) + ' % über ' + kurz(x.teilt[0]) }; })) : '<p class="leise">Kein anderes Gewürz teilt diese Leitaromen. Es steht für sich.</p>') + '</div>' +
      '<div class="stapel" style="gap:10px;align-content:start"><h3>Balanciert sich mit</h3>' + (p.kontrast.length ? steinchen(p.kontrast.map(function (x) { return { id: x.id, text: F[x.grund[0]].name + ' und ' + F[x.grund[1]].name }; })) : '<p class="leise">Kein klarer Gegenpol.</p>') + '</div></div>' +
      (gerichte.length || misch.length ? '<dl class="daten">' + (gerichte.length ? '<dt>Gerichte</dt><dd>' + gerichte.map(function (d) { return d.name; }).join(', ') + '</dd>' : '') + (misch.length ? '<dt>Mischungen</dt><dd>' + misch.map(function (m) { return m.name; }).join(', ') + '</dd>' : '') + '</dl>' : ''), g.regionen && g.regionen[0]);
  }

  function zeigeAroma(k) {
    const a = A[k], t = S.traeger(k), p = {}; p[k] = 1;
    const partner = S.KONTRASTE.filter(function (x) { return x[0] === a.familie || x[1] === a.familie; }).slice(0, 5);
    fenster('<div class="fenster-kopf schlicht"><div class="stapel" style="gap:8px"><h2>' + a.name + '</h2><div class="zeile">' + familienMarke(a.familie) + '<span class="leise">' + formel(a.formel) + (a.ri ? ', Retentionsindex etwa ' + a.ri : ', nicht flüchtig') + '</span></div><p>' + a.geruch + '.</p></div></div>' +
      '<div>' + S.profilbild(p, { breite: breit(700), hoehe: 130, titel: 'Lage von ' + a.name + ' im Aromaprofil' }) + '</div>' +
      '<div class="stapel" style="gap:10px"><h3>Bekannteste Gewürze mit diesem Aroma</h3>' + steinchen(t.slice(0, 12).map(function (g) { return { id: g.id, text: ['', 'Begleitnote', 'prägend', 'Leitaroma'][g.aromen[k]] }; })) + (t.length > 12 ? '<p class="leise">und ' + (t.length - 12) + ' weitere</p>' : '') + '</div>' +
      '<dl class="daten"><dt>Auch in</dt><dd>' + a.traeger + '</dd></dl>' +
      '<div class="stapel" style="gap:8px"><h3>Guter Kontrast</h3><ul class="bruecken">' + partner.map(function (x) { const f = x[0] === a.familie ? x[1] : x[0]; return '<li style="--f:' + F[f].farbe + '"><span><b>' + F[f].name + '</b>: ' + x[2] + '</span></li>'; }).join('') + '</ul></div>');
  }

  function willkommen() {
    fenster('<div class="fenster-kopf schlicht"><div class="stapel eng"><h2>Die Chemie des Würzens</h2><p>Du startest in Hamburg mit einem kleinen Garten, sechs Gewürzen und ' + euro(X.startgeld) + '. Irgendwo da draußen warten ' + (S.GESAMT - 6) + ' weitere.</p></div></div>' +
      '<ul class="nase"><li style="--f:var(--gut)"><span><b>Synergie</b>Teilen zwei Zutaten ein Leitaroma, verstärken sie sich. Lavendel und Koriandersamen verbindet Linalool.</span></li>' +
      '<li style="--f:#e0562a"><span><b>Kontrast</b>Gegensätzliche Aromafamilien halten sich im Gleichgewicht, etwa Zitrus und Schärfe.</span></li>' +
      '<li style="--f:#ffd23a"><span><b>Handel</b>Der Gewürzhändler kauft nur, was er nicht selbst hat. Was hier jeder im Garten hat, ist anderswo selten.</span></li></ul>' +
      '<div class="zeile"><button class="knopf" data-a="los">Hamburg erkunden</button></div>');
  }

  /* ---------- Ziele ---------- */

  ANSICHT.ziele = function () {
    const r = S.rang(z);
    return vorspann(r.name, r.naechster ? 'Ruf ' + z.ruf + '. Ab ' + r.naechster[0] + ' erreichst du den Rang ' + r.naechster[1] + '.' : 'Ruf ' + z.ruf + '. Höher geht es nicht.') +
      '<div class="spalten"><section class="tafel"><h2>Ziele</h2>' + S.ZIELE.map(function (t) {
        const da = z.ziele[t.id], ist = Math.min(t.ist(z), t.soll);
        return '<div class="ziel' + (da ? ' erreicht' : '') + '">' + S.motivBild('sternanis', da ? '#b5481a' : '#5a4d66') + '<div><b>' + t.name + '</b><p class="leise">' + t.text + (da ? ' Erreicht an Tag ' + da + '.' : ' Stand: ' + ist + ' von ' + t.soll + '.') + '</p>' + (da ? '' : balken(ist, t.soll)) + '</div><b>' + euro(t.lohn) + '</b></div>';
      }).join('') + '</section><div class="stapel"><section class="tafel"><h2>In Zahlen</h2><dl class="daten"><dt>Verdient</dt><dd>' + euro(z.stat.verdient) + '</dd><dt>Verkauft</dt><dd>' + z.stat.verkauft + ' Portionen</dd><dt>Geerntet</dt><dd>' + z.stat.geerntet + ' Portionen</dd><dt>Gereist</dt><dd>' + z.stat.km.toLocaleString('de-DE') + ' km</dd><dt>Richtig gerochen</dt><dd>' + z.stat.richtig + ' von ' + (z.stat.richtig + z.stat.falsch) + '</dd></dl></section>' +
      '<section class="tafel"><h2>Tagebuch</h2><ul class="chronik">' + z.chronik.slice(0, 14).map(function (c) { return '<li><span class="leise">Tag ' + c.tag + '</span><span>' + esc(c.text) + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="tafel stapel" style="gap:12px"><h2>Spielstand</h2><p class="leise">Das Spiel speichert nach jedem Zug in diesem Browser. Mit einer Datei nimmst du den Stand auf ein anderes Gerät mit.</p><div class="zeile"><button class="knopf zweit klein" data-a="sichern">Als Datei sichern</button><button class="knopf zweit klein" data-a="laden">Aus Datei laden</button><button class="knopf zweit klein" data-a="neuFragen">Neues Spiel</button></div><input type="file" id="datei" accept=".json,application/json" hidden></section></div></div>';
  };

  /* ---------- Aktionen ---------- */

  const AKTION = {
    gehe: function (x) { gehe(x); },
    ziel: function (x) { if (!u.unterwegs) { u.ziel = x; zeige(); } },
    reise: function (x) {
      const r = S.reise(z.ort, x);
      if (z.geld < r.kosten) return meldung('Dafür fehlen dir ' + euro(r.kosten - z.geld) + '.', 'fehler');
      const an = function () {
        u.unterwegs = false; u.ziel = null; u.fund = null;
        tu(S.reiseNach(z, x), function (e) {
          u.ansicht = 'ort'; u.angekommen = true;
          const n = Object.values(D).filter(function (d) { return d.region === x; }).length, m = Object.values(M).filter(function (d) { return d.region === x; }).length;
          meldung('Angekommen in ' + R[x].stadt + '.' + (e.neu ? ' Du lernst ' + mal(n, 'Rezept', 'Rezepte') + ' und ' + mal(m, 'Mischung', 'Mischungen') + '.' : ''));
          berichte(e.bericht);
        });
        window.scrollTo(0, 0);
      };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return an();
      u.unterwegs = true; u.ziel = x; zeige();
      setTimeout(an, 1050);
    },
    schlafe: function () { tu(S.schlafe(z), function (e) { u.fund = null; if (e.bericht.length) berichte(e.bericht); else meldung('Tag ' + z.tag + ' beginnt.'); }); },
    erkunde: function (x) { tu(S.erkunde(z, Number(x)), function (e) { u.fund = e.art === 'fund' ? e : null; }); window.scrollTo(0, 0); },
    rate: function (x) { tu(S.rate(z, x), function (e) { u.fund = e; }); window.scrollTo(0, 0); },
    gewuerz: zeigeGewuerz, aroma: zeigeAroma,
    zu: function () { $('fenster').close(); },
    los: function () { $('fenster').close(); gehe('ort'); },
    verkaufe: function (x, y) { const n = zutat(x).name; tu(S.verkaufe(z, x, Number(y)), function (e) { meldung(e.menge + ' × ' + n + ' für ' + euro(e.erloes) + ' verkauft.'); }); },
    kaufe: function (x, y) { tu(S.kaufe(z, x, y)); },
    pflanze: function (x) { tu(S.pflanze(z, z.gaerten[z.ort].beete.indexOf(null), x)); },
    ernte: function (x) { tu(S.ernte(z, Number(x)), function (e) { meldung(e.menge + ' × ' + G[e.id].name + ' geerntet' + (e.samen ? ', dazu ' + e.samen + '\u00A0×\u00A0Saatgut' : '') + '.'); }); },
    ernteAlle: function () {
      const e = z.gaerten[z.ort].beete.map(function (b, i) { return b && b.reif <= z.tag ? S.ernte(z, i) : null; }).filter(Boolean);
      const summe = {}; e.forEach(function (x) { summe[x.id] = (summe[x.id] || 0) + x.menge; });
      tu({ ok: true }, function () { meldung('Geerntet: ' + Object.keys(summe).map(function (id) { return summe[id] + ' × ' + G[id].name; }).join(', ') + '.'); });
    },
    rode: function (x) { tu(S.rode(z, Number(x))); },
    gartenkauf: function (x) { tu(S.kaufeGarten(z, x)); },
    gericht: function (x) { u.gericht = x; u.auswahl = []; u.ergebnis = null; zeige(); window.scrollTo(0, 0); },
    gerichtZu: function () { u.gericht = null; u.auswahl = []; u.ergebnis = null; zeige(); },
    gewuerzRein: function (x) { if (!u.auswahl.includes(x) && u.auswahl.length < D[u.gericht].plaetze) u.auswahl.push(x); zeige(); },
    gewuerzRaus: function (x) { u.auswahl = u.auswahl.filter(function (y) { return y !== x; }); zeige(); },
    besteWahl: function () {
      const w = z.gerichte[u.gericht].gewuerze; u.auswahl = w.filter(function (id) { return z.vorrat[id]; });
      if (u.auswahl.length < w.length) meldung('Im Vorrat fehlt: ' + w.filter(function (id) { return !z.vorrat[id]; }).map(function (id) { return zutat(id).name; }).join(', '), 'fehler');
      zeige();
    },
    koche: function () {
      const ids = u.auswahl.slice(), schalen = ids.map(zutat);
      if (tu(S.koche(z, u.gericht, ids), function (e) { u.ergebnis = Object.assign(e, { gericht: u.gericht, ids: ids, schalen: schalen }); })) window.scrollTo(0, 0);
    },
    mehr: function (x) { if ((u.misch[x] || 0) < Math.min(9, z.vorrat[x] || 0)) u.misch[x] = (u.misch[x] || 0) + 1; zeige(); },
    weniger: function (x) { if (--u.misch[x] <= 0) delete u.misch[x]; zeige(); },
    leere: function () { u.misch = {}; zeige(); },
    fuelle: function (x) {
      u.misch = {}; u.mischErgebnis = null;
      const m = S.istMischung(x) ? S.mischung(z, x) : null;
      const teile = m ? m.teile : M[x].kern.reduce(function (t, k) { t[k] = 1; return t; }, {});
      const fehlt = Object.keys(teile).filter(function (k) { return (z.vorrat[k] || 0) < teile[k]; });
      Object.keys(teile).forEach(function (k) { if (z.vorrat[k]) u.misch[k] = Math.min(teile[k], z.vorrat[k]); });
      if (fehlt.length) meldung('Zu wenig im Vorrat: ' + fehlt.map(function (k) { return G[k].name; }).join(', '), 'fehler');
      zeige(); window.scrollTo(0, 0);
    },
    mische: function () { if (tu(S.mische(z, Object.assign({}, u.misch), u.mischName), function (e) { u.mischErgebnis = e; u.misch = {}; u.mischName = ''; })) window.scrollTo(0, 0); },
    gruende: function () { const n = $('restaurantname').value; tu(S.gruende(z, n), function () { meldung('Eröffnet! Jetzt braucht die Karte noch Gerichte.'); }); },
    baueAus: function (x) { tu(S.baueAus(z, x)); },
    karteRauf: function (x, y) { tu(S.setzeKarte(z, x, y, true)); },
    karteRunter: function (x, y) { tu(S.setzeKarte(z, x, y, false)); },
    bib: function (x) { u.bib = x; zeige(); },
    sichern: function () {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([S.packe(z)], { type: 'application/json' }));
      a.download = 'spicele-tag-' + z.tag + '.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    },
    laden: function () { $('datei').click(); },
    neuFragen: function () { fenster('<div class="fenster-kopf schlicht"><h2>Neues Spiel beginnen?</h2></div><p>Dein jetziger Spielstand von Tag ' + z.tag + ' mit ' + S.gefunden(z) + ' Gewürzen wird dabei gelöscht.</p><div class="zeile"><button class="knopf" data-a="neu">Löschen und neu beginnen</button><button class="knopf zweit" data-a="zu">Weiterspielen</button></div>'); },
    neu: function () { $('fenster').close(); starte(S.neuesSpiel()); speichere(); willkommen(); }
  };

  document.addEventListener('click', function (e) {
    if (e.target === $('fenster')) return $('fenster').close(); // Klick neben das Fenster
    const t = e.target.closest('[data-a]');
    if (!t || t.disabled || u.unterwegs && t.dataset.a !== 'zu') return;
    AKTION[t.dataset.a](t.dataset.x, t.dataset.y);
  });
  document.addEventListener('keydown', function (e) {
    const t = e.target.closest && e.target.closest('g[data-a]');
    if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); AKTION[t.dataset.a](t.dataset.x); }
  });
  document.addEventListener('input', function (e) {
    const n = e.target.dataset.i;
    if (!n) return;
    if (n === 'mischName') { u.mischName = e.target.value; return; }
    u[n] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    zeige();
  });
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'datei' || !e.target.files[0]) return;
    e.target.files[0].text().then(function (t) {
      const neu = S.entpacke(t);
      const vorher = z, falsch = 'Diese Datei enthält keinen gültigen Spicele-Spielstand.';
      if (!neu) return meldung(falsch, 'fehler');
      try { starte(neu); } catch (x) { starte(vorher); return meldung(falsch, 'fehler'); }
      speichere(); meldung('Spielstand von Tag ' + neu.tag + ' geladen.');
    });
  });

  function starte(zustand) {
    z = zustand;
    Object.assign(u, { ansicht: z.riech ? 'ort' : 'karte', ziel: null, fund: null, gericht: null, auswahl: [], ergebnis: null, misch: {}, mischName: '', mischErgebnis: null, unterwegs: false });
    zeige();
    const karte = document.querySelector('.karte-rahmen');
    if (karte) karte.scrollLeft = S.projektion(R[z.ort].lon, R[z.ort].lat)[0] / 1000 * karte.scrollWidth - karte.clientWidth / 2;
  }

  let alt = null;
  try { alt = S.entpacke(localStorage.getItem(SPEICHER) || ''); } catch (e) { /* kein Speicherzugriff */ }
  if (alt) {
    try { starte(alt); } catch (e) { // beschädigter Stand: beiseitelegen statt überschreiben
      try { localStorage.setItem(SPEICHER + '-defekt', localStorage.getItem(SPEICHER)); } catch (x) { /* kein Speicherzugriff */ }
      alt = null;
    }
  }
  if (!alt) { starte(S.neuesSpiel()); willkommen(); }
})(globalThis.Spicele);
