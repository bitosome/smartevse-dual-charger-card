/** Overview presentation. Colors/glow/shape are inherited from Space Hub tokens and WLED. */
export const OVERVIEW_CSS = `
  :host {
    --sdc-font-detail: 12px;
    --sdc-font-body: 13px;
    --sdc-font-value: 14px;
    --sdc-font-icon: 20px;
  }
  .flow-stage {
    container: charging-overview / inline-size;
    isolation: isolate;
    gap: var(--tile-gap);
  }
  .house-node, .ev-row { z-index: auto; }
  .status-hero { padding: 16px; min-height: 0; clip-path: none; overflow: visible; }
  .status-hero.visual-idle, .status-hero.visual-charging, .status-hero.visual-error,
  .ev-node { box-shadow: var(--tile-shadow-default); }
  /* The shared header: the disc lights in the LED colour while a car charges; the mode chip is at the end. */
  .overview-header { --family-brand-fill: var(--sdc-charging-fill, var(--family-success)); display: grid; gap: var(--tile-gap); }
  .status-hero.mode-chip { position: relative; display: inline-flex; align-items: center; gap: 8px; width: auto; min-height: 36px; margin: 0; padding: 0 10px 0 12px;
    border: 0; border-radius: 999px; background: color-mix(in srgb, var(--primary-color) 16%, transparent); color: var(--primary-text-color);
    font: inherit; font-size: 13px; font-weight: 600; line-height: 1; cursor: pointer; box-shadow: none; clip-path: none; overflow: visible; }
  /* A 44 px touch target around the 36 px chip. */
  .status-hero.mode-chip::after { content: ""; position: absolute; inset: -4px 0; }
  .status-hero.mode-chip[data-mode="off"] { background: var(--sdc-surface-control); color: var(--secondary-text-color); }
  .mode-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--primary-color); }
  .mode-chip[data-mode="force-charge"] .mode-dot { background: var(--family-warning, var(--warning-color)); }
  .mode-chip[data-mode="off"] .mode-dot { background: var(--secondary-text-color); }
  .mode-chip ha-icon { --mdc-icon-size: 18px; width: 18px; height: 18px; color: var(--secondary-text-color); }
  /* What the tiles do not tell of the mode: its notes and pills, under the header. */
  .overview-header .status-copy:not(.family-visually-hidden) { display: grid; gap: 8px; padding: 0 4px 4px; }
  .overview-header .status-title { margin-bottom: 0; }
  .overview-header .status-title:not(.family-visually-hidden) { margin-top: 4px; }
  .overview-header.visual-error .status-title { color: var(--family-error-text); }
  .overview-header .status-copy[hidden] { display: none; }
  /* The chip names the mode; the group's own label chip would say it twice. */
  .overview-header .status-pill-group-label { display: none; }
  .overview-header .status-pill-group + .status-pill-group { padding-top: var(--medium-gap); }
  .status-copy { gap: 14px; }
  .overview-note { margin: 0; color: var(--secondary-text-color); font-size: 13px; line-height: 1.5; }
  .flow-stage > .overview-note, .dialog-content > .overview-note,
  .flow-stage > .family-notice, .flow-stage > .pending-note {
    position: relative; z-index: 1;
  }
  .flow-stage > .overview-note, .dialog-content > .overview-note, .flow-stage > .pending-note { background: var(--sdc-surface-panel); }
  .status-pill-groups { gap: var(--large-gap); }
  .status-pill-group { gap: var(--medium-gap); }
  .status-pill-group-items { display: contents; }
  .status-pill-group + .status-pill-group { padding-top: var(--large-gap); margin-top: 0; }
  /* Plan pills are shared .family-chip elements; the enabled-state label keeps its toggle icon. */
  .status-pill-group-label { flex: 0 0 auto; white-space: nowrap; }
  .status-pill-group .plan-note { max-width: 100%; color: var(--secondary-text-color); order: 2; }
  .status-runtime-pills { margin: 0; }
  .ev-row { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--tile-gap); margin: 0; align-items: start; }
  .ev-node { display: grid; gap: 10px; padding: var(--tile-padding-large); clip-path: none; overflow: visible; }
  .charger-heading { display: flex; align-items: center; gap: var(--large-gap); min-width: 0; }
  /* The disc of a tile (tileStyles), in the size of a main tile. */
  .charger-icon { --family-device-icon-size: 28px; flex: none; }
  .ev-node .charger-icon.on { background: var(--sdc-charging-fill, var(--family-success)); }
  .charger-copy { flex: 1; min-width: 0; }
  /* break-word, never "anywhere": "anywhere" shrinks min-content and wraps one letter per line. */
  .charger-name { overflow-wrap: break-word; color: var(--secondary-text-color); font-size: 12px; line-height: 1.35; }
  .vehicle-name { margin: 1px 0 2px; font-size: 17px; line-height: 1.3; font-weight: 600; overflow-wrap: break-word; }
  .charger-status { overflow-wrap: break-word; color: var(--secondary-text-color); font-size: 12px; line-height: 1.5; }
  .tone-charging .charger-status, .tone-complete .charger-status { color: var(--family-success-text); }
  .tone-error .charger-status { color: var(--family-error-text); }
  .tone-unavailable .charger-status { color: var(--family-unavailable); }
  .charger-totals { min-width: 0; text-align: right; flex: 0 0 auto; }
  /* Charging history (0.10.0): totals, one selector for the car, and one block per charge: a
     timeline and a table of its periods with the comparison under the total. */
  .cost-history { display: grid; gap: var(--tile-gap); min-width: 0; container: charger-facts / inline-size; }
  /* The totals are telemetry cells, like the figures of a charger tile. */
  .history-totals { margin: 0; }
  .history-totals dd { margin: 0; white-space: nowrap; }
  .history-totals dd small { font-size: 11px; font-weight: 400; color: var(--secondary-text-color); }
  .history-total-sub { display: block; font-size: 11px; font-weight: 400; line-height: 1.3; color: var(--secondary-text-color); }
  /* The selector: a track with one segment per choice; the chosen one is raised. */
  .history-filter { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 2px; padding: 3px; border-radius: var(--tile-border-radius); background: color-mix(in srgb, var(--primary-text-color) 6%, transparent); }
  .history-filter-option { min-width: 0; min-height: 38px; padding: 0 8px; border: 0; border-radius: calc(var(--tile-border-radius) - 3px); background: none; color: var(--secondary-text-color);
    font: inherit; font-size: 13px; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
  .history-filter-option[aria-pressed="true"] { background: color-mix(in srgb, var(--primary-text-color) 13%, transparent); color: var(--primary-text-color); font-weight: 600;
    box-shadow: 0 1px 3px color-mix(in srgb, #000 28%, transparent); }
  .history-filter-option:focus-visible { outline-offset: -2px; }
  .history-list { display: grid; gap: var(--tile-gap); margin: 0; padding: 0; list-style: none; }
  .history-session { display: grid; gap: 0; padding: var(--tile-padding-large); border-radius: var(--tile-border-radius); background: var(--tile-face); }
  .history-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
  .history-title { display: grid; gap: 2px; min-width: 0; }
  .history-car { font-size: 15px; font-weight: 600; line-height: 1.3; min-width: 0; overflow-wrap: anywhere; }
  .history-when { font-size: 12px; line-height: 1.4; color: var(--secondary-text-color); }
  .history-badge { flex: 0 0 auto; padding: 5px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; line-height: 1.3; white-space: nowrap; font-variant-numeric: tabular-nums;
    color: var(--history-tone, var(--secondary-text-color)); background: color-mix(in srgb, var(--history-tone, var(--primary-text-color)) 14%, transparent); }
  .history-badge[data-tone="neutral"] { font-weight: 500; background: color-mix(in srgb, var(--primary-text-color) 8%, transparent); }
  /* A toned figure is text: the tone is mixed towards the text colour so it reads in both themes. */
  .history-session [data-tone="success"] { --history-tone: color-mix(in srgb, var(--family-success, var(--success-color)) 68%, var(--primary-text-color)); }
  .history-session [data-tone="caution"] { --history-tone: color-mix(in srgb, var(--family-caution, var(--warning-color)) 58%, var(--primary-text-color)); }
  .history-timeline { position: relative; height: 8px; margin-top: 12px; border-radius: 4px; background: color-mix(in srgb, var(--primary-text-color) 8%, transparent); overflow: hidden; }
  .history-timeline b { position: absolute; top: 0; bottom: 0; border-radius: 4px; }
  .history-timeline b, .history-swatch { background: var(--history-part, var(--primary-color)); }
  [data-kind="guaranteed"] { --history-part: var(--family-chart-series-1, var(--primary-color)); }
  [data-kind="extra"] { --history-part: repeating-linear-gradient(135deg, color-mix(in srgb, var(--primary-text-color) 55%, transparent) 0 1px, transparent 1px 4px), color-mix(in srgb, var(--family-chart-series-1, var(--primary-color)) 45%, transparent); }
  [data-kind="schedule"] { --history-part: var(--info-color, #5b8def); }
  [data-kind="force"] { --history-part: var(--family-warning, var(--warning-color, #ff9800)); }
  [data-kind="other"] { --history-part: color-mix(in srgb, var(--primary-text-color) 35%, transparent); }
  .history-range { display: flex; justify-content: space-between; margin-top: 4px; font-size: 11px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
  /* Fixed columns, so the figures of every charge line up down the list. */
  .history-table { width: 100%; margin-top: 10px; border-collapse: collapse; table-layout: fixed; font-size: 13px; line-height: 1.35; font-variant-numeric: tabular-nums; }
  .history-table th, .history-table td { padding: 6px 0 6px 10px; text-align: right; font-weight: 400; white-space: nowrap; vertical-align: top; }
  .history-table th:first-child { padding-inline-start: 0; text-align: left; white-space: normal; }
  .history-table thead th:nth-child(2) { width: 46px; }
  .history-table thead th:nth-child(3) { width: 56px; }
  .history-table thead th:nth-child(4) { width: 78px; }
  .history-table thead th { padding-top: 0; padding-bottom: 5px; font-size: 10px; letter-spacing: .06em; text-transform: uppercase; color: var(--secondary-text-color); }
  .history-table tbody tr, .history-total { border-top: 1px solid var(--family-divider, color-mix(in srgb, var(--primary-text-color) 10%, transparent)); }
  .history-period th { display: grid; grid-template-columns: 10px minmax(0, 1fr); column-gap: 8px; align-items: start; }
  .history-swatch { width: 10px; height: 10px; margin-top: 4px; border-radius: 3px; }
  .history-period-time { white-space: nowrap; }
  .history-period-kind { grid-column: 2; font-size: 11px; line-height: 1.4; color: var(--secondary-text-color); }
  .history-none { color: var(--secondary-text-color); }
  .history-total { border-top-color: color-mix(in srgb, var(--primary-text-color) 24%, transparent); }
  .history-total th, .history-total td { font-weight: 600; }
  .history-baseline th, .history-baseline td { padding-top: 2px; padding-bottom: 2px; color: var(--secondary-text-color); }
  .history-result th, .history-result td { padding-top: 2px; font-weight: 600; color: var(--history-tone, var(--primary-text-color)); }
  .history-note { display: grid; grid-template-columns: 14px minmax(0, 1fr); gap: 8px; margin: 8px 0 0; font-size: 12px; line-height: 1.45; color: var(--secondary-text-color); }
  .history-table + .history-note { margin-top: 10px; }
  .history-note::before { content: "i"; width: 14px; height: 14px; margin-top: 1px; box-sizing: border-box; border: 1px solid currentColor; border-radius: 50%;
    font-size: 9px; font-weight: 700; line-height: 12px; text-align: center; opacity: .8; }
  .cost-history > .cost-note:first-child { margin-top: 0; }
  .cost-note, .cost-record-details { font-size: 12px; color: var(--secondary-text-color); line-height: 1.5; }
  .cost-charger { margin: 10px 0; padding: 0 10px; background: var(--chip-background-color); border-radius: var(--tile-border-radius); }
  .cost-charger > summary { display: flex; align-items: center; gap: 8px; min-height: 48px; font-size: 13px; font-weight: 600; cursor: pointer; }
  .cost-charger-name { min-width: 0; flex: 1; overflow-wrap: anywhere; }
  .cost-charger-count { color: var(--secondary-text-color); white-space: nowrap; font-size: 12px; font-weight: 400; }
  .cost-charger[open] > summary > .cost-disclosure, .cost-record[open] > summary .cost-disclosure { transform: rotate(180deg); }
  .cost-disclosure { transition: transform 160ms ease; }
  .cost-charger ha-icon { --mdc-icon-size: 20px; width: 20px; height: 20px; flex: 0 0 20px; }
  .cost-charger summary, .cost-record summary { list-style: none; }
  .cost-charger summary::-webkit-details-marker { display: none; }
  .cost-record { border-top: var(--sdc-border-faint); }
  .cost-record summary { display: flex; align-items: start; justify-content: space-between; gap: 12px; padding: 12px 0; min-height: 44px; cursor: pointer; }
  .cost-record-copy, .cost-record-value { display: grid; gap: 5px; min-width: 0; overflow-wrap: anywhere; }
  .cost-record strong { font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; }
  .cost-record small { font-size: 11px; color: var(--secondary-text-color); }
  .cost-record-value { text-align: right; flex-shrink: 0; max-width: 44%; }
  .cost-record-amount { display: flex; align-items: center; justify-content: end; gap: 6px; }
  .cost-record-amount ha-icon { width: 16px; height: 16px; --mdc-icon-size: 16px; flex-basis: 16px; }
  .cost-record-details p { margin: 4px 0 10px; }
  .battery-value { font-size: 28px; font-weight: 600; line-height: 1; letter-spacing: -.045em; font-variant-numeric: tabular-nums; }
  .battery-value span { font-size: 13px; color: var(--secondary-text-color); margin-left: 2px; letter-spacing: 0; }
  /* The bar is the shared levelMeter(); the card only places it. */
  .battery-meter { margin-top: 2px; }
  .charger-message { font-size: 12px; line-height: 1.5; margin: 0; color: var(--secondary-text-color); overflow-wrap: anywhere; }
  /* Under the meter: at most one note or warning line, then the facts. The block is a size
     container, so the facts go to one column in a narrow tile whatever the card width is. */
  .charger-plan { display: grid; gap: 8px; min-width: 0; container: charger-facts / inline-size; }
  .charger-plan-line { margin: 0; font-size: 12px; line-height: 1.5; color: var(--secondary-text-color); overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
  /* A warning line reads in the primary text colour; the shared warning glyph carries the tone. */
  .charger-plan-line[data-tone="warning"] { color: var(--primary-text-color); }
  .plan-tone-icon { --mdc-icon-size: 14px; width: 14px; height: 14px; margin-inline-end: 4px; vertical-align: -2px; color: var(--family-tone, var(--family-warning)); }
  .plan-stats .plan-row[data-tone="success"] .fact-main { color: color-mix(in srgb, var(--family-success, var(--success-color)) 68%, var(--primary-text-color)); }
  .plan-stats .plan-row[data-tone="caution"] .fact-main { color: color-mix(in srgb, var(--family-caution, var(--warning-color)) 58%, var(--primary-text-color)); }
  /* What can be done with this charger: pills side by side, one alone at most half as wide. */
  .charger-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--tile-gap); min-width: 0; }
  .charger-actions .family-action { min-width: 0; padding: 6px 8px; line-height: 1.25; }
  .charger-actions .family-action span:not(.family-pending-indicator) { min-width: 0; text-align: start; }
  /* A charger without a car is one row: its pill ends that row, and moves under it where both do not fit. */
  .compact { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
  .compact .charger-heading { flex: 1 1 150px; }
  .compact .charger-name { font-size: 14px; font-weight: 600; color: var(--primary-text-color); }
  .compact .charger-actions { display: flex; flex: 0 1 auto; max-width: 50%; }
  .compact .charger-actions .family-action { padding-inline: 12px; }
  .compact .charger-message { order: 1; flex: 1 0 100%; }
  .charger-diagnostics { margin: 0; display: grid; gap: 12px; font-size: 13px; line-height: 1.5; }
  .charger-diagnostics div { display: flex; justify-content: space-between; gap: 16px; }
  .charger-diagnostics dt { color: var(--secondary-text-color); }
  .charger-diagnostics dd { margin: 0; text-align: right; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  /* Charger details: short titled sections of the same label/value rows. */
  .details-section + .details-section { margin-top: 16px; padding-top: 14px; border-top: var(--sdc-border-faint); }
  .details-section .intelligent-section-title { margin-bottom: 10px; }
  .details-section .details-note { margin: 0 0 10px; }
  /* A label keeps its line; the value takes the rest and wraps by words. */
  .details-section .charger-diagnostics dt { flex: none; white-space: nowrap; }
  .details-section .charger-diagnostics dd { flex: 1 1 auto; overflow-wrap: break-word; }
  .control-unavailable { display: block; color: var(--secondary-text-color); font-size: 11px; margin-top: 4px; }
  .settings-panel .setting-controls { grid-template-columns: 1fr; }
  .dialog-panel { outline: none; }
  .setting-input, .setting-select { font-size: 16px; min-height: 44px; min-width: 0; }
  .charger-diagnostics dt, .charger-diagnostics dd { min-width: 0; overflow-wrap: anywhere; }
  button:focus-visible, summary:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
  /* On a phone the two tiles stack. minmax(0, …): a long word must wrap, not widen the card. */
  @container charging-overview (max-width: 540px) {
    .ev-row { grid-template-columns: minmax(0, 1fr); }
  }
  @container charging-overview (max-width: 340px) {
    /* The title keeps its words whole beside the mode chip. */
    .overview-head { gap: 8px; }
    .overview-title { overflow-wrap: break-word; }
    .mode-chip .mode-dot { display: none; }
    .charger-heading { gap: 10px; }
    .battery-value { font-size: 25px; }
  }
  /* ---- Plan chart, facts and saving line. Plan periods and the glows under the tiles take the
     WLED state colours (--sdc-led-*, --node-*). */
  /* The plan chart is the shared time-series chart (@bitosome/ha-card-ui) with the price bars
     and colours of the Real Electricity Price card; the card only places it and, in its inline
     style, maps the period tones to the charger's LED colours. */
  .flow-stage > .plan-chart { position: relative; z-index: 1; }
  /* The facts and figures of a charger tile are the shared telemetry cells (icon on the left of the
     label and the value, a faint face of their own). The card adds the second line of a figure. */
  .plan-rows, .plan-stats { margin: 0; }
  .plan-row { min-width: 0; }
  .plan-row dt { white-space: nowrap; }
  .plan-row dd { margin: 0; min-width: 0; font-variant-numeric: tabular-nums; overflow-wrap: break-word; }
  .plan-rows .plan-row dd, .plan-stats .plan-row dd { overflow-wrap: break-word; }
  /* Under the battery bar: what is guaranteed, at the minimum tick, and how far the extra goes,
     at the end of the bar. One line; when they do not fit beside each other, at its two ends. */
  .plan-scale { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; min-height: 18px; margin: -5px 0 0; }
  .plan-scale .plan-row { display: block; flex: 0 0 auto; }
  .plan-scale dt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .plan-scale dd { font-size: 12px; line-height: 18px; color: var(--secondary-text-color); white-space: nowrap; }
  .plan-scale .fact-main { font-weight: 600; color: var(--primary-text-color); }
  .plan-scale .fact-sep { white-space: pre; }
  /* The guaranteed level ends at the minimum tick (it starts there when the tick is in the left half). */
  .plan-scale[data-side="end"] [data-row="guaranteed"] { box-sizing: border-box; width: calc(var(--plan-minimum) * 1%); min-width: max-content; text-align: right; }
  .plan-scale[data-side="start"] [data-row="guaranteed"] { margin-inline-start: calc(var(--plan-minimum) * 1%); }
  /* The extra level is at the end of the bar; when it does not fit beside the other it wraps under it. */
  .plan-scale [data-row="extra"] { margin-inline-start: auto; text-align: right; }
  /* "to 100%": the level is enough here; the hatched part of the bar shows the rest. */
  .plan-scale [data-row="extra"][data-short] :is(.fact-sub, .fact-sep) { display: none; }
  .plan-stats .fact { display: grid; }
  .plan-stats .fact-main { font-weight: inherit; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .plan-stats .fact-main small { font-size: 11px; font-weight: 400; color: var(--secondary-text-color); }
  .plan-stats .fact-sub { order: 1; font-size: 11px; font-weight: 400; line-height: 1.3; color: var(--secondary-text-color); }
  .plan-stats .fact-sep { display: none; }
  /* The mode sheet: each way to charge says what it does. */
  .wizard-option-title { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 8px; }
  .wizard-option-tag { font-size: 10px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--family-accent-text); }
  .wizard-option-description, .wizard-option-detail { display: block; font-size: 12px; font-weight: 400; line-height: 1.45; color: var(--secondary-text-color); white-space: normal; }
  .wizard-option-detail { color: var(--primary-text-color); font-variant-numeric: tabular-nums; }
  /* What happens next is the tile's status line. */
  .plan-next { display: inline; margin: 0; }
  .plan-next .plan-row { display: inline; }
  .plan-next dt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .plan-next dd { display: inline; margin: 0; font: inherit; color: inherit; }
  /* "Charged" (and "Last charge") open that charger's history: the value is the control, with a
     touch-sized hit area that does not make the row taller. */
  .row-history { display: inline-flex; align-items: center; gap: 2px; max-width: 100%; margin: -13px -4px -13px 0; padding: 13px 4px 13px 0; border: 0;
    background: none; color: inherit; font: inherit; font-variant-numeric: inherit; text-align: left; cursor: pointer; }
  .row-history > span { min-width: 0; overflow-wrap: break-word; }
  .row-history ha-icon { flex: none; --mdc-icon-size: 16px; width: 16px; height: 16px; color: var(--secondary-text-color); }
  .row-history:focus-visible { outline-offset: -8px; }
  /* What the plans of both cars save together: a tile of its own under the chargers. */
  .plan-saving { --family-device-value-size: 14px; cursor: default; }
  .plan-saving-value b { font-weight: 600; }
  .plan-saving[data-tone="success"] .plan-saving-value b { color: var(--family-success-text); }
  .plan-saving[data-tone="caution"] .plan-saving-value b { color: var(--family-caution-text); }
  /* One figure alone, and every figure of a narrow tile: the label on the left, the figure at the end. */
  .family-telemetry.icons.single .plan-row { grid-template-columns: auto auto minmax(0, 1fr); column-gap: 8px; min-height: 36px; }
  .family-telemetry.icons.single ha-icon { grid-row: 1; }
  .single .plan-row dd { width: 100%; text-align: right; }
  .plan-stats.single .fact { display: block; }
  .plan-stats.single .fact-sep { display: inline; font-weight: 400; color: var(--secondary-text-color); }
  /* Three figures share a phone's width: a little less padding and gap keeps each on one line. */
  @container charger-facts (max-width: 340px) {
    .family-telemetry.icons:is(.plan-stats, .history-totals) { gap: 4px; }
    .family-telemetry.icons:is(.plan-stats, .history-totals) .family-telemetry-cell { column-gap: 5px; padding-inline: 6px; }
  }
  @container charger-facts (max-width: 310px) {
    .family-telemetry.icons:is(.plan-stats, .history-totals) .family-telemetry-value { font-size: 12px; }
  }
  @container charger-facts (max-width: 290px) {
    /* A narrow tile: one reading to a row, the label on the left and the figure on the right. */
    .family-telemetry.icons:is(.plan-stats, .plan-rows, .history-totals) { grid-template-columns: minmax(0, 1fr); }
    .family-telemetry.icons:is(.plan-stats, .plan-rows, .history-totals) .family-telemetry-cell { grid-template-columns: auto auto minmax(0, 1fr); column-gap: 8px; min-height: 36px; padding-inline: 8px; }
    .family-telemetry.icons:is(.plan-stats, .plan-rows, .history-totals) ha-icon { grid-row: 1; }
    :is(.plan-stats, .plan-rows, .history-totals) dd { width: 100%; text-align: right; }
    /* The periods of a charge and their figures do not run into each other. */
    .history-table th, .history-table td { padding-inline-start: 6px; }
    .history-table thead th { letter-spacing: 0; }
    .history-table thead th:nth-child(2) { width: 36px; }
    .history-table thead th:nth-child(3) { width: 44px; }
    .history-table thead th:nth-child(4) { width: 62px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .glow-under, .glow-overlay { animation: none !important; }
    *, *::before, *::after { transition: none !important; }
  }
`;
