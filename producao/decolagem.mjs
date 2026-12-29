// fotografa as quatro manobras do "Escolha seu voo", instante por instante: node producao/decolagem.mjs [largura altura nome]
import { chromium } from "playwright-core"; import sharp from "sharp";
const nav = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const tam = process.argv[2] ? [[+process.argv[2], +process.argv[3], process.argv[4]]] : [[1440, 900, "computador"], [390, 844, "celular"]], ts = [.06, .18, .3, .4, .5, .6, .7, .8, .9, 1];
await Promise.all(tam.map(async ([w, h, nome]) => { const lw = w > h ? 460 : 190, lh = Math.round(lw * h / w);
  const linhas = await Promise.all([["ceu", "ice"], ["neve", "tropical"], ["deserto", "melancia"], ["mar", "energy-drink"]].map(async ([e, s]) => {
    const p = await nav.newPage({ viewport: { width: w, height: h } }); p.on("pageerror", x => console.log("ERRO", x.message)); await p.goto("http://localhost:4600", { waitUntil: "networkidle" });
    await p.evaluate(([e, s]) => { document.documentElement.style.scrollBehavior = "auto"; document.querySelector("#voo").scrollIntoView(); document.querySelector(`.esportes [data-e=${e}]`).click(); document.querySelector(`.sabores [data-s=${s}]`).click(); }, [e, s]); await p.waitForTimeout(1700);
    const f = [await p.screenshot()]; await p.evaluate(() => { document.querySelector("#decolar").click(); window.__a = document.getAnimations().filter(a => !(a instanceof CSSTransition) && !(a instanceof CSSAnimation)); window.__a.forEach(a => a.pause()); });
    for (const t of ts) { await p.evaluate(t => { window.__a.forEach(a => { a.currentTime = t * a.effect.getTiming().duration * .9999; }); document.querySelector("#voo").classList.toggle("voando", t < .9); }, t); await p.waitForTimeout(t > .85 ? 420 : 260); f.push(await p.screenshot()); }
    await p.close(); return Promise.all(f.map(b => sharp(b).resize(lw, lh).toBuffer())); }));
  const col = w > h ? 4 : 11, porL = Math.ceil(11 / col), comps = []; linhas.forEach((l, i) => l.forEach((b, j) => comps.push({ input: b, left: (j % col) * (lw + 5), top: (i * porL + Math.floor(j / col)) * (lh + 5) + i * 14 })));
  await sharp({ create: { width: col * (lw + 5), height: 4 * porL * (lh + 5) + 56, channels: 3, background: "#f0f" } }).composite(comps).png().toFile(`verificacao/decolagem-${nome}.png`); }));
await nav.close();
