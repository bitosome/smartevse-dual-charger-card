/**
 * String twins of the @bitosome/ha-card-ui templates this card needs, because it renders through
 * unsafeHTML. Same classes and structure as the templates, so the library's own styles
 * (`componentStyles`, `controlStyles`, `tileStyles`, `telemetryStyles`) draw them: no look is
 * defined here. Text arguments are escaped; `secondary` and `value` are finished markup.
 */
import { GLOW_COLORS, UI_ICONS, buildGlow, type DeviceTileTone, type Tone } from "@bitosome/ha-card-ui";

export const escapeHtml = (value: unknown): string => String(value ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

type Attributes = Record<string, string | number | boolean | null | undefined>;

/** `true` writes the bare attribute; `false`, null and undefined leave it out. */
const attributeText = (attributes: Attributes = {}): string => Object.entries(attributes)
  .filter(([, value]) => value !== false && value !== null && value !== undefined)
  .map(([name, value]) => (value === true ? ` ${name}` : ` ${name}="${escapeHtml(value)}"`)).join("");

const classText = (...names: Array<string | false | undefined>): string => names.filter(Boolean).join(" ");

export const iconMarkup = (name: string, className = ""): string =>
  `<ha-icon${className ? ` class="${className}"` : ""} icon="${escapeHtml(name)}" aria-hidden="true"></ha-icon>`;

export const PENDING_INDICATOR = `<span class="family-pending-indicator" aria-hidden="true"></span>`;

/** The disc of a tile (`deviceTile`): round, on the left, tinted by `tone` or lit in `activeTone` while `on`. */
export function tileDisc(options: { icon: string; on?: boolean; activeTone?: DeviceTileTone; tone?: Tone; pending?: boolean; unavailable?: boolean; className?: string }): string {
  const tone = options.tone && options.tone !== "neutral" && !options.on && !options.unavailable ? options.tone : undefined;
  return `<span class="${classText("family-device-disc", options.on && !options.unavailable && "on", options.unavailable && "unavailable", options.className)}"${
    attributeText({ "data-tone": tone, "data-device-tone": options.activeTone })}>${
    options.pending ? PENDING_INDICATOR : iconMarkup(options.unavailable ? "mdi:alert-circle-outline" : options.icon)}</span>`;
}

/** `mainReading`: what the card is about, in the text colour. The disc, the bar and the glow carry the state. */
export const mainReading = (options: { label?: string; value: string; unit?: string }): string =>
  `<span class="family-main-reading">${options.label ? `<span class="family-main-label">${escapeHtml(options.label)}</span>` : ""}<strong class="family-main-value">${
    escapeHtml(options.value)}${options.unit ? `<small>${escapeHtml(options.unit)}</small>` : ""}</strong></span>`;

/** `.family-unit-field`: a field with its unit inside the end of the box. `field` is finished markup. */
export const unitField = (field: string, unit: string): string => unit
  ? `<span class="family-unit-field"${unit.length > 4 ? ` style="--unit-length:${unit.length}"` : ""}>${field}<small>${escapeHtml(unit)}</small></span>` : field;

interface RowDiscOptions {
  icon: string;
  tone?: Tone;
  /** Filled in `activeTone`, as the tile of the same thing. */
  on?: boolean;
  activeTone?: DeviceTileTone;
}

/** The disc of a row (`navigationRow`, `switchRow`, `controlRow`). */
export const rowDisc = (options: RowDiscOptions): string =>
  `<span class="${classText("family-row-disc", options.on && "on")}"${attributeText({ "data-tone": options.on ? "neutral" : options.tone || "neutral",
    "data-device-tone": options.on ? options.activeTone || "on" : undefined })}>${iconMarkup(options.icon)}</span>`;

const rowCopy = (label: string, secondary = ""): string =>
  `<span class="family-control-copy"><strong>${escapeHtml(label)}</strong>${secondary ? `<small>${secondary}</small>` : ""}</span>`;

/** `controlRow` without a control: what something is and a line about it, such as a car. */
export const identityRow = (options: RowDiscOptions & { label: string; secondary?: string }): string =>
  `<div class="family-control-row">${rowDisc(options)}${rowCopy(options.label, options.secondary)}</div>`;

interface RowOptions {
  label: string;
  icon: string;
  secondary?: string;
  attributes?: Attributes;
  className?: string;
  disabled?: boolean;
  /** A tile of its own, as in the library: default true for a navigation row, false for a switch. */
  surface?: boolean;
}

/** `navigationRow`: what the page is, a line about it, and a chevron. */
export function navigationRow(options: RowOptions & { tone?: Tone }): string {
  return `<button type="button" class="${classText("family-row family-navigation-row", options.surface !== false && "family-surface", options.className)}"${
    attributeText({ ...options.attributes, disabled: options.disabled })}>${rowDisc(options)}${rowCopy(options.label, options.secondary)}${
    iconMarkup(UI_ICONS.next, "family-row-next")}</button>`;
}

/** The thumb and track of `switchRow`; its button carries `role="switch"` and `aria-checked`. */
export const SWITCH = `<span class="family-switch" aria-hidden="true"></span>`;

/** `switchRow`: the whole row is the switch. */
export function switchRow(options: RowOptions & { checked: boolean; busy?: boolean }): string {
  return `<button type="button" class="${classText("family-row family-switch-row", options.surface && "family-surface", options.className)}" role="switch"${
    attributeText({ "aria-checked": options.checked ? "true" : "false", "aria-busy": options.busy ? "true" : undefined, ...options.attributes, disabled: options.disabled })}>${
    rowDisc({ icon: options.icon })}${rowCopy(options.label, options.secondary)}${SWITCH}</button>`;
}

/**
 * A switch that shows its settings while it is on: the face and the inset of `disclosure`, so the
 * row is as high as the rows around it and does not move when it opens.
 */
export function switchSection(options: RowOptions & { checked: boolean; busy?: boolean; content?: string }): string {
  return `<section class="${classText("family-disclosure family-surface", options.className)}">${
    switchRow({ ...options, className: "family-disclosure-toggle", surface: false })}${
    options.content ? `<div class="family-disclosure-content">${options.content}</div>` : ""}</section>`;
}

/** `.family-group`: one face for settings, facts or a note, with an optional heading. */
export function group(options: { title?: string; content: string; className?: string; attributes?: Attributes }): string {
  return `<section class="${classText("family-surface family-group", options.className)}"${attributeText(options.attributes)}>${
    options.title ? `<h3>${escapeHtml(options.title)}</h3>` : ""}${options.content}</section>`;
}

export interface Fact {
  label: string;
  /** Finished markup. */
  value: string;
  /** Its unit or a word about it: smaller, and never at the start of a line. */
  unit?: string;
  /** Not available: said quietly. */
  missing?: boolean;
  attributes?: Attributes;
}

/** `factRow`s in `.family-facts`, as a definition list. */
export const factList = (facts: Fact[]): string => facts.length
  ? `<dl class="family-facts">${facts.map((fact) => `<div class="family-fact"${attributeText(fact.attributes)}><dt class="family-fact-label">${
    escapeHtml(fact.label)}</dt><dd class="${classText("family-fact-value", fact.missing && "family-unavailable")}">${fact.value}${
    fact.unit && !fact.missing ? `<small>&nbsp;${escapeHtml(fact.unit)}</small>` : ""}</dd></div>`).join("")}</dl>` : "";

/** `.family-hint`: an explanation in or under a group. */
export const hint = (text: string, className = ""): string => `<p class="${classText("family-hint", className)}">${escapeHtml(text)}</p>`;

/** `stateChip`. */
export const stateChip = (options: { label: string; tone?: Tone; className?: string }): string =>
  `<span class="${classText("family-chip", options.className)}" data-tone="${options.tone || "neutral"}"><span class="family-chip-text">${escapeHtml(options.label)}</span></span>`;

/** `segmentedControl` with its default activation: `segmentedKeydown` moves the choice with the arrow keys. */
export function segmentedControl(options: { label: string; options: Array<{ value: string; label: string }>; value: string; action: string; className?: string }): string {
  return `<div class="${classText("family-segmented", options.className)}" role="radiogroup" aria-label="${escapeHtml(options.label)}"><div class="family-segmented-track">${
    options.options.map((option) => `<button type="button" class="family-segment" role="radio"${attributeText({ "aria-checked": option.value === options.value ? "true" : "false",
      "aria-label": option.label, title: option.label, tabindex: option.value === options.value ? "0" : "-1", "data-action": options.action, "data-value": option.value })
    }><span class="family-segment-label">${escapeHtml(option.label)}</span></button>`).join("")}</div></div>`;
}

/** The arrow keys of `segmentedControl`: they move the focus and, as with native radio buttons, the choice. */
export function segmentedKeydown(event: KeyboardEvent): void {
  const current = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>(".family-segment");
  const track = current?.closest<HTMLElement>(".family-segmented");
  if (!current || !track || event.altKey || event.ctrlKey || event.metaKey) return;
  const forward = getComputedStyle(track).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
  const step = ["ArrowDown", forward].includes(event.key) ? 1 : ["ArrowUp", "ArrowLeft", "ArrowRight"].includes(event.key) ? -1 : 0;
  if (!step) return;
  event.preventDefault();
  const buttons = [...track.querySelectorAll<HTMLButtonElement>(".family-segment:not(:disabled)")];
  const next = buttons[(buttons.indexOf(current) + step + buttons.length) % buttons.length];
  next.focus();
  next.click();
}

/** `actionPill`: icon on the left of its label; the busy marker takes the icon's place. */
export function actionPill(options: { label: string; icon: string; attributes?: Attributes; className?: string; busy?: boolean }): string {
  return `<button type="button" class="${classText("family-action", options.className)}"${
    attributeText({ ...options.attributes, "aria-busy": options.busy ? "true" : undefined, disabled: options.busy })}>${
    options.busy ? PENDING_INDICATOR : iconMarkup(options.icon)}<span>${escapeHtml(options.label)}</span></button>`;
}

export interface TelemetryCell {
  label: string;
  value: string;
  icon: string;
  attributes?: Attributes;
}

/**
 * `telemetry`: small readings that explain the tile they are in. As a definition list, because a
 * reading here has a second line ("17.9 kWh" under "≈ €3.83") that belongs to its label.
 */
export function telemetryList(options: { cells: TelemetryCell[]; columns: number; className: string; cellClass?: string; attributes?: Attributes }): string {
  return `<dl class="family-telemetry icons ${options.className}" style="--family-telemetry-columns:${options.columns}"${attributeText(options.attributes)}>${options.cells.map((cell) =>
    `<div class="${classText(options.cellClass, "family-telemetry-cell")}"${attributeText(cell.attributes)}>${iconMarkup(cell.icon)}<dt class="family-telemetry-label">${
      escapeHtml(cell.label)}</dt><dd class="family-telemetry-value">${cell.value}</dd></div>`).join("")}</dl>`;
}

/** The contents of a tile (`deviceTile`): the disc, then the name with a value and a line under it. */
const tileContents = (options: { label: string; shortLabel?: string; icon: string; tone?: Tone; on?: boolean; activeTone?: DeviceTileTone; pending?: boolean; value?: string; note?: string }): string =>
  `<div class="${classText("family-device-tile", options.value !== undefined && "reading")}"><div class="family-device-layout">${
    tileDisc({ icon: options.icon, tone: options.tone, on: options.on, activeTone: options.activeTone, pending: options.pending })} <span class="family-device-text">${options.shortLabel
      ? `<span class="family-device-name full">${escapeHtml(options.label)}</span><span class="family-device-name short" aria-hidden="true">${escapeHtml(options.shortLabel)}</span>`
      : `<span class="family-device-name">${escapeHtml(options.label)}</span>`}${
    options.value ? ` <span class="family-device-value">${options.value}</span>` : ""}${
    options.note ? ` <span class="family-device-state"><span>${escapeHtml(options.note)}</span></span>` : ""}</span></div></div>`;

/**
 * `metricTile`: one reading of `.family-tile-grid`. `value` is finished markup, a unit in
 * `<small>`; `shortLabel` takes the place of a name that would wrap in a third of a phone.
 */
export const metricTile = (options: { label: string; shortLabel?: string; icon: string; value: string; note?: string; tone?: Tone; className?: string; attributes?: Attributes }): string =>
  `<div class="${classText("family-device-face", options.className)}"${attributeText(options.attributes)}>${tileContents(options)}</div>`;

/** `navigationTile`: a page of the card, in a grid it shares with other tiles. */
export const navigationTile = (options: { label: string; icon: string; className?: string; attributes?: Attributes }): string =>
  `<button type="button" class="${classText("family-device-face", options.className)}"${
    attributeText({ "aria-haspopup": "dialog", ...options.attributes })}>${tileContents(options)}</button>`;

/**
 * `actionTile` for one of a few choices: the chosen one is lit and glows. A choice on its way keeps
 * its button enabled, so the keyboard focus stays; the card ignores presses while it writes.
 */
export function actionTile(options: { label: string; icon: string; pressed: boolean; tone?: DeviceTileTone; pending?: boolean; disabled?: boolean; className?: string; attributes?: Attributes }): string {
  const tone = options.tone || "on";
  const glow = buildGlow(GLOW_COLORS[tone], "static", options.pressed).style;
  return `<div class="family-tile-wrap"><div class="glow-under"${glow ? ` style="${glow}"` : ""} aria-hidden="true">${glow ? `<div class="glow-overlay"></div>` : ""}</div><button type="button" class="${
    classText("family-device-face", options.pressed && "on", options.className)}"${attributeText({ "aria-pressed": options.pressed ? "true" : "false",
    "aria-busy": options.pending ? "true" : undefined, "aria-disabled": options.pending ? "true" : undefined, ...options.attributes, disabled: options.disabled && !options.pending })}>${
    tileContents({ label: options.label, icon: options.icon, on: options.pressed, activeTone: tone, pending: options.pending })}</button></div>`;
}
