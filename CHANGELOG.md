# Changelog

## 1.9.0

- Reorganized settings into collapsible cards:
  - **Fence Renderer** (Formats, Preview, HTML)
  - **Enhanced Base**
  - **Paste Format**
  - **LaTeX Toolchain**
  - **Maintenance**
- Added **Enabled** master switches for Fence Renderer, Enhanced Base, and
  Paste Format.
- Added **Advanced Copy** with a master switch and individual switches for:
  equation image, equation LaTeX source, table Markdown, table LaTeX, and
  equation-environment wrapping.
- Moved equation-copy wrapping out of Preview into Advanced Copy.
- Added any-number-of **pre-defined Bases formula templates**, each with a name,
  formula, and delete button.
- Added **Add equation template** and **Add Markdown template**.
- Base formula templates can now be added and removed; the Add Bases formula
  column command reads the live template list.
- Migrates the old two fixed template settings automatically.
- Preview controls now live under **Fence Renderer → Preview**.

## 1.8.0

- Added **Add Bases formula column** to generate the formula, column config, and
  view order automatically.
- Added pre-defined **Equation** and **Markdown** templates, both customizable
  in settings with a `${property}` placeholder.
- Added Markdown rendering for `fr-bases-markdown` cells in addition to
  `fr-bases-equation`.
- Rendered equation cells are clickable and open an editor for the underlying
  note property; one line is one symbol.
- Added the generated `data-path`/`data-property` attributes for click-to-edit.
- Existing equation columns work as before.

## 1.7.0

- Added **Bases equation columns** for read-only formula cells marked with
  `fr-bases-equation`.
- The whole cell is rendered with Obsidian MathJax, avoiding the editable
  multitext pill and its `x` remove button.
- Added the **Render Bases equation columns** setting under **Bases**.
- Native Bases property types still cannot be extended directly; the plugin
  uses the supported `html()` formula workaround and documents the exact YAML.
- Added a copied test base at
  `TestFolder/HL-CCM Symbols/HL-CCM Symbols.base`.

## 1.6.0

- Added **Markdown preview font size** (10–30 px, default 16 px).
- Applies to rendered Markdown fence previews, including fullscreen and
  nested Markdown content.
- The source-code pane keeps its normal code font size.
- Settings are applied to open previews immediately after saving.
- Added the control under **Settings → Fence Render Utils → Preview**.

## 1.5.0

- Added support for `algorithm` / `algorithmic` fences:
  - normalizes float placement to `[H]` inside the standalone document
  - adds `float=true` to the standalone class
  - automatically adds `algorithm`, `algpseudocode`, and `float` when a fence
    needs them
- Added `algorithm` and `algpseudocode` to the default package list.
- Added a package-conflict preflight check. Loading both `algorithmic` and
  `algpseudocode` is rejected with an actionable error instead of a confusing
  TeX failure.
- Added **Check package conflicts** under the LaTeX settings.
- Explained the prose compile failure: conflicting algorithm packages were
  loaded before the prose body, so removing `algorithmic` (keeping
  `algpseudocode`) fixes it.

## 1.4.0

- Added **Auto-format super/subscripts in pasted equations** (enabled by
  default, with a toggle).
- During paste, ungrouped script arguments are wrapped in braces:
  - `r^k` → `r^{k}`
  - `r_k` → `r_{k}`
  - `x^\frac{1}{2}` → `x^{\frac{1}{2}}`
- Works for ChatGPT `\(…\)`/`\[…\]` conversions and for existing `$…$` /
  `$$…$$` equations in the pasted text.
- Existing `r^{k}` / `r_{k}` groups are left unchanged; code blocks, inline
  code, and escaped underscores are ignored.
- Added the same toggle under **Settings → Fence Render Utils → Paste**.

## 1.3.0

- Added **Transpose table** command and Live Preview table-menu action.
- Transposes the **full** Markdown table containing the cursor, even when only
  part of the table is selected.
- The first header cell becomes the new first header; the original headers
  become the first column.
- Transposition resets column alignment to left, as old columns become rows.
- Keeps inline Markdown and math intact.
- Works in Source mode and Live Preview; Reading view remains read-only.

