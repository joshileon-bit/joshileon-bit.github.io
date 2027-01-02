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
THEMEN=THEMEN.filter(function(t){return t.i.some(bild);});THEMEN.forEach(function(t){M[t.k]={k:t.k,a:t.t,b:t.b,zahl:t.n,th:1,f:t.i.map(bild).filter(Boolean)};});
for(var mk in M)(function(m){m.g={n:m.a,it:m.f.map(function(b){return b.i[5];}),l:m.f.map(function(b){return function(s){return im(b.i,s);};}),nm:function(i){var b=m.f[i];return(m.th?b.o.a+', ':'')+'image '+(b.n+1);}};})(M[mk]);
var dia=DK.diary,diaB=dia.i.slice().sort(function(a,b){return nr(b)-nr(a);}).slice(0,16);
var GB={n:'Edit Elke',l:[function(){return'<span class="ei">'+seite(0)+'</span>';}].concat(BUCHNR.map(function(_,k){return function(){return'<span class="dp">'+doppel(k)+'</span>';};})),nm:function(i){return i?'spread '+(BUCHNR[i-1]+1):'cover';}},GF=GB,
 GD={n:'Diary',it:diaB.map(function(i){return i[5];}),l:diaB.map(function(i){return function(s){return im(i,s);};}),nm:function(i){return'image '+nr(diaB[i]);}};
