// Renderiza os cenários (cor + profundidade) em blocos, no Chrome com a placa de vídeo.
// uso: node producao/renderizar-cenarios.mjs [--rascunho] [0 1 2 3]
import { chromium } from "playwright-core"; import fs from "node:fs"; import sharp from "sharp";
const a = process.argv.slice(2), rasc = a.includes("--rascunho"); const ids = a.filter(x => /^\d$/.test(x)).map(Number);
const nomes = ["ceu", "neve", "deserto", "mar"];
const formatos = rasc ? [["", 960, 540]] : [["", 2560, 1440], ["-alto", 1080, 1920]];
const nav = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"] });
const pg = await nav.newPage(); pg.on("console", m => console.log("  ", m.text()));
const AA = rasc ? 1 : 2;
const base = fs.readFileSync("producao/cenarios.glsl", "utf8").replace(/k%AA/g, "int(mod(float(k),float(AA)))");
for (const i of ids.length ? ids : [0, 1, 2, 3]) {
const frag = `#define CENA ${i}\n#define AMOSTRAS ${AA}\n` + base; const t0 = Date.now();
await pg.setContent("<canvas></canvas>");
await pg.evaluate((frag) => {
  const c = document.querySelector("canvas"); const gl = c.getContext("webgl", { preserveDrawingBuffer: true });
  const d = gl.getExtension("WEBGL_debug_renderer_info"); console.log(d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : "?");
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.log(gl.getShaderInfoLog(x)); return x; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "p"); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(p, n); const B = 160;
  window.render = async (cena, W, H, saida) => {
    c.width = B; c.height = B; const o = document.createElement("canvas"); o.width = W; o.height = H; const x = o.getContext("2d");
    for (let by = 0; by < H; by += B) for (let bx = 0; bx < W; bx += B) {
      gl.viewport(0, 0, B, B); gl.uniform2f(u("uRes"), W, H); gl.uniform2f(u("uOff"), bx, by); gl.uniform1i(u("uCena"), cena); gl.uniform1f(u("uSaida"), saida);
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); x.drawImage(c, bx, H - by - B); if (bx % 640 === 0) await new Promise(r => setTimeout(r)); }
    return o.toDataURL("image/png"); };
}, frag);
console.log(nomes[i], "compilou em", Date.now() - t0, "ms");
fs.mkdirSync("assets/cenas", { recursive: true });
for (const [suf, W, H] of formatos) for (const s of rasc ? [0] : [0, 1]) {
  const t = Date.now(); const url = await pg.evaluate(([i, W, H, s]) => window.render(i, W, H, s), [i, W, H, s]);
  const arq = `assets/cenas/${rasc ? "_r-" : ""}${nomes[i]}${suf}${s ? "-prof" : ""}.png`; fs.writeFileSync(arq, Buffer.from(url.split(",")[1], "base64")); console.log(arq, Date.now() - t, "ms"); }
}
await nav.close();
