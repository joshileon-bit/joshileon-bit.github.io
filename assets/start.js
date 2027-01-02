/* Startseite. site.js ruft das nach dem Aufbau (und nach dem Passwort) einmal auf; API = Lizenz-Fenster der Seite */
window.LJDSTART=function(API){var $=function(x){return document.querySelector(x);},P='',H=document.documentElement,RUHE=matchMedia('(prefers-reduced-motion:reduce)').matches&&!/film=an/.test(location.search);
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function im(i,sz){var h=i[3]<i[4];return'<img src="'+E(i[1])+'" srcset="'+E(i[0])+(h?' 438w, ':' 700w, ')+E(i[1])+(h?' 875w, ':' 1400w, ')+E(i[2])+' '+i[3]+'w" sizes="'+sz+'" width="'+i[3]+'" height="'+i[4]+'" alt="" draggable="false">';}
function nr(i){var m=i[2].match(/_(\d+)\.\w+$/);return m?+m[1]:0;}
function projekt(k){return'/'+k+'/';}
function handy(){return innerWidth<769;}
// ---------- Zufall: jede Sorte wird gemischt und einmal ganz durchgespielt, erst dann neu ----------
function zug(n,l){var t=null;try{t=JSON.parse(localStorage.getItem('ljd-z-'+n));}catch(e){}if(!Array.isArray(t))t=[];t=t.filter(function(k){return l.indexOf(k)>=0;});var z=null;try{z=localStorage.getItem('ljd-l-'+n);}catch(e){}if(!t.length){t=l.slice();for(var i=t.length-1;i>0;i--){var j=Math.random()*(i+1)|0,h=t[i];t[i]=t[j];t[j]=h;}if(t.length>1&&t[0]===z)t.push(t.shift());}var k=t.shift();try{localStorage.setItem('ljd-z-'+n,JSON.stringify(t));localStorage.setItem('ljd-l-'+n,k);}catch(e){}return k;}
var PAR=new URLSearchParams(location.search),DK={},T=window.START;
Object.keys(T).forEach(function(k){var t=T[k],p=SITE.p[k];if(p)DK[k]={k:k,a:t[0],b:t[1],q:t[2],x:t[3],i:p.i.map(function(x){return[x[1],x[5]||x[0],x[0],x[2],x[3],{p:k,l:x[0],s:x[1],w:x[2],h:x[3],n:x[4],m:x[5]||x[0],id:x[6]}];})};});
function bild(p){var q=p.split('/'),o=DK[q[0]],n=-1;if(o)o.i.forEach(function(i,m){if(i[2].split('/').pop()===q[1])n=m;});return n<0?null:{i:o.i[n],o:o,n:n};}
// ---------- Was in der Mitte laufen kann: starke Aufträge und Themen ----------
var M={};STARK.forEach(function(k){var o=DK[k];if(o)M[k]={k:k,a:o.a,b:o.b,q:o.q,x:o.x,f:o.i.map(function(i,n){return{i:i,o:o,n:n};})};});
for(var mk in M)(function(m){m.g={n:m.a,it:m.f.map(function(b){return b.i[5];}),l:m.f.map(function(b){return function(s){return im(b.i,s);};}),nm:function(i){var b=m.f[i];return(m.th?b.o.a+', ':'')+'image '+(b.n+1);}};})(M[mk]);
var dia=DK.diary,DW=(window.REIHEN.filter(function(r){return r.t==='Diary';})[0]||{i:[]}).i,diaB=dia.i.filter(function(i){return DW.indexOf(+i[5].id.slice(4))>=0;}).sort(function(){return Math.random()-.5;}).slice(0,16);
var GB={n:'Edit Elke',l:[function(){return'<span class="ei">'+seite(0)+'</span>';}].concat(BUCHNR.map(function(_,k){return function(){return'<span class="dp">'+doppel(k)+'</span>';};})),nm:function(i){return i?'spread '+(BUCHNR[i-1]+1):'cover';}},GF=GB,
 GD={n:'Diary',it:diaB.map(function(i){return i[5];}),l:diaB.map(function(i){return function(s){return im(i,s);};}),nm:function(i){return'image '+nr(diaB[i]);}};
function mm(w){[].forEach.call((w||document).querySelectorAll('.dp,.ei'),function(e){e.style.setProperty('--mm',e.offsetWidth/(e.className==='dp'?340:170)+'px');});}
// ---------- Der Film: eine endlose Reihe, es gibt immer nur die sichtbaren Bilder ----------
var alle=[],laeuft=true;
function Film(el,F,o){var f=this;function W0(){return f.W||1;}f.el=el;f.F=F;f.x=0;f.v=0;f.da={};f.wind=null;f.hov=0;f.sicht=1;f.k=-1;f.o=o;alle.push(f);
 f.mass=function(){if(!el.clientWidth)return;var alt=f.B?f.B[Math.max(0,f.k)]:null,re=alt?(f.x-alt.x)/alt.w:0,r=parseFloat(getComputedStyle(el).getPropertyValue('--r')),h=el.clientHeight-2*r,x=0;f.W=el.clientWidth;f.tor=o.tor();f.B=F.map(function(b){var w=o.eins?f.W:Math.round(h*b.i[3]/b.i[4]),q={x:x,w:w};x+=w+(o.eins?40:handy()?8:12);return q;});f.L=x;if(alt)f.x=f.B[f.k].x+re*f.B[f.k].w;for(var n in f.da)f.da[n].remove();f.da={};f.mal();};
 f.mal=function(){var L=f.L,W=f.W,x=((f.x%L)+L)%L,neu={},tr=o.eins?(x+W/2)%L:x+2,k=f.k;
  for(var n=0;n<F.length;n++){var b=f.B[n];for(var m=-1;m<2;m++){var X=b.x-x+m*L+f.tor;if(X+b.w<-W*.35||X>W*1.7)continue;var id=n+'_'+m,e=f.da[id]||f.da[n+'_'+(m-1)]||f.da[n+'_'+(m+1)];if(e&&neu[e.id_])e=null;
    if(!e){e=document.createElement('div');e.className='fr';e.style.width=b.w+'px';e.innerHTML=o.html(F[n],b.w,el.clientHeight-2*parseFloat(getComputedStyle(el).getPropertyValue('--r')));e.n=n;el.appendChild(e);}
    e.id_=id;neu[id]=e;e.style.transform='translate3d('+X.toFixed(2)+'px,0,0)';if(!o.eins&&handy())e.lastChild.style.paddingLeft=Math.max(2,Math.min(8-X,b.w-100))+'px';}
   if(tr>=b.x-(o.eins?20:7)&&tr<b.x+b.w+(o.eins?20:8))k=n;}
  for(var i in f.da)if(!(neu[i]===f.da[i])&&Object.values(neu).indexOf(f.da[i])<0)f.da[i].remove();f.da=neu;if(k!==f.k){f.k=k;o.neu&&o.neu(F[k],k);}};
 f.fuell=function(N){f.ab();F=f.F=N;f.B=null;f.k=-1;f.x=0;f.v=0;f.wind=null;f.mass();};
 // spult zu Bild n; weite Wege sind schnell und leicht unscharf wie beim Vorspulen
 f.weiter=function(d,T){f.spul((f.wind?f.zn:f.k)+d,T);};
 f.spul=function(n,lang){n=f.zn=(n+F.length)%F.length;f.z=0;var x=((f.x%f.L)+f.L)%f.L,d=f.B[n].x-x;if(d>f.L/2)d-=f.L;if(d<-f.L/2)d+=f.L;f.alt=f.ab();f.x=x;f.v=0;if(RUHE&&!(o.eins&&Math.abs(d)<1.6*f.W)){f.x=f.B[n].x;f.mal();return;}if(o.eins&&Math.abs(d)<1.6*f.W){f.gleit(d,lang||620);return;}var a=Math.abs(d);f.wind={a:x,d:d,t:0,T:lang||(o.eins?Math.min(1100,520+a/W0()*120):Math.min(1900,420+Math.sqrt(a)*11))};el.classList.toggle('wi',a>3*f.W);};
 f.an=[];f.rest=0;
 f.ab=function(){var g=f.an[0],p=g&&g.playState==='running'?g.effect.getComputedTiming().progress:1,y=f.rest*(1-(p==null?1:p));f.an.forEach(function(q){q.cancel();});f.an=[];f.rest=0;return y;};
 f.gleit=function(d,T){var alt=f.alt||0,n=f.zn,lauf=f.gl=(f.gl||0)+1;f.alt=0;var vorher=f.k;f.x=f.B[n].x;f.mal();var es=[].slice.call(el.querySelectorAll('.fr')),ziel=es.filter(function(e){return e.n===n;})[0],im=ziel&&ziel.querySelector('img'),w=d+alt;
  if(RUHE){es.forEach(function(e){var neu=e.n===n,weg=e.n===vorher;if(neu||weg)f.an.push(e.animate(neu?[{opacity:0},{opacity:1}]:[{transform:'none',opacity:1},{transform:'none',opacity:0}],{duration:700,easing:'ease',fill:'backwards'}));});w=0;}else es.forEach(function(e){var m=e.style.transform;f.an.push(e.animate([{transform:'translateX('+w+'px) '+m},{transform:m}],{duration:T,easing:'cubic-bezier(.65,0,.2,1)',fill:'backwards'}));});f.rest=w;
  if(im&&im.decode&&!(im.complete&&im.naturalWidth)){f.an.forEach(function(q){q.pause();});var los=function(){if(lauf===f.gl)f.an.forEach(function(q){if(q.playState==='paused')q.play();});};im.decode().then(los,los);setTimeout(los,500);}};
 f.tick=function(dt,sc){if(f.wind){var w=f.wind;w.t+=dt*1000;var p=Math.min(1,w.t/w.T),e=p<.5?8*p*p*p*p:1-Math.pow(-2*p+2,4)/2;f.x=w.a+w.d*e;if(p>.75)el.classList.remove('wi');if(p>=1){f.wind=null;f.z=0;}f.mal();return;}
  if(f.zi)return;if(o.eins){if(laeuft&&!f.hov&&F.length>1&&(f.z=(f.z||0)+dt)>5)f.spul(f.k+1);return;}if(o.takt){if(st||f.hov||!laeuft||Math.abs(f.v)>5)f.z=0;else if(F.length>1&&(f.z=(f.z||0)+dt)>5){f.spul(f.k+1,1100);return;}}var ziel=laeuft&&!f.hov&&!o.takt?o.v*(handy()?.75:1):0;f.v+=(ziel-f.v)*Math.min(1,dt*3);var g=f.v*dt+(laeuft&&!o.takt?sc*.35:0);if(Math.abs(g)>.01){f.x+=g;f.mal();}};
 // ziehen mit Schwung
 var st=null;el.addEventListener('pointerdown',function(e){if(e.button)return;st={k:f.wind?f.zn:f.k,x:e.clientX,o:null,l:e.clientX,t:performance.now(),v:0,w:0,id:e.pointerId};});
 el.addEventListener('pointermove',function(e){if(!st)return;var d=e.clientX-st.x;if(!st.w&&Math.abs(d)>6){st.w=1;st.o=f.x-f.ab()+d;f.zi=1;f.wind=null;el.classList.remove('wi');el.setPointerCapture(st.id);el.classList.add('zi');}if(!st.w)return;var n=performance.now();st.v=.7*st.v+.3*(st.l-e.clientX)/Math.max(8,n-st.t)*1000;st.l=e.clientX;st.t=n;f.x=st.o-d;f.mal();});
 function los(){if(!st)return;if(st.w){f.v=performance.now()-st.t>90?0:Math.max(-3500,Math.min(3500,st.v));f.zi=0;el.classList.remove('zi');f.zog=performance.now();if(o.eins){var d=st.l-st.x;f.spul(st.k+(Math.abs(d)>40?d<0?1:-1:0));}}st=null;}
 el.addEventListener('pointerup',los);el.addEventListener('pointercancel',los);
 el.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')f.hov=1;});el.addEventListener('pointerleave',function(){f.hov=0;});
 el.addEventListener('focusin',function(){if(el.matches(':focus-visible')||el.querySelector(':focus-visible'))f.hov=1;});el.addEventListener('focusout',function(){f.hov=el.matches(':hover')?1:0;});
 el.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();if(o.eins){var n=performance.now();if(n-(f.rt||-999)>160)f.rs=0;f.rt=n;if(!f.rs&&Math.abs(e.deltaX)>6){f.rs=1;f.weiter(e.deltaX>0?1:-1);}return;}f.wind=null;el.classList.remove('wi');f.v=0;f.z=-3;f.x+=e.deltaX;f.mal();}},{passive:false});
 el.addEventListener('click',function(e){if(performance.now()-(f.zog||-999)<80)return;var t=e.target.closest('.fr');if(!t||(o.eins&&!e.target.closest('img,button')))return;o.klick(F[t.n],t,!!e.target.closest('[data-z]'),t.n);});
 el.addEventListener('keydown',function(e){if(e.target!==el)return;if(e.key===' ')halt();else if(e.key==='Enter')o.klick(F[f.k],el.querySelector('.fr'),false,f.k);else return;e.preventDefault();});
 if(window.IntersectionObserver)new IntersectionObserver(function(q){f.sicht=q[0].isIntersecting;}).observe(el);}
