# PokeCard Scanner

[🇩🇪 Deutsch](README.md) · [🇬🇧 English](README.en.md) · [🇪🇸 Español](README.es.md) · [🇫🇷 Français](README.fr.md) · [🇯🇵 日本語](README.ja.md)

**Multilingual:** Die App gibt es auf Deutsch, Englisch, Spanisch, Französisch und Japanisch.

Android-App: Pokémon-Karte fotografieren, erkennen lassen, Wert ansehen und in der Sammlung speichern. Die Erkennung läuft auf dem Handy, ohne eigenen Server und ohne Konto.

> [!IMPORTANT]
> ## 🔑 Für PSA-10-Preise brauchst du einen eigenen API-Key
> Die App enthält **keinen** API-Key. Hol dir kostenlos deinen eigenen bei **[PokemonPriceTracker](https://www.pokemonpricetracker.com/pokemon-card-price-api)** und trage ihn in der App unter **Einstellungen** ein. [So geht es Schritt für Schritt.](#api-key-holen-und-eintragen)
>
> Ohne Key funktioniert alles andere: Erkennung, normale Marktpreise, Centering und Sammlung.

<p>
  <img src="docs/bilder/start.webp" width="190" alt="Startbildschirm">
  <img src="docs/bilder/ergebnis.webp" width="190" alt="Erkannte Karte">
  <img src="docs/bilder/preise.webp" width="190" alt="Preise mit Quelle und Datum">
  <img src="docs/bilder/centering.webp" width="190" alt="Centering mit verschiebbaren Linien">
</p>

## Was die App kann
- **Multilingual:** 5 App-Sprachen. Du wählst beim ersten Start und kannst jederzeit unter **Einstellungen** wechseln. Zu jeder Karte zeigt die App auch den offiziellen Namen in deiner Sprache, soweit bekannt.
- **Karte erkennen:** Name, Set, Nummer und Sprache aus einem Foto (Deutsch, Englisch, Japanisch, Französisch, Italienisch, Spanisch, Portugiesisch). Ist sie nicht sicher, fragt sie nach.
- **Preise anzeigen:** Marktpreis und Schnitt der letzten Verkäufe von Cardmarket und TCGplayer, jeweils mit Quelle und Datum. Fehlt ein Preis, steht dort „nicht verfügbar“.
- **PSA-10-Preise** auf Knopfdruck, für englische und japanische Karten, **mit eigenem API-Key**.
- **Centering messen:** Randverhältnis der Vorderseite. Die Linien kannst du selbst verschieben.
- **Sammlung:** Karten mit eigenem Foto speichern und nach Wert, Edition oder Scandatum sortieren.
- **Verkaufen:** Ein Knopf öffnet die Karte oder die Suche auf Cardmarket. Das Angebot stellst du dort selbst ein.

## Installieren
Du brauchst ein Handy mit **Android 8 oder neuer**, rund 105 MB für den Download und Internet für die Preise. Für das iPhone gibt es die App nicht.

1. Öffne diese Seite auf dem Handy und lade [**PokeCard-Scanner.apk** herunter](https://github.com/gintomic2208/pokecard-scanner/releases/latest/download/PokeCard-Scanner.apk).
2. Tippe die Datei nach dem Download an.
3. Android fragt, ob dein Browser Apps installieren darf. Tippe auf „Einstellungen“, erlaube es für diese Quelle und geh zurück.
4. Tippe auf „Installieren“, öffne danach „PokeCard Scanner“ und wähle deine Sprache.

Warnt Google Play Protect, liegt das daran, dass die App nicht aus dem Play Store kommt. Der ganze Quellcode steht hier zum Nachsehen.

## API-Key holen und eintragen
Der Key ist ein persönlicher Zugangscode. Der kostenlose Tarif hat 100 Punkte am Tag, eine PSA-10-Abfrage kostet 2. Das reicht für rund 50 Karten am Tag. Eine Kreditkarte ist laut Anbieter nicht nötig (Stand: 24.12.2026).

1. Öffne **[pokemonpricetracker.com/sign-up](https://www.pokemonpricetracker.com/sign-up)** und lege ein kostenloses Konto an.
2. Öffne angemeldet die Seite **[API Keys](https://www.pokemonpricetracker.com/api-keys)**. Du findest sie auch im Menü unter deinem Profilbild.
3. Erzeuge dort einen Key und kopiere ihn vollständig.
4. Öffne in der App unten rechts **Einstellungen**.
5. Füge den Key im Feld **API-Schlüssel** ein und tippe auf **Speichern**.
6. Scanne eine Karte und tippe bei den Preisen auf **PSA 10 abfragen**.

<p>
  <img src="docs/bilder/einstellungen.webp" width="190" alt="Einstellungen mit dem Feld API-Schlüssel">
  <img src="docs/bilder/ohne-key.webp" width="190" alt="Hinweis, wenn der API-Schlüssel fehlt">
</p>

Behandle den Key wie ein Passwort: nicht weitergeben und nicht in Screenshots zeigen. Die App sendet ihn nur an PokemonPriceTracker.

| Meldung in der App | Was du tun kannst |
|---|---|
| „Dafür fehlt noch dein eigener, kostenloser API-Schlüssel …“ | Key wie oben eintragen |
| „… hat den API-Schlüssel nicht angenommen“ | Key neu kopieren, vollständig und ohne Leerzeichen einfügen |
| „Das Abfragelimit … ist erreicht“ | Tagespunkte sind verbraucht, später erneut versuchen |

## Benutzen
1. Leg die Karte flach und ohne Hülle auf einen **einfarbigen Untergrund**.
2. Tippe auf **Karte fotografieren**. Alle vier Ecken müssen im Bild sein. Mit **Foto auswählen** nimmst du ein vorhandenes Bild.
3. Prüfe Name, Nummer und Sprache. Fragt die App nach, wähle die passende Karte oder Variante.
4. Sieh dir Preise und Centering an und tippe auf **In Sammlung speichern**.

Fotos und Sammlung liegen nur auf dem Handy. Wenn du die App deinstallierst, sind sie weg.

## Grenzen
- In einem Test mit 92 echten Fotos stand die richtige Karte 82-mal auf Platz 1. Vergleiche das Ergebnis immer mit deiner Karte.
- Bei Karten ohne klaren Rahmen (etwa Full Art) musst du die Centering-Linien selbst setzen. Das Ergebnis sagt keine PSA-Note voraus.
- Preise sind Marktwerte, keine Garantie. Den Zustand deiner Karte bewertet die App nicht.
- Der Kartenkatalog hat den Stand 23.12.2026, später erschienene Sets erkennt die App nicht. Preise werden weiter aktuell abgerufen, solange die Quellen erreichbar sind.

## Selbst bauen (für Entwickler)
Die Anleitung ist für Windows geschrieben und dort getestet.

**Einmal installieren**
1. [Node.js](https://nodejs.org/) 24 oder neuer und [Git](https://git-scm.com/downloads).
2. Nur für die APK: [JDK 21](https://learn.microsoft.com/java/openjdk/download#openjdk-21) und [Android Studio](https://developer.android.com/studio). In Android Studio unter „SDK Manager“ die Android-SDK-Plattform 37 installieren.
3. Nur für die APK: die Umgebungsvariablen `JAVA_HOME` (Ordner des JDK) und `ANDROID_HOME` (meist `%LOCALAPPDATA%\Android\Sdk`) setzen und das Terminal neu öffnen.

**Herunterladen und starten**

Nimm einen kurzen Ordner wie `C:\apps`. Die Android-Werkzeuge scheitern an sehr langen Pfaden.

```
git clone https://github.com/gintomic2208/pokecard-scanner.git
cd pokecard-scanner
npm ci
npm run setup
npm run dev
```

`npm run setup` lädt einmalig die Erkennungsmodelle und den fertigen Kartenkatalog (zusammen rund 190 MB) und prüft ihre Prüfsummen. Nach `npm run dev` öffnest du die angezeigte Adresse (meist `http://localhost:5173`) im Browser. PSA-10-Preise gehen nur in der Android-App, weil der Anbieter Abfragen aus dem Browser sperrt.

**Testen und APK bauen**

```
npm test
npm run apk
```

Danach liegt `PokeCard-Scanner.apk` im Projektordner. Sie ist mit dem Debug-Schlüssel deines Rechners signiert und lässt sich deshalb nicht über die Version von GitHub installieren. Deinstalliere diese vorher. **Dabei geht die Sammlung in der App verloren.**

Neue Sets holst du mit `npm run index`. Einen API-Key brauchst du zum Bauen nicht, er wird immer erst in der App eingetragen.

Quellen, Messwerte und Technik: [DOKU.md](DOKU.md)

## Lizenz
Copyright (C) 2026 gintomic2208. Der Quellcode steht unter der [GNU AGPL 3.0](LICENSE): Du darfst ihn nutzen, ändern und weitergeben. Gibst du die App oder eine geänderte Version weiter, musst du auch deren Quellcode unter derselben Lizenz anbieten. Logos, Hintergründe und Kartenbilder sind davon ausgenommen. Für Bestandteile anderer gelten deren Lizenzen:
- Kartenerkennung [LeoTri/pokemon-card-detector](https://huggingface.co/LeoTri/pokemon-card-detector): AGPL-3.0
- Kartendaten, Bilder und Preise [CardCorpus](https://cardcorpus.com): CC BY 4.0
- [DINOv2](https://huggingface.co/onnx-community/dinov2-small) und [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): Apache-2.0
- Capacitor, Preact, ONNX Runtime: MIT

Inoffizielles Fanprojekt, keine Verbindung zu Nintendo, The Pokémon Company, PSA, Cardmarket oder PokemonPriceTracker. Pokémon und die Kartenbilder gehören ihren Rechteinhabern.
