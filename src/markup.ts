/**
 * String twins of the @bitosome/ha-card-ui templates this card needs, because it renders through
 * unsafeHTML. Same classes and structure as the templates, so the library's own styles
 * (`controlStyles`, `tileStyles`, `telemetryStyles`) draw them: no look is defined here.
 * Text arguments are escaped; `secondary`, `value` and `trailing` are finished markup.
 */
import { UI_ICONS, type Tone } from "@bitosome/ha-card-ui";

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

/** The disc of a tile (`deviceTile`): round, on the left, tinted by `tone` or lit while `on`. */
export function tileDisc(options: { icon: string; on?: boolean; tone?: Tone; unavailable?: boolean; className?: string }): string {
  const tone = options.tone && options.tone !== "neutral" && !options.on && !options.unavailable ? options.tone : undefined;
  return `<span class="${classText("family-device-disc", options.on && !options.unavailable && "on", options.unavailable && "unavailable", options.className)}"${
    attributeText({ "data-tone": tone })}>${iconMarkup(options.unavailable ? "mdi:alert-circle-outline" : options.icon)}</span>`;
}

/** The disc of a row (`navigationRow`, `switchRow`, `controlRow`). */
export const rowDisc = (icon: string, tone: Tone = "neutral"): string =>
  `<span class="family-row-disc" data-tone="${tone}">${iconMarkup(icon)}</span>`;

const rowCopy = (label: string, secondary = ""): string =>
  `<span class="family-control-copy"><strong>${escapeHtml(label)}</strong>${secondary ? `<small>${secondary}</small>` : ""}</span>`;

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
    attributeText({ ...options.attributes, disabled: options.disabled })}>${rowDisc(options.icon, options.tone)}${rowCopy(options.label, options.secondary)}${
    iconMarkup(UI_ICONS.next, "family-row-next")}</button>`;
}

/** The thumb and track of `switchRow`; its button carries `role="switch"` and `aria-checked`. */
export const SWITCH = `<span class="family-switch" aria-hidden="true"></span>`;

/** `switchRow`: the whole row is the switch. */
export function switchRow(options: RowOptions & { checked: boolean; busy?: boolean }): string {
  return `<button type="button" class="${classText("family-row family-switch-row", options.surface && "family-surface", options.className)}" role="switch"${
    attributeText({ "aria-checked": options.checked ? "true" : "false", "aria-busy": options.busy ? "true" : undefined, ...options.attributes, disabled: options.disabled })}>${
    rowDisc(options.icon)}${rowCopy(options.label, options.secondary)}${SWITCH}</button>`;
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