// ---------- Mitte ----------
var akt=null,sorte=null;
function rand(b,w,t,z){return'<div class="o"><span>'+t+'</span>'+(w>300?'<span>'+z+'A</span>':'')+'</div>'+im(b.i,Math.round(w)+'px')+'<div class="u"><span>'+z+'</span><button data-z>License</button></div>';}
// Mitte: Filmstreifen, links steht immer ein ganzes Bild, rechts daneben geht es weiter
function einzeln(b,w,h){var i=b.i,q=Math.min(w,h*i[3]/i[4]);return im(i,Math.round(q)+'px').replace('<img ','<img style="width:'+q.toFixed(1)+'px" ');}
var f1=new Film($('#f1'),[],{eins:1,v:0,tor:function(){return 0;},html:einzeln,neu:function(b,k){stand(k);},klick:function(b,e,z,n){z?lizenz(akt.g,n):gross(akt.g,n,e);}});
function leiste(liz){return'<div class="lei"><span class="za"></span><button class="pf1" data-w="-1" aria-label="Previous image">←</button><button class="pf1" data-w="1" aria-label="Next image">→</button><span class="re1"><button data-v>Full screen</button><button data-z>License</button></span></div>';}
$('#neu').innerHTML=leiste()+'<div class="wx"></div>';
function stand(k){if(akt)$('#neu .za').textContent=(k+1)+' / '+akt.f.length;}
function zeig(k){akt=M[k];sorte=akt.th?'t':'c';
 $('.wx').innerHTML='<h2 class="ti0">'+E(akt.a)+'<span class="g">'+E(akt.b)+'</span></h2>'+(akt.th?'<p class="an1">Selection of '+akt.f.length+' images from the archive</p><p class="kt">Now: <a class="aus1" href="#"></a></p>':'<p class="an1">'+(k===STARK[0]?'Newest commission':'Commission')+', '+E(akt.q)+'</p><p class="kt">'+E(akt.x)+'</p>')+'<div class="kn2">'+(akt.th?'<button class="kn" data-ar="'+E(akt.a)+'">All '+akt.zahl+' images on '+E(akt.a.toLowerCase())+'</button>':'<a class="kn" href="'+projekt(k)+'">View project</a>')+'<a class="kn" href="/commissions/">All commissions</a><button class="kn" data-n>Another one</button></div>';
 [].forEach.call(document.querySelectorAll('.wahl button'),function(e){e.setAttribute('aria-pressed',e.dataset.t===(akt.th?k:''));});
 f1.fuell(akt.f);}
