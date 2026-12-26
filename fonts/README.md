# Fonts (EN) · pair: README.ar.md

## ⚡ In 10 seconds

🎯 Documents use NJ-Font. **Cairo is banned**, also as a fallback.

🎁 **Nothing to install.** The files are bundled in `fonts/nj-fonts/` and used on every machine.

⚖️ NJ-Font is under the **SIL Open Font License 1.1**, not MIT: `fonts/nj-fonts/OFL-NJ-Font.txt`.

**Jump to:** [🔤 Families](#-families) · [🎁 Bundled files](#-bundled-files) · [🏠 Use your own copy](#-use-your-own-copy) · [🕰️ Older documents](#-older-documents) · [📜 Licence](#-licence) · [📤 Upload slot](#-upload-slot)

## 🔤 Families

| Family | Role | Used for | Weights |
|---|---|---|---|
| NJ Serif Text | text | body, tables, dictionaries, story cards | 400 body · 500 subheads · 700 table heads |
| NJ Serif Display | display | cover title, headings, chapter chips, spine code | 700 headings and cover title |
| NJ Sans | ui | editor interface only, never in a document | 400 / 700 / 800 |

300 (Light) is used only where a design already uses it.

## 🎁 Bundled files

📁 `fonts/nj-fonts/` (NJ-Font 1.1): static TrueType cuts for PDF and DOCX, and one variable `woff2` per family for the editor and the site.

🔐 `security/check.py` and `security/gitleaks.toml` allow font binaries only there and in the two files under `site/assets/fonts/`. Any font file anywhere else fails the gate.

<details>
<summary>🖨️ Why TrueType for print</summary>

Chrome's PDF backend (Skia) prints CFF outlines (`.otf`) as Type 3 glyph procedures with no font name. A font-coverage audit then cannot see a fallback face that drew a glyph, which is how silent substitution ships. TrueType (glyf) outlines embed as real, named fonts. The manifest picks `.ttf` first. Source: `docs/research/01-print-fidelity.md`.

</details>

## 🏠 Use your own copy

Only needed to print from another build of NJ-Font. Put files with the same names (for example `NJSerifText-Regular.ttf`) in a folder and point Business-Wrap at it (PowerShell, current user):
`[Environment]::SetEnvironmentVariable('BW_FONT_DIR', '<your font folder>', 'User')`
or put `{"fontDir": "<your font folder>"}` in the gitignored `.local/config.json`.

## 🕰️ Older documents

Documents and design packs that name the previous default families (Sans, Serif Text, Serif Display) open and export in the NJ family of the same role. The stored file is not rewritten. A face you uploaded into a document keeps its own name.

## 📜 Licence

📄 The code is MIT (`LICENSE`). The font files are under the SIL Open Font License 1.1; keep `OFL-NJ-Font.txt` beside any copy. Fonts you add yourself keep their own publisher's licence.

*Summary, not legal advice.*

## 📤 Upload slot

`fonts/custom/` takes your own fonts for a custom design pack. It is gitignored; only its README is tracked. Add the family to a copy of `manifest.json` inside your pack.
