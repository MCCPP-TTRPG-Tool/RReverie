// E04 TF02 — LF01–LF16 fixture construction.
// This builder freezes the exact original bytes for the T15 micro-corpus.
// It is fixture authoring, not the evaluator under test. The emitted JSON is
// the authoritative frozen record; every variant carries its exact hex bytes,
// byte count and SHA-256 so an editor or platform default cannot normalize it.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const utf8 = (s) => Buffer.from(s, 'utf8');
const raw = (arr) => Buffer.from(arr);

function variant(name, buf, expected = {}) {
  return { name, bytes: buf.length, sha256: sha(buf), hex: buf.toString('hex'), ...expected };
}

const entries = [
  {
    id: 'LF01',
    purpose: 'UTF-8 byte / UTF-16 / scalar / EGC oracle; reject invalid slices',
    variants: [
      variant('default', utf8('A e\u0301\u{1F642}!'), {
        utf16Units: 7,
        scalars: 6,
        egcs: 5,
        byteRanges: [[0, 1], [1, 2], [2, 5], [5, 9], [9, 10]],
        note: 'A | space | e+combining acute | emoji | !',
      }),
    ],
  },
  {
    id: 'LF02',
    purpose: 'Precomposed vs decomposed source; preserve both exact encodings',
    variants: [
      variant('precomposed', utf8('caf\u00e9'), { note: 'cafe + U+00E9' }),
      variant('decomposed', utf8('cafe\u0301'), { note: 'cafe + e + U+0301' }),
    ],
  },
  {
    id: 'LF03',
    purpose: 'Abbreviation and decimal policy; authored sentence boundaries',
    variants: [variant('default', utf8('"Dr. Sen arrived at 3.14 p.m. He waited."'), { authoredSentences: 2 })],
  },
  {
    id: 'LF04',
    purpose: 'Contraction and hyphen remain recoverable; explicit count policy',
    variants: [variant('default', utf8('"Don\'t re-enter the north-east gate."'), { countedWords: 5 })],
  },
  {
    id: 'LF05',
    purpose: 'Exact CRLF preservation; dash join and zero-word break; 3 counted words',
    variants: [variant('default', utf8('\u2014 Come inside.\r\n\r\nWait.'), { countedWords: 3, crlf: true })],
  },
  {
    id: 'LF06',
    purpose: 'Literal text safe in plain mode; no sentinel collision or markup interpretation',
    variants: [variant('default', utf8('\u00b6 ___PB___ <b>rain</b> & water'), { literalMarkup: true })],
  },
  {
    id: 'LF07',
    purpose: 'Ellipsis, curly quotes, punctuation attachment; timing separated',
    variants: [variant('default', utf8('The lantern burned\u2026 \u2018Not yet,\u2019 she said.'))],
  },
  {
    id: 'LF08',
    purpose: 'Protected structured tokens; URL never automatically fetched',
    variants: [variant('default', utf8('2026-12-04 08:30 1,200.50 https://example.invalid/a-b'), { containsUrl: true })],
  },
  {
    id: 'LF09',
    purpose: 'Japanese/Thai no-space segmentation; valid source, locale probe, plain fallback',
    variants: [
      variant('japanese', utf8('\u96e8\u304c\u964d\u308b\u3002\u57ce\u9580\u3092\u9589\u3081\u308b\u3002')),
      variant('thai', utf8('\u0e1d\u0e19\u0e15\u0e01\u0e41\u0e25\u0e49\u0e27')),
    ],
  },
  {
    id: 'LF10',
    purpose: 'Mixed script/direction; preserve logical sequence, no manual reversal',
    variants: [
      variant('mixed', utf8('\u96e8 \u2014 Gate 12 \u2014 pluie')),
      variant('arabic', utf8('\u0628\u0627\u0628 Gate 12')),
      variant('hebrew', utf8('\u05e9\u05e2\u05e8 Gate 12')),
      variant('bidi', utf8('Gate 12 \u2014 \u0628\u0627\u0628 \u2014 \u05e9\u05dc\u05d5\u05dd (34)')),
    ],
  },
  {
    id: 'LF11',
    purpose: 'Ligatures, contextual joining, Indic conjunct; intact shaping or disable focal highlight',
    variants: [
      variant('office', utf8('office affinity')),
      variant('arabic', utf8('\u0633\u0644\u0627\u0645')),
      variant('indic', utf8('\u0915\u094d\u0937')),
    ],
  },
  {
    id: 'LF12',
    purpose: 'Emoji ZWJ, regional indicator and variation selector; EGCs intact',
    variants: [
      variant('default', utf8('\u{1F469}\u200D\u{1F527} \u{1F1EF}\u{1F1F5} \u270C\uFE0F'), { egcs: 5 }),
    ],
  },
  {
    id: 'LF13',
    purpose: 'Leading/trailing whitespace, tab, NBSP and empty lines preserved; no false count',
    variants: [variant('default', utf8('  A\tB\u00a0C\n\n'), { countedWords: 3 })],
  },
  {
    id: 'LF14',
    purpose: 'Long word and long URL; no clipping/truncation, source unchanged',
    variants: [
      variant('longWord', utf8('a'.repeat(80))),
      variant('longUrl', utf8('https://example.invalid/' + 'a'.repeat(80))),
    ],
  },
  {
    id: 'LF15',
    purpose: 'Empty, whitespace-only, malformed UTF-8 and unpaired surrogate refusal',
    variants: [
      variant('empty', raw([])),
      variant('whitespace', utf8(' \t\n')),
      variant('malformed', raw([0xc3, 0x28]), { malformed: true }),
      { name: 'unpairedSurrogate', utf16UnitsHex: 'd800', malformed: true, note: 'unpaired UTF-16 high surrogate; rejected at the adapter boundary' },
    ],
  },
  {
    id: 'LF16',
    purpose: 'Structured derivative; plain mode shows literal; unsupported importer explicit',
    variants: [variant('default', utf8('A <i>small</i> cup.'), { literalMarkup: true, structuredImport: 'DEFERRED' })],
  },
  {
    id: 'BOM01',
    purpose: 'BOM preserved as source bytes, not counted as a word',
    variants: [variant('default', raw([0xef, 0xbb, 0xbf, 0x41]), { countedWords: 1, hasBom: true })],
  },
];

const corpus = {
  corpusVersion: 1,
  commission: 'E04 TF02',
  source: 'research/studies/T15-text-segmentation-layout/README.md section 7, with T29 SPEC section 5 refinements',
  encoding: 'UTF-8 unless a variant explicitly records utf16UnitsHex',
  construction: 'experiments/lab/fixtures/e04/build-lf-corpus.mjs (explicit code points / byte arrays; no editor normalization)',
  entries,
};
writeFileSync(join(here, 'lf-corpus.json'), JSON.stringify(corpus, null, 2) + '\n');
console.log(`wrote ${entries.length} entries (${entries.reduce((n, e) => n + e.variants.length, 0)} variants)`);
