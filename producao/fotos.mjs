// fotos em pontos exatos: node producao/fotos.mjs <saida.png> <largura> <altura> u1 u2 ... (números = telas da travessia; #id = seção)
import { chromium } from "playwright-core"; import sharp from "sharp";
const [saida, W, H, ...pts] = process.argv.slice(2); const w = +W, h = +H;
const nav = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const pg = await nav.newPage({ viewport: { width: w, height: h } }); pg.on("console", m => m.type() !== "log" && console.log(m.type(), m.text().slice(0, 400))); pg.on("pageerror", e => console.log("ERRO", e.message));
await pg.goto("http://localhost:4600", { waitUntil: "networkidle" }); await pg.waitForTimeout(700); const fs = [];
for (const p of pts) { await pg.evaluate(p => { if (isNaN(+p)) { const [s, d] = p.split("+"); const r = document.querySelector(s).getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (+d || 0) * innerHeight, behavior: "instant" }); } else window.__voo.ir(+p); }, p); await pg.waitForTimeout(1300); fs.push(await pg.screenshot()); }
await nav.close(); const col = w > h ? 2 : Math.min(6, fs.length), e = w > h ? 960 / w : 330 / w, cw = Math.round(w * e), ch = Math.round(h * e), lin = Math.ceil(fs.length / col);
await sharp({ create: { width: col * (cw + 8), height: lin * (ch + 8), channels: 3, background: "#f0f" } }).composite(await Promise.all(fs.map(async (b, i) => ({ input: await sharp(b).resize(cw, ch).toBuffer(), left: (i % col) * (cw + 8), top: Math.floor(i / col) * (ch + 8) })))).png().toFile(saida);
