'use strict';
/* PERIGEE: you are the Moon.
   World units: y is up, 0 is the calm sea. The sea is a spring-coupled height field; the moon sets its target shape. */
{
const $=i=>document.getElementById(i),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},TAU=Math.PI*2;
const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
const calmMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Palettes ---------- */
const PAL=[
 {top:'#070d2b',low:'#35609a',sea:'#2a86a6',deep:'#051233',rock:'#1c2a4d',moon:'#fff3d2',aur:0,dawn:0,card:'linear-gradient(160deg,#101b4c,#2f6a94)'},
 {top:'#03151f',low:'#176a70',sea:'#1f9c98',deep:'#02202c',rock:'#123640',moon:'#eefbe6',aur:1,dawn:0,card:'linear-gradient(160deg,#062a35,#1d8d83)'},
 {top:'#160a20',low:'#93394a',sea:'#a04458',deep:'#1a0820',rock:'#351a33',moon:'#ffc9a8',aur:0,dawn:0,card:'linear-gradient(160deg,#2b1030,#a0404f)'},
 {top:'#33407e',low:'#ffb08a',sea:'#5fa3b8',deep:'#12305a',rock:'#33406a',moon:'#fff6e6',aur:0,dawn:1,card:'linear-gradient(160deg,#48559a,#f09c80)'}];
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const css=(c,a=1)=>`rgba(${c.map(v=>Math.round(v*255)).join()},${a})`;
const mixc=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));

/* ---------- The ten nights ----------
 r reef[x,half width,top]  a arch[x,half width,bottom,top]  t thorn[x,highest float]  g gate[x,bell x,bell y]
 k cloud[x,half width,closeness 0..1,drift]  w whirlpool[x,strength]  W whale[x]  c checkpoint[x]
 d dust[x0,x1,y,arc]  s star[x,y]  h hint[x,text] */
const NIGHTS=[
{n:'First pull',p:0,len:92,say:'For four billion years, nobody asked you for anything. Tonight, someone small looked up.',o:[
 ['h',-5,'Drag anywhere to move the Moon. The boat follows you.'],['d',6,16,.9,0],['h',13,'Drag down to come closer. The sea rises to meet you.'],['d',20,30,1.2,2.6],['s',25,4.6],
 ['h',31,'Lift her over the reef.'],['r',40,2.4,.7],['d',36,44,2.2,1.2],['c',48],['d',50,58,.9,0],['r',62,2.6,1.5],['s',62,4.4],['h',52,'Get close, then carry her across.'],['d',67,77,1,2.4],['s',80,1],['h',72,'Bring her to the lighthouse.']]},
{n:'The old wall',p:0,len:118,say:'She has a paper boat, a lantern, and a father who keeps the last lighthouse. It went dark three nights ago.',o:[
 ['r',14,2.2,1.2],['d',11,17,2.8,1],['r',26,3.4,1.6],['s',26,4.6],['d',32,40,1,0],['c',42],['r',50,2,2.2],['r',57,2,1.1],['d',47,60,3.2,1],
 ['h',62,'Dive low, then pull away fast. The wave will throw her.'],['d',67,75,3,3.6],['s',71,6.8],['c',80],['r',88,2,2],['r',95,2.4,2.4],['s',95,5],['d',99,110,1,0]]},
{n:'Low bridges',p:0,len:124,say:'You are used to being admired from a distance. It turns out distance is also a kind of help.',o:[
 ['h',3,'Bridges ahead. Drag up, let the sea fall, and slip under.'],['a',18,3,2.4,5.4],['d',13,23,.9,0],['a',33,4,2.2,5.6],['s',33,.9],['c',42],['r',49,2.2,1.4],['d',46,52,3,.8],['a',60,3,2.3,5],['d',56,64,.9,0],
 ['c',70],['r',76,2,1.6],['a',85,2.6,2.3,5.2],['s',85,6.6],['r',95,2.4,2],['d',92,98,3.6,.8],['a',106,4,2.2,5],['s',106,.9],['d',111,119,1,0]]},
{n:'Thorns',p:1,len:128,say:'Old wars left things chained to the floor of the sea. She sings to them as she goes by. They do not sing back.',o:[
 ['h',4,'Thorns are chained to the seabed. Raise the sea and sail right over them.'],['t',18,.2],['d',14,22,3,1],['t',31,.4],['t',34,.4],['s',32.5,4.6],['c',42],['a',50,2.6,2.4,5],['t',60,.6],['d',47,53,.9,0],['d',57,63,3.4,.8],
 ['r',70,2.4,1.6],['c',78],['t',86,.5],['t',89.5,.8],['t',93,.5],['d',84,95,3.6,.8],['s',98,1],['a',105,3,2.4,5],['t',115,.8],['s',115,5.2],['d',118,125,1,0]]},
{n:'The drowned bell',p:1,len:126,say:'There was a town here once. When the tide is right you can still ring its bells.',o:[
 ['h',4,'A gate. Lift the water until it rings the bell.'],['g',22,16,3],['d',8,15,1,0],['c',27],['r',35,2.2,1.6],['d',32,38,3,.8],['g',50,44,3.4],['s',47,5],['c',55],['a',63,2.6,2.4,5.2],['d',59,67,.9,0],['s',63,.9],
 ['t',74,.6],['g',86,80,3.6],['d',71,77,3.4,.8],['c',91],['r',98,2,2.2],['t',105,.5],['g',117,111,3.8],['s',101.5,5.6],['d',119,124,1,0]]},
{n:'Weather',p:2,len:132,say:'Some nights she cannot see you at all. She talks to you anyway.',o:[
 ['h',4,'Storm clouds hide you, and a hidden Moon has no pull. Move around them.'],['k',20,3.4,.15,0],['d',14,26,1.2,1],['k',36,3.2,.9,0],['r',37,2,.3],['s',36,.95],['c',44],['k',54,2.8,.4,2.5],['r',62,2.4,1.6],['d',59,65,3,.8],['s',62,4.7],
 ['c',70],['k',80,2.8,.95,0],['a',80,3,2.4,5],['d',76,84,.9,0],['k',93,2.6,.2,0],['t',94,.5],['c',101],['k',111,2.6,.5,3],['r',114,2.2,1.8],['s',122,4.8],['d',118,126,2,2.4]]},
{n:'The old whale',p:1,len:134,say:'Something enormous has been listening. It remembers when you were new.',o:[
 ['h',5,'She is not alone down there. Hold on.'],['W',18],['d',19,28,4,4],['s',24,7.6],['c',36],['r',44,2.2,1.8],['W',55],['d',56,65,4,4],['a',74,3,2.4,5],['c',68],['d',70,78,.9,0],['s',74,.9],['t',84,.6],['t',87,.8],['c',93],
 ['W',101],['d',102,111,4,4],['s',107,7.6],['r',119,2.4,2.2],['d',116,122,3.6,.8]]},
{n:'Where the sea drains',p:2,len:132,say:'She is tired. The lantern is low. Keep her moving.',o:[
 ['h',4,'Whirlpools drag her in. Come close and stay ahead of her.'],['w',20,1],['d',14,26,.6,0],['r',33,2.2,1.4],['w',45,1.15],['s',45,2.6],['c',53],['a',61,3,2.4,5.2],['d',57,65,.9,0],['w',73,1.1],['k',73,2.6,.15,0],['c',82],
 ['t',89,.7],['r',96,2.2,2],['s',96,4.9],['w',108,1.25],['k',108,2.4,.2,2],['c',116],['s',122,5.6],['d',118,127,2,3]]},
{n:'Everything at once',p:2,len:168,say:'The sea is throwing all it has at her. You have been throwing the sea around for longer.',o:[
 ['r',14,2,1.6],['a',23,2.6,2.4,5],['d',19,27,.9,0],['t',33,.7],['g',46,40,3.4],['s',40,5],['c',51],['w',60,1.1],['r',70,2.2,2],['k',70,2.4,.2,2],['d',67,73,3.6,.8],['c',78],['W',86],['d',87,96,4,4],['s',92,7.6],['a',106,3.4,2.3,5.2],['t',116,.7],['t',119,.7],
 ['c',125],['g',137,131,3.8],['w',146,1.1],['r',155,2.6,2.5],['s',155,5.2],['d',158,166,1,0]]},
{n:'First light',p:3,len:150,fade:1,say:'Morning is coming. You are setting, and you can feel it. One more pull.',o:[
 ['h',3,'The sun is rising and your pull is fading. Don\u2019t let go.'],['d',8,18,1,1.5],['r',24,2.2,1.6],['a',34,3,2.4,5],['s',34,.9],['c',42],['t',50,.5],['r',59,2.2,1.8],['d',56,62,3.4,.8],['s',66,4.4],['c',74],['w',84,.9],['a',95,3,2.4,5],['d',91,99,.9,0],
 ['c',104],['W',110],['d',111,120,4,4],['r',128,2.4,1.4],['s',128,4],['d',134,147,1,0]]}];
const EPILOGUE=['The lamp was only out of oil. She had brought some.','Every night since, she climbs to the top of the lighthouse, looks up, and waves.','You wave back. People call it the tide.'];

/* ---------- Save ---------- */
let save={open:1,stars:{},best:0,leap:0,snd:1,sup:0};
try{Object.assign(save,JSON.parse(localStorage.getItem('perigee')||'{}'))}catch(e){}
const keep=()=>{try{localStorage.setItem('perigee',JSON.stringify(save))}catch(e){}};

/* ---------- Paywall: one-time full-game unlock ----------
   Nights 1-3 are free. A single $4.99 Stripe payment unlocks Nights 4-10
   and the endless Open Ocean. After payment Stripe redirects back to
   ?unlock=<PERIGEE_UNLOCK_TOKEN>; the flag is then kept in localStorage
   on this device/browser. To re-point the paywall later, change only the
   two constants below. */
