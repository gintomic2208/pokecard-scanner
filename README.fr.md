# PokeCard Scanner

[🇩🇪 Deutsch](README.md) · [🇬🇧 English](README.en.md) · [🇪🇸 Español](README.es.md) · [🇫🇷 Français](README.fr.md) · [🇯🇵 日本語](README.ja.md)

**Multilingual :** l’appli est disponible en allemand, anglais, espagnol, français et japonais.

Appli Android : photographie une carte Pokémon, laisse l’appli la reconnaître, consulte sa valeur et ajoute-la à ta collection. La reconnaissance se fait sur le téléphone, sans serveur propre et sans compte.

> [!IMPORTANT]
> ## 🔑 Pour les prix PSA 10, il te faut ta propre clé API
> L’appli ne contient **aucune** clé API. Obtiens la tienne gratuitement sur **[PokemonPriceTracker](https://www.pokemonpricetracker.com/pokemon-card-price-api)** et saisis-la dans l’appli, sous **Réglages**. [Étape par étape.](#obtenir-et-saisir-la-clé-api)
>
> Tout le reste fonctionne sans clé : reconnaissance, prix de marché normaux, centrage et collection.

<p>
  <img src="docs/bilder/start.webp" width="190" alt="Écran d’accueil">
  <img src="docs/bilder/ergebnis.webp" width="190" alt="Carte reconnue">
  <img src="docs/bilder/preise.webp" width="190" alt="Prix avec source et date">
  <img src="docs/bilder/centering.webp" width="190" alt="Centrage avec lignes déplaçables">
</p>

*Les captures montrent la version allemande.*

## Ce que l’appli sait faire
- **Multilingual :** 5 langues. Tu choisis au premier démarrage et peux changer à tout moment dans les **Réglages**. Pour chaque carte, l’appli affiche aussi le nom officiel dans ta langue, s’il est connu.
- **Reconnaître une carte :** nom, série, numéro et langue à partir d’une photo (allemand, anglais, japonais, français, italien, espagnol, portugais). En cas de doute, elle te demande.
- **Afficher les prix :** prix du marché et moyenne des dernières ventes sur Cardmarket et TCGplayer, toujours avec source et date. S’il manque un prix, l’appli indique « non disponible ».
- **Prix PSA 10** sur simple pression d’un bouton, pour les cartes anglaises et japonaises, **avec ta propre clé API**.
- **Mesurer le centrage :** proportions des bords du recto. Tu peux déplacer les lignes toi-même.
- **Collection :** enregistre tes cartes avec ta propre photo et trie-les par valeur, édition ou date.
- **Vendre :** un bouton ouvre la carte ou la recherche sur Cardmarket. Tu y crées l’annonce toi-même.

## Installer
Il te faut un téléphone sous **Android 8 ou plus récent**, environ 105 Mo pour le téléchargement et internet pour les prix. Il n’y a pas de version iPhone.

1. Ouvre cette page sur le téléphone et [télécharge **PokeCard-Scanner.apk**](https://github.com/gintomic2208/pokecard-scanner/releases/latest/download/PokeCard-Scanner.apk).
2. Touche le fichier une fois le téléchargement terminé.
3. Android demande si ton navigateur peut installer des applis. Touche « Paramètres », autorise cette source et reviens en arrière.
4. Touche « Installer », ouvre « PokeCard Scanner » et choisis ta langue.

Si Google Play Protect affiche un avertissement, c’est parce que l’appli ne vient pas du Play Store. Tout le code source est consultable ici.

## Obtenir et saisir la clé API
La clé est un code d’accès personnel. L’offre gratuite donne 100 crédits par jour et une consultation PSA 10 en coûte 2, soit environ 50 cartes par jour. Selon le fournisseur, aucune carte bancaire n’est nécessaire (au 24/12/2026).

1. Ouvre **[pokemonpricetracker.com/sign-up](https://www.pokemonpricetracker.com/sign-up)** et crée un compte gratuit.
2. Une fois connecté, ouvre la page **[API Keys](https://www.pokemonpricetracker.com/api-keys)**. Elle se trouve aussi dans le menu sous ta photo de profil.
3. Génère une clé et copie-la en entier.
4. Dans l’appli, ouvre **Réglages** en bas à droite.
5. Colle la clé dans **Clé API** et touche **Enregistrer**.
6. Scanne une carte et touche **Consulter PSA 10** dans les prix.

<p>
  <img src="docs/bilder/einstellungen.webp" width="190" alt="Réglages avec le champ de la clé API">
  <img src="docs/bilder/ohne-key.webp" width="190" alt="Message affiché quand la clé API manque">
</p>

Traite la clé comme un mot de passe : ne la partage pas et ne la montre pas sur des captures. L’appli ne l’envoie qu’à PokemonPriceTracker.

| Message dans l’appli | Ce que tu peux faire |
|---|---|
| « Il te faut pour cela ta propre clé API gratuite… » | Saisis la clé comme expliqué ci-dessus |
| « … n’a pas accepté la clé API » | Recopie la clé en entier et sans espaces |
| « Limite de requêtes atteinte… » | Les crédits du jour sont épuisés, réessaie plus tard |

## Utiliser
1. Pose la carte à plat, sans pochette, sur un **fond uni**.
2. Touche **Photographier la carte**. Les quatre coins doivent être visibles. **Choisir une photo** utilise une image existante.
3. Vérifie le nom, le numéro et la langue. Si l’appli te le demande, choisis la bonne carte ou variante.
4. Regarde les prix et le centrage, puis touche **Ajouter à la collection**.

Les photos et la collection se trouvent uniquement sur le téléphone. Si tu désinstalles l’appli, elles sont perdues.

## Limites
- Lors d’un test avec 92 vraies photos, la bonne carte est arrivée en première position 82 fois. Compare toujours le résultat avec ta carte.
- Pour les cartes sans cadre net (full art, par exemple), tu dois placer les lignes de centrage toi-même. Le résultat ne prédit pas une note PSA.
- Les prix sont des valeurs de marché, pas une garantie. L’appli n’évalue pas l’état de ta carte.
- Le catalogue date du 23/12/2026 ; l’appli ne reconnaît pas les séries sorties après. Les prix restent à jour tant que les sources sont accessibles.

## Compiler soi-même (pour les développeurs)
Ces instructions ont été écrites et testées sous Windows.

1. [Node.js](https://nodejs.org/) 24 ou plus récent et [Git](https://git-scm.com/downloads).
2. Pour l’APK seulement : [JDK 21](https://learn.microsoft.com/java/openjdk/download#openjdk-21) et [Android Studio](https://developer.android.com/studio) avec Android SDK Platform 37 (SDK Manager).
3. Pour l’APK seulement : définis les variables d’environnement `JAVA_HOME` (dossier du JDK) et `ANDROID_HOME` (en général `%LOCALAPPDATA%\Android\Sdk`), puis rouvre le terminal.

Utilise un dossier court comme `C:\apps` ; les outils Android échouent avec des chemins très longs.

```
git clone https://github.com/gintomic2208/pokecard-scanner.git
cd pokecard-scanner
npm ci
npm run setup
npm run dev
```

`npm run setup` télécharge une seule fois les modèles de reconnaissance et le catalogue (environ 190 Mo) et vérifie leurs sommes de contrôle. Après `npm run dev`, ouvre l’adresse affichée (en général `http://localhost:5173`). Les prix PSA 10 ne fonctionnent que dans l’appli Android, car le fournisseur bloque les requêtes du navigateur.

```
npm test
npm run apk
```

`PokeCard-Scanner.apk` se trouve ensuite dans le dossier du projet. Elle est signée avec la clé de débogage de ton ordinateur et ne peut pas être installée par-dessus la version de GitHub. Désinstalle d’abord celle-ci. **La collection de l’appli est alors perdue.**

`npm run index` récupère les nouvelles séries. Sources, mesures et détails techniques (en allemand) : [DOKU.md](DOKU.md)

## Licence
Copyright (C) 2026 gintomic2208. Le code source est sous [GNU AGPL 3.0](LICENSE) : tu peux l’utiliser, le modifier et le partager. Si tu distribues l’appli ou une version modifiée, tu dois aussi proposer son code source sous la même licence. Les logos, arrière-plans et images de cartes en sont exclus. Les composants tiers ont leurs propres licences :
- Détection des cartes [LeoTri/pokemon-card-detector](https://huggingface.co/LeoTri/pokemon-card-detector): AGPL-3.0
- Données, images et prix des cartes [CardCorpus](https://cardcorpus.com): CC BY 4.0
- [DINOv2](https://huggingface.co/onnx-community/dinov2-small), [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): Apache-2.0
- Capacitor, Preact, ONNX Runtime : MIT

Projet de fan non officiel, sans lien avec Nintendo, The Pokémon Company, PSA, Cardmarket ou PokemonPriceTracker. Pokémon et les images des cartes appartiennent à leurs ayants droit.
