---
marp: true
theme: main
size: 16:9
paginate: true
math: mathjax
footer: 入れ子カラムとテストモードのテスト
---

<!-- _class: lead -->
<!-- _paginate: skip -->

# 入れ子カラムとテストモード

.rows（上下）と .cols（左右）の入れ子、墨出し表示の確認
2026-12-29 / daman

---

<!-- _class: test -->

## 上下2段 × 各段に左右カラム（テストモードON）

<div class="rows">
<div class="cols">
<div>

**左上**

- 上段の左カラム
- テストモードでは枠線とクラス名が見える

</div>
<div>

**右上**

- 上段の右カラム
- 青い破線がレイアウト枠、点線が各セル

</div>
</div>
<div class="cols">
<div>

**左下**

- 下段の左カラム
- 上下の段は等分（1fr / 1fr）

</div>
<div>

**右下**

- 下段の右カラム
- 外周の青線は余白48pxのガイド

</div>
</div>
</div>

---

## 上下2段 × 各段に左右カラム（テストモードOFF）

<div class="rows">
<div class="cols">
<div>

**左上**

- 同じ原稿でテストモードだけ切った状態
- 枠線は消えて通常の見た目になる

</div>
<div>

**右上**

- 切り替えはスライド冒頭の
- `<!-- _class: test -->` の有無だけ

</div>
</div>
<div class="cols">
<div>

**左下**

- デッキ全体に付けたいときは
- front matter に `class: test`

</div>
<div>

**右下**

- 本番ビルドでは付けない
- 付けたままでも内容は変わらない

</div>
</div>
</div>

---

<!-- _class: test -->

## 左右カラムの中に上下カラム

<div class="cols">
<div class="rows">
<div>

**左・上**

- 左カラムを上下に割った上段

</div>
<div>

**左・下**

- 左カラムを上下に割った下段

</div>
</div>
<div>

**右カラム**

- 右は通常の本文カラム
- 左だけ入れ子にすることもできる
- 高さは親カラムいっぱいに広がる

</div>
</div>

---

<!-- _class: test -->

## 上下カラムの中に図配置（img-right）

<div class="rows">
<div>

- 上段は通常の本文
- 下段に img-right を入れ子にする

</div>
<div class="img-right">
<div>

- 下段の左は本文
- 右は図（残り高さに収まる）

</div>
<figure><img src="../assets/attention/fig2-attention.png"><figcaption>図：入れ子の中の図配置</figcaption></figure>
</div>
</div>

---

## 使い方まとめ

- 上下に積む：`<div class="rows">` の中に2つの `<div>`
- 左右に並べる：`<div class="cols">` の中に2つの `<div>`（従来通り）
- 入れ子：.rows の子に .cols、.cols の子に .rows、どちらにも .img-left/right/top/bottom を入れられる
- テストモード：スライド単位は `<!-- _class: test -->`、デッキ全体は front matter の `class: test`
- テストモードONで余白48pxのガイド線、各レイアウト枠の破線＋クラス名ラベル、各セルの点線が出る