## 1.2.2

- Added table copy actions to **Live Preview when the table is editable
  Markdown source**, not only when Obsidian is showing a rendered `<table>`.
- Added a Markdown-table parser for the table at the editor cursor. It handles
  escaped pipes, pipes in inline code, pipes inside `$…$` math, and column
  alignment.
- Right-clicking a rendered table still uses the existing Live Preview/Reading
  view table menu.

## 1.2.1

- Fixed table context-menu priority: right-clicking math **inside a table cell**
  now opens the table menu, so **Copy table as LaTeX** is available there.
- **Copy table as LaTeX** now converts inline Markdown formatting instead of
  dropping it:
  - bold → `\textbf{…}`
  - italic → `\textit{…}`
  - inline code → `\texttt{…}`
  - links → their visible label
  - escaped characters such as `\%`, `\_`, and `\|`
  - LaTeX specials and table pipes are escaped safely
- Table-cell math is recovered from MathJax as its original TeX and preserved
  as `$…$`.
- The new Markdown-inline → LaTeX helper is dependency-free.

## 1.2.0

- Added a paste override for ChatGPT-style math delimiters, enabled by default.
- Pasting `\(inline\)` into the editor converts it to `$inline$`.
- Pasting `\[display\]` converts it to a `$$` block equation.
- Fenced code blocks, inline code, and escaped delimiters are left unchanged.
- Pastes made inside a code block are not converted.
- Added a settings toggle: **Convert ChatGPT math delimiters on paste**.

## 1.1.1

- Restored a fold/collapse control in the preview toolbar, so multi-line
  previews can be collapsed to the header and expanded again.
- Markdown fences with no visible rendered output (for example, only footnote
  definitions) now show their source instead of an empty window.
- Removed the inner-preview scroll containment; when the preview reaches its
  scroll boundary, further scrolling continues through the outer note.
- Kept the fullscreen and LaTeX size/width controls.

## 1.1.0

- Added **LaTeX preview size** (100%–400%, default 200%) and **LaTeX preview
  width** (fit content or full width) settings.
- Scaled LaTeX SVGs are now measured and rendered at the configured size, so
  equations are easier to review and can use the full note width.
- Replaced the inert **Expand preview** toggle with a true **fullscreen**
  preview that fills the viewport.
- Fullscreen closes with Escape or the toolbar button.
- Fullscreen uses the available width for LaTeX and HTML previews.

## 1.0.3

- Added **Wrap copied equations in an equation environment**, enabled by
  default.
- Copied LaTeX source for normal Markdown equations and equation-like fenced
  LaTeX previews now uses `\begin{equation} … \end{equation}`.
- Existing equation/align environments, prose, tables, and full documents are
  left unchanged.
- The option can be disabled to copy raw source again.

## 1.0.2

- Added **Copy table as Markdown** and **Copy table as LaTeX** to the
  right-click menu for rendered Markdown tables.
- The table menu uses only the clicked table, or the table containing the
  current selection, even when a note contains several tables.
- Markdown output preserves inline formatting, escapes pipes, and restores
  column alignment.
- LaTeX output produces a complete `table`/`tabular` environment with escaped
  special characters and aligned columns.

## 1.0.1

- Added **Copy equation image** and **Copy LaTeX source** to the right-click menu
  for rendered LaTeX fences.
- Added the same right-click actions to normal Markdown equations (`$$…$$` and
  `$…$`) in Reading view and Live Preview.
- Equation images are copied as high-DPI PNGs with a white background.
- Added optional `pdftocairo` support so display tags such as `\tag{1.1}` are
  preserved; dvisvgm remains the fallback.
- Improved LaTeX PDF output and full-document handling.
- Added `pdftocairo` path setting and toolchain reporting.

## 1.0.0

- Initial release.
- Render `md` / `markdown`, `latex` / `tex`, and `html` / `htm` fences as
  embedded previews.
- Reading view and Live Preview support.
- Per-window source, copy, and expand controls.
- Per-format settings, default view, HTML sandbox/script settings, and LaTeX
  package/preamble configuration.
- Dark-mode LaTeX inversion.
