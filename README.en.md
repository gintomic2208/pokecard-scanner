# PokeCard Scanner

[🇩🇪 Deutsch](README.md) · [🇬🇧 English](README.en.md) · [🇪🇸 Español](README.es.md) · [🇫🇷 Français](README.fr.md) · [🇯🇵 日本語](README.ja.md)

**Multilingual:** the app is available in German, English, Spanish, French and Japanese.

Android app: photograph a Pokémon card, have it recognized, see its value and save it to your collection. Recognition runs on your phone, with no server of its own and no account.

> [!IMPORTANT]
> ## 🔑 PSA 10 prices need your own API key
> The app contains **no** API key. Get your own for free from **[PokemonPriceTracker](https://www.pokemonpricetracker.com/pokemon-card-price-api)** and enter it in the app under **Settings**. [Step by step.](#get-and-enter-an-api-key)
>
> Everything else works without a key: recognition, regular market prices, centering and collection.

<p>
  <img src="docs/bilder/start.webp" width="190" alt="Start screen">
  <img src="docs/bilder/ergebnis.webp" width="190" alt="Recognized card">
  <img src="docs/bilder/preise.webp" width="190" alt="Prices with source and date">
  <img src="docs/bilder/centering.webp" width="190" alt="Centering with movable lines">
</p>

*The screenshots show the German version.*

## What the app can do
- **Multilingual:** 5 app languages. You choose on first launch and can switch any time under **Settings**. For each card, the app also shows the official name in your language where known.
- **Recognize cards:** name, set, number and language from one photo (German, English, Japanese, French, Italian, Spanish, Portuguese). If it isn’t sure, it asks.
- **Show prices:** market price and average of recent sales from Cardmarket and TCGplayer, each with source and date. If a price is missing, it says “not available”.
- **PSA 10 prices** at the tap of a button, for English and Japanese cards, **with your own API key**.
- **Measure centering:** border ratio of the front. You can move the lines yourself.
- **Collection:** save cards with your own photo and sort them by value, edition or scan date.
- **Sell:** a button opens the card or a search on Cardmarket. You create the listing there yourself.

## Install
You need a phone with **Android 8 or newer**, about 105 MB for the download, and internet for prices. There is no iPhone version.

1. Open this page on your phone and [download **PokeCard-Scanner.apk**](https://github.com/gintomic2208/pokecard-scanner/releases/latest/download/PokeCard-Scanner.apk).
2. Tap the file when the download has finished.
3. Android asks whether your browser may install apps. Tap “Settings”, allow it for this source and go back.
4. Tap “Install”, open “PokeCard Scanner” and choose your language.

If Google Play Protect shows a warning, that is because the app doesn’t come from the Play Store. The full source code is here for you to inspect.

## Get and enter an API key
The key is a personal access code. The free plan has 100 credits a day and a PSA 10 lookup costs 2, enough for about 50 cards a day. According to the provider, no credit card is needed (as of 24 Dec 2026).

1. Open **[pokemonpricetracker.com/sign-up](https://www.pokemonpricetracker.com/sign-up)** and create a free account.
2. While signed in, open **[API Keys](https://www.pokemonpricetracker.com/api-keys)**. It is also in the menu under your profile picture.
3. Create a key there and copy all of it.
4. In the app, open **Settings** at the bottom right.
5. Paste the key into **API key** and tap **Save**.
6. Scan a card and tap **Look up PSA 10** in the prices.

<p>
  <img src="docs/bilder/einstellungen.webp" width="190" alt="Settings with the API key field">
  <img src="docs/bilder/ohne-key.webp" width="190" alt="Message shown when the API key is missing">
</p>

Treat the key like a password: don’t share it or show it in screenshots. The app only sends it to PokemonPriceTracker.

| Message in the app | What you can do |
|---|---|
| “This needs your own free PokemonPriceTracker API key …” | Enter a key as described above |
| “… didn’t accept the API key” | Copy the key again, complete and without spaces |
| “Request limit reached …” | Your daily credits are used up, try again later |

## Use
1. Lay the card flat, without a sleeve, on a **plain surface**.
2. Tap **Take a photo**. All four corners must be in the picture. **Choose a photo** uses an existing image.
3. Check name, number and language. If the app asks, pick the right card or variant.
4. Look at the prices and centering, then tap **Save to collection**.

Photos and your collection are stored only on your phone. If you uninstall the app, they are gone.

## Limits
- In a test with 92 real photos, the right card came first 82 times. Always compare the result with your card.
- For cards without a clear frame (such as full art) you have to place the centering lines yourself. The result doesn’t predict a PSA grade.
- Prices are market values, not a guarantee. The app doesn’t judge your card’s condition.
- The card catalog is as of 23 Dec 2026; the app doesn’t recognize sets released later. Prices stay current as long as the sources can be reached.

## Build it yourself (for developers)
These instructions were written for and tested on Windows.

1. [Node.js](https://nodejs.org/) 24 or newer and [Git](https://git-scm.com/downloads).
2. For the APK only: [JDK 21](https://learn.microsoft.com/java/openjdk/download#openjdk-21) and [Android Studio](https://developer.android.com/studio) with Android SDK Platform 37 (SDK Manager).
3. For the APK only: set the environment variables `JAVA_HOME` (JDK folder) and `ANDROID_HOME` (usually `%LOCALAPPDATA%\Android\Sdk`) and reopen the terminal.

Use a short folder such as `C:\apps`; the Android tools fail on very long paths.

```
git clone https://github.com/gintomic2208/pokecard-scanner.git
cd pokecard-scanner
npm ci
npm run setup
npm run dev
```

`npm run setup` downloads the recognition models and the card catalog once (about 190 MB) and verifies their checksums. After `npm run dev`, open the address shown (usually `http://localhost:5173`). PSA 10 prices only work in the Android app because the provider blocks browser requests.

```
npm test
npm run apk
```

`PokeCard-Scanner.apk` is then in the project folder. It is signed with your computer’s debug key and can’t be installed over the GitHub version. Uninstall that one first. **This deletes the collection in the app.**

`npm run index` fetches new sets. Sources, measurements and technical details (in German): [DOKU.md](DOKU.md)

## License
Copyright (C) 2026 gintomic2208. The source code is licensed under the [GNU AGPL 3.0](LICENSE): you may use, change and share it. If you distribute the app or a modified version, you must also offer its source code under the same license. Logos, backgrounds and card images are excluded. Third-party parts have their own licenses:
- Card detection [LeoTri/pokemon-card-detector](https://huggingface.co/LeoTri/pokemon-card-detector): AGPL-3.0
- Card data, images and prices [CardCorpus](https://cardcorpus.com): CC BY 4.0
- [DINOv2](https://huggingface.co/onnx-community/dinov2-small), [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): Apache-2.0
- Capacitor, Preact, ONNX Runtime: MIT

Unofficial fan project, not affiliated with Nintendo, The Pokémon Company, PSA, Cardmarket or PokemonPriceTracker. Pokémon and the card images belong to their respective owners.
