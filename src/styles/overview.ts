/** Overview presentation. Colors/glow/shape are inherited from Space Hub tokens and WLED. */
export const OVERVIEW_CSS = `
  .flow-stage {
    container: charging-overview / inline-size;
    position: relative;
    isolation: isolate;
    display: grid;
    gap: var(--tile-gap);
  }
  /* The shared header: the disc lights in the LED colour while a car charges; the mode chip is at the end. */
  .overview-header { --family-brand-fill: var(--sdc-charging-fill, var(--family-success)); position: relative; display: grid; gap: var(--tile-gap); }
  .mode-chip { position: relative; display: inline-flex; align-items: center; gap: 8px; min-height: 36px; margin: 0; padding: 0 10px 0 12px;
    border: 0; border-radius: 999px; background: color-mix(in srgb, var(--primary-color) 16%, transparent); color: var(--primary-text-color);
    font: inherit; font-size: 13px; font-weight: 600; line-height: 1; cursor: pointer; transition: transform 0.12s ease, filter 0.12s ease; }
  /* A 44 px touch target around the 36 px chip. */
  .mode-chip::after { content: ""; position: absolute; inset: -4px 0; }
  .mode-chip[data-mode="off"] { background: var(--family-tile); color: var(--secondary-text-color); }
  .mode-chip:active { transform: scale(0.99); }
  @media (hover: hover) and (pointer: fine) {
    .mode-chip:hover { filter: brightness(1.05); }
  }
  .mode-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--primary-color); }
  .mode-chip[data-mode="force-charge"] .mode-dot { background: var(--family-warning, var(--warning-color)); }
  .mode-chip[data-mode="off"] .mode-dot { background: var(--secondary-text-color); }
  .mode-chip ha-icon { --mdc-icon-size: 18px; width: 18px; height: 18px; color: var(--secondary-text-color); }
  /* What the tiles do not tell of the mode: its notes and pills, under the header. */
  .status-copy { min-width: 0; }
  .status-copy:not(.family-visually-hidden) { display: grid; gap: 8px; padding: 0 4px 4px; }
  .status-copy[hidden] { display: none; }
  .status-title { margin-bottom: 0; }
  .overview-header.visual-error .status-title { color: var(--family-error-text); }
  .overview-note { margin: 0; color: var(--secondary-text-color); font-size: 13px; line-height: 1.5; }
  .flow-stage > .pending-note { position: relative; z-index: 1; background: var(--family-surface); }
  .status-pill-groups { display: grid; gap: 12px; min-width: 0; }
  .status-pill-group, .status-runtime-pills { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-width: 0; }
  .status-pill-group-items { display: contents; }
  /* The chip in the header names the first plan; the one that waits behind it is named here. */
  .status-pill-group:first-child > .status-pill-group-label,
  .status-pill-group:first-child:not(:has(.status-pill, .plan-note)) { display: none; }
  .status-pill-group .plan-note { max-width: 100%; color: var(--secondary-text-color); order: 2; }
  .ev-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--tile-gap); align-items: start; }
  /* The main tile of a charger: the large disc, the name over the car, and the battery level. */
  .ev-node { display: grid; gap: 10px; min-width: 0; padding: var(--tile-padding-large); }
  .charger-heading { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .charger-icon { flex: none; }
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
  /* Charging history (0.10.0): totals, one choice of car, and one group per charge: a timeline and
     a table of its periods with the comparison under the total. */
  .cost-history { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--tile-gap); min-width: 0; container: charger-facts / inline-size; }
  /* An amount stays on one line: with three digits it takes half of the row at every width. */
  .history-totals .family-device-value { white-space: nowrap; overflow-wrap: normal; }
  .cost-history .history-totals.long > * { grid-column: span 3; }
  .cost-history .history-totals.long > :nth-child(3) { grid-column: 1 / -1; }
  .history-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--tile-gap); margin: 0; padding: 0; list-style: none; }
  .history-head { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; }
  .history-head > .family-control-row { flex: 1 1 170px; }
  .history-badge { flex: none; font-variant-numeric: tabular-nums; }
  /* A toned figure is text: the tone is mixed towards the text colour so it reads in both themes. */
  .history-session [data-tone="success"] { --history-tone: var(--family-success-text); }
  .history-session [data-tone="caution"] { --history-tone: var(--family-caution-text); }
  .history-timeline { position: relative; height: 8px; margin-top: 4px; border-radius: 4px; background: color-mix(in srgb, var(--primary-text-color) 8%, transparent); overflow: hidden; }
  .history-timeline b { position: absolute; top: 0; bottom: 0; border-radius: 4px; }
  .history-timeline b, .history-swatch { background: var(--history-part, var(--primary-color)); }
  [data-kind="guaranteed"] { --history-part: var(--family-chart-series-1, var(--primary-color)); }
  [data-kind="extra"] { --history-part: repeating-linear-gradient(135deg, color-mix(in srgb, var(--primary-text-color) 55%, transparent) 0 1px, transparent 1px 4px), color-mix(in srgb, var(--family-chart-series-1, var(--primary-color)) 45%, transparent); }
  [data-kind="schedule"] { --history-part: var(--info-color, #5b8def); }
  [data-kind="force"] { --history-part: var(--family-warning, var(--warning-color, #ff9800)); }
  [data-kind="other"] { --history-part: color-mix(in srgb, var(--primary-text-color) 35%, transparent); }
  .history-range { display: flex; justify-content: space-between; margin-top: -4px; font-size: 12px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
  /* Fixed columns, so the figures of every charge line up down the list. */
  .history-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 13px; line-height: 1.35; font-variant-numeric: tabular-nums; }
  .history-table th, .history-table td { padding: 6px 0 6px 10px; text-align: right; font-weight: 400; white-space: nowrap; vertical-align: top; }
  .history-table th:first-child { padding-inline-start: 0; text-align: left; white-space: normal; }
  .history-table thead th:nth-child(2) { width: 46px; }
  .history-table thead th:nth-child(3) { width: 56px; }
  .history-table thead th:nth-child(4) { width: 78px; }
  .history-table thead th { padding-top: 0; padding-bottom: 5px; font-size: 12px; color: var(--secondary-text-color); }
  .history-table tbody tr, .history-total { border-top: 1px solid color-mix(in srgb, var(--primary-text-color) 10%, transparent); }
  .history-period th { display: grid; grid-template-columns: 10px minmax(0, 1fr); column-gap: 8px; align-items: start; }
  .history-swatch { width: 10px; height: 10px; margin-top: 4px; border-radius: 3px; }
  .history-period-time { white-space: nowrap; }
  .history-period-kind { grid-column: 2; font-size: 12px; line-height: 1.4; color: var(--secondary-text-color); }
  .history-none { color: var(--secondary-text-color); }
  .history-total { border-top-color: color-mix(in srgb, var(--primary-text-color) 24%, transparent); }
  .history-total th, .history-total td { font-weight: 600; }
  .history-baseline th, .history-baseline td { padding-top: 2px; padding-bottom: 2px; color: var(--secondary-text-color); }
  .history-result th, .history-result td { padding-top: 2px; font-weight: 600; color: var(--history-tone, var(--primary-text-color)); }
  .history-note { display: flex; gap: 8px; }
  .history-note ha-icon { flex: none; width: 16px; height: 16px; --mdc-icon-size: 16px; margin-top: 1px; }
  /* The bar is the shared levelMeter(); the card only places it. */
  .battery-meter { margin-top: 2px; }
  .charger-message { font-size: 12px; line-height: 1.5; margin: 0; color: var(--secondary-text-color); overflow-wrap: anywhere; }
  /* Under the meter: at most one note or warning line, then the facts. The block is a size
     container, so the facts go to one column in a narrow tile whatever the card width is. */
  .charger-plan { display: grid; gap: 8px; min-width: 0; container: charger-facts / inline-size; }
  .charger-plan-line { margin: 0; font-size: 12px; line-height: 1.5; color: var(--secondary-text-color); overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
  /* A warning line reads in the primary text colour; the shared warning glyph carries the tone. */
  .charger-plan-line[data-tone="warning"] { color: var(--primary-text-color); }
  .plan-tone-icon { display: inline-flex; --mdc-icon-size: 14px; width: 14px; height: 14px; margin-inline-end: 4px; vertical-align: -2px; color: var(--family-tone, var(--family-warning)); }
  /* A cell is a second face on the tile, brighter still while the car charges: the tone goes a little further to the text colour. */
  .plan-stats .plan-row[data-tone="success"] .fact-main { color: color-mix(in srgb, var(--family-success-text) 72%, var(--primary-text-color)); }
  .plan-stats .plan-row[data-tone="caution"] .fact-main { color: color-mix(in srgb, var(--family-caution-text) 72%, var(--primary-text-color)); }
  /* What can be done with this charger: pills side by side, one alone at most half as wide. */
  .charger-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--tile-gap); min-width: 0; }
  .charger-actions .family-action { min-width: 0; padding: 6px 8px; line-height: 1.25; }
  .charger-actions .family-action span:not(.family-pending-indicator) { min-width: 0; text-align: start; }
  /* A charger without a car is one row: its pill ends that row, and moves under it where both do not fit. */
  .compact { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
  .compact .charger-heading { flex: 1 1 150px; }
  .compact .charger-name { font-size: 14px; font-weight: 600; color: var(--primary-text-color); }
  .compact .charger-actions { display: flex; flex: 0 1 auto; max-width: 50%; }
  .compact .charger-actions .family-action { padding-inline: 12px; }
  .compact .charger-message { order: 1; flex: 1 0 100%; }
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
    .charger-totals .family-main-value { font-size: 30px; }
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
  /* What happens next is the tile's status line. */
  .plan-next { display: inline; margin: 0; }
  .plan-next .plan-row { display: inline; }
  .plan-next dt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .plan-next dd { display: inline; margin: 0; font: inherit; color: inherit; }
  /* One figure alone, and every figure of a narrow tile: the label on the left, the figure at the end. */
  .family-telemetry.icons.single .plan-row { grid-template-columns: auto auto minmax(0, 1fr); column-gap: 8px; min-height: 36px; }
  .family-telemetry.icons.single ha-icon { grid-row: 1; }
  .single .plan-row dd { width: 100%; text-align: right; }
  .plan-stats.single .fact { display: block; }
  .plan-stats.single .fact-sep { display: inline; font-weight: 400; color: var(--secondary-text-color); }
  /* On a phone the energy and what it cost take half of the row each, and the number of charges goes under them. */
  @container charger-facts (max-width: 421px) {
    .cost-history .history-totals > * { grid-column: span 3; }
    .cost-history .history-totals > :nth-child(3) { grid-column: 1 / -1; }
    /* An amount with a currency code (SEK 165.40), or of four digits, is wider than half a phone. */
    .cost-history .history-totals.longer > :nth-child(2) { order: 1; grid-column: 1 / -1; }
    .cost-history .history-totals.longer > :nth-child(3) { grid-column: span 3; }
  }
  /* A small phone: an amount of three digits has a row of its own under the other two. */
  @container charger-facts (max-width: 325px) {
    .cost-history .history-totals.long > :nth-child(2) { order: 1; grid-column: 1 / -1; }
    .cost-history .history-totals.long > :nth-child(3) { grid-column: span 3; }
  }
  /* Three figures share a phone's width: a little less padding and gap keeps each on one line. */
  @container charger-facts (max-width: 340px) {
    .family-telemetry.icons.plan-stats { gap: 4px; }
    .family-telemetry.icons.plan-stats .family-telemetry-cell { column-gap: 5px; padding-inline: 6px; }
  }
  @container charger-facts (max-width: 310px) {
    .family-telemetry.icons.plan-stats .family-telemetry-value { font-size: 12px; }
  }
  @container charger-facts (max-width: 290px) {
    /* A narrow tile: one reading to a row, the label on the left and the figure on the right. */
    .family-telemetry.icons:is(.plan-stats, .plan-rows) { grid-template-columns: minmax(0, 1fr); }
    .family-telemetry.icons:is(.plan-stats, .plan-rows) .family-telemetry-cell { grid-template-columns: auto auto minmax(0, 1fr); column-gap: 8px; min-height: 36px; padding-inline: 8px; }
    .family-telemetry.icons:is(.plan-stats, .plan-rows) ha-icon { grid-row: 1; }
    :is(.plan-stats, .plan-rows) dd { width: 100%; text-align: right; }
    /* The periods of a charge and their figures do not run into each other. */
    .history-table th, .history-table td { padding-inline-start: 6px; }
    .history-period th { column-gap: 5px; }
    .history-table thead th:nth-child(2) { width: 36px; }
    .history-table thead th:nth-child(3) { width: 44px; }
    .history-table thead th:nth-child(4) { width: 62px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .glow-under, .glow-overlay { animation: none !important; }
    *, *::before, *::after { transition: none !important; }
  }
`;