function naechste(){zeig(zug('c',STARK.filter(function(k){return M[k];})));}
function wechsel(f){if(RUHE)return f();$('#f1').classList.add('weg');$('.wx').classList.add('aus');setTimeout(function(){f();$('#f1').classList.remove('weg');$('.wx').classList.remove('aus');},240);}
function halt(){laeuft=!laeuft;$('#hal').textContent=laeuft?'Stop':'Run';}
$('#neu').onclick=function(e){var t=e.target.closest('button');if(!t)return;var d=t.dataset;if('z'in d)return lizenz(akt.g,f1.k);if(d.ar)API.archiv({Topic:d.ar},t);else if(d.w)f1.weiter(+d.w);else if(t.id==='hal')halt();else if('n'in d)wechsel(function(){naechste();});else if(d.g)f1.spul(+d.g);else if('v'in d)gross(akt.g,f1.k);else if('t'in d)wechsel(function(){d.t?zeig(d.t):naechste('c');});};
// ---------- Featured: das Buch rückt Bild für Bild nach links ----------
var fi=0,fz=0,fb=0;var R={'edit-elke':{g:GB,a:'Edit Elke',b:'Photographs by Elke Wick and family',q:'book dummy 2022',x:'Shortly after my grandma died, I found a photograph in one of her boxes: a selfie, taken with an analogue camera. That was when I knew that my grandma was a photographer.',l:'<a class="kn" href="/edit-elke/">View book</a>'}};
RECHTS.forEach(function(k){var o=DK[k];if(R[k]||!o||!o.i.length)return;R[k]={a:o.a,b:o.b,q:o.q||'Project',x:o.x,l:'<a class="kn" href="'+projekt(k)+'">View project</a>',g:{n:o.a,it:o.i.map(function(i){return i[5];}),l:o.i.map(function(i){return function(s){return im(i,s||'(max-width:768px) 100vw, 30vw');};}),nm:function(i){return'image '+(i+1);}}};});
VIDEOS.forEach(function(v,n){R['video-'+n]={a:v.a,b:v.b||'',q:v.q||'Video',x:v.x||'',l:'',video:1,g:{n:v.a,l:[function(){return'<video src="'+v.v+'"'+(v.p?' poster="'+v.p+'"':'')+' controls playsinline muted loop></video>';}],nm:function(){return'video';}}};});
var rk=PAR.get('rechts');function spalte(ID,vor){var GF,RE,fi=0,fz=0,fb=0;function rechts(k){RE=R[k];GF=RE.g;fi=fb=0;fz=ID==='#bue'?-3.75:-1.25;
$(ID).innerHTML='<div class="bx'+(GF===GB?'':' fo')+'">'+(GF.l.length>1?'<button class="k l" aria-label="Previous"></button><button class="k r" aria-label="Next"></button>':'<i class="k"></i>')+'</div><div class="lei"><span class="za"></span>'+(GF.l.length>1?'<button class="pf1" data-w="-1" aria-label="Previous">←</button><button class="pf1" data-w="1" aria-label="Next">→</button>':'')+'<span class="re1"><button data-v>Full screen</button><button data-z>License</button></span></div><h2 class="ti0">'+E(RE.a)+'<span class="g">'+E(RE.b)+'</span></h2><p class="an1">Featured, '+E(RE.q)+'</p><p class="kt">'+E(RE.x)+'</p><div class="kn2">'+RE.l+(GF===GB?'<a class="kn" href="/books/">All books</a>':'<a class="kn" href="/projects/">All projects</a>')+'</div>';
buch(0);(function(){var b=$(ID+' .bx'),x0=null,w=0;b.onclick=function(e){if(w||GF.l.length<2)return;buch(e.target.classList.contains('l')?-1:1,1);};b.onpointerenter=function(){fb=1;};var wr=-999,wg=0;b.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)||GF.l.length<2)return;e.preventDefault();var n=performance.now();if(n-wr>160)wg=0;wr=n;if(!wg&&Math.abs(e.deltaX)>6){wg=1;buch(e.deltaX>0?1:-1,1);}},{passive:false});b.onpointerleave=function(){fb=0;};
 b.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});b.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40&&GF.l.length>1){w=1;setTimeout(function(){w=0;},350);buch(d<0?1:-1,1);}},{passive:true});
 $(ID+' .lei').onclick=function(e){var t=e.target.closest('button');if(!t)return;if(t.dataset.w)buch(+t.dataset.w,1);else if('v'in t.dataset)gross(GF,fi);else if('z'in t.dataset)lizenz(GF,fi);};})();}
