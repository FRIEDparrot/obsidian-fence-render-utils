import {
  type App,
  Modal,
  Notice,
  Setting,
  TFile,
  TextComponent,
  ToggleComponent,
  parseYaml,
  stringifyYaml,
} from "obsidian";
import type FenceRenderPlugin from "./main";
import type { BasesFormulaTemplate } from "./settings-data";

interface BaseConfig {
  formulas?: Record<string, string>;
  properties?: Record<string, Record<string, unknown>>;
  views?: Array<{
    type?: string;
    name?: string;
    order?: string[];
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}

function normalizeProperty(value: string): string {
  return value.trim().replace(/^note\./, "");
}

function formulaKeyFor(
  config: BaseConfig,
  templateId: string,
  property: string,
): string {
  const base = `${templateId}_${property.replace(/[^A-Za-z0-9_]/g, "_") || "property"}`;
  let key = base;
  let suffix = 2;
  while (config.formulas?.[key] !== undefined) {
    key = `${base}_${suffix}`;
    suffix += 1;
  }
  return key;
}

class BasesFormulaModal extends Modal {
  private readonly plugin: FenceRenderPlugin;
  private readonly file: TFile;
  private readonly viewName: string;
  private readonly properties: string[];
  private propertyInput: TextComponent | null = null;
  private displayNameInput: TextComponent | null = null;
  private allViewsToggle: ToggleComponent | null = null;
  private selectedTemplate: BasesFormulaTemplate;
  private saving = false;

  constructor(
    app: App,
    plugin: FenceRenderPlugin,
    file: TFile,
    viewName: string,
    properties: string[],
  ) {
    super(app);
    this.plugin = plugin;
    this.file = file;
    this.viewName = viewName;
    this.properties = properties;
    this.selectedTemplate = plugin.settings.basesTemplates[0];
  }

  onOpen(): void {
    this.titleEl.setText("Add Bases formula column");
    this.contentEl.createEl("p", {
      cls: "setting-item-description",
      text:
        "Choose a template, a note property, and where the rendered column should appear. " +
        "The formula is stored once in the .base file.",
    });

    new Setting(this.contentEl)
      .setName("Template")
      .setDesc("Choose one of the pre-defined formulas from settings.")
      .addDropdown((dropdown) => {
        for (const template of this.plugin.settings.basesTemplates) {
          dropdown.addOption(template.id, template.name);
        }
        dropdown.setValue(this.selectedTemplate.id);
        dropdown.onChange((value) => {
          const template = this.plugin.settings.basesTemplates.find(
            (entry) => entry.id === value,
          );
          if (template) this.selectedTemplate = template;
          this.updateDisplayNameDefault();
        });
      });

    new Setting(this.contentEl)
      .setName("Note property")
      .setDesc("The frontmatter key, without the `note.` prefix.")
      .addText((text) => {
        this.propertyInput = text;
        text.setPlaceholder("hlccm_symbols");
        if (this.properties.length > 0) {
          text.setValue(this.properties[0]);
        }
        const listId = `fr-bases-properties-${Math.random().toString(36).slice(2)}`;
        const datalist = this.contentEl.createEl("datalist", {
          attr: { id: listId },
        });
        for (const property of this.properties) {
          datalist.createEl("option", { attr: { value: property } });
        }
        text.inputEl.setAttribute("list", listId);
        text.onChange(() => this.updateDisplayNameDefault());
      });

    new Setting(this.contentEl)
      .setName("Display name")
      .setDesc("The column heading shown in the Base.")
      .addText((text) => {
        this.displayNameInput = text;
        text.setPlaceholder("Equation");
      });

    new Setting(this.contentEl)
      .setName("Add to all table views")
      .setDesc(
        this.viewName
          ? `Off: only the current view (${this.viewName}).`
          : "No current view selected; the column will be added to table views.",
      )
      .addToggle((toggle) => {
        this.allViewsToggle = toggle;
        toggle.setValue(!this.viewName);
      });

    new Setting(this.contentEl)
      .addButton((button) =>
        button.setButtonText("Cancel").onClick(() => this.close()),
      )
      .addButton((button) =>
        button
          .setButtonText("Add column")
          .setCta()
          .onClick(() => void this.save()),
      );

    this.updateDisplayNameDefault();
    this.propertyInput?.inputEl.focus();
  }

  private updateDisplayNameDefault(): void {
    if (!this.displayNameInput) return;
    const property = normalizeProperty(this.propertyInput?.getValue() ?? "");
    if (!property) return;
    this.displayNameInput.setValue(`${this.selectedTemplate.name}: ${property}`);
  }

  private async save(): Promise<void> {
    if (this.saving) return;
    this.saving = true;

    try {
      const property = normalizeProperty(this.propertyInput?.getValue() ?? "");
      if (!property) {
        new Notice("Enter a note property first.");
        return;
      }

      const raw = await this.app.vault.read(this.file);
      const config = (parseYaml(raw) ?? {}) as BaseConfig;
      config.formulas ??= {};
      config.properties ??= {};
      config.views ??= [];

      const key = formulaKeyFor(config, this.selectedTemplate.id, property);
      const formula = this.selectedTemplate.template.replace(
        /\$\{property\}/g,
        property,
      );
      const displayName =
        this.displayNameInput?.getValue().trim() ||
        `${this.selectedTemplate.name}: ${property}`;

      config.formulas[key] = formula;
      config.properties[`formula.${key}`] = { displayName };

      const tables = config.views.filter((view) => view.type === "table");
      const targets = this.allViewsToggle?.getValue()
        ? tables
        : tables.filter((view) => view.name === this.viewName);
      const targetViews = targets.length > 0 ? targets : tables;

      for (const view of targetViews) {
        view.order ??= [];
        const formulaId = `formula.${key}`;
        if (!view.order.includes(formulaId)) {
          view.order.push(formulaId);
        }
      }

      await this.app.vault.modify(this.file, stringifyYaml(config));
      new Notice(
        `Added ${this.selectedTemplate.name} column for ${property} to ${targetViews.length} view${targetViews.length === 1 ? "" : "s"}.`,
      );
      this.close();
    } catch (error) {
      console.error("Fence Render Utils: could not add Bases formula", error);
      new Notice("Could not add the Bases formula column.");
    } finally {
      this.saving = false;
    }
  }

  onClose(): void {
    this.contentEl.empty();
  }
}

export async function openBasesFormulaModal(plugin: FenceRenderPlugin): Promise<void> {
  if (!plugin.settings.enableEnhancedBase) {
    new Notice("Enhanced Base is disabled in settings.");
    return;
  }
  if (plugin.settings.basesTemplates.length === 0) {
    new Notice("Add a Bases formula template in settings first.");
    return;
  }

  const file = plugin.app.workspace.getActiveFile();
  if (!(file instanceof TFile) || file.extension !== "base") {
    new Notice("Open a .base file first.");
    return;
  }

  const raw = await plugin.app.vault.read(file);
  const config = (parseYaml(raw) ?? {}) as BaseConfig;
  const properties = Object.keys(config.properties ?? {})
    .filter((key) => key.startsWith("note."))
    .map((key) => key.slice(5))
    .sort((a, b) => a.localeCompare(b));

  const leafView = plugin.app.workspace.activeLeaf?.view?.containerEl;
  const viewName =
    leafView?.querySelector<HTMLElement>(".bases-view")?.getAttribute("data-view-name") ??
    plugin.app.workspace.containerEl
      .querySelector<HTMLElement>(".bases-view")
      ?.getAttribute("data-view-name") ??
    "";

  new BasesFormulaModal(plugin.app, plugin, file, viewName, properties).open();
}
