// Koçan motoru: kâğıt şerit yandan bir eğri olarak hesaplanır, önden izdüşümü çizilir.
// Işık sol üstten gelir; renk her noktada kâğıdın yönünden çıkar. Aynı eğri WebGL'de köşe konumudur.
const K=(()=>{
const YAY={snappy:[18,320,.6],smooth:[22,180,1],bouncy:[11,160,.9]};
const az=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),kis=(v,a,b)=>v<a?a:v>b?b:v,ara=(a,b,t)=>a+(b-a)*t;
const YUZ=[{o:'#4553D8',a:'#A3ACF8',k:'#262F9C',b:'#303CB4'},{o:'#FFBE55',a:'#FFE9BE',k:'#D27A25',b:'#DE9434'}].map(f=>({o:hex(f.o),a:hex(f.a),k:hex(f.k),b:f.b}));
const OZ='#FFF1DF',GOLGE='#8A2F33';
const f1=v=>v.toFixed(1);let no=0;
const DUZ=.83;
function renk(f,i){const s=i/DUZ;const c=s>=1?mix(f.o,f.a,kis((s-1)/.2,0,1)):mix(f.k,f.o,kis(s,0,1)**.8);return 'rgb('+c.map(Math.round)+')'}
// gölge: tek yol, tek bulanıklık. WebGL'de yumuşak gölge dokusu, RN'de Skia Blur
const gol=(d,x,y,b,o,c=GOLGE)=>`<path d="${d}" transform="translate(${x} ${y})" fill="${c}" opacity="${o}" style="filter:blur(${f1(b)}px)"/>`;
const rnd=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
// yumuşak eğri: noktalar arasından Catmull-Rom
function egri(p){let d='';for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;d+=`C${f1(b[0]+(c[0]-a[0])/6)} ${f1(b[1]+(c[1]-a[1])/6)} ${f1(c[0]-(e[0]-b[0])/6)} ${f1(c[1]-(e[1]-b[1])/6)} ${f1(c[0])} ${f1(c[1])}`}return d}
const ornek=(p,n=7)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;for(let j=0;j<n;j++){const t=j/n,u=t*t,v=u*t;o.push([0,1].map(h=>.5*(2*b[h]+(c[h]-a[h])*t+(2*a[h]-5*b[h]+4*c[h]-e[h])*u+(3*b[h]-a[h]-3*c[h]+e[h])*v)))}}o.push(p[p.length-1]);return o};
// yırtık kenar: lifli, yuvarlak dalga. x1'den x0'a
function yirtik(x1,x0,y,u,t,n=4){const p=[];for(let i=0;i<=n;i++){const e=i===0||i===n;p.push([x1+(x0-x1)*(i/n),y+(e?-u*.55:(rnd(t*13+i*3.1)-.4)*u)])}return p}
// w: en, L: boy, rl/a: kıvrımın boyu ve açısı, fi: kıvrım ekseninin eğikliği, sal: gövdenin hafif dalgası
function serit(o){
  const {w,L}=o,R=w/2,rl=o.rl,a=o.a,sal=o.sal||0,F=o.F||L*3.2,fi=o.fi||0,sf=Math.sin(fi),cf=Math.cos(fi),kr=Math.min(R,o.kr??w*.3);
  const on=o.kop?ornek(yirtik(-R,R,0,o.kop,o.t||1,o.kn)).map(q=>[q[0],-q[1]]):[[-R,0],[R,0]],D=[];
  const ekle=(x0,y0,x1,y1,n)=>{for(let i=0;i<n;i++)D.push([ara(x0,x1,i/n),ara(y0,y1,i/n)])};
  for(let i=1;i<on.length;i++)ekle(...on[i-1],...on[i],o.kop?1:1);
  const nk=Math.max(14,Math.round((o.n||70)*.6));ekle(...on[on.length-1],R,L-kr,nk);
  for(let i=0;i<=8;i++){const u=i/8*Math.PI/2;D.push([R-kr+kr*Math.cos(u),L-kr+kr*Math.sin(u)])}
  for(let i=0;i<=8;i++){const u=i/8*Math.PI/2;D.push([-R+kr-kr*Math.sin(u),L-kr+kr*Math.cos(u)])}
  ekle(-R,L-kr,...on[0],nk);
  const E=D.map(([x,y])=>[y*cf+x*sf,x*cf-y*sf]),t0=Math.min(...E.map(e=>e[0])),t1=Math.max(...E.map(e=>e[0]));
  const d=t1-rl,acil=o.kat?(s=>s<o.kat.at?0:Math.min(Math.PI*1.004,(s-o.kat.at)/o.kat.r)):(s=>s<=0?0:s<d?sal*Math.sin(Math.PI*s/d)**2*Math.cos(1.5*Math.PI*s/d):a*((s-d)/rl)**(o.us||1.3));
  const N=Math.round((o.n||70)*1.3),T=[];let y=t0,z=0;for(let i=0;i<=N;i++){const s=ara(t0,t1,i/N);if(i){const ds=(t1-t0)/N,m=acil(s-ds/2);y+=Math.cos(m)*ds;z+=Math.sin(m)*ds}T.push({s,y,z,t:acil(s)})}
  const bak=s=>{const v=kis((s-t0)/(t1-t0),0,1)*N,i=Math.min(N-1,Math.floor(v)),f=v-i,p=T[i],q=T[i+1];return[ara(p.y,q.y,f),ara(p.z,q.z,f)]};
  const don=Math.abs(o.don??1),es=(s,q)=>{const[Y,Z]=bak(s),m=F/(F-Z);return[(q*cf+Y*sf)*m*don,(Y*cf-q*sf)*m]};
  // görünen yüzlere böl: kâğıt öne ya da arkaya bakıyor
  const runs=[];let c=null;T.forEach((p,i)=>{const o2=Math.cos(i?acil((T[i].s+T[i-1].s)/2):0)>=0;if(!c||c.on!==o2){const q=c?[T[i-1]]:[];c={on:o2,p:q};runs.push(c)}c.p.push(p)});
  const kes=(P,v,yon)=>{const c=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],a=(p[0]-v)*yon>=0,b=(q[0]-v)*yon>=0;if(a)c.push(p);if(a!==b){const f=(v-p[0])/(q[0]-p[0]);c.push([v,ara(p[1],q[1],f)])}}return c};
  const ters=(o.don??1)<0;let out='';const id='k'+(++no);
  runs.forEach((r,i)=>{r.i=i;let P=E;if(i)P=kes(P,r.p[0].s,1);if(i<runs.length-1)P=kes(P,r.p[r.p.length-1].s,-1);
    if(!r.on)P=P.slice().reverse();r.d=P.length>2?'M'+P.map(e=>es(...e).map(f1).join(' ')).join('L')+'Z':'';r.zm=r.p.reduce((q,v)=>q+v.z,0)/r.p.length;r.f=YUZ[(r.on?0:1)^(ters?1:0)]});
  const kay=(x,y)=>o.yan?f1(-y)+' '+f1(x):f1(x)+' '+f1(y),cek=o.golge??1,all=runs.map(r=>r.d).join('');
  let gl='';if(cek){const c=Math.min(w,90)*cek;gl=gol(all,...kay(c*.17,c*.24).split(' '),c*.12,.34)}if(!o.ayir)out+=gl;
  if(o.kop){const e=yirtik(-R,R,0,o.kop,(o.t||1)+.12,o.kn).map(q=>[q[0],-q[1]-o.kop*.8]);out+=`<path d="M${f1(e[0][0])} ${f1(e[0][1])}${egri(e)}L${R} ${o.kop*.2}L${-R} ${o.kop*.2}Z" fill="${OZ}"/>`}
  const th=o.kalin??Math.max(1,w*.03);
  runs.slice().sort((p,q)=>p.zm-q.zm).forEach(r=>{const y0=r.p[0].y,y1=r.p[r.p.length-1].y;if(!r.d||Math.abs(y1-y0)<.4)return;
    let st='';const adim=Math.max(1,Math.floor(r.p.length/26));let son=-1;
    r.p.forEach((p,i)=>{if(i%adim&&i!==r.p.length-1)return;const of=kis((p.y-y0)/(y1-y0),0,1);if(of<son)return;son=of;const sg=r.on?1:-1;st+=`<stop offset="${of.toFixed(3)}" stop-color="${renk(r.f,Math.max(0,sg*(.557*Math.sin(p.t)+DUZ*Math.cos(p.t))+(r.on?0:.1)))}"/>`});
    const g=id+'g'+r.i;
    out+=`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${f1(y0*sf)}" x2="${f1(y1*sf)}" y1="${f1(y0*cf)}" y2="${f1(y1*cf)}">${st}</linearGradient>`;
    if(r.i>0&&!o.kat&&r.i===1||r.i>0&&o.kat){out+=`<clipPath id="${id}c"><path d="${runs[0].d}"/></clipPath><g clip-path="url(#${id}c)">`;const wg=Math.min(w,95),sr=runs[0].f===YUZ[0]?'#1B2070':'#7A3A08';out+=gol(r.d,...(o.yan?kay(wg*.03,wg*.12):f1(-wg*.02)+' '+f1(-wg*.05)).split(' '),wg*.09,.42,sr);out+='</g>'}
    out+=`<path d="${r.d}" transform="translate(${kay(th*.7,o.yan?th:0)})" fill="${r.f.b}"/><path d="${r.d}" fill="url(#${g})"/>`;
    if(r.i===0&&o.yazi)out+=`<clipPath id="${id}t"><path d="${r.d}"/></clipPath><g clip-path="url(#${id}t)">${o.yazi}</g>`;
  });
  return o.ayir?[gl,out]:out}
