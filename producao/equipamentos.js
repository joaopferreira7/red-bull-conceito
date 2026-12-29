import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
const AZUL = 0x0b1f63, VERM = 0xd40b34, PRATA = 0xc9d0da, AMAR = 0xffc20e, PRETO = 0x14161c, BRANCO = 0xf3f5f8;
const cnv = document.createElement("canvas");
const r = new T.WebGLRenderer({ canvas: cnv, alpha: true, antialias: true, preserveDrawingBuffer: true });
r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = .82; r.setClearColor(0, 0);
const env = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.03).texture;
const M = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: .45, metalness: 0, side: T.DoubleSide, ...o });
const metal = (c, ro = .28) => M(c, { metalness: 1, roughness: ro });
const V = (x, y, z) => new T.Vector3(x, y, z);
function cena() { const s = new T.Scene(); s.environment = env; s.environmentIntensity = .75;
  const k = new T.DirectionalLight(0xffffff, 2.6); k.position.set(-3, 5, 5); s.add(k); const f = new T.DirectionalLight(0xcfe0ff, .9); f.position.set(5, 1, 3); s.add(f); return s; }
const tubo = (a, b, ra, m, rb = ra) => { const d = b.clone().sub(a); const g = new T.Mesh(new T.CylinderGeometry(rb, ra, d.length(), 28), m); g.position.copy(a).addScaledVector(d, .5); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return g; };
const curva = (ps, ra, m) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ps), 60, ra, 16), m);
function malha(nu, nv, fn, cor) { const g = new T.BufferGeometry(), p = [], c = [], ix = []; const C = new T.Color();
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = fn(i / nu, j / nv); p.push(q.x, q.y, q.z); C.set(cor(i / nu, j / nv)); c.push(C.r, C.g, C.b); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }

const itens = {
  paraquedas() { const s = cena(), G = new T.Group(), N = 11, A = 1.02, RR = 2.5;
    const cel = [AZUL, AZUL, PRATA, VERM, VERM, AMAR, VERM, VERM, PRATA, AZUL, AZUL];
    const pt = (u, v, cima) => { const f = (u - .5) * 2, an = f * A, fase = u * N, inch = Math.sqrt(Math.abs(Math.sin(fase * Math.PI))) ; const ch = 1.5 * Math.sqrt(1 - .55 * f * f);
      const esp = .34 * (2.97 * Math.sqrt(v) - 1.26 * v - 3.5 * v * v + 2.8 * v ** 3 - 1.0 * v ** 4) * .62 * (1 - .25 * f * f);
      const R = RR + (cima ? esp * 1.15 + inch * .085 : -esp * .28 - inch * .045); return V(Math.sin(an) * R, Math.cos(an) * R - 2.2 - .10 * (1 - v), (0.55 - v) * ch); };
    const cor = (u) => cel[Math.min(N - 1, Math.floor(u * N * .99999))];
    const mt = M(0xffffff, { vertexColors: true, roughness: .55, sheen: .6, sheenRoughness: .4, transmission: 0 });
    for (let k = 0; k < N; k++) { const um = (t) => (k + .004 + t * .992) / N; for (const c of [true, false]) G.add(new T.Mesh(malha(26, 34, (a, v) => pt(um(a), v, c), () => cel[k]), mt)); 
      G.add(new T.Mesh(malha(14, 4, (a, b) => pt(um(a), .004, true).lerp(pt(um(a), .004, false), b), () => 0x070a16), M(0xffffff, { vertexColors: true, roughness: 1 }))); }
    const ml = M(0xe9edf5, { roughness: .6 }); for (const lado of [-1, 1]) { const alvo = V(lado * .13, -2.35, .1), nó = V(lado * .34, -1.35, .08);
      for (let i = 0; i <= N; i++) { const u = i / N; if ((u - .5) * lado < -.001) continue; for (const v of [.08, .4, .75]) G.add(tubo(pt(u, v, false), nó, .0065, ml)); } G.add(tubo(nó, alvo, .02, M(PRETO, { roughness: .8 }))); }
    G.rotation.x = -.20; s.add(G); return { s, cam: [0, -1.1, 11.5], alvo: [0, -.98, 0], fov: 24, W: 1700, H: 1500 }; },
  snowboard() { const s = cena(), G = new T.Group(); const L = 3.2, prof = (x) => { const a = Math.abs(x) / (L / 2); const base = .31 - .045 * Math.cos(x * 1.35); return a > .8 ? base * Math.sqrt(Math.max(0, 1 - ((a - .8) / .2) ** 2)) : base; }, rock = (x) => { const a = Math.abs(x) / (L / 2); return a > .72 ? .42 * ((a - .72) / .28) ** 2 * .75 : .02 * Math.cos(x * 2); };
    const f = (y) => (u, v) => { const x = (u - .5) * L * .9999; return V(x, rock(x) + y, (v - .5) * 2 * prof(x)); };
    const arte = (u, v) => { const d = u * 3.2 + (v - .5) * .55; if (d < .55) return VERM; if (d < .68) return AMAR; if (d < 1.55) return AZUL; if (d < 1.62) return BRANCO; if (d < 2.45) return PRATA; if (d < 2.55) return AMAR; return VERM; };
    G.add(new T.Mesh(malha(420, 60, f(.03), arte), M(0xffffff, { vertexColors: true, roughness: .22, clearcoat: 1, clearcoatRoughness: .08 }))); G.add(new T.Mesh(malha(200, 20, f(-.03), () => PRETO), M(0xffffff, { vertexColors: true, roughness: .3 })));
    for (const l of [0, 1]) G.add(new T.Mesh(malha(420, 4, (u, v) => { const x = (u - .5) * L * .9999; return V(x, rock(x) + (v - .5) * .062, (l ? 1 : -1) * prof(x)); }, () => 0xb8c0cc), M(0xffffff, { vertexColors: true, metalness: .9, roughness: .25 })));
    for (const x of [-.72, .72]) { const b = new T.Group(); const d = new T.Mesh(new T.CylinderGeometry(.22, .24, .05, 48), M(PRETO, { roughness: .5 })); d.position.y = .075; b.add(d); const al = curva([V(-.17, .08, -.27), V(-.19, .26, -.3), V(0, .36, -.33), V(.19, .26, -.3), V(.17, .08, -.27)], .035, M(PRETO, { roughness: .4 })); b.add(al); for (const z of [-.05, .14]) b.add(curva([V(-.2, .08, z), V(-.17, .22, z), V(0, .27, z), V(.17, .22, z), V(.2, .08, z)], .032, M(z > 0 ? VERM : PRETO, { roughness: .5 }))); b.position.x = x; b.rotation.y = x > 0 ? -.22 : .22; G.add(b); }
    G.rotation.set(.12, -.16, 0); s.add(G); return { s, cam: [0, 3.4, 8.4], alvo: [0, .12, 0], fov: 10.2, W: 2000, H: 900 }; },
  bike(modo) { const s = cena(), G = new T.Group(); const pneu = M(PRETO, { roughness: .85 }), aro = M(PRETO, { roughness: .3, clearcoat: 1 }), qd = M(AZUL, { roughness: .22, clearcoat: 1, clearcoatRoughness: .05, metalness: .25 }), vm = M(VERM, { roughness: .25, clearcoat: 1 }), pr = metal(PRATA), pt = M(PRETO, { roughness: .4 });
    const RO = .74, tras = V(-1.28, 0, 0), diant = V(1.36, 0, 0);
    if (modo === "quadro") { const vazio = new T.MeshBasicMaterial({ colorWrite: false }); /* o pneu só recorta o que passa atrás dele */ for (const c of [tras, diant]) { const p = new T.Mesh(new T.TorusGeometry(RO, .078, 22, 120), vazio); p.position.copy(c); p.renderOrder = -1; G.add(p); } }
    const roda = (c) => { const g = new T.Group(); g.add(new T.Mesh(new T.TorusGeometry(RO, .078, 22, 120), pneu)); for (let i = 0; i < 76; i++) { const a = i / 76 * Math.PI * 2; for (const z of [-.055, 0, .055]) { const t = new T.Mesh(new T.BoxGeometry(.045, .032, .034), pneu); const R = RO + .081 - Math.abs(z) * .5; const b = a + (z ? .04 : 0); t.position.set(Math.cos(b) * R, Math.sin(b) * R, z); t.rotation.z = b + Math.PI / 2; g.add(t); } }
      g.add(new T.Mesh(new T.TorusGeometry(RO - .1, .035, 14, 120), aro)); const fx = new T.Mesh(new T.TorusGeometry(RO - .1, .037, 14, 60, .9), M(AMAR)); fx.rotation.z = .5; g.add(fx); const fx2 = fx.clone(); fx2.rotation.z = 3.6; g.add(fx2);
      for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, z = i % 2 ? .07 : -.07, b = a + (i % 4 < 2 ? .32 : -.32); g.add(tubo(V(Math.cos(b) * .06, Math.sin(b) * .06, z), V(Math.cos(a) * (RO - .1), Math.sin(a) * (RO - .1), 0), .0055, pr)); }
      const cb = new T.Mesh(new T.CylinderGeometry(.06, .06, .2, 24), pr); cb.rotation.x = Math.PI / 2; g.add(cb); const dc = new T.Mesh(new T.RingGeometry(.12, .2, 60), modo === "roda" ? M(0x232a33, { roughness: .6 }) : metal(0x9aa2ad, .35)); dc.position.z = .09; g.add(dc); g.position.copy(c); return g; };
    if (modo === "roda") { s.add(roda(V(0, 0, 0))); return { s, cam: [0, 0, 90], alvo: [0, 0, 0], fov: 2 * Math.atan(.86 / 90) * 180 / Math.PI, W: 1240, H: 1240 }; }
    if (modo !== "quadro") G.add(roda(tras), roda(diant)); const mc = V(-.12, -.08, 0), sel = V(-.46, .86, 0), cx = V(.92, 1.02, 0), cxb = V(1.0, .80, 0);
    G.add(tubo(mc, sel, .052, qd)); G.add(tubo(V(-.42, .74, 0), cx, .055, qd, .062)); G.add(tubo(mc, cxb, .075, qd, .07)); G.add(tubo(V(1.02, .74, 0), V(.89, 1.10, 0), .075, qd));
    for (const z of [-.11, .11]) { G.add(tubo(V(-.14, -.05, z * .5), V(-1.28, 0, z), .034, qd)); G.add(tubo(V(-.42, .70, z * .4), V(-1.28, 0, z), .028, qd)); G.add(tubo(V(1.05, .64, z), V(1.20, .32, z), .034, metal(0xe8b04a, .18))); G.add(tubo(V(1.17, .40, z), V(1.36, 0, z), .05, vm)); }
    G.add(tubo(V(1.05, .66, -.14), V(1.05, .66, .14), .05, pt));
    G.add(tubo(sel, V(-.55, 1.12, 0), .03, pr)); const ss = new T.Mesh(new T.SphereGeometry(.2, 32, 20), pt); ss.scale.set(1.35, .2, .55); ss.position.set(-.52, 1.15, 0); G.add(ss);
    G.add(tubo(V(.89, 1.10, 0), V(.84, 1.22, 0), .035, pr)); G.add(tubo(V(.84, 1.2, 0), V(1.0, 1.25, 0), .04, pt)); G.add(curva([V(.90, 1.36, -.74), V(.96, 1.33, -.4), V(1.0, 1.25, -.12), V(1.0, 1.25, .12), V(.96, 1.33, .4), V(.90, 1.36, .74)], .028, pt)); for (const z of [-1, 1]) G.add(tubo(V(.93, 1.35, z * .5), V(.89, 1.36, z * .78), .042, vm));
    const co = new T.Mesh(new T.TorusGeometry(.19, .02, 10, 60), pr); co.position.set(-.12, -.08, .1); G.add(co); G.add(tubo(V(-.12, -.08, .13), V(.18, -.3, .15), .03, pt)); G.add(tubo(V(-.12, -.08, -.13), V(-.42, .14, -.15), .03, pt)); for (const [x, y, z] of [[.18, -.3, .28], [-.42, .14, -.28]]) { const pd = new T.Mesh(new T.BoxGeometry(.24, .04, .2), pt); pd.position.set(x, y, z); G.add(pd); } G.add(tubo(V(-1.28, .09, .1), V(-.12, .11, .1), .01, pr)); G.add(tubo(V(-1.28, -.09, .1), V(-.12, -.27, .1), .01, pr));
    G.rotation.y = -.42; s.add(G); return { s, G, rodas: { tras, diant }, cam: [0, .75, 8.4], alvo: [.02, .36, 0], fov: 23.5, W: 2000, H: 1360 }; },
  surfe() { const s = cena(), G = new T.Group(); const L = 3.5, lar = (x) => { const a = x / (L / 2); return a > 0 ? .40 * Math.pow(Math.max(0, 1 - a ** 2.1), .72) : .40 * Math.pow(Math.max(0, 1 - (Math.abs(a) * .97) ** 3.4), .6); }, rock = (x) => { const a = x / (L / 2); return a > 0 ? .34 * a ** 2.6 : .10 * a * a; };
    const arte = (u, v) => { const w = Math.abs(v - .5) * 2, x = u; if (w < .035) return PRETO; const k = x * 6 - w * 1.1; if (k > 3.3 && k < 3.9) return VERM; if (k > 4.0 && k < 4.2) return AMAR; if (k > 4.3 && k < 5.2) return AZUL; if (k < .55) return AZUL; if (k > .62 && k < .8) return VERM; return BRANCO; };
    const f = (sn) => (u, v) => { const x = (u - .5) * L * .9995, w = (v - .5) * 2, l = lar(x); return V(x, rock(x) + sn * .075 * Math.sqrt(Math.max(0, 1 - w ** 4)) * Math.pow(l / .4, .5), w * l); };
    G.add(new T.Mesh(malha(460, 90, f(1), arte), M(0xffffff, { vertexColors: true, roughness: .16, clearcoat: 1, clearcoatRoughness: .04 }))); G.add(new T.Mesh(malha(200, 40, f(-1), () => BRANCO), M(0xffffff, { vertexColors: true, roughness: .2, clearcoat: 1 })));
    const fs = new T.Shape(); fs.moveTo(0, 0); fs.quadraticCurveTo(-.2, -.18, -.34, -.32); fs.quadraticCurveTo(-.2, -.24, -.24, 0); for (const z of [-.24, 0, .24]) { const q = new T.Mesh(new T.ExtrudeGeometry(fs, { depth: .018, bevelEnabled: false }), M(VERM, { roughness: .3 })); q.position.set(z ? -1.12 : -1.36, .0, z); G.add(q); }
    G.rotation.set(.16, -.2, .02); s.add(G); return { s, cam: [0, 3.6, 8.6], alvo: [0, .06, 0], fov: 10.6, W: 2000, H: 900 }; },
};
window.nomes = Object.keys(itens);
window.fazer = (n, modo) => { const o = n === "roda" ? itens.bike("roda") : itens[n](modo); r.setSize(o.W, o.H, false); const c = new T.PerspectiveCamera(o.fov, o.W / o.H, .1, 100); c.position.set(...o.cam); c.lookAt(...o.alvo); r.render(o.s, c); if (o.rodas && modo === "quadro") { const px = (v) => { const q = o.G.localToWorld(v.clone()).project(c); return [(q.x + 1) / 2 * o.W, (1 - q.y) / 2 * o.H]; }; window.eixos = {}; for (const [k, v] of Object.entries(o.rodas)) { const a = px(v), e = .01, bx = px(v.clone().add(V(e, 0, 0))), by = px(v.clone().add(V(0, e, 0))); window.eixos[k] = { c: a, x: [(bx[0] - a[0]) / e, (bx[1] - a[1]) / e], y: [(by[0] - a[0]) / e, (by[1] - a[1]) / e] }; } } return cnv.toDataURL("image/png"); };
window.pronto = true;