const PERIGEE_UNLOCK_TOKEN='b087867009cd8990d9cd6be53679ae4efed34e6a17fcb3';
const PERIGEE_STRIPE_LINK='#';
const PERIGEE_FREE_NIGHTS=3; /* nights with index below this stay free */
const perigeeUnlocked=()=>{try{return localStorage.getItem('perigee-unlocked')==='1'}catch(e){return false}};
/* Returning from Stripe carrying the token: save the unlock, strip the param. */
(function(){try{const q=new URLSearchParams(location.search);if(q.get('unlock')===PERIGEE_UNLOCK_TOKEN){localStorage.setItem('perigee-unlocked','1');q.delete('unlock');const s=q.toString();history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash)}}catch(e){}})();
const PERIGEE_LINK_LIVE=/^https:\/\//.test(PERIGEE_STRIPE_LINK); /* the shipped placeholder ('#') is not a payment link */
let paywallFrom='title';
function showPaywall(from){paywallFrom=from||'title';const b=$('bUnlock');if(b){b.hidden=!PERIGEE_LINK_LIVE;if(PERIGEE_LINK_LIVE)b.href=PERIGEE_STRIPE_LINK}const soon=$('paywallSoon');if(soon)soon.hidden=PERIGEE_LINK_LIVE;const note=$('paywallNote');if(note)note.hidden=!PERIGEE_LINK_LIVE;show('paywall')}
const pwBack=$('bPaywallBack');if(pwBack)pwBack.onclick=()=>show(paywallFrom);

/* ---------- Sound: everything is synthesised ---------- */
const A={on:false,
 start(){if(this.c){if(this.c.state!=='running')this.c.resume();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  try{const c=this.c=new C();this.out=c.createGain();this.out.gain.value=save.snd?.8:0;const cmp=c.createDynamicsCompressor();this.out.connect(cmp);cmp.connect(c.destination);
  const len=c.sampleRate*3,ir=c.createBuffer(2,len,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
  this.rev=c.createConvolver();this.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.55;this.rev.connect(rg);rg.connect(this.out);
  const nb=this.nb=c.createBuffer(1,c.sampleRate*4,c.sampleRate),nd=nb.getChannelData(0);let b=0;for(let i=0;i<nd.length;i++){b=b*.97+(Math.random()*2-1)*.03;nd[i]=b*5}
  const n=c.createBufferSource();n.buffer=nb;n.loop=true;this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=300;this.sea=c.createGain();this.sea.gain.value=.15;n.connect(this.lp);this.lp.connect(this.sea);this.sea.connect(this.out);n.start();
  this.on=true;this.ci=0;this.next=c.currentTime+.2}catch(e){this.c=null}},
 mute(){if(this.out)this.out.gain.setTargetAtTime(save.snd?.8:0,this.c.currentTime,.05)},
 tone(f,o={}){if(!this.on)return;const c=this.c,t=c.currentTime+(o.at||0),g=c.createGain(),s=c.createOscillator(),d=o.d||.8;s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.15,t+(o.a||.006));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);if(!o.dry)g.connect(this.rev);if(!o.wet)g.connect(this.out);s.start(t);s.stop(t+d+.05)},
 noise(v,f,d,type='lowpass'){if(!this.on)return;const c=this.c,t=c.currentTime,s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;q.type=type;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(f*.25,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q);q.connect(g);g.connect(this.out);g.connect(this.rev);s.start(t,Math.random()*2);s.stop(t+d)},
 // slow, drifting harmony; opens up as the moon comes closer
 tick(p){if(!this.on)return;const c=this.c,t=c.currentTime;this.lp.frequency.setTargetAtTime(240+p*900,t,.2);this.sea.gain.setTargetAtTime(.12+p*.22,t,.2);
  if(t>this.next-.3){const CH=[[146.8,220,277.2,329.6],[123.5,185,293.7,370],[98,196,246.9,370],[110,220,246.9,329.6]][this.ci++%4];
   CH.forEach((f,i)=>{for(const dt of[-1.6,1.8]){const o=c.createOscillator(),g=c.createGain();o.type=i?'sine':'triangle';o.frequency.value=f;o.detune.value=dt*4;g.gain.setValueAtTime(0,this.next);g.gain.linearRampToValueAtTime(.032,this.next+3);g.gain.linearRampToValueAtTime(0,this.next+9.5);o.connect(g);g.connect(this.rev);g.connect(this.out);o.start(this.next);o.stop(this.next+9.6)}});
   for(let k=0;k<3;k++)this.tone(CH[1+(Math.random()*3|0)]*(Math.random()<.5?2:4),{at:1+k*2+Math.random(),d:3,v:.022,wet:1});this.next+=7}},
 dust(n){const S=[0,2,4,7,9];const k=n%15;this.tone(440*Math.pow(2,(S[k%5]+12*(k/5|0))/12),{d:.7,v:.07})},
 star(){[0,4,7,12,16].forEach((s,i)=>this.tone(587.3*Math.pow(2,s/12),{at:i*.07,d:1.6,v:.11}))},
 bell(){[1,2.01,2.76,5.4].forEach((m,i)=>this.tone(233*m,{d:4/(i+1),v:.2/(i+1)}))},
 hit(){this.noise(.9,900,.35);this.tone(120,{to:40,d:.4,v:.4,dry:1})},
 splash(v){this.noise(clamp(v,.05,.5),2600,.7,'bandpass')},
 whale(){this.tone(90,{to:210,d:2.4,v:.3,a:.5,type:'triangle'});this.tone(180,{at:.5,to:120,d:2.4,v:.14,a:.5})},
 swell(){[146.8,220,293.7,440,587.3].forEach((f,i)=>this.tone(f,{at:i*.06,d:3.5,v:.12,a:.4,type:'triangle'}))}};

/* ---------- Sky and sea shader ---------- */
const glc=$('gl'),gl=glc.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});
const FS=`precision highp float;
uniform vec2 R,M,C;uniform float S,T,P,MR,V,AU,DW,SU,OX;uniform vec3 cT,cL,cS,cD,cM;uniform sampler2D H;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}
vec4 tx(float i){return texture2D(H,vec2((i+.5)/256.,.5));}
vec2 sea(float x){float u=clamp((x-OX)*5.,0.,254.),i=floor(u);vec4 a=tx(i),b=tx(i+1.);float f=u-i;
 return vec2(mix((a.r*65280.+a.g*255.)/65535.,(b.r*65280.+b.g*255.)/65535.,f)*24.-8.,mix(a.b,b.b,f));}
void main(){vec2 w=C+gl_FragCoord.xy/S;float vh=R.y/S;vec2 sc=w-C;float sy=clamp((w.y-C.y)/vh,0.,1.);
 vec2 sf=sea(w.x);float d=sf.x-w.y;vec2 dm=w-M;float r=length(dm);float glow=V*(.35+.65*P);
 vec3 col;
 if(d<.0){
  float e=clamp((w.y-1.)/(vh*.55),0.,1.);
  col=mix(cL,cT,pow(e,.62));
  vec2 q=sc*2.6+vec2(C.x*.05,0.);
  float mw=fb(vec2(q.x*.12+q.y*.2,q.y*.16-q.x*.1)+3.);
  col+=mix(cL,vec3(.7,.75,1.),.4)*pow(mw,3.)*.55*e*(1.-DW);
  vec2 g=floor(q*1.5),f=fract(q*1.5)-.5;float k=h1(g);vec2 o=(vec2(h1(g+7.),h1(g+13.))-.5)*.7;
  float tw=.65+.35*sin(T*(1.+k*3.)+k*40.);
  col+=vec3(1.,.95,.88)*smoothstep(.07+.09*k*k,.0,length(f-o))*step(.72,k)*tw*e*(1.-DW*.9)*1.1;
  if(AU>.01){float x=sc.x*.35+C.x*.02;float wv=ns(vec2(x*1.3+T*.05,T*.06))*3.+ns(vec2(x*3.,T*.1))*.8;
   float y=w.y-6.5-wv;float cur=smoothstep(0.,.8,y)*exp(-max(y,0.)*.38);
   float st=.55+.45*ns(vec2(x*16.+wv*3.,T*.35));
   col+=AU*cur*st*mix(vec3(.12,.95,.62),vec3(.35,.4,.95),clamp(y*.17,0.,1.))*.62;}
  float cl=fb(vec2(sc.x*.16+C.x*.03+T*.012,w.y*.42));cl=smoothstep(.5,.85,cl)*smoothstep(15.,5.,w.y);
  vec3 lit=mix(cL*1.15,cM,.55*exp(-r*.22)*V);col=mix(col,lit,cl*.5);
  col+=cM*glow*(exp(-r*.42)*.55+.10*exp(-r*.12));
  col+=DW*vec3(1.,.55,.3)*exp(-abs(w.y-1.)*.22)*.32;
  // distant islands
  for(int i=0;i<2;i++){float fi=float(i);float x=sc.x+C.x*(.10+.14*fi)+fi*40.;float hh=.9-.3*fi+pow(ns(vec2(x*.23+fi*9.,2.)),2.)*(4.2-fi*1.6)+ns(vec2(x*1.3,fi))*.35;
   col=mix(col,mix(cL,mix(cT,cD,.5),.35+.35*fi),smoothstep(.05,-.05,w.y-hh)*.92);}
  // far sea to the horizon with moon glitter
  float hz=1.15-w.y;if(hz>0.){vec3 fs=mix(mix(cL,cS,.35),cS,clamp(hz*.35,0.,1.));
   float gli=ns(vec2(sc.x*4.+C.x*.6,w.y*16.+T*1.2))*ns(vec2(sc.x*7.-T,w.y*9.));
   fs+=cM*V*exp(-abs(dm.x)*(.55-.25*P))*smoothstep(.25,.6,gli)*.95;col=fs*(.9+.1*ns(vec2(sc.x*2.,w.y*14.-T)));}
  // the moon
  float md=r/MR;
  if(md<1.03){vec2 n=dm/MR;float z=sqrt(max(0.,1.-dot(n,n)));vec2 u=n/(.55+.45*z);
   float mar=smoothstep(.42,.68,fb(u*1.7+4.3));float cr=0.;
   for(int i=0;i<7;i++){float f=float(i);vec2 c=(vec2(h1(vec2(f,3.)),h1(vec2(f,8.)))-.5)*1.7;float rr=.07+.13*h1(vec2(f,1.));float dd=length(u-c)/rr;
    cr+=smoothstep(1.,.75,dd)*-.09+smoothstep(.22,.0,abs(dd-1.))*.10*(.6+dot(normalize(u-c+.001),vec2(-.5,.6)));}
   float li=.80+.26*dot(vec3(n,z),normalize(vec3(-.35,.45,.9)));
   vec3 mc=cM*(1.03-mar*.22+cr)*li*mix(1.,.55,1.-V)+(ns(u*22.)-.5)*.035;
   mc=mix(mc,vec3(1.,.86,.5)*1.08*li,SU*.45);
   col=mix(col,mc,smoothstep(1.03,.985,md));}
  col+=mix(cM,vec3(1.,.8,.4),SU)*V*smoothstep(1.9+SU,1.,md)*step(1.,md)*(.22+.25*P+.4*SU);
  // spray light right above the crest
  col+=cM*exp(d*7.)*sf.y*.35;
 }else{
  float t=1.-exp(-d*.30);col=mix(cS,cD,t);
  vec2 dir=normalize(w-M);float an=dir.x/max(.15,-dir.y);
  float ray=ns(vec2(an*13.+T*.10,T*.13))*.6+ns(vec2(an*31.-T*.13,3.))*.4;
  float under=exp(-abs(dm.x)*(.30-.10*P));
  col+=mix(cM,cS,.35)*V*smoothstep(.42,.95,ray)*exp(-d*.20)*under*(.35+.55*P);
  col+=cS*under*V*exp(-d*.45)*(.25+.5*P);
  vec2 cp=vec2(w.x*1.5,w.y*2.3);float ca=abs(ns(cp+T*.55)-ns(cp*1.35-T*.45));
  col+=mix(cS,cM,.5)*smoothstep(.10,.0,ca)*exp(-d*.75)*.21*(.4+V);
  vec2 pq=vec2(w.x*1.4+sin(T*.3+w.y)*.3,w.y*1.4-T*.12);vec2 g=floor(pq);float k=h1(g);
  float pl=smoothstep(.11,.0,length(fract(pq)-.5-(vec2(h1(g+3.),h1(g+5.))-.5)*.6))*step(.80,k);
  col+=pl*mix(cS*1.8,vec3(.6,1.,.9),.5)*max(0.,.35+.65*sin(T*1.5+k*50.))*.55;
  float ed=smoothstep(.16,.02,d);float gz=.35+V*.9*exp(-abs(dm.x)*.35);
  col=mix(col,mix(cS,cM,.75)*(.75+gz*.45),ed*.85);
  col+=cM*exp(-d*3.2)*sf.y*(.5+.5*ns(vec2(w.x*7.,w.y*7.-T*2.)));
 }
 vec2 uv=gl_FragCoord.xy/R-.5;col*=1.-dot(uv,uv)*.42;
 col+=(h1(gl_FragCoord.xy+fract(T))-.5)*.018;
 gl_FragColor=vec4(col,1.);}`;
