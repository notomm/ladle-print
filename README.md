<div align="center">

<img src="docs/img/icon.png" width="104" alt="Ladle">

# Print

**Books and magazines, inside Ladle.**<br>
Pick a layout, give it your text and pictures, and export a PDF for the print shop.

[![License: GPL v3](https://img.shields.io/badge/license-GPL--3.0--or--later-9a6fe0?style=flat-square)](LICENSE)
![Version](https://img.shields.io/badge/version-1.1.0-9a6fe0?style=flat-square)
![For Ladle](https://img.shields.io/badge/for-Ladle%201.0.0--beta.11%20or%20newer-555?style=flat-square)
![Languages](https://img.shields.io/badge/languages-English%20·%20Italiano-555?style=flat-square)

<a href="docs/Print%20Manual.pdf"><img src="https://img.shields.io/badge/Read-the%20manual-9a6fe0?style=for-the-badge" alt="Read the manual"></a>
&nbsp;
<a href="https://github.com/notomm/kitchen-suite"><img src="https://img.shields.io/badge/Get-Kitchen%20Suite-333?style=for-the-badge" alt="Get Kitchen Suite"></a>

<br>

<img src="docs/img/preview.webp" alt="Print: pictures dropped on a magazine, then the same pages with another look">

</div>

## Video

https://github.com/user-attachments/assets/0d69390b-3343-4bed-9f61-709ee37caf70


<br>

> [!NOTE]
> An official plug-in for **Ladle**, part of [Kitchen Suite](https://github.com/notomm/kitchen-suite): free, open tools for making
> games. The suite is in open beta, so expect rough edges and please [tell us what breaks](https://github.com/notomm/ladle-print/issues).

## What it does

| Twelve ready-made layouts | A PDF for the print shop |
|---|---|
| <img src="docs/img/gallery.jpg" alt="The list of ready-made layouts, six books and six magazines"> | <img src="docs/img/pdf.jpg" alt="The PDF window, with cut marks, ink profile and the list of things to check"> |

- **Books:** novel, pocket book, essay, poetry, handbook, picture book.
- **Magazines and more:** magazine, culture journal, newsletter, zine, catalogue, photo book.
- **Your text makes the pages.** Give it a `.docx`, `.md`, `.html` or `.txt`: headings become chapters and pages are added as needed.
- **Change the look later.** Another layout can go on what you already have, with its text and pictures.
- Running heads with the title of the book and the name of the chapter, left out on empty pages and where a chapter starts; chapters that start on a right-hand page; drop caps.

<img src="docs/img/spread.jpg" alt="A magazine spread in Ladle: a full-page picture beside the opening of an article">

## Working on the pages

- Facing or single pages, parent pages (click to edit, drag onto a page to use), margins, columns, bleed guides, baseline grid, ruler guides, snapping.
- Text frames with columns, linked from page to page. The square at the bottom right of a frame picks up the text that does not fit. A long text (1,000 letters or more) that you paste or place gets the pages it needs by itself: paste it on the page, or inside a frame. *Add pages until the text fits* does the same at any time.
- Font, style, size, leading, tracking, CMYK colour; alignment, indents, spaces, baseline grid per paragraph. Fonts of the computer are copied into the project.
- **Styles** panel: paragraph and character styles, one based on another, with a style for the next paragraph. Nested styles for the start of a paragraph, GREP styles for everything that matches a pattern (InDesign's `\<`, `\>`, `\l`, `\u`, `[[:upper:]]`, `(?i)` work; accented letters count as letters). Changes show on the pages while you make them. *Clear* takes away what is not in the style.
- Capitals, small capitals, superscript, subscript, underline. Words are divided in Italian, English, Spanish, French, German and Portuguese.
- Text pasted from Word, Google Docs or a web page keeps bold, italics and headings, as styles (Ctrl+Shift+V while writing pastes plain text).
- Picture frames for files, Ladle artboards (live) and paintings, with the real resolution in ppi.
- **Keep lines together**: a paragraph never leaves one line alone at the top or bottom of a column; *Stay with the next* keeps a heading with its text. Both are on the paragraph and in its style.
- **Export print PDF…** (File menu, in every workspace): the layout, artboards or paintings, for a print shop (PDF/X-4, CMYK) or for the screen (RGB). Bleed, slug, cut and register marks, colour bars, page ranges, facing pages together. Letters stay text and shapes stay shapes; only what a PDF cannot draw (shadows, shaders, patterns) becomes a picture, and the window says so. Before you export, a list shows text that does not fit, missing and low-resolution pictures, things that end at the cut and more than 300% of ink; click a line to go there.
- **The bleed in Vector and Raster**: a red line around the artboard, or inside the painting where the paper is cut, at the size it has on paper. The button is beside the rulers and the grid, at the bottom right.
- Colours go through an ink profile on the pages and in the file: FOGRA39 (coated) comes with it, and the one your print shop asks for (`.icc`) can be loaded.
- The page number (right-click while writing), preview (`W`), undo with Ladle's own.

## InDesign files

- **Open an InDesign file…** (File menu, the New layout card, or drop the file on Ladle): reads `.idml`. Pages and sides, parents and what was changed on single pages, margins, guides, threaded frames, paragraph, character, nested and GREP styles, lists, tabs, colours, shapes, groups, layers, opacity, text wrap and objects inside a text come in as things you can edit. Pictures are looked for in the file, in the `Links` folder beside it and where they were; *Choose the pictures…* finds the others by name (PNG, JPEG, WebP, SVG, PSD). Fonts of the computer go into the project. A list says what looks different. For an `.indd`, which only InDesign can read, it explains how to save an `.idml`.
- Text runs around a frame, or goes on below it; frames can be transparent; a paragraph can start in the next column or frame.

Not taken from InDesign: tables (they become text with tabs), gradients (one colour), effects and blending, strikethrough, rules, text on a path, TIFF, EPS and PDF pictures. Lines can break in other places than in InDesign. Right-to-left and vertical text are not supported.

## Good to know

- The layout is saved in the `.ladl`, apart from the artboards. Without the plug-in the project still opens and the pages stay in the file.
- Nothing from Print goes into the Godot and Unreal exports.
- The PDFs follow the structure of PDF/X-4 and pass `qpdf --check`. Only a preflight (Acrobat, or the print shop's) can certify one.

## Install

1. In Ladle, open **Preferences ▸ Plug-ins ▸ Official plug-ins** and choose **Refresh**.
2. Install it, switch it on and reload Ladle. Print is a new tab next to the other workspaces.

By hand: download `ladle-print.zip` from [Releases](../../releases) and choose it with *Install plug-in…*.

**Manual:** [English](docs/Print%20Manual.pdf) · [Italiano](docs/Print%20Manuale.pdf)

## Changing things

The code is in [`plugin/`](plugin): run the commands from there. The manual is in [`docs/`](docs).

`npm install`, then `npm run build` turns `src/` into `main.js` and `print.js`. `test/smoke.py` has the checks (`make_idml.py` and `make_texts.py` write its sample files); they need a Playwright page of a running Ladle. `python ../docs/print.py` prints the manuals, `python tools/release.py` makes the zip for a release.

| File | What |
|---|---|
| `src/model.js` | The document: pages, parents, frames, text and its formatting. No DOM |
| `src/flow.js` | Text into lines, with HarfBuzz. No DOM |
| `src/hyphens.js`, `paste.js` | Where words can be divided; text from other programs |
| `src/fonts.js`, `paint.js` | Fonts; drawing of pages |
| `src/export.js`, `pdf.js`, `color.js`, `jpeg.js`, `record.js`, `exportui.js` | PDF: pages and the check, the file itself, inks, CMYK pictures, artboards as shapes, the window |
| `src/presets.js`, `presetui.js`, `fill.js` | The ready-made layouts (no DOM); the gallery; pages for a text |
| `src/idml.js`, `import.js` | InDesign files: reading them, then finding pictures and fonts |
| `src/view.js`, `panels.js`, `styles.js`, `print.js` | The pasteboard; the panels; the styles; everything together |
| `src/paper.js`, `guide.js` | Size on paper and bleed of artboards and paintings; the red line on Ladle's canvases |

Licence: GPL-3.0-or-later. Other parts: [THIRD_PARTY.md](plugin/THIRD_PARTY.md).
