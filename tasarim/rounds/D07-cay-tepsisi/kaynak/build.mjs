// node build.mjs: bu klasördeki kaynaklardan bir üstteki davet, planlarim ve tanitim sayfalarını üretir.
import{readFileSync,writeFileSync as w}from'node:fs';
const S=import.meta.dirname+'/',D=S+'../',r=(f,e)=>readFileSync(S+f,e);
const js=r('cay.js','utf8')+r('ui.js','utf8'),css=r('ui.css','utf8');
const TG='M-14 -22C-14 -11 -8.5 -9 -8.5 -1.5 -8.5 5 -12.8 6.5 -12.8 13.5 -12.8 19 -9 22 -3.5 22H3.5C9 22 12.8 19 12.8 13.5 12.8 6.5 8.5 5 8.5 -1.5 8.5 -9 14 -11 14 -22Z';
const mark=`<svg viewBox="0 0 64 50" aria-hidden="true"><g transform="translate(16.8 25) rotate(5)"><path d="${TG}" fill="var(--mk,#4553D8)"/></g><g transform="translate(47.2 25) rotate(-5)"><path d="${TG}" fill="var(--mk2,#C23A12)"/></g></svg>`;
for(const n of['davet','planlarim','tanitim']){const h=r(n+'.src.html','utf8').replaceAll('{{logo}}',mark+'<span>Minglevipe</span>');const[st,bo,sc]=h.split('=====');
 w(D+n+'.html',`<!doctype html>\n<html lang="tr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Minglevipe</title>\n<style>\n${css}${st.trim()}\n</style>\n</head>\n<body>\n${bo.trim()}\n<script>\n${js}${sc.trim()}\n</script>\n</body>\n</html>\n`)}
