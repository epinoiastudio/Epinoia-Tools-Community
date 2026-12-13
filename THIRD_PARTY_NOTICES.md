# Third-party notices

The proposed project MIT license covers original material only. Dependencies and fonts retain their upstream terms. The [runtime license texts and notices](public/licenses/THIRD_PARTY_LICENSES.txt) and [Adobe AFM readme](public/licenses/Adobe-Core14-AFM.html) ship with the static build under `/licenses/`.

The inventory below covers runtime lockfile entries, including transitive dependencies. Where an npm tarball lacked a standalone license file, the notice records the upstream repository license or the npm SPDX declaration with the available upstream attribution. Lucide includes MIT-licensed Feather material alongside its ISC license. The notes also cover the licensed parts of Brotli and the Adobe AFM data and ICC color profile used by PDFKit.

## Manrope

Manrope is distributed under the [SIL Open Font License 1.1](public/licenses/Manrope-OFL.txt). The variable WOFF2 comes from the [upstream Manrope repository at 468c0dbe38ef](https://github.com/googlefonts/manrope/tree/468c0dbe38efa331b80bfe9448256abe27be44c3/fonts/webfonts). SHA-256 `30b83738add8c9edd9e3450b98036a9a8fb5668d0cbd4eb0ce5fe6761197f21f`.

## Runtime package inventory

| Package | Locked version | npm-declared license |
| --- | --- | --- |
| `@babel/runtime` | 7.29.19 | MIT |
| `@noble/ciphers` | 2.5.0 | MIT |
| `@noble/hashes` | 2.5.0 | MIT |
| `@react-pdf/fns` | 3.1.3 | MIT |
| `@react-pdf/font` | 4.2.0 | MIT |
| `@react-pdf/hyphenate` | 0.1.1 | MIT |
| `@react-pdf/image` | 3.1.3 | MIT |
| `@react-pdf/layout` | 5.2.2 | MIT |
| `@react-pdf/paginate` | 1.0.2 | MIT |
| `@react-pdf/primitives` | 4.4.0 | MIT |
| `@react-pdf/reconciler` | 2.0.0 | MIT |
| `@react-pdf/render` | 4.7.2 | MIT |
| `@react-pdf/renderer` | 4.9.2 | MIT |
| `@react-pdf/stylesheet` | 6.3.4 | MIT |
| `@react-pdf/svg` | 1.1.1 | MIT |
| `@react-pdf/textkit` | 7.1.0 | MIT |
| `@react-pdf/types` | 2.15.0 | MIT |
| `@types/fontkit` | 2.0.9 | MIT |
| `@types/node` | 26.6.12 | MIT |
| `abs-svg-path` | 0.1.1 | MIT |
| `ansi-regex` | 5.0.1 | MIT |
| `ansi-styles` | 4.3.0 | MIT |
| `bidi-js` | 1.1.0 | MIT |
| `brotli` | 2.2.0 | MIT |
| `camelcase` | 5.3.1 | MIT |
| `cliui` | 6.0.0 | ISC |
| `color-convert` | 2.0.1 | MIT |
| `color-name` | 1.1.4 | MIT |
| `color-name` | 2.1.1 | MIT |
| `color-string` | 2.1.4 | MIT |
| `decamelize` | 1.2.0 | MIT |
| `decimal.js` | 10.6.0 | MIT |
| `dfa` | 2.0.0 | MIT |
| `dijkstrajs` | 1.0.3 | MIT |
| `emoji-regex` | 8.0.0 | MIT |
| `emoji-regex-xs` | 1.0.0 | MIT |
| `events` | 3.3.0 | MIT |
| `fflate` | 0.8.4 | MIT |
| `find-up` | 4.1.0 | MIT |
| `fontkit` | 3.0.0 | MIT |
| `get-caller-file` | 2.0.5 | ISC |
| `hsl-to-hex` | 1.0.0 | MIT |
| `hsl-to-rgb-for-reals` | 1.1.1 | ISC |
| `hyphen` | 1.6.6 | ISC |
| `inherits` | 2.0.4 | ISC |
| `is-fullwidth-code-point` | 3.0.0 | MIT |
| `is-url` | 1.2.4 | MIT |
| `jay-peg` | 1.1.2 | MIT |
| `js-tokens` | 4.0.0 | MIT |
| `jsqr` | 1.4.0 | Apache-2.0 |
| `linebreak` | 2.2.0 | MIT |
| `locate-path` | 5.0.0 | MIT |
| `loose-envify` | 1.4.0 | MIT |
| `lucide-react` | 0.468.0 | ISC |
| `media-engine` | 2.0.0 | MIT |
| `normalize-svg-path` | 1.1.0 | MIT |
| `object-assign` | 4.1.1 | MIT |
| `p-limit` | 2.3.0 | MIT |
| `p-locate` | 4.1.0 | MIT |
| `p-try` | 2.2.0 | MIT |
| `parse-svg-path` | 0.1.2 | MIT |
| `path-exists` | 4.0.0 | MIT |
| `pdfkit` | 0.21.0 | MIT |
| `png-js` | 3.0.0 | MIT |
| `pngjs` | 5.0.0 | MIT |
| `postcss-value-parser` | 4.2.0 | MIT |
| `prop-types` | 15.8.1 | MIT |
| `qrcode` | 1.5.4 | MIT |
| `queue` | 6.0.2 | MIT |
| `react` | 19.0.0 | MIT |
| `react-dom` | 19.0.0 | MIT |
| `scheduler` | 0.25.0 | MIT |
| `react-is` | 16.13.1 | MIT |
| `require-directory` | 2.1.1 | MIT |
| `require-from-string` | 2.0.2 | MIT |
| `require-main-filename` | 2.0.0 | ISC |
| `restructure` | 3.0.2 | MIT |
| `scheduler` | 0.25.0-rc-603e6108-20241029 | MIT |
| `set-blocking` | 2.0.0 | ISC |
| `string-width` | 4.2.3 | MIT |
| `strip-ansi` | 6.0.1 | MIT |
| `svg-arc-to-cubic-bezier` | 3.2.0 | ISC |
| `undici-types` | 8.9.0 | MIT |
| `unicode-properties` | 2.0.2 | MIT |
| `unicode-trie` | 3.0.0 | MIT |
| `which-module` | 2.0.1 | ISC |
| `wrap-ansi` | 6.2.0 | MIT |
| `y18n` | 4.0.3 | ISC |
| `yargs` | 15.4.1 | MIT |
| `yargs-parser` | 18.1.3 | ISC |
| `yoga-layout` | 3.2.1 | MIT |

The development-only entries in [package-lock.json](package-lock.json) declare MIT, ISC, Apache-2.0 or BSD-3-Clause terms. Their upstream licenses apply when redistributing the development tooling.

DM Sans (font file `public/dm-sans.woff2`) is distributed under SIL Open Font License 1.1; see `public/licenses/DMSans-OFL.txt`. The font is not covered by the project's MIT license.
