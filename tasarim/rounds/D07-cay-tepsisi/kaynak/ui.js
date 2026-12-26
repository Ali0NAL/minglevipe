const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SP={snappy:[18,320,.6],smooth:[22,180,1],bouncy:[11,160,.9]};
function springAt([c,k,m],t){const w=Math.sqrt(k/m),z=c/(2*Math.sqrt(k*m));if(z>=1)return 1-Math.exp(-w*t)*(1+w*t);const d=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t))}
const css={};for(const n in SP){let e=0;for(let t=0;t<2;t+=.01)if(Math.abs(1-springAt(SP[n],t))>.005)e=t+.01;css[n]={easing:'linear('+Array.from({length:25},(_,i)=>i==24?1:springAt(SP[n],e*i/24).toFixed(3))+')',duration:Math.round(e*1000)};
 document.documentElement.style.setProperty('--'+n,css[n].easing);document.documentElement.style.setProperty('--'+n+'-ms',css[n].duration+'ms')}
document.body.insertAdjacentHTML('afterbegin',DEFS);
// Bardağın bel eğrisi, düğme ve alanların yan kenarı olur.
function tulip(w,h){const a=Math.min(7,h*.11),r=Math.min(26,h*.44),t=Math.min(8,h*.14),b=1.5;
 return`M${t} 0H${w-t}C${w-t*.3} 0 ${w+.4} ${t*.5} ${w-.6} ${t}C${w-2} ${h*.28} ${w-a} ${h*.3} ${w-a} ${h*.45}C${w-a} ${h*.62} ${w-b} ${h*.58} ${w-b} ${h*.76}C${w-b} ${h*.92} ${w-b-r*.4} ${h} ${w-b-r} ${h}H${b+r}C${b+r*.4} ${h} ${b} ${h*.92} ${b} ${h*.76}C${b} ${h*.58} ${a} ${h*.62} ${a} ${h*.45}C${a} ${h*.3} 2 ${h*.28} .6 ${t}C-.4 ${t*.5} ${t*.3} 0 ${t} 0Z`}
function shape(e){const w=e.offsetWidth,h=e.offsetHeight;if(!w)return;let s=$(':scope>.bg',e);if(!s){e.insertAdjacentHTML('afterbegin','<svg class="bg" aria-hidden="true"><path/></svg>');s=$(':scope>.bg',e)}s.firstChild.setAttribute('d',tulip(w,h))}
const ro=new ResizeObserver(a=>a.forEach(x=>shape(x.target)));$$('.t').forEach(e=>{shape(e);ro.observe(e)});
// Tepsi üstünde bardaklar: rows=[[adet, derinlik]], lv arkadan öne doluluk
let order=0;
function cups(rows,lv,o={}){const gap=o.gap||142;let k=0,s='',g='';rows.forEach(([n,z],ri)=>{const f=(o.persp??.05)*(ri-(rows.length-1)/2)+1;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*gap*f;const T=`transform="translate(${n1(x+(o.x||0))} ${n1(z*S)}) scale(${n1(f*100)/100})"`,I=`style="--i:${Math.min(order++,18)}"`,id=++sno;g+=`<g ${T}><g class="shg" ${I}>${golge(lv[k],id)}</g></g>`;s+=`<g ${T}><g class="in" data-k="${k}" ${I}>${glass(lv[k++],{s:id})}</g></g>`}});return`<g clip-path="url(#${o.clip||taban})">${g}</g>`+s}
function setLevel(c,l){const t=$('.tea',c),d=l>.005?teaD(l):'',h=lvl(l),[r]=prof(h),e=$('.top',c);t.setAttribute('d',d);$('.tea2',c).setAttribute('d',d);
 e.setAttribute('cy',n1(-h*C));e.setAttribute('rx',n1(r-2.6));e.setAttribute('ry',n1((r-2.6)*S));e.style.opacity=l>.005?1:0;($('.ca',c)||$('#ca'+c.dataset.s)).style.opacity=l;c.dataset.l=l;c.classList.toggle('full',l>.01)}
function fill(c,to=1,pour=true){const from=+c.dataset.l;c.dataset.to=to;if(calm){setLevel(c,to);return}
 let st;if(pour&&to>from){$('.gl',c).insertAdjacentHTML('beforeend','<path class="st" stroke="#D9591A" stroke-width="7" stroke-linecap="round" fill="none"/>');st=$('.st',c)}
 const t0=performance.now(),D=pour?620:0;(function f(n){const t=(n-t0)/1000,p=D?Math.max(0,Math.min(1,t*1000/D)):1;
  // doldur, sonra çay biraz çalkalanıp durulsun
  let l=D?from+(to-from)*(p<1?p*p*(3-2*p):1):from+(to-from)*springAt(SP.smooth,t);
  if(c.dataset.to!=to){st?.remove();return}
  setLevel(c,Math.max(0,l));const after=D?t-D/1000:t,w=after>0?Math.exp(-after*5)*Math.sin(after*20)*5:Math.sin(t*34)*1.2;$('.top',c).style.transform=`rotate(${w}deg)`;
  if(st){const y=-lvl(l)*C;if(p<.82)st.setAttribute('d',`M0 ${n1(-315+Math.max(0,p-.6)*1400)}V${n1(y)}`);else{st.remove();st=null}}
  if(after<1)requestAnimationFrame(f);else{setLevel(c,to);$('.top',c).style.transform=''}})(t0)}
function nudge(c){if(calm)return;const g=$('.gl',c);g.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(-10px) rotate(-3deg)',offset:.3},{transform:'none'}],{duration:460,easing:'ease-out'});
 const t=$('.top',c);t.animate([0,5,-4,2.5,-1.500,0].map(d=>({transform:`rotate(${d}deg)`})),{duration:900,easing:'ease-out'})}
function swap(e,txt){if(e.textContent===String(txt))return;e.textContent=txt;if(!calm)e.animate([{transform:'translateY(-.35em)',opacity:0},{transform:'none',opacity:1}],css.snappy)}
const fold=s=>s.trim().replace(/\s+/g,' ');
