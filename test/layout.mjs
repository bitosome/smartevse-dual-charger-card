// Browser layout checks (card 0.6.0: one layout — plan chart, charger tiles with labelled facts). Not part of `npm test`: they need
// Playwright with a Chromium build, which this repository does not install.
//   npm run build && npm run test:layout
// Optional environment:
//   PLAYWRIGHT_MODULE      absolute path of a Playwright entry file when `playwright` is not
//                          resolvable from here (e.g. a global install's index.mjs)
//   PLAYWRIGHT_EXECUTABLE  browser executable to launch
//   LAYOUT_BROWSER         "webkit" to run in WebKit instead of Chromium
//   LAYOUT_SCREENSHOT_DIR  save one screenshot per state, width and theme into this directory
// The page is preview/index.html with mock state, served from 127.0.0.1. Nothing else is contacted.
import http from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

let chromium;
for (const specifier of ['playwright', process.env.PLAYWRIGHT_MODULE]) {
  if (!specifier || chromium) continue;
  try {
    const module = await import(specifier);
    const engine = process.env.LAYOUT_BROWSER === 'webkit' ? 'webkit' : 'chromium';
    chromium = module[engine] ?? module.default?.[engine];
  } catch {
    // Try the next source.
  }
}
if (!chromium) {
  console.log('SKIP: Playwright cannot be imported, so the browser layout checks did not run.');
  console.log('      Install it (npm i --no-save playwright && npx playwright install chromium) or set PLAYWRIGHT_MODULE.');
  process.exit(0);
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
    const file = path.resolve(root, `.${pathname}`);
    if (file !== root && !file.startsWith(root + path.sep)) throw new Error('outside the repository');
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end('not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

let browser;
try {
  browser = await chromium.launch(process.env.PLAYWRIGHT_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE } : {});
} catch (error) {
  console.log(`SKIP: the browser could not be started (${String(error?.message || error).split('\n')[0]}).`);
  server.close();
  process.exit(0);
}

// Phones, and the 500 px column of a desktop dashboard.
const WIDTHS = [320, 360, 374, 390, 500];
const THEMES = ['dark', 'light'];
const LONG_NAME = 'Supercalifragilisticexpialidocious123'; // 37 characters, no break opportunity
// Each state starts from the preview's "intelligent" scenario (two cars, a planned night) and
// edits the mock state in the page. `ctx` = { attrs, plan, states, hour, now, locale }.
const STATES = {
  // Two cars, both planned (integration 0.0.17.0): the XC40 goes on to its car limit, the EX30
  // some way above its minimum before its ready-by.
  'two-cars': () => {},
  // The owner's morning: the XC40 is at its car limit, the EX30 reached its minimum and charges on
  // until its ready-by. Its glow is lit right above the totals row.
  'above-minimum-charging': (ctx) => {
    Object.assign(ctx.attrs, { smartevse_2_state: 'Charging', smartevse_2_charge_current: 16, active_smartevse_raw: 'smartevse_2',
      charge_allowed: true, charge_reason: 'intelligent_top_up', smartevse_1_battery: '90%', smartevse_2_battery: '70%' });
    Object.assign(ctx.plan, { status: 'reached', next_charge: null });
    ctx.plan.top_up.waits_until = null;
    Object.assign(ctx.plan.chargers.smartevse_1, { status: 'reached', soc: 90, minimum: 90, target: 90, car_limit: 90, need_kwh: 0, blocks: [],
      top_up: false, extra_soc: null, projected_soc: 90, planned_kwh: 0, planned_cost: 0 });
    ctx.attrs.charging_costs.chargers.smartevse_1.session = { ...ctx.attrs.charging_costs.chargers.smartevse_1.session, status: 'active', energy_kwh: 29.4, priced_kwh: 29.4, cost: 7.57 };
    ctx.attrs.charging_costs.chargers.smartevse_2.session = { ...ctx.attrs.charging_costs.chargers.smartevse_1.session, id: 'ex30', vehicle: 'Volvo EX30', energy_kwh: 4.1, priced_kwh: 4.1, cost: 0.92 };
    Object.assign(ctx.plan.totals, { cost: 9.6, saving: 7.41 });
    Object.assign(ctx.plan.chargers.smartevse_2, { status: 'reached', soc: 70, minimum: 70, target: 70, car_limit: 100, need_kwh: 0, projected_soc: 70,
      top_up: true, extra_soc: 77, extra_waits_until: null, queue_after: null, planned_kwh: 4.6, planned_cost: 1.11,
      blocks: [{ start: new Date(ctx.now - ctx.hour / 4).toISOString(), end: new Date(ctx.now + ctx.hour / 2).toISOString(), top_up: true }] });
  },
  // A long Extra value in a narrow tile: the plan stops short of the car limit.
  'extra-short-of-limit': (ctx) => {
    Object.assign(ctx.plan.chargers.smartevse_1, { car_limit: 100, extra_soc: 86 });
  },
  'one-car': (ctx) => {
    ctx.attrs.smartevse_2_plug_state = 'Disconnected';
    ctx.attrs.smartevse_2_state = 'Disconnected';
    delete ctx.plan.chargers.smartevse_2;
    ctx.plan.connected_count = 1;
  },
  // The cars have left: the chart keeps the prices and what each charger charged in the night.
  'no-car': (ctx) => {
    for (const key of ['smartevse_1', 'smartevse_2']) {
      ctx.attrs[`${key}_plug_state`] = 'Disconnected';
      ctx.attrs[`${key}_state`] = 'Disconnected';
    }
    Object.assign(ctx.plan, { chargers: {}, status: 'no_ev', next_charge: null, connected_count: 0 });
    ctx.attrs.charge_reason = 'intelligent_waiting_for_connected_ev';
  },
  charging: (ctx) => {
    Object.assign(ctx.attrs, { smartevse_1_state: 'Charging', smartevse_1_charge_current: 16, active_smartevse_raw: 'smartevse_1',
      charge_allowed: true, charge_reason: 'intelligent_charging' });
    ctx.plan.status = 'charging';
    ctx.plan.chargers.smartevse_1.status = 'charging';
    ctx.plan.chargers.smartevse_1.blocks[0] = { start: new Date(ctx.now - ctx.hour / 2).toISOString(), end: new Date(ctx.now + ctx.hour).toISOString(), top_up: false };
  },
  'at-risk': (ctx) => {
    ctx.plan.status = 'at_risk';
    Object.assign(ctx.plan.chargers.smartevse_2, { status: 'at_risk', feasible: false, projected_soc: 74 });
  },
  // Every period tone at once: the longest legend and readout the chart can show.
  'charging-at-risk': (ctx) => {
    Object.assign(ctx.attrs, { smartevse_1_state: 'Charging', smartevse_1_charge_current: 16, active_smartevse_raw: 'smartevse_1',
      charge_allowed: true, charge_reason: 'intelligent_charging' });
    ctx.plan.status = 'at_risk';
    ctx.plan.chargers.smartevse_1.status = 'charging';
    ctx.plan.chargers.smartevse_1.blocks[0] = { start: new Date(ctx.now - ctx.hour / 2).toISOString(), end: new Date(ctx.now + ctx.hour).toISOString(), top_up: false };
    Object.assign(ctx.plan.chargers.smartevse_2, { status: 'at_risk', feasible: false, projected_soc: 74 });
  },
  'both-ready': (ctx) => {
    for (const key of ['smartevse_1', 'smartevse_2']) {
      Object.assign(ctx.plan.chargers[key], { status: 'reached', soc: 82, blocks: [], need_kwh: 0, top_up: false, extra_soc: null });
      ctx.attrs[`${key}_battery`] = '82%';
    }
    Object.assign(ctx.plan, { status: 'reached', next_charge: null });
    ctx.attrs.charge_reason = 'intelligent_targets_reached';
  },
  'charger-error': (ctx) => {
    ctx.attrs.smartevse_2_error = 'Residual current monitor tripped, check the cable';
  },
  unreachable: (ctx) => {
    ctx.attrs.smartevse_2_available = false;
  },
  unidentified: (ctx) => {
    ctx.attrs.smartevse_2_connected_ev = 'unknown';
    ctx.attrs.smartevse_2_battery = 'n/a';
    Object.assign(ctx.plan.chargers.smartevse_2, { vehicle: null, vehicle_name: '', settings_key: 'other', soc: null, estimated: true, status: 'planned' });
  },
  'long-name': (ctx, longName) => {
    ctx.attrs.smartevse_1_connected_ev = longName;
    ctx.plan.chargers.smartevse_1.vehicle_name = longName;
    ctx.plan.vehicles.vehicle_1.name = longName;
  },
  'force-override': (ctx) => {
    ctx.states['switch.smartevse_dual_charger_force_charge'].state = 'on';
    ctx.plan.overridden_by = 'force';
    Object.assign(ctx.attrs, { charge_allowed: true, charge_reason: 'force_charge' });
  },
  // Integration 0.0.10.0: charging above the minimum only under a learned price.
  'learned-0-0-10': (ctx) => {
    ctx.plan.top_up = { enabled: true, price: 0.26, source: 'learned' };
    for (const charger of Object.values(ctx.plan.chargers)) delete charger.extra_waits_until;
    Object.assign(ctx.plan.chargers.smartevse_1, { car_limit: 100, extra_soc: 92 });
  },
  // Integration 0.0.9.x: a top-up switch and price, no learned limit and no extra_soc.
  'legacy-0-0-9': (ctx) => {
    const topUp = 'switch.smartevse_dual_charger_intelligent_top_up';
    const topUpPrice = 'number.smartevse_dual_charger_intelligent_top_up_price';
    ctx.states[topUp] = { state: 'on', attributes: {} };
    ctx.states[topUpPrice] = { state: '0.200', attributes: { min: -1, max: 5, step: 0.001, unit_of_measurement: 'EUR/kWh' } };
    Object.assign(ctx.plan.entities, { intelligent_top_up: topUp, intelligent_top_up_price: topUpPrice });
    ctx.plan.top_up = { enabled: true, price: 0.2 };
    for (const charger of Object.values(ctx.plan.chargers)) delete charger.extra_soc;
  },
  // No Intelligent charging: the same tiles without a chart; the glow rule is the same.
  'schedule-charging': (ctx) => {
    ctx.states['switch.smartevse_dual_charger_intelligent_charging'].state = 'off';
    ctx.plan.enabled = false;
    ctx.states['switch.smartevse_dual_charger_charge_with_schedule'].state = 'on';
    Object.assign(ctx.attrs, { smartevse_1_state: 'Charging', smartevse_1_charge_current: 16, active_smartevse_raw: 'smartevse_1',
      charge_allowed: true, charge_reason: 'schedule' });
  },
  // Prices at and below zero, in the hourly lists the chart draws and in the plan's slots.
  'negative-prices': (ctx) => {
    const cheap = [0.12, 0.04, 0, -0.03, -0.08, 0.02, 0.15];
    ctx.plan.slots.forEach((slot, index) => { slot.price = cheap[index % 7]; });
    for (const day of ['today', 'tomorrow']) {
      ctx.states[`sensor.real_electricity_price_hourly_prices_${day}`].attributes.hourly_prices.forEach((row, index) => { row.actual_price = cheap[index % 7]; });
    }
  },
  // Tomorrow's prices are not published yet and the plan runs past the listed ones: the
  // hatched band, named in the legend.
  'no-price-yet': (ctx) => {
    const knownUntil = ctx.now + 6 * ctx.hour;
    for (const day of ['today', 'tomorrow']) {
      const list = ctx.states[`sensor.real_electricity_price_hourly_prices_${day}`].attributes;
      list.hourly_prices = list.hourly_prices.filter((row) => Date.parse(row.start_time) < knownUntil);
    }
    for (const slot of ctx.plan.slots) if (Date.parse(slot.start) >= knownUntil) slot.kind = 'forecast';
    ctx.plan.forecast_used = true;
  },
  // Integration 0.0.19.0: the EX30 is skipped until it is unplugged; the XC40 keeps the plan.
  'one-car-skipped': (ctx) => {
    ctx.states['switch.smartevse_dual_charger_smartevse_2_skip_charging'].state = 'on';
    Object.assign(ctx.plan.chargers.smartevse_2, { status: 'excluded', skipped: true, blocks: [], next_start: null, planned_kwh: null,
      planned_cost: null, saving: null, session_cost: null, top_up: false, queue_after: null });
    ctx.plan.order = ['smartevse_1'];
  },
  // Card 0.13.0 with integration 0.0.20.0, owner 2026-12-02: a saving that is not known keeps
  // its figure beside Charged and Planned, with the longest reason.
  'saving-not-known': (ctx) => {
    Object.assign(ctx.attrs, { smartevse_1_state: 'Charging', smartevse_1_charge_current: 16, active_smartevse_raw: 'smartevse_1',
      charge_allowed: true, charge_reason: 'intelligent_charging' });
    ctx.plan.chargers.smartevse_1.status = 'charging';
    ctx.plan.chargers.smartevse_1.blocks[0] = { start: new Date(ctx.now - ctx.hour / 2).toISOString(), end: new Date(ctx.now + ctx.hour).toISOString(), top_up: false };
    Object.assign(ctx.plan.chargers.smartevse_1, { saving: null, saving_unknown: 'incomplete' });
    Object.assign(ctx.plan.chargers.smartevse_2, { saving: null, saving_unknown: 'mixed' });
    ctx.plan.totals.saving = null;
  },
  'twelve-hour': (ctx) => {
    ctx.locale.language = 'en-US';
    ctx.locale.time_format = '12';
  },
};

// Glows stay beneath every tile (card style guide, "Surfaces and glow"): with the glows switched
// off, the inside of every foreground surface and every piece of text must paint exactly as with
// them on. The halo may only show in the gaps between surfaces. This compares real pixels, not
// CSS: a `position: absolute; z-index: 0` glow paints above any neighbour that is not a positioned
// foreground surface, and shows through one that is not opaque (the 0.5.x totals row was both).
const GLOW_WIDTHS = new Set([320, 390]);
const GLOW_STATES = new Set(['two-cars', 'above-minimum-charging', 'one-car', 'no-car', 'charging', 'charging-at-risk', 'charger-error',
  'both-ready', 'force-override', 'schedule-charging']);
const SURFACES = '.status-hero, .ev-node, .plan-saving, .plan-chart, .charging-history-launcher, .family-notice, .family-surface';
async function glowLeaks(page) {
  const prepare = (hideGlows) => page.evaluate(({ hideGlows, selector }) => {
    const shadow = document.querySelector('smartevse-flow-card').shadowRoot;
    shadow.getElementById('layout-test-glow')?.remove();
    const style = document.createElement('style');
    style.id = 'layout-test-glow';
    // Frozen, so both pictures show the same frame of every ring, period and glow.
    style.textContent = `*, *::before, *::after { animation: none !important; transition: none !important; }
      ${hideGlows ? '.glow-under { display: none !important; }' : ''}`;
    shadow.appendChild(style);
    const haCard = shadow.querySelector('ha-card');
    const card = haCard.getBoundingClientRect();
    const lit = (glow) => { const css = getComputedStyle(glow); return css.display !== 'none' && css.opacity !== '0' && css.boxShadow !== 'none'; };
    const areas = [];
    for (const element of shadow.querySelectorAll(selector)) {
      const rect = element.getBoundingClientRect();
      // The corners outside a rounded surface are a gap: stay inside the rounding.
      const radius = Math.max(...getComputedStyle(element).borderRadius.split(/[\s/]+/).map((value) => Number.parseFloat(value) || 0));
      const inset = Math.ceil(Math.min(radius, rect.width / 2, rect.height / 2) * 0.3) + 2;
      const name = `${element.localName}.${String(element.getAttribute('class') || '').split(/\s+/).slice(0, 2).join('.')}`;
      areas.push({ name, x: rect.left + inset, y: rect.top + inset, width: rect.width - 2 * inset, height: rect.height - 2 * inset });
    }
    const walker = document.createTreeWalker(haCard, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!node.textContent.trim() || !parent || parent.closest('style, .family-visually-hidden, .glow-under')) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        areas.push({ name: `text "${node.textContent.trim().slice(0, 24)}"`, x: rect.left, y: rect.top, width: rect.width, height: rect.height });
      }
    }
    return {
      glows: [...shadow.querySelectorAll('.glow-under')].filter(lit).length,
      surfaces: shadow.querySelectorAll(selector).length,
      clip: { x: card.left, y: card.top, width: card.width, height: card.height },
      areas: areas.filter((area) => area.width > 2 && area.height > 2),
    };
  }, { hideGlows, selector: SURFACES });
  const on = await prepare(false);
  const withGlow = await page.screenshot({ clip: on.clip });
  const off = await prepare(true);
  const withoutGlow = await page.screenshot({ clip: off.clip });
  await page.evaluate(() => document.querySelector('smartevse-flow-card').shadowRoot.getElementById('layout-test-glow')?.remove());
  if (JSON.stringify(on.areas) !== JSON.stringify(off.areas)) {
    return { problems: ['the layout changed between the two glow pictures'], glows: on.glows, surfaces: on.surfaces };
  }
  // Decoded and compared in the page (no image library here).
  const problems = await page.evaluate(async ({ a, b, clip, areas }) => {
    const decode = async (base64) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob());
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(bitmap, 0, 0);
      return { data: context.getImageData(0, 0, bitmap.width, bitmap.height).data, width: bitmap.width, height: bitmap.height };
    };
    const [one, two] = await Promise.all([decode(a), decode(b)]);
    if (one.width !== two.width || one.height !== two.height) return ['the two glow pictures differ in size'];
    const scale = one.width / clip.width;
    const found = new Map();
    for (const area of areas) {
      const x0 = Math.max(0, Math.ceil((area.x - clip.x) * scale));
      const y0 = Math.max(0, Math.ceil((area.y - clip.y) * scale));
      const x1 = Math.min(one.width, Math.floor((area.x + area.width - clip.x) * scale));
      const y1 = Math.min(one.height, Math.floor((area.y + area.height - clip.y) * scale));
      let changed = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const at = (y * one.width + x) * 4;
          if (Math.abs(one.data[at] - two.data[at]) > 1 || Math.abs(one.data[at + 1] - two.data[at + 1]) > 1
            || Math.abs(one.data[at + 2] - two.data[at + 2]) > 1) changed++;
        }
      }
      if (changed) found.set(area.name, (found.get(area.name) || 0) + changed);
    }
    return [...found].map(([name, pixels]) => `a glow paints over ${name} (${pixels} px)`);
  }, { a: withGlow.toString('base64'), b: withoutGlow.toString('base64'), clip: on.clip, areas: on.areas });
  return { problems, glows: on.glows, surfaces: on.surfaces };
}

