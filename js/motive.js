/* Spicele – Motive: eine Zeichnung je Gewürzform, gedruckt auf die Tüten, dazu Bilder der Fundorte.
 *
 * Jedes Motiv steht einmal als <symbol> in der Seite und bekommt seine Farben je Gewürz über
 * --c (Gewürzfarbe), --d (Schattenseite) und --h (Lichtkante). Das Licht kommt von oben links. */
(function (S) {
  'use strict';

  const C = 'var(--c)', D = 'var(--d)', H = 'var(--h)', G = '#3d9152', GD = '#23683b', T = S.TINTE;
  const n = function (x) { return Math.round(x * 10) / 10; };
  const reihe = function (anzahl, f) { let s = ''; for (let i = 0; i < anzahl; i++) s += f(i); return s; };
  const fl = function (d, f) { return '<path fill="' + f + '" d="' + d + '"/>'; };
  const li = function (d, f, w) { return '<path fill="none" stroke="' + f + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" d="' + d + '"/>'; };
  const um = function (x, y, w, s) { return '<g transform="translate(' + n(x) + ' ' + n(y) + ')rotate(' + n(w) + ')">' + s + '</g>'; };
  const ell = function (x, y, a, b, f) { return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(a) + '" ry="' + n(b) + '" fill="' + f + '"/>'; };

  /* Blatt vom Stielansatz aus, w = 0 zeigt nach oben */
  function blatt(x, y, w, l, b, f, g, rippe) {
    f = f || C; g = g || D;
    return um(x, y, w, fl('M0 0C' + -b + ' ' + n(-l * 0.3) + ' ' + n(-b * 0.9) + ' ' + n(-l * 0.75) + ' 0 ' + -l + 'C' + n(b * 0.9) + ' ' + n(-l * 0.75) + ' ' + b + ' ' + n(-l * 0.3) + ' 0 0Z', f) +
      fl('M0 0C' + b + ' ' + n(-l * 0.3) + ' ' + n(b * 0.9) + ' ' + n(-l * 0.75) + ' 0 ' + -l + 'Z', g) +
      (rippe ? li('M0 0V' + n(-l * 0.84) + reihe(3, function (i) { const y0 = -l * (0.24 + i * 0.19), s = b * (0.5 - i * 0.07); return 'M0 ' + n(y0) + 'L' + n(-s) + ' ' + n(y0 - s * 0.8) + 'M0 ' + n(y0) + 'L' + n(s) + ' ' + n(y0 - s * 0.8); }), rippe, 1.6) : ''));
  }
  /* Gezähntes Blatt */
  function zahnblatt(x, y, w, l, b, zaehne) {
    const seite = function (s) {
      let p = 'M0 0';
      for (let i = 0; i < zaehne; i++) {
        const t = (i + 0.7) / zaehne, r = b * Math.sin(Math.PI * Math.pow(t, 0.75));
        p += 'L' + n(s * r) + ' ' + n(-l * t) + 'L' + n(s * r * 0.82) + ' ' + n(-l * (t + 0.05));
      }
      return p + 'L0 ' + -l + 'Z';
    };
    return um(x, y, w, fl(seite(-1), C) + fl(seite(1), D) + li('M0 0V' + n(-l * 0.85), H, 1.6));
  }
  function kugel(x, y, r, f, g, h) {
    const k = 0.707 * r;
    return ell(x, y, r, r, f || C) + fl('M' + n(x + k) + ' ' + n(y - k) + 'A' + r + ' ' + r + ' 0 0 1 ' + n(x - k) + ' ' + n(y + k) + 'A' + n(r * 1.3) + ' ' + n(r * 1.3) + ' 0 0 0 ' + n(x + k) + ' ' + n(y - k) + 'Z', g || D) +
      '<ellipse cx="' + n(x - r * 0.36) + '" cy="' + n(y - r * 0.4) + '" rx="' + n(r * 0.26) + '" ry="' + n(r * 0.16) + '" transform="rotate(-40 ' + n(x - r * 0.36) + ' ' + n(y - r * 0.4) + ')" fill="' + (h || H) + '"/>';
  }
  const KELCH = fl('M22 29C25 12 56 8 60 25C53 22 49 31 42 25C35 33 29 23 22 29Z', G) + li('M41 17C39 9 44 4 52 4', GD, 6);
  const sichel = function (x, y, w, l) { return blatt(x, y, w, l, l * 0.3) + um(x, y, w, li('M' + n(-l * 0.09) + ' ' + n(-l * 0.14) + 'Q' + n(-l * 0.15) + ' ' + n(-l * 0.5) + ' ' + n(-l * 0.07) + ' ' + n(-l * 0.86) + 'M' + n(l * 0.07) + ' ' + n(-l * 0.14) + 'Q' + n(l * 0.13) + ' ' + n(-l * 0.5) + ' ' + n(l * 0.06) + ' ' + n(-l * 0.86), H, 1.8)); };
  const tropfen = function (x, y, w, l) { return um(x, y, w, fl('M0 ' + -l + 'C' + l * 0.7 + ' ' + -l * 0.1 + ' ' + l * 0.5 + ' ' + l * 0.5 + ' 0 ' + l * 0.5 + 'C' + -l * 0.5 + ' ' + l * 0.5 + ' ' + -l * 0.7 + ' ' + -l * 0.1 + ' 0 ' + -l + 'Z', C) + fl('M0 ' + -l + 'C' + l * 0.7 + ' ' + -l * 0.1 + ' ' + l * 0.5 + ' ' + l * 0.5 + ' 0 ' + l * 0.5 + 'C' + l * 0.22 + ' ' + l * 0.2 + ' ' + l * 0.2 + ' ' + -l * 0.4 + ' 0 ' + -l + 'Z', D) + ell(-l * 0.2, l * 0.02, l * 0.09, l * 0.2, H)); };
  const wuerfel = function (x, y, s) { const a = s * 0.87, b = s * 0.5; return fl('M' + x + ' ' + y + 'l' + n(a) + ' ' + n(b) + 'l' + n(-a) + ' ' + n(b) + 'l' + n(-a) + ' ' + n(-b) + 'Z', H) + fl('M' + n(x - a) + ' ' + n(y + b) + 'l' + n(a) + ' ' + n(b) + 'v' + s + 'l' + n(-a) + ' ' + n(-b) + 'Z', C) + fl('M' + n(x + a) + ' ' + n(y + b) + 'l' + n(-a) + ' ' + n(b) + 'v' + s + 'l' + n(a) + ' ' + n(-b) + 'Z', D); };
  const stein = function (x, y, s, w) { return um(x, y, w, fl('M-10 -12L4 -16L15 -4L12 11L-3 16L-15 5Z', C) + fl('M4 -16L15 -4L12 11L-3 16L1 -1Z', D) + fl('M-10 -12L4 -16L1 -1L-15 5Z', H)).replace('rotate', 'scale(' + s + ')rotate'); };
  const stange = function (y, l, ende) { return '<path fill="' + C + '" d="M' + l + ' ' + y + 'H92V' + (y + 9) + 'H' + l + 'Z"/>' + fl('M' + l + ' ' + (y + 9) + 'H92V' + (y + 18) + 'H' + l + 'Z', D) + ell(92, y + 9, 3.5, 9, D) + ende(l, y + 9); };
  const zweig = function (orte, kern) { return li('M12 92C30 70 48 52 86 14', GD, 5) + blatt(40, 62, -78, 36, 17, G, GD) + blatt(66, 35, 96, 30, 15, G, GD) + blatt(84, 16, 24, 20, 10, G, GD) + orte.map(function (o) { return li('M' + o[2] + ' ' + o[3] + 'L' + o[0] + ' ' + o[1], GD, 3.5) + kern(o[0], o[1]); }).join(''); };
  const AST = [[62, 72, 48, 54], [40, 84, 30, 72], [34, 32, 56, 45], [82, 56, 66, 36]];

  const M = {
    pfeffer: li('M66 6C62 34 48 62 40 94', GD, 5) + blatt(64, 14, -72, 52, 30, G, GD, '#8fd3a0') + reihe(10, function (i) { return kugel(66 - i * 2.9 + (i % 2 ? 11 : -9), 22 + i * 7.4, 9.4 - i * 0.25); }),
    huelle: li('M50 98C50 74 44 60 30 46M50 76C54 58 62 46 70 34M50 86C62 82 68 80 74 76', GD, 4) + [[29, 36, 1.1, -22], [71, 26, 1, 26], [75, 74, 0.86, 8]].map(function (o) { return '<g transform="translate(' + o[0] + ' ' + o[1] + ')rotate(' + o[3] + ')scale(' + o[2] + ')">' + fl('M0 18C-16 18 -24 4 -18 -12C-14 -18 -8 -18 -4 -14L0 2L4 -14C8 -18 14 -18 18 -12C24 4 16 18 0 18Z', C) + fl('M0 18L0 2L4 -14C8 -18 14 -18 18 -12C24 4 16 18 0 18Z', D) + ell(0, -8, 8.5, 9.5, T) + li('M-4 -11C-3 -14 -1 -15 1 -15', '#8d8496', 2) + li('M-15 -6C-16 2 -12 9 -7 12M14 0h.1M10 8h.1M-9 2h.1', H, 2.6) + '</g>'; }).join(''),
    beeren: zweig(AST, function (x, y) { return kugel(x, y, 13.5) + li('M' + (x - 2) + ' ' + (y - 3) + 'l4 4m0 -4l-4 4', D, 1.8); }),
    wacholder: li('M12 92C30 70 48 52 86 14', GD, 5) + reihe(9, function (i) { const t = i / 8, x = 16 + 66 * t, y = 88 - 72 * t; return li('M' + n(x) + ' ' + n(y) + 'l-20 -6M' + n(x) + ' ' + n(y) + 'l7 19', i % 2 ? G : GD, 4); }) + kugel(36, 46, 14) + kugel(62, 66, 14) + kugel(70, 34, 12),
    chili: fl('M25 27C20 54 44 86 90 88C70 74 64 48 57 25C50 13 31 14 25 27Z', C) + fl('M57 25C64 48 70 74 90 88C64 86 52 56 47 18C52 19 55 21 57 25Z', D) + li('M33 34C34 48 40 60 51 70', H, 5) + KELCH,
    laterne: fl('M42 26C16 20 10 42 20 56C26 68 40 70 47 94C54 76 74 70 80 52C86 32 72 18 42 26Z', C) + fl('M60 22C80 20 86 36 80 52C74 70 54 76 47 94C50 72 66 62 66 44C66 34 64 28 60 22Z', D) + li('M40 32C34 46 38 58 44 70M26 38C24 44 26 50 30 54', H, 4) + KELCH,
    breitchili: fl('M30 27C14 46 24 74 48 96C72 76 80 48 60 25C50 17 38 18 30 27Z', C) + fl('M60 25C80 48 72 76 48 96C56 76 60 48 48 20C53 20 57 22 60 25Z', D) + li('M34 38C30 50 34 62 42 74M44 36C42 50 46 62 50 72', H, 3) + KELCH,
    kardamom: blatt(28, 90, 14, 80, 36) + um(28, 90, 14, li('M-6 -8Q-20 -40 -4 -72M0 -4V-76M6 -8Q20 -40 4 -72', H, 2.4)) + blatt(70, 94, 10, 62, 34, H, C) + um(70, 94, 10, reihe(4, function (i) { return kugel(-5, -14 - i * 11, 5.2, T, '#000', '#8d8496') + kugel(6, -18 - i * 10, 5.2, T, '#000', '#8d8496'); })) + li('M46 12C48 8 50 6 54 5', GD, 4),
    vanille: li('M22 96C30 62 52 36 84 26', D, 7) + li('M34 98C42 66 60 46 90 42', C, 7) + li('M12 90C16 58 38 26 66 10', C, 7) + li('M15 76C22 54 38 32 58 17', H, 1.8) + [0, 72, 144, 216, 288].map(function (w) { return blatt(34, 34, w, 27, 11, '#fff3b0', '#ecd66a'); }).join('') + fl('M26 34C26 48 42 48 42 34C38 40 30 40 26 34Z', '#f2a93a'),
    huelse: li('M18 80C28 44 54 26 86 22', D, 27) + li('M17 77C27 41 53 23 84 19', C, 23) + [[22, 62], [36, 43], [54, 30], [74, 22]].map(function (o) { return ell(o[0], o[1], 8, 7, D) + ell(o[0] - 1.5, o[1] - 1.5, 7, 6, H); }).join('') + li('M17 92C16 90 16 88 17 84', GD, 5),
    langpfeffer: [[34, 52, 14], [66, 52, 8]].map(function (o) { return um(o[0], o[1], o[2], li('M0 -48V-38', GD, 4) + '<rect x="-12" y="-38" width="24" height="76" rx="12" fill="' + D + '"/>' + reihe(21, function (i) { return ell((i % 3 - 1) * 7.4 + (Math.floor(i / 3) % 2 ? 1.5 : -1.5), -30 + Math.floor(i / 3) * 10, 3.8, 4.4, i % 3 === 2 ? C : H); })); }).join(''),

    kraut: li('M50 97C50 70 48 40 50 16', GD, 4) + [[86, 34, 15], [66, 35, 15], [46, 30, 13], [29, 21, 9]].map(function (o) { return blatt(50, o[0], -62, o[1], o[2]) + blatt(50, o[0] - 3, 62, o[1], o[2]); }).join('') + blatt(50, 24, 0, 22, 9),
    minze: li('M50 98V40', GD, 5) + zahnblatt(50, 88, -74, 46, 17, 7) + zahnblatt(50, 88, 74, 46, 17, 7) + zahnblatt(50, 60, -50, 46, 18, 7) + zahnblatt(50, 60, 50, 46, 18, 7) + zahnblatt(50, 52, 0, 46, 17, 7),
    thymian: [['M50 98C48 70 46 40 52 8', 50, 0], ['M50 90C36 74 26 56 22 30', 34, -18], ['M50 84C64 70 74 54 80 32', 66, 18]].map(function (z, k) {
      return li(z[0], k ? GD : '#7a5a3a', 3.4) + reihe(k ? 5 : 8, function (i) {
        const t = (i + 1) / (k ? 5.4 : 8.5), x = k ? 50 + (k === 1 ? -29 : 31) * Math.pow(t, 0.8) : 50 - 2 * Math.sin(t * 3), y = (k ? 90 : 98) - (k === 1 ? 60 : k ? 58 : 90) * t, w = z[2];
        return blatt(x, y, w - 62, 14, 6.5) + blatt(x, y, w + 62, 14, 6.5);
      });
    }).join(''),
    nadel: li('M44 98C46 70 50 40 58 8', '#7a5a3a', 4.5) + reihe(13, function (i) { const t = i / 12, x = 45 + 12 * t * t, y = 92 - 78 * t, l = 27 - 12 * t; return li('M' + n(x) + ' ' + n(y) + 'L' + n(x - l) + ' ' + n(y - l * 0.75), C, 5) + li('M' + n(x) + ' ' + n(y - 3) + 'L' + n(x + l) + ' ' + n(y - 3 - l * 0.6), D, 5); }) + li('M58 12L60 2', C, 5),
    basilikum: blatt(50, 92, -78, 50, 30, D, D) + blatt(50, 92, 78, 50, 30, D, D) + blatt(50, 90, -38, 62, 34, C, D, H) + blatt(50, 90, 38, 62, 34, C, D, H) + blatt(50, 94, 0, 76, 38, C, D, H),
    petersilie: li('M50 98V52M50 72L26 52M50 72L76 52', GD, 4) + [[50, 50, 0, 1.15], [27, 56, -46, 0.95], [75, 56, 46, 0.95]].map(function (o) { return um(o[0], o[1], o[2], [-78, 78, -42, 42, 0].map(function (w) { return blatt(0, 0, w, 36 * o[3], 13 * o[3]) + blatt(0, -16 * o[3], w * 0.6, 24 * o[3], 8 * o[3]); }).join('')); }).join(''),
    dill: li('M50 98C50 70 50 40 50 10', GD, 4) + reihe(5, function (i) { const y = 86 - i * 15, l = 42 - i * 6; return [-1, 1].map(function (s) { let p = 'M50 ' + y + 'Q' + n(50 + s * l * 0.6) + ' ' + n(y - l * 0.3) + ' ' + n(50 + s * l) + ' ' + n(y - l * 0.75); for (let k = 1; k < 6; k++) { const t = k / 6, x = 50 + s * l * (1.2 * t - 0.2 * t * t), yy = y - l * (0.6 * t + 0.15 * t * t); p += 'M' + n(x) + ' ' + n(yy) + 'l' + n(s * 2) + ' ' + n(-9) + 'M' + n(x) + ' ' + n(yy) + 'l' + n(s * 9) + ' ' + 0; } return li(p, s < 0 ? C : D, 2.6); }).join(''); }) + li('M50 20L44 6M50 20L56 6M50 12V2', C, 2.6),
    lorbeer: blatt(48, 96, -36, 78, 25, C, D, H) + blatt(52, 96, 36, 78, 25, D, D, C) + blatt(50, 98, 0, 92, 28, C, D, H),
    fieder: li('M50 98V18', GD, 4) + reihe(6, function (i) { const l = 35 - i * 2.6; return blatt(50, 90 - i * 13, -66, l, 10.5) + blatt(50, 90 - i * 13, 66, l, 10.5); }) + blatt(50, 20, 0, 20, 9),
    doppelblatt: li('M44 99L46 92', GD, 5) + blatt(45, 95, 6, 42, 28, C, D, H) + blatt(50, 55, 6, 53, 36, C, D, H),
    halm: reihe(7, function (i) { const w = -36 + i * 12, l = 90 - Math.abs(i - 3) * 7, b = 6.5; return um(50, 99, w, fl('M-' + b + ' 0C-' + b + ' ' + -l * 0.5 + ' ' + (w / 5) + ' ' + -l * 0.8 + ' ' + n(w / 2.4) + ' ' + -l + 'C' + n(w / 3 + 2) + ' ' + -l * 0.7 + ' ' + b + ' ' + -l * 0.4 + ' ' + b + ' 0Z', i % 2 ? C : D) + li('M0 -6V' + -l * 0.55, H, 1.4)); }),
    breithalm: blatt(50, 99, -30, 82, 20, C, D, H) + blatt(50, 99, 30, 82, 20, C, D, H) + blatt(50, 99, 0, 96, 22, C, D, H) + '<path fill="#fff" stroke="' + GD + '" stroke-width="2" d="M43 99C42 92 46 84 50 82C54 84 58 92 57 99Z"/>',
    herz: li('M50 34C52 20 58 10 66 4', GD, 5) + fl('M50 32C40 8 8 16 11 46C14 70 40 78 50 98C60 78 86 70 89 46C92 16 60 8 50 32Z', C) + fl('M50 32C60 8 92 16 89 46C86 70 60 78 50 98Z', D) + li('M50 32V90M50 34C34 34 24 42 20 54M50 34C66 34 76 42 80 54M50 34C40 46 34 60 34 72M50 34C60 46 66 60 66 72', H, 2),
    klee: li('M50 98C50 80 50 66 50 52M50 84C62 78 70 76 78 76', GD, 4.5) + [-95, 0, 95].map(function (w) { return blatt(50, 54, w, 46, 31, C, D, H); }).join('') + [-60, 30, 120].map(function (w) { return blatt(78, 76, w, 17, 11); }).join(''),
    kresse: li('M50 98C48 76 40 60 30 42M50 98C50 70 52 50 52 30M50 98C54 80 64 68 76 56M48 84C40 78 30 74 20 72', GD, 4) + [[30, 36, 17], [54, 22, 18], [78, 50, 17], [18, 70, 13], [52, 56, 12]].map(function (o) { return kugel(o[0], o[1], o[2], C, D, C) + li('M' + o[0] + ' ' + (o[1] + o[2] * 0.7) + 'V' + (o[1] - o[2] * 0.5) + 'M' + o[0] + ' ' + o[1] + 'l' + -o[2] * 0.5 + ' ' + -o[2] * 0.4 + 'M' + o[0] + ' ' + o[1] + 'l' + o[2] * 0.5 + ' ' + -o[2] * 0.4, H, 1.8); }).join(''),
    rauke: um(38, 98, -10, li('M0 0V-84', H, 3) + [-20, -38, -54].map(function (y, i) { return blatt(0, y, -72, 24 + i * 2, 9) + blatt(0, y - 3, 72, 24 + i * 2, 9); }).join('') + blatt(0, -52, 0, 44, 25, C, D, H)) + um(66, 99, 20, [-16, -30].map(function (y) { return blatt(0, y, -70, 17, 7) + blatt(0, y, 70, 17, 7); }).join('') + li('M0 0V-40', H, 2.4) + blatt(0, -34, 0, 32, 17, C, D, H)),
    alge: [['M30 98C14 80 42 66 26 48C14 32 34 22 28 6', D, 15], ['M72 98C88 82 60 68 76 50C90 34 66 26 74 8', D, 15], ['M50 99C32 78 66 64 48 44C34 28 58 20 50 3', C, 20]].map(function (o) { return li(o[0], o[1], o[2]); }).join('') + li('M50 99C32 78 66 64 48 44C34 28 58 20 50 3', H, 2.4),
    quirl: li('M50 99V20', GD, 4) + [[68, 42], [34, 32]].map(function (o) { return [-90, 90, -64, 64, -32, 32].map(function (w) { return blatt(50, o[0], w, o[1], 9); }).join('') + blatt(50, o[0], 0, o[1] * 0.8, 8); }).join(''),
    handblatt: li('M50 98V66', GD, 5) + [-104, 104, -54, 54, 0].map(function (w, i) { return blatt(50, 70, w, i < 2 ? 40 : i < 4 ? 56 : 66, 21, C, D, H); }).join(''),

    kuemmel: [[24, 46, 24, 40], [52, 42, -16, 38], [82, 48, 34, 40], [20, 92, -30, 42], [50, 96, 12, 44], [84, 94, -14, 42]].map(function (o) { return sichel(o[0], o[1], o[2], o[3]); }).join(''),
    kugeln: [[20, 82], [43, 84], [66, 84], [86, 78], [32, 63], [55, 65], [76, 60], [44, 45], [66, 43], [54, 25]].map(function (o) { return kugel(o[0], o[1], 12.5); }).join(''),
    tropfen: [[22, 32, -30], [50, 24, 12], [78, 34, 40], [34, 62, 50], [63, 58, -16], [20, 88, -60], [50, 90, 8], [82, 84, -36]].map(function (o) { return tropfen(o[0], o[1], o[2], 17); }).join(''),
    granatapfel: fl('M38 20L34 5L44 11L50 3L56 11L66 5L62 20Z', D) + kugel(50, 57, 40) + ell(50, 57, 32, 32, '#fff1dc') + [[36, 42], [50, 36], [64, 42], [30, 57], [43, 53], [57, 53], [70, 57], [37, 70], [50, 67], [63, 70], [50, 81]].map(function (o) { return tropfen(o[0], o[1], 0, 6.8); }).join(''),

    zimt: '<g transform="rotate(-24 50 50)">' + [[16, 12], [56, 10], [36, 4]].map(function (o) { return stange(o[0], o[1], function (x, y) { return ell(x, y, 5, 9, H) + li('M' + (x + 1) + ' ' + (y - 5) + 'C' + (x - 5) + ' ' + (y - 2) + ' ' + (x - 2) + ' ' + (y + 6) + ' ' + (x + 2) + ' ' + y, D, 2); }); }).join('') + fl('M46 14H55V76H46Z', '#fff1dc') + li('M46 45L40 86M55 45L62 88', '#fff1dc', 3.5) + '</g>',
    rinde: [[30, 34, -12], [62, 52, 14], [36, 78, -4]].map(function (o) { return um(o[0], o[1], o[2], fl('M-26 -12C-10 -19 12 -18 28 -10L24 12C10 5 -12 5 -28 11Z', C) + fl('M-28 11C-12 5 10 5 24 12L22 18C8 11 -12 11 -26 17Z', D) + li('M-20 -7C-6 -12 10 -11 22 -6M-22 2C-8 -3 8 -3 20 2', H, 2)); }).join(''),
    haufen: fl('M8 80C28 74 38 32 50 12C62 32 72 74 92 80Z', C) + fl('M50 12C62 32 72 74 92 80H56C60 56 55 32 50 12Z', D) + reihe(9, function (i) { return ell(28 + (i * 17) % 34, 74 - (i * 11) % 32, 1.7, 1.7, H); }) + fl('M3 78H97C94 92 78 98 50 98S6 92 3 78Z', T) + li('M14 88C24 93 36 94.500 50 94.500', '#8d8496', 2),
    mischung: fl('M8 80C28 74 38 32 50 12C62 32 72 74 92 80Z', C) + fl('M8 80C20 76 28 64 34 48C44 54 56 42 66 48C72 62 80 76 92 80Z', H) + fl('M8 80C16 77 22 72 27 65C40 72 58 58 73 65C78 72 84 78 92 80Z', D) + fl('M3 78H97C94 92 78 98 50 98S6 92 3 78Z', T) + li('M14 88C24 93 36 94.500 50 94.500', '#8d8496', 2),

    nelke: [[36, 42, -20, 1], [68, 46, 24, 0.92]].map(function (o) { return '<g transform="translate(' + o[0] + ' ' + o[1] + ')rotate(' + o[2] + ')scale(' + o[3] + ')">' + fl('M-8 -6C-7 20 -6 40 -3 52H3C6 40 7 20 8 -6Z', C) + fl('M1 -6L3 52C6 40 7 20 8 -6Z', D) + fl('M-8 -4L-22 -17L-7 -13L0 -20L7 -13L22 -17L8 -4Z', D) + kugel(0, -23, 11, H, C, '#fff') + '</g>'; }).join(''),
    macis: ell(50, 54, 30, 38, '#4a2a1e') + ell(41, 40, 7, 11, '#7a4c38') + li('M50 95C24 86 12 58 26 24M50 95C38 70 30 44 46 12M50 95C54 66 62 44 56 12M50 95C76 86 88 58 74 24M30 48C40 54 44 50 50 42M72 50C64 58 58 54 54 48', D, 9) + li('M49 94C23 85 11 57 25 23M49 94C37 69 29 43 45 11M49 94C53 65 61 43 55 11M49 94C75 85 87 57 73 23M29 47C39 53 43 49 49 41M71 49C63 57 57 53 53 47', C, 6),
    muskat: ell(34, 40, 27, 32, C) + fl('M52 16C64 30 64 54 46 68C28 76 52 48 52 16Z', D) + li('M20 26C22 40 22 50 26 62M32 14C32 30 34 46 36 66', H, 2.4) + um(66, 64, 24, ell(0, 0, 29, 34, D) + ell(-1, -1, 25, 30, '#f6e3c2') + li('M-16 -16C-8 -6 -14 4 -4 8M-2 -26C4 -14 -6 -8 2 0M14 -18C10 -6 18 0 10 8M-14 14C-6 12 -4 20 2 26M8 16C14 14 14 20 12 22', C, 3.6)),
    strahlen: reihe(12, function (i) { return blatt(50, 50, i * 30, 47, 13); }) + kugel(50, 50, 15, '#6e3a16', '#4a2410', '#d98a3a') + reihe(8, function (i) { const w = i * 0.785; return ell(50 + 8 * Math.cos(w), 50 + 8 * Math.sin(w), 1.8, 1.8, '#f2b54a'); }),
    fuenfblatt: reihe(5, function (i) { return um(50, 52, i * 72, fl('M0 0C-26 -14 -24 -46 -6 -46C-3 -46 -1 -44 0 -41C1 -44 3 -46 6 -46C24 -46 26 -14 0 0Z', C) + fl('M0 0C26 -14 24 -46 6 -46C3 -46 1 -44 0 -41Z', D) + li('M0 -10V-28', H, 2)); }) + reihe(7, function (i) { const w = i * 0.9; return li('M50 52L' + n(50 + 14 * Math.cos(w)) + ' ' + n(52 + 14 * Math.sin(w)), '#fff3b0', 2) + ell(50 + 15 * Math.cos(w), 52 + 15 * Math.sin(w), 2.6, 2.6, '#f2a93a'); }) + kugel(50, 52, 6, '#f2c53a', '#d98a1a', '#fff'),
    rose: reihe(5, function (i) { return um(50, 50, i * 72 + 20, ell(0, -25, 24, 22, i % 2 ? C : D)); }) + ell(50, 50, 27, 27, D) + ell(47, 47, 23, 23, C) + li('M34 48C34 32 60 30 64 46C68 62 44 66 42 52C41 44 54 42 55 50M30 58C36 72 60 74 70 60', H, 3),
    aehre: [[32, 99, -8, 0.9], [66, 99, 10, 1]].map(function (o) { return '<g transform="translate(' + o[0] + ' ' + o[1] + ')rotate(' + o[2] + ')scale(' + o[3] + ')">' + li('M0 0V-60', GD, 4) + blatt(0, -12, -40, 26, 6, G, GD) + blatt(0, -18, 40, 26, 6, G, GD) + reihe(6, function (i) { const y = -38 - i * 9, l = 17 - i * 1.3; return blatt(0, y, -58, l, 7) + blatt(0, y, 58, l, 7) + blatt(0, y, 0, l, 6, H, C); }) + '</g>'; }).join(''),
    zapfen: li('M50 20C50 12 54 6 60 3', GD, 5) + blatt(50, 18, -74, 34, 17, G, GD) + blatt(52, 18, 84, 32, 16, G, GD) + [[5, 86], [4, 74], [3, 62], [2, 50], [1, 38], [0, 28]].map(function (o) { const b = [22, 30, 34, 34, 28, 18][o[0]]; return [-1, 1, 0].map(function (s) { return fl('M' + n(50 + s * b * 0.5 - b * 0.5) + ' ' + (o[1] - 12) + 'C' + n(50 + s * b * 0.5 - b * 0.5) + ' ' + (o[1] + 4) + ' ' + n(50 + s * b * 0.5) + ' ' + (o[1] + 6) + ' ' + n(50 + s * b * 0.5) + ' ' + (o[1] + 11) + 'C' + n(50 + s * b * 0.5) + ' ' + (o[1] + 6) + ' ' + n(50 + s * b * 0.5 + b * 0.5) + ' ' + (o[1] + 4) + ' ' + n(50 + s * b * 0.5 + b * 0.5) + ' ' + (o[1] - 12) + 'Z', s < 0 ? C : s ? D : H); }).join(''); }).join(''),
    safran: fl('M47 99C46 84 46 74 48 64H53C54 76 54 86 54 99Z', '#d9e8c4') + [-64, 64, -34, 34].map(function (w, i) { return blatt(50, 72, w, i < 2 ? 50 : 62, 19, i < 2 ? '#7a55c2' : '#9b7be0', i < 2 ? '#5b3a9e' : '#7a55c2'); }).join('') + blatt(50, 74, 0, 62, 20, '#b79cf0', '#9b7be0') + li('M50 66C48 46 36 34 26 26', D, 5) + li('M50 66C52 44 66 34 76 28', D, 5) + li('M50 66C50 44 50 30 50 8', C, 6),

    sternanis: reihe(8, function (i) { return um(50, 50, i * 45, fl('M0 -6C-13 -16 -12 -34 0 -48C12 -34 13 -16 0 -6Z', C) + fl('M0 -6C13 -16 12 -34 0 -48Z', D) + fl('M0 -14C-5 -22 -5 -32 0 -40C5 -32 5 -22 0 -14Z', H) + kugel(0, -25, 4.4, T, '#000', '#fff')); }) + kugel(50, 50, 7),
    zitrus: blatt(60, 18, 62, 40, 19, G, GD, '#8fd3a0') + kugel(47, 56, 41) + ell(47, 56, 34, 34, '#fffbe8') + reihe(8, function (i) { return um(47, 56, i * 45 + 8, fl('M0 -4L-11 -26C-7 -32 7 -32 11 -26Z', i % 2 ? C : H) + fl('M0 -4L11 -26C9 -29 6 -30 3 -30.500Z', C)); }),
    trocken: [[34, 36, 25], [66, 66, 27]].map(function (o) { const x = o[0], y = o[1], r = o[2]; return kugel(x, y, r) + li('M' + (x - r * 0.6) + ' ' + y + 'C' + (x - r * 0.3) + ' ' + (y - r * 0.5) + ' ' + (x + r * 0.1) + ' ' + (y + r * 0.2) + ' ' + (x + r * 0.5) + ' ' + (y - r * 0.4) + 'M' + (x - r * 0.4) + ' ' + (y + r * 0.45) + 'C' + x + ' ' + (y + r * 0.1) + ' ' + (x + r * 0.2) + ' ' + (y + r * 0.6) + ' ' + (x + r * 0.6) + ' ' + (y + r * 0.2), H, 2.4); }).join(''),

    wurzelstock: li('M18 70H74M34 68L26 38M58 68L70 26M74 70L88 60', D, 31) + li('M17 67H72M33 65L25 35M57 65L69 23M72 67L86 57', C, 26) + li('M32 56C34 64 34 72 32 78M46 56C48 64 48 72 46 78M20 48L36 44M58 44L74 48M62 33L76 36', D, 2.2) + ell(12, 67, 8, 12, H) + ell(12, 67, 4.5, 7.5, C) + li('M26 28L30 30M68 14L74 16', H, 3),
    pfahlwurzel: [-46, -20, 8, 34].map(function (w, i) { return blatt(50, 28, w, i % 3 ? 30 : 26, 10, G, GD); }).join('') + fl('M28 32C26 60 44 82 52 99C58 80 76 60 72 32C66 20 34 20 28 32Z', C) + fl('M72 32C76 60 58 80 52 99C54 76 62 52 56 23C64 24 70 27 72 32Z', D) + li('M34 42C40 46 44 46 50 44M36 56C42 60 46 60 52 58M44 72C47 74 50 74 54 72M28 40L16 46M70 58L82 66', H, 2.4),
    stangen: '<g transform="rotate(-24 50 50)">' + [[14, 14], [54, 12], [34, 6]].map(function (o) { return stange(o[0], o[1], function (x, y) { return ell(x, y, 5.5, 9, H) + ell(x, y, 3, 5.5, C) + ell(x, y, 1.2, 2.4, H); }); }).join('') + '</g>',
    fasern: reihe(11, function (i) { const x = 10 + i * 8; return li('M50 34C' + n(50 + (x - 50) * 0.5) + ' 52 ' + n(x - 8) + ' 64 ' + n(x + (i % 2 ? 4 : -2)) + ' ' + (i % 2 ? 96 : 88), i % 2 ? C : D, 5); }) + li('M34 24C40 34 60 34 66 24', C, 22) + li('M34 20C40 28 54 29 62 22', H, 2.6) + [-30, 0, 30].map(function (w) { return blatt(50, 20, w, 20, 7, G, GD); }).join(''),
    harz: stein(32, 30, 1.25, 10) + stein(70, 34, 1.1, 60) + stein(48, 64, 1.5, -24) + stein(80, 76, 0.95, 20) + stein(18, 78, 0.9, -50),
    pilz: fl('M36 52C40 66 38 82 34 92C40 99 62 99 68 92C62 82 62 66 64 52Z', '#f6e6cc') + fl('M56 52C56 70 58 84 60 97C64 96 66 94 68 92C62 82 62 66 64 52Z', '#dcc4a0') + fl('M8 50C6 22 30 8 50 8S94 22 92 50C80 62 20 62 8 50Z', C) + fl('M62 9C82 14 94 28 92 50C88 54 80 57 70 58C80 42 76 22 62 9Z', D) + li('M20 38C22 28 30 20 40 17', H, 5),
    trueffel: fl('M10 44C6 24 24 8 42 12C58 4 76 18 72 36C78 54 62 70 46 66C28 72 12 62 10 44Z', C) + reihe(12, function (i) { return ell(20 + (i * 19) % 46, 20 + (i * 13) % 42, 3, 2.4, i % 2 ? D : H); }) + kugel(66, 68, 27) + ell(66, 68, 22, 22, '#e6d2b0') + li('M50 60C58 64 56 72 64 74M62 48C60 58 70 58 70 66M84 60C76 62 80 72 74 78M58 84C64 80 68 86 72 84', C, 3),
    knoblauch: fl('M50 6C50 24 16 32 14 62C13 84 34 92 50 92S87 84 86 62C84 32 50 24 50 6Z', C) + fl('M50 6C50 24 84 32 86 62C87 84 66 92 50 92C76 80 72 44 50 6Z', D) + li('M48 24C34 42 30 68 42 90M52 24C60 42 62 68 56 90', H, 2.4) + li('M40 95L38 99M50 95V99M60 95L62 99', '#8c7a60', 2.5),
    zwiebel: li('M46 22C42 12 44 6 40 2M54 22C56 12 60 8 64 4', G, 5) + fl('M50 12C48 26 10 32 10 62C10 82 30 92 50 92S90 82 90 62C90 32 52 26 50 12Z', C) + fl('M50 12C52 26 90 32 90 62C90 82 70 92 50 92C78 78 76 42 50 12Z', D) + li('M48 24C26 38 22 70 42 90M50 24C44 44 44 70 50 90M52 24C66 42 68 70 58 90', H, 2.4) + li('M42 94L38 99M50 94V99M58 94L62 99', '#8c7a60', 2.5),
    salz: wuerfel(50, 8, 26) + wuerfel(26, 46, 24) + wuerfel(72, 44, 27) + wuerfel(48, 68, 14),
    bohne: [[34, 38, -24, 1], [64, 66, 18, 1.1]].map(function (o) { return '<g transform="translate(' + o[0] + ' ' + o[1] + ')rotate(' + o[2] + ')scale(' + o[3] + ')">' + fl('M-30 0C-30 -18 -10 -18 0 -14C12 -20 32 -16 30 2C28 18 -28 20 -30 0Z', C) + fl('M30 2C28 18 -28 20 -30 0C-14 10 14 10 30 2Z', D) + li('M-20 -7C-10 -12 4 -6 18 -9M-14 1C-4 -3 8 2 20 -1', H, 2.2) + '</g>'; }).join(''),
    kaffee: [[32, 36, -30], [66, 34, 24], [48, 72, -8]].map(function (o) { return um(o[0], o[1], o[2], ell(0, 0, 17, 24, C) + fl('M9 -20C22 -8 20 16 4 24C14 10 16 -6 9 -20Z', D) + li('M-2 -21C-8 -8 8 6 1 21', H, 3)); }).join(''),
    kakao: fl('M22 12C4 40 30 84 74 94C92 66 70 14 22 12Z', C) + fl('M22 12C70 14 92 66 74 94C76 60 56 28 22 12Z', D) + li('M22 12C20 44 42 78 74 94M22 12C40 26 62 56 74 94', H, 3) + li('M22 12L12 3', GD, 6) + um(24, 80, 30, ell(0, 0, 11, 15, '#8a4a30') + ell(-3, -4, 3, 6, '#c07a58')),
    nuss: kugel(36, 42, 30) + li('M36 12C26 30 28 54 38 72', H, 2.6) + fl('M42 72A25 25 0 0 1 92 72C88 96 46 96 42 72Z', D) + ell(67, 71, 21, 17, '#f6e3c2') + li('M54 70C60 62 62 78 68 70S76 64 80 72', C, 3),
    dolde: li('M50 99V54M50 56L16 34M50 56L32 22M50 56V16M50 56L68 22M50 56L84 34', GD, 4) + blatt(50, 90, -58, 32, 12, G, GD) + blatt(50, 84, 58, 32, 12, G, GD) + [[16, 32], [32, 19], [50, 13], [68, 19], [84, 32]].map(function (o) { return [[-7, 3], [7, 3], [0, -6], [0, 4]].map(function (k) { return kugel(o[0] + k[0], o[1] + k[1], 5.6); }).join(''); }).join('')
  };

  /* ---------- Welche Form hat welches Gewürz? ---------- */

  /* Zuerst nach Namen, dann nach Pflanzenteil und Pflanzenfamilie */
  const NACH_NAME = [
    [/habanero|scotch|reaper|jolokia|rocoto/i, 'laterne'], [/^ancho|guajillo|pasilla|chipotle|new.mexico|kaschmir|ají panca/i, 'breitchili'],
    [/^langer pfeffer|langpfeffer/i, 'langpfeffer'], [/wacholder/i, 'wacholder'], [/anis-ysop/i, 'aehre'], [/granatapfel/i, 'granatapfel'],
    [/schnittlauch|zitronengras|mariengras|schnittknoblauch|jimbu|kap-knoblauch/i, 'halm'], [/bärlauch|ramps|pandan/i, 'breithalm'],
    [/minze(?!strauch)|melisse|salbei|katzen|andorn|epazote|shiso|perilla|balsam/i, 'minze'], [/basilikum/i, 'basilikum'],
    [/rosmarin|bohnenkraut|ysop|fichten|sumpfporst|currykraut|salzbusch|reisfeld/i, 'nadel'], [/thymian|quendel|oregano|dost|majoran|zatar|diktam|damiana|koseret/i, 'thymian'],
    [/^dill(?!samen)|süßdolde|schafgarbe|eberraute|wermut|rainfarn|meerfenchel|huacatay|weinraute|tena adam/i, 'dill'],
    [/makrut-limettenblatt/i, 'doppelblatt'], [/curryblatt|moringa|toona|pimpinelle|kinome/i, 'fieder'],
    [/gundermann|srauke|houttuynia/i, 'herz'], [/klee|mitsuba/i, 'klee'], [/waldmeister/i, 'quirl'], [/feige|geranie/i, 'handblatt'], [/rucola|ampfer|pápalo/i, 'rauke'],
    [/kresse$|portulak|löffelkraut|tripmadam/i, 'kresse'], [/steinblume/i, 'alge'], [/trüffel/i, 'trueffel'],
    [/nelke$|zimtblüte|kapok|nagkesar|ishpingo/i, 'nelke'], [/^macis/i, 'macis'], [/^muskatnuss|kalebassen/i, 'muskat'], [/rose$/i, 'rose'],
    [/hopfen|ingwer-blüte|myoga/i, 'zapfen'], [/^kapern|beerknospe/i, 'beeren'], [/holunder|mädesüß|silphion/i, 'dolde'], [/saflor/i, 'strahlen'],
    [/sternanis/i, 'sternanis'], [/^kaffee/i, 'kaffee'], [/^kakao/i, 'kakao'], [/tonka|dawadawa|puxuri/i, 'bohne'], [/^knoblauch$|schwarzer knoblauch/i, 'knoblauch'],
    [/meerrettich|wasabi|ginseng/i, 'pfahlwurzel'], [/süßholz|sarsaparille|enzian/i, 'stangen'], [/vetiver|narde|baldrian|speik|nelkenwurz/i, 'fasern']
  ];
  const NACH_TEIL = {
    beere: { 'Pfeffergewächse': 'pfeffer', 'Rautengewächse': 'huelle', '': 'beeren' },
    schote: { 'Nachtschattengewächse': 'chili', 'Ingwergewächse': 'kardamom', 'Orchideen': 'vanille', '': 'huelse' },
    blatt: { 'Doldenblütler': 'petersilie', 'Lorbeergewächse': 'lorbeer', 'Myrtengewächse': 'lorbeer', 'Pfeffergewächse': 'herz', 'Braunalgen': 'alge', 'Rotalgen': 'alge', 'Winteragewächse': 'lorbeer', 'Monimiaceae': 'lorbeer', 'Korbblütler': 'petersilie', '': 'kraut' },
    samen: { 'Doldenblütler': 'kuemmel', 'Sesamgewächse': 'tropfen', 'Hülsenfrüchtler': 'bohne', 'Rosengewächse': 'tropfen', 'Annattogewächse': 'tropfen', '': 'kugeln' },
    rinde: { 'Lorbeergewächse': 'zimt', 'Canellagewächse': 'zimt', '': 'rinde' },
    pulver: { '': 'haufen' },
    bluete: { 'Korbblütler': 'strahlen', 'Lippenblütler': 'aehre', '': 'fuenfblatt' },
    nuss: { '': 'nuss' },
    frucht: { 'Rautengewächse': 'zitrus', '': 'trocken' },
    wurzel: { 'Ingwergewächse': 'wurzelstock', 'Kalmusgewächse': 'wurzelstock', 'Sauergräser': 'wurzelstock', 'Schwertliliengewächse': 'wurzelstock', '': 'pfahlwurzel' },
    harz: { '': 'harz' }, pilz: { '': 'pilz' }, zwiebel: { '': 'zwiebel' }, salz: { '': 'salz' }, faden: { '': 'safran' }
  };
  S.motiv = function (x) {
    if (x.mischung) return 'mischung';
    const treffer = x.teil !== 'pulver' && (x.teil !== 'samen' || /granat/i.test(x.name)) && NACH_NAME.find(function (r) { return r[0].test(x.name.replace(/ \(.*/, '')); });
    if (treffer) return treffer[1];
    const t = NACH_TEIL[x.teil] || NACH_TEIL.pulver;
    return t[x.familie] || t[''];
  };
  S.MOTIVE = M;

  /* ---------- Bilder der Fundorte in den Farben der Stadt ---------- */

  const P = 'var(--p)', Q = 'var(--q)', W = '#fff', MI = 'var(--mitte)';
  const baum = function (x, y, s, f) { return fl('M' + (x - 2.5 * s) + ' ' + y + 'V' + (y - 24 * s) + 'H' + (x + 2.5 * s) + 'V' + y + 'Z', T) + ell(x, y - 34 * s, 17 * s, 21 * s, f) + fl('M' + x + ' ' + (y - 55 * s) + 'A' + 17 * s + ' ' + 21 * s + ' 0 0 1 ' + x + ' ' + (y - 13 * s) + 'C' + (x + 9 * s) + ' ' + (y - 26 * s) + ' ' + (x + 9 * s) + ' ' + (y - 42 * s) + ' ' + x + ' ' + (y - 55 * s) + 'Z', T).replace('/>', ' fill-opacity=".28"/>'); };
  const tanne = function (x, y, s, f) { return fl('M' + x + ' ' + (y - 74 * s) + 'L' + (x + 24 * s) + ' ' + (y - 6 * s) + 'H' + (x - 24 * s) + 'Z', f) + fl('M' + x + ' ' + (y - 74 * s) + 'L' + (x + 24 * s) + ' ' + (y - 6 * s) + 'H' + x + 'Z', T).replace('/>', ' fill-opacity=".28"/>') + fl('M' + (x - 2.5 * s) + ' ' + (y - 6 * s) + 'h' + 5 * s + 'V' + y + 'h' + -5 * s + 'Z', T); };
  const SONNE = '<circle cx="250" cy="44" r="25" fill="' + W + '"/>';
  const ORTE = {
    wald: SONNE + reihe(7, function (i) { return tanne(18 + i * 48, 122, 1.15, MI); }) + reihe(6, function (i) { return tanne(44 + i * 50, 150, 1.35, P); }) + fl('M0 146H320V160H0Z', T),
    laubwald: SONNE + reihe(7, function (i) { return baum(14 + i * 50, 128, 1.5, MI); }) + reihe(6, function (i) { return baum(36 + i * 52, 150, 1.75, P); }) + fl('M0 146H320V160H0Z', T),
    dschungel: SONNE + reihe(6, function (i) { return baum(20 + i * 58, 130, 1.6, MI); }) + reihe(9, function (i) { return '<g style="--c:' + P + ';--d:' + P + '">' + blatt(i * 40, 160, i % 2 ? -24 : 22, 74 + (i % 3) * 12, 26, P, P, Q) + '</g>'; }),
    hain: SONNE + fl('M0 112C80 92 200 96 320 116V160H0Z', MI) + reihe(5, function (i) { return baum(34 + i * 64, 146, 1.5, P) + [[-9, -44], [8, -36], [-4, -26], [5, -52]].map(function (k) { return ell(34 + i * 64 + k[0] * 1.3, 146 + k[1] * 1.5, 4, 4, Q); }).join(''); }) + fl('M0 144H320V160H0Z', T),
    berg: SONNE + fl('M0 130L70 40L116 96L172 22L250 110L288 76L320 104V160H0Z', MI) + fl('M172 22L250 110H196L184 66Z', P) + fl('M70 40L116 96L100 112L78 72Z', P) + fl('M172 22L192 45L182 52L172 44L160 54L152 48ZM70 40L84 57L74 62L66 56L58 60L55 58Z', W) + fl('M0 128C90 112 200 142 320 122V160H0Z', P) + reihe(5, function (i) { return tanne(28 + i * 22, 146 + (i % 2) * 6, 0.45, T); }),
    markt: reihe(3, function (i) { const x = 12 + i * 102; return fl('M' + (x + 4) + ' 56H' + (x + 9) + 'V160H' + (x + 4) + 'ZM' + (x + 83) + ' 56H' + (x + 88) + 'V160H' + (x + 83) + 'Z', T) + reihe(6, function (k) { return fl('M' + n(x + k * 15.3) + ' 34H' + n(x + k * 15.3 + 15.3) + 'V60A7.650 7.650 0 0 1 ' + n(x + k * 15.3) + ' 60Z', k % 2 ? W : P); }) + [[20, MI], [46, P], [72, MI]].map(function (o) { return fl('M' + (x + o[0] - 13) + ' 124C' + (x + o[0] - 5) + ' 120 ' + (x + o[0] - 3) + ' 104 ' + (x + o[0]) + ' 98C' + (x + o[0] + 3) + ' 104 ' + (x + o[0] + 5) + ' 120 ' + (x + o[0] + 13) + ' 124Z', o[1]); }).join('') + fl('M' + x + ' 124H' + (x + 92) + 'V134H' + x + 'Z', T) + fl('M' + (x + 6) + ' 134H' + (x + 86) + 'V160H' + (x + 6) + 'Z', W); }),
    wasser: SONNE + fl('M0 96C60 84 120 90 180 78S280 76 320 84V110H0Z', MI) + reihe(3, function (r) { let d = 'M-20 ' + (106 + r * 18); for (let i = 0; i < 9; i++) d += 'q20 -14 40 0'; return fl(d + 'V160H-20Z', r % 2 ? W : P); }) + fl('M96 108H164C158 124 104 124 96 108Z', T) + fl('M132 104V40C152 56 160 82 158 104Z', W) + fl('M127 104V52C112 68 104 88 104 104Z', Q) + li('M130 108V36', T, 3),
    feld: SONNE + fl('M0 92C100 72 220 76 320 94V160H0Z', MI) + reihe(8, function (i) { const x = i * 46 - 2; return fl('M' + n(160 + (x - 160) * 0.35) + ' 88L' + n(x - 22) + ' 160H' + n(x + 12) + 'L' + n(160 + (x - 160) * 0.35 + 5) + ' 88Z', P); }) + reihe(9, function (i) { return blatt(14 + i * 37, 160, -26, 30, 10, W, Q) + blatt(14 + i * 37, 160, 26, 30, 10, W, Q); }),
    haus: SONNE + fl('M0 124H320V160H0Z', T) + [[14, 62, 84, MI], [104, 40, 112, P], [222, 66, 84, MI]].map(function (o) { return fl('M' + o[0] + ' ' + (o[1] + 34) + 'L' + (o[0] + o[2] / 2) + ' ' + (o[1] - 8) + 'L' + (o[0] + o[2]) + ' ' + (o[1] + 34) + 'V144H' + o[0] + 'Z', o[3]) + reihe(Math.floor(o[2] / 26), function (k) { return fl('M' + (o[0] + 9 + k * 26) + ' ' + (o[1] + 44) + 'h14v20h-14Z', Q); }) + fl('M' + (o[0] + o[2] / 2 - 9) + ' 144V122A9 9 0 0 1 ' + (o[0] + o[2] / 2 + 9) + ' 122V144Z', W); }).join('')
  };
  const ORTSART = [
    [/schwimmend/i, 'wasser'], [/basar|markt|markets?\b|mercato|mercado|merkato|souk|baoli|pasar|square/i, 'markt'], [/ufer|küste|bach|hafen|backwater|bayou|strand|fluss|oase/i, 'wasser'],
    [/dschungel|regenwald|nebelwald|nelkenwald/i, 'dschungel'], [/auwald|birken|kirchenwald|eukalyptus|appalachen/i, 'laubwald'], [/hain|plantage|walnuss|zimtgarten|dattel|obst|olive/i, 'hain'],
    [/wald\b|moor|kiefer/i, 'wald'], [/atlas|gebirge|berg|hügel|himalaya|terrassen|hochland|zentrum|macchia|fynbos|tal\b|savanne/i, 'berg'], [/feld|milpa|garten|teeg/i, 'feld']
  ];
  S.ortsbild = function (name) { return (ORTSART.find(function (o) { return o[0].test(name); }) || [0, 'haus'])[1]; };

  /* ---------- Alles einmal in die Seite legen ---------- */

  S.druckbogen = function () {
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + S.papierMuster() +
      Object.keys(M).map(function (k) { return '<symbol id="motiv-' + k + '" viewBox="0 0 100 100" overflow="visible">' + M[k] + '</symbol>'; }).join('') +
      Object.keys(ORTE).map(function (k) { return '<symbol id="ort-' + k + '" viewBox="0 0 320 160" preserveAspectRatio="xMidYMax slice">' + ORTE[k] + '</symbol>'; }).join('') + '</defs></svg>';
  };
})(globalThis.Spicele);
