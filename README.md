# marp

Marp スライド用プロジェクト。テーマは `main` の1種（meshiden.jp のCSS踏襲）。

- `themes/main.css` — テーマ本体（shadcn neutral トークン、LINE Seed Sans）
- `slides/example-main.md` — 型の実例入りサンプル
- `scripts/build.mjs` — コード・あふれ自動分割付きビルド
- `assets/` — 画像置き場

## 使い方

VS Code でこのフォルダを開き、Marp for VS Code 拡張を入れる（推奨拡張として登録済み）。
`.vscode/settings.json` でテーマとHTML許可を設定済みなので、
`slides/` のMarkdownを開けばプレビューできる。新しいスライドも `slides/` に置く。

CLIで変換する場合:

```bash
npm install
npm run pdf    # dist/example-main.pdf
npm run html   # dist/example-main.html
```

任意のスライドを変換する場合は直接:

```bash
node scripts/build.mjs slides/<名前>.md pdf
```

PDF/PPTX/画像の変換には Chrome / Edge / Firefox のいずれかが必要。
PPTXは通常スライド全体が画像化される（編集可能版は `--pptx-editable`、要LibreOffice・実験的）。

## 決まりごと

- タイトルは h2 で書く（見出しの上の英文ラベルは付けない）。表紙は `lead` の h1
- フッター左端は発表タイトルを入れる場所（フロントマターの `footer:`）。右端はページ番号（`paginate: true`）
- 表紙は `<!-- _paginate: skip -->` で番号を消して数えない
- 余白は上下左右とも48px。色反転（ダーク・章扉）は使わない
- コードはシンタックスハイライト付き。1ページ14行を超えたら
  ビルド時に自動で次のページへ分割される（続きページは見出しに「（続き）」）。
  VS Code プレビューでは分割されないので、長いコードはビルド結果で確認する
- 本文がフッター・参考文献・ページ番号の領域に重なる場合も、ビルド時に
  ブロック（リストは項目）単位で自動で次のページへ分割される
  （続きページは見出しに「（続き）」、参考文献は各ページに付く）。
  高さはテーマの寸法からの推定なので、境界付近はビルド結果で確認する

## 画像配置の5パターン

背景配置（`![bg]`）は使わない。

| パターン | 書き方 |
| --- | --- |
| 右カラム | `<div class="img-right"><div>本文</div><figure><img src="../assets/x.png"><figcaption>図：説明</figcaption></figure></div>` |
| 左カラム | `<div class="img-left"><div>本文</div><figure>…</figure></div>` |
| 上 | `<div class="img-top"><div>本文</div><figure>…</figure></div>` |
| 下 | `<div class="img-bottom"><div>本文</div><figure>…</figure></div>` |
| 全体 | `<!-- _class: img-full -->` のスライドでタイトルの下に `<figure>` を置く（最大サイズのコードブロックと同じ大きさ） |

画像には必ず `<figcaption>` でキャプションを付ける。キャプション内の数式も `$...$` で書ける（ビルド時にHTMLへ変換される。VS Codeプレビューでは変換されない）。
- 参考文献が必要な記述・図のキャプションには `[n]` の番号を振り、対応する文献を `<div class="refs"><p>[n] ...</p></div>` でフッターの上（余白の内側下、フッターと同じ15px）に入れる。本文中の `[n]` はビルド時に下付き文字になり、デッキ全体の通し番号に振り直される（同じ文献は同じ番号。本文で引用されていない文献は表示しない）。
数式はLaTeXで書ける（フロントマターに `math: mathjax`、インライン `$...$`、ブロック `$$...$$`）。
2カラムは `<div class="cols">`、カードは `<div class="card">`、
ボタン風リンクは `<a class="btn">`。

## AIに書かせるときのルール

- スライド側に `<style>`、色指定、フォントサイズ指定を書かない。型は class で選ぶ
- 箇条書きは1スライド最大5項目、1項目は2行以内
- 表は最大6行×4列
- レンダリングして溢れていないか目視確認する

## フォントについて

LINE Seed Sans は本体がセルフホストでCORSが無いため、テーマでは font-family 指定のみ。
無い環境ではフォールバックする。ローカルにファイルがある場合は
`themes/main.css` 内の @font-face コメントを有効化する。