const failures = [];
let checks = 0;
let glowChecks = 0;
const page = await browser.newPage({ viewport: { width: 1100, height: 1500 }, deviceScaleFactor: 2 });
const notes = new Set();
page.on('pageerror', (error) => {
  // WebKit reports this benign notice as an error when the shared chart re-measures its width in
  // the frame it was first drawn in. It is noted, not counted.
  if (/ResizeObserver loop/.test(error.message)) { notes.add(error.message); return; }
  console.log(`FAIL: page error — ${error.message}`);
  failures.push(`page error: ${error.message}`);
});
const screenshotDir = process.env.LAYOUT_SCREENSHOT_DIR;
if (screenshotDir) await mkdir(screenshotDir, { recursive: true });

for (const theme of THEMES) {
  await page.goto(`${origin}/preview/index.html?theme=${theme}`);
  await page.waitForFunction(() => customElements.get('smartevse-flow-card'));
  for (const width of WIDTHS) {
    for (const [name, mutate] of Object.entries(STATES)) {
      const result = await page.evaluate(async ({ width, mutateSource, longName }) => {
        const settle = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const frame = document.getElementById('frame');
        frame.style.transition = 'none';
        frame.style.width = `${width}px`;
        // eslint-disable-next-line no-undef
        resetScenario('intelligent');
        const card = document.querySelector('smartevse-flow-card');
        await card.updateComplete;
        const hass = card._hass;
        const controller = Object.keys(hass.states).find((id) => hass.states[id]?.attributes?.intelligent);
        const attrs = hass.states[controller].attributes;
        const locale = { ...(hass.locale || {}) };
        // eslint-disable-next-line no-new-func
        new Function('ctx', 'longName', `(${mutateSource})(ctx, longName)`)(
          { attrs, plan: attrs.intelligent, states: hass.states, hour: 3600000, now: Date.now(), locale, card }, longName);
        card._lastRenderKey = '';
        card.hass = { ...hass, locale };
        await card.updateComplete;
        await settle();
        await card.updateComplete;
        await settle();

        const shadow = card.shadowRoot;
        const haCard = shadow.querySelector('ha-card');
        const cardRect = haCard.getBoundingClientRect();
        const problems = [];
        const intelligentOn = attrs.intelligent?.enabled !== false;
        const inside = (inner, outer, slack = 1) => inner.left >= outer.left - slack && inner.right <= outer.right + slack &&
          inner.top >= outer.top - slack && inner.bottom <= outer.bottom + slack;
        const describe = (node) => `${node.parentElement?.getAttribute('class') || node.parentElement?.localName}: "${node.textContent.trim().slice(0, 40)}"`;
        // 1. No text leaves its tile, the chart frame or the card.
        const walker = document.createTreeWalker(haCard, NodeFilter.SHOW_TEXT);
        let texts = 0;
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const parent = node.parentElement;
          if (!node.textContent.trim() || !parent || parent.closest('style, .family-visually-hidden')) continue;
          const svgText = parent.closest('text');
          // The period line under the chart cuts text that does not fit with an ellipsis.
          const clipped = parent.closest('.family-chart-periods');
          let rect;
          if (svgText) rect = svgText.getBoundingClientRect();
          else if (clipped) rect = clipped.getBoundingClientRect();
          else {
            const range = document.createRange();
            range.selectNodeContents(node);
            rect = range.getBoundingClientRect();
          }
          if (!rect.width || !rect.height) continue;
          texts++;
          if (!inside(rect, cardRect)) problems.push(`text leaves the card — ${describe(node)}`);
          const box = parent.closest('.ev-node, .family-chart-frame, .status-hero, .plan-saving');
          if (box && !inside(rect, box.getBoundingClientRect())) problems.push(`text leaves its tile — ${describe(node)}`);
        }
        if (!texts) problems.push('no visible text was found');
        // 2. The 0.4.0 bug: a narrow element that wraps its text one or two letters per line.
        for (const element of shadow.querySelectorAll('.ev-node, .ev-node *')) {
          const own = [...element.childNodes].filter((child) => child.nodeType === Node.TEXT_NODE && child.textContent.trim());
          const text = own.map((child) => child.textContent.trim()).join(' ');
          if (text.length <= 3 || element.closest('svg')) continue;
          const tops = new Set();
          for (const child of own) {
            const range = document.createRange();
            range.selectNodeContents(child);
            for (const line of range.getClientRects()) tops.add(Math.round(line.top));
          }
          const elementWidth = element.getBoundingClientRect().width;
          if (elementWidth < 40 && tops.size > 3) problems.push(`"${text.slice(0, 30)}" is ${Math.round(elementWidth)}px wide on ${tops.size} lines`);
        }
        // 2b. Plan rows: the label stays on one line; the value never breaks inside a word.
        const linesOf = (node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          return new Set([...range.getClientRects()].map((line) => Math.round(line.bottom))).size;
        };
        for (const row of shadow.querySelectorAll('.plan-rows .plan-row')) {
          const label = row.querySelector('dt');
          const value = row.querySelector('dd');
          if (label.getClientRects().length !== 1 || label.getBoundingClientRect().height > 22) problems.push(`row label "${label.textContent}" wraps`);
          const lines = linesOf(value);
          const words = value.textContent.trim().split(/\s+/).length;
          if (lines > words) problems.push(`row value "${value.textContent}" breaks inside a word (${lines} lines)`);
          if (lines > 3) problems.push(`row value "${value.textContent}" takes ${lines} lines`);
        }
        // 2c. The figures (0.8.0): the same cells in the same order in every tile, a one-line label,
        // a figure that is never cut or wrapped, and at most two lines under it.
        for (const stats of shadow.querySelectorAll('.plan-stats')) {
          for (const row of stats.querySelectorAll('.plan-row')) {
            const label = row.querySelector('dt');
            if (linesOf(label) !== 1) problems.push(`figure label "${label.textContent}" wraps`);
            const main = row.querySelector('.fact-main');
            if (!main) { problems.push(`figure "${row.textContent.trim()}" has no main part`); continue; }
            if (main.scrollWidth > main.clientWidth + 1) problems.push(`figure "${main.textContent}" is cut (${main.scrollWidth}px in ${main.clientWidth}px)`);
            if (main.getBoundingClientRect().height > 24) problems.push(`figure "${main.textContent}" wraps`);
            const sub = row.querySelector('.fact-sub');
            if (sub && linesOf(sub) > 2) problems.push(`"${sub.textContent}" under a figure takes ${linesOf(sub)} lines`);
          }
        }
        // 2d. Under the bar: one or two lines, inside the tile, and the two captions never overlap.
        for (const scale of shadow.querySelectorAll('.plan-scale')) {
          const box = scale.getBoundingClientRect();
          if (box.height > 40) problems.push(`the line under the bar is ${Math.round(box.height)}px tall`);
          const captions = [...scale.querySelectorAll('.plan-row dd')].map((node) => node.getBoundingClientRect()).filter((rect) => rect.width > 0);
          for (const rect of captions) {
            if (rect.left < box.left - 1 || rect.right > box.right + 1) problems.push('a caption under the bar leaves the tile');
          }
          if (captions.length === 2) {
            const [a, b] = captions;
            const sameLine = Math.abs(a.top - b.top) < 4;
            if (sameLine && a.right > b.left - 4 && b.right > a.left - 4) problems.push('the captions under the bar overlap');
          }
        }
        // 3. Chart and gauge labels are a constant, readable size, and time labels do not touch.
        const svg = shadow.querySelector('.family-chart-frame svg.family-chart');
        if (svg) {
          const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
          for (const label of svg.querySelectorAll('text')) {
            const size = Number.parseFloat(getComputedStyle(label).fontSize) * scale;
            if (!(size >= 10.5)) problems.push(`chart label "${label.textContent}" is ${size.toFixed(1)}px`);
          }
          // The price chart of the price card: today and tomorrow from midnight, one bar per hour.
          const bars = svg.querySelectorAll('.family-chart-bar[data-series="price"]').length;
          if (!(bars > 12 && bars <= 48)) problems.push(`the chart draws ${bars} price bars`);
          if (shadow.querySelector('.family-chart-frame .family-chart-title')) problems.push('the chart frame has a title');
          // Periods stay inside their lane track.
          for (const lane of svg.querySelectorAll('.family-chart-lane')) {
            const track = lane.querySelector('.family-chart-lane-track').getBoundingClientRect();
            for (const period of lane.querySelectorAll('.family-chart-period')) {
              const box = period.getBoundingClientRect();
              if (box.left < track.left - 1 || box.right > track.right + 1) problems.push('a period leaves its lane');
            }
          }
          const ticks = [...svg.querySelectorAll('.family-chart-time')].map((tick) => tick.getBoundingClientRect()).sort((a, b) => a.left - b.left);
          if (!ticks.length) problems.push('the chart has no time labels');
          ticks.forEach((tick, index) => {
            if (index && tick.left < ticks[index - 1].right + 1) problems.push(`time labels ${index - 1} and ${index} overlap`);
          });
          const legend = shadow.querySelector('.family-chart-legend');
          const legendLines = new Set([...legend.children].map((entry) => Math.round(entry.getBoundingClientRect().top))).size;
          if (legendLines > 2) problems.push(`the chart legend takes ${legendLines} lines`);
          const head = shadow.querySelector('.family-chart-head');
          if (head.getBoundingClientRect().height > 30) problems.push(`the chart head takes ${Math.round(head.getBoundingClientRect().height)}px (more than one line)`);
          // The line under the chart: there with lanes, always one line, so the frame never jumps.
          const periodLine = shadow.querySelector('.family-chart-periods');
          const hasLanes = !!svg.querySelector('.family-chart-lane');
          if (hasLanes !== !!periodLine) problems.push(hasLanes ? 'the period line under the chart is missing' : 'a period line is shown without lanes');
          if (periodLine && !periodLine.textContent.trim()) problems.push('the line under the chart is an empty band');
          if (periodLine && periodLine.getBoundingClientRect().height > 24) problems.push(`the period line is ${Math.round(periodLine.getBoundingClientRect().height)}px tall`);
        } else if (intelligentOn) problems.push('the plan chart is missing');
        if (svg && !intelligentOn) problems.push('a plan chart is shown without Intelligent charging');
        // 4. One layout: the classic tile with its heading, and no layout classes or chooser left.
        if (haCard.className.includes('layout-') || shadow.querySelector('.ev-pod, .session-cost')) problems.push('a removed layout is still rendered');
        if (shadow.querySelectorAll('.ev-node .charger-heading').length !== 2) problems.push('a charger tile has no classic heading');
        // 5. One tile shape (0.15.0): the disc on the left, then the text; no icon on the right but a chevron.
        const box = (node) => node.getBoundingClientRect();
        const round = (node) => Math.abs(box(node).width - box(node).height) < 1 && Number.parseFloat(getComputedStyle(node).borderRadius) >= 50;
        const head = shadow.querySelector('.overview-head.family-header');
        const brand = head?.firstElementChild;
        const chip = head?.lastElementChild;
        if (!brand?.matches('.family-brand') || Math.abs(box(brand).width - 56) > 1) problems.push('the header does not start with the disc of the card');
        else if (box(brand).right > box(head.querySelector('.overview-title')).left) problems.push('the title is not on the right of the disc of the card');
        if (!chip?.matches('.mode-chip') || box(chip).right < box(head).right - 8) problems.push('the mode selector is not at the end of the header');
        const title = head.querySelector('.overview-title');
        if (linesOf(title) > title.textContent.trim().split(/\s+/).length) problems.push('the title of the card breaks inside a word');
        const charging = !!shadow.querySelector('.ev-node-wrap.visual-charging');
        if (brand?.classList.contains('on') !== charging) problems.push(`the disc of the card is ${charging ? 'not lit while a car charges' : 'lit while no car charges'}`);
        for (const node of shadow.querySelectorAll('.ev-node')) {
          const name = node.getAttribute('aria-label');
          const tile = box(node);
          const disc = node.querySelector('.charger-heading > .family-device-disc:first-child');
          if (!disc || !round(disc) || box(disc).right > box(node.querySelector('.charger-copy')).left) problems.push(`${name} has no round disc on the left`);
          if (disc?.classList.contains('on') !== !!node.closest('.visual-charging')) problems.push(`the disc of ${name} does not follow its charging`);
          // At work: the brighter face, only while it charges. A car that waits keeps the resting face under its glow.
          if (node.classList.contains('on') !== !!node.closest('.visual-charging')) problems.push(`the face of ${name} does not follow its charging`);
          if (disc && Math.abs(box(disc).width - (node.classList.contains('compact') ? 36 : 52)) > 1) problems.push(`the disc of ${name} is ${Math.round(box(disc).width)}px wide`);
          const level = node.querySelector('.charger-heading .family-main-value');
          if (level && (Math.abs(tile.right - 12 - box(level).right) > 1 || Number.parseFloat(getComputedStyle(level).fontSize) < 30)) problems.push(`the battery level of ${name} is not at the end of its tile in the size of a main value`);
          // The tile ends where its content ends.
          const bottom = Math.max(...[...node.children].filter((child) => box(child).height > 0).map((child) => box(child).bottom));
          if (tile.bottom - bottom > 14) problems.push(`${name} has an empty band of ${Math.round(tile.bottom - bottom)}px at its bottom`);
          if (node.classList.contains('compact') && !node.querySelector('.charger-message') && tile.height > 84) problems.push(`${name} without a car is ${Math.round(tile.height)}px tall`);
          const pills = [...node.querySelectorAll('.charger-actions > .family-action')];
          if (!pills.length) problems.push(`${name} has no way to its details`);
          for (const pill of pills) {
            const label = pill.textContent.trim();
            if (box(pill).width > (tile.width - 24) / 2 + 1) problems.push(`"${label}" is wider than half of its tile`);
            if (box(pill).height < 43.5) problems.push(`"${label}" is ${Math.round(box(pill).height)}px tall`);
            if (Math.abs(box(pill).top - box(pills[0]).top) > 1) problems.push(`"${label}" is not beside the other action`);
          }
        }
        for (const control of shadow.querySelectorAll('.flow-stage button, .plan-saving, .family-telemetry-cell')) {
          const text = [...control.querySelectorAll('span, strong, dt')].find((child) => child.textContent.trim() && !child.classList.contains('family-visually-hidden'));
          for (const icon of control.querySelectorAll('ha-icon')) {
            if (!/chevron/.test(icon.getAttribute('icon')) && text && box(icon).right > box(text).left + 1) problems.push(`the icon of "${text.textContent.trim().slice(0, 24)}" is not on its left`);
          }
        }
        const history = shadow.querySelector('.charging-history-launcher');
        const historyDisc = history.querySelector('.family-row-disc, .family-device-disc');
        if (!historyDisc || !round(historyDisc) || box(historyDisc).left - box(history).left > 14) problems.push('the history tile has no disc on its left');
        // With a saving of both cars the two are halves of one row; alone the history is a full row.
        const saving = shadow.querySelector('.plan-saving');
        if (saving ? Math.abs(box(saving).width - box(history).width) > 1 || Math.abs(box(saving).top - box(history).top) > 1 : Math.abs(box(history).width - box(shadow.querySelector('.flow-stage')).width) > 1) problems.push('the history tile does not fill its row');
        // The chip names the plan in force; a plan that waits behind it is named under the header, and nothing empty stands there.
        [...shadow.querySelectorAll('.status-pill-group')].forEach((group, index) => {
          if (index ? !box(group.querySelector('.status-pill-group-label')).width : box(group.querySelector('.status-pill-group-label')).width) problems.push('the plans under the header are not named once');
          if (box(group).height > 0 && ![...group.querySelectorAll('.family-chip')].some((node) => box(node).width)) problems.push('an empty line of plans stands under the header');
        });
        // Everything on the stage is one tile gap apart.
        const stage = [...shadow.querySelector('.flow-stage').children].filter((node) => box(node).height > 1);
        stage.slice(1).forEach((node, index) => {
          const gap = box(node).top - box(stage[index]).bottom;
          if (Math.abs(gap - 8) > 1) problems.push(`"${node.className.split(' ')[0]}" is ${Math.round(gap)}px under the part above it`);
        });
        if (Math.abs(cardRect.width - width) > 1) problems.push(`the card is ${cardRect.width}px wide, expected ${width}px`);
        return { problems, texts };
      }, { width, mutateSource: mutate.toString(), longName: LONG_NAME });
      checks++;
      const label = `${name} @ ${width}px ${theme}`;
      if (GLOW_WIDTHS.has(width) && GLOW_STATES.has(name)) {
        const glow = await glowLeaks(page);
        glowChecks++;
        result.problems.push(...glow.problems);
        if (['charging', 'above-minimum-charging'].includes(name) && !glow.glows) result.problems.push('no glow is lit while a car charges (the glow check would prove nothing)');
        if (glow.surfaces < 3) result.problems.push(`only ${glow.surfaces} foreground surfaces were found`);
      }
      console.log(`${result.problems.length ? 'FAIL' : 'PASS'}: ${label}${result.problems.length ? `\n  - ${result.problems.join('\n  - ')}` : ''}`);
      if (result.problems.length) failures.push(label);
      if (screenshotDir) await page.locator('#frame').screenshot({ path: path.join(screenshotDir, `${name}-${width}-${theme}.png`) });
    }
  }
}