let U={},tex,tdata=new Uint8Array(1024);
if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 const init=()=>{const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 for(const n of['R','M','C','S','T','P','MR','V','AU','DW','SU','OX','cT','cL','cS','cD','cM','H'])U[n]=gl.getUniformLocation(pr,n);
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)};
 init();glc.addEventListener('webglcontextlost',e=>e.preventDefault());glc.addEventListener('webglcontextrestored',()=>{init();resize()})}

/* ---------- View ---------- */
const cv=$('cv'),g=cv.getContext('2d');let W=1,Hh=1,S=30,dpr=1,gq=1.25,VW=10,VH=20,below=8,yTop=11,yLow=6.8;
function resize(){W=innerWidth||1;Hh=innerHeight||1;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=Hh*dpr;S=Math.min(W/10.5,Hh/16);VW=W/S;VH=Hh/S;below=VH*(VH>19?.37:.33);yTop=clamp(VH-below-3.4,8.3,12.5);
 const q=Math.min(gq,devicePixelRatio||1);glc.width=Math.max(1,W*q|0);glc.height=Math.max(1,Hh*q|0);if(gl)gl.viewport(0,0,glc.width,glc.height)}
addEventListener('resize',resize);resize();
const X=x=>(x-cam.x)*S,Y=y=>Hh-(y-cam.y+below)*S;

/* ---------- Sea ---------- */
const N=256,DX=.2,G=14;let h=new Float32Array(N),v=new Float32Array(N),ox=0;
const seaAt=(x,a=h)=>{const u=clamp((x-ox)/DX,0,N-1.001),i=u|0;return lerp(a[i],a[i+1],u-i)};
function recentre(c){const want=Math.round((c-N*DX/2)/DX),cur=Math.round(ox/DX),k=want-cur;if(!k)return;
 if(Math.abs(k)>=N){h.fill(0);v.fill(0)}else for(const a of[h,v]){if(k>0){a.copyWithin(0,k);a.fill(0,N-k)}else{a.copyWithin(-k,0);a.fill(0,0,-k)}}ox=want*DX}

/* ---------- Game state ---------- */
let mode='title',playing=false,paused=false,endless=false,lv=0,T=0,L,pal,pc,night;
const FULL=60,cam={x:-3,y:0},moon={x:3,y:9,p:.2,vis:1,ox:6.5,tp:.25,fade:1,r:1.4},boat={},parts=[],pops=[];
let shake=0,slow=0,flash=0,combo=0,comboT=0,charge=0,sup=0,chase=-99,hints=[],hintT=0,endT=0,deadT=0,finished=false,genX=0,runDust=0,ending=false,userMoved=0;

function setPal(i){pal=PAL[i];pc={};for(const k of['top','low','sea','deep','rock','moon'])pc[k]=rgb(pal[k])}
const blank=()=>({r:[],a:[],t:[],g:[],k:[],w:[],W:[],c:[],d:[],s:[],h:[]});
function add(o){const[k,...q]=o,x=q[0];
 if(k==='r')L.r.push({x,w:q[1],h:q[2]});else if(k==='a')L.a.push({x,w:q[1],b:q[2],t:q[3]});else if(k==='t')L.t.push({x,cap:q[1],y:0});
 else if(k==='g')L.g.push({x,bx:q[1],by:q[2],open:0,rung:0});else if(k==='k')L.k.push({x0:x,x,w:q[1],p:q[2],dr:q[3]||0});else if(k==='w')L.w.push({x,s:q[1],t:0});
 else if(k==='W')L.W.push({x,t:-1});else if(k==='c')L.c.push({x,on:0});else if(k==='s')L.s.push({x,y:q[1],got:0});else if(k==='h')L.h.push({x,s:q[1]});
 else if(k==='d'){const n=Math.max(2,Math.round((q[1]-x)/1.25));for(let i=0;i<=n;i++)L.d.push({x:lerp(x,q[1],i/n),y:q[2]+q[3]*Math.sin(Math.PI*i/n),got:0})}}
function load(i,e){endless=e;lv=i;L=blank();night=e?{n:'Open ocean',p:0,len:1e9}:NIGHTS[i];setPal(night.p);
 if(!e){night.o.forEach(add);L.isle=night.len+5}else{genX=12;L.isle=1e9;add(['h',-5,'The dark is behind you. Keep her ahead of it.']);while(genX<60)gen()}
 Object.assign(boat,{x:0,y:0,vx:0,vy:0,a:0,hp:3,inv:0,air:0,peak:0,cp:0,push:0,wet:1,sq:0});
 cam.x=-VW*.3;cam.y=0;moon.ox=VW*.3+2;moon.tp=.25;moon.p=.25;moon.x=cam.x+moon.ox;moon.fade=1;h.fill(0);v.fill(0);ox=0;recentre(cam.x+VW/2);
 parts.length=pops.length=0;charge=e?0:charge;if(!e&&i<1)charge=0;sup=0;chase=-14;hintT=0;finished=false;deadT=0;endT=0;runDust=0;shake=0;combo=0;$('hint').classList.remove('on');hud()}
// Endless: hand-made phrases, chosen by how far you have come
function gen(){const x=genX,D=clamp((x-20)/600,0,1),R=Math.random,h_=1+R()*(.8+D*.9);
 const P=[()=>{add(['r',x+4,2.2,h_]);add(['d',x+1,x+7,h_+1.4,.8]);return 11},()=>{add(['a',x+5,2.6+R()*1.4,2.4,5+R()]);add(['d',x+1,x+9,.9,0]);return 13},()=>{add(['t',x+4,.5]);if(R()<.3+D)add(['t',x+7,.6]);add(['s',x+5.5,5]);return 13},
  ()=>{add(['d',x+1,x+10,2.5,3.5]);add(['s',x+5.5,6.8]);return 12}];
 if(x>90)P.push(()=>{add(['w',x+6,.9+D*.3]);return 14},()=>{add(['g',x+12,x+6,3+D*.6]);return 17});
 if(x>160)P.push(()=>{add(['W',x+4]);add(['d',x+5,x+14,4,4]);return 20},()=>{add(['k',x+6,2.8,R(),R()*2.5]);add(['r',x+7,2.2,h_]);return 14},()=>{add(['r',x+3,2,h_]);add(['a',x+12,2.8,2.4,5]);return 19});
 genX+=P[R()*P.length|0]()+Math.max(0,3-D*3)+R()*2}

/* ---------- Ground ---------- */
const bed=x=>-7.3+Math.sin(x*.31)*.45+Math.sin(x*.83+2)*.22;
function floorAt(x){let f=bed(x);for(const r of L.r){const u=Math.abs(x-r.x)/r.w;if(u<1){const b=1-u*u*u*u;f=Math.max(f,bed(x)+(r.h+7.3)*b)}}
 const u=Math.abs(x-L.isle)/4.4;if(u<1)f=Math.max(f,-7+(1.1+7)*(1-u*u*u*u));return f}

/* ---------- Simulation ---------- */
const BR=.55;
function hurt(n,hard){if(boat.inv>0||sup>0||finished||deadT>0||mode!=='play')return;boat.hp-=n;boat.inv=1.6;shake=.5;flash=.35;combo=0;A.hit();try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}
 for(let i=0;i<16;i++)puff(boat.x,boat.y+.4,(Math.random()-.5)*9,Math.random()*8,'#fffaf0',.12,1.1);
 if(boat.hp<=0){deadT=1.6;slow=.3}hud()}
