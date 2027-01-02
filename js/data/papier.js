/* Spicele – Tütenpapier
 *
 * Jede Stadt bedruckt ihr eigenes Gewürzpapier. Es färbt das ganze Spiel, solange man dort ist,
 * und jede Gewürztüte trägt das Papier ihrer Herkunft.
 *
 *   p = Druckfarbe (trägt weiße Schrift), q = Papierfarbe (trägt dunkle Schrift), a = dritte Farbe
 *   b, h = Größe der Kachel, m = Zeichnung. Darin stehen P, Q, A, W und T für Druck, Papier,
 *   dritte Farbe, Weiß und Tinte.
 */
(function (S) {
  'use strict';

  S.TINTE = '#1d1326';

  const dreh = function (teil, winkel, x, y) {
    return winkel.map(function (w) { return '<g transform="rotate(' + w + ' ' + x + ' ' + y + ')">' + teil + '</g>'; }).join('');
  };
  const an = function (teil, orte) {
    return orte.map(function (o) { return '<g transform="translate(' + o[0] + ' ' + o[1] + ')">' + teil + '</g>'; }).join('');
  };
  const kreise = function (x, y, radien) {
    return radien.map(function (r, i) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + 'PQ'[i % 2] + '"/>'; }).join('');
  };
  const V = [0, 90, 180, 270];

  const TULPE = '<path fill="P" d="M0 0C-13 -4 -14 -19 -9 -30C-5 -21 -3 -20 0 -33C3 -20 5 -21 9 -30C14 -19 13 -4 0 0Z"/><path fill="A" d="M0 -4C-5 -8 -5 -16 0 -22C5 -16 5 -8 0 -4Z"/><path fill="P" d="M-1 0C-3 14 -20 12 -24 -3C-16 4 -8 2 -1 0ZM1 0C3 14 20 12 24 -3C16 4 8 2 1 0Z"/>';
  const STERN8 = '<path fill="F" d="M-21.2 -21.2H21.2V21.2H-21.2Z"/><path fill="F" d="M0 -30L30 0L0 30L-30 0Z"/>';
  const stern8 = function (f, s) { return '<g transform="translate(30 30)scale(' + s + ')">' + STERN8.replace(/"F"/g, '"' + f + '"') + '</g>'; };
  const STERN6 = '<path fill="P" d="M26 0L13 7.5V22.5L0 15L-13 22.5V7.5L-26 0L-13 -7.5V-22.5L0 -15L13 -22.5V-7.5Z"/><path fill="Q" d="M13 0L6.5 11.3H-6.5L-13 0L-6.5 -11.3H6.5Z"/><circle r="5" fill="A"/>';
  const BLUME = '<path d="M0 26V4" stroke="P" stroke-width="3"/><path fill="P" d="M0 22C-4 12 -14 12 -16 6C-8 6 0 10 0 22ZM0 22C4 12 14 12 16 6C8 6 0 10 0 22Z"/>' + dreh('<ellipse cy="-10" rx="5" ry="7.5" fill="P"/>', [0, 72, 144, 216, 288], 0, -4).replace(/0 -4\)/g, '0 -4)') + '<circle cy="-4" r="4.5" fill="A"/>';

  S.PAPIER = {
    HH: { p: '#ab1a17', q: '#ffc4d4', a: '#7d1020', voll: true, b: 72, h: 36, name: 'Backstein der Speicherstadt',
      m: '<path fill="P" d="M1.5 1.5H46.5V16.5H1.5ZM25.5 19.5H70.5V34.5H25.5Z"/><path fill="A" d="M49.5 1.5H70.5V16.5H49.5ZM1.5 19.5H22.5V34.5H1.5Z"/>' },
    NO: { p: '#1c3f94', q: '#bfe4ff', a: '#e0343f', b: 56, h: 56, name: 'Selburose aus Strick',
      m: dreh('<path fill="P" d="M27 25V13L17 3V15ZM29 25V13L39 3V15Z"/>', V, 28, 28) + '<path fill="A" d="M0 -6L6 0L0 6L-6 0ZM56 -6L62 0L56 6L50 0ZM0 50L6 56L0 62L-6 56ZM56 50L62 56L56 62L50 56Z"/>' },
    MM: { p: '#0b5aa6', q: '#ffe04a', a: '#f2701d', b: 60, h: 60, name: 'Majolika',
      m: [[0, 0], [60, 0], [0, 60], [60, 60]].map(function (k) { return kreise(k[0], k[1], [22, 16, 9]); }).join('') + dreh('<path fill="P" d="M30 28C20 18 24 8 30 2C36 8 40 18 30 28Z"/>', V, 30, 30) + '<circle cx="30" cy="30" r="5" fill="A"/>' },
    KA: { p: '#7c1c4e', q: '#ffbfa3', a: '#1f6f78', b: 48, h: 48, name: 'Teppich aus Tuschetien',
      m: '<path fill="P" d="M24 1L47 24L24 47L1 24Z"/><path fill="Q" d="M24 10L38 24L24 38L10 24Z"/><path fill="A" d="M24 16L32 24L24 32L16 24Z"/><path fill="P" d="M0 0H9L0 9ZM48 0V9L39 0ZM0 48V39L9 48ZM48 48H39L48 39Z"/>' },
    TR: { p: '#00636f', q: '#ffcdbd', a: '#d92f2f', b: 64, h: 84, name: 'Tulpen aus İznik', m: an(TULPE, [[16, 50], [48, 92], [48, 8]]) },
    MA: { p: '#3a34c4', q: '#ffd23a', a: '#e0452f', b: 60, h: 60, name: 'Zellij', m: stern8('P', 1) + stern8('Q', 0.66) + stern8('P', 0.42) + stern8('A', 0.18) },
    AR: { p: '#00635c', q: '#ecd6ff', a: '#00635c', b: 40, h: 40, name: 'Maschrabiyya-Gitter',
      m: '<path d="M0 20H40M20 0V40" stroke="P" stroke-width="4"/><path d="M0 0L40 40M40 0L0 40" stroke="P" stroke-width="2.5"/>' + kreise(20, 20, [10, 5]) + [[0, 0], [40, 0], [0, 40], [40, 40]].map(function (k) { return kreise(k[0], k[1], [7]); }).join('') },
    IR: { p: '#0a48a8', q: '#7be6dc', a: '#ffd23a', b: 52, h: 90, name: 'Girih', m: an(STERN6, [[0, 0], [52, 0], [26, 45], [0, 90], [52, 90]]) },
    ET: { p: '#0d6a3c', q: '#ffdf58', a: '#d6322b', b: 40, h: 64, name: 'Tibeb-Borte',
      m: '<path fill="P" d="M0 0H40V5H0ZM0 9H40V11H0ZM20 15L38 33L20 51L2 33Z"/><path fill="Q" d="M20 23L30 33L20 43L10 33Z"/><path fill="A" d="M17.5 27H22.5V30.5H26V35.5H22.5V39H17.5V35.5H14V30.5H17.5ZM0 18L7 25L0 32ZM40 18V32L33 25ZM0 35L7 42L0 49ZM40 35V49L33 42Z"/><path fill="P" d="M0 55H40V57H0Z"/>' },
    ZA: { p: '#b13405', q: '#b4f0e2', a: '#1d1326', b: 64, h: 64, name: 'Kanga mit Cashew',
      m: an('<path fill="P" d="M-2 24C-18 24 -22 8 -14 -3C-7 -13 9 -11 9 -24C20 -8 18 24 -2 24Z"/><path fill="Q" d="M-3 17C-12 16 -14 6 -8 -1C-4 -6 4 -7 8 -12C13 0 8 18 -3 17Z"/><circle cx="-1" cy="7" r="5" fill="A"/>', [[24, 32]]) + '<g fill="P"><circle cx="54" cy="6" r="4"/><circle cx="54" cy="22" r="4"/><circle cx="54" cy="38" r="4"/><circle cx="54" cy="54" r="4"/></g>' },
    WA: { p: '#ad0f1c', q: '#ffc81e', a: '#0c6b38', b: 56, h: 56, name: 'Kente',
      m: an('<path fill="P" d="M0 0H28V6H0ZM0 22H28V28H0Z"/><path fill="A" d="M0 9H28V12H0ZM0 16H28V19H0Z"/>', [[0, 0], [28, 28]]) + an('<path fill="T" d="M0 0H28V28H0Z"/><path fill="Q" d="M4 4H24V24H4Z"/><path fill="P" d="M8 8H20V20H8Z"/><path fill="Q" d="M12 12H16V16H12Z"/>', [[28, 0], [0, 28]]) },
    SA: { p: '#14509b', q: '#ffb7ae', a: '#e02f74', b: 96, h: 56, name: 'Häuser im Bo-Kaap',
      m: '<path fill="P" d="M0 14H4V9H26V14H30V52H0Z"/><path fill="A" d="M33 18H37V13H41V9H53V13H57V18H61V52H33Z"/><path fill="W" d="M64 14H68V9H90V14H94V52H64Z"/><path fill="Q" d="M4 20H11V30H4ZM19 20H26V30H19ZM11 36H19V52H11ZM37 24H43V33H37ZM51 24H57V33H51ZM43 37H51V52H43Z"/><path fill="P" d="M68 20H75V30H68ZM83 20H90V30H83ZM75 36H83V52H75ZM0 52H96V54H0Z"/>' },
    MG: { p: '#566400', q: '#ffd3ea', a: '#a02060', b: 48, h: 48, name: 'Geflecht aus Raphia',
      m: '<path fill="P" d="M1 1.5H23V6.5H1ZM1 9.5H23V14.5H1ZM1 17.5H23V22.5H1ZM25 25.5H47V30.5H25ZM25 33.5H47V38.5H25ZM25 41.5H47V46.5H25Z"/><path fill="A" d="M25.5 1H30.5V23H25.5ZM33.5 1H38.5V23H33.5ZM41.5 1H46.5V23H41.5ZM1.5 25H6.5V47H1.5ZM9.5 25H14.5V47H9.5ZM17.5 25H22.5V47H17.5Z"/>' },
    NI: { p: '#9c0042', q: '#ffb52b', a: '#ffffff', b: 64, h: 72, name: 'Blockdruck aus Jaipur', m: an(BLUME, [[16, 32], [48, 68], [48, -4]]) },
    SI: { p: '#0a5c48', q: '#cdf07a', a: '#d92f2f', b: 56, h: 56, name: 'Kolam aus Reismehl',
      m: '<g fill="none" stroke="P" stroke-width="3.6"><circle cx="28" cy="28" r="20"/><circle cx="0" cy="0" r="20"/><circle cx="56" cy="0" r="20"/><circle cx="0" cy="56" r="20"/><circle cx="56" cy="56" r="20"/><path d="M28 -12L68 28L28 68L-12 28Z"/></g><g fill="A"><circle cx="28" cy="28" r="5"/><circle r="5"/><circle cx="56" r="5"/><circle cy="56" r="5"/><circle cx="56" cy="56" r="5"/></g><g fill="P"><circle cx="28" r="4"/><circle cx="28" cy="56" r="4"/><circle cy="28" r="4"/><circle cx="56" cy="28" r="4"/></g>' },
    CN: { p: '#a8131a', q: '#b5edcc', a: '#a8131a', b: 52, h: 52, name: 'Donnermuster',
      m: '<path fill="none" stroke="P" stroke-width="5" d="M2.5 52V2.5H49.5V39.5H14.5V14.5H37.5V27.5H26"/>' },
    JP: { p: '#27388f', q: '#ffd3dd', a: '#e0343f', b: 56, h: 28, name: 'Seigaiha, das blaue Meer',
      m: [[0, 0], [56, 0], [28, 14], [0, 28], [56, 28], [28, 42], [0, 56], [56, 56]].map(function (k) { return kreise(k[0], k[1], [28, 24, 18, 14, 8, 4]); }).join('') },
    TH: { p: '#7c1c95', q: '#b9f3a4', a: '#ff8a1f', b: 52, h: 52, name: 'Prajam Yam',
      m: '<path d="M26 -2L54 26L26 54L-2 26Z" fill="none" stroke="P" stroke-width="2.5"/>' + dreh('<path fill="P" d="M26 24C17 18 20 9 26 4C32 9 35 18 26 24Z"/>', V, 26, 26) + '<circle cx="26" cy="26" r="4.5" fill="A"/>' + [[0, 0], [52, 0], [0, 52], [52, 52]].map(function (k) { return '<path fill="P" transform="translate(' + k[0] + ' ' + k[1] + ')" d="M0 -10L4 -4L10 0L4 4L0 10L-4 4L-10 0L-4 -4Z"/>'; }).join('') },
    ID: { p: '#0d4a5e', q: '#ffc08a', a: '#c2351d', b: 56, h: 56, name: 'Kawung-Batik',
      m: [[14, 14, 45], [42, 42, 45], [42, 14, -45], [14, 42, -45]].map(function (e) { return '<g transform="translate(' + e[0] + ' ' + e[1] + ')rotate(' + e[2] + ')"><ellipse rx="17" ry="10" fill="P"/><path d="M-9 0H9" stroke="Q" stroke-width="3" stroke-linecap="round"/></g>'; }).join('') + '<circle cx="28" cy="28" r="3" fill="A"/>' },
    AU: { p: '#a6340a', q: '#aee2ff', a: '#ffffff', b: 76, h: 44, name: 'Segel der Oper',
      m: '<path fill="P" d="M2 42C4 20 18 6 36 2C32 16 34 30 40 42Z"/><path fill="A" d="M36 2C32 16 34 30 40 42H30C27 28 29 12 36 2Z"/><path fill="P" d="M42 42C43 28 54 18 70 15C66 24 68 34 73 42Z"/><path fill="A" d="M70 15C66 24 68 34 73 42H64C62 32 64 22 70 15Z"/>' },
    MX: { p: '#005347', q: '#ffa3cb', a: '#005347', b: 54, h: 48, name: 'Stufenmäander aus Mitla',
      m: '<path fill="P" d="M0 48V39H8V30H16V21H24V48Z"/><path fill="none" stroke="P" stroke-width="6" d="M21 48V6H48V32H33V19H39"/>' },
    KB: { p: '#ad0f34', q: '#90eadb', a: '#1c3f94', b: 64, h: 64, name: 'Madras-Karo',
      m: '<g fill="P"><path fill-opacity=".8" d="M4 0H22V64H4Z"/><path fill-opacity=".8" d="M0 4H64V22H0Z"/></g><g fill="A"><path d="M34 0H38V64H34ZM0 34H64V38H0Z"/></g><g fill="W"><path d="M12 0H14V64H12ZM0 12H64V14H0ZM50 0H53V64H50ZM0 50H64V53H0Z"/></g>' },
    SD: { p: '#5a1c8a', q: '#ffae3d', a: '#e0343f', b: 64, h: 64, name: 'Chakana aus den Anden',
      m: '<path fill="P" d="M24 4H40V12H48V20H56V28H60V36H56V44H48V52H40V60H24V52H16V44H8V36H4V28H8V20H16V12H24Z"/><path fill="Q" d="M26 16H38V26H48V38H38V48H26V38H16V26H26Z"/><path fill="A" d="M27 27H37V37H27Z"/><path fill="P" d="M0 0H8V8H0ZM56 0H64V8H56ZM0 56H8V64H0ZM56 56H64V64H56Z"/>' },
    US: { p: '#4a2a99', q: '#e6f05a', a: '#0c6b38', b: 64, h: 64, name: 'Balkongitter im French Quarter',
      m: '<g fill="none" stroke="P" stroke-width="4" stroke-linecap="round"><path d="M32 -2V66M-2 0H66M-2 64H66"/>' + dreh('<path d="M32 30C14 30 6 20 10 11C14 4 25 8 22 16C20 20 15 18 16 15"/>', [0, 180], 32, 32) + '<g transform="translate(64 0)scale(-1 1)">' + dreh('<path d="M32 30C14 30 6 20 10 11C14 4 25 8 22 16C20 20 15 18 16 15"/>', [0, 180], 32, 32) + '</g></g><circle cx="32" cy="32" r="6" fill="A"/>' },
    /* Hausmarke für eigene Mischungen */
    HAUS: { p: '#1d1326', q: '#ffffff', a: '#d9246a', b: 44, h: 44, name: 'Hausmarke',
      m: dreh('<path fill="P" d="M22 19C18 14 19 8 22 3C25 8 26 14 22 19Z"/>', [0, 45, 90, 135, 180, 225, 270, 315], 22, 22) + '<circle cx="22" cy="22" r="3.4" fill="A"/>' }
  };

  /* Anteil t von b in a gemischt */
  function mische(a, b, t) {
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    return '#' + [16, 8, 0].map(function (s) { const u = (x >> s) & 255, v = (y >> s) & 255; return Math.round(u + (v - u) * t).toString(16).padStart(2, '0'); }).join('');
  }
  /* Große Flächen sind leiser als die Tüten: Papierfarbe aufgehellt, Muster Ton in Ton auf der Druckfarbe */
  S.grund = function (id) { return mische(S.PAPIER[id].q, '#fffaf3', 0.62); };
  function leise(o) {
    const auf = mische(o.p, o.q, 0.17), zier = mische(o.p, o.a === o.p ? o.q : o.a, 0.4);
    return o.voll ? { p: o.p, q: auf, a: mische(o.p, o.a, 0.5), w: auf, t: o.p }
      : { p: auf, q: o.p, a: zier, w: mische(o.p, '#ffffff', 0.24), t: mische(o.p, S.TINTE, 0.35) };
  }

  function faerbe(m, o) {
    const f = { P: o.p, Q: o.q, A: o.a, W: o.w || '#ffffff', T: o.t || S.TINTE };
    return m.replace(/"([PQAWT])"/g, function (_, k) { return '"' + f[k] + '"'; });
  }
  /* Papierbahn als Hintergrundbild */
  S.papierBild = function (id) {
    const o = S.PAPIER[id], f = leise(o);
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + o.b + '" height="' + o.h + '"><rect width="100%" height="100%" fill="' + f.q + '"/>' + faerbe(o.m, f) + '</svg>') + '")';
  };
  /* Füllung der Kontinente: das Papier der Stadt, in der man gerade ist */
  S.landMuster = function (id) {
    const o = S.PAPIER[id], f = leise(o);
    return '<pattern id="papier-land" width="' + o.b + '" height="' + o.h + '" patternUnits="userSpaceOnUse" patternTransform="scale(.4)"><rect width="' + o.b + '" height="' + o.h + '" fill="' + f.q + '"/>' + faerbe(o.m, f) + '</pattern>';
  };
  /* Papier als SVG-Füllmuster für die Tüten */
  S.papierMuster = function () {
    return S.landMuster(S.HEIMAT || 'HH') + Object.keys(S.PAPIER).map(function (id) {
      const o = S.PAPIER[id];
      return '<pattern id="papier-' + id + '" width="' + o.b + '" height="' + o.h + '" patternUnits="userSpaceOnUse" patternTransform="scale(.46)"><rect width="' + o.b + '" height="' + o.h + '" fill="' + o.q + '"/>' + faerbe(o.m, o) + '</pattern>';
    }).join('');
  };
  /* Etikett mit eingezogenen Ecken, als Rahmenbild */
  S.etikett = function (farbe) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90"><path fill="#fff" d="M16 0H74A16 16 0 0 0 90 16V74A16 16 0 0 0 74 90H16A16 16 0 0 0 0 74V16A16 16 0 0 0 16 0Z"/><path fill="none" stroke="' + farbe + '" stroke-width="2" d="M21.2 6H68.8A22 22 0 0 0 84 21.2V68.8A22 22 0 0 0 68.8 84H21.2A22 22 0 0 0 6 68.8V21.2A22 22 0 0 0 21.2 6Z"/></svg>') + '")';
  };
})(globalThis.Spicele = globalThis.Spicele || {});