// A reader scrolled to the second tile stays there while the tiles are redrawn (0.8.1). WebKit, the
// iPhone app's engine, moved the page up to the chart at every redraw while a car charged; run
// with LAYOUT_BROWSER=webkit to check that engine.
{
  const scrollPage = await browser.newPage({ viewport: { width: 390, height: 700 }, deviceScaleFactor: 1 });
  await scrollPage.goto(`${origin}/preview/index.html?theme=dark`);
  await scrollPage.waitForFunction(() => customElements.get('smartevse-flow-card'));
  const seen = await scrollPage.evaluate(async () => {
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    document.getElementById('frame').style.width = '390px';
    // eslint-disable-next-line no-undef
    resetScenario('intelligent');
    const card = document.querySelector('smartevse-flow-card');
    await card.updateComplete;
    const hass = card._hass;
    const attrs = hass.states[Object.keys(hass.states).find((id) => hass.states[id]?.attributes?.intelligent)].attributes;
    Object.assign(attrs, { smartevse_1_state: 'Charging', smartevse_1_charge_current: 16, active_smartevse_raw: 'smartevse_1', charge_allowed: true });
    card._lastRenderKey = '';
    card.hass = { ...hass };
    await card.updateComplete;
    await wait(200);
    card.shadowRoot.querySelector('.ev-node.smartevse_2').scrollIntoView({ block: 'center' });
    await wait(200);
    const page = document.scrollingElement;
    const tops = [page.scrollTop];
    for (let step = 0; step < 4; step++) {
      attrs.smartevse_1_battery = `${54 + step}%`;
      card.hass = { ...hass };
      await card.updateComplete;
      await wait(120);
      tops.push(page.scrollTop);
    }
    return tops;
  });
  checks++;
  const steady = seen[0] > 300 && seen.every((top) => Math.abs(top - seen[0]) <= 1);
  console.log(`${steady ? 'PASS' : 'FAIL'}: the page stays where it was scrolled to while the tiles are redrawn (${seen.join(', ')})`);
  if (!steady) failures.push('scroll position');
  await scrollPage.close();
}