var zi=0,bt=0,vr={};function hol(i){var q=vr[i];if(!q){q=vr[i]=document.createElement('div');q.className='rol';q.innerHTML=GF.l[i]();}return q;}
function fertig(q){return Promise.all([].map.call(q.querySelectorAll('img'),function(m){return m.decode?m.decode().catch(function(){}):0;}));}
function buch(d,hand){var N=GF.l.length;if(!d){zi=fi;vr={};buch0(0,hand,hol(fi));}else{zi=(zi+d+N)%N;fz=0;var k=++bt,q=hol(zi),los=function(){if(k!==bt)return;bt++;var w=zi-fi;buch0(w,hand,q,d);};Promise.race([fertig(q),new Promise(function(r){setTimeout(r,500);})]).then(los);}
 if(N>1)setTimeout(function(){var n=(zi+1)%N;for(var i in vr)if(+i!==n&&+i!==zi&&+i!==fi)delete vr[i];fertig(hol(n));},d?900:300);}
function buch0(w,hand,n,d){var b=$(ID+' .bx'),alt=b.querySelector('.rol:last-of-type');fi=(fi+w+GF.l.length)%GF.l.length;n.getAnimations().forEach(function(x){x.cancel();});b.insertBefore(n,b.querySelector('.k'));mm(n);$(ID+' .za').textContent=(fi+1)+' / '+GF.l.length;if(hand)fz=0;
 [].forEach.call(b.querySelectorAll('.rol'),function(a){if(a===n)return;if(!d)return a.remove();var x=a.animate(RUHE?[{opacity:1},{opacity:0}]:[{transform:'none'},{transform:'translateX('+(d>0?-105:105)+'%)'}],{duration:RUHE?700:620,easing:RUHE?'ease':'cubic-bezier(.65,0,.2,1)',fill:'forwards'});x.onfinish=function(){a.remove();};setTimeout(function(){a.remove();},900);});
 if(d)n.animate(RUHE?[{opacity:0},{opacity:1}]:[{transform:'translateX('+(d>0?105:-105)+'%)'},{transform:'none'}],{duration:RUHE?700:620,easing:RUHE?'ease':'cubic-bezier(.65,0,.2,1)'});}