// Bir ilan: altında koçanlar. slips: {x,w,L,hal:'asili'|'kopuk'|'belki'}
function ilan(kap,o){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('aria-hidden','true');kap.prepend(svg);
  const g0=document.createElementNS(svg.namespaceURI,'g'),ga=g0.cloneNode();svg.append(ga,g0); // koçan gölgeleri ilanın altında
  const W=o.W,H=o.H,g=o.g,b=o.b,R=o.R??24,yz=YUZ[o.arka?1:0],on='rgb('+yz.o+')';
  const L=o.slips.map((s,i)=>{const e=document.createElementNS(svg.namespaceURI,'g');e.setAttribute('class',o.dokun?'k':'');svg.append(e);const eg=ga.appendChild(document.createElementNS(svg.namespaceURI,'g'));
    return Object.assign({i,e,eg,L:o.L,q:s.hal==='kopuk'?1:az?1:0,qv:0,rot:0,rv:0,hr:0,a0:o.a*(.9+.25*rnd(i+2)),rl0:o.rl*(.92+.2*rnd(i+7)),sal:o.sal*(.8+.5*rnd(i+4)),fi:(o.fi??.26)*(.75+.5*rnd(i+9))*(o.yon??-1),bas:0,uc:null,op:1},s)});
  function taban(){
    const c=o.kose||0;let d=`M${R} 0`+(c?`H${W-c}Q${f1(W-c*.42)} ${f1(c*.42)} ${W} ${c}`:`H${W-R}Q${W} 0 ${W} ${R}`)+`V${H-(o.alt??0)}`,oz='';const n=L.length;
    if(o.alt)d+=`Q${W} ${H} ${W-o.alt} ${H}`;
    for(let i=n-1;i>=0;i--){const s=L[i],x1=s.x+s.w,sag=L[i+1],bit=sag&&Math.abs(sag.x-g-x1)<.6;
      const yarik=(xa,xb)=>`V${f1(H-b)}A${g/2} ${g/2} 0 0 0 ${f1(xb)} ${f1(H-b)}`;
      if(!bit&&x1<W-1)d+=`L${f1(x1)} ${H}V${f1(H-b)}`;
      if(s.hal==='kopuk'){const u=o.u,h=H+o.kok*(.55+.9*rnd(i*3+(o.t||1))),p=yirtik(x1,s.x,h,u,i+(o.t||1));d+=`L${f1(p[0][0])} ${f1(p[0][1])}`+egri(p);
        const q=yirtik(x1,s.x,h+u*.75+(o.kal??2.5)+1,u*.8,i+(o.t||1)+.12);oz+=`M${f1(s.x)} ${H-b}H${f1(x1)}L${f1(q[0][0])} ${f1(q[0][1])}${egri(q)}Z`}
      else if(s.hal==='belki'){const p=yirtik(x1,s.x+s.w*.25,H+o.kok*.5,o.u,i+3);d+=`L${f1(p[0][0])} ${f1(p[0][1])}`+egri(p)+`L${f1(s.x)} ${f1(H-b+2)}`}
      else d+=`V${f1(H-b+1)}H${f1(s.x)}`;
      const sol=L[i-1];
      if(sol&&Math.abs(sol.x+sol.w+g-s.x)<.6)d+=yarik(s.x,s.x-g);else if(s.x>1)d+=`L${f1(s.x)} ${H}`}
    d+=o.alt?`H${o.alt}Q0 ${H} 0 ${H-o.alt}V${R}Q0 0 ${R} 0Z`:`V${R}Q0 0 ${R} 0Z`;
    let s='';const gk=o.golge??g*2.4;s+=gol(d,f1(gk*.35),f1(gk*.85),gk*.5,.36);
    s+=`<path d="${oz}" fill="${OZ}"/><path d="${d}" transform="translate(1 ${f1(o.kal??2.5)})" fill="${yz.b}"/><path d="${oz}" fill="${OZ}"/><path d="${d}" transform="translate(0 -1.2)" fill="rgb(${yz.a})"/><path d="${d}" fill="${on}"/>`;
    if(c){const y=YUZ[o.arka?0:1],fl=`M${W-c} 0Q${f1(W-c*1.02)} ${f1(c*.5)} ${f1(W-c*1.06)} ${f1(c*.86)}Q${f1(W-c*1.05)} ${f1(c*1.06)} ${f1(W-c*.86)} ${f1(c*1.05)}Q${f1(W-c*.5)} ${f1(c*1.02)} ${W} ${c}Q${f1(W-c*.42)} ${f1(c*.42)} ${W-c} 0Z`,id='s'+(++no);const col=a=>'rgb('+a.map(Math.round)+')';s+=`<clipPath id="${id}c"><path d="${d}"/></clipPath><g clip-path="url(#${id}c)">`;s+=gol(fl,f1(-c*.06),f1(c*.1),c*.09,.4,o.arka?'#7A3A08':'#1B2070');s+=`</g><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(W-c*.42)}" y1="${f1(c*.42)}" x2="${f1(W-c)}" y2="${c}"><stop offset="0" stop-color="${col(mix(y.k,y.o,.25))}"/><stop offset=".34" stop-color="${col(y.o)}"/><stop offset=".68" stop-color="${col(mix(y.o,y.a,.85))}"/><stop offset="1" stop-color="${col(mix(y.o,y.a,.35))}"/></linearGradient><path d="${fl}" fill="url(#${id})"/>`}
    g0.innerHTML=s}
  function ciz(s){
    if(s.hal==='kopuk'&&!s.uc){s.e.innerHTML=s.eg.innerHTML='';return}
    const u=s.uc,q=s.q,cx=s.x+s.w/2,y=H-b;
    const rl=ara(s.L*.93,s.rl0,q)*(u?ara(1,.7,u.p):1),a=ara(13,s.a0,q)+s.bas+(u?u.a:0);
    const cz=serit({ayir:!u,w:s.w,L:s.L,rl:kis(rl,s.w*.6,s.L*.96),a,sal:s.sal,fi:(u?s.fi*(1-u.p):s.fi)*kis(q,0,1.2),kr:o.kr,us:ara(1.3,o.us||1.3,kis(q,0,1)),golge:u?u.g:1,don:(u?u.don:1)*(o.arka?-1:1),kop:u?o.u*.8:0,t:s.i,yazi:u?'':s.yazi,n:o.n});s.e.innerHTML=u?cz:cz[1];s.eg.innerHTML=u?'':cz[0];
    s.e.style.opacity=u?u.op:1;
    s.e.setAttribute('transform',u?`translate(${f1(cx+u.x)} ${f1(y+u.y)}) rotate(${f1(u.r)}) scale(${u.s.toFixed(3)})`:s.hal==='belki'?`translate(${f1(s.x)} ${y}) rotate(${f1(s.rot)}) translate(${f1(s.w/2)} 0)`:`translate(${f1(cx)} ${y}) rotate(${f1(s.rot)})`);s.eg.setAttribute('transform',s.e.getAttribute('transform'))}
  // hareket: yaylar ortak, yalnızca kıpırdayan parça çizilir
  let son=0,calis=false;const t0=performance.now()+(o.gec||0);
  function adim(t){const dt=Math.min(.032,(t-son)/1000||.016);son=t;let is=false;
    for(const s of L){if(s.hal==='kopuk'&&!s.uc)continue;
      if(s.uc){s.uc.ilerle(dt,s);ciz(s);is=true;continue}
      if(t<t0+Math.min(s.i*45,360)&&!s.yeni){ciz(s);is=true;continue}
      const yy=(v,vv,h,[c,k,m],n)=>{for(let i=0;i<n;i++){const d=dt/n;vv+=((h-v)*k-vv*c)/m*d;v+=vv*d}return[v,vv]};
      [s.q,s.qv]=yy(s.q,s.qv,1,YAY.smooth,4);[s.rot,s.rv]=yy(s.rot,s.rv,s.hr,YAY.bouncy,4);[s.bas,s.bv]=yy(s.bas,s.bv||0,s.hb||0,YAY.bouncy,4);
      ciz(s);if(Math.abs(1-s.q)+Math.abs(s.qv)+Math.abs(s.rot-s.hr)/9+Math.abs(s.rv)/60+Math.abs(s.bas-(s.hb||0))+Math.abs(s.bv)>.012)is=true;else{s.q=1;s.rot=s.hr}}
    if(is)requestAnimationFrame(adim);else calis=false}
  const uyan=()=>{if(!calis){calis=true;son=performance.now();requestAnimationFrame(adim)}};
  taban();svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('width',W);svg.setAttribute('height',H);
  L.forEach(ciz);uyan();
  const api={L,svg,uyan,
    kopar(i,hedef,bitti){const s=L[i];if(!s||s.hal==='kopuk')return;
      s.hal='kopuk';taban();if(az){ciz(s);bitti&&bitti();return}
      const yon=rnd(i+3)>.5?1:-1;let T=0;
      s.uc={x:0,y:0,r:s.rot,s:1,op:1,don:1,a:0,p:0,g:1,vy:60,ilerle(dt){T+=dt;const u=this;
        if(T<.13){u.y=T/.13*o.kok*1.1;u.r=yon*T*18;return}
        if(hedef){const p=kis((T-.13)/.46,0,1),e=p*p*(3-2*p);u.x=hedef.x*e;u.y=o.kok*1.1+(hedef.y-o.kok*1.1)*(e*.75+.25*p*p);u.r=ara(yon*2.3,-90,e);u.don=Math.cos(Math.PI*e);u.s=ara(1,hedef.s||1,e);u.a=-s.a0*e*.8;u.g=1+Math.sin(p*Math.PI)*.8;u.op=p>.86?1-(p-.86)/.14:1;if(p>=1){s.uc=null;s.e.style.opacity=1;bitti&&bitti()}}
        else{const p=T-.13;u.vy+=900*(H/900+.8)*dt;u.y+=u.vy*dt;u.x+=yon*60*Math.sin(p*5)*dt*2;u.r=yon*(2+p*34);u.don=Math.cos(p*4.6);u.g=1+p*2;u.op=p>.6?1-(p-.6)/.25:1;if(p>.85){s.uc=null;s.e.style.opacity=1;bitti&&bitti()}}}};
      uyan()},
    as(i){const s=L[i];s.hal='asili';s.uc=null;s.hr=0;s.rot=0;s.rv=0;s.q=az?1:0;s.qv=0;s.yeni=true;s.e.style.opacity=1;taban();ciz(s);uyan()},
    belki(i){const s=L[i];s.hal='belki';s.hr=11;if(az)s.rot=11;taban();ciz(s);uyan()},
    ittir(i,v){const s=L[i];if(az||!s||s.uc||s.hal==='kopuk')return;s.rv+=v;s.bv=(s.bv||0)+Math.abs(v)*.05;uyan()}};
  if(o.dokun)L.forEach(s=>{s.e.addEventListener('click',()=>o.dokun(s,api));let px=null;
    s.e.addEventListener('pointermove',e=>{if(px!==null&&Math.abs(s.rv)<40)api.ittir(s.i,kis(-(e.clientX-px)*5,-40,40));px=e.clientX});s.e.addEventListener('pointerleave',()=>{px=null;s.hb=0;uyan()});
    s.e.addEventListener('pointerenter',()=>{s.hb=-.5;uyan()})});
  return api}