function puff(x,y,vx,vy,c,r,l,k=0){if(parts.length<420)parts.push({x,y,vx,vy,c,r,l,m:l,k})}
function pop(x,y,s){pops.push({x,y,s,t:0})}
function splash(x,s){A.splash(s*.05);const y=seaAt(x);for(let i=0;i<s*2.2;i++)puff(x+(Math.random()-.5)*1.4,y,(Math.random()-.5)*s*.9,Math.random()*s*.8,'#eafcff',.05+Math.random()*.08,.9);
 for(let i=-4;i<=4;i++){const j=Math.round((x-ox)/DX)+i;if(j>0&&j<N)v[j]-=s*.28*(1-Math.abs(i)/5)}}
function bounce(nx,ny,pen){boat.x+=nx*pen;boat.y+=ny*pen;const vn=boat.vx*nx+boat.vy*ny;if(vn<0){if(vn<-7.5)hurt(1);const e=vn<-2.5?1.35:1;boat.vx-=vn*nx*e;boat.vy-=vn*ny*e;return -vn}return 0}
function step(dt){T+=dt;
 // Moon
 const fadeT=night&&night.fade&&mode==='play'?lerp(1,.72,clamp(boat.x/night.len,0,1)):1;moon.fade=fadeT;
 moon.ox=clamp(moon.ox,.9,VW-.9);const tx=cam.x+moon.ox;moon.x+=(tx-moon.x)*Math.min(1,dt*15);moon.p+=(moon.tp-moon.p)*Math.min(1,dt*15);moon.y=lerp(yTop,yLow,moon.p)+cam.y;moon.r=lerp(1.15,1.75,moon.p)*(sup>0?1.22:1)*(mode==='title'?1.25:1);
 let block=0;for(const k of L.k){k.x=k.x0+Math.sin(T*.7+k.x0)*k.dr;k.y=lerp(yTop,yLow,k.p)+cam.y;const e=Math.hypot((moon.x-k.x)/(k.w+.4),(moon.y-k.y)/1.9);k.c=sm(1.15,.65,e);block=Math.max(block,k.c)}
 if(sup>0)block=0;moon.vis+=((1-.92*block)-moon.vis)*Math.min(1,dt*7);
 const pw=moon.vis*fadeT*(sup>0?1.3:1),amp=(.15+5.1*Math.pow(moon.p,1.15))*pw;
 // Sea
 recentre(cam.x+VW/2);
 for(let i=1;i<N-1;i++){const x=ox+i*DX,q=(x-moon.x)/2.7;let t=amp*(Math.exp(-q*q)*1.12-.12)+Math.sin(x*.55+T*1.1)*.13+Math.sin(x*1.3-T*1.7)*.05;
  for(const w of L.w){const z=(x-w.x)/1.7;if(z>-3&&z<3)t-=1.7*w.s*Math.exp(-z*z)}
  v[i]+=((h[i-1]+h[i+1]-2*h[i])*350+(t-h[i])*17-v[i]*3.3)*dt}
 v[0]=v[1];v[N-1]=v[N-2];for(let i=0;i<N;i++)h[i]+=v[i]*dt;h[0]=h[1];h[N-1]=h[N-2];
 if(deadT>0){boat.y-=dt*1.2;boat.a+=dt*.8;return}
 // Boat
 const b=boat,hw=seaAt(b.x),vw=seaAt(b.x,v),sub=hw-(b.y-.33),dx=moon.x-b.x;let pull=mode==='story'?-b.vx*3-b.x:clamp(dx*1.5,-6,6)*(.72+.85*moon.p)*pw;
 let ax=0,ay=-G;
 if(sub>0){const k=Math.min(1,sub*2);ay+=Math.min(sub,1.5)*45-(b.vy-vw)*6.5*k;const sl=(seaAt(b.x+.4)-seaAt(b.x-.4))/.8;ax+=pull-b.vx*1.2-clamp(sl,-1.5,1.5)*G*.16;
  if(!b.wet){const sp=vw-b.vy;if(sp>3)splash(b.x,Math.min(sp,14));if(b.peak-hw>2.2&&b.air>.35&&mode==='play'){const m=Math.round((b.peak-Math.max(0,b.from))*2);if(m>3){pop(b.x,b.y+1.8,'Leap '+m+' m');gain(m*.6);if(m>save.leap){save.leap=m;keep()}}}b.wet=1;b.air=0}
  const ta=Math.atan(clamp(sl,-1.2,1.2))*.8;b.a+=(ta-b.a)*Math.min(1,dt*7)}
 else{ax+=pull*.55-b.vx*.2;if(sub<-.25){if(b.wet){b.wet=0;b.peak=b.y;b.from=b.y}b.air+=dt;b.peak=Math.max(b.peak,b.y)}b.a+=(clamp(b.vy*.045,-.55,.55)-b.a)*Math.min(1,dt*4)}
 for(const w of L.w){const d=w.x-b.x,ad=Math.abs(d);w.spin=(w.spin||0)+dt*5;if(ad<4.5&&sub>-.3){ax+=Math.sign(d)*w.s*5.2*(1-ad/4.5)*Math.min(1,ad*2);if(ad<.9){w.t+=dt;if(w.t>1.5){w.t=0;hurt(1);b.vy+=9;b.vx+=5}}else w.t=0}}
 b.vx=clamp(b.vx+ax*dt,-11,11);b.vy=clamp(b.vy+ay*dt,-17,16.5);b.x+=b.vx*dt;b.y+=b.vy*dt;b.inv-=dt;if(b.x<-4){b.x=-4;b.vx=Math.max(0,b.vx)}
 // Collisions
 const f=floorAt(b.x),pn=f-(b.y-.42);if(pn>0){const s=(floorAt(b.x+.1)-floorAt(b.x-.1))/.2,n=Math.hypot(1,s);bounce(-s/n,1/n,pn/n);b.vx*=1-dt*2.5}
 let pinned=0;for(const a of L.a){const cy=(a.b+a.t)/2,A_=a.w+BR,B=(a.t-a.b)/2+BR+.1;for(let i=0;i<2;i++){const u=(b.x-a.x)/A_,w=(b.y+.35-cy)/B,F=u**4+w**4-1;if(F>=0)break;const gx=4*u**3/A_,gy=4*w**3/B,gm=Math.hypot(gx,gy)||1;bounce(gx/gm,gy/gm,Math.min(.3,-F/gm));if(w<0)pinned=1}}
 if(pinned&&hw-b.y>1.1){b.sq+=dt;if(b.sq>.55){b.sq=0;hurt(1)}}else b.sq=0;
 for(const q of L.g){if(!q.rung){if(seaAt(q.bx)>q.by){q.rung=1;A.bell();shake=.15;pop(q.bx,q.by+1.4,'The gate opens');for(let i=0;i<24;i++)puff(q.bx,q.by,Math.cos(i)*5,Math.sin(i)*5,'#ffe39a',.08,1,1)}const d=b.x-q.x;if(Math.abs(d)<.35+BR+.2){bounce(Math.sign(d)||-1,0,.35+BR+.2-Math.abs(d))}}else q.open=Math.min(1,q.open+dt*.9);
  if(q.rung&&q.open<.75){const d=b.x-q.x;if(Math.abs(d)<.9){b.x=q.x+(Math.sign(d)||-1)*.9;b.vx=0}}}
 for(const t of L.t){t.y=Math.min(seaAt(t.x)-.1,t.cap);t.x_=t.x+Math.sin(T*.8+t.x)*.25;if(Math.hypot(b.x-t.x_,b.y-t.y)<1.02&&b.inv<=0&&sup<=0){hurt(1);const s=Math.sign(b.x-t.x_)||-1;b.vx=s*4;b.vy=7}}
 for(const w of L.W){if(w.t<0&&b.x>w.x-3.2&&mode==='play'){w.t=0;A.whale()}if(w.t>=0&&w.t<4){w.t+=dt;w.px=w.x+(w.t-1.3)*3.2;w.py=-8+13.5*Math.sin(clamp(w.t/2.9,0,1)*Math.PI);w.vy=13.5*Math.PI/2.9*Math.cos(clamp(w.t/2.9,0,1)*Math.PI);
   if(w.vy>0){const c=Math.round((w.px-ox)/DX);for(let i=-9;i<=9;i++)if(c+i>0&&c+i<N&&w.py>-5)v[c+i]+=dt*46*(1-Math.abs(i)/10);if(!w.hit&&w.py>-2.6&&Math.abs(b.x-w.px)<3.4&&b.y<w.py+3.6){w.hit=1;b.vy=15.5;b.vx=Math.max(b.vx,3.2);splash(b.x,13);shake=.4}}
   if(!w.sp&&w.t>2.35){w.sp=1;splash(w.px,14)}}}
 // Collect
 const mag=sup>0?3.4:1.15;
 for(const d of L.d)if(!d.got){const q=Math.hypot(d.x-b.x,d.y-b.y-.4);if(q<mag+.6){if(q<1.15){d.got=1;runDust++;combo=comboT>0?combo+1:0;comboT=1.2;A.dust(combo);gain(1);for(let i=0;i<4;i++)puff(d.x,d.y,(Math.random()-.5)*4,(Math.random()-.5)*4,'#ffe9b0',.06,.6,1)}else if(sup>0){d.x+=(b.x-d.x)*dt*9;d.y+=(b.y+.4-d.y)*dt*9}}}
 comboT-=dt;
 for(const s of L.s)if(!s.got&&Math.hypot(s.x-b.x,s.y-b.y-.4)<1.35+(sup>0?1:0)){s.got=1;A.star();slow=.25;gain(8);pop(s.x,s.y+.8,'Star');for(let i=0;i<26;i++)puff(s.x,s.y,Math.cos(i*.7)*(3+i%5),Math.sin(i*.7)*(3+i%5),'#ffe39a',.09,1.1,1);hud()}
 for(const c of L.c)if(!c.on&&b.x>c.x){c.on=1;b.cp=c.x;b.hp=Math.min(3,b.hp+1);A.tone(587,{d:1.5,v:.1});A.tone(880,{at:.12,d:1.5,v:.1});hud()}
 if(sup>0){sup-=dt;if(Math.random()<.5)puff(b.x-.5,b.y+Math.random(),-b.vx*.2,1,'#ffe39a',.07,.8,1);if(sup<=0)hud()}
 if(mode==="play"&&!finished&&b.x>night.len)finish();
 if(endless&&mode==='play'){chase=Math.max(chase+dt*clamp(2+b.x/260,2,4.2),b.x-15);if(chase>b.x-.4){boat.hp=0;deadT=1.6;A.hit();hud()}while(genX<b.x+40)gen();
  if(b.x>120&&(T*120|0)%240===0)for(const k in L)if(Array.isArray(L[k]))L[k]=L[k].filter(o=>(o.x||0)>b.x-30);
  const p=(b.x/220|0)%3;if(pal!==PAL[p]&&!swap)swap={to:p,t:0,from:pc}}
}
let swap=null;
function gain(n){if(sup>0)return;const was=charge;charge=Math.min(FULL,charge+n);if(was<FULL&&charge>=FULL){A.tone(880,{d:1.2,v:.12});if(!save.sup)hint('You are full. Tap the glowing button for a supermoon.',5)}ring()}
function supermoon(){if(mode!=='play'||paused||charge<FULL||sup>0)return;charge=0;sup=5.5;save.sup=1;keep();A.swell();shake=.3;flash=.25;for(let i=0;i<40;i++)puff(moon.x,moon.y,Math.cos(i*.157)*9,Math.sin(i*.157)*9,'#ffe39a',.1,1.2,1);hud()}
function hint(s,t=5.5){$('hint').textContent=s;$('hint').classList.add('on');hintT=t}