rechts(vor);return{b:$(ID),bx:function(){return $(ID+' .bx');},vor:function(d){if(GF.l.length>1)buch(d,1);},auf:function(A,n){if(A!==GF)return 0;if(n!==zi)buch(n-zi,1);return 1;},re:function(){return RE;},takt:function(dt){if(!$(ID).offsetWidth||fb||GF.l.length<2||(fz+=dt)<5)return;fz=0;var r=$(ID+' .bx').getBoundingClientRect();if(r.height&&r.bottom>0&&r.top<innerHeight)buch(1);}};}
var OHNE=Object.keys(R).filter(function(k){return k!=='edit-elke';}),SPA=[spalte('#fea',OHNE.indexOf(rk)>=0?rk:zug('p',OHNE)),spalte('#bue','edit-elke')];
// ---------- Diary ----------
var f2=new Film($('#f2'),diaB.map(function(i,n){return{i:i,n:n};}),{eins:1,v:0,tor:function(){return 0;},html:einzeln,neu:function(b,k){var z=$('#dia .za');if(z)z.textContent=(k+1)+' / '+diaB.length;},klick:function(b,e){gross(GD,b.n,e);}});
$('#dia').innerHTML=leiste()+'<h2 class="ti0">Diary<span class="g">2019, ongoing</span></h2><p class="an1">Selection of '+diaB.length+' from '+dia.i.length+' images</p><p class="kt">I continuously document the world as I immediately experience it—from people and fleeting everyday encounters to subtle shifts in light, space, and color composition.</p><div class="kn2"><a class="kn" href="/diary/">All '+dia.i.length+' images</a></div>';
$('#dia').onclick=function(e){var t=e.target.closest('button');if(!t)return;var d=t.dataset;if(d.w)f2.weiter(+d.w);else if('v'in d)gross(GD,f2.k);else if('z'in d)lizenz(GD,f2.k);};

// ---------- Große Diashow ganz oben: Reihen aus reihen.json, jede Reihe wird bei jedem Besuch neu gemischt ----------
var NR={};Object.keys(SITE.p).forEach(function(k){SITE.p[k].i.forEach(function(x){if(x[6])NR[x[6]]={p:k,x:x};});});
function misch(l){l=l.slice();for(var i=l.length-1;i>0;i--){var j=Math.random()*(i+1)|0,h=l[i];l[i]=l[j];l[j]=h;}return l;}
// Handy: Bild füllt alles, passend hoch oder quer. Computer: ganzes Bild mit Rand, alle Formate
function voll(){return matchMedia('(max-width:768px),(max-height:520px)').matches;}function hochk(){return voll()?innerHeight>innerWidth?'h':'q':'a';}
var BH=hochk();function reihen(){return window.REIHEN.map(function(r){var b=misch(r.i.map(function(n){return NR['LJD-'+n];}).filter(function(q){return q&&(BH==='a'||(BH==='h'?q.x[2]<q.x[3]:q.x[2]>q.x[3]));}));return{t:r.t,b:b,g:{n:r.t,it:b.map(function(q){var x=q.x;return{p:q.p,l:x[0],s:x[1],w:x[2],h:x[3],n:x[4],m:x[5]||x[0],id:x[6],a:x[7]};}),l:b.map(function(q){return function(){return gbild(q.x,'100vw',1);};}),nm:function(i){return'image '+(i+1);}}};}).filter(function(r){return r.b.length;});}
var BU=reihen();
// Kommt man über das kleine Bild zurück, steht genau dieses Bild groß da
try{var ZK=sessionStorage.getItem('ljd-zk');sessionStorage.removeItem('ljd-zk');if(ZK)BU.some(function(r){var i=r.b.findIndex(function(q){return q.x[6]===ZK;});if(i>0)[r.b,r.g.it,r.g.l].forEach(function(l){l.unshift(l.splice(i,1)[0]);});return i>=0;});}catch(e){}
function gbild(x,sz,gr){var m=Math.round(x[2]*Math.min(1,(x[7]?1200:1400)/Math.max(x[2],x[3])));return'<img src="'+E(x[5]||x[0])+'"'+(x[5]?' srcset="'+E(x[5])+' '+m+'w, '+E(x[0])+' '+x[2]+'w" sizes="'+sz+'"':'')+' width="'+x[2]+'" height="'+x[3]+'" alt="" draggable="false">';}
if(matchMedia('(max-width:768px)').matches)$('#st').prepend($('.pw'));   // Handy: Porträt zuerst, randlos
if($('.s1 .i4')&&$('#foot'))$('.s1 .i4').appendChild($('#foot'));   // Fußzeile nur im aufgeklappten Info
var ZB=$('#zbild');ZB.onclick=function(){klapp('zu',KP[0]);reiter();};
var br=0,bi=0,bz=0,bn=0,TAKT=5;
function btitel(k){var p=SITE.p[k],o=DK[k];return{a:o?o.a:p.t,q:o&&o.q?o.q:[p.m,p.y].filter(Boolean).join(', ').replace('ONGOING','ongoing')};}
$('#bu').innerHTML='<form class="hs" role="search"><input type="search" enterkeyhint="search" placeholder="Search and license images" aria-label="Search archive" autocomplete="off"><button type="button">'+Object.keys(NR).length+' images</button></form>'
 +'<div class="bb" id="bb" tabindex="0" role="region" aria-label="Large slideshow. Arrow keys change the image, space stops it."><button class="k l" tabindex="-1" aria-label="Previous image"></button><button class="k r" tabindex="-1" aria-label="Next image"></button></div>'
 +'<div class="lei"><span class="za"></span><button class="pf1" data-w="-1" aria-label="Previous image">←</button><button class="pf1" data-w="1" aria-label="Next image">→</button><button id="hal">Stop</button><a class="bt" href="#"></a><button class="anz" data-a>'+Object.keys(NR).length+' images</button><span class="re1"><button data-sh>Shuffle</button><button data-v aria-label="Full screen">Full<span> screen</span></button><button data-z>License</button></span></div>'
 ;
