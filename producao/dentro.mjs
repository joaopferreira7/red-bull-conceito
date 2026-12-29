// fotografa "O que tem na lata" conforme a página rola: node producao/dentro.mjs
import { chromium } from "playwright-core"; import sharp from "sharp";
const nav = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
await Promise.all([[1440, 900, 640, 3, "computador"], [390, 844, 300, 6, "celular"]].map(async ([w, h, lw, col, nome]) => {
  const p = await nav.newPage({ viewport: { width: w, height: h } }); p.on("pageerror", e => console.log("ERRO", e.message)); await p.goto("http://localhost:4600", { waitUntil: "networkidle" }); const f = [];
  const [y0, alt] = await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; const r = document.querySelector(".dentro").getBoundingClientRect(); return [r.top + scrollY, r.height]; }); console.log(nome, "altura da seção:", Math.round(alt), "de", h);
  for (let y = -.7; y * h < alt - h * .6; y += .2) { await p.evaluate(y => scrollTo(0, y), y0 + y * h); await p.waitForTimeout(650); f.push(await p.screenshot()); }
  const lh = Math.round(lw * h / w), q = await Promise.all(f.map(b => sharp(b).resize(lw, lh).toBuffer()));
  await sharp({ create: { width: col * (lw + 6), height: Math.ceil(q.length / col) * (lh + 6), channels: 3, background: "#f0f" } }).composite(q.map((b, i) => ({ input: b, left: (i % col) * (lw + 6), top: Math.floor(i / col) * (lh + 6) }))).png().toFile(`verificacao/dentro-${nome}.png`); await p.close(); }));
await nav.close();
