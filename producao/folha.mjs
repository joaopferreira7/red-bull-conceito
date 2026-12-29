import sharp from "sharp";import fs from "node:fs";
const n=["ceu","neve","deserto","mar"].map((x,i)=>({f:"assets/cenas/_r-"+x+".png",i})).filter(o=>fs.existsSync(o.f));
await sharp({create:{width:1920,height:1080,channels:3,background:"#000"}}).composite(n.map(o=>({input:o.f,left:(o.i%2)*960,top:(o.i>>1)*540}))).png().toFile("assets/cenas/_folha.png");