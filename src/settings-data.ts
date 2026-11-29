import type { LatexCompilerSettings } from "./compiler";
import { DEFAULT_LATEX_PACKAGES } from "./latex";

export type DefaultView = "rendered" | "source";
export type LatexPreviewWidth = "fit" | "full";

export const DEFAULT_BASES_EQUATION_TEMPLATE =
  "html(\"<span class='fr-bases-equation' data-path='\" + file.path + \"' data-property='${property}'>\" + note.${property} + \"</span>\")";

export const DEFAULT_BASES_MARKDOWN_TEMPLATE =
  "html(\"<span class='fr-bases-markdown' data-path='\" + file.path + \"' data-property='${property}'>\" + note.${property} + \"</span>\")";

export interface BasesFormulaTemplate {
  id: string;
  name: string;
  template: string;
}

export const DEFAULT_BASES_TEMPLATES: BasesFormulaTemplate[] = [
  {
    id: "equation",
    name: "Equation",
    template: DEFAULT_BASES_EQUATION_TEMPLATE,
  },
  {
    id: "markdown",
    name: "Markdown",
    template: DEFAULT_BASES_MARKDOWN_TEMPLATE,
  },
];

export interface FenceRenderSettings extends LatexCompilerSettings {
  enableFenceRenderer: boolean;
  enableEnhancedBase: boolean;
  enablePasteFormatter: boolean;
  enableAdvancedCopy: boolean;
  copyEquationImage: boolean;
  copyEquationSource: boolean;
  copyTableMarkdown: boolean;
  copyTableLatex: boolean;
  renderMarkdown: boolean;
  renderLatex: boolean;
  renderHtml: boolean;
  defaultView: DefaultView;
  showToolbar: boolean;
  allowHtmlScripts: boolean;
  htmlHeight: number;
  latexInvertDark: boolean;
  wrapEquationCopy: boolean;
  latexPreviewScale: number;
  latexPreviewWidth: LatexPreviewWidth;
  markdownPreviewFontSize: number;
  convertChatGptPaste: boolean;
  autoFormatMathScripts: boolean;
  renderBasesEquations: boolean;
  basesTemplates: BasesFormulaTemplate[];
}

export const DEFAULT_SETTINGS: FenceRenderSettings = {
  enableFenceRenderer: true,
  enableEnhancedBase: true,
  enablePasteFormatter: true,
  enableAdvancedCopy: true,
  copyEquationImage: true,
  copyEquationSource: true,
  copyTableMarkdown: true,
  copyTableLatex: true,
  renderMarkdown: true,
  renderLatex: true,
  renderHtml: true,
  defaultView: "rendered",
  showToolbar: true,
  allowHtmlScripts: true,
  htmlHeight: 360,
  latexInvertDark: true,
  wrapEquationCopy: true,
  latexPreviewScale: 200,
  latexPreviewWidth: "fit",
  markdownPreviewFontSize: 16,
  convertChatGptPaste: true,
  autoFormatMathScripts: true,
  renderBasesEquations: true,
  basesTemplates: DEFAULT_BASES_TEMPLATES,
  latexPath: "latex",
  dvisvgmPath: "dvisvgm",
  pdftocairoPath: "pdftocairo",
  latexPackages: DEFAULT_LATEX_PACKAGES,
  latexPreamble: "",
  latexAutoInstall: true,
  latexTimeoutSec: 120,
  latexWrapMath: true,
};