// Bekleyen koçan: rulo. r: yarıçap, b: boy, y: 0 mavi, 1 sarı. Uçta kâğıdın sarmalı görünür.
function rulo(r,b,yuz,o={}){const f=YUZ[yuz],ic=YUZ[1-yuz],dx=b*.8,dy=-b*.6,nx=.6*r,ny=.8*r,id='r'+(++no),tur=o.tur||2.6,kl=r*.17,c=(m,n,t)=>'rgb('+mix(m,n,t).map(Math.round)+')';
  const govde=`M${f1(nx)} ${f1(ny)}A${r} ${r} 0 1 1 ${f1(-nx)} ${f1(-ny)}L${f1(dx-nx)} ${f1(dy-ny)}A${r} ${r} 0 0 1 ${f1(dx+nx)} ${f1(dy+ny)}Z`;let s='',sp='';
  s+=gol(govde,f1(r*.22),f1(r*.32),r*.2,.36);
  for(let i=0;i<=260;i++){const u=i/260,t=2.2+u*tur*2*Math.PI,q=(r+kl)*(1-.82*u);sp+=(i?'L':'M')+(q*Math.cos(t)).toFixed(2)+' '+(q*Math.sin(t)).toFixed(2)}
  return s+`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(-nx)}" y1="${f1(-ny)}" x2="${f1(nx)}" y2="${f1(ny)}"><stop offset="0" stop-color="${c(f.o,f.a,.35)}"/><stop offset=".22" stop-color="${c(f.o,f.a,.8)}"/><stop offset=".5" stop-color="${c(f.o,f.o,0)}"/><stop offset="1" stop-color="${c(f.o,f.k,.75)}"/></linearGradient><path d="${govde}" fill="url(#${id})"/><clipPath id="${id}u"><circle r="${r}"/></clipPath><g clip-path="url(#${id}u)"><circle r="${r}" fill="${c(f.o,f.a,.18)}"/><circle r="${f1(r*.2)}" fill="${c(f.k,f.k,0)}"/><path d="${sp}" fill="none" stroke="${c(f.k,f.o,.15)}" stroke-width="${f1(kl*.75)}" stroke-linejoin="round"/><path d="${sp}" fill="none" stroke="${OZ}" stroke-width="${f1(kl*.42)}" stroke-linejoin="round"/></g>`}
const taras=(n,W,g,x0=0)=>{const w=(W-g*(n-1))/n;return Array.from({length:n},(_,i)=>({x:x0+i*(w+g),w}))};
const cocuk=(el,html)=>{el.innerHTML=html};
return{serit,rulo,ilan,taras,az,cocuk}})();
