#!/usr/bin/env node
// Marp ビルド用プリプロセッサ付き変換スクリプト。
//
// やること:
// - コードブロックが1ページに収まらない行数なら、
//   タイトルを繰り返して次のページに分割する（続きページは「（続き）」付き）
// - 本文中の [n] は下付き文字にし、デッキ全体の通し番号に振り直す
// - 本文がフッター・参考文献・ページ番号の領域に重なる場合は、
//   ブロック単位で次のページに分割する（続きページは「（続き）」付き）
// - <figcaption> 内の $...$ TeX数式をHTMLに変換する
//   （生HTMLの中はMarpの数式レンダリングが効かないため）
//
// 使い方: node scripts/build.mjs <slides/xxx.md> <pdf|html|pptx>

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

// タイトル付きスライドに収まるコード行数（テーマの寸法から算出）
const MAX_CODE_LINES = 14;

const [input, format = 'pdf'] = process.argv.slice(2);
if (!input) {
  console.error('usage: node scripts/build.mjs <slides/xxx.md> <pdf|html|pptx>');
  process.exit(1);
}

const source = readFileSync(input, 'utf8');

// フロントマターと本文を分ける
let frontMatter = '';
let body = source;
const fm = source.match(/^---\n[\s\S]*?\n---\n/);
if (fm) {
  frontMatter = fm[0];
  body = source.slice(fm[0].length);
}

// コードフェンスの中の --- を区切りと誤認しないよう走査して分割
function splitSlides(text) {
  const slides = [];
  let current = [];
  let inFence = false;
  for (const line of text.split('\n')) {
    if (/^```/.test(line)) inFence = !inFence;
    if (!inFence && /^---\s*$/.test(line)) {
      slides.push(current.join('\n'));
      current = [];
    } else {
      current.push(line);
    }
  }
  slides.push(current.join('\n'));
  return slides;
}

// 長いコードブロックをページ分割する（再帰的に全ブロック処理）
function splitLongCode(slide) {
  const fenceRe = /^```([^\n]*)\n([\s\S]*?)^```\s*$/m;
  const m = slide.match(fenceRe);
  if (!m) return [slide];
  const lines = m[2].replace(/\n$/, '').split('\n');
  if (lines.length <= MAX_CODE_LINES) return [slide];

  const before = slide.slice(0, m.index).trimEnd();
  const after = slide.slice(m.index + m[0].length).trim();
  const lang = m[1].trim();
  const chunks = [];
  for (let i = 0; i < lines.length; i += MAX_CODE_LINES) {
    chunks.push(lines.slice(i, i + MAX_CODE_LINES));
  }

  const pages = chunks.map((chunk, i) => {
    let header = before;
    if (i > 0) {
      // 続きページ：見出しに（続き）を付ける
      header = header.replace(/^(#{1,2}\s+.+)$/m, (m) => m + (/[\u3040-\u30ff\u4e00-\u9fff]/.test(m) ? '（続き）' : ' (cont.)'));
    }
    const code = '```' + lang + '\n' + chunk.join('\n') + '\n```';
    const tail = i === chunks.length - 1 && after ? `\n\n${after}` : '';
    return `${header}\n\n${code}${tail}`;
  });

  return pages.flatMap(splitLongCode);
}


// ---- 本文がフッター・参考文献・ページ番号に重ならないようページ分割する ----
// テーマの寸法（1280x720、余白48px、本文27px/行間1.65）から高さを推定する。
const PAGE_HEIGHT = 720;
const MARGIN = 48;
const LINE = 27 * 1.65; // 本文1行の高さ ≒44.6px

function textWidth(s) {
  const plain = s
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/\$[^$]*\$/g, '数式数式');
  let w = 0;
  for (const ch of plain) w += /[\x00-\x7f]/.test(ch) ? 0.5 : 1;
  return w;
}
function wrapLines(s, charsPerLine) {
  return Math.max(1, Math.ceil(textWidth(s) / charsPerLine));
}

// スライド本文をブロック（段落・リスト・表・div・コード等）に分ける
function splitBlocks(text) {
  const lines = text.split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    if (!lines[i].trim()) { i++; continue; }
    const start = i;
    if (/^```/.test(lines[i])) {
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) i++;
      i++;
    } else if (/^\s*<div[\s>]/.test(lines[i])) {
      let depth = 0;
      do {
        depth += (lines[i].match(/<div[\s>]/g) || []).length;
        depth -= (lines[i].match(/<\/div>/g) || []).length;
        i++;
      } while (i < lines.length && depth > 0);
    } else if (/^\s*\|/.test(lines[i])) {
      while (i < lines.length && /^\s*\|/.test(lines[i])) i++;
    } else if (/^\s*(?:[-*+]|\d+\.)\s/.test(lines[i])) {
      while (i < lines.length && (/^\s*(?:[-*+]|\d+\.)\s/.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) i++;
    } else if (/^\s*>/.test(lines[i])) {
      while (i < lines.length && /^\s*>/.test(lines[i])) i++;
    } else if (/^\$\$/.test(lines[i].trim())) {
      i++;
      while (i < lines.length && !/^\$\$/.test(lines[i].trim())) i++;
      i++;
    } else {
      i++;
      while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|\s*<div[\s>]|\s*\||\s*(?:[-*+]|\d+\.)\s|\s*>)/.test(lines[i])) i++;
    }
    blocks.push(lines.slice(start, i).join('\n'));
  }
  return blocks;
}

