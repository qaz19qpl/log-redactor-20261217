// Fastest Log Secret Redactor: mask API keys, emails and card numbers.
//
// The three passes run in the brief's order: keys, then emails on the
// result, then cards on that result. Keys and cards use the brief's own
// regular expressions. The email expression is the slow one on log text
// (its local-part class makes the engine retry at almost every word), so
// emails are found by scanning for '@' instead and expanding around it,
// which reproduces the expression's leftmost, greedy matches exactly:
//
//   - a match's local part is the maximal run of local-part characters
//     ending right before an '@' (the run cannot cross a previous match);
//   - its domain is the maximal run of domain characters after the '@',
//     cut at the rightmost dot that still has two or more letters after
//     it, and the match ends after the maximal run of those letters.
//
// The file is read and written as latin1: every character the patterns
// name is ASCII, and latin1 maps each byte to one character and back, so
// non-ASCII bytes pass through untouched and the output is byte-exact.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in')) || readdirSync(inDir)[0];
const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';

let s = readFileSync(inDir + '/' + name, 'latin1');

// Pass 1: API keys. Every prefix contains 'k_', so a log without it
// skips the pass; the check stops at the first hit when there is one.
if (s.includes('k_')) s = s.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');

// Pass 2: emails, by '@' scan. Flag bits: 1 = local-part char,
// 2 = domain char, 4 = letter. Input is latin1, so codes stay < 256.
const T = new Uint8Array(256);
for (let c = 48; c <= 57; c++) T[c] |= 3;
for (let c = 65; c <= 90; c++) T[c] |= 7;
for (let c = 97; c <= 122; c++) T[c] |= 7;
for (const ch of '._%+-') T[ch.charCodeAt(0)] |= 1;
for (const ch of '.-') T[ch.charCodeAt(0)] |= 2;

{
  const n = s.length;
  let out = null;
  let copyFrom = 0;
  let resume = 0;
  let search = 0;
  for (;;) {
    const p = s.indexOf('@', search);
    if (p < 0) break;
    let ls = p;
    while (ls > resume && (T[s.charCodeAt(ls - 1)] & 1)) ls--;
    if (ls === p) { search = p + 1; continue; }
    let q = p + 1;
    while (q < n && (T[s.charCodeAt(q)] & 2)) q++;
    let d = -1;
    for (let i = q - 1; i >= p + 2; i--) {
      if (s.charCodeAt(i) === 46 && i + 2 < q &&
          (T[s.charCodeAt(i + 1)] & 4) && (T[s.charCodeAt(i + 2)] & 4)) { d = i; break; }
    }
    if (d < 0) { search = p + 1; continue; }
    let e = d + 3;
    while (e < q && (T[s.charCodeAt(e)] & 4)) e++;
    out = (out === null ? '' : out) + s.slice(copyFrom, ls) + '[EMAIL]';
    copyFrom = e;
    resume = e;
    search = e;
  }
  if (out !== null) s = out + s.slice(copyFrom);
}

// Pass 3: card numbers (skipped when no four digits run together).
if (/\d{4}/.test(s)) s = s.replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

try {
  writeFileSync(outDir + '/' + outName, s, 'latin1');
} catch {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outDir + '/' + outName, s, 'latin1');
}
