/**
 * Card presentation only. Device state and commands remain in the card. Tiles, rows, groups, facts,
 * hints, fields, segments and switches are the library's; here is what is this card's own.
 */
import { DESIGN_TOKENS_CSS } from '../shared/design-tokens';
import { OVERVIEW_CSS } from './overview';

export const CARD_CSS = `
${DESIGN_TOKENS_CSS}
*,
*::before,
*::after {
  box-sizing: border-box;
}

ha-card {
  display: block;
  /* Bound decorative light without clipping native top-layer dialogs. */
  overflow: clip;
  position: relative;
  border-radius: var(--family-radius);
  border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.06));
  background: var(--family-surface);
  padding: var(--tile-padding-large);
  color: var(--primary-text-color);
}

.missing {
  padding: 20px;
  color: var(--secondary-text-color);
}

/* glowStyles positions .family-tile-wrap glows and owns the overlay mask. */
.family-tile-wrap {
  width: 100%;
  display: block;
  border-radius: var(--tile-border-radius);
  overflow: visible;
}

/* Glows stay hidden until the WLED visual or an enabled plan activates them. */
.family-tile-wrap .glow-under {
  opacity: 0;
}

button:focus-visible,
input:focus-visible {
  outline: 3px solid var(--primary-color);
  outline-offset: 2px;
}

/* A dialog page is a column of tiles, rows and groups. */
.dialog-panel {
  min-width: 0;
  outline: none;
}

.family-dialog-body {
  /* Include neighboring controls and feedback, not just the glowing options. */
  isolation: isolate;
}

.dialog-content,
.modal-options,
.intelligent-plan,
.intelligent-settings {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--tile-gap);
}

.wizard-expandable > .family-disclosure-content {
  display: grid;
  gap: 8px;
}

/* Inside a tile a note starts where the text of the tile does, as in a group. */
.wizard-expandable > .family-disclosure-content > .family-hint {
  padding-inline: 0;
}

/* The facts are definition lists here: the browser's margins go. */
.family-facts,
.family-facts dd {
  margin: 0;
}

/* One choice out of a list: a row in the tint and outline of a pressed pill. */
.modal-options .modal-option {
  min-height: 56px;
}

.modal-options .modal-option[aria-pressed="true"] {
  background: color-mix(in srgb, var(--primary-color) 16%, var(--family-tile));
}

.modal-options .modal-option[aria-busy="true"]:disabled > *,
.modal-options .modal-option[aria-busy="true"]:disabled strong {
  opacity: 1;
}

/* The charging plan page: a plan's words open its page, and the switch beside them turns it on.
   Both buttons are as high as the tile, and the switch ends where every row ends. */
.wizard-option {
  display: flex;
  align-items: stretch;
}

.wizard-option .wizard-option-main {
  flex: 1 1 0;
  width: auto;
  padding: 10px 0 10px 12px;
  border-radius: inherit;
}

.wizard-option .wizard-option-main:focus-visible,
.wizard-option .wizard-plan-toggle:focus-visible {
  outline-offset: -3px;
}

.wizard-plan-toggle {
  display: grid;
  flex: none;
  place-items: center;
  min-height: 44px;
  margin: 0;
  padding: 0 12px;
  border: 0;
  border-radius: inherit;
  background: transparent;
  cursor: pointer;
  touch-action: manipulation;
}

.wizard-plan-toggle:disabled {
  cursor: default;
  opacity: 0.45;
}

/* The control whose write is in flight stays readable while the others dim. */
.wizard-plan-toggle[aria-busy="true"]:disabled {
  cursor: progress;
  opacity: 1;
}

.force-wizard-panel .family-row[aria-busy="true"]:disabled > *,
.force-wizard-panel .family-row[aria-busy="true"]:disabled strong {
  opacity: 1;
}

/* Color belongs to the sibling under-layer, never to the foreground face. */
.wizard-option-wrap.selected .glow-under {
  opacity: 1;
}

/* The chevron right after the name says that the words open a page. */
.wizard-option-open {
  white-space: nowrap;
}

.wizard-option-open .family-row-next {
  display: inline-flex;
  margin-inline-start: 2px;
  vertical-align: -5px;
}

.wizard-option-tag {
  color: var(--primary-text-color);
  font-weight: 600;
}

/* A car and its target wrap together. */
.wizard-option-car {
  display: inline-block;
}

.wizard-option .wizard-option-detail {
  color: var(--primary-text-color);
  font-variant-numeric: tabular-nums;
}

/* A field with its unit inside the end of the box. A number's own arrows keep their place before it. */
.field-with-unit {
  position: relative;
  display: block;
}

.field-with-unit > .family-input {
  padding-inline-end: calc(18px + var(--unit-length, 1) * 7px);
}

.field-unit {
  position: absolute;
  top: 50%;
  inset-inline-end: 12px;
  color: var(--secondary-text-color);
  font-size: 13px;
  font-weight: 400;
  translate: 0 -50%;
  pointer-events: none;
}

.field-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--tile-gap);
}

/* Progress shown on the control whose write is in flight. */
.control-pending {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--secondary-text-color);
  font-size: 12px;
  font-weight: 400;
}

.control-pending .family-pending-indicator {
  width: 16px;
  height: 16px;
  flex-basis: 16px;
}

.wizard-field-label > :is(.control-pending, .control-unavailable) {
  margin-inline-start: 8px;
}

/* Intelligent charging page: plan first (read-only), then per-vehicle settings. */
.intelligent-page {
  container: intelligent-page / inline-size;
}

.intelligent-cars {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.intelligent-car-line {
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

/* Warning plan facts stay readable (an orange 12px text is ~1.8:1 on a light surface); the
   shared warning glyph in front carries the tone, as on a family notice. */
.intelligent-car-line[data-tone="warning"],
.intelligent-suggestion[data-tone="warning"] .intelligent-fact {
  color: var(--primary-text-color);
}

.intelligent-facts {
  display: grid;
  gap: 2px;
}

/* What the card proposes for the field above it, with the one press that takes it. */
.intelligent-suggestion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 12px;
}

.intelligent-fact {
  color: var(--secondary-text-color);
  font-size: 12px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

@container intelligent-page (max-width: 299px) {
  .field-pair {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* The LED state of a charger is the glow under its tile. */
.ev-node-wrap:is(.visual-idle, .visual-charging, .visual-error) .glow-under {
  --pulse-weak: rgba(var(--node-rgb), var(--node-weak-alpha));
  --pulse-strong: rgba(var(--node-rgb), var(--node-strong-alpha));
  opacity: 1;
  box-shadow: 0 18px 40px var(--pulse-strong), 0 6px 18px var(--pulse-weak);
  animation: var(--node-glow-animation) var(--node-glow-duration) ease-in-out infinite;
}

${OVERVIEW_CSS}
`;