function booleanOr(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function stringOr(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function defaultTemplates(): BasesFormulaTemplate[] {
  return DEFAULT_BASES_TEMPLATES.map((template) => ({ ...template }));
}

function normalizeTemplates(
  value: unknown,
  raw: Record<string, unknown>,
): BasesFormulaTemplate[] {
  if (Array.isArray(value)) {
    const seen = new Set<string>();
    const templates: BasesFormulaTemplate[] = [];

    for (const entry of value) {
      if (!entry || typeof entry !== "object") continue;
      const record = entry as Record<string, unknown>;
      const template = stringOr(record.template, "").trim();
      if (!template) continue;
      const baseId =
        stringOr(record.id, "").trim().replace(/[^A-Za-z0-9_-]/g, "_") || "template";
      let id = baseId;
      let suffix = 2;
      while (seen.has(id)) {
        id = `${baseId}_${suffix}`;
        suffix += 1;
      }
      seen.add(id);
      templates.push({
        id,
        name: stringOr(record.name, "").trim() || id,
        template,
      });
    }

    return templates;
  }

  // Migrate the two fixed templates from versions before 1.9.
  const legacyEquation = stringOr(raw.basesEquationTemplate, "").trim();
  const legacyMarkdown = stringOr(raw.basesMarkdownTemplate, "").trim();
  if (legacyEquation || legacyMarkdown) {
    return [
      {
        id: "equation",
        name: "Equation",
        template: legacyEquation || DEFAULT_BASES_EQUATION_TEMPLATE,
      },
      {
        id: "markdown",
        name: "Markdown",
        template: legacyMarkdown || DEFAULT_BASES_MARKDOWN_TEMPLATE,
      },
    ];
  }

  return defaultTemplates();
}

export function normalizeSettings(raw: unknown): FenceRenderSettings {
  const value = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    enableFenceRenderer: booleanOr(
      value.enableFenceRenderer,
      DEFAULT_SETTINGS.enableFenceRenderer,
    ),
    enableEnhancedBase: booleanOr(
      value.enableEnhancedBase,
      DEFAULT_SETTINGS.enableEnhancedBase,
    ),
    enablePasteFormatter: booleanOr(
      value.enablePasteFormatter,
      DEFAULT_SETTINGS.enablePasteFormatter,
    ),
    enableAdvancedCopy: booleanOr(
      value.enableAdvancedCopy,
      DEFAULT_SETTINGS.enableAdvancedCopy,
    ),
    copyEquationImage: booleanOr(
      value.copyEquationImage,
      DEFAULT_SETTINGS.copyEquationImage,
    ),
    copyEquationSource: booleanOr(
      value.copyEquationSource,
      DEFAULT_SETTINGS.copyEquationSource,
    ),
    copyTableMarkdown: booleanOr(
      value.copyTableMarkdown,
      DEFAULT_SETTINGS.copyTableMarkdown,
    ),
    copyTableLatex: booleanOr(
      value.copyTableLatex,
      DEFAULT_SETTINGS.copyTableLatex,
    ),
    renderMarkdown: booleanOr(value.renderMarkdown, DEFAULT_SETTINGS.renderMarkdown),
    renderLatex: booleanOr(value.renderLatex, DEFAULT_SETTINGS.renderLatex),
    renderHtml: booleanOr(value.renderHtml, DEFAULT_SETTINGS.renderHtml),
    defaultView:
      value.defaultView === "source" || value.defaultView === "rendered"
        ? value.defaultView
        : DEFAULT_SETTINGS.defaultView,
    showToolbar: booleanOr(value.showToolbar, DEFAULT_SETTINGS.showToolbar),
    allowHtmlScripts: booleanOr(value.allowHtmlScripts, DEFAULT_SETTINGS.allowHtmlScripts),
    htmlHeight: clampNumber(value.htmlHeight, DEFAULT_SETTINGS.htmlHeight, 160, 900),
    latexInvertDark: booleanOr(value.latexInvertDark, DEFAULT_SETTINGS.latexInvertDark),
    wrapEquationCopy: booleanOr(
      value.wrapEquationCopy,
      DEFAULT_SETTINGS.wrapEquationCopy,
    ),
    latexPreviewScale: clampNumber(
      value.latexPreviewScale,
      DEFAULT_SETTINGS.latexPreviewScale,
      100,
      400,
    ),
    latexPreviewWidth:
      value.latexPreviewWidth === "full" || value.latexPreviewWidth === "fit"
        ? value.latexPreviewWidth
        : DEFAULT_SETTINGS.latexPreviewWidth,
    markdownPreviewFontSize: clampNumber(
      value.markdownPreviewFontSize,
      DEFAULT_SETTINGS.markdownPreviewFontSize,
      10,
      30,
    ),
    convertChatGptPaste: booleanOr(
      value.convertChatGptPaste,
      DEFAULT_SETTINGS.convertChatGptPaste,
    ),
    autoFormatMathScripts: booleanOr(
      value.autoFormatMathScripts,
      DEFAULT_SETTINGS.autoFormatMathScripts,
    ),
    renderBasesEquations: booleanOr(
      value.renderBasesEquations,
      DEFAULT_SETTINGS.renderBasesEquations,
    ),
    basesTemplates: normalizeTemplates(value.basesTemplates, value),
    latexPath: stringOr(value.latexPath, DEFAULT_SETTINGS.latexPath) || DEFAULT_SETTINGS.latexPath,
    dvisvgmPath:
      stringOr(value.dvisvgmPath, DEFAULT_SETTINGS.dvisvgmPath) || DEFAULT_SETTINGS.dvisvgmPath,
    pdftocairoPath:
      stringOr(value.pdftocairoPath, DEFAULT_SETTINGS.pdftocairoPath) ||
      DEFAULT_SETTINGS.pdftocairoPath,
    latexPackages: stringOr(value.latexPackages, DEFAULT_SETTINGS.latexPackages),
    latexPreamble: stringOr(value.latexPreamble, DEFAULT_SETTINGS.latexPreamble),
    latexAutoInstall: booleanOr(value.latexAutoInstall, DEFAULT_SETTINGS.latexAutoInstall),
    latexTimeoutSec: clampNumber(
      value.latexTimeoutSec,
      DEFAULT_SETTINGS.latexTimeoutSec,
      10,
      300,
    ),
    latexWrapMath: booleanOr(value.latexWrapMath, DEFAULT_SETTINGS.latexWrapMath),
  };
}