/* ---------- Drawing ---------- */
const STAR=(x,y,r,a=0)=>{g.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.46:r,t=a-Math.PI/2+i*Math.PI/5;g.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q)}g.closePath()};
const spr=(c)=>{const o=document.createElement('canvas');o.width=o.height=128;const q=o.getContext('2d'),d=q.createRadialGradient(64,64,0,64,64,64);d.addColorStop(0,c+'ff');d.addColorStop(.18,c+'88');d.addColorStop(.5,c+'22');d.addColorStop(1,c+'00');q.fillStyle=d;q.fillRect(0,0,128,128);return o};
const GW=spr('#ffc46b'),GY=spr('#ffe9a8'),GC=spr('#ff6a4a');
const glow=(s,x,y,r,a=1)=>{g.globalAlpha=a;g.globalCompositeOperation='lighter';g.drawImage(s,x-r,y-r,r*2,r*2);g.globalCompositeOperation='source-over';g.globalAlpha=1};
const lightOn=(x,y)=>moon.vis*Math.exp(-Math.hypot(x-moon.x,y-moon.y)*.10);
function seaPath(){g.beginPath();g.moveTo(-5,Hh+5);for(let x=cam.x-.3;x<cam.x+VW+.5;x+=.2)g.lineTo(X(x),Y(seaAt(x)));g.lineTo(W+5,Hh+5);g.closePath()}
function blob(a,k=0){const cy=(a.b+a.t)/2,hh=(a.t-a.b)/2;g.beginPath();for(let i=0;i<=40;i++){const t=i/40*TAU,c=Math.cos(t),s=Math.sin(t),j=i%40;const e=.06*(hash(j+a.x)-.5);g.lineTo(X(a.x+Math.sign(c)*Math.sqrt(Math.abs(c))*(a.w+e*3-k)),Y(cy+Math.sign(s)*Math.sqrt(Math.abs(s))*(hh+e*2-k)))}g.closePath()}
function boatArt(b){const s=S*.98,bl=b.inv>0&&(T*14|0)%2;g.save();g.translate(X(b.x),Y(b.y));g.rotate(-b.a);g.scale(s,-s);if(bl)g.globalAlpha=.45;
 const lt=clamp(.55+lightOn(b.x,b.y),0,1);const P=k=>css(mixc(mixc(pc.deep,[1,.985,.94],k),pc.moon,.12));
 const tri=(c,...p)=>{g.fillStyle=c;g.strokeStyle=c;g.lineWidth=.012;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();g.stroke()};
 // folded sail
 tri(P(.98*lt+.02),-.03,1.42,-.56,.12,-.03,.12);tri(P(.66*lt),-.03,1.42,-.03,.12,.42,.12);
 // the girl: yellow oilskin, coral scarf
 g.fillStyle='#ffc23d';g.beginPath();g.moveTo(.26,.05);g.quadraticCurveTo(.3,.62,.5,.66);g.quadraticCurveTo(.72,.62,.76,.05);g.fill();g.fillStyle='#e29a1e';g.beginPath();g.moveTo(.26,.05);g.quadraticCurveTo(.3,.55,.46,.62);g.quadraticCurveTo(.4,.3,.44,.05);g.fill();
 g.fillStyle='#ffc23d';g.beginPath();g.arc(.5,.8,.215,0,TAU);g.fill();g.fillStyle='#6d4534';g.beginPath();g.ellipse(.555,.79,.135,.15,0,0,TAU);g.fill();g.fillStyle='#1b1020';g.beginPath();g.ellipse(.6,.81,.022,.034,0,0,TAU);g.fill();
 const wv=Math.sin(T*7)*.06-b.vx*.012;g.strokeStyle='#ff6d4d';g.lineWidth=.1;g.lineCap='round';g.beginPath();g.moveTo(.63,.6);g.lineTo(.4,.6);g.quadraticCurveTo(.18,.62+wv,-.02,.55+wv*2.4);g.stroke();
 // hull
 tri(P(.8*lt),-.98,.34,-.6,-.42,.6,-.42,.98,.34,.42,.08,-.46,.08);tri(P(1*lt),-.98,.34,-.46,.08,0,-.1,-.1,-.42,-.6,-.42);tri(P(.6*lt),.98,.34,.42,.08,0,-.1,.2,-.42,.6,-.42);
 g.strokeStyle=P(.4*lt);g.lineWidth=.02;g.beginPath();g.moveTo(-.46,.08);g.lineTo(0,-.1);g.lineTo(.42,.08);g.stroke();
 // lantern on a pole
 g.strokeStyle='#5a3a2a';g.lineWidth=.045;g.beginPath();g.moveTo(.7,.38);g.lineTo(1.05,.98);g.stroke();const sw=Math.sin(T*2.4)*.05-b.a*.3;g.fillStyle='#ffdf8e';g.beginPath();g.roundRect(.97+sw,.6,.17,.25,.05);g.fill();g.fillStyle='#5a3a2a';g.fillRect(.95+sw,.84,.21,.05);g.fillRect(.95+sw,.56,.21,.05);
 g.restore();const ca=Math.cos(b.a),sa=Math.sin(b.a),lx=1.05*ca-.72*sa,ly=1.05*sa+.72*ca;glow(GW,X(b.x+lx),Y(b.y+ly),S*(2.6+Math.sin(T*9)*.08),.8);if(sup>0)glow(GY,X(b.x),Y(b.y+.4),S*3.4,.55+.2*Math.sin(T*8))}