function mm(w){[].forEach.call((w||document).querySelectorAll('.dp,.ei'),function(e){e.style.setProperty('--mm',e.offsetWidth/(e.className==='dp'?340:170)+'px');});}
// ---------- Der Film: eine endlose Reihe, es gibt immer nur die sichtbaren Bilder ----------
var alle=[],laeuft=!RUHE;
function Film(el,F,o){var f=this;function W0(){return f.W||1;}f.el=el;f.F=F;f.x=0;f.v=0;f.da={};f.wind=null;f.hov=0;f.sicht=1;f.k=-1;f.o=o;alle.push(f);
 f.mass=function(){var alt=f.B?f.B[Math.max(0,f.k)]:null,re=alt?(f.x-alt.x)/alt.w:0,r=parseFloat(getComputedStyle(el).getPropertyValue('--r')),h=el.clientHeight-2*r,x=0;f.W=el.clientWidth;f.tor=o.tor();f.B=F.map(function(b){var w=o.eins?f.W:Math.round(h*b.i[3]/b.i[4]),q={x:x,w:w};x+=w+(o.eins?40:handy()?8:12);return q;});f.L=x;if(alt)f.x=f.B[f.k].x+re*f.B[f.k].w;for(var n in f.da)f.da[n].remove();f.da={};f.mal();};
 f.mal=function(){var L=f.L,W=f.W,x=((f.x%L)+L)%L,neu={},tr=o.eins?(x+W/2)%L:x+2,k=f.k;
  for(var n=0;n<F.length;n++){var b=f.B[n];for(var m=-1;m<2;m++){var X=b.x-x+m*L+f.tor;if(X+b.w<-W*.35||X>W*1.7)continue;var id=n+'_'+m,e=f.da[id]||f.da[n+'_'+(m-1)]||f.da[n+'_'+(m+1)];if(e&&neu[e.id_])e=null;
    if(!e){e=document.createElement('div');e.className='fr';e.style.width=b.w+'px';e.innerHTML=o.html(F[n],b.w,el.clientHeight-2*parseFloat(getComputedStyle(el).getPropertyValue('--r')));e.n=n;el.appendChild(e);}
    e.id_=id;neu[id]=e;e.style.transform='translate3d('+X.toFixed(2)+'px,0,0)';if(!o.eins&&handy())e.lastChild.style.paddingLeft=Math.max(2,Math.min(8-X,b.w-100))+'px';}
   if(tr>=b.x-(o.eins?20:7)&&tr<b.x+b.w+(o.eins?20:8))k=n;}
  for(var i in f.da)if(!(neu[i]===f.da[i])&&Object.values(neu).indexOf(f.da[i])<0)f.da[i].remove();f.da=neu;if(k!==f.k){f.k=k;o.neu&&o.neu(F[k],k);}};
 f.fuell=function(N){F=f.F=N;f.B=null;f.k=-1;f.x=0;f.v=0;f.wind=null;f.mass();};
 // spult zu Bild n; weite Wege sind schnell und leicht unscharf wie beim Vorspulen
 f.weiter=function(d,T){f.spul((f.wind?f.zn:f.k)+d,T);};
 f.spul=function(n,lang){n=f.zn=(n+F.length)%F.length;f.z=0;var x=((f.x%f.L)+f.L)%f.L,d=f.B[n].x-x;if(d>f.L/2)d-=f.L;if(d<-f.L/2)d+=f.L;f.x=x;f.v=0;if(RUHE){f.x=f.B[n].x;f.mal();return;}var a=Math.abs(d);f.wind={a:x,d:d,t:0,T:lang||(o.eins?Math.min(1100,520+a/W0()*120):Math.min(1900,420+Math.sqrt(a)*11))};el.classList.toggle('wi',a>3*f.W);};
 f.tick=function(dt,sc){if(f.wind){var w=f.wind;w.t+=dt*1000;var p=Math.min(1,w.t/w.T),e=p<.5?8*p*p*p*p:1-Math.pow(-2*p+2,4)/2;f.x=w.a+w.d*e;if(p>.75)el.classList.remove('wi');if(p>=1){f.wind=null;f.z=0;}f.mal();return;}
  if(f.zi)return;if(o.eins){if(laeuft&&!f.hov&&F.length>1&&(f.z=(f.z||0)+dt)>5)f.spul(f.k+1);return;}if(o.takt){if(st||f.hov||!laeuft||Math.abs(f.v)>5)f.z=0;else if(F.length>1&&(f.z=(f.z||0)+dt)>5){f.spul(f.k+1,1100);return;}}var ziel=laeuft&&!f.hov&&!o.takt?o.v*(handy()?.75:1):0;f.v+=(ziel-f.v)*Math.min(1,dt*3);var g=f.v*dt+(laeuft&&!o.takt?sc*.35:0);if(Math.abs(g)>.01){f.x+=g;f.mal();}};
 // ziehen mit Schwung
 var st=null;el.addEventListener('pointerdown',function(e){if(e.button)return;st={k:f.wind?f.zn:f.k,x:e.clientX,o:f.x,l:e.clientX,t:performance.now(),v:0,w:0,id:e.pointerId};});
 el.addEventListener('pointermove',function(e){if(!st)return;var d=e.clientX-st.x;if(!st.w&&Math.abs(d)>6){st.w=1;f.zi=1;f.wind=null;el.classList.remove('wi');el.setPointerCapture(st.id);el.classList.add('zi');}if(!st.w)return;var n=performance.now();st.v=.7*st.v+.3*(st.l-e.clientX)/Math.max(8,n-st.t)*1000;st.l=e.clientX;st.t=n;f.x=st.o-d;f.mal();});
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
function einzeln(b,w){return im(b.i,Math.round(w)+'px')+'<div class="u"><button data-z>License</button></div>';}
var f1=new Film($('#f1'),[],{takt:1,v:0,tor:function(){return handy()?16:0;},html:einzeln,neu:function(b,k){stand(k);},klick:function(b,e,z,n){z?lizenz(akt.g,n):gross(akt.g,n,e);}});
$('#neu').innerHTML='<div class="lei"><span class="za"></span><button class="pf1" data-w="-1" aria-label="Previous image">←</button><button class="pf1" data-w="1" aria-label="Next image">→</button><button id="hal" aria-pressed="false">Stop</button><span class="re1"><button data-v>Full screen</button><button data-n>Shuffle</button></span></div><div class="skala" role="group" aria-label="Images"></div><div class="wx" aria-live="off"></div><nav class="wahl" aria-label="Choose a topic"><span class="wt">Topics</span>'+THEMEN.concat([{k:'',t:'Latest commissions'}]).map(function(t){return'<button data-t="'+t.k+'">'+t.t+'</button>';}).join('')+'</nav>';
function stand(k){if(!akt)return;var b=akt.f[k];$('#neu .za').textContent=(k+1)+' / '+akt.f.length;[].forEach.call($('.skala').children,function(e,n){e.className=n===k?'an':'';});
 if(akt.th){var a=$('#neu .aus1');if(a&&a.dataset.k!==b.o.k){a.dataset.k=b.o.k;a.href=projekt(b.o.k);a.textContent=b.o.a+(b.o.b?', '+b.o.b:'');}}}
function zeig(k){akt=M[k];sorte=akt.th?'t':'c';
 $('.skala').innerHTML=akt.f.map(function(b,n){return'<button data-g="'+n+'" aria-label="Image '+(n+1)+'"></button>';}).join('');
 $('.wx').innerHTML='<h2 class="ti0">'+E(akt.a)+'<span class="g">'+E(akt.b)+'</span></h2>'+(akt.th?'<p class="an1">Selection of '+akt.f.length+' images from the archive</p><p class="kt">Now: <a class="aus1" href="#"></a></p>':'<p class="an1">'+(k===STARK[0]?'Newest commission':'Commission')+', '+E(akt.q)+'</p><p class="kt">'+E(akt.x)+'</p>')+'<div class="kn2">'+(akt.th?'<button class="kn" data-ar="'+E(akt.a)+'">All '+akt.zahl+' images on '+E(akt.a.toLowerCase())+'</button>':'<a class="kn" href="'+projekt(k)+'">View project</a>')+'<a class="kn" href="/commissions/">All commissions</a></div>';
 [].forEach.call(document.querySelectorAll('.wahl button'),function(e){e.setAttribute('aria-pressed',e.dataset.t===(akt.th?k:''));});
 f1.fuell(akt.f);}
function naechste(art){art=art||(sorte?(sorte==='c'?'t':'c'):(zug('art',['c','t'])));zeig(art==='c'?zug('c',STARK.filter(function(k){return M[k];})):zug('t',THEMEN.map(function(t){return t.k;})));}
function wechsel(f){if(RUHE)return f();$('#f1').classList.add('weg');$('.wx').classList.add('aus');setTimeout(function(){f();$('#f1').classList.remove('weg');$('.wx').classList.remove('aus');},240);}
function halt(){laeuft=!laeuft;if(laeuft)RUHE=false;$('#hal').textContent=laeuft?'Stop':'Run';$('#hal').setAttribute('aria-pressed',!laeuft);}
if(!laeuft)$('#hal').textContent='Run';
$('#neu').onclick=function(e){var t=e.target.closest('button');if(!t)return;var d=t.dataset;if(d.ar)API.archiv({Topic:d.ar},t);else if(d.w)f1.weiter(+d.w);else if(t.id==='hal')halt();else if('n'in d)wechsel(function(){naechste();});else if(d.g)f1.spul(+d.g);else if('v'in d)gross(akt.g,f1.k);else if('t'in d)wechsel(function(){d.t?zeig(d.t):naechste('c');});};
// ---------- Featured: das Buch rückt Bild für Bild nach links ----------
var fi=0,fz=0,fb=0;var R={'edit-elke':{g:GB,a:'Edit Elke',b:'Photographs by Elke Wick and family',q:'book dummy 2022',x:'Shortly after my grandma died, I found a photograph in one of her boxes: a selfie, taken with an analogue camera. That was when I knew that my grandma was a photographer.',l:'<a class="kn" href="/edit-elke/">View book</a>'}};
RECHTS.forEach(function(k){var o=DK[k];if(R[k]||!o||!o.i.length)return;R[k]={a:o.a,b:o.b,q:o.q||'Project',x:o.x,l:'<a class="kn" href="'+projekt(k)+'">View project</a>',g:{n:o.a,it:o.i.map(function(i){return i[5];}),l:o.i.map(function(i){return function(s){return im(i,s||'(max-width:768px) 100vw, 30vw');};}),nm:function(i){return'image '+(i+1);}}};});
VIDEOS.forEach(function(v,n){R['video-'+n]={a:v.a,b:v.b||'',q:v.q||'Video',x:v.x||'',l:'',video:1,g:{n:v.a,l:[function(){return'<video src="'+v.v+'"'+(v.p?' poster="'+v.p+'"':'')+' controls playsinline muted loop></video>';}],nm:function(){return'video';}}};});
var rk=PAR.get('rechts'),RE=R[R[rk]?rk:zug('r',Object.keys(R))];GF=RE.g;
$('#fea').innerHTML='<div class="zw"><a class="gr0" href="/projects/">Projects</a><a class="gr0" href="/books/">Books</a></div><div class="bx'+(GF===GB?'':' fo')+'">'+(GF.l.length>1?'<button class="k l" aria-label="Previous"></button><button class="k r" aria-label="Next"></button>':'<i class="k"></i>')+'</div><div class="lei"><span class="za"></span>'+(GF.l.length>1?'<button class="pf1" data-w="-1" aria-label="Previous">←</button><button class="pf1" data-w="1" aria-label="Next">→</button>':'')+'<span class="re1"><button data-v>Full screen</button><button data-z>License</button></span></div><h2 class="ti0">'+E(RE.a)+'<span class="g">'+E(RE.b)+'</span></h2><p class="an1">Featured, '+E(RE.q)+'</p><p class="kt">'+E(RE.x)+'</p><div class="kn2">'+RE.l+'</div>';
function buch(d,hand){var b=$('#fea .bx'),alt=b.querySelector('.rol:last-of-type');fi=(fi+d+GF.l.length)%GF.l.length;var n=document.createElement('div');n.className='rol';n.innerHTML=GF.l[fi]();b.insertBefore(n,b.querySelector('.k'));mm(n);$('#fea .za').textContent=(fi+1)+' / '+GF.l.length;if(hand)fz=0;
 [].forEach.call(b.querySelectorAll('.rol'),function(a){if(a===n)return;if(RUHE||!d)return a.remove();var x=a.animate([{transform:'none'},{transform:'translateX('+(d>0?-105:105)+'%)'}],{duration:hand?420:800,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'});x.onfinish=function(){a.remove();};setTimeout(function(){a.remove();},900);});
 if(d&&!RUHE)n.animate([{transform:'translateX('+(d>0?105:-105)+'%)'},{transform:'none'}],{duration:hand?420:800,easing:'cubic-bezier(.7,0,.2,1)'});}
buch(0);(function(){var b=$('#fea .bx'),x0=null,w=0;b.onclick=function(e){if(w||GF.l.length<2)return;buch(e.target.classList.contains('l')?-1:1,1);};b.onpointerenter=function(){fb=1;};var wr=-999,wg=0;b.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)||GF.l.length<2)return;e.preventDefault();var n=performance.now();if(n-wr>160)wg=0;wr=n;if(!wg&&Math.abs(e.deltaX)>6){wg=1;buch(e.deltaX>0?1:-1,1);}},{passive:false});b.onpointerleave=function(){fb=0;};
 b.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});b.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40&&GF.l.length>1){w=1;setTimeout(function(){w=0;},350);buch(d<0?1:-1,1);}},{passive:true});
 $('#fea .lei').onclick=function(e){var t=e.target.closest('button');if(!t)return;if(t.dataset.w)buch(+t.dataset.w,1);else if('v'in t.dataset)gross(GF,fi);else if('z'in t.dataset)lizenz(GF,fi);};})();
