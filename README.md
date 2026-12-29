# Spicele

Ein Gewürzspiel im Browser. Du reist um die Welt, entdeckst Gewürze an ihrem Aromaprofil, baust sie an, handelst, kochst, mischst und gründest Restaurants. Grundlage ist das Foodpairing: Zutaten passen zusammen, wenn sie flüchtige Leitaromen teilen (Synergie) oder sich gegensätzliche Aromafamilien ausgleichen (Kontrast).

## Starten

`index.html` im Browser öffnen. Es gibt keinen Build-Schritt und keine Abhängigkeiten. Nur die Schriften kommen von Google Fonts, ohne Netz springen Systemschriften ein.

Der Spielstand liegt im Browser (localStorage) und lässt sich unter „Ziele“ als Datei sichern und laden.

## Was drin ist

| | Anzahl |
|---|---|
| Gewürze | 383, dazu eine ausgestorbene Pflanze als Belohnung |
| Leitaromen | 180 Moleküle in 12 Aromafamilien |
| Regionen | 24 |
| Gerichte | 85 |
| Traditionelle Mischungen | 78 |

## Spielregeln in Kürze

- **Riechprobe:** Jede Suche kostet eine Kraft. Du siehst das Aromaprofil und rätst das Gewürz.
- **Handel:** Der Gewürzhändler kauft nur, was er nicht selbst im Regal hat. Was du ihm verkaufst, hat er danach.
- **Garten:** Gewürze wachsen nur im passenden Klima, sonst brauchst du ein Glashaus oder ein Feld vor Ort.
- **Küche:** Punkte gibt es für Harmonie und für die klassischen Gewürze des Gerichts. Grün heißt klassisch, gelb chemisch verwandt, braun passt nicht.
- **Mischlabor:** Freie Mischungen sind möglich. Triffst du ein traditionelles Rezept, erkennt das Spiel es.
- **Restaurants:** Sie verdienen täglich, auch auf Reisen, und verbrauchen Gewürze aus deinem Vorrat.

## Aufbau

```
index.html          Seite
css/style.css       Gestaltung
js/data/            Aromen, Gewürze, Regionen, Gerichte, Mischungen
js/engine.js        Spiellogik, ohne Zugriff auf die Seite
js/zeichnen.js      Gewürzschalen, Aromaprofile, Weltkarte
js/ui.js            Oberfläche
tests/index.html    Tests, im Browser öffnen
```

Ein neues Gewürz ist eine Zeile in `js/data/spices.js`. Das Format steht oben in der Datei. Danach `tests/index.html` öffnen: Die Tests prüfen alle Verweise und spielen 150 Tage durch.

## Zu den Daten

- **Vollständigkeit:** Eine abschließende Liste aller Gewürze gibt es nicht. Der Bestand wurde mit der Wikipedia-Liste der Küchenkräuter und Gewürze und dem geografischen Index von Gernot Katzer abgeglichen. Bekannte Lücke: Dootsi (*Agasyllis latifolia*), weil verlässliche Aromadaten fehlen.
- **Genauigkeit:** Aromagewichte (1 bis 3) und Retentionsindizes sind gerundete Näherungen für das Spiel und nicht einzeln mit Quellen belegt. Für Laborarbeit taugen sie nicht.
- **Sicherheit:** Einige Pflanzen sind in größeren Mengen giftig, etwa Rainfarn oder Poleiminze. Hinweise dazu ersetzen keine Beratung.
