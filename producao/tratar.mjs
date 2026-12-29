// latas na mesma tela (900x2250), versão "risco de velocidade", equipamentos e cenários em WebP
import sharp from "sharp"; import fs from "node:fs";
fs.mkdirSync("img", { recursive: true });
const latas = ["energy-drink", "tropical", "melancia", "ice", "pessego", "melao", "sugarfree", "zero"];
const tela = async (n, W, H) => { const { data, info } = await sharp(`referencias/${n}.png`).trim({ threshold: 60 }).toBuffer({ resolveWithObject: true });
  const a = Math.round(H * .965), l = Math.round(a * info.width / info.height); const b = await sharp(data).resize({ width: l, height: a, fit: "fill" }).toBuffer();
  return sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: b, left: Math.round((W - l) / 2), top: Math.round((H - a) / 2) }]).png().toBuffer(); };
if (!process.argv.includes("--so-cenas")) {
  await Promise.all(latas.map(async n => { const b = await tela(n, 500, 1250); await sharp(b).webp({ quality: 88 }).toFile(`img/lata-${n}.webp`); }));
  const g = await tela("energy-drink", 900, 2250); await sharp(g).webp({ quality: 86 }).toFile("img/lata-gigante.webp");
  // risco: a lata esticada no próprio eixo (a frente nítida, a cauda se desfaz)
  // (o sharp funde dois resize seguidos, por isso o passo do meio vira arquivo)
  const h = 2250, fino = await sharp(g).resize(450, 6, { kernel: "cubic", fit: "fill" }).png().toBuffer(); const c = await sharp(fino).resize(450, h, { fit: "fill", kernel: "cubic" }).ensureAlpha().raw().toBuffer();
  for (let y = 0; y < h; y++) { const k = y / h, f = Math.max(0, 1 - k) ** 1.25 * Math.min(1, k * 14); for (let x = 0; x < 450; x++) c[(y * 450 + x) * 4 + 3] *= f; }
  await sharp(c, { raw: { width: 450, height: h, channels: 4 } }).webp({ quality: 74 }).toFile("img/lata-risco.webp");
  for (const [n, w] of [["paraquedas", 1300], ["snowboard", 1500], ["bike", 1500], ["surfe", 1500]]) { const i = await sharp(`assets/equip/${n}.png`).trim({ threshold: 5 }).resize({ width: w }).webp({ quality: 86 }).toFile(`img/equip-${n}.webp`); console.log(n, i.width, i.height, Math.round(i.size / 1024) + " KB"); }
}
// espelhados: o sol, a trilha e a boca do tubo ficam atrás da lata, não do texto
const vira = (n, i) => n === "deserto" ? i : n === "mar" ? i.flop().modulate({ saturation: 1.35 }) : i.flop();
for (const n of ["ceu", "neve", "deserto", "mar"]) for (const s of ["", "-alto"]) { const f = `assets/cenas/${n}${s}.png`; if (!fs.existsSync(f)) { console.log("falta", f); continue; }
  const i = await vira(n, sharp(f)).webp({ quality: 82 }).toFile(`img/cena-${n}${s}.webp`); const p = await vira(n, sharp(f.replace(".png", "-prof.png"))).resize(s ? 360 : 854).blur(1.2).greyscale().webp({ quality: 82 }).toFile(`img/prof-${n}${s}.webp`); console.log(n + s, i.width, i.height, Math.round(i.size / 1024) + " KB", Math.round(p.size / 1024) + " KB"); }
