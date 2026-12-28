---
marp: true
theme: main
size: 16:9
paginate: true
math: mathjax
footer: ここにタイトルが入ります
---

<!-- _class: lead -->
<!-- _paginate: skip -->

# ここにタイトルが入ります

meshiden.jpのCSSを踏襲したスライドテンプレート
2026-12-28 / daman

---

## ここにタイトルが入ります

- タイトルは h2 で書く（見出しの上の英文ラベルは付けない）
- フッター左端は発表タイトルを入れる場所（見出しではない）
- 右端はページ番号、表紙は番号なし
- 余白は上下左右とも48px、色反転はしない

> 型は class で選ぶだけ。スライド側に `<style>` や色指定を書かない。

数式はLaTeXで書ける： $E = mc^2$、ブロックは $$\sum_{k=1}^{N} x_k$$ のように。

---

## ここにタイトルが入ります

<div class="img-right">
<div>

画像は右カラム。`img-right` の中に本文と画像を並べる。

- 背景配置は使わない
- 画像はカラム内に収まる

</div>
<figure><img src="../assets/icon.png"><figcaption>図：右カラム配置</figcaption></figure>
</div>

---

## ここにタイトルが入ります

<div class="img-left">
<div>

画像は左カラム。`img-left` に変えるだけ。

- 書き方は右カラムと同じ
- 順序はテーマが入れ替える

</div>
<figure><img src="../assets/icon.png"><figcaption>図：左カラム配置</figcaption></figure>
</div>

---

## ここにタイトルが入ります

<div class="img-top">
<div>

画像は上、本文は下。`img-top` を使う。図版を大きく見せたいときに。

</div>
<figure><img src="../assets/icon.png"><figcaption>図：上配置</figcaption></figure>
</div>

---

## ここにタイトルが入ります

<div class="img-bottom">
<div>

画像は下、本文は上。`img-bottom` を使う。説明してから図を見せる順序に。

</div>
<figure><img src="../assets/icon.png"><figcaption>図：下配置</figcaption></figure>
</div>

---

<!-- _class: img-full -->
## ここにタイトルが入ります

<img src="../assets/icon.png">

---

## ここにタイトルが入ります

```typescript
// コードはシンタックスハイライト付き
// 1ページに収まらない長さは、ビルド時に自動で次のページへ分割される
interface Slide {
  title: string;
  body: string[];
}

const MAX_CODE_LINES = 14;

function splitLongCode(slide: Slide): Slide[] {
  const code = slide.body.filter((line) => line.startsWith('```'));
  if (code.length === 0) return [slide];
  return [slide];
}

const deck: Slide[] = [
  { title: 'ここにタイトルが入ります', body: ['本文'] },
  { title: 'ここにタイトルが入ります', body: ['本文'] },
];

for (const slide of deck) {
  console.log(slide.title);
}

export { splitLongCode, MAX_CODE_LINES };
```

---

## ここにタイトルが入ります

<div class="cols">
<div class="card">

#### カード

2カラムは `cols`、囲みは `card`。

</div>
<div class="card">

#### まとめ

- 内容はAI、見た目はテーマ
- 溢れはレンダリングで確認

</div>
</div>

<a class="btn" href="https://meshiden.jp">meshiden.jpへ</a>