var BE={b:$('#bb'),t:$('#bu .bt'),z:$('#bu .za')};
function bsize(x){var W=BE.b.clientWidth||innerWidth,Hh=BE.b.clientHeight||innerHeight;return Math.round(Math[voll()?'max':'min'](W,Hh*x[2]/x[3]))+'px';}
function bzeig(r,i,schnell){br=r;var R0=BU[r],N=R0.b.length;bi=(i+N)%N;bz=0;var q=R0.b[bi],n=++bn,e=document.createElement('div'),t=btitel(q.p);e.className='bl1';e.innerHTML=gbild(q.x,bsize(q.x));var im0=e.firstChild;ZB.innerHTML='<img src="'+E(q.x[1])+'" alt="">';try{sessionStorage.setItem('ljd-zb',JSON.stringify([q.x[1],q.x[6]]));}catch(x){}
 BE.z.textContent=(bi+1)+' / '+N;BE.t.href=projekt(q.p);BE.t.innerHTML=E(t.a)+(t.q?'<span class="g">, '+E(t.q)+'</span>':'');
 var drin=0;function rein(){if(n!==bn||drin)return;drin=1;var alt=[].slice.call(BE.b.querySelectorAll('.bl1'));BE.b.insertBefore(e,BE.b.firstChild);bz=0;var T=schnell?260:900;
  if(T){e.animate([{opacity:0},{opacity:1}],{duration:T,easing:'ease'});alt.forEach(function(a){a.animate([{opacity:getComputedStyle(a).opacity},{opacity:0}],{duration:T,easing:'ease',fill:'forwards'});});}
  setTimeout(function(){alt.forEach(function(a){a.remove();});},T);
  var w=R0.b[(bi+1)%N].x,p=new Image();p.sizes=bsize(w);if(w[5])p.srcset=/srcset="([^"]*)"/.exec(gbild(w,''))[1].replace(/&amp;/g,'&');p.src=w[5]||w[0];if(p.decode)p.decode().catch(function(){});BE.v=p;}
 (im0.decode?im0.decode():Promise.resolve()).then(rein,rein);setTimeout(rein,1200);}
// weitergehen macht das Bild noch größer, Reihen und Reiter werden zum Stern; der Stern holt sie zurück
var BO=$('#bu'),ST=$('#st'),pk=null;
function bw1(d,s){var n=bi+d,N=BU[br].b.length;if(n>=N)bzeig((br+1)%BU.length,0,s);else if(n<0){var v=(br-1+BU.length)%BU.length;bzeig(v,BU[v].b.length-1,s);}else bzeig(br,n,s);}
function btick(dt){if(laeuft){bz+=dt;if(bz>TAKT)bw1(1);}}
var bzog=0;$('#bu').addEventListener('click',function(e){var t=e.target.closest('button');if(!t||performance.now()-bzog<350)return;var d=t.dataset,g=BU[br].g;
 if(t.classList.contains('k'))bw1(pk&&Math.hypot(e.clientX-pk.x,e.clientY-pk.y)<12?pk.d:t.classList.contains('l')?-1:1,1);else if(d.w){pk=e.detail?{x:e.clientX,y:e.clientY,d:+d.w}:null;bw1(+d.w,1);}else if('sh'in d){var r=(br+1+(Math.random()*(BU.length-1)|0))%BU.length;bzeig(r,Math.random()*BU[r].b.length|0,1);}else if(t.id==='hal'){halt();if(laeuft)bw1(1);}else if('v'in d)gross(g,bi,BE.b.querySelector('.bl1'));else if('z'in d)lizenz(g,bi);else if('a'in d||t.form)API.archiv({},t);});
$('#bu form').addEventListener('submit',function(e){e.preventDefault();var i=this.querySelector('input'),q=i.value.trim();i.value='';i.blur();q?API.suche(q,i):API.archiv({},i);});
(function(){var b=BE.b,x0=null,y0=0,wr=-999,wg=0;
 b.addEventListener('touchstart',function(e){x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY;},{passive:true});b.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40&&Math.abs(d)>Math.abs(e.changedTouches[0].clientY-y0)){bzog=performance.now();bw1(d<0?1:-1,1);}x0=null;},{passive:true});
 b.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();var n=performance.now();if(n-wr>160)wg=0;wr=n;if(!wg&&Math.abs(e.deltaX)>6){wg=1;bw1(e.deltaX>0?1:-1,1);}},{passive:false});
 b.addEventListener('keydown',function(e){if(e.target===b&&e.key===' '){e.preventDefault();halt();}});})();
