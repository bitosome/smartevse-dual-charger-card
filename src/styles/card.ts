/** Card presentation only. Device state and commands remain in the card. */
import { DESIGN_TOKENS_CSS } from '../shared/design-tokens';
import { OVERVIEW_CSS } from './overview';

export const CARD_CSS = `
${DESIGN_TOKENS_CSS}
:host {
  /* Card aliases over the family tokens; chip tokens come from DESIGN_TOKENS_CSS. */
  --pulse-weak: rgba(0,0,0,0.10);
  --pulse-strong: rgba(0,0,0,0.18);
  --sdc-surface-panel: var(--family-surface);
  --sdc-surface-control: var(--space-hub-tile-background, var(--family-tile));
  --sdc-weight-medium: 600;
  --sdc-weight-strong: 700;
  --sdc-border-faint: 1px solid rgba(148, 163, 184, 0.12);
  --sdc-border-hover: rgba(148, 163, 184, 0.28);
  --sdc-action-color: var(--primary-color, var(--status-active-color));
  --sdc-action-foreground: var(--text-primary-color, #fff);
  --sdc-text-muted: var(--family-muted);
}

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
  background: var(--sdc-surface-panel);
  padding: var(--tile-padding-large);
  color: var(--primary-text-color);
}

.missing {
  padding: 20px;
  color: var(--sdc-text-muted);
}

.wrap {
  padding: 0;
  overflow: visible;
}

.controls {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--large-gap);
  margin: 0;
  overflow: visible;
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

.setting-controls {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.section-title span {
  color: var(--sdc-text-muted);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.3;
}

.setting-editor {
  display: grid;
  gap: var(--medium-gap);
  margin-top: var(--tile-padding);
}

.setting-input,
.setting-select {
  width: 100%;
  appearance: none;
  border: 0;
  border-radius: var(--tile-border-radius);
  background: var(--chip-background-color);
  color: var(--primary-text-color);
  padding: 8px 10px;
  font: inherit;
  font-size: var(--sdc-font-value);
  font-weight: var(--sdc-weight-medium);
  outline: none;
}

.setting-input:focus,
.setting-select:focus {
  box-shadow: 0 0 0 2px var(--primary-color, var(--status-active-color));
}

.status-hero {
  transition: transform 0.12s ease, filter 0.12s ease;
}

.status-hero:focus-visible,
.wizard-plan-toggle:focus-visible {
  outline: 2px solid var(--primary-color, var(--status-active-color));
  outline-offset: 2px;
}

@media (hover: hover) and (pointer: fine) {
  .status-hero:not(:disabled):hover,
  .family-row:not(:disabled):hover {
    filter: brightness(1.05);
  }
}

.status-hero:not(:disabled):active {
  transform: scale(0.99);
}

.settings-panel .setting-controls {
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
  margin-bottom: 0;
}

.force-wizard-panel { --wizard-tile-height: 64px; }
.dialog-panel { min-width: 0; min-height: 0; }
.family-dialog-body {
  /* Include neighboring controls and feedback, not just the glowing options. */
  isolation: isolate;
}

.modal-options {
  display: grid;
  gap: 8px;
}

/* Shared toggle pills (.family-toggle) laid out as a full-width option list. */
.modal-options .modal-option {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 22px;
  width: 100%;
  min-height: 48px;
  padding: 10px 12px;
  border-radius: var(--tile-border-radius);
  text-align: left;
}

/* A left-aligned list keeps every label on the same edge, so skip the shared centring shift. */
.modal-options .modal-option > * {
  translate: none;
}

.modal-option-title {
  min-width: 0;
  overflow-wrap: anywhere;
}

.force-wizard-panel .dialog-content > .advanced-settings {
  margin-top: var(--medium-gap);
}

.wizard-options,
.wizard-step-body {
  display: grid;
  gap: var(--medium-gap);
}

.wizard-option {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  min-height: var(--wizard-tile-height);
  width: 100%;
  border: 0;
  border-radius: var(--tile-border-radius);
  background: var(--sdc-surface-control);
  box-shadow: var(--tile-shadow-default);
  color: var(--primary-text-color);
  position: relative;
  overflow: hidden;
  z-index: 1;
}

/* The rows, discs and switches of the dialog pages are the shared ones (controlStyles). */
.wizard-option .wizard-option-main {
  min-height: var(--wizard-tile-height);
  padding: 10px 4px 10px 12px;
}

.wizard-option .wizard-option-main:focus-visible {
  outline-offset: -3px;
}

/* A 44px target around the switch. */
.wizard-plan-toggle {
  display: grid;
  place-items: center;
  min-width: 44px;
  min-height: 44px;
  margin: 0 8px 0 0;
  padding: 0;
  border: 0;
  border-radius: var(--chip-border-radius);
  background: transparent;
  cursor: pointer;
}

.wizard-option.selected {
  /* Color belongs to the sibling under-layer, never to the foreground face. */
  box-shadow: var(--tile-shadow-default);
}

.wizard-option-wrap.selected .glow-under {
  opacity: 1;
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

.wizard-option-title,
.wizard-field-label {
  font-size: var(--sdc-font-value);
  font-weight: var(--sdc-weight-medium);
  line-height: 1.35;
}

.force-wizard-panel .wizard-schedule-entity {
  min-height: var(--wizard-tile-height);
}

.wizard-expandable {
  border-radius: var(--tile-border-radius);
  background: var(--sdc-surface-control);
  box-shadow: var(--tile-shadow-default);
  overflow: hidden;
  transition: box-shadow 0.16s ease, filter 0.16s ease;
}

/* The expanded face stays neutral; colour belongs to under-layer glows only. */
.wizard-expandable.expanded {
  box-shadow: var(--tile-shadow-default);
}

/* The switch and the field it opens share one tile. */
.wizard-expandable .wizard-toggle {
  min-height: var(--wizard-tile-height);
  padding: 10px 12px;
  border-radius: inherit;
}

.wizard-expandable .wizard-toggle:focus-visible {
  outline-offset: -3px;
}

.wizard-expansion {
  border-top: 1px solid var(--sdc-border-hover);
  animation: wizardExpansionIn 0.18s cubic-bezier(0.22, 1, 0.36, 1);
  transform-origin: top;
}

.wizard-expandable .wizard-field {
  border-radius: 0;
  background: transparent;
}

.wizard-field {
  display: grid;
  gap: 6px;
  padding: var(--tile-padding);
  border-radius: var(--tile-border-radius);
  background: var(--sdc-surface-control);
}

.wizard-input-wrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--medium-gap);
}

.wizard-duration-inputs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--medium-gap);
  min-width: 0;
}

.wizard-duration-part {
  display: grid;
  gap: var(--small-gap);
  min-width: 0;
}

.wizard-duration-part-label {
  color: var(--sdc-text-muted);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.3;
}

.wizard-input-unit {
  color: var(--sdc-text-muted);
  font-size: var(--sdc-font-body);
  font-weight: var(--sdc-weight-medium);
}

@keyframes wizardExpansionIn {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dialog-content > .family-notice,
.dialog-content > .family-async-state,
.wizard-expansion > .family-notice {
  margin-top: var(--medium-gap);
}

.wizard-step-body > .family-notice {
  margin-top: 0;
}

/* Progress shown on the control whose write is in flight. */
.control-pending {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--sdc-text-muted);
  font-size: 12px;
  font-weight: 500;
}

.control-pending .family-pending-indicator {
  width: 16px;
  height: 16px;
  flex-basis: 16px;
}

.wizard-field-label .control-pending {
  margin-left: 8px;
}

/* Intelligent charging page: plan first (read-only), then per-vehicle settings. */
.intelligent-page {
  container: intelligent-page / inline-size;
}

.intelligent-plan,
.intelligent-vehicle {
  position: relative;
  z-index: 1;
  display: grid;
  gap: var(--medium-gap);
  min-width: 0;
  padding: var(--tile-padding-large);
  border-radius: var(--tile-border-radius);
  background: var(--sdc-surface-control);
  box-shadow: var(--tile-shadow-default);
}

.intelligent-section-title,
.intelligent-vehicle-name {
  margin: 0;
  font-size: var(--sdc-font-value);
  font-weight: var(--sdc-weight-strong);
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.intelligent-blocks,
.intelligent-cars {
  display: grid;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.intelligent-block {
  font-size: var(--sdc-font-value);
  line-height: 1.4;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.intelligent-block-time {
  font-weight: var(--sdc-weight-medium);
}

.intelligent-block-tag {
  color: var(--sdc-text-muted);
}

.intelligent-cars {
  gap: var(--medium-gap);
  padding-top: var(--medium-gap);
  border-top: 1px solid color-mix(in srgb, var(--sdc-text-muted) 22%, transparent);
}

.intelligent-car {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.intelligent-car-name {
  font-size: var(--sdc-font-body);
  font-weight: var(--sdc-weight-medium);
  overflow-wrap: anywhere;
}

.intelligent-car-line,
.intelligent-fact {
  margin: 0;
  color: var(--sdc-text-muted);
  font-size: 12px;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

/* Warning plan facts stay readable (an orange 12px text is ~1.8:1 on a light surface); the
   shared warning glyph in front carries the tone, as on a family notice. */
.intelligent-car-line[data-tone="warning"],
.intelligent-suggestion[data-tone="warning"] .intelligent-fact {
  color: var(--primary-text-color);
}

.intelligent-totals {
  display: grid;
  gap: 4px;
  margin: 0;
  font-size: var(--sdc-font-body);
}

.intelligent-totals div {
  display: flex;
  justify-content: space-between;
  gap: var(--large-gap);
}

.intelligent-totals dt {
  min-width: 0;
  color: var(--sdc-text-muted);
}

.intelligent-totals dd {
  margin: 0;
  text-align: right;
  font-weight: var(--sdc-weight-medium);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.intelligent-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 2px var(--large-gap);
}

.intelligent-plan .intelligent-order {
  min-height: 48px;
  padding-top: var(--medium-gap);
  border-top: 1px solid color-mix(in srgb, var(--sdc-text-muted) 22%, transparent);
  border-radius: 0;
}

.intelligent-settings {
  display: grid;
  gap: var(--medium-gap);
}

.intelligent-vehicle-head {
  display: flex;
  align-items: center;
  gap: var(--large-gap);
  margin-bottom: 4px;
}

.intelligent-vehicle-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--medium-gap);
}

.intelligent-vehicle .wizard-field {
  padding: 0;
  background: transparent;
  min-width: 0;
}

.intelligent-suggestion {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 2px var(--large-gap);
}

.intelligent-suggestion-pill {
  font: inherit;
  font-size: var(--sdc-font-body);
  font-weight: var(--sdc-weight-medium);
  font-variant-numeric: tabular-nums;
}

.intelligent-top-up-fact {
  padding: 0 var(--tile-padding) var(--tile-padding);
}

/* "Above the minimum": a read-only explanation, set like the plan section. */
.intelligent-extra {
  position: relative;
  z-index: 1;
  display: grid;
  gap: var(--small-gap, 6px);
  min-width: 0;
  padding: var(--tile-padding-large);
  border-radius: var(--tile-border-radius);
  background: var(--sdc-surface-control);
  box-shadow: var(--tile-shadow-default);
}

.intelligent-minimum-help,
.intelligent-refining-help {
  margin: 0;
  padding: 0 var(--tile-padding);
}

@container intelligent-page (max-width: 299px) {
  .intelligent-vehicle-fields {
    grid-template-columns: minmax(0, 1fr);
  }
}

.flow-stage {
  position: relative;
  display: grid;
  gap: 0;
  border-radius: 0;
  border: 0;
  background: transparent;
  padding: 0;
  overflow: visible;
}

.house-node {
  position: relative;
  z-index: 1;
  margin: 0 auto;
  width: 100%;
  padding: 0;
  border-radius: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
  text-align: left;
  overflow: visible;
}

.status-hero-wrap {
  margin-bottom: 0;
}

.status-hero {
  appearance: none;
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  min-height: 92px;
  height: auto;
  padding: 10px var(--tile-padding-large);
  border-radius: var(--tile-border-radius);
  border: 0;
  background: var(--sdc-surface-control);
  box-shadow: var(--tile-shadow-default);
  color: var(--primary-text-color);
  cursor: pointer;
  font: inherit;
  text-align: left;
  overflow: hidden;
  clip-path: inset(0 round var(--tile-border-radius));
  background-clip: padding-box;
  --control-button-border-radius: var(--tile-border-radius);
}

.status-hero.visual-charging {
  --pulse-weak: rgba(var(--sdc-led-charging-rgb), var(--sdc-led-charging-weak-alpha));
  --pulse-strong: rgba(var(--sdc-led-charging-rgb), var(--sdc-led-charging-strong-alpha));
  box-shadow: var(--tile-shadow-active);
}

.status-hero-wrap.visual-charging .glow-under {
  opacity: 1;
}

.status-hero.visual-idle {
  --pulse-weak: rgba(var(--sdc-led-idle-rgb), var(--sdc-led-idle-weak-alpha));
  --pulse-strong: rgba(var(--sdc-led-idle-rgb), var(--sdc-led-idle-strong-alpha));
  box-shadow: var(--tile-shadow-active);
}

.status-hero-wrap.visual-idle .glow-under {
  opacity: 1;
}

.status-hero.visual-error {
  --pulse-weak: rgba(var(--sdc-led-error-rgb), var(--sdc-led-error-weak-alpha));
  --pulse-strong: rgba(var(--sdc-led-error-rgb), var(--sdc-led-error-strong-alpha));
  box-shadow: var(--tile-shadow-active);
}

.status-hero-wrap.visual-error .glow-under {
  opacity: 1;
}

.status-copy {
  position: relative;
  display: grid;
  align-content: start;
  gap: var(--tile-padding);
  min-width: 0;
}

.status-title {
  font-size: 16px;
  line-height: 1.18;
  overflow-wrap: anywhere;
}

.status-pills,
.status-pill-groups {
  display: grid;
  gap: 5px;
  width: 100%;
  min-width: 0;
}

.status-pill-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  width: 100%;
  min-width: 0;
}

.status-pill-group + .status-pill-group {
  margin-top: var(--small-gap);
  padding-top: var(--medium-gap);
  border-top: 1px solid color-mix(in srgb, var(--sdc-text-muted) 22%, transparent);
}

.status-pill-group-items {
  display: contents;
}

.status-runtime-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  width: 100%;
  min-width: 0;
}

.home-controls {
  margin-bottom: 0;
  overflow: visible;
}

.setting-controls {
  margin-bottom: 0;
}

.section-title {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin: 9px 2px 6px;
}

.section-title span {
  color: var(--primary-text-color);
}

.section-title small {
  font-size: var(--sdc-font-detail);
  color: var(--sdc-text-muted);
}

.ev-row {
  position: relative;
  z-index: 3;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--large-gap);
  align-items: stretch;
  margin-top: -4px;
}

.ev-node {
  border-radius: var(--tile-border-radius);
  padding: var(--tile-padding-large);
  border: 0;
  background: var(--sdc-surface-control);
  box-shadow: var(--tile-shadow-default);
  position: relative;
  z-index: 1;
  overflow: hidden;
  clip-path: inset(0 round var(--tile-border-radius));
  background-clip: padding-box;
  --control-button-border-radius: var(--tile-border-radius);
  transition: transform 0.12s ease, box-shadow 0.12s ease, filter 0.12s ease;
}

.ev-node-wrap.visual-idle .glow-under {
  --pulse-weak: rgba(var(--node-rgb), var(--node-weak-alpha));
  --pulse-strong: rgba(var(--node-rgb), var(--node-strong-alpha));
  opacity: 1;
  box-shadow: 0 18px 40px var(--pulse-strong), 0 6px 18px var(--pulse-weak);
  animation: var(--node-glow-animation) var(--node-glow-duration) ease-in-out infinite;
}

.ev-node-wrap.visual-charging .glow-under {
  --pulse-weak: rgba(var(--node-rgb), var(--node-weak-alpha));
  --pulse-strong: rgba(var(--node-rgb), var(--node-strong-alpha));
  opacity: 1;
  box-shadow: 0 18px 40px var(--pulse-strong), 0 6px 18px var(--pulse-weak);
  animation: var(--node-glow-animation) var(--node-glow-duration) ease-in-out infinite;
}

.ev-node-wrap.visual-error .glow-under {
  --pulse-weak: rgba(var(--node-rgb), var(--node-weak-alpha));
  --pulse-strong: rgba(var(--node-rgb), var(--node-strong-alpha));
  opacity: 1;
  box-shadow: 0 18px 40px var(--pulse-strong), 0 6px 18px var(--pulse-weak);
  animation: var(--node-glow-animation) var(--node-glow-duration) ease-in-out infinite;
}

${OVERVIEW_CSS}
`;
