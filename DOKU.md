# Doku

## Datenquellen (abgefragt am 23.12.2026)

| Quelle | Inhalt | Kosten und Limits | Ergebnis |
|---|---|---|---|
| **CardCorpus** (gewählt) | 230.617 Karten, 16 Sprachen, Bilder, Varianten, Tagespreise Cardmarket und TCGplayer | ohne Schlüssel, CC BY 4.0 | deckt de, en, ja und Raw-Preise ab |
| **PokemonPriceTracker** (gewählt) | PSA-10-Verkäufe (eBay, Fanatics) | kostenlos 100 Punkte am Tag, 2 je Karte; Schlüssel nötig | einzige gefundene Quelle mit kostenlosen PSA-10-Daten |
| TCGdex | en, de, ja, Preise | frei | viele Bilder fehlen (de 5.662 von 21.062, ja 9.351 von 13.361), kein PSA |
| pokemontcg.io | nur Englisch | frei | keine deutschen oder japanischen Karten, kein PSA |
| TCGCSV | TCGplayer-Preise | frei | in CardCorpus enthalten |
| PokeTrace, TCG Price Lookup, TCGFast | PSA nur im Bezahltarif | teils frei | nicht nötig |
| Scrydex, PriceCharting | graded | kostenpflichtig | nicht nötig |
| JustTCG | Raw | Schlüssel nötig | kein Vorteil |

## Was die Preise bedeuten
- **Raw** ist der Cardmarket-Trend, ohne ihn der TCGplayer-Marktpreis. Cardmarket führt alle europäischen Sprachen zusammen.
- **Letzter Verkauf raw** ist der Schnitt echter Verkäufe des letzten Tages. Einzelverkäufe veröffentlicht Cardmarket nicht.
- **PSA 10** gibt es nur für englische und japanische Karten. Bei anderen Sprachen steht „nicht verfügbar“, der englische Preis nur als markierter Vergleich.
- Eine Karte kann ohne Preis bleiben, z. B. 1. Edition, wenn die Quelle nur Unlimited führt.
- **Verkaufen:** Der Knopf öffnet die Cardmarket-Produktseite (`idProduct`), gefiltert auf die Sprache der Karte. Eingestellt wird dort von Hand, ein Vorausfüllen des Formulars per Link ist nicht bekannt und ließ sich nicht prüfen (automatische Aufrufe sind gesperrt).

## Technik
Capacitor-App (TypeScript, Preact). Alle Modelle laufen per WebAssembly auf dem Handy. PokemonPriceTracker wird direkt über Android abgefragt, weil der Dienst die CORS-Vorabfrage mit 401 beantwortet. Fotos aus der Galerie kommen über die Dateiauswahl der WebView, weil die des Kamera-Plugins unter Android 9 kein Ergebnis lieferte.

Kartendetektor → Kanten → Bildvergleich mit 53.472 Katalogbildern (DINOv2) → Texterkennung (PaddleOCR) für Name, Nummer und Sprache. „Sicher“ meldet die App nur bei mehreren übereinstimmenden Belegen. Die Variante wählt immer der Nutzer, wenn es mehrere gibt.
Sammlung und Fotos liegen in der App-Datenbank (IndexedDB).

## Sprachen der App
Deutsch, Englisch, Spanisch, Französisch, Japanisch. Alle Texte liegen in `src/lang/`, `de.ts` ist die Vorlage. Eine neue Sprache braucht eine Datei dort, einen Eintrag in `index.ts` und die offiziellen Seltenheiten in `rarity.ts`.
- **Gespeichertes:** Kern und Sammlung verwenden immer die deutschen Texte. Übersetzt wird erst beim Anzeigen, deshalb wechseln auch früher gespeicherte Karten die Sprache.
- **Karten- und Setnamen** kommen aus CardCorpus. Groß steht, was auf der Karte gedruckt ist, darunter der offizielle Name in der App-Sprache. Japanische und europäische Sets haben keine feste Zuordnung: Dort wird der Kartenname über den englischen Namen gefunden, das Set steht auf Englisch. Ist nichts bekannt, fehlt die zweite Zeile (bei japanischen Karten rund 3 %).
- **Seltenheiten** nennt die Datenquelle nur auf Englisch. Übersetzungen nach PokéWiki, WikiDex, Poképédia und TCGdex (26.12.2026), weil die Pokémon-Seiten automatische Abrufe sperren. Ohne Beleg bleibt die englische Bezeichnung, vor allem auf Japanisch.
- **Sondervarianten** (z. B. Stempel) heißen in der Quelle nur englisch. Attacken und Typen zeigt die App nicht an.

## Messwerte
Stand Version 2.1, 92 Fotos (Handy, Kleinanzeigen, eBay): 82 richtig auf Platz 1, 61 als sicher gemeldet, davon 0 falsch, 3 ohne gefundene Karte.
Füllt die Karte das Foto fast aus, verfehlt der Detektor sie. Deshalb läuft er dreimal mit verschiedenem künstlichem Rand, der rechtwinkligste Umriss gewinnt. Ganz ohne Rand ums Motiv bleibt es trotzdem unzuverlässig (im Test rund zwei Drittel).
Tempo im PC-Browser: 1,3 bis 1,6 s je Foto (vorher rund 4,8 s), weil bis zu drei Helfer die Modelle nebeneinander rechnen (3 ab 8 GB Gerätespeicher, 2 ab 4 GB, sonst 1). Reicht der Speicher trotzdem nicht, startet die App weniger Helfer neu. In BlueStacks (4 GB) unter 5 s je Foto.
Centering: bei künstlichen Karten mit bekanntem Rand höchstens rund 1 Prozentpunkt Abweichung. Auf echten Fotos nur per Auge geprüft.
Fotohinweise: Schärfegrenze 7 (68 echte Fotos fast alle ab 11, verwischte Kopien höchstens etwa 3).

## PSA-Centering, Vorderseite
10: 55/45, 9: 60/40, 8: 65/35, 7: 70/30, 6: 80/20, 5 und 4: 85/15, darunter 90/10. Die PSA-Seite selbst war nicht abrufbar, die Werte stammen aus Sekundärquellen (u. a. cardcenteringcalculator.com, pregradecards.com). Die Rückseite wird nicht gemessen.

## Lizenzen
- CardCorpus: CC BY 4.0, Nennung in der App
- Kartendetektor LeoTri: AGPL-3.0. Wer die APK weitergibt, muss den Quellcode mitliefern.
- DINOv2, PaddleOCR: Apache-2.0
- Die Testfotos (CC BY-NC 4.0) sind nicht enthalten.
