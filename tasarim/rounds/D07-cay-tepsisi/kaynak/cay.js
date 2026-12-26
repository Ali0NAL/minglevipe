// Bardak: dönel cisim. Silueti, yükseklik boyunca dizilen elipslerin zarfından hesaplanır.
const E=30*Math.PI/180,S=Math.sin(E),C=Math.cos(E),TN=S/C;
const P=[[0,29],[3,33],[10,38],[24,43.5],[42,45.5],[60,42.5],[80,36],[98,32.6],[114,33.6],[130,38.2],[146,45],[158,50]];
const M=P.map((p,i)=>i==0?(P[1][1]-p[1])/(P[1][0]-p[0]):i==P.length-1?(p[1]-P[i-1][1])/(p[0]-P[i-1][0]):(P[i+1][1]-P[i-1][1])/(P[i+1][0]-P[i-1][0]));
const HT=158,L0=11,L1=133,n1=v=>Math.round(v*10)/10;
function prof(h){h=Math.max(0,Math.min(HT,h));let i=0;while(i<P.length-2&&h>P[i+1][0])i++;const a=P[i],b=P[i+1],d=b[0]-a[0],t=(h-a[0])/d,t2=t*t,t3=t2*t;
 const r=(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*d*M[i]+(3*t2-2*t3)*b[1]+(t3-t2)*d*M[i+1];
 const dr=((6*t2-6*t)*a[1]+(3*t2-4*t+1)*d*M[i]+(6*t-6*t2)*b[1]+(3*t2-2*t)*d*M[i+1])/d;return[r,dr]}
function edge(h,ins=0){let[r,d]=prof(h);r-=ins;const q=Math.max(-.97,Math.min(.97,d*TN));return[r*Math.sqrt(1-q*q),-h*C+r*S*q,r,q]}
function body(h0,h1,ins=0,step=5,front=0){const pts=[];for(let h=h0;h<h1-.01;h+=h<12?1:h<30?3:step)pts.push(edge(h,ins));pts.push(edge(h1,ins));
 const b=pts[0],t=pts[pts.length-1];let s='M'+n1(-t[0])+' '+n1(t[1]);
 for(let i=pts.length-2;i>=0;i--)s+='L'+n1(-pts[i][0])+' '+n1(pts[i][1]);
 s+=`A${n1(b[2])} ${n1(b[2]*S)} 0 ${b[3]<0?1:0} 0 ${n1(b[0])} ${n1(b[1])}`;
 for(let i=1;i<pts.length;i++)s+='L'+n1(pts[i][0])+' '+n1(pts[i][1]);
 return s+`A${n1(t[2])} ${n1(t[2]*S)} 0 ${front?0:t[3]>0?1:0} ${front?1:0} ${n1(-t[0])} ${n1(t[1])}Z`}
// Cam yüzeyinde duran şerit (ışık yansıması): a,b = açının cosinüsü
function strip(a,b,h0,h1,ins=2){const A=[],B=[];for(let i=0;i<=30;i++){const u=i/30,h=h0+(h1-h0)*u,[r]=prof(h),w=Math.sin(Math.PI*Math.pow(u,.8)),m=(a+b)/2,x0=m+(a-m)*w,x1=m+(b-m)*w,R=r-ins;
 A.push(n1(R*x0)+' '+n1(-h*C+R*S*Math.sqrt(1-x0*x0)));B.unshift(n1(R*x1)+' '+n1(-h*C+R*S*Math.sqrt(1-x1*x1)))}return'M'+A.concat(B).join('L')+'Z'}
const el=(h,ins,x)=>{const[r]=prof(h);return`<ellipse cy="${n1(-h*C)}" rx="${n1(r-ins)}" ry="${n1((r-ins)*S)}" ${x}/>`};
const lvl=l=>L0+(L1-L0)*l;
const teaD=l=>body(L0,Math.max(L0+.5,lvl(l)),2.6);
const G={outer:body(0,HT),win:strip(-.86,-.5,16,150),win2:strip(.72,.86,20,92),win3:strip(.78,.9,104,146)};
// Gölge ve çaydan geçen ışık; tepsi varsa ayrı katmanda durur ve tepsinin tabanında kesilir.
const golge=(l,s)=>`<ellipse class="sh" cx="20" cy="9" rx="50" ry="23" fill="url(#gSh)"/><ellipse class="ca"${s?` id="ca${s}"`:''} cx="27" cy="13" rx="30" ry="12" fill="url(#gCa)" opacity="${l>0?1:0}"/>`;
let sno=0,taban='';
function glass(l=0,o={}){const on=l>0,top=lvl(l),[tr]=prof(top);
 return `<g class="cup${on?' full':''}" data-l="${l}"${o.s?` data-s="${o.s}"`:''}>`+(o.s?'':golge(l))+
 `<g class="gl">`+
 `<path d="${G.outer}" class="cam" fill="url(#gCam)"/>`+
 el(7,3,'fill="#fff" opacity=".22"')+
 `<path class="tea" d="${on?teaD(l):''}" fill="url(#gCay)"/><path class="tea2" d="${on?teaD(l):''}" fill="url(#gIsik)"/>`+
 `<ellipse class="top" cy="${n1(-top*C)}" rx="${n1(tr-2.6)}" ry="${n1((tr-2.6)*S)}" fill="url(#gYuz)" stroke="#FFB066" stroke-width="1.3" opacity="${on?1:0}"/>`+
 `<path d="${body(0,L0-2,0,5,1)}" fill="url(#gDip)"/>`+
 `<path d="${G.outer}" class="ken" fill="none" stroke="url(#gKen)" stroke-width="1.6"/>`+
 el(HT,0,'class="agz" fill="none" stroke="url(#gAgz)" stroke-width="2.8"')+el(HT-1.5,3,'fill="none" stroke="#8D9AE6" stroke-width=".9" opacity=".7"')+
 `<path d="${G.win}" fill="url(#gWin)"/><path d="${G.win2}" fill="#fff" opacity=".42"/><path d="${G.win3}" fill="#fff" opacity=".6"/>`+
 `</g></g>`}
const DEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="gSh"><stop offset="0" stop-color="#141A5C" stop-opacity=".5"/><stop offset=".55" stop-color="#141A5C" stop-opacity=".28"/><stop offset="1" stop-color="#141A5C" stop-opacity="0"/></radialGradient>
<radialGradient id="gCa"><stop offset="0" stop-color="#FF9A4A" stop-opacity=".85"/><stop offset=".5" stop-color="#F0702E" stop-opacity=".45"/><stop offset="1" stop-color="#F0702E" stop-opacity="0"/></radialGradient>
<linearGradient id="gCam"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".2" stop-color="#fff" stop-opacity=".16"/><stop offset=".7" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".46"/></linearGradient>
<linearGradient id="gKen" x2="1" y2=".35"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#C3CBFF" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/></linearGradient><linearGradient id="gAgz" x2="1" y2=".6"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#D5DBFF"/><stop offset="1" stop-color="#fff"/></linearGradient>
<linearGradient id="gCay"><stop offset="0" stop-color="#5C0D08"/><stop offset=".1" stop-color="#7E1509"/><stop offset=".38" stop-color="#A8260C"/><stop offset=".68" stop-color="#CC4014"/><stop offset=".87" stop-color="#E56A22"/><stop offset="1" stop-color="#94200A"/></linearGradient>
<radialGradient id="gIsik" cx=".68" cy=".78" r=".55"><stop offset="0" stop-color="#FFAE52" stop-opacity=".85"/><stop offset=".45" stop-color="#F9883A" stop-opacity=".45"/><stop offset="1" stop-color="#F9883A" stop-opacity="0"/></radialGradient>
<radialGradient id="gYuz" cx=".42" cy=".4" r=".62"><stop offset="0" stop-color="#9A220B"/><stop offset=".7" stop-color="#BC3A12"/><stop offset="1" stop-color="#F08A3C"/></radialGradient>
<linearGradient id="gDip" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".15"/><stop offset=".6" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#C9D0FF" stop-opacity=".85"/></linearGradient>
<linearGradient id="gZem" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#5563E4"/><stop offset="1" stop-color="#4150D2"/></linearGradient>
<linearGradient id="gYan"><stop offset="0" stop-color="#2C389F"/><stop offset=".3" stop-color="#3B49C6"/><stop offset=".75" stop-color="#2C389F"/><stop offset="1" stop-color="#222C85"/></linearGradient>
<linearGradient id="gRim" x2=".6" y2="1"><stop offset="0" stop-color="#A9B3FF"/><stop offset=".45" stop-color="#6C7AF0"/><stop offset="1" stop-color="#8B97FA"/></linearGradient>
<linearGradient id="gWin" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/></linearGradient>
<radialGradient id="gYer"><stop offset="0" stop-color="#6B2238" stop-opacity=".42"/><stop offset=".7" stop-color="#6B2238" stop-opacity=".26"/><stop offset="1" stop-color="#6B2238" stop-opacity="0"/></radialGradient>
<linearGradient id="gCamA"><stop offset="0" stop-color="#5E6CDD" stop-opacity=".5"/><stop offset=".16" stop-color="#A9B2F2" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity=".45"/><stop offset=".86" stop-color="#A9B2F2" stop-opacity=".3"/><stop offset="1" stop-color="#5E6CDD" stop-opacity=".5"/></linearGradient></defs></svg>`;
// Tepsi: planı süperelips, yanlarda bardağın beli gibi içeri girer.
function plan(w,d,ins,lift,wst,p=3.2){const a=[];for(let i=0;i<120;i++){const t=i/120*2*Math.PI,c=Math.cos(t),s=Math.sin(t);
 const z=Math.sign(s)*Math.pow(Math.abs(s),2/p)*(d-ins),k=z/(d),x=Math.sign(c)*Math.pow(Math.abs(c),2/p)*(w-ins)*(1-wst*Math.pow(Math.cos(Math.min(1,Math.abs(k))*Math.PI/2),2));
 a.push(n1(x)+' '+n1(z*S-lift*C))}return'M'+a.join('L')+'Z'}
function tray(w,d,o={}){const k=o.k||1,wst=o.wst??.06,p=o.p||3.2,h=20*k,pl=(i,l)=>plan(w,d,i,l,wst,p);let side='';for(let i=0;i<=5;i++)side+=pl(4*k*(1-i/5),h*i/5);
 taban='tb'+(++sno);
 return `<clipPath id="${taban}"><path d="${pl(14*k,2*k)}"/></clipPath><g class="tray"><ellipse cx="${n1(w*.03+8*k)}" cy="${n1(d*S*.16+14*k)}" rx="${n1(w*1.13)}" ry="${n1(d*S*1.2+14*k)}" fill="url(#gYer)"/>`+
 `<path d="${side}" fill="url(#gYan)"/><path d="${pl(0,h)}" fill="url(#gRim)"/><path d="${pl(5*k,h-1*k)}" fill="#3643B8"/><path d="${pl(13*k,2*k)}" fill="url(#gZem)"/></g>`}
