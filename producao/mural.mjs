// fotografa o mural "Uma pra cada voo": chegada, repouso e mouse em cima (computador) ou toque (celular)
import { chromium } from "playwright-core"; import sharp from "sharp";
const nav = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
await Promise.all([[1440, 900, 640, 3, "computador"], [390, 844, 300, 6, "celular"]].map(async ([w, h, lw, col, nome]) => {
  const p = await nav.newPage({ viewport: { width: w, height: h } }); p.on("pageerror", e => console.log("ERRO", e.message)); await p.goto("http://localhost:4600", { waitUntil: "networkidle" });
  const f = [], foto = async () => f.push(await p.screenshot()); await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
  const y0 = await p.evaluate(() => { const s = document.querySelector("#travessia"); return s.offsetTop + s.offsetHeight - innerHeight; });
  for (const k of [-.05, .1, .2, .3, .4, .5, .6, .68]) { await p.evaluate(y => scrollTo(0, y), y0 + h * k); await p.waitForTimeout(700); await foto(); }
  await p.evaluate(y => scrollTo(0, y), y0 + h * .97); for (const ms of [250, 200, 200, 250, 1900]) { await p.waitForTimeout(ms); await foto(); } if (w > 760) { await p.hover(".faixa:nth-child(4)"); await p.waitForTimeout(700); await foto(); }
  const lh = Math.round(lw * h / w), q = await Promise.all(f.map(b => sharp(b).resize(lw, lh).toBuffer()));
  await sharp({ create: { width: col * (lw + 6), height: Math.ceil(q.length / col) * (lh + 6), channels: 3, background: "#f0f" } }).composite(q.map((b, i) => ({ input: b, left: (i % col) * (lw + 6), top: Math.floor(i / col) * (lh + 6) }))).png().toFile(`verificacao/mural-${nome}.png`); await p.close(); }));
await nav.close();
