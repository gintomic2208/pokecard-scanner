# PokeCard Scanner

[🇩🇪 Deutsch](README.md) · [🇬🇧 English](README.en.md) · [🇪🇸 Español](README.es.md) · [🇫🇷 Français](README.fr.md) · [🇯🇵 日本語](README.ja.md)

**Multilingual:** la app está disponible en alemán, inglés, español, francés y japonés.

App para Android: fotografía una carta Pokémon, deja que la reconozca, consulta su valor y guárdala en tu colección. El reconocimiento funciona en el móvil, sin servidor propio y sin cuenta.

> [!IMPORTANT]
> ## 🔑 Para los precios PSA 10 necesitas tu propia clave API
> La app **no** incluye ninguna clave API. Consigue la tuya gratis en **[PokemonPriceTracker](https://www.pokemonpricetracker.com/pokemon-card-price-api)** e introdúcela en la app, en **Ajustes**. [Paso a paso.](#conseguir-e-introducir-la-clave-api)
>
> Todo lo demás funciona sin clave: reconocimiento, precios de mercado normales, centrado y colección.

<p>
  <img src="docs/bilder/start.webp" width="190" alt="Pantalla de inicio">
  <img src="docs/bilder/ergebnis.webp" width="190" alt="Carta reconocida">
  <img src="docs/bilder/preise.webp" width="190" alt="Precios con fuente y fecha">
  <img src="docs/bilder/centering.webp" width="190" alt="Centrado con líneas móviles">
</p>

*Las capturas muestran la versión en alemán.*

## Qué puede hacer la app
- **Multilingual:** 5 idiomas. Eliges uno al abrir la app por primera vez y puedes cambiarlo cuando quieras en **Ajustes**. En cada carta, la app muestra también el nombre oficial en tu idioma, si se conoce.
- **Reconocer cartas:** nombre, colección, número e idioma a partir de una foto (alemán, inglés, japonés, francés, italiano, español, portugués). Si no está segura, te pregunta.
- **Mostrar precios:** precio de mercado y media de las últimas ventas de Cardmarket y TCGplayer, siempre con fuente y fecha. Si falta un precio, aparece «no disponible».
- **Precios PSA 10** con un botón, para cartas en inglés y japonés, **con tu propia clave API**.
- **Medir el centrado:** proporción de los bordes del anverso. Puedes mover las líneas tú mismo.
- **Colección:** guarda cartas con tu propia foto y ordénalas por valor, edición o fecha.
- **Vender:** un botón abre la carta o la búsqueda en Cardmarket. El anuncio lo publicas tú allí.

## Instalar
Necesitas un móvil con **Android 8 o posterior**, unos 105 MB para la descarga e internet para los precios. No hay versión para iPhone.

1. Abre esta página en el móvil y [descarga **PokeCard-Scanner.apk**](https://github.com/gintomic2208/pokecard-scanner/releases/latest/download/PokeCard-Scanner.apk).
2. Toca el archivo cuando termine la descarga.
3. Android pregunta si tu navegador puede instalar apps. Toca «Ajustes», permítelo para esta fuente y vuelve atrás.
4. Toca «Instalar», abre «PokeCard Scanner» y elige tu idioma.

Si Google Play Protect muestra un aviso, es porque la app no viene de Play Store. Aquí puedes revisar todo el código fuente.

## Conseguir e introducir la clave API
La clave es un código de acceso personal. El plan gratuito tiene 100 créditos al día y una consulta PSA 10 cuesta 2, suficiente para unas 50 cartas diarias. Según el proveedor, no hace falta tarjeta de crédito (a fecha de 24/12/2026).

1. Abre **[pokemonpricetracker.com/sign-up](https://www.pokemonpricetracker.com/sign-up)** y crea una cuenta gratuita.
2. Con la sesión iniciada, abre **[API Keys](https://www.pokemonpricetracker.com/api-keys)**. También está en el menú de tu foto de perfil.
3. Genera allí una clave y cópiala completa.
4. En la app, abre **Ajustes** abajo a la derecha.
5. Pega la clave en **Clave API** y toca **Guardar**.
6. Escanea una carta y toca **Consultar PSA 10** en los precios.

<p>
  <img src="docs/bilder/einstellungen.webp" width="190" alt="Ajustes con el campo de la clave API">
  <img src="docs/bilder/ohne-key.webp" width="190" alt="Aviso cuando falta la clave API">
</p>

Trata la clave como una contraseña: no la compartas ni la enseñes en capturas. La app solo la envía a PokemonPriceTracker.

| Mensaje en la app | Qué puedes hacer |
|---|---|
| «Para esto necesitas tu propia clave API gratuita…» | Introduce la clave como se explica arriba |
| «… no ha aceptado la clave API» | Vuelve a copiar la clave completa y sin espacios |
| «Límite de consultas alcanzado…» | Has gastado los créditos del día, inténtalo más tarde |

## Usar
1. Coloca la carta plana y sin funda sobre un **fondo liso**.
2. Toca **Fotografiar carta**. Las cuatro esquinas deben verse. Con **Elegir foto** usas una imagen existente.
3. Comprueba nombre, número e idioma. Si la app pregunta, elige la carta o variante correcta.
4. Mira los precios y el centrado y toca **Guardar en la colección**.

Las fotos y la colección solo están en el móvil. Si desinstalas la app, se pierden.

## Límites
- En una prueba con 92 fotos reales, la carta correcta salió en primer lugar 82 veces. Compara siempre el resultado con tu carta.
- En cartas sin un marco claro (como las full art) tienes que colocar tú las líneas de centrado. El resultado no predice una nota PSA.
- Los precios son valores de mercado, no una garantía. La app no valora el estado de tu carta.
- El catálogo de cartas es del 23/12/2026; la app no reconoce colecciones posteriores. Los precios siguen actualizándose mientras las fuentes estén disponibles.

## Compilar la app (para desarrolladores)
Estas instrucciones están escritas y probadas para Windows.

1. [Node.js](https://nodejs.org/) 24 o posterior y [Git](https://git-scm.com/downloads).
2. Solo para el APK: [JDK 21](https://learn.microsoft.com/java/openjdk/download#openjdk-21) y [Android Studio](https://developer.android.com/studio) con Android SDK Platform 37 (SDK Manager).
3. Solo para el APK: define las variables de entorno `JAVA_HOME` (carpeta del JDK) y `ANDROID_HOME` (normalmente `%LOCALAPPDATA%\Android\Sdk`) y vuelve a abrir la terminal.

Usa una carpeta corta como `C:\apps`; las herramientas de Android fallan con rutas muy largas.

```
git clone https://github.com/gintomic2208/pokecard-scanner.git
cd pokecard-scanner
npm ci
npm run setup
npm run dev
```

`npm run setup` descarga una sola vez los modelos de reconocimiento y el catálogo (unos 190 MB) y comprueba sus sumas de verificación. Después de `npm run dev`, abre la dirección que aparece (normalmente `http://localhost:5173`). Los precios PSA 10 solo funcionan en la app de Android, porque el proveedor bloquea las consultas desde el navegador.

```
npm test
npm run apk
```

Después, `PokeCard-Scanner.apk` estará en la carpeta del proyecto. Está firmado con la clave de depuración de tu ordenador y no se puede instalar sobre la versión de GitHub. Desinstala antes esa versión. **Al hacerlo se pierde la colección de la app.**

`npm run index` descarga las colecciones nuevas. Fuentes, mediciones y detalles técnicos (en alemán): [DOKU.md](DOKU.md)

## Licencia
Copyright (C) 2026 gintomic2208. El código fuente está bajo la [GNU AGPL 3.0](LICENSE): puedes usarlo, modificarlo y compartirlo. Si distribuyes la app o una versión modificada, también debes ofrecer su código fuente con la misma licencia. Los logotipos, fondos e imágenes de cartas quedan excluidos. Los componentes de terceros tienen sus propias licencias:
- Detección de cartas [LeoTri/pokemon-card-detector](https://huggingface.co/LeoTri/pokemon-card-detector): AGPL-3.0
- Datos, imágenes y precios de cartas [CardCorpus](https://cardcorpus.com): CC BY 4.0
- [DINOv2](https://huggingface.co/onnx-community/dinov2-small), [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): Apache-2.0
- Capacitor, Preact, ONNX Runtime: MIT

Proyecto de fans no oficial, sin relación con Nintendo, The Pokémon Company, PSA, Cardmarket ni PokemonPriceTracker. Pokémon y las imágenes de las cartas pertenecen a sus respectivos propietarios.