// Charging history (0.10.0): the selector and the table of periods fit their dialog at every
// phone width, the columns of all charges line up, and no figure is cut or wrapped.
let historyChecks = 0;
// Also with a dear month: an amount of three digits must fit its tile and its column.
// And in a currency without a sign of its own (SEK 166.54, SEK 1,516.54): there only the totals are checked.
for (const [width, dear, currency] of [...WIDTHS.flatMap((width) => [[width, 0], [width, 200]]), ...[320, 374, 390, 402, 430, 500].flatMap((width) => [[width, 50, 'SEK'], [width, 500, 'SEK']])]) {
  const historyPage = await browser.newPage({ viewport: { width: width + 40, height: 900 }, deviceScaleFactor: 1 });
  await historyPage.goto(`${origin}/preview/index.html?theme=dark`);
  await historyPage.waitForFunction(() => customElements.get('smartevse-flow-card'));
  const problems = await historyPage.evaluate(async ({ width, dear, currency }) => {
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    document.getElementById('frame').style.width = `${width}px`;
    // eslint-disable-next-line no-undef
    resetScenario('intelligent');
    const card = document.querySelector('smartevse-flow-card');
    await card.updateComplete;
    if (dear) {
      const hass = card._hass;
      const { chargers } = Object.values(hass.states).find((state) => state?.attributes?.charging_costs).attributes.charging_costs;
      for (const record of new Set(Object.values(chargers).flatMap((charger) => charger.history))) {
        if (record.cost !== null) record.cost += dear;
        if (currency) record.currency = currency;
      }
      card._lastRenderKey = '';
      card.hass = { ...hass };
      await card.updateComplete;
    }
    card.shadowRoot.querySelector('.charging-history-launcher').click();
    await card.updateComplete;
    await wait(300);
    const found = [];
    const dialog = card.shadowRoot.querySelector('dialog');
    const body = dialog?.querySelector('.cost-history');
    if (!body) return ['the history did not open'];
    const box = (node) => node.getBoundingClientRect();
    const sessions = [...body.querySelectorAll('.history-session')];
    if (sessions.length < 2) found.push(`only ${sessions.length} charges in the demo data`);
    const filter = body.querySelector('.history-filter');
    const options = [...filter.querySelectorAll('.family-segment')];
    if (new Set(options.map((option) => Math.round(box(option).width))).size !== 1) found.push('the selector segments differ in width');
    if (new Set(options.map((option) => Math.round(box(option).height))).size !== 1 || box(options[0]).height < 44) found.push('the selector segments differ in height or are under 44px');
    if (options.some((option) => option.scrollWidth > option.clientWidth + 1)) found.push('a selector label is cut');
    // The totals of 30 days: tiles with a disc, one figure on one line, inside its tile.
    const totals = [...body.querySelectorAll('.history-totals > .family-device-face')];
    if (totals.some((tile) => getComputedStyle(tile.querySelector('.family-device-value')).fontSize !== '18px')) found.push('a total is not in the size of every other tile');
    // On a phone, and with three digits, the energy and its cost share a row and the charges go under them.
    // Three digits on a small phone: the cost goes under the other two.
    const halves = width < 450 || dear;
    const beside = totals[width === 320 && dear ? 2 : 1];
    if (new Set(totals.map((tile) => Math.round(box(tile).top))).size !== (halves ? 2 : 1) || Math.abs(box(totals[0]).top - box(beside).top) > 1 || (halves && Math.abs(box(totals[0]).width - box(beside).width) > 1)) found.push('the totals are not laid out in halves');
    if (totals.length !== 3 || totals.some((tile) => !tile.querySelector('.family-device-disc ha-icon'))) found.push('the totals are not three tiles with a disc');
    if (Math.abs(Math.max(...totals.map((tile) => box(tile).right)) - box(body).right) > 1) found.push('the totals do not reach the edge of the page');
    for (const tile of totals) {
      const value = tile.querySelector('.family-device-value');
      const text = document.createRange();
      text.selectNodeContents(value);
      if (text.getBoundingClientRect().right > box(tile).right - 4 || text.getBoundingClientRect().left < box(tile.querySelector('.family-device-disc')).right || box(value).height > 26) found.push(`the total "${value.textContent.trim()}" does not fit its tile`);
    }
    if (currency) return found.filter((problem) => problem.includes('does not fit its tile') || problem.includes('do not reach the edge'));
    for (const node of body.querySelectorAll('*')) if (getComputedStyle(node).textTransform !== 'none') found.push(`"${node.textContent.trim().slice(0, 20)}" is not written as it is ("kWh")`);
    const lefts = new Set();
    for (const session of sessions) {
      const inner = box(session);
      for (const cell of session.querySelectorAll('.history-table th, .history-table td, .history-badge, .history-head > *')) {
        const rect = box(cell);
        if (rect.right > inner.right - 12 || rect.left < inner.left + 12) found.push(`"${cell.textContent.trim().slice(0, 24)}" leaves its charge`);
      }
      for (const cell of session.querySelectorAll('.history-table td')) {
        if (cell.scrollWidth > cell.clientWidth + 1) found.push(`the figure "${cell.textContent.trim()}" is wider than its column`);
        if (box(cell).height > 44 && !cell.closest('.history-period')) found.push(`the figure "${cell.textContent.trim()}" wraps`);
      }
      for (const time of session.querySelectorAll('.history-period-time')) if (box(time).height > 24) found.push(`the period "${time.textContent}" wraps`);
      lefts.add([...session.querySelectorAll('.history-table thead th')].map((cell) => Math.round(box(cell).right - inner.left)).join(','));
    }
    if (lefts.size !== 1) found.push('the columns of the charges do not line up');
    if (dialog.querySelector('.family-dialog-body')?.scrollWidth > dialog.querySelector('.family-dialog-body')?.clientWidth + 1) found.push('the history scrolls sideways');
    if (dear && !/\d{3}[.,]\d\d/.test(totals[1]?.textContent)) found.push('the dear month was not set');
    return [...new Set(found)];
  }, { width, dear, currency });
  checks++;
  historyChecks++;
  console.log(`${problems.length ? 'FAIL' : 'PASS'}: charging history${dear ? ' of a dear month' : ''}${currency ? ` in ${currency}` : ''} @ ${width}px${problems.length ? `: ${problems.join('; ')}` : ''}`);
  if (problems.length) failures.push(`history ${width}`);
  await historyPage.close();
}

