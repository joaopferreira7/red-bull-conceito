// fotografa a chegada da lata em tempo real (relógio da página), computador e celular, em duas folhas
import { chromium } from "playwright-core"; import sharp from "sharp";
const nav = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
await Promise.all([[1440, 900, 640, 3, "computador"], [390, 844, 300, 6, "celular"]].map(async ([w, h, lw, col, nome]) => {
  const p = await nav.newPage({ viewport: { width: w, height: h } }); p.on("pageerror", e => console.log("ERRO", e.message)); p.on("console", m => m.type() === "error" && console.log("console:", m.text()));
  await p.clock.install({ time: 1000 }); await p.clock.pauseAt(2000); await p.goto("http://localhost:4600", { waitUntil: "networkidle" }); const f = [], lh = Math.round(lw * h / w), quadros = [2, 2, 1, 1, 1, 1, 2, 2, 3, 4, 6, 20];
  // avança o relógio da página em passos de 40 ms: cada foto é um instante exato
  for (const q of quadros) { for (let i = 0; i < q; i++) await p.clock.runFor(40); f.push(await sharp(await p.screenshot()).resize(lw, lh).toBuffer()); }
  await sharp({ create: { width: col * (lw + 6), height: Math.ceil(f.length / col) * (lh + 6), channels: 3, background: "#f0f" } }).composite(f.map((b, i) => ({ input: b, left: (i % col) * (lw + 6), top: Math.floor(i / col) * (lh + 6) }))).png().toFile(`verificacao/chegada-${nome}.png`); }));
await nav.close();