// ---------- Reiter: ein Klick klappt alle auf und nimmt das große Bild weg, der nächste holt es zurück ----------
var HT=document.documentElement;HT.classList.add('buhne');
addEventListener('resize',function(){if(hochk()===BH)return;BH=hochk();BU=reihen();bzeig(0,0,1);});
var KI=$('#st .kino'),KP=[].slice.call(KI.querySelectorAll('.kpf'));
function klapp(z,b){z=z&&z!=='zu'&&z!=='0'?'alle':'';var y=b&&b.getBoundingClientRect().top,war=ST.classList.contains('offen'),auf=z==='alle';ST.classList.toggle('offen',auf);HT.classList.toggle('buhne',!auf);KI.dataset.z=z;KP.forEach(function(k){k.setAttribute('aria-expanded',auf);});try{history.replaceState(Object.assign({},history.state,{z:z}),'');}catch(e){}
 messen();setz();if(!b)return;if(!b.offsetWidth)b=KP[0];
 // ohne großes Bild rutschen die Reiter nach oben, mit großem Bild wieder nach unten
 if(war===auf)window.scrollBy({top:b.getBoundingClientRect().top-y,behavior:'instant'});
 else window.scrollTo({top:auf&&b!==KP[0]?Math.max(0,b.getBoundingClientRect().top+scrollY-(handy()?56:84)):0,behavior:'instant'});
 sy=scrollY;var dy=Math.max(-innerHeight,Math.min(innerHeight,y-b.getBoundingClientRect().top)),K='cubic-bezier(.2,.8,.2,1)';
 if(!RUHE&&Math.abs(dy)>2)KI.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:620,easing:K});
 if(war&&!auf)BO.animate([{opacity:0},{opacity:1}],{duration:700,easing:'ease'});
 [].forEach.call(KI.querySelectorAll('.in'),function(e,i){if(e.offsetWidth)e.animate([{opacity:0},{opacity:1}],{duration:520,delay:i*70,easing:'ease',fill:'backwards'});});}
function reiter(){var auf=KI.dataset.z==='alle';KP.forEach(function(k){k.setAttribute('aria-expanded',auf);});}
KI.addEventListener('click',function(e){var b=e.target.closest('.kpf');if(!b)return;var s=b.dataset.s,z=KI.dataset.z;
 klapp(z==='alle'?'zu':'alle',b);reiter();});
