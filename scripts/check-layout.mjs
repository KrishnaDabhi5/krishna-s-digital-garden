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
];
const NOT_FOUND = "/work/trafic-sign";
const widths = [...Array.from({ length: 17 }, (_, i) => 320 + i * 10), 600, 768, 800, 981, 1024, 1280, 1440, 1920];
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
  return { sw, broken, over, clipped };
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
      if (r.sw > width || r.broken.length || r.clipped) problems.push({ kind: "layout", url, width, t, ...r });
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

console.log(JSON.stringify(problems, null, 1));
console.log(`checked ${pages.length} pages x ${widths.length} widths (Home x ${temps.length} temperatures), console by day and night: ${problems.length} problem(s)`);
ws.close();
proc.kill();
