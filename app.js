/* Red Bull: site conceito, não oficial.
 * 1. a travessia: tudo sai da posição da rolagem (u, em "telas"), então voltar, pular e redimensionar funcionam
 * 2. o cenário: WebGL com foto + profundidade (paralaxe), velocidade e o rasgo
 * 3. partículas de cada esporte   4. a linha   5. escolha seu voo */
(() => {
  "use strict";
  const raiz = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, fx = (v, a, b) => lim((v - a) / (b - a));
  const suave = t => t * t * (3 - 2 * t), mola = t => { const x = t - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; }, saida = t => 1 - (1 - t) ** 3, sorte = (a, b) => a + Math.random() * (b - a);
  let vivo = raiz.classList.contains("vivo");

  /* ================= roteiro (u = telas roladas) ================= */
  const RASGOS = [[1.5, 2.3], [3.1, 3.9], [4.7, 5.5]], FIM = 6.6, MUNDOS = ["ceu", "neve", "deserto", "mar"], CENTRO = { ceu: 1.15, neve: 2.7, deserto: 4.3, mar: 5.95 };
  // pose da lata: u, x, y (fração da tela), h (altura, fração da tela), r (graus)
  const POSES = {
    largo: { quadros: [[0, .5, .54, .84, 7], [.42, .57, .50, .70, -34], [.9, .69, .67, .50, 5], [1.5, .67, .70, .50, -7], [2.3, .275, .455, .57, -14], [2.7, .30, .435, .57, 10], [3.1, .265, .465, .57, -9], [3.9, .665, .44, .50, -13], [4.3, .715, .40, .52, 6], [4.7, .69, .45, .52, -4], [5.5, .315, .475, .55, 13], [6.05, .325, .44, .56, -9], [FIM, .305, .475, .56, 4]],
      linha: [[.74, .66, .27, .36], [.26, .66, .73, .34], [.74, .66, .27, .36]], hd: .56 },
    alto: { quadros: [[0, .5, .53, .60, 7], [.42, .5, .48, .46, -20], [.9, .5, .47, .31, 5], [1.5, .5, .48, .31, -6], [2.3, .5, .385, .35, -11], [2.7, .52, .375, .35, 9], [3.1, .49, .39, .35, -8], [3.9, .5, .395, .29, -9], [4.3, .51, .365, .30, 6], [4.7, .5, .395, .30, -4], [5.5, .49, .36, .35, 10], [6.05, .52, .35, .35, -8], [FIM, .5, .36, .35, 3]],
      linha: [[.60, .56, .42, .26], [.40, .56, .58, .26], [.60, .56, .42, .26]], hd: .36 },
  };
  const entre = (q, u) => { let i = 0; while (i < q.length - 2 && u > q[i + 1][0]) i++; const a = q[i], b = q[i + 1], t = suave(fx(u, a[0], b[0])); return [1, 2, 3, 4].map(k => mix(a[k], b[k], t)); };
  const quadroEm = (q, u) => q.find(k => Math.abs(k[0] - u) < .001);

  // celular baixinho: o título ocupa mais tela, então a prancha da neve e a bike sobem um pouco e nunca encostam nele
  POSES.baixo = { ...POSES.alto, quadros: POSES.alto.quadros.map(([u, x, y, h, r]) => u >= 2.3 && u <= 4.7 ? [u, x, y - .05, u < 3.5 ? h * .92 : h, r] : [u, x, y, h, r]) };
  function estado(u, W, H) {
    const P = W > H ? POSES.largo : W <= 760 && H / W < 2.06 ? POSES.baixo : POSES.alto;
    const cabe = Math.min(1, W > H ? W / H / 1.6 : W / H / .45); // janela estreita: tudo encolhe junto, o equipamento nunca sai da tela
    const e = { u, rasgo: -1, t: 0, corrida: 0, mundo: 0, disparo: 0, vem: 0 };
    for (let i = 0; i < 3; i++) { if (u >= RASGOS[i][1]) e.mundo = i + 1; else if (u > RASGOS[i][0]) { e.rasgo = i; e.t = fx(u, ...RASGOS[i]); } }
    if (e.rasgo < 0) { [e.x, e.y, e.h, e.r] = entre(P.quadros, u); e.h *= cabe; return e; }
    const [ax, ay, bx, by] = P.linha[e.rasgo], de = quadroEm(P.quadros, RASGOS[e.rasgo][0]).slice(1), pra = quadroEm(P.quadros, RASGOS[e.rasgo][1]).slice(1);
    const ang = Math.atan2((bx - ax) * W, -(by - ay) * H) * 180 / Math.PI;
    const p1 = suave(fx(e.t, 0, .22)), p2 = suave(fx(e.t, .20, .68)), p3 = suave(fx(e.t, .66, 1));
    e.corrida = p2; e.disparo = Math.sin(Math.PI * fx(e.t, .16, .76)); e.linha = [ax, ay, bx, by]; e.ang = ang; e.cobre = fx(e.t, .56, .98);
    const cx = mix(ax, bx, p2), cy = mix(ay, by, p2);
    e.x = mix(mix(de[0], cx, p1), pra[0], p3); e.y = mix(mix(de[1], cy, p1), pra[1], p3); e.h = mix(mix(de[2], P.hd, p1), pra[2], p3) * cabe; e.r = mix(mix(de[3], ang, p1), pra[3], p3);
    // no meio do rasgo a lata vem na direção de quem olha: cresce até o maior tamanho que ainda cabe inteiro na tela
    e.vem = suave(fx(e.t, .17, .43)) * (1 - suave(fx(e.t, .50, .72)));
    const a = Math.abs(e.r) * Math.PI / 180, maior = .95 * Math.min(W / (Math.sin(a) + .4 * Math.cos(a)), H * .9 / (Math.cos(a) + .4 * Math.sin(a))) / H;
    e.x = mix(e.x, .5, e.vem); e.y = mix(e.y, .54, e.vem); e.h = mix(e.h, Math.max(maior, e.h), e.vem);
    return e;
  }
  // 0..1: quanto cada equipamento está em cena
  const equipEm = { ceu: u => mola(fx(u, .66, .98)) * (1 - fx(u, 1.5, 1.64)), neve: u => mola(fx(u, 2.02, 2.28)) * (1 - fx(u, 3.1, 3.24)), deserto: u => mola(fx(u, 3.62, 3.88)) * (1 - fx(u, 4.7, 4.84)), mar: u => mola(fx(u, 5.22, 5.48)) };
  const falaEm = { ceu: [.72, .98, 1.42, 1.6], neve: [2.0, 2.26, 3.0, 3.2], deserto: [3.6, 3.86, 4.6, 4.8], mar: [5.2, 5.46, 99, 100] };

  /* ================= 2. o cenário ================= */
  const VERT = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}";
  const FRAG = `precision highp float;varying vec2 v;uniform sampler2D A,Ap,B,Bp;uniform vec2 res,ir,mouse,cA,cB;uniform float T,mov,dolA,dolB,vel,fluA,fluB,rasgo,ponta,abre,sobe;uniform vec2 S,D;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.28+n(p*4.3+7.)*.15+n(p*8.7)*.07;}
  vec2 cobre(vec2 u){float a=res.x/res.y,b=ir.x/ir.y;vec2 s=a>b?vec2(1.,b/a):vec2(a/b,1.);return (u-.5)*s*.93+.5;}
  vec3 pega(sampler2D C,sampler2D P,vec2 u,vec2 c,float dol,float flu){
    vec2 w=cobre(u);float d=texture2D(P,w).r;float perto=1.-d;
    w+=mouse*vec2(.016,.010)*(perto-.35);w=c+(w-c)/(1.+dol*perto);d=texture2D(P,w).r;perto=1.-d;
    vec2 dir=(w-c)*flu*smoothstep(.0,.5,perto);float f1=fract(T*.35),f2=fract(T*.35+.5);
    if(flu<.001)return texture2D(C,w).rgb;
    return mix(texture2D(C,w-dir*(f1-.5)).rgb,texture2D(C,w-dir*(f2-.5)).rgb,abs(f1*2.-1.));}
  vec3 lado(sampler2D C,sampler2D P,vec2 u,vec2 c,float dol,float flu,vec2 b){
    if(vel<.02)return pega(C,P,u,c,dol,flu);vec3 s=vec3(0);float j=h(gl_FragCoord.xy)-.5;for(int i=0;i<11;i++){float k=(float(i)+j)/10.-.5;s+=pega(C,P,u+b*k,c,dol,flu);}return s/11.;}
  void main(){float as=res.x/res.y;vec2 q=vec2(v.x*as,1.-v.y);vec2 b=vec2(D.x/as,-D.y)*vel*.20;
    if(rasgo<.5){gl_FragColor=vec4(lado(A,Ap,v,cA,dolA,fluA,b),1.);}
    else{vec2 r=q-S;float s=dot(r,D),m=dot(r,vec2(-D.y,D.x));float at=ponta-s;
      float jag=(fb(vec2(s*5.,1.+rasgo*9.))-.5)*.16+(fb(vec2(s*23.,m>0.?4.:9.))-.5)*.05;
      float w=at>0.?abre*(pow(at,.75)*.9+sobe*4.*smoothstep(0.,1.3,at))+ .004:-at*-1.;
      float dist=w-abs(m+jag*smoothstep(0.,.5,at));
      float fibra=(.010+.026*fb(vec2(s*15.,m>0.?20.:31.)))*smoothstep(0.,.05,at)*(1.-smoothstep(.75,1.,sobe));
      vec3 c;if(dist>0.){c=lado(B,Bp,v,cB,dolB,fluB,b*.55);c*=mix(.42,1.,smoothstep(0.,.07+.05*abre,dist)+sobe*.0);}
      else if(dist>-fibra){float g=fb(q*vec2(90.,90.));c=mix(vec3(1.),vec3(.80,.82,.87),smoothstep(0.,-fibra,dist)*.8+g*.22);}
      else{c=lado(A,Ap,v,cA,dolA,fluA,b);c*=1.-.45*exp((dist+fibra)*26.)*smoothstep(0.,.2,at);}
      gl_FragColor=vec4(c,1.);}
    gl_FragColor.rgb+=(h(gl_FragCoord.xy+T)-.5)/170.;}`;
  const FUGA = { ceu: [.5, .36], neve: [.52, .42], deserto: [.40, .30], mar: [.29, .42] }, FLUXO = { ceu: .035, neve: 0, deserto: 0, mar: .09 }; // ponto de fuga (y de baixo pra cima)
  function criarCenario(cv) {
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    const loc = {}, U = k => loc[k] ??= gl.getUniformLocation(p, k), tex = {}, dim = {}; let suf = null, ir = [16, 9];
    // baixa e descompacta fora da linha principal (quando o navegador permite); entregar à placa de vídeo é um passo à parte, para não engasgar a animação
    const baixar = async nome => { const url = `img/${nome}.webp`; try { return await createImageBitmap(await (await fetch(url)).blob(), { imageOrientation: "flipY", premultiplyAlpha: "none" }); } catch { const i = new Image(); i.src = url; await i.decode(); return i; } };
    const entregar = (nome, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, i instanceof HTMLImageElement); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x); tex[nome] = t; const d = [i.width, i.height]; i.close?.(); return d; };
    let soltar; const assentou = new Promise(ok => { soltar = ok; }), respiro = () => new Promise(ok => setTimeout(ok, 60));
    const c = { pronto: false,
      soltar, // chamado quando a lata termina de chegar: só então os outros cenários vão para a placa de vídeo
      async preparar(alto) { const s = alto ? "-alto" : ""; if (s === suf) return; suf = s; const par = m => [`cena-${m}${s}`, `prof-${m}${s}`].filter(n => !tex[n]).map(n => [n, baixar(n)]);
        for (const [n, i] of par("ceu")) { const d = entregar(n, await i); if (n.startsWith("cena")) dim[s] = d; } if (s !== suf) return; ir = dim[s]; c.pronto = true; c.suf = s;
        const resto = ["neve", "deserto", "mar"].flatMap(par); resto.forEach(([, i]) => i.catch(() => {})); await assentou; for (const [n, i] of resto) { try { entregar(n, await i); } catch { /* sem esse cenário, o anterior continua na tela */ } await respiro(); } },
      desenhar(e, T, mouse, vel, W, H) { const s = c.suf, tem = m => tex[`cena-${m}${s}`] && tex[`prof-${m}${s}`]; let a = MUNDOS[e.rasgo >= 0 ? e.rasgo : e.mundo], b = MUNDOS[Math.min(3, MUNDOS.indexOf(a) + 1)]; if (!tem(a)) a = "ceu"; if (!tem(a)) return; if (!tem(b)) b = a;
        const dpr = Math.min(devicePixelRatio || 1, W > 900 ? 1.5 : 2) * c.escala, w = Math.round(W * dpr), h = Math.round(H * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
        [`cena-${a}${s}`, `prof-${a}${s}`, `cena-${b}${s}`, `prof-${b}${s}`].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n]); }); ["A", "Ap", "B", "Bp"].forEach((n, i) => gl.uniform1i(U(n), i));
        const ini = { ceu: 0, neve: 1.6, deserto: 3.2, mar: 4.8 }, fuga = m => W > H ? FUGA[m] : [.5, FUGA[m][1]], dol = m => lim((e.u - ini[m]) * .30, 0, .6);
        gl.uniform2f(U("res"), w, h); gl.uniform2f(U("ir"), ...ir); gl.uniform2f(U("mouse"), ...mouse); gl.uniform2f(U("cA"), ...fuga(a)); gl.uniform2f(U("cB"), ...fuga(b)); gl.uniform1f(U("T"), T % 1000); gl.uniform1f(U("dolA"), dol(a)); gl.uniform1f(U("dolB"), dol(b)); gl.uniform1f(U("fluA"), FLUXO[a]); gl.uniform1f(U("fluB"), FLUXO[b]);
        let dir = [0, 1]; if (e.rasgo >= 0) { const [ax, ay, bx, by] = e.linha, k = W / H, dx = (bx - ax) * k, dy = by - ay, L = Math.hypot(dx, dy); dir = [dx / L, dy / L]; const nariz = ((e.x - ax) * k * dx + (e.y - ay) * dy) / L + e.h * mix(.37, .30, e.vem) /* a ponta do rasgo fica sempre embaixo do bico da lata */; gl.uniform2f(U("S"), ax * k, ay); gl.uniform1f(U("ponta"), nariz + suave(fx(e.t, .57, .88)) * 2.6); gl.uniform1f(U("abre"), .004 + .34 * e.corrida ** 1.4 + e.vem * .5 + suave(e.cobre) * 1.9); gl.uniform1f(U("sobe"), suave(e.cobre)); }
        gl.uniform1f(U("rasgo"), e.rasgo >= 0 && e.corrida > 0 ? e.rasgo + 1 : 0); gl.uniform2f(U("D"), ...dir); gl.uniform1f(U("vel"), vel); gl.drawArrays(gl.TRIANGLES, 0, 3); }, escala: 1 };
    cv.addEventListener("webglcontextlost", ev => { ev.preventDefault(); desistir(); });
    return c;
  }

  /* ================= 3. partículas ================= */
  const bolinha = (cor, dura) => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${cor},1)`); g.addColorStop(dura ? .55 : .25, `rgba(${cor},${dura ? .95 : .42})`); g.addColorStop(1, `rgba(${cor},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
  const TIPOS = {}; const tipo = k => TIPOS[k] ??= { nuvem: () => bolinha("255,226,224"), neve: () => bolinha("255,255,255", 1), po: () => bolinha("255,255,255"), areia: () => bolinha("214,122,58"), areia2: () => bolinha("243,176,104"), pedra: () => bolinha("122,48,22", 1), gota: () => bolinha("236,255,252", 1), bruma: () => bolinha("205,250,243") }[k]();
  class Particulas {
    constructor(tras, frente, max) { this.cs = [tras, frente].filter(Boolean); this.xs = this.cs.map(c => c.getContext("2d")); this.v = []; this.max = max; }
    tamanho(W, H) { this.W = W; this.H = H; const d = Math.min(devicePixelRatio || 1, 1.5); this.cs.forEach((c, i) => { const w = Math.round(W * d), h = Math.round(H * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } this.xs[i].setTransform(d, 0, 0, d, 0, 0); }); }
    por(o) { if (this.v.length < this.max) this.v.push(Object.assign({ i: 0, g: 0, ar: 1, cresce: 0, a: 1, risca: 0, giro: 0, vg: 0 }, o, { vida0: o.vida })); }
    // f = frequência por segundo; devolve quantas nascem neste quadro
    n(f, dt) { const q = f * dt; return Math.floor(q) + (Math.random() < q % 1 ? 1 : 0); }
    esporte(m, dt, p, forca = 1) { const { W, H } = this, k = Math.min(W, H) / 900, e = p.h / 520; if (forca <= .02) return; const f = (this.max > 200 ? 1 : .5) * forca, cos = Math.cos(p.r), sen = Math.sin(p.r), loc = (x, y) => [p.x + (x * cos - y * sen) * p.h, p.y + (x * sen + y * cos) * p.h];
      if (m === "ceu") { for (let i = this.n(5 * f, dt); i--;) this.por({ s: "nuvem", x: sorte(-.1, 1.1) * W, y: H * 1.15, vx: sorte(-20, 20), vy: -sorte(360, 720) * k, vida: 3, t: sorte(90, 240) * k, a: sorte(.10, .28), i: Math.random() < .3 ? 1 : 0 }); for (let i = this.n(26 * f, dt); i--;) this.por({ s: "neve", x: sorte(0, W), y: H + 20, vx: 0, vy: -sorte(900, 1700) * k, vida: 1.6, t: sorte(1.4, 2.8) * k, a: sorte(.3, .75), risca: .06, i: 0 }); }
      if (m === "neve") { const l = Math.sign(-p.r || 1); for (let i = this.n(420 * f, dt); i--;) { const fino = Math.random() < .55, [x, y] = loc(l * sorte(-.1, .56), .52 + sorte(0, .06)); this.por({ s: fino ? "neve" : "po", x, y, vx: l * sorte(40, 560) * e, vy: -sorte(120, 860) * e, g: 980 * e, vida: sorte(.6, 1.35), t: (fino ? sorte(1.4, 5.2) : sorte(20, 52)) * e, cresce: fino ? 0 : 85 * e, a: fino ? sorte(.8, 1) : sorte(.45, .85), i: fino && Math.random() < .4 ? 1 : 0 }); } for (let i = this.n(20 * f, dt); i--;) this.por({ s: "neve", x: sorte(0, 1.2) * W, y: -10, vx: -sorte(160, 420) * k, vy: sorte(140, 380) * k, vida: 4, t: sorte(2, 6) * k, a: sorte(.5, .95), risca: .025, i: Math.random() < .4 ? 1 : 0 }); }
      if (m === "deserto") { for (let i = this.n(190 * f, dt); i--;) { const [x, y] = loc(-.62 + sorte(-.12, .12), .66 + sorte(-.04, .04)); const pd = Math.random() < .25; this.por(pd ? { s: "pedra", x, y, vx: -sorte(180, 620) * e, vy: -sorte(160, 520) * e, g: 1200 * e, vida: .9, t: sorte(3, 8) * e, i: 1 } : { s: Math.random() < .5 ? "areia" : "areia2", x, y, vx: -sorte(80, 430) * e, vy: -sorte(10, 250) * e, ar: .988, vida: sorte(.8, 1.7), t: sorte(26, 70) * e, cresce: 95 * e, a: sorte(.4, .8), i: 0 }); } for (let i = this.n(14 * f, dt); i--;) this.por({ s: "areia2", x: W * 1.05, y: sorte(.3, 1) * H, vx: -sorte(500, 1300) * k, vy: sorte(-20, 20), vida: 2.4, t: sorte(1.6, 4) * k, a: .8, risca: .05, i: 0 }); }
      if (m === "mar") { for (let i = this.n(330 * f, dt); i--;) { const fino = Math.random() < .78, cauda = Math.random() < .6, [x, y] = loc(cauda ? sorte(-.72, -.4) : sorte(.3, .7), .53 + sorte(-.02, .06)); const s = cauda ? -1 : 1; this.por({ s: fino ? "gota" : "bruma", x, y, vx: s * sorte(60, 420) * e, vy: -sorte(140, 660) * e, g: 1300 * e, vida: sorte(.5, 1.1), t: (fino ? sorte(1.4, 4.6) : sorte(16, 44)) * e, cresce: fino ? 0 : 70 * e, a: fino ? sorte(.7, 1) : sorte(.35, .7), risca: fino ? .016 : 0, i: fino && Math.random() < .5 ? 1 : 0 }); } for (let i = this.n(26 * f, dt); i--;) { const a = sorte(-.4, 1.4) * Math.PI, d = .06; const cx = W * (W > H ? .3 : .5), cy = H * .5; this.por({ s: "gota", x: cx + Math.cos(a) * d * W, y: cy + Math.sin(a) * d * H, vx: Math.cos(a) * sorte(260, 800) * k, vy: Math.sin(a) * sorte(260, 800) * k, vida: 1.5, t: sorte(1.4, 4) * k, cresce: 2, a: .75, risca: .03, i: 0 }); } }
    }
    rasgo(dt, x, y, dx, dy, forca, H, vem = 0) { const k = H / 900, f = this.max > 200 ? 1 : .5; for (let i = this.n(150 * forca * f, dt); i--;) { const l = Math.random() < .5 ? -1 : 1, v = sorte(80, 560) * k; this.por({ papel: 1, x: x + sorte(-12, 12), y: y + sorte(-12, 12), vx: -dx * sorte(100, 700) * k - dy * l * v, vy: -dy * sorte(100, 700) * k + dx * l * v, g: 700 * k, vida: sorte(.6, 1.4), t: sorte(5, 20) * k, giro: sorte(0, 6), vg: sorte(-9, 9), cor: Math.random() < .72 ? "#fff" : Math.random() < .5 ? "#d40b34" : "#ffc20e", i: Math.random() < .6 * (1 - vem * .9) ? 1 : 0 }); }
      for (let i = this.n(170 * forca * f, dt); i--;) { const px = sorte(0, this.W), py = sorte(0, H), v = sorte(1800, 3600) * k; this.por({ s: "neve", x: px, y: py, vx: -dx * v, vy: -dy * v, vida: sorte(.15, .4), t: sorte(1.2, 3) * k, a: sorte(.35, .9), risca: .07, i: Math.random() < .3 ? 1 : 0 }); } }
    nuvens(dt, x, H, h, forca) { const f = this.max > 400 ? 1 : .6; for (let i = this.n(430 * f * forca, dt); i--;) { const l = sorte(-1, 1); this.por({ s: "nuvem", x: x + l * h * .34, y: H * sorte(.92, 1.04), vx: l * sorte(120, 620) * H / 900, vy: -sorte(160, 820) * H / 900 * (1.1 - Math.abs(l) * .6), g: 620 * H / 900, ar: .985, vida: sorte(.45, .95), t: sorte(50, 130) * H / 900, cresce: 90 * H / 900, a: sorte(.35, .8), i: Math.abs(l) < .7 && Math.random() < .5 ? 1 : 0 }); } }
    passo(dt, ventoY = 0, chao = null) { this.xs.forEach(x => x.clearRect(0, 0, this.W, this.H)); chao?.tras(this.xs[0]); chao?.frente(this.xs[1]); const n = []; for (const p of this.v) { p.vida -= dt; if (p.vida <= 0) continue; p.vx *= p.ar; p.vy = p.vy * p.ar + p.g * dt; p.x += p.vx * dt; p.y += (p.vy + ventoY) * dt; p.t += p.cresce * dt; p.giro += p.vg * dt; if (p.y > this.H + 300 || p.y < -300 || p.x < -300 || p.x > this.W + 300) continue; n.push(p); const x = this.xs[p.i % this.xs.length], a = p.a * Math.min(1, p.vida / p.vida0 * 2.2, (p.vida0 - p.vida) * 12);
        x.globalAlpha = lim(a); if (p.papel) { x.save(); x.translate(p.x, p.y); x.rotate(p.giro); x.scale(1, Math.cos(p.giro * 1.7)); x.fillStyle = p.cor; x.beginPath(); x.moveTo(-p.t, -p.t * .4); x.lineTo(p.t * .7, -p.t * .6); x.lineTo(p.t, p.t * .3); x.lineTo(-p.t * .5, p.t * .6); x.fill(); x.restore(); }
        else if (p.risca) { x.strokeStyle = "#fff"; if (p.s === "areia2") x.strokeStyle = "#ffd9a6"; x.lineWidth = p.t; x.lineCap = "round"; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * p.risca, p.y - p.vy * p.risca); x.stroke(); } else x.drawImage(tipo(p.s), p.x - p.t, p.y - p.t, p.t * 2, p.t * 2); } this.v = n; }
  }

  /* ================= 3b. pé no chão: sombra e marca de cada equipamento no cenário ================= */
  function criarChao(atleta) {
    const img = {}, mancha = (cor) => { const c = document.createElement("canvas"); c.width = c.height = 96; const x = c.getContext("2d", { willReadFrequently: true }), g = x.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, `rgba(${cor},.95)`); g.addColorStop(.5, `rgba(${cor},.55)`); g.addColorStop(1, `rgba(${cor},0)`); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return c; };
    const somNeve = mancha("38,72,138"), somAreia = mancha("58,18,6"), somMar = mancha("2,62,86"), fio = mancha("244,255,254"), rodas = $$(".roda", atleta), MATRIZ = ["matrix(.9992,.0395,.0072,1.1579,0,0)", "matrix(.9992,.0395,-.0074,1.0189,0,0)"];
    // cada nuvem: imagem, x (fração da tela), largura (em alturas de lata), velocidade, camada (1 = na frente da lata), atraso
    const NUVENS = [[1, .74, 1.5, .16, 0, .1], [3, .95, 1.2, .13, 0, .55], [2, .80, .8, .10, 0, .85], [2, .62, .9, .12, 0, 1.2], [1, -.30, 1.25, .30, 1, .15], [3, .34, 1.15, .30, 1, .73], [2, -.10, 1.35, .30, 1, 1.32]];
    let med = {}, giro = 0, s = 0, p = 0, trilha = [];
    const mod = (a, b) => ((a % b) + b) % b;
    const oval = (x, m, cx, cy, rx, ry, ang, a) => { if (a < .01) return; x.save(); x.globalAlpha = lim(a); x.translate(cx, cy); x.rotate(ang); x.drawImage(m, -rx, -ry, rx * 2, ry * 2); x.restore(); };
    return {
      carregar() { for (const n of ["nuvem-1", "nuvem-2", "nuvem-3", "risco-neve", "marca-pneu", "espuma"]) { const i = new Image(); i.src = `img/${n}.webp`; i.decode().then(() => { img[n] = i; }).catch(() => {}); } },
      // onde fica cada equipamento, em alturas de lata, a partir do centro dela
      medir() { const h = atleta.offsetHeight, els = $$("[data-equip]", atleta); if (!h || els.some(el => !el.offsetHeight)) return false; med = {}; for (const el of els) med[el.dataset.equip] = { w: el.offsetWidth / h, h: el.offsetHeight / h, y: el.offsetTop / h - .5 }; return true; },
      rodar(dt, vu) { giro = (giro + dt * 5 + vu * dt * 5) % (Math.PI * 2); rodas.forEach((r, i) => { r.style.transform = `translate(-50%, -50%) ${MATRIZ[i]} rotate(${giro.toFixed(3)}rad)`; }); },
      // quanto cada mundo está inteiro na tela: some quando o rasgo começa e volta quando ele termina
      em(m, e) { return e.rasgo < 0 ? +(MUNDOS[e.mundo] === m) : MUNDOS[e.rasgo] === m ? 1 - fx(e.t, 0, .12) : MUNDOS[e.rasgo + 1] === m ? fx(e.t, .86, 1) : 0; },
      tras(x, e, u, T, dt, a, W, H) { const largo = W > H, cos = Math.cos(a.r), sen = Math.sin(a.r), na = (lx, ly) => [a.x + (lx * cos - ly * sen) * a.h, a.y + (lx * sen + ly * cos) * a.h];
        // a trilha guarda por onde a prancha passou: o rumo de cada instante vira a curva que fica para trás
        const rumo = lim(-a.r * 180 / Math.PI / 9, -1.2, 1.2); s += dt * .34; p += rumo * dt * .34 * .42; trilha.push([s, p]); while (trilha.length > 2 && trilha[1][0] < s - 1) trilha.shift();
        let f = this.em("ceu", e) * fx(u, .62, .95); if (f > .01) this.nuvens(x, 0, f, u, T, a, W, H);
        f = this.em("neve", e); if (f > .01 && med.neve) { const [cx, cy] = na(0, med.neve.y + med.neve.h * .86), yh = cy - H * .115, i = img["risco-neve"];
          if (i) { let k = trilha.length - 1; const passo = Math.max(3, H * .0045), eixo = y => { const g = (y - yh) / (cy - yh), D = 1 - 1 / g; while (k > 0 && trilha[k][0] > s - D) k--; const q = trilha[k], q2 = trilha[Math.min(k + 1, trilha.length - 1)]; return [cx + ((q2[0] > q[0] ? mix(q[1], q2[1], fx(s - D, q[0], q2[0])) : q[1]) - p) * a.h * g, g, D]; };
            let [X, g, D] = eixo(cy); for (let y = cy; y < H; y += passo) { const [X2, g2, D2] = eixo(y + passo), w = a.h * .135 * g, m = (X + X2) / 2; x.save(); x.globalAlpha = f * .92 * fx(y, cy - 1, cy + H * .012) * (1 - fx(y, H * .90, H)) * (largo ? 1 - .75 * fx(m, W * .50, W * .58) : 1 - .6 * fx(y, H * .64, H * .69)); x.translate(X, y); x.transform(1, 0, (X2 - X) / passo, 1, 0, 0); x.drawImage(i, 0, mod((D - s) * 3, 1) * 504, 256, 7, -w / 2, 0, w, passo + .7); x.restore(); X = X2; g = g2; D = D2; } x.globalAlpha = 1; }
          oval(x, somNeve, cx, cy + a.h * .045, a.h * med.neve.w * .52, a.h * .085, a.r, f * .85); }
        f = this.em("deserto", e); if (f > .01 && med.deserto) { const m = med.deserto, [bx, by] = na((.1673 - .5) * m.w, m.y + .912 * m.h), [dx, dy] = na((.7717 - .5) * m.w, m.y + .994 * m.h), ang = Math.atan2(dy - by, dx - bx), L = Math.hypot(dx - bx, dy - by), i = img["marca-pneu"], onde = k => { const q = k * 1.1 / (1 + .1 * k); return [dx + (bx - dx) * q, dy + (by - dy) * q, 1 / (1 + .1 * k)]; };
          if (i) { const N = .115, of = mod(giro / (Math.PI * 2) * N * 8, N); for (let k = of - N; k < 4; k += N) { const ini = Math.max(k, 0), [ax, ay, g] = onde(ini), [zx] = onde(k + N); if (ax < -40) break; const al = largo ? fx(ax, W * .30, W * .40) : 1, c = (ini - k) / N, w = (ax - zx) / Math.cos(ang), t = a.h * .085 * g; x.save(); x.globalAlpha = f * al * .85; x.translate(ax, ay); x.rotate(ang); x.scale(-1, 1); x.drawImage(i, c * 32, 0, 32 * (1 - c), 128, 0, -t * .5, w + .6, t); x.restore(); } }
          oval(x, somAreia, (bx + dx) / 2, (by + dy) / 2 + a.h * .012, L * .80, a.h * .085, ang, f * .5); oval(x, somAreia, bx, by, a.h * .24, a.h * .04, ang, f * .85); oval(x, somAreia, dx, dy, a.h * .28, a.h * .046, ang, f * .9); }
        f = this.em("mar", e) * fx(u, 5.3, 5.5); if (f > .01 && med.mar) { const m = med.mar, [cx, cy] = na(-.02 * m.w, m.y + m.h * .80), xf = W * (largo ? FUGA.mar[0] : .5), base = Math.min(H * (1 - FUGA.mar[1]), cy - H * .10), fim = largo ? H * 1.02 : Math.max(cy + 40, H * .665), i = img.espuma, bw = m.w * a.h;
          oval(x, somMar, cx, cy + a.h * .03, bw * .52, a.h * .11, a.r, f * .7);
          if (i) { x.save(); x.translate(cx, cy); x.rotate(a.r * .85); const passo = Math.max(3, H * .005); for (let y = 0; y < fim - cy; y += passo) { const g = (cy + y - base) / (cy - base), w = bw * (.84 + (g - 1) * .30), X = (cx - xf) * (g - 1) * .35 - bw * .05 * g, q = y / (fim - cy); x.globalAlpha = f * .95 * (1 - q) ** 1.25 * fx(y, -1, H * .012); x.drawImage(i, 0, mod(Math.log(g) * .8 - T * .75, 1) * 504, 512, 8, X - w / 2, y, w, passo + 1); } x.restore(); }
          for (let k = 0; k < 9; k++) { const q = (k + .5) / 9 - .5, o = Math.sin(T * 7 + k * 2.1); oval(x, fio, cx + q * bw * .86 * cos - a.h * .02 * sen, cy + q * bw * .86 * sen + a.h * (.028 + .008 * o - q * q * .10), bw * .085, a.h * (.034 + .010 * o), a.r, f * .9); } }
        x.globalAlpha = 1; },
      frente(x, e, u, T, a, W, H) { const f = this.em("ceu", e) * fx(u, .62, .95); if (f > .01) this.nuvens(x, 1, f, u, T, a, W, H); x.globalAlpha = 1; },
      // as nuvens sobem porque a lata desce; as da frente se desfazem antes de chegar ao selo da embalagem, e nenhuma passa atrás do texto
      nuvens(x, camada, f, u, T, a, W, H) { const largo = W > H, base = largo ? a.h : a.h * 1.1, teto = W > 760 || H / W < 2.06 ? .60 : .66; for (const [n, px, tam, v, c, atraso] of NUVENS) { const i = img[`nuvem-${n}`]; if (c !== camada || !i) continue; const w = base * tam, h = w * 440 / 760, y = H * 1.28 - mod((T * v + u * v * 5 + atraso) * H, H * 1.75), cx = c ? a.x + px * a.h : largo ? px * W : (px - .28) * 1.35 * W; let al = c ? fx(y, a.y + a.h * .14, a.y + a.h * .34) * .96 : .9 * fx(y, H * .04, H * .22); if (!largo) al *= 1 - fx(y + h * .35, H * teto, H * (teto + .10)); else al *= fx(cx - w * .46, W * .40, W * .47); if (al < .01) continue; x.globalAlpha = f * al; x.drawImage(i, cx - w / 2, y - h / 2, w, h); } },
    };
  }

  /* ================= 1. o motor ================= */
  const secao = $("#travessia"), palco = $(".palco"), atleta = $("#atleta"), menu = $(".menu"); let cenario = null, W = 1, H = 1;
  function desistir() { vivo = false; raiz.classList.remove("vivo"); }
  if (vivo) { try { cenario = criarCenario($("#cenario")); } catch (x) { console.warn(x); } if (!cenario) desistir(); }

  if (vivo) {
    const equips = $$("[data-equip]", atleta).map(el => [el.dataset.equip, el]), luzes = $$("[data-luz]", atleta).map(el => [el.dataset.luz, el]), risco = $(".risco", atleta);
    const falas = Object.keys(falaEm).map(k => [falaEm[k], $(`[data-mundo=${k}] .fala`)]), letras = $$(".asas-palavra i"), frase = $(".asas-frase"), topoTxt = $(".topo-texto"), botoes = $$("[data-ir]");
    const part = new Particulas($("#particulas-tras"), $("#particulas-frente"), innerWidth > 760 ? 900 : 340); let chega = 0, espera = 0, calmos = 0, medirChao = true; const lataViva = $("#atleta .lata"), chao = criarChao(atleta); let mouse = [0, 0], alvoM = [0, 0], u = null, antes = 0, T = 0, lento = 0, quadros = 0, atual = "";
    /* do mar para o mural: uma cópia da lata salta da prancha, dá uma volta no ar e pousa no lugar da primeira lata do mural.
       z = quanto a página rolou depois da travessia (em telas); como a cópia mora no palco, no pouso ela já anda junto com a página */
    const muro = $("#muro"), vaga = $(".faixa img", muro), lataLuz = $(".lata-luz", atleta), viajante = atleta.cloneNode(false); viajante.id = "viajante"; viajante.style.visibility = "hidden"; viajante.append(lataLuz.cloneNode(true)); $$(".luz:not(.luz--mar)", viajante).forEach(l => l.remove()); atleta.after(viajante); const luzMar = $(".luz--mar", viajante); let z = 0, prontas = false;
    const alvoZ = () => lim((scrollY - secao.offsetTop) / H - FIM, 0, 1.2);
    const pousar = () => { muro.classList.add("pista", "pousada"); if (!muro.classList.contains("chegou")) { muro.classList.add("chegou"); setTimeout(() => muro.classList.add("pousou"), 1900); } viajante.style.visibility = lataLuz.style.visibility = "hidden"; secao.classList.remove("saindo"); };
    muro.addEventListener("focusin", () => { if (!muro.classList.contains("chegou")) { z = 1.2; pousar(); } });
    const viajar = (a, dt) => { if (!prontas && u > 5.4) { prontas = true; $$("img", muro).reduce((f, i) => f.then(() => i.decode()).catch(() => {}), Promise.resolve()); } /* abre as latas do mural uma a uma, ainda no mar, para o pouso não engasgar */ const al = alvoZ(); z = Math.abs(al - z) < .0004 ? al : mix(z, al, 1 - Math.exp(-dt * 10));
      if (z <= 0) { if (secao.classList.contains("saindo") || muro.classList.contains("pousada")) { secao.classList.remove("saindo"); muro.classList.remove("pousada"); viajante.style.visibility = "hidden"; lataLuz.style.visibility = ""; } return; }
      let bx = vaga.offsetWidth / 2, by = vaga.offsetHeight / 2; for (let el = vaga; el; el = el.offsetParent) { bx += el.offsetLeft; by += el.offsetTop; } by -= secao.offsetTop + secao.offsetHeight - H; const bh = vaga.offsetHeight, fim = lim((by + bh / 2 + 56) / H - 1, .45, .97), p = lim(z / fim);
      if (p > .996) { if (!muro.classList.contains("pousada")) pousar(); return; }
      secao.classList.add("saindo"); muro.classList.remove("pousada"); if (p > .3) muro.classList.add("pista"); viajante.style.visibility = "visible"; lataLuz.style.visibility = "hidden";
      const k = mix(suave(p), p * p, .5), r = mix(a.r, -360, suave(fx(p, .06, .94))), g = r * Math.PI / 180, cos = Math.abs(Math.cos(g)), sen = Math.abs(Math.sin(g)), teto = menu.offsetHeight + 8, solto = 1 - fx(p, .88, 1);
      const h = Math.min(mix(a.h, bh, suave(p)) * (1 + .28 * Math.sin(Math.PI * p)), solto > 0 ? Math.min((H - teto - 10) / (cos + .4 * sen), (W - 36) / (.4 * cos + sen)) : 9e9), mw = h * (.4 * cos + sen) / 2, mh = h * (cos + .4 * sen) / 2, dentro = (v, m, M) => mix(v, m > M ? (m + M) / 2 : lim(v, m, M), solto);
      const x = dentro(mix(a.x, bx, suave(p)), mw + 6, W - mw - 6), y = dentro(mix(a.y, by, k) - H * .15 * Math.sin(Math.PI * p ** .7), z * H + teto + mh, (z + 1) * H - mh - 6);
      viajante.style.height = atleta.style.height; viajante.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) perspective(1400px) rotate(${r.toFixed(2)}deg) rotateY(${(a.ry * (1 - p)).toFixed(2)}deg) scale(${(h / H / 1.1).toFixed(4)})`; luzMar.style.opacity = (.62 * (1 - p)).toFixed(3); };
    const alvoU = () => lim((scrollY - secao.offsetTop) / H, 0, FIM);
    const medir = () => { W = palco.clientWidth; H = palco.clientHeight; part.tamanho(W, H); medirChao = true; cenario.preparar(W <= H).catch(desistir); };
    addEventListener("resize", medir); medir(); u = alvoU();
    if (matchMedia("(pointer: fine)").matches) addEventListener("pointermove", ev => { alvoM = [ev.clientX / innerWidth * 2 - 1, 1 - ev.clientY / innerHeight * 2]; }, { passive: true });
    botoes.forEach(b => b.addEventListener("click", () => scrollTo({ top: secao.offsetTop + CENTRO[b.dataset.ir] * H, behavior: "smooth" })));

    const quadro = agora => { requestAnimationFrame(quadro); if (!vivo) return; const dt = Math.min(.05, (agora - antes) / 1000 || .016); antes = agora;
      if (document.hidden) return; if (scrollY > secao.offsetTop + secao.offsetHeight + 60) { if (!muro.classList.contains("pousada")) pousar(); z = 1.2; return; } T += dt;
      // qualidade cai sozinha em máquina lenta
      quadros++; if (dt > .030) lento++; if (quadros > 90) { if (lento > 45 && cenario.escala > .5) cenario.escala *= .8; quadros = lento = 0; }
      const al = alvoU(), u0 = u; u = Math.abs(al - u) < .0004 ? al : mix(u, al, 1 - Math.exp(-dt * 10)); const vu = (u - u0) / dt; mouse = mouse.map((m, i) => mix(m, alvoM[i], 1 - Math.exp(-dt * 5)));
      // chegada: ao abrir a página no topo, a lata sobe das nuvens e as letras pulam. Uma vez só; se a pessoa rolar, ela se dissolve na queda
      if (chega !== null) { espera += dt; calmos = cenario.pronto && lataViva.complete && dt < .034 ? calmos + 1 : 0; if (alvoU() > .3 || chega > 1.7) { chega = null; cenario.soltar(); chao.carregar(); } else if (chega || calmos > 2 || espera > 2) chega += dt; }
      const ch = chega, forcaCh = ch === null ? 0 : 1 - fx(u, .02, .25), onda = (k, w) => ch === null ? 0 : Math.exp(-k * ch) * Math.cos(w * ch) * forcaCh, sopro = ch === null ? 0 : Math.exp(-4.5 * ch) * forcaCh;
      const e = estado(u, W, H); if (forcaCh) { const s = onda(4.2, 5); e.y += (s < 0 ? s * .45 : s) * .98; e.h *= 1 - onda(4, 4) * .5; e.r -= onda(3.8, 6) * 30; }
      const queda = Math.sin(Math.PI * fx(u, .08, .92)); const vel = Math.max(e.disparo, sopro * .8, queda * .22, lim(Math.abs(vu) * .05, 0, .16));
      if (cenario.pronto) cenario.desenhar(e, T, mouse, vel, W, H);
      const calmo = 1 - e.disparo, bx = Math.sin(T * 1.1) * .004 * calmo, by = Math.sin(T * 1.7) * .006 * calmo, tremor = e.disparo * 2.2;
      const x = (e.x + bx) * W + sorte(-tremor, tremor), y = (e.y + by) * H + sorte(-tremor, tremor), h = e.h * H, r = e.r + (Math.sin(T * 1.3) * 1.2 + Math.sin(T * 2.1) * ((W > H ? 4.5 : 3) * chao.em("neve", e) + 2 * chao.em("mar", e) * (1 - fx(alvoZ(), 0, .05)))) * calmo, ry = lim(vu * 5, -14, 14) + mouse[0] * 7;
      atleta.style.height = (H * 1.1).toFixed(1) + "px"; if (medirChao) medirChao = !chao.medir(); atleta.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) perspective(1400px) rotate(${r.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateX(${(-e.vem * 20).toFixed(2)}deg) scale(${(e.h / 1.1).toFixed(4)})`;
      viajar({ x, y, h, r, ry }, dt);
      for (const [k, el] of equips) { const v = equipEm[k](u); el.style.visibility = v < .01 ? "hidden" : "visible"; el.style.opacity = lim(v * 1.6).toFixed(3); el.style.transform = `translateX(-50%) ${k === "ceu" ? `scale(${mix(.2, 1, v).toFixed(3)})` : `translateY(${((1 - v) * 60).toFixed(1)}%) rotate(${((1 - v) * 18).toFixed(1)}deg) scale(${mix(.6, 1, v).toFixed(3)})`}`; el.style.transformOrigin = k === "ceu" ? "50% 100%" : "50% 50%"; }
      const peso = { ceu: 1 - fx(u, 1.75, 2.1), neve: fx(u, 1.75, 2.1) - fx(u, 3.35, 3.7), deserto: fx(u, 3.35, 3.7) - fx(u, 4.95, 5.3), mar: fx(u, 4.95, 5.3) }; for (const [k, el] of luzes) el.style.opacity = (lim(peso[k]) * .62).toFixed(3);
      risco.style.opacity = lim(e.disparo * 1.1 + queda * .12 + sopro * 1.3).toFixed(3);
      // textos
      for (const [[a, b, c, d], el] of falas) { const en = saida(fx(u, a, b)), sa = fx(u, c, d); el.style.opacity = (en * (1 - sa)).toFixed(3); el.style.transform = W > 760 ? `translate3d(${((1 - en) * 60 - sa * 90).toFixed(1)}px, 0, 0) skewX(${((1 - en) * -10 + sa * 10).toFixed(2)}deg)` : `translate3d(0, ${((1 - en) * 36 - sa * 48).toFixed(1)}px, 0)`; el.style.visibility = en * (1 - sa) < .01 ? "hidden" : "visible"; }
      const some = fx(u, .04, .62); letras.forEach((l, i) => { const v = 1 + [.5, 1.3, .2, .4, 1.5, .7][i], bate = ch === null ? 0 : Math.max(0, ch - .2 - Math.abs(i - 2.5) * .055), salto = bate ? Math.exp(-3.6 * bate) * Math.sin(8.5 * bate) * forcaCh : 0; l.style.transform = `translateY(${(-some * v * H * .55 - Math.abs(salto) * W * (W > 760 ? .085 : .035)).toFixed(1)}px) rotate(${(some * (i - 2.5) * 7 + salto * (i - 2.5) * 5).toFixed(1)}deg)`; l.style.opacity = (1 - fx(some, .45, 1)).toFixed(3); }); for (const el of [frase, topoTxt]) { el.style.opacity = ((1 - fx(u, .04, .28)) * (el === topoTxt && ch !== null ? fx(ch, .7, 1.15) : 1)).toFixed(3); el.style.transform = `translateY(${(-some * H * .5).toFixed(1)}px)`; }
      // partículas (num salto longo, as da cena de onde se saiu não acompanham)
      const salto = Math.abs(al - u) > 1; if (salto) part.v.length = 0;
      const m = MUNDOS[e.mundo], pose = { x, y, h, r: r * Math.PI / 180 }; if (salto) ; else if (e.rasgo < 0 || e.t < .12) part.esporte(e.rasgo < 0 ? m : MUNDOS[e.rasgo], dt, pose, u < .5 && m === "ceu" ? .4 + queda : 1); else if (e.t > .8) part.esporte(MUNDOS[e.rasgo + 1], dt, pose, fx(e.t, .8, 1));
      if (!salto && e.disparo > .05) { const a = e.ang * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a); part.rasgo(dt, x + dx * h * .4, y + dy * h * .4, dx, dy, e.disparo, H, e.vem); } if (chega > 0 && chega < .24) part.nuvens(dt, x, H, h, forcaCh); part.passo(dt, -queda * 500, { tras: x => chao.tras(x, e, u, T, dt, pose, W, H), frente: x => chao.frente(x, e, u, T, pose, W, H) }); if (u > 3.2 && u < 5) chao.rodar(dt, vu);
      $(".rota").classList.toggle("longe", u < .5 || menu.classList.contains("cheio")); const onde = u < .7 ? "" : MUNDOS[e.rasgo >= 0 ? e.rasgo + (e.t > .5 ? 1 : 0) : e.mundo]; if (onde !== atual) { part.v.forEach(p => { if (!p.papel) p.vida = Math.min(p.vida, .25); }); atual = onde; botoes.forEach(b => b.dataset.ir === onde ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")); }
    }; requestAnimationFrame(quadro);
    window.__voo = { ir: v => scrollTo({ top: secao.offsetTop + v * H, behavior: "instant" }), u: () => u };
  }

  /* depois da travessia o menu ganha fundo cheio pra continuar legível */
  const corMenu = () => menu.classList.toggle("cheio", $("#linha").getBoundingClientRect().top < (vivo ? innerHeight - 40 : 60)); addEventListener("scroll", corMenu, { passive: true }); addEventListener("resize", corMenu); corMenu();

  /* ================= 4. chegadas ================= */
  if (!vivo) $("#muro").classList.add("chegou", "pousou"); /* com a travessia viva, quem abre o mural é o pouso da lata */

  /* ================= 6. o que tem na lata: raio-x ================= */
  if (vivo) {
    const sec = $("#dentro"), pal = $(".dentro-palco", sec), caixa = $(".dentro-caixa", sec), luz = $("#raio-luz"), cv = $("#raio"), cx = cv.getContext("2d", { willReadFrequently: true }), fatos = $$(".fatos > div", sec).map(el => ({ el, y: 0 }));
    // quando a luz toca um número, ele sobe até o valor em meio segundo (antes disso fica escondido, para nunca mostrar um valor errado parado); leitor de tela recebe sempre o valor final
    for (const f of fatos) { const st = $("strong", f.el), m = st.textContent.match(/^(\d+)( .+)$/); if (m) { f.final = st.innerHTML; f.st = st; f.ate = +m[1]; st.innerHTML = `<span class="so-leitor">${st.textContent}</span><b aria-hidden="true"></b>`; f.b = $("b", st); f.un = m[2]; f.b.textContent = st.firstChild.textContent; f.n = 0; } }
    const faixa = () => { const presa = getComputedStyle(pal).position === "sticky", a = sec.offsetTop, H = innerHeight; return presa ? [a, a + sec.offsetHeight - pal.offsetHeight] : [a - H * .5, a + sec.offsetHeight - H]; };
    const medir = () => { const c = caixa.getBoundingClientRect(); for (const f of fatos) { const r = $("strong", f.el).getBoundingClientRect(); f.y = lim((r.top + r.height / 2 - c.top) / c.height, .1, .93); } };
    const bolhas = [...Array(46)].map(() => ({ x: sorte(.07, .93), y: Math.random(), r: sorte(.0025, .011), v: sorte(.06, .17), f: sorte(0, 6) })); let q = 0, sujo = false, vis = false, ant = 0, T = 0, inteiro = false, L = 0, A = 0;
    const novoTam = () => { const d = Math.min(devicePixelRatio || 1, 2); L = Math.round(caixa.clientWidth * d); A = Math.round(caixa.clientHeight * d); if (cv.width !== L || cv.height !== A) { cv.width = L; cv.height = A; prepara(); } medir(); };
    // desenho pelo processador (willReadFrequently): na placa de vídeo, a primeira vez travava a página por 0,2 s
    // a silhueta e a lata de vidro ficam prontas, já no tamanho certo, antes de a cena aparecer
    let forma = null, vidro = null, vazio, cheio, pedido = 0, fotos; const prepara = async () => { const n = ++pedido, l = L, a = A; if (!l || !a) return; try { fotos ||= Promise.all(["img/lata-gigante.webp", "img/lata-vidro.webp"].map(u => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.blob(); }))); const [f, v] = await Promise.all((await fotos).map(b => createImageBitmap(b, { resizeWidth: l, resizeHeight: a, resizeQuality: "high" }))); if (n !== pedido) { f.close(); v.close(); return; } forma?.close(); vidro?.close(); forma = f; vidro = v; pinta(); sujo = true; } catch { fotos = null; } };
    addEventListener("resize", novoTam); new IntersectionObserver(es => { vis = es.at(-1).isIntersecting; if (vis) { novoTam(); if (!forma) prepara(); } }, { rootMargin: "120% 0px" }).observe(sec); document.fonts?.ready.then(novoTam);
    // fundo do líquido e vazio do topo, já recortados na silhueta: pintados uma vez por tamanho de tela
    const pinta = () => { const nova = f => { const c = document.createElement("canvas"); c.width = L; c.height = A; const x = c.getContext("2d", { willReadFrequently: true }); f(x); x.globalCompositeOperation = "destination-in"; x.drawImage(forma, 0, 0); return c; };
      vazio = nova(x => { x.fillStyle = "#3a1c08"; x.fillRect(0, 0, L, A); });
      cheio = nova(x => { const g = x.createLinearGradient(0, 0, L, 0), v = x.createLinearGradient(0, A * .075, 0, A); [[0, "#7a3500"], [.12, "#b96a06"], [.36, "#f2a41c"], [.6, "#ffc84c"], [.84, "#d8860f"], [1, "#7a3500"]].forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fillRect(0, 0, L, A); v.addColorStop(0, "#fff0b866"); v.addColorStop(.14, "#fff0b800"); v.addColorStop(.7, "#7a350000"); v.addColorStop(1, "#7a350099"); x.fillStyle = v; x.fillRect(0, 0, L, A); }); };
    const liquido = (dt, ate) => { cx.clearRect(0, 0, L, A); if (!forma || ate <= 0) return; cx.save(); cx.beginPath(); cx.rect(0, 0, L, Math.ceil(A * ate)); cx.clip(); const nivel = A * .075, topo = Math.floor(nivel - A * .007), base = Math.ceil(nivel + A * .007);
      cx.drawImage(vazio, 0, 0, L, base, 0, 0, L, base); cx.save(); cx.beginPath(); cx.moveTo(0, base); for (let x = 0; x <= L + 8; x += 8) cx.lineTo(x, nivel + Math.sin(x / L * 7 + T * 2.1) * A * .0035 + Math.sin(x / L * 13 - T * 3.2) * A * .002); cx.lineTo(L + 8, base); cx.clip(); cx.drawImage(cheio, 0, topo, L, base - topo, 0, topo, L, base - topo); cx.restore(); cx.drawImage(cheio, 0, base, L, A - base, 0, base, L, A - base);
      for (const b of bolhas) { b.y -= b.v * dt * (1 + b.r * 40); if (b.y < .08) { b.y = 1.02; b.x = sorte(.07, .93); } if (b.y > ate + .02) continue; const x = (b.x + Math.sin(T * 2.4 + b.f) * .008) * L, y = b.y * A, r = b.r * A; cx.globalAlpha = lim((b.y - .08) * 9) * .8; cx.strokeStyle = "#fff6d4"; cx.lineWidth = Math.max(1, r * .22); cx.fillStyle = "#fff3c23d"; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(x - r * .35, y - r * .35, r * .24, 0, 7); cx.fill(); } cx.globalAlpha = 1; cx.drawImage(vidro, 0, 0); cx.restore(); };
    const inteiroJa = () => { for (const f of fatos) { f.el.classList.remove("acesa", "atual"); if (f.st) f.st.innerHTML = f.final; } inteiro = true; };
    const passo = t => { if (!vivo) { if (!inteiro) inteiroJa(); return; } requestAnimationFrame(passo); const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; if (!vis || document.hidden) return; T += dt; const [a, b] = faixa(), al = fx(scrollY, a, b); q = Math.abs(al - q) < .0005 ? al : mix(q, al, 1 - Math.exp(-dt * 9));
      const y = fx(q, .03, .84), some = 1 - fx(q, .84, .9); luz.style.transform = `translateY(${(y * caixa.clientHeight).toFixed(1)}px)`; luz.style.opacity = (fx(q, .005, .04) * some).toFixed(3); if (y > 0 || sujo) liquido(dt, y); sujo = y > 0;
      let atual = null; for (const f of fatos) { const on = y >= f.y - .005; f.el.classList.toggle("acesa", on); if (on && (!atual || f.y >= atual.y)) atual = f; if (f.b) { f.n = on ? Math.min(1, f.n + dt / .55) : 0; const n = String(Math.round(f.ate * (on ? saida(f.n) : 1))) + f.un; if (f.b.textContent !== n) f.b.textContent = n; } } for (const f of fatos) f.el.classList.toggle("atual", f === atual); }; requestAnimationFrame(passo);
    // o atalho do menu leva até o fim da cena, com tudo aceso
    $$('a[href="#dentro"]').forEach(l => l.addEventListener("click", ev => { ev.preventDefault(); const [a, b] = faixa(); scrollTo({ top: mix(a, b, .97), behavior: "smooth" }); }));
  }

  /* ================= 7. fecho: esquadrilha de sabores ================= */
  if (vivo) {
    const sec = $("#fecho"), esq = $("#esquadrilha"), cv = $("#fumaca"), cx = cv.getContext("2d"), R = .75, DUR = 2.5, VIDA = 2.8;
    let W = 0, H = 0, T = -1, ant = 0, fila = .16, parado = 0, ultimo = 0, vis = false, prontas = false, limpo = true;
    // cada sabor tem a sua fumaça, pintada uma vez só
    const latas = $$("img", esq).map((el, i) => { const c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }), g = x.createRadialGradient(48, 48, 0, 48, 48, 48), cor = el.dataset.fumo; c.width = c.height = 96; g.addColorStop(0, cor + "ee"); g.addColorStop(.45, cor + "88"); g.addColorStop(1, cor + "00"); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return { el, fumo: c, lado: i < 4 ? -1 : 1, n: i < 4 ? 3 - i : i - 4, sopros: [] }; });
    const bez = (a, b, c, d, t) => { const m = 1 - t; return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d; };
    // duas filas saem das nuvens em lados opostos, cruzam no centro e abrem em leque para cima, até o lugar de cada uma na asa; nunca passam da borda da cena
    const pose = (l, t) => {
      const q0 = lim(t), k = mix(suave(q0), 1 - (1 - q0) ** 2, .5), m = W / 2, raia = l.lado * H * .045, x = q => bez(m - l.lado * W * .4, m - l.lado * W * .06, mix(m, l.x, 1.12), l.x, q), y = q => bez(H * .7 + raia, H * .56 + raia, l.y + H * .2, l.y, q), e = mix(.13, 1, fx(k, .22, 1) ** 1.7);
      let rumo = Math.atan2(x(k + .01) - x(k - .01), y(k - .01) - y(k + .01)) * 180 / Math.PI - l.g; rumo -= Math.round(rumo / 360) * 360;
      const g = l.g + rumo * (1 - suave(fx(k, .66, 1))), r = g * Math.PI / 180, s = Math.abs(Math.sin(r)), c = Math.abs(Math.cos(r)), mw = (l.w * c + l.h * s) * e / 2 + 4, mh = (l.w * s + l.h * c) * e / 2 + 4;
      return { x: Math.min(W - mw, Math.max(mw, x(k))), y: Math.min(H - mh, Math.max(mh, y(k))), e, g, r };
    };
    const medir = () => {
      W = sec.clientWidth; H = sec.clientHeight; fila = W < H ? .24 : .16; const w = Math.round(W * R), h = Math.round(H * R); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      for (const l of latas) {
        l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; l.x = esq.offsetLeft + l.el.offsetLeft + l.w / 2; l.y = esq.offsetTop + l.el.offsetTop + l.h / 2; l.g = parseFloat(getComputedStyle(l.el).getPropertyValue("--g")) || 0; l.sopros = []; let px = -1e4, py = 0;
        for (let t = 0; t < .97; t += .004) { const p = pose(l, t), sx = p.x - Math.sin(p.r) * l.h * p.e * .46, sy = p.y + Math.cos(p.r) * l.h * p.e * .46; if (Math.hypot(sx - px, sy - py) < Math.max(5, l.h * p.e * .075)) continue; px = sx; py = sy; l.sopros.push({ t: t * DUR + l.n * fila, x: sx, y: sy, r: l.h * mix(.24, 1, p.e) * sorte(.1, .14), dx: sorte(-14, 14), dy: sorte(-12, 6) }); }
      }
    };
    const apaga = () => { cx.clearRect(0, 0, cv.width, cv.height); limpo = true; };
    const guarda = () => { T = -1; for (const l of latas) l.el.style.opacity = 0; apaga(); }, solta = () => { for (const l of latas) l.el.style.opacity = l.el.style.transform = ""; apaga(); };
    const passo = t => {
      if (!vivo) return solta(); requestAnimationFrame(passo); const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; if (!vis || document.hidden) return;
      if (T < 0) { const topo = sec.getBoundingClientRect().top; parado = Math.abs(topo - ultimo) < 1 ? parado + dt : 0; ultimo = topo; if (!prontas || topo > innerHeight * (parado > .45 ? .55 : .18)) return; medir(); T = 0; } T += dt;
      latas.forEach((l, i) => { const q = (T - l.n * fila) / DUR, p = pose(l, q), f = suave(fx(q, .9, 1.5)); p.y += Math.sin(T * 1.25 + i * 1.1) * l.h * .013 * f; p.g += Math.sin(T * .9 + i * 1.7) * .9 * f; l.el.style.opacity = fx(q, 0, .07).toFixed(2); l.el.style.transform = `translate(${(p.x - l.x).toFixed(1)}px, ${(p.y - l.y).toFixed(1)}px) rotate(${p.g.toFixed(2)}deg) scale(${p.e.toFixed(3)})`; });
      if (T > DUR + VIDA + 1) { if (!limpo) apaga(); return; }
      cx.clearRect(0, 0, cv.width, cv.height); limpo = false;
      for (const l of latas) for (const s of l.sopros) { const d = T - s.t; if (d < 0 || d > VIDA) continue; const r = s.r * (.75 + d * .75) * R; cx.globalAlpha = .8 * (1 - d / VIDA) ** 1.3; cx.drawImage(l.fumo, (s.x + s.dx * d) * R - r, (s.y + s.dy * d) * R - r, r * 2, r * 2); }
      cx.globalAlpha = 1;
    };
    guarda(); addEventListener("resize", () => { if (T >= 0) medir(); });
    new IntersectionObserver((es, o) => { if (!es.at(-1).isIntersecting) return; o.disconnect(); const fim = () => prontas = true; Promise.allSettled(latas.map(l => { l.el.loading = "eager"; return l.el.decode(); })).then(fim); setTimeout(fim, 4000); }, { rootMargin: "150% 0px" }).observe(sec);
    // saiu da tela, guarda; quem volta vê a esquadrilha de novo
    new IntersectionObserver(es => { vis = es.at(-1).isIntersecting; if (!vis && T >= 0) guarda(); }).observe(sec); requestAnimationFrame(passo);
  }

  /* ================= 5. escolha seu voo ================= */
  const voo = $("#voo"), vLata = $("#voo-lata"), vAtl = $("#voo-atleta"), resumo = $("#voo-resumo"), FRASE = { ceu: "de paraquedas", neve: "na prancha", deserto: "na trilha", mar: "no tubo" };
  const fundos = $$(".voo-fundo"), bE = $$(".esportes button"), bS = $$(".sabores button"); let zT;
  const dizer = () => { const n = bS.find(b => b.dataset.s === voo.dataset.sabor).dataset.nome; resumo.textContent = `${n} ${FRASE[voo.dataset.esporte]}.`; vLata.alt = `Lata de Red Bull ${n} ${FRASE[voo.dataset.esporte]}`; };
  const reanimar = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  function esporte(k) { if (k === voo.dataset.esporte || voando) return; fundos.forEach(f => { f.classList.remove("antes", "rasga"); if (f.classList.contains("ativo")) f.classList.replace("ativo", "antes"); if (f.dataset.e === k) { f.classList.remove("antes"); f.classList.add("ativo", "rasga"); } }); clearTimeout(zT); zT = setTimeout(() => fundos.forEach(f => f.classList.remove("antes", "rasga")), 900); voo.dataset.esporte = k; bE.forEach(b => b.setAttribute("aria-pressed", b.dataset.e === k)); dizer(); }
  function sabor(k) { if (k === voo.dataset.sabor) return; voo.dataset.sabor = k; vLata.src = `img/lata-${k}.webp`; reanimar(vLata, "troca"); bS.forEach(b => b.setAttribute("aria-pressed", b.dataset.s === k)); dizer(); }
  bE.forEach(b => b.addEventListener("click", () => esporte(b.dataset.e))); bS.forEach(b => b.addEventListener("click", () => sabor(b.dataset.s)));
  $$("[data-voar]").forEach(a => a.addEventListener("click", () => sabor(a.dataset.voar)));
  /* a manobra: cada esporte tem a sua. Cada linha é [momento de 0 a 1, valor, jeito de chegar lá].
     x e y: fração da tela onde fica o centro da lata (null = lugar de repouso) · g: giro em graus · s: tamanho (1 = o maior que cabe inteiro na tela, null = repouso)
     c: paraquedas aberto · f: força das partículas · zoom, cx, cy: câmera do cenário */
  const reto = t => t, freia = t => 1 - (1 - t) ** 3, solta = t => t * t, MANOBRAS = {
    ceu: { dura: 3000, x: [[0, null], [.1, null], [.36, .5], [.7, .5], [.95, null], [1, null]], y: [[0, null], [.12, .5], [.34, .5], [.56, .58], [.68, .66, freia], [.76, .62], [1, null]], g: [[0, 0], [.1, -8], [.34, 128], [.52, 142], [.66, 0], [.74, 7], [.86, -3], [1, 0]], s: [[0, null], [.1, null], [.36, .94], [.54, 1], [.66, .8], [1, null]], c: [[0, 1], [.13, 0, solta], [.6, 0], [.74, 1, mola], [1, 1]], f: [[0, 1], [.14, 5], [.56, 7], [.7, 1], [1, .8]], zoom: [[0, 1], [.2, 1.5], [.62, 1.5], [1, 1]], cy: [[0, 0], [.14, 1], [.6, -1], [1, 0]] },
    neve: { dura: 2700, x: [[0, null], [.1, null], [.4, .5], [.75, .5], [.95, null], [1, null]], y: [[0, null], [.1, .56], [.36, .42, freia], [.6, .56, solta], [.76, .5], [1, null]], g: [[0, 0], [.1, 9], [.6, -360], [.7, -352], [.8, -360], [1, -360]], s: [[0, null], [.1, null], [.34, .8], [.6, .86], [.7, 1, freia], [.8, 1], [1, null]], f: [[0, 2], [.1, 4], [.16, .3], [.57, .3], [.6, 5], [.72, 2], [1, .8]], zoom: [[0, 1], [.34, 1.35], [.62, 1.15], [1, 1]], cx: [[0, 0], [.34, -1], [.62, .6], [1, 0]], cy: [[0, 0], [.34, 1], [.62, -.4], [1, 0]] },
    deserto: { dura: 2600, x: [[0, null], [.12, null], [.44, .5], [.75, .5], [.95, null], [1, null]], y: [[0, null], [.12, .54], [.38, .4, freia], [.62, .55, solta], [.76, .52], [1, null]], g: [[0, 0], [.13, -30], [.3, -26], [.52, 26], [.62, 4, solta], [.7, -5], [.8, 0], [1, 0]], s: [[0, null], [.12, null], [.4, .92], [.62, 1], [.78, 1], [1, null]], f: [[0, 2], [.13, 4], [.19, .2], [.59, .2], [.62, 5], [.74, 2], [1, .8]], zoom: [[0, 1], [.38, 1.35], [.62, 1.15], [1, 1]], cx: [[0, 0], [.5, -1], [1, 0]], cy: [[0, 0], [.38, 1], [.62, -.5], [1, 0]] },
    mar: { dura: 2700, x: [[0, null], [.14, .4], [.42, .6], [.64, .46], [.76, .48], [.95, null], [1, null]], y: [[0, null], [.12, .62], [.4, .4, freia], [.62, .56], [.78, .5], [1, null]], g: [[0, 0], [.12, 10], [.36, -58], [.5, 30], [.64, 12], [.76, -4], [1, 0]], s: [[0, null], [.12, null], [.38, .84], [.5, 1], [.78, 1], [1, null]], f: [[0, 1.5], [.3, 2.5], [.4, 7], [.54, 5], [.7, 2], [1, .8]], zoom: [[0, 1], [.4, 1.4], [.64, 1.2], [1, 1]], cx: [[0, 0], [.4, -1], [.64, .6], [1, 0]], cy: [[0, 0], [.4, .8], [1, 0]] } };
  const linha = (l, t, rep) => { if (!l) return rep; let i = 1; while (i < l.length - 1 && t > l[i][0]) i++; const [a, va] = l[i - 1], [b, vb, jeito] = l[i]; return mix(va ?? rep, vb ?? rep, (jeito || suave)(lim((t - a) / (b - a)))); };
  let voando = null;
  function decolar() {
    if (!vivo || voando) return; const m = MANOBRAS[voo.dataset.esporte], eq = $(`.equip--${voo.dataset.esporte}`, vAtl), W = voo.clientWidth, topo = menu.offsetHeight + 10, H = innerHeight - 14, cena = vAtl.offsetParent;
    const h = vAtl.offsetHeight, l = vAtl.offsetWidth, x0 = cena.offsetLeft + vAtl.offsetLeft, y0 = cena.offsetTop + vAtl.offsetTop, r0 = parseFloat(getComputedStyle(vAtl).getPropertyValue("--r")) || 0, ew = eq.offsetWidth, eh = eq.offsetHeight, et = eq.offsetTop;
    // moldura da lata com o equipamento, já girada (em relação ao centro da lata, no tamanho normal)
    const moldura = (g, c) => { const a = g * Math.PI / 180, cos = Math.cos(a), sen = Math.sin(a), ps = [[-l / 2, -h / 2], [l / 2, -h / 2], [-l / 2, h / 2], [l / 2, h / 2]]; if (c > .02) { const y2 = et + eh - h / 2, y1 = y2 - eh * c; for (const x of [-ew * c / 2, ew * c / 2]) ps.push([x, y1], [x, y2]); } const X = ps.map(([x, y]) => x * cos - y * sen), Y = ps.map(([x, y]) => x * sen + y * cos); return [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)]; };
    const pose = t => { const c = m.c ? linha(m.c, t, 1) : 1, g = r0 + linha(m.g, t, 0), [a, b, d, e] = moldura(g, c), cabe = Math.min((W - 16) / (b - a), (H - topo) / (e - d)), s = Math.min(linha(m.s, t, 1 / cabe) * cabe, Math.max(cabe, 0)), borda = (v, mi, ma) => mi > ma ? (mi + ma) / 2 : lim(v, mi, ma);
      return { c, g, s, x: borda(linha(m.x, t, x0 / W) * W, 8 - a * s, W - 8 - b * s), y: borda(linha(m.y, t, y0 / innerHeight) * innerHeight, topo - d * s, H - e * s), f: linha(m.f, t, 1) }; };
    const qs = [...Array(91)].map((_, i) => i / 90), op = { duration: m.dura, easing: "linear" }, fundo = $(".voo-fundo.ativo img", voo), par = (o, k) => k ? o.animate(k, op) : 0;
    const an = par(vAtl, qs.map(t => { const p = t === 0 || t === 1 ? { x: x0, y: y0, g: r0 + linha(m.g, t, 0), s: 1 } : pose(t); return { transform: `translate(-50%, -50%) translate(${(p.x - x0).toFixed(1)}px, ${(p.y - y0).toFixed(1)}px) rotate(${p.g.toFixed(2)}deg) scale(${p.s.toFixed(4)})` }; }));
    if (m.c) { eq.style.transformOrigin = "50% 100%"; par(eq, qs.map(t => ({ transform: `translateX(-50%) scale(${Math.max(0, linha(m.c, t, 1)).toFixed(3)})` }))); }
    par(fundo, qs.map(t => { const z = linha(m.zoom, t, 1), sobra = (z - 1) * 48; return { transform: `translate(${(linha(m.cx, t, 0) * sobra).toFixed(2)}%, ${(linha(m.cy, t, 0) * sobra).toFixed(2)}%) scale(${z.toFixed(4)})` }; }));
    voando = { h, pose: () => pose(lim((an.currentTime || 0) / m.dura)) }; voo.classList.add("voando"); if (Math.abs(voo.getBoundingClientRect().top) > 4) voo.scrollIntoView();
    const volta = setTimeout(() => voo.classList.remove("voando"), m.dura * .91); an.finished.catch(() => {}).then(() => { clearTimeout(volta); voo.classList.remove("voando"); voando = null; });
  }
  $("#decolar").addEventListener("click", decolar);
  if (vivo) { const cv = $("#particulas-voo"), pv = new Particulas(cv, null, innerWidth > 760 ? 640 : 240); let vis = false, ant = 0; new IntersectionObserver(es => { vis = es.at(-1).isIntersecting; }).observe(voo);
    const q = t => { requestAnimationFrame(q); const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; if (!vis || document.hidden || !vivo) return; pv.tamanho(cv.clientWidth, cv.clientHeight); const a = vAtl.getBoundingClientRect(), v = voo.getBoundingClientRect(), g = { ceu: -4, neve: -11, deserto: -6, mar: 6 }[voo.dataset.esporte];
      const p = voando?.pose(); pv.esporte(voo.dataset.esporte, dt, p ? { x: p.x, y: p.y, h: voando.h * p.s, r: p.g * Math.PI / 180 } : { x: a.left + a.width / 2 - v.left, y: a.top + a.height / 2 - v.top, h: a.height * .94, r: g * Math.PI / 180 }, p ? p.f : .8); pv.passo(dt); }; requestAnimationFrame(q); }
})();
