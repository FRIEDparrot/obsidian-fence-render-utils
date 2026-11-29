import {
  type App,
  MarkdownRenderer,
  Modal,
  Notice,
  Setting,
  TFile,
  TextAreaComponent,
} from "obsidian";
import type FenceRenderPlugin from "./main";

export const BASES_EQUATION_CLASS = "fr-bases-equation";
export const BASES_MARKDOWN_CLASS = "fr-bases-markdown";
const RENDERED_ATTRIBUTE = "data-fr-bases-rendered";

function mathForCell(source: string): string {
  // A single inline expression keeps table rows compact; multi-line aligned
  // blocks are safer as display math.
  return /\\begin\s*\{|\\\\/.test(source) ? `$$${source}$$` : `$${source}$`;
}

function renderCell(plugin: FenceRenderPlugin, element: HTMLElement): void {
  if (!plugin.settings.enableEnhancedBase || !plugin.settings.renderBasesEquations) {
    return;
  }
  if (element.hasAttribute(RENDERED_ATTRIBUTE)) return;

  const source = element.textContent?.trim();
  if (!source) return;

  const isEquation = element.classList.contains(BASES_EQUATION_CLASS);
  element.setAttribute(RENDERED_ATTRIBUTE, "true");
  element.dataset.frBasesSource = source;
  element.textContent = "";

  void MarkdownRenderer.render(
    plugin.app,
    isEquation ? mathForCell(source) : source,
    element,
    "",
    plugin,
  )
    .then(() => {
      if (isEquation) bindEditor(plugin, element);
    })
    .catch((error) => {
      console.error("Fence Render Utils: Bases equation rendering failed", error);
      element.textContent = source;
      element.removeAttribute(RENDERED_ATTRIBUTE);
    });
}

function bindEditor(plugin: FenceRenderPlugin, element: HTMLElement): void {
  const path = element.dataset.path;
  const property = element.dataset.property;
  if (!path || !property || element.dataset.frBasesEditBound === "true") return;

  element.dataset.frBasesEditBound = "true";
  element.classList.add("fr-bases-equation--editable");
  element.setAttribute("title", "Click to edit equation");

  element.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();

    const file = plugin.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile)) {
      new Notice("Could not find the note for this equation.");
      return;
    }

    const frontmatter = plugin.app.metadataCache.getFileCache(file)?.frontmatter;
    const raw = frontmatter?.[property];
    const isArray = Array.isArray(raw);
    const initial = isArray
      ? raw.map(String).join("\n")
      : raw == null
        ? element.dataset.frBasesSource ?? ""
        : String(raw);

    new BasesEquationEditor(
      plugin.app,
      file,
      property,
      initial,
      isArray,
    ).open();
  });
}

class BasesEquationEditor extends Modal {
  private readonly file: TFile;
  private readonly property: string;
  private readonly initial: string;
  private readonly isArray: boolean;
  private text: TextAreaComponent | null = null;

  constructor(
    app: App,
    file: TFile,
    property: string,
    initial: string,
    isArray: boolean,
  ) {
    super(app);
    this.file = file;
    this.property = property;
    this.initial = initial;
    this.isArray = isArray;
  }

  onOpen(): void {
    this.titleEl.setText("Edit equation");
    this.contentEl.createEl("p", {
      cls: "setting-item-description",
      text: `One equation per line. Saved to ${this.file.basename}.${this.property}.`,
    });

    this.text = new TextAreaComponent(this.contentEl);
    this.text.setValue(this.initial);
    this.text.inputEl.rows = 8;
    this.text.inputEl.addClass("fr-bases-equation-editor");
    this.text.inputEl.focus();

    new Setting(this.contentEl)
      .addButton((button) =>
        button.setButtonText("Cancel").onClick(() => this.close()),
      )
      .addButton((button) =>
        button
          .setButtonText("Save")
          .setCta()
          .onClick(() => void this.save()),
      );
  }

  private async save(): Promise<void> {
    const values = (this.text?.getValue() ?? "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const value = this.isArray ? values : (values[0] ?? "");

    try {
      await this.app.fileManager.processFrontMatter(this.file, (frontmatter) => {
        frontmatter[this.property] = value;
      });
      new Notice("Equation updated.");
      this.close();
    } catch (error) {
      console.error("Fence Render Utils: could not save equation", error);
      new Notice("Could not update the equation.");
    }
  }

  onClose(): void {
    this.contentEl.empty();
  }
}

function scan(plugin: FenceRenderPlugin, doc: Document): void {
  if (!plugin.settings.enableEnhancedBase || !plugin.settings.renderBasesEquations) {
    return;
  }

  const elements = Array.from(
    doc.querySelectorAll<HTMLElement>(
      `.${BASES_EQUATION_CLASS}, .${BASES_MARKDOWN_CLASS}`,
    ),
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