// ---------- Vollbild: das Bild wächst aus dem Film heraus ----------
var A=null,ai=0,zurueck=null;function hinten(z){['#st','#top','#foot'].forEach(function(s){var e=$(s);if(e)e.inert=!!z;});H.style.overflow=z?'hidden':'';}
function zu(){return!$('#licp.on');}
function gmale(){$('#gb').innerHTML=A.l[ai]('100vw');$('#gc').textContent=A.n;$('#gn').textContent=(ai+1)+' / '+A.l.length;mm($('#gb'));}
function gross(g,i,e){A=g;ai=i;var q=e&&e.querySelector('img'),r=q&&q.getBoundingClientRect();zurueck=document.activeElement;$('#gross').show();hinten(1);gmale();var z=$('#gb').firstElementChild;if(r&&z&&!RUHE){var t=z.getBoundingClientRect();if(t.width)z.animate([{transform:'translate('+(r.left+r.width/2-t.left-t.width/2)+'px,'+(r.top+r.height/2-t.top-t.height/2)+'px) scale('+r.width/t.width+')'},{transform:'none'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'});}}
function gw(d){ai=(ai+d+A.l.length)%A.l.length;gmale();$('#gb').firstElementChild.animate([{transform:RUHE?'none':'translateX('+d*60+'px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'ease-out'});}
$('#gross').addEventListener('close',function(){hinten(0);if(zurueck)zurueck.focus({preventScroll:true});if(A===BU[br].g){if(ai!==bi)bzeig(br,ai,1);}else if(akt&&A===akt.g)f1.spul(ai);else if(A===GD)f2.spul(ai);else SPA.some(function(s){return s.auf(A,ai);});;});
$('#gx').onclick=function(){$('#gross').close();};$('#gz').onclick=function(){lizenz(A,ai);};var gx=null,gg=0;$('.gp.l').onclick=function(){if(!gg)gw(-1);};$('.gp.r').onclick=function(){if(!gg)gw(1);};
$('#gross').addEventListener('touchstart',function(e){gx=e.touches.length===1?e.touches[0].clientX:null;},{passive:true});$('#gross').addEventListener('touchend',function(e){if(gx===null)return;var d=e.changedTouches[0].clientX-gx;if(Math.abs(d)>40){gg=1;setTimeout(function(){gg=0;},350);gw(d<0?1:-1);}},{passive:true});
addEventListener('keydown',function(e){if(!$('#gross').open||!zu())return;if(e.key==='Escape'){e.preventDefault();$('#gross').close();}if(e.key==='ArrowRight')gw(1);if(e.key==='ArrowLeft')gw(-1);});
// Pfeiltasten ohne Anklicken: immer der Slider, auf dem die Maus gerade liegt (mit seinen Knöpfen), sonst der angeklickte, sonst der am besten sichtbare
var mx=-1,my=-1;['pointermove','pointerover','pointerdown'].forEach(function(n){addEventListener(n,function(e){if(e.pointerType==='mouse'){mx=e.clientX;my=e.clientY;}},{passive:true,capture:true});});
addEventListener('pointerdown',function(){H.classList.add('mausi');},true);addEventListener('keydown',function(e){if(e.key==='Tab')H.classList.remove('mausi');},true);
document.documentElement.addEventListener('mouseleave',function(){mx=my=-1;});
addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,a=document.activeElement;
 if(!d||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||$('#gross').open||!zu()||$('#sra.on,#lb.on,#ss,#fl'))return;
 var u=mx>=0?document.elementFromPoint(mx,my):null,l=[{e:BE.b,b:$('#bu'),w:function(){bw1(d,1);}},{e:$('#f1'),b:$('#neu'),w:function(){f1.weiter(d,420);}},{e:SPA[0].bx(),b:SPA[0].b,w:function(){SPA[0].vor(d);}},{e:SPA[1].bx(),b:SPA[1].b,w:function(){SPA[1].vor(d);}},{e:$('#f2'),b:$('#dia'),w:function(){f2.weiter(d,420);}}].filter(function(q){return q.e.offsetWidth;});
 function sicht(q){var r=q.e.getBoundingClientRect();return Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))/r.height;}
 var z=l.filter(function(q){return u&&(q.e.contains(u)||q.b.contains(u));})[0];
 if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)){if(!z||a.value)return;}else if(!z&&a&&a.id==='po')return;
 z=z||l.filter(function(q){return a&&(q.e.contains(a)||q.b.contains(a))&&sicht(q)>.2;})[0]||l.slice().sort(function(p,q){return sicht(q)-sicht(p);})[0];
 e.preventDefault();e.stopImmediatePropagation();z.w();},true);
// ---------- Lizenz: das Lizenz-Fenster der Seite; Buchseiten und Videos ohne Bildnummer laufen über eine kurze Anfrage ----------
function lizenz(g,i){if(g.it)API.lizenz([g.it[i]]);else API.frage(g.n+', '+g.nm(i));}
// Porträt verschieben und größer/kleiner ziehen
var po=$('#po'),pb=po.querySelector('img'),K='ljd-portrait',z={x:0,y:0,s:1};if(!pb.getAttribute('src'))po.classList.add('leer');
try{z=Object.assign(z,JSON.parse(localStorage.getItem(K)||'{}'));}catch(e){}
function setz(sp){if(!po.offsetWidth)return;var b=po.parentNode.getBoundingClientRect(),w=b.width;z.s=Math.max(.4,Math.min(z.s,Math.min(3,(H.clientWidth-16)/w)));var l=b.left+scrollX,o=b.top+scrollY;z.x=Math.max(-l+8,Math.min(z.x,H.clientWidth-l-w*z.s-8));z.y=Math.max(-o+72,Math.min(z.y,H.scrollHeight-o-w*1.25*z.s-48));po.style.transform='translate('+z.x+'px,'+z.y+'px)';po.style.width=z.s*100+'%';var weg=Math.abs(z.x)>1||Math.abs(z.y)>1||Math.abs(z.s-1)>.01;$('#zur').hidden=!weg;if(sp)try{weg?localStorage.setItem(K,JSON.stringify(z)):localStorage.removeItem(K);}catch(e){}}
var zi=null;po.addEventListener('pointerdown',function(e){var eck=e.target.className==='eck';if(e.button||(e.pointerType==='touch'&&!eck&&innerWidth<769&&0))return;zi={m:eck,x:e.clientX,y:e.clientY,z:Object.assign({},z),w:po.parentNode.clientWidth};po.setPointerCapture(e.pointerId);});
po.addEventListener('pointermove',function(e){if(!zi)return;var dx=e.clientX-zi.x,dy=e.clientY-zi.y;if(zi.m)z.s=zi.z.s+Math.max(dx,dy*.8)/zi.w;else{z.x=zi.z.x+dx;z.y=zi.z.y+dy;}setz();});
['pointerup','pointercancel'].forEach(function(t){po.addEventListener(t,function(){if(zi){zi=null;setz(1);}});});
po.addEventListener('keydown',function(e){var t={ArrowLeft:[-20,0,0],ArrowRight:[20,0,0],ArrowUp:[0,-20,0],ArrowDown:[0,20,0],'+':[0,0,.1],'=':[0,0,.1],'-':[0,0,-.1]}[e.key];if(!t)return;e.preventDefault();z.x+=t[0];z.y+=t[1];z.s+=t[2];setz(1);});
function zur(){z={x:0,y:0,s:1};setz(1);}$('#zur').onclick=zur;po.ondblclick=zur;setz();
// ---------- Start ----------
function messen(){H.style.setProperty('--ph',$('.pw').offsetHeight+'px');alle.forEach(function(f){f.mass();});mm();}if(!laeuft)$('#hal').textContent='Run';if(M[PAR.get('mitte')])zeig(PAR.get('mitte'));else naechste();messen();bzeig(0,0);
// mit „Zurück“ wieder so aufgeklappt wie vorher, beim normalen Laden nur Info
var nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if(PAR.get('auf')||(nav&&nav.type==='back_forward'&&history.state&&history.state.z))klapp(PAR.get('auf')||history.state.z);reiter();
var t0=0,sy=scrollY;function schritt(t){var dt=Math.max(0,Math.min(alle.some(function(f){return f.wind;})?.05:.3,(t-t0)/1000||0));t0=t;var sc=Math.max(-120,Math.min(120,scrollY-sy));sy=scrollY;if(!$('#gross').open&&zu()&&!$('#sra.on,#ss,#fl')){if(scrollY<BE.b.offsetHeight)btick(dt);alle.forEach(function(f){if((f.sicht||f.wind)&&f.B&&f.el.offsetWidth)f.tick(dt,sc);});if(laeuft)SPA.forEach(function(s){s.takt(dt);});}}function lauf(t){var weg=alle.some(function(f){return f.wind||f.zi||!f.o.eins;});if(weg||t-t0>140)schritt(t);window.FILMTEST||requestAnimationFrame(lauf);}requestAnimationFrame(lauf);
f2.z=-2.5;var bw=0;addEventListener('resize',function(){if(innerWidth===bw)return;bw=innerWidth;messen();setz();});bw=innerWidth;if(document.fonts)document.fonts.ready.then(messen);window.FILM={f1:f1,f2:f2,gross:gross,M:M,R:R,zeig:zeig,naechste:naechste,akt:function(){return akt;},rechts:function(){return SPA[0].re();},schritt:schritt};
};