function whaleArt(w){if(w.t<0||w.t>3.2)return;const a=Math.atan2(w.vy,9)*.8;g.save();g.translate(X(w.px),Y(w.py));g.rotate(-a);g.scale(S,-S);const c=mixc(pc.deep,pc.sea,.45),q=g.createLinearGradient(0,1.5,0,-1.4);q.addColorStop(0,css(mixc(c,pc.moon,.32)));q.addColorStop(.5,css(c));q.addColorStop(1,css(mixc(c,[1,1,1],.5)));g.fillStyle=q;
 g.beginPath();g.moveTo(3.5,.1);g.bezierCurveTo(3.4,1.5,1,1.6,-.6,1.15);g.bezierCurveTo(-2.4,.75,-3.4,.25,-4.2,.3);g.bezierCurveTo(-4.7,.9,-5.3,1.15,-5.7,1.05);g.bezierCurveTo(-5.3,.6,-5.2,.2,-5.25,0);g.bezierCurveTo(-5.4,-.4,-5.7,-.7,-5.9,-.75);g.bezierCurveTo(-5.2,-.95,-4.6,-.6,-4.2,-.1);g.bezierCurveTo(-2.5,-.5,-1,-1.35,1,-1.35);g.bezierCurveTo(2.7,-1.3,3.5,-.7,3.5,.1);g.fill();
 g.strokeStyle=css(mixc(c,pc.deep,.55),.6);g.lineWidth=.05;for(let i=0;i<6;i++){g.beginPath();g.moveTo(3.2-i*.1,-.35-i*.14);g.quadraticCurveTo(1.5,-.55-i*.15,-.2+i*.1,-.75-i*.09);g.stroke()}
 g.fillStyle=css(mixc(c,pc.deep,.3));g.beginPath();g.moveTo(.9,-.6);g.quadraticCurveTo(.2,-2.1,-1.1,-2.3);g.quadraticCurveTo(-.9,-1.2,-.1,-.6);g.fill();g.fillStyle='#0b0f22';g.beginPath();g.arc(2.25,.12,.12,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(2.29,.16,.04,0,TAU);g.fill();g.restore()}
function lighthouse(){const x=L.isle+.4,b=.9;if(x<cam.x-4||x>cam.x+VW+4)return;const lit=finished?clamp(endT*1.2,0,1):0;const px=X(x),py=Y(b),u=S;
 if(lit){g.save();g.globalCompositeOperation='lighter';for(const k of[0,Math.PI]){const a=T*.7+k,c=Math.cos(a);const wd=.32;const gr=g.createLinearGradient(px,0,px+c*u*16,0);gr.addColorStop(0,`rgba(255,226,150,${.5*lit})`);gr.addColorStop(1,'rgba(255,226,150,0)');g.fillStyle=gr;const Ty=py-u*6.1;g.beginPath();g.moveTo(px,Ty-u*.1);g.lineTo(px+c*u*16,Ty-u*(.4+16*wd*.25));g.lineTo(px+c*u*16,Ty+u*(.4+16*wd*.25));g.lineTo(px,Ty+u*.1);g.fill()}g.restore()}
 const lt=.5+.5*lightOn(x,4),C=(c,k)=>css(mixc(pc.deep,rgb(c),clamp(k*lt+.15,0,1)));
 g.fillStyle=C('#5b4a44',.8);g.fillRect(px+u*.7,py-u*1,u*1.5,u*1.1);g.fillStyle=C('#b5503c',.9);g.beginPath();g.moveTo(px+u*.55,py-u*.95);g.lineTo(px+u*1.45,py-u*1.65);g.lineTo(px+u*2.35,py-u*.95);g.fill();g.fillStyle='#ffcf78';g.fillRect(px+u*1.3,py-u*.7,u*.32,u*.36);
 for(let i=0;i<5;i++){const y0=i*1.06,w0=lerp(.92,.6,i/5),w1=lerp(.92,.6,(i+1)/5);const q=g.createLinearGradient(px-u*.9,0,px+u*.9,0),c=i%2?'#e2563f':'#fbf3e2';q.addColorStop(0,C(c,1.1));q.addColorStop(1,C(c,.45));g.fillStyle=q;g.beginPath();g.moveTo(px-u*w0,py-u*y0+1);g.lineTo(px+u*w0,py-u*y0+1);g.lineTo(px+u*w1,py-u*(y0+1.06));g.lineTo(px-u*w1,py-u*(y0+1.06));g.fill()}
 g.fillStyle=C('#22253c',1);g.fillRect(px-u*.85,py-u*5.45,u*1.7,u*.18);g.fillStyle=lit?css(mixc(rgb('#40465e'),rgb('#fff0b8'),lit)):C('#40465e',1);g.fillRect(px-u*.42,py-u*6.35,u*.84,u*.92);g.fillStyle=C('#e2563f',1);g.beginPath();g.moveTo(px-u*.62,py-u*6.33);g.quadraticCurveTo(px-u*.3,py-u*6.95,px,py-u*7.15);g.quadraticCurveTo(px+u*.3,py-u*6.95,px+u*.62,py-u*6.33);g.fill();if(lit)glow(GY,px,py-u*5.9,u*4.5,lit)}
function draw(dt){
 if(swap){swap.t+=dt/3;const tp=PAL[swap.to];pal=tp;for(const k in pc)pc=k===k&&{...pc,[k]:mixc(swap.from[k],rgb(tp[k]),clamp(swap.t,0,1))};if(swap.t>=1)swap=null}
 const sx=calmMotion?0:Math.sin(T*70)*shake*S*.28,sy=calmMotion?0:Math.cos(T*83)*shake*S*.22;
 if(gl&&!gl.isContextLost()){for(let i=0;i<N;i++){const e=clamp((h[i]+8)/24,0,1)*65535;tdata[i*4]=e>>8;tdata[i*4+1]=e&255;tdata[i*4+2]=clamp(Math.abs(v[i])*22+Math.max(0,h[i]-2.4)*30,0,255);tdata[i*4+3]=255}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,1,0,gl.RGBA,gl.UNSIGNED_BYTE,tdata);const q=glc.width/W,s=S*q;
  gl.uniform2f(U.R,glc.width,glc.height);gl.uniform2f(U.C,cam.x-sx/S,cam.y-below+sy/S);gl.uniform1f(U.S,s);gl.uniform1f(U.T,T%1000);gl.uniform2f(U.M,moon.x,moon.y);gl.uniform1f(U.P,moon.p);gl.uniform1f(U.MR,moon.r);gl.uniform1f(U.V,moon.vis*(night&&night.fade&&mode==='play'?lerp(1,.75,clamp(boat.x/night.len,0,1)):1));gl.uniform1f(U.AU,pal.aur);gl.uniform1f(U.DW,pal.dawn);gl.uniform1f(U.SU,clamp(sup,0,1));gl.uniform1f(U.OX,ox);
  for(const[a,b]of[['cT','top'],['cL','low'],['cS','sea'],['cD','deep'],['cM','moon']])gl.uniform3fv(U[a],pc[b]);gl.drawArrays(gl.TRIANGLES,0,3)}
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,Hh);
 if(!gl){const q=g.createLinearGradient(0,0,0,Hh);q.addColorStop(0,pal.top);q.addColorStop(.6,pal.low);g.fillStyle=q;g.fillRect(0,0,W,Hh);g.fillStyle=pal.moon;g.beginPath();g.arc(X(moon.x),Y(moon.y),moon.r*S,0,TAU);g.fill();seaPath();const z=g.createLinearGradient(0,Y(3),0,Hh);z.addColorStop(0,pal.sea);z.addColorStop(1,pal.deep);g.fillStyle=z;g.fill()}
 g.translate(sx,sy);const vis=(x,m=5)=>x>cam.x-m&&x<cam.x+VW+m;
 const rk=pc.rock,lite=mixc(rk,pc.moon,.6),dark=mixc(rk,pc.deep,.55);
 // bridge legs, behind
 for(const a of L.a)if(vis(a.x,6)){g.fillStyle=css(mixc(dark,pc.sea,.18));for(const s of[-1,1]){const cx=a.x+s*a.w*.62;g.beginPath();g.moveTo(X(cx-.7),Y((a.b+a.t)/2));g.quadraticCurveTo(X(cx-.35),Y(a.b-1.5),X(cx-1),Y(-9));g.lineTo(X(cx+1),Y(-9));g.quadraticCurveTo(X(cx+.35),Y(a.b-1.5),X(cx+.7),Y((a.b+a.t)/2));g.fill()}}
 for(const w of L.w)if(vis(w.x)){const y=seaAt(w.x);for(let i=0;i<9;i++){const r=(1.75-i*.17),yy=y-.05-i*.62;g.strokeStyle=css(mixc(pc.sea,pc.moon,.6),.55-i*.045);g.lineWidth=S*.07;g.beginPath();g.ellipse(X(w.x+Math.sin(T*2-i*.5)*.14*i*.3),Y(yy),r*S,r*S*.24,0,w.spin+i*.8,w.spin+i*.8+4.3);g.stroke()}}
 for(const w of L.W)whaleArt(w);
 lighthouse();
 // seabed and reefs, one skyline
 const pts=[];for(let x=cam.x-.6;x<cam.x+VW+.8;x+=.16)pts.push([x,floorAt(x)+(ns1(x*2.1)-.5)*.16]);
 g.beginPath();g.moveTo(-9,Hh+20);for(const p of pts)g.lineTo(X(p[0]),Y(p[1]));g.lineTo(W+20,Hh+20);g.closePath();let q=g.createLinearGradient(0,Y(3.5),0,Y(-8));q.addColorStop(0,css(mixc(rk,pc.moon,.22)));q.addColorStop(.35,css(rk));q.addColorStop(1,css(dark));g.fillStyle=q;g.fill();
 g.save();g.clip();for(let k=1;k<5;k++){g.strokeStyle=css(k%2?dark:lite,k%2?.45:.10);g.lineWidth=S*(k%2?.16:.09);g.beginPath();for(const p of pts)g.lineTo(X(p[0]),Y(p[1]-k*.62-ns1(p[0]*.9+k*7)*.5));g.stroke()}g.restore();
 g.lineWidth=Math.max(1.5,S*.075);g.lineCap='round';for(let i=2;i<pts.length;i+=2){const a=pts[i-2],b=pts[i],n=lightOn(b[0],b[1]),s=(b[1]-a[1])/(b[0]-a[0]),face=clamp((-(moon.x-b[0])*s+(moon.y-b[1]))/Math.hypot(1,s)/Math.hypot(moon.x-b[0],moon.y-b[1]),0,1);const al=face*n*1.6;if(al<.06)continue;g.strokeStyle=css(pc.moon,clamp(al,0,.9));g.beginPath();g.moveTo(X(a[0]),Y(a[1]));g.lineTo(X(pts[i-1][0]),Y(pts[i-1][1]));g.lineTo(X(b[0]),Y(b[1]));g.stroke()}
 // kelp
 for(let i=Math.floor(cam.x/1.3)-1;i<(cam.x+VW)/1.3+1;i++){const r=hash(i);if(r<.45)continue;const x=i*1.3+r,y=floorAt(x);if(y>-3.4)continue;const l=1+r*2;g.strokeStyle=css(mixc(pc.deep,mixc(pc.sea,[.3,.6,.35],.4),.55));g.lineWidth=S*.11;g.beginPath();g.moveTo(X(x),Y(y-.1));for(let k=1;k<=5;k++)g.lineTo(X(x+Math.sin(T*.9+i+k*.7)*.09*k),Y(y+l*k/5));g.stroke()}
 // bridges
 for(const a of L.a)if(vis(a.x,6)){blob(a);q=g.createLinearGradient(0,Y(a.t),0,Y(a.b));q.addColorStop(0,css(mixc(rk,pc.moon,.34)));q.addColorStop(.45,css(rk));q.addColorStop(1,css(dark));g.fillStyle=q;g.fill();g.save();g.clip();for(let k=0;k<4;k++){g.strokeStyle=css(dark,.6);g.lineWidth=S*.07;g.beginPath();const y=a.t-.7-k*.8;for(let x=-a.w;x<=a.w;x+=.4)g.lineTo(X(a.x+x),Y(y+ns1(x*1.1+k*5+a.x)*.45));g.stroke()}
   g.strokeStyle=css(pc.moon,clamp(lightOn(a.x,a.t)*1.4,.08,.85));g.lineWidth=S*.16;blob(a,-.05);const cy=(a.b+a.t)/2;g.beginPath();for(let x=-a.w*.97;x<=a.w*.97;x+=.2){const u=x/a.w;g.lineTo(X(a.x+x),Y(cy+(a.t-a.b)/2*Math.pow(1-u**4,.25)))}g.stroke();g.restore();
   g.strokeStyle=css(mixc(rk,[.35,.6,.4],.5));g.lineWidth=S*.05;for(let i=0;i<9;i++){const x=a.x+(i/8-.5)*a.w*1.5,l=.25+hash(i+a.x)*.6,yb=cy-(a.t-a.b)/2*.985;g.beginPath();g.moveTo(X(x),Y(yb+.1));g.quadraticCurveTo(X(x),Y(yb-l*.5),X(x+Math.sin(T+i)*.1),Y(yb-l));g.stroke()}}
 // gates and bells
 for(const d of L.g){if(vis(d.x)){const o=d.open*13;g.save();const x0=X(d.x-.5);q=g.createLinearGradient(x0,0,x0+S,0);q.addColorStop(0,css(lite));q.addColorStop(.3,css(mixc(rk,pc.moon,.2)));q.addColorStop(1,css(dark));g.fillStyle=q;g.beginPath();g.roundRect(x0,Y(8.2-o),S,Y(-8)-Y(8.2),S*.25);g.fill();g.strokeStyle=css(dark,.8);g.lineWidth=S*.06;for(let k=0;k<13;k++){g.beginPath();g.moveTo(x0,Y(7.2-o-k*1.2));g.lineTo(x0+S,Y(7.2-o-k*1.2));g.stroke()}g.fillStyle=d.rung?'#ffe39a':css(pc.moon,.55);STAR(X(d.x),Y(6.4-o),S*.27);g.fill();g.restore()}
  if(vis(d.bx)){const x=X(d.bx),y=Y(d.by),sw=d.rung?Math.sin(T*8)*.35*Math.exp(-d.open*1.2)+Math.sin(T)*.03:Math.sin(T)*.05;g.strokeStyle=css(mixc(rk,pc.moon,.25));g.lineWidth=S*.17;g.beginPath();g.moveTo(X(d.bx+1.1),Y(bed(d.bx)));g.lineTo(X(d.bx+1.1),Y(d.by+1.3));g.quadraticCurveTo(X(d.bx+1.05),Y(d.by+1.75),x,Y(d.by+1.55));g.stroke();if(!d.rung){glow(GW,x,y-S*.7,S*2.1,.35+.2*Math.sin(T*3));g.setLineDash([S*.18,S*.2]);g.strokeStyle='#ffdf9acc';g.lineWidth=2;g.beginPath();g.moveTo(x-S*1.5,y);g.lineTo(x+S*1.5,y);g.stroke();g.setLineDash([])}
   g.save();g.translate(x,Y(d.by+1.5));g.rotate(sw);q=g.createLinearGradient(-S*.6,0,S*.6,0);q.addColorStop(0,'#fff0b5');q.addColorStop(.35,'#e0a23c');q.addColorStop(1,'#7d4a1e');g.fillStyle=q;g.beginPath();g.moveTo(-S*.16,0);g.bezierCurveTo(-S*.52,S*.15,-S*.36,S*.9,-S*.68,S*1.2);g.lineTo(S*.68,S*1.2);g.bezierCurveTo(S*.36,S*.9,S*.52,S*.15,S*.16,0);g.fill();g.fillStyle='#7d4a1e';g.beginPath();g.arc(sw*S*.5,S*1.32,S*.15,0,TAU);g.fill();g.restore()}}
 for(const t of L.t)if(vis(t.x)){const x=t.x_||t.x,y=t.y,by=bed(t.x);g.strokeStyle=css(mixc(dark,pc.moon,.3));g.lineWidth=S*.09;g.setLineDash([S*.2,S*.1]);g.beginPath();g.moveTo(X(t.x),Y(by));g.quadraticCurveTo(X(t.x+(t.cap-y)*.3),Y((by+y)/2),X(x),Y(y));g.stroke();g.setLineDash([]);
   g.fillStyle='#2a1420';g.beginPath();for(let i=0;i<24;i++){const r=i%2?.44:.78,a=i/24*TAU+Math.sin(T*.6+t.x)*.3;g.lineTo(X(x+Math.cos(a)*r),Y(y+Math.sin(a)*r))}g.closePath();g.fill();q=g.createRadialGradient(X(x-.15),Y(y+.2),0,X(x),Y(y),S*.52);q.addColorStop(0,'#a53a45');q.addColorStop(1,'#3a1628');g.fillStyle=q;g.beginPath();g.arc(X(x),Y(y),S*.47,0,TAU);g.fill();glow(GC,X(x),Y(y),S*1.7,.5+.25*Math.sin(T*3+t.x));g.fillStyle='#ffd0b0';g.beginPath();g.arc(X(x),Y(y),S*.12,0,TAU);g.fill()}
 for(const c of L.c)if(vis(c.x)){const y=seaAt(c.x),a=Math.sin(T*1.4+c.x)*.12;g.save();g.translate(X(c.x),Y(y));g.rotate(a);g.fillStyle='#e2563f';g.beginPath();g.moveTo(-S*.5,S*.2);g.lineTo(S*.5,S*.2);g.lineTo(S*.2,-S*.9);g.lineTo(-S*.2,-S*.9);g.fill();g.fillStyle='#fbf3e2';g.fillRect(-S*.38,-S*.4,S*.76,S*.24);g.fillStyle=c.on?'#fff3c0':'#59607c';g.beginPath();g.arc(0,-S*1.05,S*.19,0,TAU);g.fill();g.restore();if(c.on)glow(GY,X(c.x),Y(y+1.05),S*2.4,.9)}
 if(mode!=='nights')boatArt(boat);
 // water veil over everything submerged
 seaPath();q=g.createLinearGradient(0,Y(4),0,Hh);q.addColorStop(0,css(pc.sea,.34));q.addColorStop(.5,css(mixc(pc.sea,pc.deep,.55),.46));q.addColorStop(1,css(pc.deep,.72));g.fillStyle=q;g.fill();
 g.lineWidth=Math.max(1.5,S*.07);g.lineJoin='round';for(let x=cam.x-.2;x<cam.x+VW;x+=.6){g.strokeStyle=css(mixc(pc.sea,pc.moon,.85),clamp(.3+moon.vis*Math.exp(-Math.abs(x-moon.x)*.3)*.7,0,1));g.beginPath();for(let k=0;k<=3;k++)g.lineTo(X(x+k*.2),Y(seaAt(x+k*.2)));g.stroke()}
 for(const d of L.d)if(!d.got&&vis(d.x,1)){const y=d.y+Math.sin(T*2+d.x)*.08;glow(GY,X(d.x),Y(y),S*.62,.75);g.fillStyle='#fffbe8';g.beginPath();g.arc(X(d.x),Y(y),S*.11,0,TAU);g.fill()}
 for(const s of L.s)if(!s.got&&vis(s.x,1)){const y=s.y+Math.sin(T*1.6+s.x)*.14,x=X(s.x);glow(GW,x,Y(y),S*2,.9);STAR(x,Y(y),S*.58,Math.sin(T+s.x)*.2);g.fillStyle='#ffd766';g.fill();g.lineJoin='round';g.strokeStyle='#fff6d6';g.lineWidth=S*.08;g.stroke()}
 // storm clouds
 for(const k of L.k)if(vis(k.x,6)){const y=k.y??9;for(let l=0;l<3;l++)for(let i=0;i<7;i++){const t=(i/6-.5)*2,r=(1.25-Math.abs(t)*.55-l*.12)*(1+.06*Math.sin(T*.8+i*2+l)),x=X(k.x+t*k.w*.82),yy=Y(y+(l-1)*.42+(hash(i+k.x0)-.5)*.5);g.fillStyle=css(mixc(mixc(pc.deep,[.12,.10,.18],.5),pc.moon,.05+l*.10+(k.c||0)*.13*l),.94);g.beginPath();g.ellipse(x,yy,r*S*1.15,r*S*.82,0,0,TAU);g.fill()}
   if(hash(Math.floor(T*3)+k.x0)>.93){g.strokeStyle='#fff7d8';g.lineWidth=2.5;g.beginPath();let lx=k.x,ly=y-1;for(let i=0;i<5;i++){g.lineTo(X(lx),Y(ly));lx+=(hash(i+Math.floor(T*3))-.5)*1;ly-=.55}g.stroke()}}
 for(const p of parts){g.globalAlpha=clamp(p.l/p.m,0,1);g.fillStyle=p.c;g.beginPath();g.arc(X(p.x),Y(p.y),p.r*S,0,TAU);g.fill()}g.globalAlpha=1;
 if(endless&&mode==='play'){const e=X(chase);if(e>-S*3){for(let l=0;l<3;l++){g.fillStyle=`rgba(3,2,12,${.4+l*.25})`;g.beginPath();g.moveTo(-S*2,-S);for(let y=-1;y<=VH+1;y+=.5)g.lineTo(e+S*(1.4-l*.8+Math.sin(y*1.1+T*(1.4+l*.5)+l*2)*.5+Math.sin(y*2.7-T*2)*.22),y*S);g.lineTo(-S*2,Hh+S);g.fill()}}}
 g.textAlign='center';for(const p of pops){g.globalAlpha=clamp(1.6-p.t,0,1);g.font=`700 ${Math.max(17,S*.56)}px Figtree,sans-serif`;g.lineWidth=4;g.strokeStyle='#0a1230cc';g.fillStyle='#ffedb8';const px=clamp(X(p.x),S*2,W-S*2),py=Y(p.y+p.t*1.1);g.strokeText(p.s,px,py);g.fillText(p.s,px,py)}g.globalAlpha=1;
 if(flash>0){g.fillStyle=`rgba(255,240,215,${flash*.7})`;g.fillRect(-50,-50,W+100,Hh+100)}
 if(deadT>0){g.fillStyle=`rgba(4,6,20,${clamp(1.5-deadT,0,1)})`;g.fillRect(-50,-50,W+100,Hh+100)}
}
const ns1=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hash(i),hash(i+1),u)};

