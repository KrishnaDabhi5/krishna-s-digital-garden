// Layout check in headless Chrome over the DevTools protocol (no dependencies).
// Reports pages wider than the viewport, words whose pieces sit on different lines,
// console errors (by day and by night) and a mobile menu that won't open or close.
// Usage: npm run preview:static, then node scripts/check-layout.mjs [baseUrl]
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const base = (process.argv[2] ?? "http://localhost:4173").replace(/\/$/, "");
const chrome = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "kd-layout-"));
const port = 9334;
const proc = spawn(chrome, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], {
  stdio: "ignore",
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try {
    target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page");
  } catch {
    /* Chrome is still starting */
  }
}
if (!target) {
  proc.kill();
  throw new Error("Chrome did not start");
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
const consoleErrors = [];
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  } else if (msg.method === "Runtime.consoleAPICalled" && (msg.params.type === "error" || msg.params.type === "warning")) {
    consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 200));
  } else if (msg.method === "Runtime.exceptionThrown") {
    consoleErrors.push(String(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text).slice(0, 200));
  } else if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
    consoleErrors.push(`${msg.params.entry.text} ${msg.params.entry.url ?? ""}`.slice(0, 200));
  }
};
const send = (method, params = {}) =>
  new Promise((r) => {
    const n = ++id;
    pending.set(n, r);
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.result?.value;

const pages = [
  "/",
  "/work",
  "/work?area=automation",
  "/work/propertyloop-fund-data-chatbot",
  "/about",
  "/contact?intent=project",
  "/writing",
  "/writing/etl-pipeline-best-practices-lessons-from-building-real-pipelines",
  "/work/trafic-sign",
  "/lab",
  "/work/strategic-layer-ai-search",
  "/work/thai-real-estate-chatbots",
];
const NOT_FOUND = "/work/trafic-sign";
const widths = [...Array.from({ length: 17 }, (_, i) => 320 + i * 10), 600, 610, 620, 640, 667, 700, 740, 768, 800, 981, 1024, 1280, 1440, 1920];
const temps = [0, 0.45, 0.85, 1.3];
const problems = [];

const MEASURE = `(() => {
  const w = innerWidth;
  const sw = document.documentElement.scrollWidth;
  const broken = [...document.querySelectorAll('.tok-word, .stw')]
    .filter((el) => new Set([...el.getClientRects()].map((r) => Math.round(r.top))).size > 1)
    .map((el) => el.textContent);
  const over = sw > w ? [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > w + 0.5)
    .slice(-3).map((e) => e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]) : [];
  // On laptops and wider, a case-study diagram fits without its own sideways scrollbar.
  const clipped = w >= 1000 ? [...document.querySelectorAll('.arch__scroll')].filter((el) => el.scrollWidth > el.clientWidth + 1).length : 0;
  // On phones, the Home services sit in one column.
  const services = document.querySelector('.services');
  const cramped = services && w <= 600 ? getComputedStyle(services).gridTemplateColumns.split(' ').length > 1 : false;
  return { sw, broken, over, clipped, cramped };
})()`;

async function open(url, width) {
  await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 820 });
  await send("Page.navigate", { url: base + url });
  await sleep(1100);
}

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");

// 1. Console, by day and by night, at a laptop width.
for (const scheme of ["light", "dark"]) {
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] });
  for (const url of pages) {
    consoleErrors.length = 0;
    await open(url, 1280);
    await evaluate("window.scrollTo(0, document.body.scrollHeight)");
    await sleep(600);
    // The 404 page's own document answering 404 is the point of it, not an error.
    const errors = consoleErrors.filter((e) => !(url === NOT_FOUND && e.startsWith("Failed to load resource: the server responded with a status of 404") && e.endsWith(base + url)));
    if (errors.length) problems.push({ kind: "console", scheme, url, errors });
  }
}
await send("Emulation.setEmulatedMedia", { features: [] });

// 2. Width sweep on every page, and the Home headline at every temperature.
for (const width of widths) {
  for (const url of pages) {
    await open(url, width);
    const temperaturesHere = url === "/" ? temps : [null];
    for (const t of temperaturesHere) {
      if (t !== null) {
        await evaluate(`(async () => {
          const input = document.querySelector('.temp input[type=range]');
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '${t}');
          input.dispatchEvent(new Event('input', { bubbles: true }));
          await new Promise((r) => setTimeout(r, 1500));
        })()`);
      }
      const r = await evaluate(MEASURE);
      if (r.sw > width || r.broken.length || r.clipped || r.cramped) problems.push({ kind: "layout", url, width, t, ...r });
    }
  }
}

// 3. The phone menu opens and closes.
for (const width of [360, 800]) {
  await open("/", width);
  const r = await evaluate(`(async () => {
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const trigger = document.querySelector('.menu-trigger');
    if (!trigger || trigger.offsetParent === null) return 'no visible menu button';
    trigger.click();
    await wait(500);
    if (!document.querySelector('[role=dialog]')) return 'menu did not open';
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await wait(500);
    return document.querySelector('[role=dialog]') ? 'menu did not close' : 'ok';
  })()`);
  if (r !== "ok") problems.push({ kind: "menu", width, result: r });
}