// The dialog pages (0.15.0): every row that opens a page or is a switch starts with its disc, what
// is at its end is a chevron or the switch, all at one right edge 12 px from the end of the tile;
// tiles are one tile gap apart, every control is 44 px, and nothing is cut or scrolls sideways.
const plan = (...steps) => ['.mode-chip', ...steps];
const PAGES = {
  'charging plan': plan(),
  schedule: plan('[data-action="choose-force-mode"][data-mode="schedule"]', '[data-action="toggle-schedule-price"]'),
  'force charge': plan('[data-action="choose-force-mode"][data-mode="now"]', '[data-action="toggle-force-now-timer"]', '[data-action="toggle-force-now-price"]'),
  intelligent: plan('[data-action="choose-force-mode"][data-mode="intelligent"]'),
  settings: plan('[data-action="open-settings"]'),
  'charge policy': plan('[data-action="open-settings"]', '[data-action="open-submenu"]'),
  'duty cycle': plan('[data-action="open-settings"]', '[data-action="edit"]'),
  'charger details': ['.ev-node.smartevse_1 [data-action="open-charger-details"]'],
  'charging history': ['.charging-history-launcher'],
};
let pageChecks = 0;
for (const width of [320, 374, 500]) {
  const dialogPage = await browser.newPage({ viewport: { width: width === 500 ? 1100 : width, height: 844 }, deviceScaleFactor: 1 });
  await dialogPage.goto(`${origin}/preview/index.html?theme=dark`);
  await dialogPage.waitForFunction(() => customElements.get('smartevse-flow-card'));
  for (const [name, steps] of Object.entries(PAGES)) {
    const problems = await dialogPage.evaluate(async (steps) => {
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      // eslint-disable-next-line no-undef
      resetScenario('intelligent');
      const card = document.querySelector('smartevse-flow-card');
      await card.updateComplete;
      for (const step of steps) {
        const target = card.shadowRoot.querySelector(step);
        if (!target) return [`${step} is missing`];
        target.click();
        await card.updateComplete;
        await wait(200);
      }
      const found = [];
      const body = card.shadowRoot.querySelector('dialog .family-dialog-body');
      if (!body) return ['the page did not open'];
      const box = (node) => node.getBoundingClientRect();
      const shown = (node) => box(node).height > 1;
      const content = body.querySelector('.dialog-content, .cost-history');
      for (const row of body.querySelectorAll('.family-row')) {
        const label = row.querySelector('strong')?.textContent.trim();
        if (box(row).height < 44) found.push(`"${label}" is ${Math.round(box(row).height)}px tall`);
        const disc = row.firstElementChild;
        if (!disc.matches('.family-row-disc') || Math.abs(box(disc).width - box(disc).height) > 1 || Math.abs(box(disc).left - box(row).left - 12) > 1) found.push(`"${label}" does not start with its disc`);
        // Beside a switch of its own the chevron follows the name; everywhere else it ends the row.
        if (row.matches('.wizard-option-main')) continue;
        if (!row.lastElementChild.matches(row.getAttribute('role') === 'switch' ? '.family-switch' : '.family-row-next')) found.push(`"${label}" does not end with a chevron or its switch`);
      }
      // A choice out of a list is a tile with its disc: two to a row, the chosen one lit.
      const policies = [...body.querySelectorAll('.modal-option')];
      for (const option of policies) {
        const label = option.textContent.trim();
        const disc = option.querySelector('.family-device-disc');
        if (box(disc).right > box(option.querySelector('.family-device-name')).left || !disc.querySelector('ha-icon')) found.push(`"${label}" has no disc on its left`);
        if (disc.classList.contains('on') !== (option.getAttribute('aria-pressed') === 'true')) found.push(`the disc of "${label}" does not follow the choice`);
        if (Math.abs(box(option).width - (box(content).width - 8) / 2) > 1 || Math.abs(box(option).height - box(policies[0]).height) > 1) found.push(`"${label}" is not half of its row`);
      }
      for (const option of body.querySelectorAll('.wizard-option')) {
        const [open, toggle] = option.children;
        const label = toggle.getAttribute('aria-label');
        const chevron = option.querySelector('.family-row-next');
        const name = document.createRange();
        name.selectNodeContents(chevron.previousSibling);
        if (option.querySelectorAll('.family-row-next').length !== 1 || !chevron.closest('.wizard-option-title') || box(chevron).left - name.getBoundingClientRect().right > 8 ||
          Math.abs((box(chevron).top + box(chevron).bottom) / 2 - (name.getBoundingClientRect().top + name.getBoundingClientRect().bottom) / 2) > 3) found.push(`the chevron of "${label}" does not follow its name`);
        if (toggle.getAttribute('role') !== 'switch' || !open.textContent.includes(label)) found.push(`"${label}" has no switch of its name`);
        for (const target of [open, toggle]) if (box(target).height < 44 || box(target).width < 44) found.push(`a target of "${label}" is ${Math.round(box(target).width)} x ${Math.round(box(target).height)}px`);
        if (box(open).right > box(toggle).left + 0.5 || box(toggle.firstElementChild).left - Math.max(...[...open.querySelectorAll('strong, small')].map((node) => box(node).right)) < 11) found.push(`the words of "${label}" run up to its switch`);
      }
      // One right edge: what ends a row of a tile ends 12 px from the end of the tile.
      for (const end of body.querySelectorAll('.family-switch, .family-row > .family-row-next:last-child, .family-fact-value, .history-table, .family-unit-field, .dialog-content > .family-group > .family-input')) {
        const tile = end.closest('.family-surface');
        if (shown(end) && Math.abs(box(tile).right - 12 - box(end).right) > 1) found.push(`${end.className} "${tile.textContent.trim().slice(0, 18)}" ends ${Math.round(box(tile).right - box(end).right)}px from the edge`);
      }
      // One tile gap between all tiles of the page, and between a page's notes and its tiles.
      const parts = [...content.children].flatMap((node) => node.matches('.intelligent-plan, .intelligent-settings, .history-list') ? [...node.children] : [node]).filter(shown);
      parts.slice(1).forEach((node, index) => {
        const gap = box(node).top - box(parts[index]).bottom;
        if (box(node).left <= box(parts[index]).left + 1 && Math.abs(gap - 8) > 1) found.push(`"${node.textContent.trim().slice(0, 18)}" is ${Math.round(gap)}px under the part above it`);
      });
      for (const control of card.shadowRoot.querySelectorAll('dialog :is(button, input)')) if (shown(control) && box(control).height < 43.5) found.push(`"${control.getAttribute('aria-label') || control.textContent.trim()}" is ${Math.round(box(control).height)}px tall`);
      for (const input of body.querySelectorAll('input')) if (!input.matches('.family-input') || Number.parseFloat(getComputedStyle(input).fontSize) < 16) found.push(`the field "${input.dataset.entity}" is not the shared field`);
      for (const text of body.querySelectorAll('strong, small, dt, dd, h3, p, td, th, .family-segment-label')) if (shown(text) && text.scrollWidth > text.clientWidth + 1 && getComputedStyle(text).display !== 'inline') found.push(`"${text.textContent.trim().slice(0, 24)}" is cut`);
      if (body.scrollWidth > body.clientWidth + 1) found.push('the page scrolls sideways');
      return [...new Set(found)];
    }, steps);
    checks++;
    pageChecks++;
    console.log(`${problems.length ? 'FAIL' : 'PASS'}: ${name} page @ ${width}px${problems.length ? `: ${problems.join('; ')}` : ''}`);
    if (problems.length) failures.push(`${name} page ${width}`);
  }
  await dialogPage.close();
}

await browser.close();
server.close();
for (const note of notes) console.log(`NOTE: the page reported "${note}"`);
console.log(failures.length ? `\nLAYOUT TEST FAILED (${failures.length} of ${checks})`
  : `\nLAYOUT TEST OK (${checks - 1 - historyChecks - pageChecks} states, ${glowChecks} of them with the glow paint check, the scroll check, ${historyChecks} checks of the history and ${pageChecks} dialog pages)`);
process.exit(failures.length ? 1 : 0);
