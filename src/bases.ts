import { MarkdownRenderer } from "obsidian";
import type FenceRenderPlugin from "./main";

export const BASES_EQUATION_CLASS = "fr-bases-equation";
const RENDERED_ATTRIBUTE = "data-fr-bases-rendered";

function mathForCell(source: string): string {
  // A single inline expression keeps table rows compact; multi-line aligned
  // blocks are safer as display math.
  return /\\begin\s*\{|\\\\/.test(source) ? `$$${source}$$` : `$${source}$`;
}

function renderCell(plugin: FenceRenderPlugin, element: HTMLElement): void {
  if (!plugin.settings.renderBasesEquations) return;
  if (element.hasAttribute(RENDERED_ATTRIBUTE)) return;

  const source = element.textContent?.trim();
  if (!source) return;

  element.setAttribute(RENDERED_ATTRIBUTE, "true");
  element.textContent = "";

  void MarkdownRenderer.render(
    plugin.app,
    mathForCell(source),
    element,
    "",
    plugin,
  ).catch((error) => {
    console.error("Fence Render Utils: Bases equation rendering failed", error);
    element.textContent = source;
    element.removeAttribute(RENDERED_ATTRIBUTE);
  });
}

function scan(plugin: FenceRenderPlugin, doc: Document): void {
  if (!plugin.settings.renderBasesEquations) return;

  const elements = Array.from(
    doc.querySelectorAll<HTMLElement>(`.${BASES_EQUATION_CLASS}`),
  );
  for (const element of elements) {
    renderCell(plugin, element);
  }
}

function observe(plugin: FenceRenderPlugin, doc: Document): MutationObserver {
  let timer: number | null = null;
  const schedule = (): void => {
    if (timer !== null) return;
    timer = doc.defaultView?.setTimeout(() => {
      timer = null;
      scan(plugin, doc);
    }, 80) ?? null;
  };

  const observer = new MutationObserver(schedule);
  observer.observe(doc.body, { childList: true, subtree: true });
  scan(plugin, doc);
  return observer;
}

/**
 * Render read-only Bases formula cells marked with `fr-bases-equation`.
 *
 * Native Bases property types cannot render Markdown/TeX. An `html()` formula
 * can wrap a property in a span with this marker; this observer turns that span
 * into Obsidian's normal rendered math.
 */
export function installBasesEquationRenderer(plugin: FenceRenderPlugin): void {
  const mainDoc = plugin.app.workspace.containerEl.ownerDocument;
  const mainWindow = mainDoc.defaultView ?? window;
  const observers: MutationObserver[] = [observe(plugin, mainDoc)];

  plugin.register(() => {
    for (const observer of observers) observer.disconnect();
  });

  plugin.registerEvent(
    plugin.app.workspace.on("active-leaf-change", () => {
      mainWindow.setTimeout(() => scan(plugin, mainDoc), 120);
    }),
  );

  plugin.registerEvent(
    plugin.app.workspace.on("window-open", (_workspaceWindow, window) => {
      observers.push(observe(plugin, window.document));
    }),
  );

  plugin.app.workspace.onLayoutReady(() => {
    for (const observer of observers) observer.takeRecords();
    scan(plugin, mainDoc);
  });
}