/* ---------- Flow ---------- */
const SV='<svg viewBox="0 0 24 24"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.5l-6.3 3.6 1.5-7.1L1.8 9.2 9 8.4z"/></svg>',BT='<svg viewBox="0 0 26 22" fill="#f6f1e4"><path d="M12.500 1L6 12h6.500zM13.500 3v9h5z"/><path d="M1 10.500L6 20h14l5-9.500-6 3H7z"/></svg>';
$('hearts').innerHTML=BT.repeat(3);$('stars').innerHTML=SV.repeat(3);
const screens=['title','nights','story','pause','result','paywall'];const show=id=>{for(const s of screens)$(s).hidden=s!==id;$('hud').hidden=!(mode==='play'&&(!id||id==='pause'))};
const ring=()=>{$('ring').style.strokeDashoffset=207.3*(1-(sup>0?sup/5.5:charge/FULL));$('super').classList.toggle('full',charge>=FULL)};
function hud(){[...$('hearts').children].forEach((e,i)=>e.classList.toggle('off',i>=boat.hp));const n=L.s.filter(s=>s.got).length;[...$('stars').children].forEach((e,i)=>e.classList.toggle('on',i<n));$('stars').hidden=$('track').hidden=endless;$('dist').hidden=!endless;ring()}
function title(){mode='title';paused=false;endless=false;L=blank();L.isle=1e9;night=null;lv=0;setPal(0);swap=null;Object.assign(boat,{x:0,y:0,vx:0,vy:0,a:0,hp:3,inv:0,air:0,wet:1,sq:0,peak:0});cam.x=-VW*.4;cam.y=0;moon.ox=VW*.56;moon.tp=moon.p=.8;userMoved=0;deadT=0;sup=0;finished=false;parts.length=pops.length=0;
 const nx=Math.min(save.open,NIGHTS.length);$('play').textContent=save.open<=1?'Begin the first night':save.open>NIGHTS.length?'Sail again':'Night '+nx+': '+NIGHTS[nx-1].n;show('title')}
