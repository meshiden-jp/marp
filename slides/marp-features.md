---
marp: true
theme: main
paginate: true
footer: 自作Marpテーマ main と build.mjs の機能紹介
---

<!-- _class: lead -->
<!-- _paginate: skip -->

# 自作Marpテーマ `main` と build.mjs の機能紹介

Marp用に作ったテーマとビルドスクリプトの全機能デモ / 2026-12-29

---

## このデッキについて

- Marp（Markdown → スライド）で作成し、テーマ `main` を使用
- このデッキ自体が、各機能を実際に使ったデモになっている
- 構成：基本記法 → レイアウト → テストモード → 自動分割 → 図・数式・表 → 運用ルール

---

## 基本：スライドの区切りと見出し

- `---` でスライドを区切る
- `##` がスライドタイトル（42px）
- 本文は27px / 行間1.65、余白は48px
- フッター左に発表タイトル、右にページ番号が自動で入る

---

## 基本：箇条書きと強調

- 箇条書きは `-` で書く
  - ネストはインデント2つ
  - ネストした項目も同じ行間で並ぶ
- **太字**、*斜体*、`インラインコード`、[リンク](https://marp.app/) が使える
- 引用も使える：

> 派手なUIより、間違えずに書類を作成できること

---

## 基本：コードブロック

言語を指定するとシンタックスハイライトが付く。長いコードは自動でページ分割される（後述）。

```js
io.on('connection', (socket) => {
  socket.on('sample-data', (data) => {
    io.emit('sample-data', data);
  });
});
```

---

## 基本：表（booktabs風・複雑なパターン）

二重ヘッダー（大項目・小項目）と左端列のセル結合は、HTML表で書く。

<table style="border-collapse:collapse; font-size:22px;">
<thead>
<tr style="border-top:2px solid #000048;">
<th rowspan="2" style="padding:6px 14px; text-align:center; vertical-align:bottom;">区分</th>
<th rowspan="2" style="padding:6px 14px; text-align:center; vertical-align:bottom;">項目</th>
<th colspan="2" style="padding:6px 14px; text-align:center; border-bottom:1px solid #000048;">測定値</th>
<th rowspan="2" style="padding:6px 14px; text-align:center; vertical-align:bottom;">備考</th>
</tr>
<tr style="border-bottom:1px solid #000048;">
<th style="padding:6px 14px; text-align:center;">値A</th>
<th style="padding:6px 14px; text-align:center;">値B</th>
</tr>
</thead>
<tbody>
<tr><td rowspan="2" style="padding:6px 14px;">入力</td><td style="padding:6px 14px;">項目1</td><td style="padding:6px 14px; text-align:right;">1,234</td><td style="padding:6px 14px; text-align:right;">56.7</td><td style="padding:6px 14px;">単位：件</td></tr>
<tr><td style="padding:6px 14px;">項目2</td><td style="padding:6px 14px; text-align:right;">890</td><td style="padding:6px 14px; text-align:right;">12.3</td><td style="padding:6px 14px;">単位：件</td></tr>
<tr><td rowspan="2" style="padding:6px 14px;">出力</td><td style="padding:6px 14px;">項目3</td><td style="padding:6px 14px; text-align:right;">45,678</td><td style="padding:6px 14px; text-align:right;">90.1</td><td style="padding:6px 14px;">集計値</td></tr>
<tr><td style="padding:6px 14px;">項目4</td><td style="padding:6px 14px; text-align:right;">7</td><td style="padding:6px 14px; text-align:right;">0.5</td><td style="padding:6px 14px;">平均値</td></tr>
</tbody>
</table>

---

## 基本：数式（MathJax）

インライン数式 $\sum_{i=1}^{n} i = n(n+1)/2$ と、別行立ての数式が使える。

$$\hat{\theta}=\arg\min_{\theta}\sum_{i=1}^{N}\left\|y_i-\sum_{k=1}^{K}w_k\,\phi_k(x_i;\theta)\right\|^2+\lambda\|w\|_2^2$$

- MarpのLaTeXはMathJax（数式専用）で、TikZは描けない
- 図はTikZ/pgfplotsで別に描いて画像として貼る（後述）

---

## レイアウト：画像配置の種類

- `img-right` / `img-left`：左右分割。右（左）が画像だけ
- `img-top` / `img-bottom`：上下分割
- `img-full`：全面に画像
- 図にはキャプション必須、枠線は付けない

---

<!-- _class: img-right -->

## レイアウト：img-right の実例

<div class="img-right">
<div>

- 左が本文、右が画像だけ
- グラフや図はこの配置が基本
- 画像エリアは568×495px（作成は2倍の1136×990px）
- 左右カラムを使う時は、必ずどちらか一方を画像だけにする

</div>
<figure><img src="../assets/business-support/arch.png"><figcaption>図：img-rightの実例（全体構成図）</figcaption></figure>
</div>

---

<!-- _class: img-bottom -->

## レイアウト：img-bottom の実例

<div class="img-bottom">
<div>

本文1行なら画像エリアは1184×402px（作成2368×805px）。本文が増えるほど画像は低くなる。

</div>
<figure><img src="../assets/business-support/arch.png"><figcaption>図：img-bottomの実例</figcaption></figure>
</div>

---

## レイアウト：rows（上下に積む）

<div class="rows">
<div>

**上の箱**：見出しや意味で分けるための箱。最小高さは設けず、中身の高さだけになる。

</div>
<div>

**下の箱**：箱と箱の間隔は28px。同じ内容を割る必要がないものは同じ箱に入れる。

</div>
</div>

---

## レイアウト：入れ子

<div class="rows">
<div>

**上段**：rowsの中にrowsや画像配置を入れられる。

</div>
<div class="rows">
<div>

**下段その1**：入れ子の箱も、はみ出し時は箱ごと次ページへ送られる。

</div>
<div>

**下段その2**：分けるなら別の箱、が原則。

</div>
</div>
</div>

---

<!-- _class: test -->

## テストモード（墨出し）

<div class="rows">
<div>

**このスライドだけテストモードON**：`<!-- _class: test -->` で有効化。

</div>
<div>

余白48pxのガイド線と、レイアウト枠の輪郭＋クラス名ラベルが表示される。デッキ全体ならfront matterに `class: test`。

</div>
</div>

---

## 自動分割：はみ出し対策

- build.mjsが本文の高さを推定し、フッター・参考文献領域に重なる場合は自動でページ分割
- 続きページの見出しには「（続き）」が付く（英語は "(cont.)"）
- コードブロックは14行ごとに分割
- 手動で削る前に、まずページ追加で解決するのが優先

---

## 自動分割：箱単位・均等振り分け

<div class="rows">
<div>

**箱は丸ごと1単位**：rowsの子要素は途中で割らず、収まらなければ箱ごと次ページへ送る。最終行だけ送ることはしない。

</div>
<div>

**均等に振り分ける**：必要ページ数を出したうえで、各ページの高さが均等になるよう箱を配分する。詰め込めるだけ詰めて最後の箱だけ次ページ、にはならない。

</div>
</div>

---

## 参考文献：自動採番

- 本文の `[n]` は下付き文字になり、デッキ全体の通し番号に振り直される[1]
- 同じ文献はデッキ全体で同じ番号になる[2]
- そのページで引用された文献だけが、ページ下部に15pxで表示される
- 引用されていない文献は表示されない

<div class="refs">
<p>[1] Author A et al., "Title of the Paper," in Proc. Conference Name, pp. 1-10, 2026.</p>
<p>[2] Author B and Author C, "Another Paper Title," Journal Name, vol. 1, no. 2, pp. 11-20, 2025.</p>
</div>

---

## 図の作り方：TikZ / pgfplots

- MarpのMathJaxは数式専用なので、図はLaTeXのTikZ/pgfplotsで描く
- yosemiteのTeX Live 2026（luatexjaで日本語可）でstandalone → PDF → PNG
- 図エリアの最大サイズちょうどで作成し、外周の余白は設けない
- 修論の図と資産を共有できるのが利点

---

## 図のサイズ早見表（作成サイズ、2倍）

| 配置 | 作成サイズ |
|---|---|
| img-full＋キャプション | 2368×990 |
| img-full（キャプションなし） | 2368×1071 |
| img-left/right＋キャプション | 1136×990 |
| img-left/right（なし） | 1136×1071 |
| img-top/bottom（本文1行） | 2368×805 |

参考文献が付くと画像の高さは1件ごとに約24pxずつ減る。

---

## ビルドと出力

```bash
node scripts/build.mjs slides/xxx.md pdf
node scripts/build.mjs slides/xxx.md pptx
```

- PDFとPPTXの両方を出力できる
- build.mjsが前処理（自動分割・参考文献採番・キャプション内数式変換）を行う
- 出力後は必ずレンダリングして目視確認する

---

## 運用ルールまとめ

- 左右カラムは必ずどちらか一方を画像だけにする。文字対文字の比較はrowsで上下に積む
- カラムに最小高さは設けない
- 同じ箱の中で分ける必要がないものは同じ箱に入れる。分けるなら別の箱
- はみ出したら箱ごと次ページへ、均等に振り分ける
- 図は最大サイズちょうど・外周余白なし・キャプション必須
- 表紙は `lead` クラス＋ページ番号スキップ

---

## まとめ

- Markdownで原稿、図はTikZ、出力はPDF
- レイアウトはrows（上下）と画像配置（左右・上下・全面）の組み合わせ
- テストモードで墨出し、自動分割で箱単位・均等にページ振り分け
- 参考文献は自動採番され、引用ページにだけ表示される