// ---------- Diary ----------
$('#dia').innerHTML='<div class="zw"><a class="gr0" href="/diary/">Diary</a><a class="we" href="/diary/">Diary archive, '+dia.i.length+' images →</a></div><div class="fs" id="f2" tabindex="0" role="region" aria-label="Film with the newest diary images. Arrow keys move the film, space stops it."></div>';
var f2=new Film($('#f2'),diaB.map(function(i,n){return{i:i,n:n};}),{v:26,tor:function(){return handy()?0:24;},html:function(b,w){return rand(b,w,'LJD 400&ensp;Diary',nr(b.i));},klick:function(b,e,z){z?lizenz(GD,b.n):gross(GD,b.n,e,f2);}});
// ---------- Vollbild: das Bild wächst aus dem Film heraus ----------
var A=null,ai=0,zurueck=null;function hinten(z){['#st','#top','#foot'].forEach(function(s){var e=$(s);if(e)e.inert=!!z;});H.style.overflow=z?'hidden':'';}
function zu(){return!$('#licp.on');}
function gmale(){$('#gb').innerHTML=A.l[ai]('100vw');$('#gc').textContent=A.n;$('#gn').textContent=(ai+1)+' / '+A.l.length;mm($('#gb'));}
function gross(g,i,e){A=g;ai=i;var q=e&&e.querySelector('img'),r=q&&q.getBoundingClientRect();zurueck=document.activeElement;$('#gross').show();hinten(1);gmale();var z=$('#gb').firstElementChild;if(r&&z&&!RUHE){var t=z.getBoundingClientRect();if(t.width)z.animate([{transform:'translate('+(r.left+r.width/2-t.left-t.width/2)+'px,'+(r.top+r.height/2-t.top-t.height/2)+'px) scale('+r.width/t.width+')'},{transform:'none'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'});}}
function gw(d){ai=(ai+d+A.l.length)%A.l.length;gmale();if(!RUHE)$('#gb').firstElementChild.animate([{transform:'translateX('+d*60+'px)',opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'ease-out'});}
$('#gross').addEventListener('close',function(){hinten(0);if(zurueck)zurueck.focus({preventScroll:true});if(akt&&A===akt.g)f1.spul(ai);else if(A===GD)f2.spul(ai);else if(A===GF){if(ai!==fi)buch(ai-fi,1);};});
$('#gx').onclick=function(){$('#gross').close();};$('#gz').onclick=function(){lizenz(A,ai);};var gx=null,gg=0;$('.gp.l').onclick=function(){if(!gg)gw(-1);};$('.gp.r').onclick=function(){if(!gg)gw(1);};
$('#gross').addEventListener('touchstart',function(e){gx=e.touches.length===1?e.touches[0].clientX:null;},{passive:true});$('#gross').addEventListener('touchend',function(e){if(gx===null)return;var d=e.changedTouches[0].clientX-gx;if(Math.abs(d)>40){gg=1;setTimeout(function(){gg=0;},350);gw(d<0?1:-1);}},{passive:true});
addEventListener('keydown',function(e){if(!$('#gross').open||!zu())return;if(e.key==='Escape'){e.preventDefault();$('#gross').close();}if(e.key==='ArrowRight')gw(1);if(e.key==='ArrowLeft')gw(-1);});
// Pfeiltasten ohne Anklicken: immer der Slider, auf dem die Maus gerade liegt (mit seinen Knöpfen), sonst der angeklickte, sonst der am besten sichtbare
var mx=-1,my=-1;['pointermove','pointerover','pointerdown'].forEach(function(n){addEventListener(n,function(e){if(e.pointerType==='mouse'){mx=e.clientX;my=e.clientY;}},{passive:true,capture:true});});
addEventListener('pointerdown',function(){H.classList.add('mausi');},true);addEventListener('keydown',function(e){if(e.key==='Tab')H.classList.remove('mausi');},true);
document.documentElement.addEventListener('mouseleave',function(){mx=my=-1;});
addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,a=document.activeElement;
 if(!d||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||$('#gross').open||!zu()||$('#sra.on,#lb.on,#ss,#fl'))return;
 var u=mx>=0?document.elementFromPoint(mx,my):null,l=[{e:$('#f1'),b:$('#neu'),w:function(){f1.weiter(d,420);}},{e:$('#fea .bx'),b:$('#fea'),w:function(){if(GF.l.length>1)buch(d,1);}},{e:$('#f2'),b:$('#dia'),w:function(){f2.weiter(d,420);}}];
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
function setz(sp){var b=po.parentNode.getBoundingClientRect(),w=b.width;z.s=Math.max(.4,Math.min(z.s,Math.min(3,(H.clientWidth-16)/w)));var l=b.left+scrollX,o=b.top+scrollY;z.x=Math.max(-l+8,Math.min(z.x,H.clientWidth-l-w*z.s-8));z.y=Math.max(-o+72,Math.min(z.y,H.scrollHeight-o-w*1.25*z.s-48));po.style.transform='translate('+z.x+'px,'+z.y+'px)';po.style.width=z.s*100+'%';var weg=Math.abs(z.x)>1||Math.abs(z.y)>1||Math.abs(z.s-1)>.01;$('#zur').hidden=!weg;if(sp)try{weg?localStorage.setItem(K,JSON.stringify(z)):localStorage.removeItem(K);}catch(e){}}
var zi=null;po.addEventListener('pointerdown',function(e){var eck=e.target.className==='eck';if(e.button||(e.pointerType==='touch'&&!eck&&innerWidth<769&&0))return;zi={m:eck,x:e.clientX,y:e.clientY,z:Object.assign({},z),w:po.parentNode.clientWidth};po.setPointerCapture(e.pointerId);});
po.addEventListener('pointermove',function(e){if(!zi)return;var dx=e.clientX-zi.x,dy=e.clientY-zi.y;if(zi.m)z.s=zi.z.s+Math.max(dx,dy*.8)/zi.w;else{z.x=zi.z.x+dx;z.y=zi.z.y+dy;}setz();});
['pointerup','pointercancel'].forEach(function(t){po.addEventListener(t,function(){if(zi){zi=null;setz(1);}});});
po.addEventListener('keydown',function(e){var t={ArrowLeft:[-20,0,0],ArrowRight:[20,0,0],ArrowUp:[0,-20,0],ArrowDown:[0,20,0],'+':[0,0,.1],'=':[0,0,.1],'-':[0,0,-.1]}[e.key];if(!t)return;e.preventDefault();z.x+=t[0];z.y+=t[1];z.s+=t[2];setz(1);});
function zur(){z={x:0,y:0,s:1};setz(1);}$('#zur').onclick=zur;po.ondblclick=zur;setz();
// ---------- Start ----------
function messen(){H.style.setProperty('--ph',$('.pw').offsetHeight+'px');alle.forEach(function(f){f.mass();});mm();}if(M[PAR.get('mitte')])zeig(PAR.get('mitte'));else naechste();messen();
var t0=0,sy=scrollY;function schritt(t){var dt=Math.max(0,Math.min(.05,(t-t0)/1000||0));t0=t;var sc=Math.max(-120,Math.min(120,scrollY-sy));sy=scrollY;if(!$('#gross').open&&zu()){alle.forEach(function(f){if(f.sicht||f.wind)f.tick(dt,sc);});if(laeuft&&!fb&&GF.l.length>1&&(fz+=dt)>4.5){fz=0;var r=$('#fea .bx').getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)buch(1);}}}function lauf(t){schritt(t);window.FILMTEST||requestAnimationFrame(lauf);}requestAnimationFrame(lauf);
var bw=0;addEventListener('resize',function(){if(innerWidth===bw)return;bw=innerWidth;messen();setz();});bw=innerWidth;if(document.fonts)document.fonts.ready.then(messen);window.FILM={f1:f1,f2:f2,gross:gross,M:M,R:R,zeig:zeig,naechste:naechste,akt:function(){return akt;},rechts:function(){return RE;},schritt:schritt};
};