const say=(lines,then)=>{let i=0;const go=()=>{if(i>=lines.length){$('story').onclick=null;then();return}$('sText').textContent=lines[i++];$('story').hidden=true;void $('story').offsetWidth;show('story')};$('story').onclick=()=>{A.tone(293.7,{d:1.2,v:.05});go()};go()};
function begin(i){if(i>=PERIGEE_FREE_NIGHTS&&!perigeeUnlocked()){showPaywall('title');return}/* paywall gate: nights past the free three */
 A.start();load(i,false);mode='story';say([night.say],()=>{mode='play';show(null);hint(night.n,2)})}
function ocean(){if(!perigeeUnlocked()){showPaywall('title');return}/* paywall gate: the open ocean is part of the unlock */
 A.start();load(0,true);mode='play';show(null)}
function finish(){finished=true;endT=0;A.star();A.bell()}
function done(){const n=L.s.filter(s=>s.got).length;save.stars[lv]=Math.max(save.stars[lv]||0,n);save.open=Math.max(save.open,lv+2);keep();mode='over';const last=lv===NIGHTS.length-1;
 const res=()=>{$('rHead').textContent=last?'She made it home':'Night '+(lv+1)+' is safe';$('rstars').innerHTML=[0,1,2].map(i=>SV.replace('<svg',`<svg class="${i<n?'on':''}" style="animation-delay:${.25+i*.22}s"`)).join('');for(let i=0;i<n;i++)A.tone(587*Math.pow(1.26,i),{at:.3+i*.22,d:1.4,v:.1});
  $('rText').textContent=(n===3?'Every star found. ':3-n+(n===2?' star':' stars')+' still out there. ')+runDust+' of '+L.d.length+' lights gathered.';$('bNext').textContent=last?'Sail the open ocean':'Next night';$('bNext').onclick=()=>last?ocean():begin(lv+1);show('result')};
 last?say(EPILOGUE,res):res()}
function lost(){if(!endless){const c=boat.cp;Object.assign(boat,{x:c,y:seaAt(c),vx:0,vy:0,a:0,hp:3,inv:2,wet:1,air:0});cam.x=c-VW*.3;recentre(cam.x+VW/2);h.fill(0);v.fill(0);boat.y=0;moon.ox=VW*.3+1;moon.tp=.2;for(const w of L.W)if(w.x>c){w.t=-1;w.hit=w.sp=0}deadT=0;hud();return}
 mode='over';const m=Math.max(0,Math.round(boat.x*2)),rec=m>save.best;if(rec)save.best=m;keep();$('rHead').textContent=m+' m';$('rstars').innerHTML='';$('rText').textContent=(rec?'Your longest crossing yet. ':'Your longest crossing is '+save.best+' m. ')+runDust+' lights gathered. Best leap: '+save.leap+' m.';$('bNext').textContent='Sail again';$('bNext').onclick=ocean;show('result');deadT=0}
function nights(){$('grid').innerHTML=NIGHTS.map((n,i)=>{
 /* Paywall: a progress-open night past the free three stays tappable, but locked. */
 const pw=i>=PERIGEE_FREE_NIGHTS&&i<save.open&&!perigeeUnlocked();
 return `<button data-n="${i}"${pw?' data-lock="1" class="locked"':''} style="background:${PAL[n.p].card}" ${i>=save.open?'disabled':''}><span>${i+1}. ${n.n}</span>${pw?'<span class="lock">Locked · full game</span>':''}<span class="pips">${[0,1,2].map(k=>SV.replace('<svg',`<svg class="${k<(save.stars[i]||0)?'on':''}"`)).join('')}</span></button>`}).join('');show('nights')}
const pauseGame=()=>{if(mode==='play'&&!paused&&!finished){paused=true;show('pause')}};
$('play').onclick=()=>begin(save.open>NIGHTS.length?0:save.open-1);$('bNights').onclick=()=>{A.start();nights()};$('bOcean').onclick=ocean;$('grid').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){if(b.dataset.lock){showPaywall('nights');return}begin(+b.dataset.n)}};
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=title);$('bPause').onclick=pauseGame;$('bResume').onclick=()=>{paused=false;show(null)};$('bRestart').onclick=$('bAgain').onclick=()=>{paused=false;if(endless)ocean();else{load(lv,false);mode='play';show(null)}};
const sndT=()=>$('bSound').textContent='Sound: '+(save.snd?'on':'off');sndT();$('bSound').onclick=()=>{save.snd=save.snd?0:1;keep();sndT();A.mute()};$('super').onclick=supermoon;

/* ---------- Input: drag from anywhere, so a thumb never covers the moon ---------- */
const st=$('stage'),keys={};let pid=null,lx=0,ly=0;
st.addEventListener('pointerdown',e=>{A.start();userMoved=1;pid=e.pointerId;lx=e.clientX;ly=e.clientY;try{st.setPointerCapture(pid)}catch(_){}});
st.addEventListener('pointermove',e=>{if(paused)return;if(e.pointerType==='mouse'){userMoved=1;moon.ox=e.clientX/S;moon.tp=clamp((yTop-(VH-below-e.clientY/S))/(yTop-yLow),0,1);return}
 if(e.pointerId!==pid)return;moon.ox=clamp(moon.ox+(e.clientX-lx)/S*1.5,.9,VW-.9);moon.tp=clamp(moon.tp+(e.clientY-ly)/S*1.45/(yTop-yLow),0,1);lx=e.clientX;ly=e.clientY});
for(const n of['pointerup','pointercancel'])st.addEventListener(n,e=>{if(e.pointerId===pid)pid=null});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=1;if(k===' '&&mode==='play'){e.preventDefault();supermoon()}if(k==='escape'||k==='p'){if(paused)$('bResume').click();else pauseGame()}if((k==='enter'||k===' ')&&!$('story').hidden){e.preventDefault();$('story').click()}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseGame();A.c&&A.c.suspend()}else A.c&&A.c.resume()});document.addEventListener('contextmenu',e=>e.preventDefault());
const K=(a,b)=>(keys[a]||keys[b]?1:0);

/* ---------- Loop ---------- */
let last=0,acc=0,slowF=0,hudT=0;
function advance(dt){ // dt in seconds of real time
 moon.ox+=(K('arrowright','d')-K('arrowleft','a'))*dt*9;moon.tp=clamp(moon.tp+(K('arrowdown','s')-K('arrowup','w'))*dt*1.9,0,1);
 if(mode==='title'&&!userMoved){moon.tp=.86+.14*Math.sin(T*.8);moon.ox=VW*(.5+.1*Math.sin(T*.37))}
 const run=!paused;if(run){slow=Math.max(0,slow-dt);acc+=dt*(slow>0?.35:1);let n=0;while(acc>=1/120&&n++<8){step(1/120);acc-=1/120}if(n>=8)acc=0;
  for(let i=parts.length;i--;){const p=parts[i];p.l-=dt;if(p.l<=0){parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k){p.vx*=.95;p.vy*=.95}else p.vy-=G*dt}
  for(let i=pops.length;i--;)if((pops[i].t+=dt)>1.6)pops.splice(i,1);
  shake=Math.max(0,shake-dt*1.4);flash=Math.max(0,flash-dt*1.4);
  if(mode==='title'){cam.x+=(boat.x-VW*.5-cam.x)*dt*1.2}
  else{const lead=clamp(boat.vx*.12,-.6,.8);cam.x+=(boat.x+lead-VW*(VW>16?.36:.3)-cam.x)*Math.min(1,dt*4.5);cam.y+=(Math.max(0,boat.y-7.2)*.7-cam.y)*Math.min(1,dt*4)}
  if(mode==='play'){for(const q of L.h)if(!q.done&&boat.x>q.x&&hintT<=0){q.done=1;hint(q.s)}if(hintT>0&&(hintT-=dt)<=0)$('hint').classList.remove('on');
   if((hudT-=dt)<0){hudT=.1;if(endless)$('dist').textContent=Math.max(0,Math.round(boat.x*2))+' m';else $('track').firstElementChild.style.transform=`scaleX(${clamp(boat.x/night.len,0,1)})`;if(sup>0)ring()}
   if(deadT>0&&(deadT-=dt)<=0)lost();if(finished&&(endT+=dt)>2.8)done()}}
}
function frame(t){requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;const dt=clamp(raw,0,.05);advance(dt);draw(dt);A.tick(moon.p*moon.vis);
 if(raw<.2&&!document.hidden){slowF=raw>.024?slowF+1:Math.max(0,slowF-.5);if(slowF>40&&gq>.5){gq=Math.max(.5,gq*.78);slowF=0;resize()}}}
title();
const boot=()=>requestAnimationFrame(t=>{last=t;frame(t)});
if(location.hash==='#test')window.PG={sm:supermoon,boot,save,done,load,step,advance,draw,boat,moon,NIGHTS,get L(){return L},get mode(){return mode},set mode(m){mode=m},get finished(){return finished},get dead(){return deadT},cam,show,title,hint,begin,ocean,resize,set sup(v){sup=v},get VW(){return VW},seaAt};else boot();
}