// 3b. Ask Krishna opens with Ctrl+K, answers inside the screen, and Esc closes it.
for (const width of [360, 1280]) {
  await open("/", width);
  const r = await evaluate(`(async () => {
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    await wait(600);
    const panel = document.querySelector('.ask-panel');
    if (!panel) return 'palette did not open';
    const ask = [...panel.querySelectorAll('.ask-suggest__btn')].find((b) => b.textContent === 'Tell me about the RAG chatbots');
    if (!ask) return 'no suggestion button';
    ask.click();
    await wait(2500);
    if (!panel.querySelector('[aria-label="Answer"] .ask-cite')) return 'no cited answer';
    const box = panel.getBoundingClientRect();
    if (box.left < 0 || box.right > innerWidth) return 'palette wider than the screen: ' + Math.round(box.left) + '..' + Math.round(box.right);
    if (panel.scrollWidth > panel.clientWidth + 1) return 'palette scrolls sideways: ' + panel.scrollWidth + ' > ' + panel.clientWidth;
    if (document.documentElement.scrollWidth > innerWidth) return 'page scrolls sideways with the palette open';
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await wait(500);
    return document.querySelector('.ask-panel') ? 'Esc did not close the palette' : 'ok';
  })()`);
  if (r !== "ok") problems.push({ kind: "ask", width, result: r });
}

// 3c. The Lab's demos stay inside the screen with long input and a full set of results.
for (const width of [320, 390, 1280]) {
  await open("/lab", width);
  const r = await evaluate(`(async () => {
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const set = (el, v) => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    await wait(1500);
    const tok = document.getElementById('tok-input');
    if (!tok) return 'no tokenizer';
    set(tok, 'Supercalifragilisticexpialidocious'.repeat(40) + ' 👋 નમસ્તે ไทย');
    await wait(800);
    if (!document.querySelector('.lab-tok')) return 'tokenizer shows no tokens';
    const self = [...document.querySelectorAll('button')].find((b) => b.textContent === "Use this page's HTML");
    if (!self) return 'no page-check button';
    self.click();
    await wait(400);
    if (document.querySelectorAll('.pc').length !== 12) return 'page check did not list 12 checks';
    if (document.documentElement.scrollWidth > innerWidth) return 'Lab scrolls sideways: ' + document.documentElement.scrollWidth + ' > ' + innerWidth;
    return 'ok';
  })()`);
  if (r !== "ok") problems.push({ kind: "lab", width, result: r });
}

// 4. A link to a #section lands with the section's title below the sticky header,
//    whether the page is loaded at that address or opened from a link on Home.
const TITLE_CLEARS_HEADER = (id) => `(() => {
  const el = document.getElementById(${JSON.stringify(id)});
  const header = document.querySelector('.site-header');
  if (!el) return 'missing #' + ${JSON.stringify(id)};
  const top = el.getBoundingClientRect().top, bottom = header.getBoundingClientRect().bottom;
  return top >= bottom - 1 ? 'ok' : 'title at ' + Math.round(top) + 'px, header ends at ' + Math.round(bottom) + 'px';
})()`;
for (const width of [390, 1280]) {
  for (const [url, id] of [["/work#thai-real-estate-chatbots", "thai-real-estate-chatbots"], ["/about#experience", "experience"]]) {
    await open(url, width);
    const r = await evaluate(TITLE_CLEARS_HEADER(id));
    if (r !== "ok") problems.push({ kind: "anchor", how: "load", url, width, result: r });
  }
  for (const [href, id] of [["/work#thai-real-estate-chatbots", "thai-real-estate-chatbots"], ["/about#experience", "experience"]]) {
    await open("/", width);
    await evaluate(`document.querySelector('a[href="${href}"]').click()`);
    await sleep(900);
    const r = await evaluate(TITLE_CLEARS_HEADER(id));
    if (r !== "ok") problems.push({ kind: "anchor", how: "click from Home", href, width, result: r });
  }
}

// 5. Scroll reveals wait for the reader: below the fold on Home, nothing has revealed itself after 4.5 s.
await open("/", 1280);
await sleep(3400);
const early = await evaluate(`[...document.querySelectorAll('.reveal')].filter((el) => el.getBoundingClientRect().top > innerHeight && Number(getComputedStyle(el).opacity) > 0.5).length`);
if (early) problems.push({ kind: "reveal", result: `${early} section(s) below the fold revealed themselves without scrolling` });

console.log(JSON.stringify(problems, null, 1));
console.log(`checked ${pages.length} pages x ${widths.length} widths (Home x ${temps.length} temperatures), console by day and night: ${problems.length} problem(s)`);
ws.close();
proc.kill();
