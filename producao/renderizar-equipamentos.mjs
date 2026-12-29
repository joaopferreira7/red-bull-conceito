import { chromium } from "playwright-core"; import fs from "node:fs"; import sharp from "sharp";
const so = process.argv.slice(2);
const nav = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const pg = await nav.newPage(); pg.on("console", m => console.log("  ", m.text().slice(0, 300))); pg.on("pageerror", e => console.log("ERRO", e.message));
const tipo = f => f.endsWith(".js") ? "text/javascript" : "text/html";
await pg.route("http://oficina.local/**", r => { const u = new URL(r.request().url()).pathname; if (u === "/") return r.fulfill({ contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script type="module" src="/producao/equipamentos.js"></script>` }); const f = "." + u; return fs.existsSync(f) ? r.fulfill({ contentType: tipo(f), body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: "" }); });
await pg.goto("http://oficina.local/"); await pg.waitForFunction("window.pronto", null, { timeout: 30000 });
fs.mkdirSync("assets/equip", { recursive: true });
const ns = so.length ? so : await pg.evaluate("window.nomes");
for (const n of ns) { const d = await pg.evaluate(n => window.fazer(n), n); const b = Buffer.from(d.split(",")[1], "base64"); fs.writeFileSync(`assets/equip/${n}.png`, b); const t = await sharp(b).trim({ threshold: 5 }).toBuffer({ resolveWithObject: true }); console.log(n, "ocupa", t.info.width, t.info.height, "desvio", t.info.trimOffsetLeft, t.info.trimOffsetTop); }
await nav.close();
const todos = ["paraquedas", "snowboard", "bike", "surfe"].filter(n => fs.existsSync(`assets/equip/${n}.png`));
await sharp({ create: { width: 1800, height: 1300, channels: 3, background: "#7f93ad" } }).composite(await Promise.all(todos.map(async (n, i) => ({ input: await sharp(`assets/equip/${n}.png`).resize({ width: 880, height: 640, fit: "inside" }).toBuffer(), left: 10 + (i % 2) * 900, top: 5 + (i >> 1) * 650 })))).png().toFile("assets/equip/_folha.png");
