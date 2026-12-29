import { chromium } from "playwright-core";
const nav = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const pg = await nav.newPage({ viewport: { width: 1440, height: 900 } }); await pg.goto("http://localhost:4600", { waitUntil: "networkidle" });
for (const p of [0, 1.9, 2.7, 4.3, 5.1, 5.95]) { await pg.evaluate(p => window.__voo.ir(p), p); await pg.waitForTimeout(900); console.log("u", p, await pg.evaluate(() => new Promise(r => { const t = [], z = performance.now(); let a = z; const f = n => { t.push(n - a); a = n; n - z < 1500 ? requestAnimationFrame(f) : (t.sort((x, y) => x - y), r(`${Math.round(t.length / 1.5)} qps, pior 5%: ${t[Math.floor(t.length * .95)].toFixed(0)} ms`)); }; requestAnimationFrame(f); }))); }
await nav.close();
