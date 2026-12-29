// fotografa cada esporte ao longo da rolagem (4 pontos) e parado por 1,5 s: node producao/esportes.mjs
import { chromium } from "playwright-core"; import sharp from "sharp";
const nav = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const us = (process.argv[2] || "").split(",").filter(Boolean).map(Number);
await Promise.all([[1440, 900, 460, 4, "computador"], [390, 844, 230, 8, "celular"]].map(async ([w, h, lw, col, nome]) => {
  const p = await nav.newPage({ viewport: { width: w, height: h } }); p.on("pageerror", e => console.log("ERRO", e.message)); await p.goto("http://localhost:4600", { waitUntil: "networkidle" }); await p.waitForTimeout(3500); await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; }); const f = [], topo = await p.evaluate(() => document.querySelector("#travessia").offsetTop);
  for (const u of us) { await p.evaluate(y => scrollTo(0, y), topo + u * h); await p.waitForTimeout(1300); f.push(await p.screenshot()); }
  const lh = Math.round(lw * h / w), q = await Promise.all(f.map(b => sharp(b).resize(lw, lh).toBuffer()));
  await sharp({ create: { width: col * (lw + 6), height: Math.ceil(q.length / col) * (lh + 6), channels: 3, background: "#f0f" } }).composite(q.map((b, i) => ({ input: b, left: (i % col) * (lw + 6), top: Math.floor(i / col) * (lh + 6) }))).png().toFile(`verificacao/esportes-${nome}.png`); await p.close(); }));
await nav.close();
