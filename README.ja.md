# PokeCard Scanner

[🇩🇪 Deutsch](README.md) · [🇬🇧 English](README.en.md) · [🇪🇸 Español](README.es.md) · [🇫🇷 Français](README.fr.md) · [🇯🇵 日本語](README.ja.md)

**Multilingual（多言語対応）：** アプリはドイツ語、英語、スペイン語、フランス語、日本語で使えます。

ポケモンカードを撮影すると、カードを認識して価格を表示し、コレクションに保存できる Android アプリです。認識はスマホ上で行われ、専用サーバーもアカウントも不要です。

> [!IMPORTANT]
> ## 🔑 PSA 10 の価格にはご自身の API キーが必要です
> アプリに API キーは**含まれていません**。**[PokemonPriceTracker](https://www.pokemonpricetracker.com/pokemon-card-price-api)** で無料のキーを取得し、アプリの**設定**に入力してください。[手順はこちら](#api-キーの取得と入力)
>
> カード認識、通常の市場価格、センタリング、コレクションはキーなしで使えます。

<p>
  <img src="docs/bilder/start.webp" width="190" alt="スタート画面">
  <img src="docs/bilder/ergebnis.webp" width="190" alt="認識されたカード">
  <img src="docs/bilder/preise.webp" width="190" alt="情報元と日付つきの価格">
  <img src="docs/bilder/centering.webp" width="190" alt="線を動かせるセンタリング測定">
</p>

*スクリーンショットはドイツ語版です。*

## できること
- **Multilingual（多言語対応）：** 5言語に対応。初回起動時に選び、**設定**でいつでも変更できます。わかる場合は、選んだ言語での正式なカード名も表示します。
- **カード認識：** 1枚の写真から名前、セット、番号、言語を判別します（ドイツ語、英語、日本語、フランス語、イタリア語、スペイン語、ポルトガル語）。確実でないときは確認を求めます。
- **価格表示：** Cardmarket と TCGplayer の市場価格と直近の取引平均を、情報元と日付つきで表示します。価格がない場合は「データなし」と表示します。
- **PSA 10 の価格：** 英語版と日本語版のカードについて、ボタンを押すと照会します（**ご自身の API キーが必要**）。
- **センタリング測定：** 表面の縁の比率を測ります。線は自分で動かせます。
- **コレクション：** 撮影した写真と一緒に保存し、価格、セット、スキャン日で並べ替えられます。
- **売る：** ボタンで Cardmarket のカードページまたは検索を開きます。出品はご自身で行います。

## インストール
**Android 8 以降**のスマホ、約105 MB のダウンロード容量、価格取得用のインターネット接続が必要です。iPhone 版はありません。

1. スマホでこのページを開き、[**PokeCard-Scanner.apk** をダウンロード](https://github.com/gintomic2208/pokecard-scanner/releases/latest/download/PokeCard-Scanner.apk)します。
2. ダウンロードが終わったらファイルをタップします。
3. ブラウザからのアプリのインストールを許可するか聞かれたら、「設定」をタップして許可し、戻ります。
4. 「インストール」をタップし、「PokeCard Scanner」を開いて言語を選びます。

Google Play プロテクトの警告が出るのは、Play ストア以外から入手したアプリだからです。ソースコードはすべてここで確認できます。

## API キーの取得と入力
キーは個人用のアクセスコードです。無料プランは1日100ポイントで、PSA 10 の照会1回に2ポイント使います。1日約50枚分です。提供元によると、クレジットカードは不要です（2026年12月24日時点）。

1. **[pokemonpricetracker.com/sign-up](https://www.pokemonpricetracker.com/sign-up)** を開き、無料アカウントを作成します。
2. ログインした状態で **[API Keys](https://www.pokemonpricetracker.com/api-keys)** を開きます。プロフィール画像のメニューからも開けます。
3. キーを作成し、全体をコピーします。
4. アプリの右下の**設定**を開きます。
5. **API キー**の欄に貼り付け、**保存**をタップします。
6. カードをスキャンし、価格の欄で **PSA 10 を照会**をタップします。

<p>
  <img src="docs/bilder/einstellungen.webp" width="190" alt="API キー欄のある設定画面">
  <img src="docs/bilder/ohne-key.webp" width="190" alt="API キーがないときの案内">
</p>

キーはパスワードと同じように扱ってください。他人に教えたり、スクリーンショットに写したりしないでください。アプリは PokemonPriceTracker 以外にキーを送信しません。

| アプリの表示 | 対処方法 |
|---|---|
| 「ご自身の PokemonPriceTracker の無料 API キーが必要です。…」 | 上の手順でキーを入力する |
| 「… API キーを受け付けませんでした。…」 | キー全体を空白なしでコピーし直す |
| 「… 照会上限に達しました。…」 | 1日分のポイントを使い切っています。後でもう一度試す |

## 使い方
1. カードをスリーブから出し、**無地の場所**に平らに置きます。
2. **カードを撮影**をタップします。四隅がすべて写るようにしてください。**写真を選ぶ**で既存の画像も使えます。
3. 名前、番号、言語を確認します。聞かれた場合は正しいカードや種類を選びます。
4. 価格とセンタリングを確認し、**コレクションに保存**をタップします。

写真とコレクションはスマホの中だけに保存されます。アプリを削除すると消えます。

## 制限
- 実際の写真92枚でのテストでは、82枚で正しいカードが1位になりました。結果は必ず手元のカードと見比べてください。
- 枠がはっきりしないカード（フルアートなど）では、センタリングの線を自分で合わせる必要があります。結果から PSA のグレードは予測できません。
- 価格は市場の目安で、保証ではありません。カードの状態は判定しません。
- カードデータは2026年12月23日時点のものです。それ以降に発売されたセットは認識できません。価格は、情報元に接続できる限り最新のものを取得します。

## 自分でビルドする（開発者向け）
Windows 向けの手順で、Windows で動作を確認しています。

1. [Node.js](https://nodejs.org/) 24 以降と [Git](https://git-scm.com/downloads)。
2. APK を作る場合のみ：[JDK 21](https://learn.microsoft.com/java/openjdk/download#openjdk-21) と [Android Studio](https://developer.android.com/studio)（SDK Manager で Android SDK Platform 37 を追加）。
3. APK を作る場合のみ：環境変数 `JAVA_HOME`（JDK のフォルダー）と `ANDROID_HOME`（通常は `%LOCALAPPDATA%\Android\Sdk`）を設定し、ターミナルを開き直します。

長いパスでは Android のツールが失敗するため、`C:\apps` のような短いフォルダーを使ってください。

```
git clone https://github.com/gintomic2208/pokecard-scanner.git
cd pokecard-scanner
npm ci
npm run setup
npm run dev
```

`npm run setup` は認識モデルとカードデータ（合計約190 MB）を一度だけダウンロードし、チェックサムを確認します。`npm run dev` の後、表示されたアドレス（通常は `http://localhost:5173`）を開きます。提供元がブラウザからの照会を拒否しているため、PSA 10 の価格は Android アプリでのみ使えます。

```
npm test
npm run apk
```

プロジェクトのフォルダーに `PokeCard-Scanner.apk` ができます。お使いのパソコンのデバッグキーで署名されるため、GitHub 版に上書きインストールできません。先に GitHub 版を削除してください。**その際、アプリ内のコレクションは消えます。**

新しいセットは `npm run index` で取得します。データの出典、測定値、技術情報（ドイツ語）：[DOKU.md](DOKU.md)

## ライセンス
Copyright (C) 2026 gintomic2208. ソースコードは [GNU AGPL 3.0](LICENSE) で公開しています。使用、変更、再配布ができます。アプリや変更版を配布する場合は、同じライセンスでソースコードも提供する必要があります。ロゴ、背景、カード画像は対象外です。第三者の構成要素には、それぞれのライセンスが適用されます。
- カード検出 [LeoTri/pokemon-card-detector](https://huggingface.co/LeoTri/pokemon-card-detector): AGPL-3.0
- カード情報・画像・価格 [CardCorpus](https://cardcorpus.com): CC BY 4.0
- [DINOv2](https://huggingface.co/onnx-community/dinov2-small), [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR): Apache-2.0
- Capacitor、Preact、ONNX Runtime：MIT

非公式のファンプロジェクトです。任天堂、株式会社ポケモン、PSA、Cardmarket、PokemonPriceTracker とは関係ありません。ポケモンおよびカード画像の権利は、それぞれの権利者に帰属します。