// ブロックの高さ推定（px）。charsPerLine は全幅≒40字、半幅カラム≒19字
function blockHeight(block, charsPerLine = 42) {
  const first = block.split('\n')[0];
  if (/^#{1,2}\s/.test(first)) return wrapLines(first, 28) * 42 * 1.3 + 34;
  if (/^#{3,4}\s/.test(first)) return 28 * 1.4 + 40;
  if (/^```/.test(first)) return (block.split('\n').length - 2) * 21 * 1.6 + 52 + 20;
  if (/^\$\$/.test(first.trim())) return 90;
  if (/^\s*\|/.test(first)) {
    const rows = block.split('\n').filter((l) => !/^\s*\|[\s:|-]+\|\s*$/.test(l));
    const cols = Math.max(1, (rows[0].match(/\|/g) || []).length - 1);
    return rows.reduce((sum, row) => {
      const cells = row.split('|').slice(1, -1);
      const lines = Math.max(...cells.map((c) => wrapLines(c, Math.max(8, 96 / cols))), 1);
      return sum + lines * 24 * 1.5 + 26;
    }, 20);
  }
  if (/^\s*(?:[-*+]|\d+\.)\s/.test(first)) {
    let h = 0;
    for (const line of block.split('\n')) {
      const indent = (line.match(/^\s*/)[0].length) >= 2 ? 2 : 0;
      h += wrapLines(line, charsPerLine - indent) * LINE + 12;
    }
    return h;
  }
  if (/^\s*>/.test(first)) {
    const text = block.replace(/^\s*>\s?/gm, '');
    return wrapLines(text, charsPerLine - 3) * LINE + 52 + 20;
  }
  if (/^\s*<div[\s>]/.test(first)) {
    const cls = (first.match(/class="([^"]+)"/) || [])[1] || '';
    const inner = block.replace(/<figure>[\s\S]*?<\/figure>/g, '');
    const textBlocks = splitBlocks(inner.replace(/^\s*<div[^>]*>/, '').replace(/<\/div>\s*$/, ''));
    if (/img-(right|left)/.test(cls)) {
      const textH = textBlocks.reduce((s, b) => s + blockHeight(b, 21), 0);
      return Math.max(textH, 495);
    }
    if (/\brows\b/.test(cls)) {
      return textBlocks.reduce((sum, b) => sum + blockHeight(b, charsPerLine), 0) + 28 * Math.max(0, textBlocks.length - 1);
    }
    if (/\bcols3?\b/.test(cls)) {
      // カラム内は図を除いた文字行数（半幅）で見積もる
      const plain = inner.replace(/<[^>]+>/g, '');
      let textH = 0;
      for (const line of plain.split('\n')) {
        if (!line.trim()) continue;
        textH += /^#{3,4}\s/.test(line) ? 79 : wrapLines(line, 24) * LINE + 12;
      }
      return Math.max(textH, 300);
    }
    if (/img-(top|bottom)/.test(cls)) {
      // 図はCSSで高さ制限され縮むため、文字部分＋図の確保分で見積もる
      const textH = textBlocks
        .filter((b) => !b.includes('<figure') && !/class="(cols|img-)/.test(b))
        .reduce((s, b) => s + blockHeight(b, 42), 0);
      return textH + 240;
    }
    if (/\bcard\b/.test(cls)) {
      return textBlocks.reduce((s, b) => s + blockHeight(b, 37), 0) + 56;
    }
    return textBlocks.reduce((s, b) => s + blockHeight(b, charsPerLine), 0);
  }
  if (/^<small>/.test(first)) return wrapLines(block, 58) * 19 * 1.5 + 12;
  return wrapLines(block.replace(/\n/g, ' '), charsPerLine) * LINE + 20;
}

function splitOverflow(slide) {
  if (/_class:\s*lead/.test(slide) || /_class:\s*img-full/.test(slide)) return [slide];
  // 参考文献は各ページに付け直すため分離する
  let refs = '';
  let rest = slide.replace(/<div class="refs">[\s\S]*?<\/div>\s*$/, (m) => { refs = m.trim(); return ''; }).trim();
  const refLines = refs ? (refs.match(/<p>/g) || []).length : 0;
  // 使える高さ = 全高 - 上下余白 - 参考文献の行数分（テーマのpadding-bottom拡張と対応）
  const usable = PAGE_HEIGHT - MARGIN * 2 - (refLines ? 24 * refLines + 16 : 0) - 24;
  const blocks = splitBlocks(rest);
  const total = blocks.reduce((s, b) => s + blockHeight(b), 0);
  if (process.env.DEBUG_SPLIT) console.error('SPLIT?', Math.round(total), Math.round(usable), blocks.map(b=>Math.round(blockHeight(b)))); if (total <= usable) return [slide];

  // 見出しとディレクティブは各ページの先頭に繰り返す
  const head = [];
  const bodyBlocks = [];
  for (const b of blocks) {
    if (bodyBlocks.length === 0 && (/^<!--/.test(b) || /^#{1,2}\s/.test(b))) head.push(b);
    else bodyBlocks.push(b);
  }
  // リストは項目単位、表は行単位に分解して詰められるようにする
  const units = [];
  for (const b of bodyBlocks) {
    if (/^\s*(?:[-*+]|\d+\.)\s/.test(b)) {
      let cur = null;
      for (const line of b.split('\n')) {
        if (/^\s*(?:[-*+]|\d+\.)\s/.test(line) && !/^\s{2,}/.test(line)) {
          if (cur) units.push(cur);
          cur = line;
        } else cur += '\n' + line;
      }
      if (cur) units.push(cur);
    } else if (/^\s*<div class="rows">/.test(b)) {
      // rows の子要素は丸ごと1単位（入れ子の rows も割らない）。
      // 収まらなければ要素ごと次ページへ送り、各ページで rows 枠を付け直す
      const inner = b.replace(/^\s*<div[^>]*>/, '').replace(/<\/div>\s*$/, '');
      const decompose = (blocks) => {
        for (const child of blocks) {
          if (/^\s*<div class="rows">/.test(child)) {
            decompose(splitBlocks(child.replace(/^\s*<div[^>]*>/, '').replace(/<\/div>\s*$/, '')));
          } else units.push({ text: child, rows: true });
        }
      };
      decompose(splitBlocks(inner));
    } else units.push(b);
  }
  const headH = head.reduce((s, b) => s + blockHeight(b), 0);
  const heights = units.map((u) => blockHeight(typeof u === 'string' ? u : u.text));
  // まず貪欲法で必要ページ数を出し、その範囲で各ページの高さが
  // 均等になるようボックス単位で振り分ける（最終行だけ次ページ、を避ける）
  let pageCount = 1;
  let acc = headH;
  for (const h of heights) {
    if (acc > headH && acc + h > usable) { pageCount++; acc = headH; }
    acc += h;
  }
  const n = units.length;
  const prefix = [0];
  for (const h of heights) prefix.push(prefix[prefix.length - 1] + h);
  const segH = (i, j) => headH + (prefix[j] - prefix[i]);
  // DP: pageCount ページに分割し、最大ページ高さを最小化
  const INF = Infinity;
  const dp = Array.from({ length: pageCount + 1 }, () => Array(n + 1).fill(INF));
  const cut = Array.from({ length: pageCount + 1 }, () => Array(n + 1).fill(-1));
  dp[0][0] = 0;
  for (let k = 1; k <= pageCount; k++) {
    for (let j = k; j <= n; j++) {
      for (let i = k - 1; i < j; i++) {
        if (dp[k - 1][i] === INF) continue;
        const cost = Math.max(dp[k - 1][i], segH(i, j));
        if (cost < dp[k][j]) { dp[k][j] = cost; cut[k][j] = i; }
      }
    }
  }
  const pages = [];
  let j = n;
  for (let k = pageCount; k >= 1; k--) {
    const i = cut[k][j];
    pages.unshift(units.slice(i, j));
    j = i;
  }
  if (pages.length <= 1) return [slide];
  return pages.map((pg, idx) => {
    const h = head.map((b) => (idx > 0 && /^#{1,2}\s/.test(b) ? b + (/[\u3040-\u30ff\u4e00-\u9fff]/.test(b) ? '（続き）' : ' (cont.)') : b));
    let text = h.join('\n\n');
    let inRows = false;
    for (const u of pg) {
      const b = typeof u === 'string' ? u : u.text;
      const isRows = typeof u !== 'string' && u.rows;
      if (isRows && !inRows) { text += '\n\n<div class="rows">'; inRows = true; }
      if (!isRows && inRows) { text += '\n</div>'; inRows = false; }
      const isItem = /^\s*(?:[-*+]|\d+\.)\s/.test(b);
      text += (isItem && /\n\s*(?:[-*+]|\d+\.)\s[^\n]*$/.test(text) ? '\n' : '\n\n') + b;
    }
    if (inRows) text += '\n\n</div>';
    if (refs) text += '\n\n' + refs;
    return text;
  });
}


// ---- 本文中の [n] を下付き文字にし、デッキ全体の通し番号に振り直す ----
// 同じ文献（.refs のエントリ文が同じもの）はデッキ全体で同じ番号になる。
// 本文で引用されていない文献は表示しない（引用のないスライドには付けない）。
// コードブロック・インラインコード・リンク記法の中は対象外。
function renumberCitations(slides) {
  const globalNum = new Map(); // 文献エントリ文 -> 通し番号
  return slides.map((slide) => {
    let refs = '';
    const rest = slide
      .replace(/<div class="refs">[\s\S]*?<\/div>\s*$/, (m) => { refs = m.trim(); return ''; })
      .trimEnd();
    const entries = new Map();
    for (const m of refs.matchAll(/<p>\[(\d+)\]\s*([\s\S]*?)<\/p>/g)) entries.set(m[1], m[2].trim());
    const stash = [];
    const protectedText = rest.replace(/```[\s\S]*?```|`[^`\n]*`/g, (m) => {
      stash.push(m);
      return `\u0000${stash.length - 1}\u0000`;
    });
    const cited = new Map(); // 通し番号 -> 文献エントリ文
    let body = protectedText.replace(/\[(\d+)\](?!\()/g, (whole, n) => {
      const text = entries.get(n);
      if (!text) return whole; // 対応する文献がなければそのまま
      if (!globalNum.has(text)) globalNum.set(text, globalNum.size + 1);
      const num = globalNum.get(text);
      cited.set(num, text);
      return `<sub>[${num}]</sub>`;
    });
    body = body.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[Number(i)]);
    if (cited.size === 0) return entries.size === 0 && refs ? `${body}\n\n${refs}` : body;
    const lines = [...cited.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([num, text]) => `<p>[${num}] ${text}</p>`);
    return `${body}\n\n<div class="refs">\n${lines.join('\n')}\n</div>`;
  });
}

const slides = renumberCitations(splitSlides(body)
  .map((s) => s.trim())
  .filter((s) => s.length > 0)
  .flatMap(splitLongCode)
  .flatMap(splitOverflow));

// dist/.build に置くため、相対パス（画像など）を1階層分ずらす
function shiftRelativePaths(text) {
  return text
    .replace(/\]\(\.\.\//g, '](../../')
    .replace(/\]\(\.\//g, '](../../slides/')
    .replace(/(src|href)="\.\.\//g, '$1="../../')
    .replace(/(src|href)="\.\//g, '$1="../../slides/');
}


// ---- キャプション内TeX数式のHTML変換 ----
const GREEK = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', zeta: 'ζ',
  eta: 'η', theta: 'θ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ',
  nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ',
  upsilon: 'υ', phi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
  Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
};
const SYMBOLS = {
  le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', approx: '≈',
  times: '×', cdot: '·', pm: '±', infty: '∞', sum: '∑', prod: '∏',
  int: '∫', partial: '∂', nabla: '∇', in: '∈', rightarrow: '→',
  leftarrow: '←', Rightarrow: '⇒', sqrt: '√',
};
const ACCENTS = { tilde: '̃', bar: '̄', hat: '̂', vec: '⃗', dot: '̇' };

function texToHtml(tex) {
  let i = 0;
  function parseGroup() {
    // { ... } または1トークンを読む
    if (tex[i] === '{') {
      i++;
      const inner = parseUntil('}');
      i++; // }
      return inner;
    }
    return parseToken();
  }
  function parseToken() {
    const ch = tex[i];
    if (ch === '\\') {
      const m = tex.slice(i).match(/^\\([a-zA-Z]+)/);
      if (m) {
        i += m[0].length;
        const cmd = m[1];
        if (GREEK[cmd]) return `<i>${GREEK[cmd]}</i>`;
        if (SYMBOLS[cmd]) return SYMBOLS[cmd];
        if (ACCENTS[cmd]) return parseGroup() + ACCENTS[cmd];
        if (cmd === 'mathrm' || cmd === 'text') return parseGroup().replace(/<\/?i>/g, '');
        if (cmd === 'mathbf') return `<b>${parseGroup()}</b>`;
        if (cmd === 'mathit') return parseGroup();
        if (cmd === 'frac') {
          const a = parseGroup();
          const b = parseGroup();
          return `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
        }
        if (cmd === 'left' || cmd === 'right') return '';
        return cmd;
      }
      i += 2;
      return tex[i - 1] ?? '';
    }
    i++;
    if (/[a-zA-Z]/.test(ch)) return `<i>${ch}</i>`;
    return ch;
  }
  function parseUntil(end) {
    let out = '';
    while (i < tex.length && tex[i] !== end) {
      if (tex[i] === '_' || tex[i] === '^') {
        const tag = tex[i] === '_' ? 'sub' : 'sup';
        i++;
        out += `<${tag}>${parseGroup()}</${tag}>`;
      } else if (tex[i] === ' ') {
        i++;
        out += ' ';
      } else {
        out += parseToken();
      }
    }
    return out;
  }
  return parseUntil(null);
}

function convertCaptionMath(text) {
  return text.replace(/<figcaption>([\s\S]*?)<\/figcaption>/g, (whole, inner) => {
    const converted = inner.replace(/\$([^$]+)\$/g, (_, tex) =>
      `<span class="tex">${texToHtml(tex.trim())}</span>`);
    return `<figcaption>${converted}</figcaption>`;
  });
}

const built =
  frontMatter +
  '\n' +
  convertCaptionMath(shiftRelativePaths(slides.join('\n\n---\n\n'))) +
  '\n';

const name = basename(input).replace(/\.md$/, '');
const buildDir = join('dist', '.build');
mkdirSync(buildDir, { recursive: true });
const builtPath = join(buildDir, `${name}.md`);
writeFileSync(builtPath, built);

// 画像パス等が元ファイル基準のまま効くよう、元ファイルの場所から相対で解決させる
// （dist/.build からは ../../slides が元ディレクトリ）
const outPath = join('dist', `${name}.${format}`);
const localMarp = join('node_modules', '.bin', 'marp');
const cmd = existsSync(localMarp) ? localMarp : 'npx';
const args = [
  ...(existsSync(localMarp) ? [] : ['-y', '@marp-team/marp-cli@latest']),
  builtPath,
  '--theme',
  'themes/main.css',
  '--html',
  '--allow-local-files',
  '--no-stdin',
  ...(format === 'pdf' ? ['--pdf'] : format === 'pptx' ? ['--pptx'] : []),
  '-o',
  outPath,
];
console.log(`slides: ${slides.length} pages -> ${outPath}`);
execFileSync(cmd, args, { stdio: 'inherit' });
