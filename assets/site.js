(function(){
'use strict';
var D=document,H=D.documentElement,S=window.SITE||{p:{}};

// ---------- EINSTELLUNGEN ----------
var TICKER_SPEED=70;     // Laufband: Pixel pro Sekunde
var HOVER_SPEED=2600;// Hover-Slideshow: ms pro Bild
var SEARCH_PH='Search archive — license via email';
var SEARCH_MAX=24;
var LICENSE_MAIL='contact@dreischulte.com';
// Farben: siehe assets/farbe.js
// -----------------------------------

var mob=function(){return matchMedia('(max-width:768px),(hover:none)').matches;};
function el(t,c,h){var e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var ALL=[];Object.keys(S.p).forEach(function(k){S.p[k].i.forEach(function(x){ALL.push({p:k,l:x[0],s:x[1],w:x[2],h:x[3],n:x[4],m:x[5]||x[0],id:x[6]||'',a:x[7]});});});


/* Aufklappen */
function accordions(root){
  (root||D).querySelectorAll('.acc-h').forEach(function(b){
    /* aria-expanded folgt immer dem echten Zustand */
    var acc=b.parentNode;function ar(){b.setAttribute('aria-expanded',acc.classList.contains('open')?'true':'false');}ar();new MutationObserver(ar).observe(acc,{attributes:true,attributeFilter:['class']});
    b.addEventListener('click',function(){
      var a=b.parentNode,o=!a.classList.contains('open');
      if(o&&a.classList.contains('main'))D.querySelectorAll('.acc.main.open').forEach(function(x){if(x!==a){x.classList.remove('open');try{var q=JSON.parse(sessionStorage.getItem('ljd-acc')||'{}');q[x.querySelector('.acc-h').textContent]=false;sessionStorage.setItem('ljd-acc',JSON.stringify(q));}catch(e){}}});
      a.classList.toggle('open',o);
      try{var st=JSON.parse(sessionStorage.getItem('ljd-acc')||'{}');st[b.textContent]=a.classList.contains('open');sessionStorage.setItem('ljd-acc',JSON.stringify(st));}catch(x){}
    });
  });
  if(!mob())try{var st=JSON.parse(sessionStorage.getItem('ljd-acc')||'{}');var one=0;D.querySelectorAll('.acc:not(.pi-acc)>.acc-h').forEach(function(b){var m=b.parentNode.classList.contains('main');if(st[b.textContent]&&!(m&&one++))b.parentNode.classList.add('open');});}catch(x){}
}

/* Laufband */
function ticker(){
  if(!S.ticker)return;
  var t=el('div');t.id='tick';var r=el('div');t.appendChild(r);D.body.appendChild(t);
  var unit='<span>'+esc(S.ticker)+'</span><span>•</span>';
  r.innerHTML=unit;var uw=r.offsetWidth||400;
  function fill(){var n=Math.ceil(innerWidth/uw)+2;if(r.children.length!==n*2)r.innerHTML=new Array(n+1).join(unit);}fill();
  addEventListener('resize',fill);/* breiteres Fenster: nie eine Lücke im Laufband */
  /* läuft nur, wo es zu sehen ist, als fertige Animation */
  if(!t.offsetWidth)return;
  function los(){uw=r.firstChild.offsetWidth+r.children[1].offsetWidth||400;fill();r.getAnimations().forEach(function(a){a.cancel();});r.animate([{transform:'translateX(0)'},{transform:'translateX('+-uw+'px)'}],{duration:uw/TICKER_SPEED*1000,iterations:Infinity});}los();
  if(D.fonts)D.fonts.ready.then(los);
}

/* Loader mit schnellem Bilderlauf (bei aktiver Sperre: "SOON ONLINE" + Passwortfeld) */
function loader(onOpen){
  var gate=H.classList.contains('locked');
  if(!gate)return;   // kein Ladebild mehr, das große Bild kommt sofort
  var fl=el('div');fl.id='fl';if(gate)fl.className='gate';var st=el('div','fl-st');fl.appendChild(st);
  /* Name steht nicht mehr auf dem Bild; nur die Passwort-Seite behält ihre Zeile */
  if(gate){var nm=el('div','fl-n');nm.textContent='Soon online';st.appendChild(nm);}
  D.body.appendChild(fl);
  /* Ein einziges Zufallsbild: erst das kleine (/img/_fl, fordert schon der <head> an), dann dasselbe Bild scharf darüber */
  var done=false,pre=(window.LJD_FL||[])[0],x=pre?ALL.filter(function(a){return a.id===pre._id;})[0]:null;
  if(!x){x=shuffle(ALL.filter(function(a){return a.id&&!a.a;}))[0];pre=null;}
  function show(im,z){im.alt='';im.className='fl-i';im.style.zIndex=z;
    (im.decode?im.decode():Promise.resolve()).then(function(){if(!done)st.insertBefore(im,st.firstChild);},function(){});}
  if(x){if(!pre){pre=new Image();pre.src='/img/_fl/'+x.id+'.webp';}
    show(pre,0);var big=new Image();big.src=x.m;show(big,1);}
  function close(){if(done)return;done=true;window.LJD_FL=null;fl.classList.add('out');setTimeout(function(){fl.remove();},800);}
  if(!gate)setTimeout(close,1600);
  if(!gate){/* schon beim Drücken schließen: Safari verliert den Klick, wenn das Bild darunter gerade wechselt */fl.addEventListener('pointerdown',close);fl.addEventListener('click',close);D.addEventListener('keydown',function k(e){if(e.key==='Escape'||e.key==='Enter'||e.key===' '){D.removeEventListener('keydown',k);close();}});return;}
  var f=el('form','gf','<input type="password" placeholder="Password" aria-label="Passwort" autocomplete="current-password"><button type="submit" aria-label="Enter">→</button>');
  fl.appendChild(f);var inp=f.querySelector('input');
  setTimeout(function(){if(!mob())inp.focus();},400);
  function hex(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2);}).join('');}
  f.addEventListener('submit',function(e){e.preventDefault();
    if(!(window.crypto&&crypto.subtle))return;
    crypto.subtle.digest('SHA-256',new TextEncoder().encode(inp.value)).then(function(b){
      if(hex(b)===window.LOCK){try{localStorage.setItem('ljd-ok',window.LOCK);}catch(x){}inp.blur();H.classList.remove('locked');close();if(onOpen)onOpen();}
      else{f.classList.remove('no');void f.offsetWidth;f.classList.add('no');inp.value='';}
    });
  });
}

/* Lightbox */
var LB=null;
function lightbox(list,idx){
  if(!LB){LB=el('div','',' <button class="lb-p" aria-label="zurück"></button><button class="lb-q" aria-label="weiter"></button><img alt=""><button class="lb-x" aria-label="schließen">×</button><div class="lb-n"></div><button type="button" class="lb-lic">License</button>');LB.id='lb';D.body.appendChild(LB);
    LB.querySelector('.lb-lic').onclick=function(e){e.stopPropagation();var x=LB.list[LB.i];if(x&&x.id)licensePanel([x]);};
    LB.querySelector('.lb-x').onclick=function(){LB.classList.remove('on');};
    LB.querySelector('.lb-p').onclick=function(){LB.go(-1);};LB.querySelector('.lb-q').onclick=function(){LB.go(1);};
    D.addEventListener('keydown',function(e){if(!LB.classList.contains('on')||(LP&&LP.classList.contains('on')))return;if(e.key==='Escape'){LB.classList.remove('on');e.stopPropagation();}if(e.key==='ArrowRight')LB.go(1);if(e.key==='ArrowLeft')LB.go(-1);},true);
    var sx=0;LB.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
    LB.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)LB.go(d<0?1:-1);});
  }
  LB.list=list;LB.i=idx;
  LB.go=function(d){LB.i=(LB.i+d+LB.list.length)%LB.list.length;LB.show();};
  LB.show=function(){var x=LB.list[LB.i],im=LB.querySelector('img');im.src=x.s;var b=new Image();b.onload=function(){if(LB.list[LB.i]===x)im.src=x.l;};b.src=x.l;LB.querySelector('.lb-n').innerHTML=(LB.i+1)+' / '+LB.list.length+(x.id?'<b>'+esc(x.id)+'</b>':'');if(x.id&&!DB.p&&DB.offen()&&S.p[x.p].i.length>1){var se=el('button','lb-se','All '+S.p[x.p].i.length+' images of this series');se.type='button';se.onclick=function(e){e.stopPropagation();dbSerie(x.p);};LB.querySelector('.lb-n').appendChild(se);}LB.querySelector('.lb-lic').style.display=x.id?'':'none';};
  LB.show();LB.classList.add('on');
}

/* Listen: rechts das Bild zur Zeile */
function liste(){
  var b=D.querySelector('#hvb img');if(!b)return;var pre={};
  function zeig(a){var u=a.dataset.b;if(!u)return;D.querySelectorAll('.rows .on').forEach(function(x){x.classList.remove('on');});a.classList.add('on');
    b._u=u;var im=pre[u]||(pre[u]=new Image());im.src=u;(im.decode?im.decode():Promise.resolve()).then(function(){if(b._u===u)b.src=u;},function(){});}
  D.querySelectorAll('.rows a[data-b]').forEach(function(a){a.addEventListener('mouseenter',function(){zeig(a);});a.addEventListener('focus',function(){zeig(a);});});
  /* Handy: das Bild gehört zur Zeile auf Lesehöhe, die Lesehöhe wandert beim Rollen von oben nach unten */
  if(!matchMedia('(max-width:768px)').matches)return;
  var zs=[].slice.call(D.querySelectorAll('.rows a[data-b]')),wart=0;D.documentElement.classList.add('ueb');
  function form(){if(b.naturalWidth)D.documentElement.classList.toggle('hoch',b.naturalHeight>b.naturalWidth);}b.addEventListener('load',form);form();
  function lies(){wart=0;var u=D.getElementById('hvb').getBoundingClientRect().bottom,m=D.documentElement.scrollHeight-innerHeight,q=m>0?Math.min(1,Math.max(0,scrollY/m)):0,y=u+4+(innerHeight-40-u)*q,z=zs[0];
    zs.forEach(function(a){var o=a.getBoundingClientRect().top;a.classList.toggle('unter',o<u-9);if(o<=y)z=a;});
    if(z&&z.classList.contains('unter'))z=zs.filter(function(a){return!a.classList.contains('unter');})[0]||z;if(z&&!z.classList.contains('on'))zeig(z);}
  addEventListener('scroll',function(){if(!wart)wart=requestAnimationFrame(lies);},{passive:true});lies();
}
/* Projektseite: Bild anklicken = groß, License unter jedem Bild, Pfeiltasten springen von Bild zu Bild */
function projekt(){
  var pj=D.getElementById('pj');if(!pj)return;
  var bi=pj.querySelector('.bi'),buch=bi.id==='buch'&&window.BUCH,byL={};ALL.forEach(function(a){byL[a.l]=a;});
  if(buch){bi.innerHTML='<figure class="an"><span class="ei">'+seite(0)+'</span><button type="button" class="lz">License</button></figure>'+BUCHNR.map(function(_,k){return'<figure class="an"><span class="dp">'+doppel(k,1)+'</span><button type="button" class="lz">License</button></figure>';}).join('');
    bi.classList.add('bu');}
  var figs=[].slice.call(bi.querySelectorAll('figure')),list=buch?[]:figs.map(function(f){return byL[f.firstChild.dataset.l];});
  figs.forEach(function(f,i){f.addEventListener('click',function(e){
    if(e.target.closest('.lz')){if(buch)askPanel('Edit Elke, '+(i?'spread '+(BUCHNR[i-1]+1):'cover'));else licensePanel([list[i]]);return;}
    if(!buch)lightbox(list,i);});});
  figs.forEach(function(f){var m=f.querySelector('img');if(m&&!buch)f.style.setProperty('--v',(m.getAttribute('width')/m.getAttribute('height')).toFixed(3));});
  if(!figs.length)return;
  band(pj,bi,figs);
  pfeile(figs,bi);
}
/* Filmstreifen zur Seite (ab 769 px) und Raster mit allen Bildern */
function band(pj,bi,figs){
  var B=D.body,breit=matchMedia('(min-width:769px)').matches,n=figs.length,R=matchMedia('(prefers-reduced-motion: reduce)').matches,ims=figs.map(function(f){return f.querySelector('img');});
  var al=pj.querySelector('.alle')||pj.appendChild(el('button','alle'));al.type='button';
  var t0=bi.classList.contains('bu')?(breit?'View the whole book':'Whole book'):(breit?'View all ':'All ')+n+' images',bar=el('div','bar','<span class="bz"></span><button type="button" class="bl" aria-label="Previous image">←</button><button type="button" class="br" aria-label="Next image">→</button><span class="bp"><i></i></span>');
  pj.insertBefore(bar,al);bar.appendChild(al);if(n<2)pj.classList.add('ein');
  var z=bar.querySelector('.bz'),p=bar.querySelector('.bp'),st=p.firstChild,nx=D.querySelector('.nx'),ziel=null,lauf=0,k=0;
  if(breit&&nx){bi.appendChild(nx);}
  var alle=breit&&nx?figs.concat(nx):figs;
  function raster(){return B.classList.contains('raster');}
  /* Seiten: immer nur ganze Bilder, so groß wie Breite und Höhe es erlauben; die Reihenfolge bleibt */
  var S=[0],buch=bi.classList.contains('bu');
  function seiten(){if(!breit||raster())return;var P=bi.clientWidth,W=P-parseFloat(getComputedStyle(bar).paddingRight),H=bi.clientHeight-(buch?2:36),g=parseFloat(getComputedStyle(bi).columnGap)||8;if(P<50||H<50)return;
    var v=ims.map(function(m){return buch||!m?1.5:m.getAttribute('width')/m.getAttribute('height');}),b=[0],w=[0],i,m;
    for(i=1;i<=n;i++){b[i]=1e9;for(var A=0,m=1;m<=(buch?1:5)&&m<=i;m++){A+=v[i-m];var h=Math.min(H,(W-g*(m-1))/A);if(m>1&&h<H*.8)break;var leer=1-h*(h*A+g*(m-1))/(W*H),c=b[i-m]+leer*leer+.02;if(c<b[i]){b[i]=c;w[i]=m;}}}
    S=[];for(i=n;i>0;i-=w[i])S.unshift(i-w[i]);
    S.forEach(function(a,q){var e=q+1<S.length?S[q+1]:n,A=0,j,x=0;for(j=a;j<e;j++)A+=v[j];var h=Math.floor(Math.min(H,(W-g*(e-a-1))/A));
      for(j=a;j<e;j++){var bw=Math.floor(h*v[j]),s=figs[j].style;s.setProperty('--h',h+'px');s.setProperty('--w',bw+'px');x+=bw+(j>a?g:0);s.setProperty('--mr',j===e-1?(P-x-g)+'px':'0px');}});
    if(nx){S.push(n);nx.style.setProperty('--nw',P+'px');}}
  function links(q){return q*bi.clientWidth;}
  function seite(){return Math.max(0,Math.min(S.length-1,Math.round((ziel===null?bi.scrollLeft:ziel)/(bi.clientWidth||1))));}
  function seiteVon(i){for(var q=S.length-1;q>0;q--)if(S[q]<=i)return q;return 0;}
  /* nach dem Rollen oder Ziehen immer auf einer ganzen Seite stehen bleiben */
  var ruhe=0;function rasten(){clearTimeout(ruhe);ruhe=setTimeout(function(){if(breit&&!raster()&&ziel===null&&!halt)zu(links(seite()));},130);}
  var halt=0;
  function max(){return bi.scrollWidth-bi.clientWidth;}
  function gross(){seiten();var r=raster(),h=ims[0]&&ims[0].clientHeight||500;ims.forEach(function(m,i){if(m&&m.srcset)m.sizes=r?(breit?'22vw':'33vw'):breit?figs[i].style.getPropertyValue('--w')||'50vw':'100vw';});}
  function zeig(){if(raster())return;var x=bi.scrollLeft,m=max(),i,bis;
    if(breit){var q=Math.max(0,Math.min(S.length-1,Math.round(x/(bi.clientWidth||1))));k=Math.min(n-1,S[q]);bis=S[q]>=n?n:(q+1<S.length?S[q+1]:n);z.textContent=(bis-k>1?(k+1)+'–'+bis:k+1)+' / '+n;}
    else{var s=Math.max(0,Math.min(n-1,x/(bi.clientWidth||1))),u=Math.floor(s),h1=figs[u].offsetHeight,h2=figs[Math.min(n-1,u+1)].offsetHeight;k=Math.round(s);if(h1&&h2)bi.style.marginBottom=Math.min(0,Math.ceil(h1+(h2-h1)*(s-u))-bi.offsetHeight)+'px';/* Streifen selbst nie ändern: sonst rastet Safari falsch ein */z.textContent=(k+1)+' / '+n;}
    st.style.left=(m>0?Math.min(1,x/m):0)*100+'%';
    for(i=k;i<Math.min(n,k+7);i++)if(ims[i])ims[i].loading='eager';}
  function tick(){if(ziel===null){lauf=0;return;}var d=ziel-bi.scrollLeft;if(Math.abs(d)<1.5||R){bi.scrollLeft=ziel;ziel=null;lauf=0;return;}bi.scrollLeft+=Math.abs(d*.2)<1?(d>0?1:-1):d*.2;requestAnimationFrame(tick);}
  function zu(x){ziel=Math.max(0,Math.min(max(),x));if(!lauf){lauf=1;requestAnimationFrame(tick);}}
  function weiter(d){if(breit){zu(links(seite()+d));return;}
    /* Handy: ein Bild weiter, nach dem letzten wieder von vorn */
    var w=bi.clientWidth||1,jetzt=Date.now(),von=jetzt-hz<600?hk:Math.round(bi.scrollLeft/w),q=(von+d+n)%n;hk=q;hz=jetzt;bi.scrollTo({left:q*w,behavior:R||Math.abs(q-von)>1?'auto':'smooth'});}
  var hk=0,hz=0;
  if(!breit){
    if(!bi.classList.contains('bu'))figs.forEach(function(f){f.appendChild(el('button','vb','Full screen')).type='button';});
    /* Tippen: rechte Bildhälfte weiter, linke zurück; „Full screen“ öffnet die Großansicht */
    bi.addEventListener('click',function(e){var f=e.target.closest('figure');if(!f||raster()||e.target.closest('.lz,.vb')||n<2)return;e.stopPropagation();e.preventDefault();weiter(e.clientX<innerWidth/2?-1:1);},true);
  }
  bar.querySelector('.bl').onclick=function(){weiter(-1);};bar.querySelector('.br').onclick=function(){weiter(1);};
  function um(an,i){var y=raster();if(y===an)return;B.classList.toggle('raster',an);if(an)bi.style.marginBottom='';al.textContent=an?'← Back to the film strip':t0;ziel=null;
    if(an){scrollTo(0,0);if(breit&&nx)D.querySelector('main').after(nx);}else{if(breit&&nx)bi.appendChild(nx);scrollTo(0,0);}
    gross();if(!an){if(breit)bi.scrollLeft=links(seiteVon(i==null?k:i));else{var f=figs[i==null?k:i];bi.scrollLeft=f.offsetLeft-figs[0].offsetLeft;}}zeig();}
  al.textContent=t0;al.onclick=function(){um(!raster());};
  bi.addEventListener('click',function(e){var f=e.target.closest('figure');if(zug>6){e.stopPropagation();e.preventDefault();return;}if(raster()&&f){e.stopPropagation();um(false,figs.indexOf(f));}},true);
  D.addEventListener('keydown',function(e){
    if(e.metaKey||e.altKey||e.ctrlKey||D.querySelector('#lb.on,#licp.on,#sra.on,#ss')||/INPUT|TEXTAREA|SELECT/.test(D.activeElement.tagName))return;
    if(e.key==='Escape'&&raster()){um(false);return;}
    if(!breit||raster())return;var d=/^Arrow(Right|Down)$/.test(e.key)?1:/^Arrow(Left|Up)$/.test(e.key)?-1:0;if(d){e.preventDefault();weiter(d);}},true);
  bi.addEventListener('scroll',zeig,{passive:true});addEventListener('resize',function(){var a=k;ziel=null;gross();if(breit&&!raster())bi.scrollLeft=links(seiteVon(a));zeig();});
  var zug=0;
  if(breit){
    var rad=-999;
    /* Mausrad und zwei Finger: nach unten heißt weiter zur Seite; langer Text links rollt für sich */
    pj.addEventListener('wheel',function(e){if(raster()||e.ctrlKey)return;var tx=e.target.closest('.tx'),y=e.deltaY;
      if(tx&&Math.abs(y)>=Math.abs(e.deltaX)&&(y>0?tx.scrollTop+tx.clientHeight<tx.scrollHeight-1:tx.scrollTop>0))return;
      e.preventDefault();var d=(Math.abs(e.deltaX)>Math.abs(y)?e.deltaX:y)*(e.deltaMode===1?32:e.deltaMode===2?600:1);
      if(Math.abs(d)<60){ziel=null;bi.scrollLeft+=d;rasten();}else if(e.timeStamp-rad>220){rad=e.timeStamp;weiter(d>0?1:-1);}},{passive:false});
    /* mit der Maus ziehen */
    bi.addEventListener('dragstart',function(e){e.preventDefault();});
    bi.addEventListener('pointerdown',function(e){zug=0;if(raster()||e.pointerType!=='mouse'||e.button)return;var x=e.clientX,s=bi.scrollLeft;halt=1;
      function m(q){zug=Math.max(zug,Math.abs(q.clientX-x));if(zug>6){ziel=null;bi.scrollLeft=s+x-q.clientX;}}
      function u(q){halt=0;if(zug>6){var w=x-q.clientX;ziel=null;zu(links(Math.round(s/bi.clientWidth)+(Math.abs(w)>60?(w>0?1:-1)*Math.max(1,Math.round(Math.abs(w)/bi.clientWidth)):0)));}removeEventListener('pointermove',m);removeEventListener('pointerup',u);removeEventListener('pointercancel',u);}
      addEventListener('pointermove',m);addEventListener('pointerup',u);addEventListener('pointercancel',u);});
    /* Linie: anklicken oder ziehen */
    p.addEventListener('pointerdown',function(e){e.preventDefault();p.setPointerCapture(e.pointerId);function s(q){var r=p.getBoundingClientRect();ziel=null;bi.scrollLeft=Math.max(0,Math.min(1,(q.clientX-r.left)/r.width))*max();}s(e);p.onpointermove=s;p.onpointerup=p.onpointercancel=function(){p.onpointermove=null;zu(links(seite()));};});
  }
  gross();ims.slice(0,S[1]||1).forEach(function(m){if(m)m.decoding='sync';});zeig();
}
/* Pfeiltasten: immer genau ein Bild weiter, auch wenn man schnell hintereinander drückt */
function pfeile(figs,bi){
  var ziel=-1,zt=0;
  D.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0,quer=mob()&&bi&&bi.scrollWidth>bi.clientWidth+4;
    if(!d||e.defaultPrevented||(quer&&/Up|Down/.test(e.key))||e.metaKey||e.altKey||e.ctrlKey||D.querySelector('#lb.on,#licp.on,#sra.on,#ss')||/INPUT|TEXTAREA|SELECT/.test(D.activeElement.tagName))return;
    var top=quer?0:D.getElementById('top').offsetHeight,ys=figs.map(function(f){var r=f.getBoundingClientRect();return quer?r.left:r.top-top;}),von=Date.now()-zt<700&&ziel>=0?ys[ziel]:0,n=-1;
    if(d>0){for(var i=0;i<ys.length&&n<0;i++)if(ys[i]>von+4)n=i;}else for(var k=ys.length-1;k>=0&&n<0;k--)if(ys[k]<von-4)n=k;
    if(n<0)return;e.preventDefault();ziel=n;zt=Date.now();var w={behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'};w[quer?'left':'top']=ys[n];(quer?bi:window).scrollBy(w);});
}

/* ===== Suche ===== */
function norm(s){return(s||'').normalize('NFC').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ');}
var IDX=null;
function index(){if(IDX)return IDX;/* nur der Bildtitel (Dateiname), nicht Projekt-/Commission-Titel */IDX=ALL.map(function(x){return{x:x,t:' '+norm(x.n)+' '+norm(x.id)+' '};});/* + Bildnummer: „LJD-1042“ oder „1042“ */return IDX;}
function find(q){
  var ws=norm(q).trim().split(' ').filter(Boolean);if(!ws.length)return[];
  // Wortanfang zählt (demo → demonstration), kurze Wörter bis 3 Buchstaben nur als ganzes Wort (cat ≠ medication/cathedral)
  function has(t,w){return t.indexOf(' '+w+(w.length<4?' ':''))>=0;}
  var j=ws.join('');// „me cfs“ findet auch „mecfs“
  return index().filter(function(e){return ws.every(function(w){return has(e.t,w);})||(ws.length>1&&has(e.t,j));}).map(function(e){return e.x;});
}
function licOld(x){return'mailto:'+LICENSE_MAIL+'?subject='+encodeURIComponent('LICENSE REQUEST: '+x.n)+'&body='+encodeURIComponent('Hello Leon,\n\nI would like to license this image:\n'+x.n+'\n('+location.origin+'/'+x.p+'/)\n\nUsage:\nPeriod:\n\nThanks!');}

/* Lizenz-Fenster: Bildnummer(n) + Nutzung + Platzierung + Reichweite → Preis; „Request“ öffnet eine fertig ausgefüllte E-Mail */
var LP=null;
function eur(v){return(Math.round(v/5)*5).toLocaleString('de-DE')+' €';}
function lpBase(label){/* gemeinsames Fenster für Lizenz und Bestellung */
  if(!LP){LP=el('div');LP.id='licp';LP.setAttribute('role','dialog');LP.setAttribute('aria-modal','true');
    LP.addEventListener('click',function(e){if(e.target===LP)closeLP();});
    D.addEventListener('keydown',function(e){if(e.key==='Escape'&&LP.classList.contains('on')){e.stopImmediatePropagation();e.preventDefault();closeLP();}/* stopImmediate: sonst schließt derselbe Esc danach auch die Lightbox */},true);}
  D.body.appendChild(LP);/* immer ganz oben, auch über dem Vollbild der Startseite */LP.setAttribute('aria-label',label);
}
function closeLP(){LP.classList.remove('on');if(LP._back){LP._back.focus({preventScroll:true});LP._back=null;}}
/* Senden direkt auf der Seite (S.form aus _formular.txt); ohne Eintrag öffnet sich wie bisher das E-Mail-Programm */
var MAILRE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function fEmail(){return'<label class="lp-l">Your email<input class="lp-ids lp-mail" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false"></label>';}
function fTrap(){return'<input class="lp-trap" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">';}
function lpErr(t,html){var e=LP.querySelector('.lp-err'),g=LP.querySelector('.lp-go');g.parentNode.insertBefore(e,g);e.innerHTML=html?t:esc(t);}
function lpNeed(sel,t){var f=LP.querySelector(sel);lpErr(t);f.closest('label').insertAdjacentElement('afterend',LP.querySelector('.lp-err'));f.addEventListener('input',function(){lpErr('');},{once:true});f.focus();f.scrollIntoView({block:'center'});return false;}
function lpMail(){var v=LP.querySelector('.lp-mail').value.trim();return MAILRE.test(v)||lpNeed('.lp-mail','Please enter your email address.');}
function sendForm(o){/* o: subj, text, name, mail, mailto, done */
  var F=S.form,go=LP.querySelector('.lp-go'),lab=go.textContent,box=LP.querySelector('.lp-box');
  function ok(){box.innerHTML='<button type="button" class="lp-x" aria-label="Close">×</button><div class="lp-h">Thank you</div><p>'+esc(o.done)+'</p><p>I will reply to '+esc(o.mail)+'.</p>'+(F.t||window.LJD_TEST?'<p>[Test mode: nothing was sent.]</p>':'');
    var x=box.querySelector('.lp-x');x.onclick=closeLP;if(LP.classList.contains('on'))x.focus({preventScroll:true});LP.scrollTop=0;}
  if(LP.querySelector('.lp-trap').value){ok();return;}
  lpErr('');go.disabled=true;go.textContent='Sending …';
  if(F.t||window.LJD_TEST){setTimeout(ok,700);return;}
  var C=new AbortController(),T=setTimeout(function(){C.abort();},20000);
  fetch(F.u,{method:'POST',signal:C.signal,headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:F.k,subject:o.subj,from_name:o.name||'dreischulte.com',name:o.name||'',email:o.mail,message:o.text})})
    .then(function(r){return r.json().catch(function(){return{};}).then(function(j){if(!r.ok||j.success!==true)throw 0;});})
    .then(function(){clearTimeout(T);if(box.isConnected)ok();})
    .catch(function(){clearTimeout(T);if(!box.isConnected)return;go.disabled=false;go.textContent=lab;lpErr('Sending did not work. Please try again or <a href="'+esc(o.mailto)+'">send it by email</a>.',true);});
}
/* Anfrage zu etwas ohne Bildnummer (Buchseite, Video auf der Startseite) */
function askPanel(what){
  lpBase('Licensing request');var s='License request: '+what;
  LP.innerHTML='<div class="lp-box"><button type="button" class="lp-x" aria-label="Close">×</button><div class="lp-h">License request</div><div class="lp-frage">'+esc(what)+'</div><label class="lp-l">Use / special requests<textarea class="lp-note" rows="3" placeholder="Publication, date, print run …"></textarea></label>'+fEmail()+fTrap()+'<div class="lp-err" role="alert"></div><button type="button" class="lp-go">Send request</button></div>';
  LP.querySelector('.lp-x').onclick=closeLP;
  LP.querySelector('.lp-go').onclick=function(){if(!lpMail())return;var m=LP.querySelector('.lp-mail').value.trim(),t='I would like to license: '+what+'\n\nUse: '+(LP.querySelector('.lp-note').value.trim()||'–')+'\n\nEmail: '+m,u='mailto:'+LICENSE_MAIL+'?subject='+encodeURIComponent(s)+'&body='+encodeURIComponent(t);
    if(!S.form){if(!window.LJD_TEST)location.href=u;return;}
    sendForm({subj:s,text:t,mail:m,mailto:u,done:'Your request for '+what+' has been sent.'});};
  LP.classList.add('on');LP.scrollTop=0;
}
/* Ausverkauft / bald: nur E-Mail-Adresse hinterlassen */
function notifyPanel(P,back){
  lpBase('Get notified');var name=P.t+(P.y?', '+P.y:'');
  LP.innerHTML='<div class="lp-box"><button type="button" class="lp-x" aria-label="Close">×</button><div class="lp-h">Get notified</div><div>'+esc(name)+'</div>'+fEmail()+fTrap()+'<div class="lp-err" role="alert"></div><button type="button" class="lp-go">Send</button></div>';
  LP.querySelector('.lp-x').onclick=closeLP;
  LP.querySelector('.lp-go').onclick=function(){if(!lpMail())return;var m=LP.querySelector('.lp-mail').value.trim(),s='Next edition: '+name,t='Please let me know about the next edition / restock of '+name+'.\n\nEmail: '+m;
    sendForm({subj:s,text:t,mail:m,mailto:'mailto:'+LICENSE_MAIL+'?subject='+encodeURIComponent(s)+'&body='+encodeURIComponent(t),done:'You will hear from me about the next edition.'});};
  LP.classList.add('on');LP._back=back;LP.querySelector('.lp-mail').focus({preventScroll:true});
}
/* Bestell-Fenster im Print shop: Größe, Anzahl, Ziel, Adresse → Summe; öffnet eine fertig ausgefüllte E-Mail */
function money(v){return'€ '+(v%1?v.toFixed(2).replace('.',','):String(v));}
function orderPanel(P,cur,back){
  lpBase('Order');
  var st={sz:cur,to:-1},q=1,MAXQ=10;
  function opts(g,arr){return arr.map(function(o,i){return'<button type="button" data-g="'+g+'" data-i="'+i+'"><span>'+esc(o[0])+'</span><em>'+esc(o[1])+'</em></button>';}).join('');}
  LP.innerHTML='<div class="lp-box"><button type="button" class="lp-x" aria-label="Close">×</button>'+
    '<div class="lp-h">Order</div>'+
    '<div class="lp-imgs">'+P.im.map(function(s){return'<img src="'+esc(s)+'" alt="">';}).join('')+'</div>'+
    '<div>'+esc(P.t)+'<br>'+esc(P.c)+'</div>'+
    '<div class="lp-l">Size</div><div class="lp-g">'+opts('sz',P.sz.map(function(z){return[z.label,z.price!=null?money(z.price):''];}))+'</div>'+
    '<div class="lp-l">Quantity</div><div class="lp-q"><button type="button" data-q="-1" aria-label="Less">−</button><span aria-live="polite">1</span><button type="button" data-q="1" aria-label="More">+</button></div>'+
    '<div class="lp-l">Ship to</div><div class="lp-g">'+opts('to',P.ship.map(function(o){return[o[0],o[1]!=null?money(o[1]):'on request'];}))+'</div>'+
    '<label class="lp-l">Name<input class="lp-ids lp-name" type="text" autocomplete="name"></label>'+
    (S.form?fEmail()+fTrap():'')+
    '<label class="lp-l">Shipping address<textarea class="lp-note lp-adr" rows="3" autocomplete="street-address" placeholder="Street, postcode, city, country"></textarea></label>'+
    '<label class="lp-l">Note <span class="lp-opt">optional</span><textarea class="lp-note lp-msg" rows="2" placeholder="Dedication, gift, framing …"></textarea></label>'+
    '<div class="lp-sum"><span class="lp-p"></span><span class="lp-n"></span></div>'+
    '<div class="lp-err" role="alert"></div>'+
    '<button type="button" class="lp-go">'+(S.form?'Send order request':'Order via email')+'</button>'+
    '<div class="lp-foot">'+(S.form?'This is a non-binding request, you pay nothing now. I will reply by email with a confirmation and the payment details. Your details are only used to handle your order.':'This opens a ready-made email, you only have to send it. I will reply with a confirmation and the payment details. You pay nothing now.')+'</div></div>';
  function $(s){return LP.querySelector(s);}
  function calc(){
    LP.querySelectorAll('.lp-g button').forEach(function(b){var on=st[b.dataset.g]===+b.dataset.i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
    $('.lp-q span').textContent=q;$('[data-q="-1"]').disabled=q<2;$('[data-q="1"]').disabled=q>=MAXQ;
    var z=P.sz[st.sz]||{},o=P.ship[st.to],need=P.ship.length&&!o,sum=z.price!=null?z.price*q:null,ship=o?o[1]:null;
    $('.lp-go').disabled=!!need;
    $('.lp-p').textContent=need?'Select where to ship':sum==null?'Price on request':'Total '+money(sum+(ship||0));
    $('.lp-n').textContent=need||sum==null?'':o?(ship!=null?'incl. '+money(ship)+' shipping':'plus shipping, on request'):P.note;
    return need?null:{z:z,o:o,sum:sum,ship:ship};}
  LP.querySelectorAll('.lp-g button').forEach(function(b){b.addEventListener('click',function(){st[b.dataset.g]=+b.dataset.i;calc();});});
  LP.querySelectorAll('.lp-q button').forEach(function(b){b.addEventListener('click',function(){q=Math.max(1,Math.min(MAXQ,q+ +b.dataset.q));calc();});});
  $('.lp-x').onclick=closeLP;
  $('.lp-go').onclick=function(){var r=calc();if(!r)return;
    if(S.form){if(!$('.lp-name').value.trim()){lpNeed('.lp-name','Please enter your name.');return;}if(!lpMail())return;if(!$('.lp-adr').value.trim()){lpNeed('.lp-adr','Please enter your shipping address.');return;}}
    var name=P.t+(P.y?', '+P.y:''),msg=$('.lp-msg').value.trim();
    var l=['Hello Leon,','','I would like to order:','',name+' ('+P.c+')','Size: '+(r.z.label||''),'Quantity: '+q];
    if(r.sum!=null)l.push('Price: '+money(r.sum));
    if(r.o)l.push('Shipping to '+r.o[0]+': '+(r.ship!=null?money(r.ship):'on request'));
    if(r.sum!=null&&(!r.o||r.ship!=null))l.push('Total: '+money(r.sum+(r.ship||0)));
    l.push('','Name: '+$('.lp-name').value.trim(),'Shipping address:',$('.lp-adr').value.trim());
    if(S.form)l.push('','Email: '+$('.lp-mail').value.trim());
    if(msg)l.push('','Note: '+msg);
    l.push('','Thank you!');
    var url='mailto:'+LICENSE_MAIL+'?subject='+encodeURIComponent('Order: '+name+(r.z.label?' – '+r.z.label:''))+'&body='+encodeURIComponent(l.join('\r\n'));
    if(S.form){sendForm({subj:'Order: '+name+(r.z.label?' – '+r.z.label:''),text:l.join('\n'),name:$('.lp-name').value.trim(),mail:$('.lp-mail').value.trim(),mailto:url,done:'Your order request for '+P.t+' has been sent.'});return;}
    LP.dataset.mail=url;if(!window.LJD_TEST)location.href=url;};
  calc();LP.classList.add('on');LP.scrollTop=0;LP._back=back;$('.lp-x').focus({preventScroll:true});
}
function licensePanel(items){
  var L=S.lic;if(!L||!L.pl||!L.pl.length){location.href=licOld(items[0]);return;}
  var byId={};ALL.forEach(function(a){byId[a.id.toLowerCase()]=a;});
  lpBase('Licensing request');
  var SHOW=!!L.show,PL=SHOW?L.pl:L.pl.concat([['Other · special request',0]]);
  var st={use:0,pl:-1,reach:1};
  function opts(name,arr,fmt){return arr.map(function(o,i){var lab=o[0].split(' · ');return'<button type="button" data-g="'+name+'" data-i="'+i+'"><span>'+esc(lab[0])+(lab[1]?' <i>'+esc(lab[1])+'</i>':'')+'</span>'+(fmt?'<em>'+fmt(o[1])+'</em>':'')+'</button>';}).join('');}
  LP.innerHTML='<div class="lp-box"><button type="button" class="lp-x" aria-label="schließen">×</button>'+
    '<div class="lp-h">LICENSE REQUEST</div>'+
    '<div class="lp-imgs"></div>'+
    '<label class="lp-l">Image ID(s)<input class="lp-ids" type="text" autocomplete="off" spellcheck="false"></label><div class="lp-hint">Add more IDs separated by commas'+(SHOW?' — each additional image −'+L.disc+' %':'')+'</div>'+
    '<div class="lp-l">Use</div><div class="lp-g lp-2">'+opts('use',L.use,SHOW&&function(v){return v===1?'':'× '+String(v).replace('.',',');})+'</div>'+
    '<div class="lp-l">Placement</div><div class="lp-g">'+opts('pl',PL,SHOW&&function(v){return v?eur(v):'';})+'</div>'+
    '<div class="lp-l">Reach</div><div class="lp-g lp-3">'+opts('reach',L.reach,SHOW&&function(v){return v===1?'':'× '+String(v).replace('.',',');})+'</div>'+
    '<label class="lp-l">Note / special requests <span class="lp-opt">optional</span><textarea class="lp-note" rows="3" placeholder="Publication, date, exclusivity, duration, print run …"></textarea></label>'+
    (S.form?'<label class="lp-l">Name / company<input class="lp-ids lp-name" type="text" autocomplete="name"></label>'+fEmail()+fTrap():'')+
    '<div class="lp-sum"><span class="lp-p">Select a placement</span><span class="lp-n"></span></div>'+
    '<div class="lp-err" role="alert"></div>'+
    '<button type="button" class="lp-go" disabled>'+(S.form?'Send request':SHOW?'Request via email':'Request a quote')+'</button>'+
    '<div class="lp-foot">'+(SHOW?'One-time use, print and digital in context. Exclusive rights, longer periods, posters and video on request. Final offer by email.':'Every license is quoted individually. Special requests — exclusive rights, longer periods, posters, video or anything not listed? Just add a note and we will prepare a tailored offer right away.')+(S.form?' Your details are only used to answer your request.':'')+'</div></div>';
  var ids=LP.querySelector('.lp-ids');ids.value=items.map(function(x){return x.id;}).join(', ');
  function chosen(){return ids.value.split(/[\s,;]+/).map(function(t){t=t.trim().toLowerCase();if(/^\d{3,5}$/.test(t))t='ljd-'+t;return byId[t];}).filter(function(a,i,arr){return a&&arr.indexOf(a)===i;});}
  function calc(){var im=chosen(),n=im.length;
    LP.querySelector('.lp-imgs').innerHTML=im.slice(0,8).map(function(a){return'<img src="'+esc(a.s)+'" alt="'+esc(a.id)+'" title="'+esc(a.id)+'">';}).join('');
    LP.querySelectorAll('.lp-g button').forEach(function(b){b.classList.toggle('on',st[b.dataset.g]===+b.dataset.i);b.setAttribute('aria-pressed',st[b.dataset.g]===+b.dataset.i?'true':'false');});
    var p=LP.querySelector('.lp-p'),nn=LP.querySelector('.lp-n'),go=LP.querySelector('.lp-go');
    if(st.pl<0||!n){p.textContent=n?'Select a placement':'Enter a valid image ID';nn.textContent='';go.disabled=true;return null;}
    if(!SHOW){p.textContent=n>1?n+' images':'1 image';nn.textContent='We will send you a tailored offer';go.disabled=false;return{im:im};}
    var one=PL[st.pl][1]*L.use[st.use][1]*L.reach[st.reach][1],tot=one+(n-1)*one*(1-L.disc/100);
    p.textContent='Est. '+eur(tot);nn.textContent=(n>1?n+' images · ':'')+'net'+(L.vat?' + '+String(L.vat).replace('.',',')+' % VAT':'');go.disabled=false;
    return{im:im,one:one,tot:tot};}
  LP.querySelectorAll('.lp-g button').forEach(function(b){b.addEventListener('click',function(){st[b.dataset.g]=+b.dataset.i;calc();});});
  ids.addEventListener('input',calc);
  LP.querySelector('.lp-x').onclick=closeLP;
  LP.querySelector('.lp-go').onclick=function(){var r=calc();if(!r)return;
    if(S.form){if(!LP.querySelector('.lp-name').value.trim()){lpNeed('.lp-name','Please enter your name.');return;}if(!lpMail())return;}
    var lab=function(o){return o[0].replace(' · ',' – ');};
    var lines=['Hello Leon,','','I would like to license the following image(s):'];
    r.im.forEach(function(a){lines.push('• '+a.id+' – '+location.origin+'/'+a.p+'/  ('+a.n+')');});
    var note=LP.querySelector('.lp-note').value.trim();
    lines.push('','Use: '+lab(L.use[st.use]),'Placement: '+lab(PL[st.pl]),'Reach: '+lab(L.reach[st.reach]));
    if(SHOW)lines.push('Estimated fee: '+eur(r.tot)+' net'+(L.vat?' (+ '+String(L.vat).replace('.',',')+' % VAT)':'')+(r.im.length>1?' for '+r.im.length+' images':''));
    var nm=S.form?LP.querySelector('.lp-name').value.trim():'',em=S.form?LP.querySelector('.lp-mail').value.trim():'';
    if(S.form)lines.push('','Note / special requests: '+(note||'–'),'','Name / company: '+nm,'Email: '+em);
    else lines.push('','Note / special requests:',note||'','','Publication / client:','Planned publication date:','','Name:','Company / address for invoice:','','Thank you!');
    if(SHOW){lines.push('','———','FEE OVERVIEW (net, one-time use, print + digital in context)');
      L.pl.forEach(function(o){lines.push(lab(o)+': '+eur(o[1]));});
      lines.push('Factors: '+L.use.concat(L.reach).filter(function(o){return o[1]!==1;}).map(function(o){return o[0].split(' · ')[0]+' × '+String(o[1]).replace('.',',');}).join(' · '),
        'Each additional image in the same request: −'+L.disc+' %','Exclusive rights, longer periods, posters and video on request.');}
    var url='mailto:'+LICENSE_MAIL+'?subject='+encodeURIComponent((SHOW?'Licensing request: ':'Quote request: ')+r.im.map(function(a){return a.id;}).join(', '))+'&body='+encodeURIComponent(lines.join('\n'));
    if(S.form){sendForm({subj:(SHOW?'Licensing request: ':'Quote request: ')+r.im.map(function(a){return a.id;}).join(', '),text:lines.join('\n'),name:nm,mail:em,mailto:url,done:'Your request for '+(r.im.length>1?r.im.length+' images':r.im[0].id)+' has been sent.'});return;}
    LP.dataset.mail=url;if(!window.LJD_TEST)location.href=url;};
  calc();LP.classList.add('on');LP.scrollTop=0;
}

/* Link „Print shop“ neben der Suche */
function printShop(f){
  if(!S.shop)return;
  var a=el('a','pshop');a.href='/editions/';a.setAttribute('aria-label','Print shop');
  if(location.pathname.indexOf('/editions/')===0)a.classList.add('on');
  a.textContent='Print shop';
  f.insertBefore(a,f.firstChild);
}
function search(){
  var f=el('form');f.id='srch';f.setAttribute('role','search');
  f.innerHTML='<input type="search" placeholder="'+SEARCH_PH+'" aria-label="search" autocomplete="off">';
  D.getElementById('top').appendChild(f);
  printShop(f);
  var cnt=el('button','sr-cnt');cnt.type='button';imgs(ALL.length).split('').forEach(function(c){var s=el('span');s.setAttribute('aria-hidden','true');s.textContent=c===' '?'\u00a0':c;cnt.appendChild(s);});cnt.setAttribute('aria-label',imgs(ALL.length)+' online, open archive');cnt.addEventListener('click',function(){archive(cnt);});f.insertBefore(cnt,f.querySelector('input'));
  var inp=f.querySelector('input'),t;
  function auf(){clearTimeout(t);var q=inp.value;if(!q.trim())return;inp.value='';archive(inp,q);}
  inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(auf,350);});
  f.addEventListener('submit',function(e){e.preventDefault();auf();});
}
/* Archiv: alle Bilder oder nach Themen (S.th aus _themen.txt) */
function imgs(n){return n+(n===1?' image':' images');}
/* ===== Archiv als Datenbank: links Filter, rechts Raster oder Liste, mehrere Bilder wählen und zusammen anfragen ===== */
var DB={q:'',f:{},auf:{Section:1,Topic:1},v:'grid',sel:[],mail:'',note:'',list:[]};
try{var dbS=JSON.parse(sessionStorage.getItem('ljd-db'));if(dbS){DB.sel=dbS.sel||[];DB.v=dbS.v==='list'?'list':'grid';}}catch(e){}
DB.merk=function(){try{sessionStorage.setItem('ljd-db',JSON.stringify({sel:DB.sel,v:DB.v}));}catch(e){}};
DB.offen=function(){var o=D.getElementById('sra');return!!(o&&o.classList.contains('on'));};
function dbMed(m){return{"DIE ZEIT": "Die Zeit", "MANAGER MAGAZIN": "Manager Magazin", "DER SPIEGEL": "Der Spiegel", "ZEIT ONLINE": "Zeit Online", "SÜDDEUTSCHE ZEITUNG BUCH ZWEI": "Süddeutsche Zeitung Buch Zwei", "FLUTER": "fluter", "TAZ": "taz", "ZEITMAGAZIN": "Zeitmagazin", "BERLINER ZEITUNG": "Berliner Zeitung", "ZEIT CAMPUS": "Zeit Campus"}[m]||m;}
function dbJahr(y){return y.replace('ONGOING','ongoing');}
function dbTitel(t){var i=t.indexOf(' – ');return i>0?[t.slice(0,i),t.slice(i+3)]:[t,''];}
function dbArt(s){return s==='PROJECTS'?'Projects':'Commissions';}
/* Filter: Name → Liste von [Bezeichnung, {Bildplatz:1}, Unterpunkte] */
var DBG=null;
function dbGruppen(){
  if(DBG)return DBG;
  function nach(fn){var m={};ALL.forEach(function(x,i){var k=fn(S.p[x.p]);if(k)(m[k]=m[k]||{})[i]=1;});return m;}
  function liste(m,s){return Object.keys(m).sort(s).map(function(k){return[k,m[k]];});}
  function menge(a){var m={};a.forEach(function(i){m[i]=1;});return m;}
  var abc=function(a,b){return a.localeCompare(b,'de');};
  DBG=[['Section',liste(nach(function(p){return dbArt(p.s);}),abc)]];
  var th=[],eig=[];(S.th||[]).forEach(function(t){
    if(/^(People|Places|Picture type)$/.test(t[0])){var ei=t[1].map(function(u){return[u[0],menge(u[1])];});if(t[0]==='Picture type'&&S.p.diary){var di={};ALL.forEach(function(x,i){if(x.p==='diary')di[i]=1;});ei.push(['Diary',di]);}eig.push([t[0],ei]);return;}
    var alle={},un=t[1].map(function(u){u[1].forEach(function(i){alle[i]=1;});return[u[0],menge(u[1])];});th.push([t[0],alle,un]);});
  if(th.length)DBG.push(['Topic',th]);
  eig.sort(function(a,b){var r=['Picture type','Places','People'];return r.indexOf(a[0])-r.indexOf(b[0]);});DBG=DBG.concat(eig);
  DBG.push(['Publication',liste(nach(function(p){return dbMed(p.m||'');}),abc)]);
  DBG.push(['Year',liste(nach(function(p){return dbJahr(p.y||'');}),function(a,b){return b.localeCompare(a);})]);
  return DBG;
}
function dbMenge(g,w){var r=null;dbGruppen().forEach(function(G){if(G[0]===g)G[1].forEach(function(z){if(z[0]===w)r=z[1];(z[2]||[]).forEach(function(u){if(z[0]+' / '+u[0]===w)r=u[1];});});});return r;}
/* alle passenden Bildplätze; ohne = diese Filtergruppe nicht mitrechnen (für die Zahlen links) */
function dbTreffer(ohne){
  var ms=[];Object.keys(DB.f).forEach(function(g){if(g!==ohne){var m=dbMenge(g,DB.f[g]);if(m)ms.push(m);}});
  var su=null;if(DB.q.trim()){su={};var p=new Map();ALL.forEach(function(x,i){p.set(x,i);});find(DB.q).forEach(function(x){su[p.get(x)]=1;});}
  var r=[];for(var i=0;i<ALL.length;i++){if(DB.p&&ALL[i].p!==DB.p)continue;if(su&&!su[i])continue;if(ms.every(function(m){return m[i];}))r.push(i);}return r;
}
function archive(back,q){
  var o=sraBox();if(back)o._back=back;if(DB.vor)DB.v=DB.vor.v;DB.p=DB.vor=null;if(q!=null){DB.q=q;DB.f={};}
  o.classList.add('db');
  o.innerHTML='<header class="db-h"><h2>Archive</h2><input class="db-q" type="search" placeholder="Search images" aria-label="Search images" autocomplete="off" spellcheck="false"><div class="db-v" role="group" aria-label="View"><button type="button" data-v="grid">Grid</button><button type="button" data-v="list">List</button></div><button type="button" class="db-x">Close</button></header>'+
    '<div class="db-m"><nav class="db-s" id="db-s" aria-label="Filter"></nav><main class="db-r"><div class="db-i"><span class="db-n" aria-live="polite"></span><span class="db-c"></span><button type="button" class="db-fk" aria-expanded="false" aria-controls="db-s">Filter</button></div><div class="db-g"></div></main></div>';
  var inp=o.querySelector('.db-q'),t;inp.value=DB.q;
  inp.oninput=function(){clearTimeout(t);t=setTimeout(function(){DB.q=inp.value;dbZeig();},200);};
  inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();clearTimeout(t);DB.q=inp.value;dbZeig();if(mob())inp.blur();}};
  o.querySelector('.db-x').onclick=o._close;
  o.querySelectorAll('.db-v button').forEach(function(b){b.onclick=function(){DB.v=b.dataset.v;DB.merk();dbZeig(1);};});
  var fk=o.querySelector('.db-fk');fk.onclick=function(){var an=o.classList.toggle('db-auf');fk.setAttribute('aria-expanded',an);fk.textContent=an?'Show images':'Filter';o.scrollTop=0;};
  o.classList.remove('db-auf');o.classList.add('on');H.style.overflow='hidden';dbZeig();
  if(q!=null){inp.focus({preventScroll:true});inp.setSelectionRange(q.length,q.length);}else{o.tabIndex=-1;o.focus({preventScroll:true});}
}
/* alle Bilder einer Serie im Archiv; vor = Suche und Filter davor, damit man zurück kann */
function dbSerie(s){if(LB)LB.classList.remove('on');DB.vor={q:DB.q,f:DB.f,v:DB.v,y:D.getElementById('sra').scrollTop,da:DB.da};DB.q='';DB.f={};DB.v='grid';DB.p=s;D.querySelector('#sra .db-q').value='';dbZeig();var c=D.querySelector('#sra .db-zu');if(c)c.focus({preventScroll:true});}
function dbZurueck(){var v=DB.vor;DB.p=DB.vor=null;if(v){DB.q=v.q;DB.f=v.f;DB.v=v.v;DB.da=v.da;}var o=D.getElementById('sra');o.querySelector('.db-q').value=DB.q;dbZeig(1);o.scrollTop=v?v.y:0;}
function dbLink(x){var n=S.p[x.p].i.length;return DB.p||n<2?'':'<button type="button" class="db-ser" data-p="'+esc(x.p)+'" aria-label="View all '+n+' images of '+esc(S.p[x.p].t)+'">All '+n+' images</button>';}
function dbFilter(g,w){if(w==null||DB.f[g]===w)delete DB.f[g];else DB.f[g]=w;dbZeig();}
function dbZeig(bleib){
  var o=D.getElementById('sra'),r=dbTreffer(),list=DB.list=r.map(function(i){return ALL[i];});
  /* links: Filter mit Anzahl */
  var s=o.querySelector('.db-s'),akt=D.activeElement&&s.contains(D.activeElement)?D.activeElement.dataset.k:null;
  s.innerHTML=dbGruppen().map(function(G){
    var g=G[0],m={},w=DB.f[g],auf=DB.auf[g]||w;dbTreffer(g).forEach(function(i){m[i]=1;});
    function zahl(z){var n=0;for(var i in z)if(m[i])n++;return n;}
    function zeile(name,wert,z,un){var n=zahl(z),on=w===wert;if(!n&&!on)return'';return'<button type="button" class="db-z'+(un?' un':'')+(on?' on':'')+'" data-g="'+esc(g)+'" data-w="'+esc(wert)+'" data-k="'+esc(g+'|'+wert)+'" aria-pressed="'+on+'"><span>'+esc(name)+'</span><i>'+n+'</i></button>';}
    return'<section><button type="button" class="db-o" data-o="'+esc(g)+'" data-k="'+esc(g)+'" aria-expanded="'+!!auf+'"><span>'+esc(g)+'</span><i aria-hidden="true">'+(auf?'–':'+')+'</i></button>'+(auf?G[1].map(function(z){
      var h=zeile(z[0],z[0],z[1]);if(z[2]&&w&&(w===z[0]||w.indexOf(z[0]+' / ')===0))h+=z[2].map(function(u){return zeile(u[0],z[0]+' / '+u[0],u[1],1);}).join('');return h;}).join(''):'')+'</section>';}).join('');
  s.querySelectorAll('.db-o').forEach(function(b){b.onclick=function(){var g=b.dataset.o,auf=DB.auf[g]||DB.f[g];DB.auf[g]=auf?0:1;if(auf&&DB.f[g])delete DB.f[g];dbZeig(1);};});
  s.querySelectorAll('.db-z').forEach(function(b){b.onclick=function(){dbFilter(b.dataset.g,b.dataset.w);};});
  if(akt!=null)s.querySelectorAll('button').forEach(function(b){if(b.dataset.k===akt)b.focus({preventScroll:true});});
  /* oben: Anzahl und aktive Filter */
  o.querySelector('.db-n').textContent=imgs(list.length);
  var c=o.querySelector('.db-c'),fs=Object.keys(DB.f);
  c.innerHTML=(DB.p?'<button type="button" class="db-zu" aria-label="Remove series '+esc(S.p[DB.p].t)+'">'+esc(dbTitel(S.p[DB.p].t)[0])+' ×</button>'+(DB.vor&&(DB.vor.q.trim()||Object.keys(DB.vor.f).length)?'<button type="button" class="db-zu db-zr">← Back to results</button>':''):'')+(DB.q.trim()?'<button type="button" data-q="1" aria-label="Remove search">“'+esc(DB.q.trim())+'” ×</button>':'')+fs.map(function(g){return'<button type="button" data-g="'+esc(g)+'" aria-label="Remove filter '+esc(DB.f[g])+'">'+esc(DB.f[g].split(' / ').pop())+' ×</button>';}).join('')+(fs.length+(DB.q.trim()?1:0)>1?'<button type="button" class="db-al">Clear all</button>':'');
  c.querySelectorAll('button').forEach(function(b){b.onclick=function(){if(b.classList.contains('db-zu')){dbZurueck();return;}if(b.dataset.g){dbFilter(b.dataset.g);return;}DB.q='';o.querySelector('.db-q').value='';if(!b.dataset.q)DB.f={};dbZeig();};});
  o.querySelectorAll('.db-v button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v===DB.v);});
  /* rechts: Bilder */
  var g=o.querySelector('.db-g');g.className='db-g '+DB.v;
  function wahl(x){return'<label class="db-w"><input type="checkbox" data-id="'+esc(x.id)+'" aria-label="Select '+esc(x.id)+'"><span>'+esc(x.id)+'</span></label>';}
  function bild(x,i){var t=S.p[x.p].t;return'<button type="button" class="db-b" data-i="'+i+'" aria-label="View '+esc(x.id+', '+t)+'"><img decoding="async"'+(i<10?' fetchpriority="high"':'')+' src="'+esc(x.s)+'" width="'+x.w+'" height="'+x.h+'" alt=""></button>';}
  /* immer nur eine Portion aufbauen; beim Scrollen kommt die nächste, lange bevor man unten ist */
  function zeile(x,i){var p=S.p[x.p],t=dbTitel(p.t);
    return'<article class="db-e" data-id="'+esc(x.id)+'">'+wahl(x)+bild(x,i)+'<p class="db-t">'+esc(t[0])+(t[1]?' <span>'+esc(t[1])+'</span>':'')+dbLink(x)+'</p><p class="db-p">'+esc(p.m?dbMed(p.m):'Personal project')+'</p><p class="db-y">'+esc(dbJahr(p.y))+'</p><button type="button" class="db-l" data-i="'+i+'" aria-label="License '+esc(x.id)+'">License</button></article>';}
  function kachel(x,i){var p=S.p[x.p];
    return'<article data-id="'+esc(x.id)+'">'+bild(x,i)+'<div class="db-u">'+wahl(x)+'<button type="button" class="db-l" data-i="'+i+'" aria-label="License '+esc(x.id)+'">License</button></div><p class="db-t">'+esc(dbTitel(p.t)[0])+'</p><p class="db-p">'+esc((p.m?dbMed(p.m)+', ':'')+dbJahr(p.y))+'</p>'+dbLink(x)+'</article>';}
  var da=0;function mehr(n){var h='',e=Math.min(list.length,da+n);for(;da<e;da++)h+=(DB.v==='list'?zeile:kachel)(list[da],da);g.insertAdjacentHTML('beforeend',h);DB.da=da;}
  g.innerHTML=!list.length?'<p class="db-0">No images found. Try another word or remove a filter.</p>':DB.v==='list'?'<div class="db-e db-k" aria-hidden="true"><span>No.</span><span></span><span>Title</span><span>Publication</span><span>Year</span><span></span></div>':'';
  mehr(bleib?Math.max(40,DB.da||0):40);
  o.onscroll=function(){if(da<list.length&&o.scrollTop+o.clientHeight>o.scrollHeight-2400){mehr(40);dbHaken();}};
  g.onclick=function(e){var q=e.target.closest('.db-ser');if(q){dbSerie(q.dataset.p);return;}var b=e.target.closest('.db-b'),l=e.target.closest('.db-l');if(b)lightbox(DB.list,+b.dataset.i);else if(l)licensePanel([DB.list[+l.dataset.i]]);};
  g.onchange=function(e){var id=e.target.dataset.id;if(id)dbWahl(id,e.target.checked);};
  if(!bleib)o.scrollTop=0;dbBar();
}
function dbHaken(){D.querySelectorAll('#sra article').forEach(function(a){var an=DB.sel.indexOf(a.dataset.id)>=0;a.classList.toggle('an',an);a.querySelector('input').checked=an;});}
function dbWahl(id,an){var i=DB.sel.indexOf(id);if(an&&i<0)DB.sel.push(id);if(!an&&i>=0)DB.sel.splice(i,1);DB.merk();dbBar();}
/* Leiste unten: Anzahl und „Request images“, erst danach E-Mail und Zweck */
function dbBar(){
  var o=D.getElementById('sra');if(!o)return;var by={};ALL.forEach(function(x){by[x.id]=x;});
  var s=DB.sel=DB.sel.filter(function(i){return by[i];}),u=o.querySelector('.db-a');
  dbHaken();
  if(u&&u.classList.contains('dank')){if(!s.length)return;u.remove();u=null;}
  if(!u){
    u=el('form','db-a','<div class="db-a1"><b aria-live="polite"></b><button type="button" class="db-cl">Clear</button><button type="button" class="db-go">Request images</button></div><div class="db-a2"><div class="db-mi"></div><div class="db-f"><label>Your email<input class="db-em" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false"></label><label>What are they for?<input class="db-no" type="text" placeholder="Publication, date, size …"></label><input class="db-hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit" class="db-se">Send request</button></div><p class="db-er" role="alert"></p><p class="db-d">Your details are only used to answer your request. <a href="/privacy-policy/" target="_blank" rel="noopener">Privacy policy</a></p></div>');
    u.noValidate=true;o.appendChild(u);var m=u.querySelector('.db-em'),n=u.querySelector('.db-no');m.value=DB.mail;n.value=DB.note;
    m.oninput=function(){DB.mail=m.value;u.querySelector('.db-er').textContent='';};n.oninput=function(){DB.note=n.value;};
    u.querySelector('.db-cl').onclick=function(){DB.sel=[];DB.merk();dbBar();};
    u.querySelector('.db-go').onclick=function(){var an=u.classList.toggle('auf');this.textContent=an?'Back to images':'Request images';if(an)m.focus();};
    u.onsubmit=function(e){e.preventDefault();if(u.classList.contains('auf'))dbSend(u);};}
  u.classList.toggle('on',!!s.length);o.classList.toggle('db-an',!!s.length);
  if(!s.length){u.classList.remove('auf');u.querySelector('.db-go').textContent='Request images';}
  u.querySelector('b').textContent=s.length+' selected';
  var t=u.querySelector('.db-mi');t.innerHTML=s.map(function(i){return'<button type="button" data-id="'+esc(i)+'" aria-label="Remove '+esc(i)+'"><img alt="" src="'+esc(by[i].s)+'"><span>'+esc(i)+' ×</span></button>';}).join('');
  t.querySelectorAll('button').forEach(function(b){b.onclick=function(){dbWahl(b.dataset.id,false);};});
}
function dbSend(u){
  var by={},F=S.form,m=u.querySelector('.db-em').value.trim(),n=u.querySelector('.db-no').value.trim(),err=u.querySelector('.db-er'),go=u.querySelector('.db-se');
  ALL.forEach(function(x){by[x.id]=x;});var s=DB.sel.filter(function(i){return by[i];});
  if(!MAILRE.test(m)){err.textContent='Please enter your email address.';u.querySelector('.db-em').focus();return;}
  var subj='Image request: '+imgs(s.length),kopf='Hello Leon,\n\nI would like to request '+(s.length>1?'these '+s.length+' images':'this image')+':\n',ende='\n\nFor: '+(n||'–')+'\n\nEmail: '+m;
  var text=kopf+s.map(function(i){var x=by[i];return'• '+i+' – '+S.p[x.p].t+' – '+location.origin+'/'+x.p+'/  ('+x.n+')';}).join('\n')+ende;
  var mailto='mailto:'+LICENSE_MAIL+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(kopf+s.map(function(i){return'• '+i;}).join('\n')+ende);
  var test=window.LJD_TEST||(F&&F.t);if(test)window.DB_TEST={subj:subj,text:text,mail:m};
  function ok(){DB.sel=[];DB.note='';DB.merk();u.classList.add('dank','on');u.classList.remove('auf');
    u.innerHTML='<div class="db-a1"><p role="status">Thank you. Your request for '+imgs(s.length)+' has been sent. I will reply to '+esc(m)+'.'+(test?' [Test mode: nothing was sent.]':'')+'</p><button type="button" class="db-cl">Close</button></div>';
    u.querySelector('.db-cl').onclick=function(){u.remove();D.getElementById('sra').classList.remove('db-an');};dbBar();u.querySelector('.db-cl').focus();}
  if(u.querySelector('.db-hp').value){ok();return;}
  if(!F&&!test){location.href=mailto;return;}
  var sperre=function(z){go.disabled=z;go.textContent=z?'Sending …':'Send request';};err.textContent='';sperre(true);
  if(test){setTimeout(ok,700);return;}
  var C=new AbortController(),T=setTimeout(function(){C.abort();},20000);
  fetch(F.u,{method:'POST',signal:C.signal,headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:F.k,subject:subj,from_name:'dreischulte.com',email:m,message:text})})
    .then(function(r){return r.json().catch(function(){return{};}).then(function(j){if(!r.ok||j.success!==true)throw 0;});}).then(function(){clearTimeout(T);ok();})
    .catch(function(){clearTimeout(T);sperre(false);err.innerHTML='Sending did not work. Please try again or <a href="'+esc(mailto)+'">send it by email</a>.';});
}

function sraBox(){
  var o=D.getElementById('sra');if(o)return o;
  o=el('div');o.id='sra';D.body.appendChild(o);
  o._close=function(){o.classList.remove('on');H.style.overflow='';if(o._back){o._back.focus({preventScroll:true});o._back=null;}};
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&o.classList.contains('on')&&!(LB&&LB.classList.contains('on'))&&!(LP&&LP.classList.contains('on')))o._close();},true);
  return o;
}
/* Eigener Mauszeiger (nur mit Maus/Trackpad) */
function cursor(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  /* Safari vergisst den versteckten Zeiger nach Fensterwechsel/Klick: kurz einen anderen unsichtbaren Zeiger setzen, damit er neu angewendet wird */
  var nT=0;function nudge(){H.classList.add('cur-nudge');clearTimeout(nT);nT=setTimeout(function(){H.classList.remove('cur-nudge');},60);}
  addEventListener('focus',nudge);addEventListener('pageshow',nudge);D.addEventListener('visibilitychange',function(){if(!D.hidden)nudge();});D.addEventListener('mouseenter',nudge);addEventListener('mouseup',nudge);
  var c=el('div');c.id='cur';c.appendChild(el('div')).id='cur-dot';c.appendChild(el('div')).id='cur-arr';D.body.appendChild(c);
  var tx=-99,ty=-99,x=-99,y=-99,shown=false,last=0,raf=0,SEL='a,button,[role="button"],.acc-h,#pj figure,.fr,label,select,#fl,#sra figure';
  function step(t){var dt=last?Math.min(t-last,64):16.7;last=t;var k=1-Math.pow(.75,dt/16.7);x+=(tx-x)*k;y+=(ty-y)*k;
    if(Math.abs(tx-x)<.1&&Math.abs(ty-y)<.1){x=tx;y=ty;}c.style.transform='translate3d('+x+'px,'+y+'px,0)';
    if(x===tx&&y===ty){raf=0;last=0;return;}raf=requestAnimationFrame(step);}
  D.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;tx=e.clientX;ty=e.clientY;if(e.buttons){x=tx;y=ty;}
    if(!shown){x=tx;y=ty;shown=true;c.classList.add('on');}H.classList.add('has-cur');if(!raf)raf=requestAnimationFrame(step);},{passive:true});
  // sofort an der letzten Position der vorigen Seite zeigen
  try{var lp=JSON.parse(sessionStorage.getItem('ljd-cur')||'null');if(lp){tx=x=lp[0];ty=y=lp[1];shown=true;c.style.transform='translate3d('+x+'px,'+y+'px,0)';c.classList.add('on');}}catch(e){}
  addEventListener('pagehide',function(){try{sessionStorage.setItem('ljd-cur',JSON.stringify([tx,ty]));}catch(e){}});
  D.documentElement.addEventListener('mouseleave',function(){c.classList.remove('on');shown=false;H.classList.remove('has-cur');});
  D.addEventListener('mouseover',function(e){var t=e.target.closest&&e.target.closest(SEL);c.classList.toggle('big',!!t);});
  D.addEventListener('pointerdown',function(){c.classList.add('down');});
  D.addEventListener('pointerup',function(){c.classList.remove('down');});
}
/* Name glitzert: ein Lichtstreif gleitet beim Scrollen weich über die Schrift */
function glitter(){
  var a=D.getElementById('name');if(!a)return;
  /* Name bleibt immer als normale Schrift stehen; das Glitzern liegt nur als Schicht darüber (Safari verschluckt sonst manchmal die ganze Schrift) */var txt=a.textContent,g=el('span','gl'),gs=el('span','gl-s');g.textContent=txt;gs.textContent=txt;gs.setAttribute('aria-hidden','true');g.appendChild(gs);a.textContent='';a.appendChild(g);
  var ph=.83,v=0,dir=1,raf=0,last=0,ly=scrollY,lty=null;
  function set(){var w=g.offsetWidth*3;gs.style.backgroundPosition=(-(ph%1)*w)+'px 0';gs.style.setProperty('--gl',Math.min(1,Math.abs(v)*14).toFixed(3));}
  function step(t){var dt=last?Math.min(t-last,64)/16.7:1;last=t;
    ph+=v*dt;v*=Math.pow(.94,dt);
    // in Ruhe gleitet der Streif sanft aus der Schrift hinaus (Phase .83 = unsichtbar)
    if(Math.abs(v)<.012){var tgt=(dir>0?Math.ceil(ph-.83):Math.floor(ph-.83))+.83,rem=tgt-ph,sp=Math.max(.0025,Math.min(.012,Math.abs(rem)*.07))*dt;
      if(Math.abs(rem)<=sp){ph=tgt;v=0;set();raf=0;last=0;return;}v=0;ph+=dir*sp;}
    set();raf=requestAnimationFrame(step);}
  function kick(d){if(d)dir=d>0?1:-1;v+=Math.max(-.02,Math.min(.02,d*.00012));v=Math.max(-.045,Math.min(.045,v));if(!raf)raf=requestAnimationFrame(step);}
  addEventListener('scroll',function(){var y=scrollY;kick(y-ly);ly=y;},{passive:true});
  addEventListener('wheel',function(e){if(scrollY<=0||innerHeight+scrollY>=D.documentElement.scrollHeight-1)kick(e.deltaY||e.deltaX);},{passive:true});
  addEventListener('touchmove',function(e){var y=e.touches[0].clientY;if(lty!=null)kick((lty-y)*2);lty=y;},{passive:true});
  addEventListener('touchend',function(){lty=null;},{passive:true});
  set();setTimeout(function(){kick(120);},900);
}

/* Handy: Stern oben rechts öffnet das Menü (alle Reiter + Suche) */
function mobileNav(){
  if(!mob())return;
  H.classList.add('m-nav');
  var b=el('button','','<span class="st"><span></span><span></span><span></span></span>');b.id='mstar';b.setAttribute('aria-label','Menü');D.body.appendChild(b);
  var home=el('nav','mnav-panel');home.id='home';home.setAttribute('aria-label','Menu');
  home.innerHTML='<ul class="mn">'+[['Info','/info/'],['Commissions','/commissions/'],['Projects','/projects/'],['Books','/books/'],['Diary','/diary/']].map(function(l){return'<li><a href="'+l[1]+'"'+(location.pathname===l[1]?' aria-current="page"':'')+'>'+l[0]+'</a></li>';}).join('')+'</ul><p class="mn2"><a href="mailto:'+LICENSE_MAIL+'">Mail</a> <a href="tel:+4917631620684">Call</a> <a href="https://www.instagram.com/leondreischulte/" target="_blank" rel="noopener">Instagram</a> <a href="/imprint/">Imprint</a> <a href="/privacy-policy/">Privacy policy</a></p>';
  D.body.appendChild(home);
  function set(o){H.classList.toggle('mnav-open',o);b.classList.toggle('open',o);if(o)home.scrollTop=0;}
  b.addEventListener('click',function(){set(!H.classList.contains('mnav-open'));});
  D.addEventListener('keydown',function(e){if(e.key==='Escape')set(false);});
}

function moveSearch(){
  var home=D.getElementById('home'),f=D.getElementById('srch');if(!home||!f||!H.classList.contains('m-nav'))return;
  var w=D.getElementById('msr')||el('div');w.id='msr';w.appendChild(f);
  home.insertBefore(w,home.firstChild);
}

/* Start */
function run(){
  glitter();
  // gesperrt: erst nach dem Passwort die Seite aufbauen, damit vorher nur die Loader-Bilder laden
  if(H.classList.contains('locked')){loader(page);return;}
  page();loader();
}

/* Shop: Übersicht filtern, Produktseite (Größe wählen, Kaufen über Stripe-Link oder per E-Mail) */
function shop(){
  var sh=D.getElementById('shop');
  if(sh){var tabs=sh.querySelectorAll('.sh-tabs button'),cards=sh.querySelectorAll('.sc');
    function sel(c){tabs.forEach(function(b){b.classList.toggle('on',b.dataset.cat===c);});cards.forEach(function(a){a.style.display=!c||a.dataset.cat===c?'':'none';});}
    tabs.forEach(function(b){b.addEventListener('click',function(){sel(b.dataset.cat);history.replaceState(null,'',b.dataset.cat?'#'+b.dataset.cat:location.pathname);});});
    var h=decodeURIComponent(location.hash.slice(1));if(h&&[].some.call(tabs,function(b){return b.dataset.cat===h;}))sel(h);}
  var pr=D.getElementById('prod');if(!pr)return;
  var P;try{P=JSON.parse(D.getElementById('prod-data').textContent);}catch(x){return;}
  var cur=0,price=pr.querySelector('.pr'),buy=pr.querySelector('.pi-buy');
  function upd(){var z=P.sz[cur];if(!z)return;if(price)price.textContent=z.price!=null?'€ '+String(z.price).replace('.',','):'';
    if(buy&&buy.dataset.mail==='order')buy.textContent=z.link?'Buy now':'Order';}
  pr.querySelectorAll('.pi-sz button').forEach(function(b){b.addEventListener('click',function(){cur=+b.dataset.i;pr.querySelectorAll('.pi-sz button').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');});upd();});});
  upd();
  if(buy){buy.tabIndex=0;buy.setAttribute('role','button');buy.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();buy.click();}});}
  if(buy)buy.addEventListener('click',function(e){e.preventDefault();var z=P.sz[cur]||{},name=P.t+(P.y?', '+P.y:''),url;
    if(buy.dataset.mail==='order'&&z.link){url=z.link;}
    else if(buy.dataset.mail==='order'){orderPanel(P,cur,buy);return;}
    else if(S.form){notifyPanel(P,buy);return;}
    else{url='mailto:'+LICENSE_MAIL+'?subject='+encodeURIComponent('Next edition: '+name)+'&body='+encodeURIComponent('Hello Leon,\n\nplease let me know about the next edition / restock of '+name+'.\n\nThank you!');}
    buy.dataset.go=url;if(!window.LJD_TEST)location.href=url;});
  var figs=[].slice.call(pr.querySelectorAll('.pg img')),list=figs.map(function(im){return{s:im.currentSrc||im.src,l:im.dataset.l};});
  figs.forEach(function(im,i){im.addEventListener('click',function(){list[i].s=im.currentSrc||im.src;lightbox(list,i);});});
  pfeile(figs);
}
/* ===== Ruhe: nach 30 s Reiter zu, nach 45 s Bildschirmschoner · RANDOM GAME: eins von 5 Spielen ===== */
var IDLE_CLOSE=30000,IDLE_SAVER=45000;
function idle(){
  if(!ALL.length)return;
  try{if(sessionStorage.getItem('ljd-idle-test')){IDLE_CLOSE=3000;IDLE_SAVER=6000;}}catch(e){}/* nur zum Testen */
  var t1=0,t2=0,ss=null,cur=null,stop=null;
  var IMGS=ALL.filter(function(x){return !x.a&&x.w&&x.h&&!(S.p[x.p]&&S.p[x.p].x);});
  function busy(){return DB.offen()||D.getElementById('fl')||D.querySelector('dialog[open]')||(D.getElementById('lb')&&D.getElementById('lb').classList.contains('on'))||(D.getElementById('licp')&&D.getElementById('licp').classList.contains('on'));}
  function closeAll(){
    if(busy()||ss)return;
    var any=D.querySelectorAll('.acc.open:not(.pi-acc)');
    any.forEach(function(a){a.classList.remove('open');});
    if(any.length)try{sessionStorage.removeItem('ljd-acc');}catch(e){}
    if(H.classList.contains('mnav-open')){var m=D.getElementById('mstar');if(m)m.click();}
  }
  function arm(){clearTimeout(t1);clearTimeout(t2);if(ss)return;t1=setTimeout(closeAll,IDLE_CLOSE);t2=setTimeout(saver,IDLE_SAVER);}
  var lx=-1,ly=-1;
  function act(e){
    if(e&&e.type==='mousemove'){if(Math.abs(e.clientX-lx)+Math.abs(e.clientY-ly)<4)return;lx=e.clientX;ly=e.clientY;}
    if(ss)return;
    arm();
  }
  ['mousemove','mousedown','keydown','wheel','touchstart','scroll'].forEach(function(ev){addEventListener(ev,act,{passive:ev!=='keydown',capture:true});});
  arm();

  /* gemeinsame Bühne: oben Name/Status/Close, unten Name, Hinweis und der License-Knopf (bleibt immer) */
  function shell(){
    if(ss)return ss;
    ss=el('div','','<div class="mg-top"><span class="mg-name"></span><span class="mg-st"></span><button type="button" class="mg-x">Close ×</button></div><div class="mg-stage"></div>'+
      '<div class="ss-bar"><span class="ss-me">Leon Joshua Dreischulte</span><span class="ss-mid"></span><button type="button" class="ss-lic">License this image</button></div>');
    ss.id='ss';D.body.appendChild(ss);ss.dataset.t=Date.now();
    requestAnimationFrame(function(){if(ss)ss.classList.add('on');});/* kann schon wieder geschlossen sein */
    ss.querySelector('.mg-x').addEventListener('click',close);
    ss.querySelector('.ss-lic').addEventListener('click',function(e){e.stopPropagation();var x=cur&&cur.id?cur:IMGS[Math.random()*IMGS.length|0];close();setTimeout(function(){licensePanel([x]);},50);});
    D.addEventListener('keydown',gameKey,true);
    return ss;
  }
  function setCur(x){cur=x;if(ss){var b=ss.querySelector('.ss-lic');b.innerHTML='License this image'+(x&&x.id?' <b>'+esc(x.id)+'</b>':'');}}
  function clean(){if(stop){try{stop();}catch(e){}stop=null;}}
  function close(){if(!ss)return;clean();var o=ss;ss=null;o.classList.remove('on');setTimeout(function(){o.remove();},600);D.removeEventListener('keydown',gameKey,true);lx=-1;ly=-1;arm();}
  function gameKey(e){if(e.key==='Escape'){e.preventDefault();close();}}

  /* nach der Ruhezeit startet direkt ein Memory (kein Bildschirmschoner mehr) */
  function saver(){if(busy()||D.hidden){arm();return;}play(0);}

  /* ---------- Spiele ---------- */
  var GAMES=[['MEMORY',memory,'Find the pairs']];
  function play(i){
    shell();clean();ss.classList.add('game');ss.dataset.t=Date.now();
    i=0;var G=GAMES[0];
    ss.querySelector('.mg-name').textContent=G[0];ss.querySelector('.ss-mid').textContent=G[2];
    var old=ss.querySelector('.mg-win');if(old)old.remove();
    var st=ss.querySelector('.mg-st');st.textContent='';
    var stage=ss.querySelector('.mg-stage');stage.innerHTML='';stage.className='mg-stage g-'+G[0].toLowerCase();
    var api={board:function(h){st.innerHTML=h;},hint:function(t){ss.querySelector('.ss-mid').textContent=t;},cur:setCur,end:function(head,sub){
      var w=el('div','mg-win','<p>'+esc(head)+(sub?'<br><em>'+esc(sub)+'</em>':'')+'</p><div><button type="button" class="mg-again">Play again</button><button type="button" class="mg-back">Back to site</button></div>');
      stage.appendChild(w);requestAnimationFrame(function(){w.classList.add('on');});
      w.querySelector('.mg-again').addEventListener('click',function(){play(i);});
      w.querySelector('.mg-back').addEventListener('click',close);}};
    stop=G[1](stage,api)||null;
  }
  window.LJD_GAME=function(){play(0);};
  function pick(n){return shuffle(IMGS.slice()).slice(0,n);}

  /* MEMORY für zwei: abwechselnd aufdecken, wer ein Paar findet, darf nochmal.
     9 Paare (ungerade), damit es immer einen Gewinner gibt. Bilder im Originalformat. */
  var starter=1;
  function memory(stage,api){
    var n=9,pics=pick(n),cards=shuffle(pics.concat(pics)),pts=[0,0],who=starter=1-starter,open=[],lock=false,over=false;
    var g=el('div','mg-grid '+(innerWidth<innerHeight?'c3':'c6'));stage.appendChild(g);
    function show(){
      api.board([0,1].map(function(p){return'<span class="mg-p'+(p===who&&!over?' on':'')+'">Player '+(p+1)+' <b>'+pts[p]+'</b></span>';}).join(''));
      api.hint(over?'':'Player '+(who+1)+' — '+(open.length===1?'find the second one':'your turn'));}
    show();
    cards.forEach(function(x){
      var c=el('button','mg-c','<span class="mg-f mg-b">*</span><span class="mg-f mg-i"><img alt="" src="'+esc(x.s||x.m)+'"></span>');c.type='button';c._x=x;
      c.addEventListener('click',function(){
        if(lock||c.classList.contains('up'))return;
        c.classList.add('up');open.push(c);api.cur(x);
        if(open.length<2){show();return;}
        lock=true;var a=open[0],b=open[1];
        if(a._x===b._x)setTimeout(function(){
          [a,b].forEach(function(o){o.classList.add('ok');o.appendChild(el('span','mg-own',String(who+1)));});
          pts[who]++;open=[];lock=false;over=pts[0]+pts[1]===n;show();
          if(over)api.end('Player '+(pts[0]>pts[1]?1:2)+' wins',Math.max(pts[0],pts[1])+' : '+Math.min(pts[0],pts[1]));},350);
        else setTimeout(function(){a.classList.remove('up');b.classList.remove('up');open=[];lock=false;who=1-who;show();},950);
      });
      g.appendChild(c);
    });
  }

}

/* Kopfzeile, Tastenhinweis und Handy-Stern je nach Foto darunter weiß oder dunkel */
function kontrast(){
  var cv=el('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});cv.width=cv.height=48;var maps={};
  function map(im){ // Foto auf 48 × 48 Helligkeitswerte verkleinern (einmal je Bild)
    var k=im.currentSrc||im.src;if(maps[k])return maps[k];if(!im.complete||!im.naturalWidth)return null;
    try{cx.clearRect(0,0,48,48);cx.drawImage(im,0,0,48,48);var d=cx.getImageData(0,0,48,48).data,o=[];if(d[4*(24*48+24)+3]<255)return null;/* Safari: noch nicht entpackt, gleich nochmal versuchen */
      for(var i=0;i<d.length;i+=4)o.push(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]);return maps[k]=o;}catch(e){return null;}
  }
  // 'w' = ganz auf dunklem/mittlerem Foto, 'd' = Seite oder helles Foto, '' = halb auf einem Foto
  function look(e,ims){
    var r=e.getBoundingClientRect(),res='d';
    for(var n=0;n<ims.length;n++){var q=ims[n].r;
      if(q.right<=r.left||q.left>=r.right||q.bottom<=r.top||q.top>=r.bottom)continue;
      if(q.left>r.left+3||q.right<r.right-3||q.top>r.top+3||q.bottom<r.bottom-3){res='';continue;}
      var m=+getComputedStyle(ims[n].im).opacity>.7&&map(ims[n].im);if(!m){res='';continue;}
      var c=function(v){return Math.max(0,Math.min(47,v|0));},x0=c((r.left-q.left)/q.width*48),x1=c((r.right-q.left)/q.width*48),y0=c((r.top-q.top)/q.height*48),y1=c((r.bottom-q.top)/q.height*48),s=0,z=0;
      for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){s+=m[y*48+x];z++;}
      return s/z<150?'w':'d';
    }
    return res;
  }
  // Blaue/rote Seiten: true, wenn das Element überwiegend auf hellem Foto liegt (Seite selbst zählt als dunkel)
  function hell(e,ims){
    var r=e.getBoundingClientRect(),s=0,z=0;if(e.parentNode.id!=='srch'&&e.tagName==='SPAN')r={left:r.left-7,top:r.top,width:r.width+14,height:r.height};/* einzelner Buchstabe: Nachbarn mitzählen, sonst flackert es */
    for(var a=0;a<12;a++)for(var b=0;b<3;b++){var x=r.left+r.width*(a+.5)/12,y=r.top+r.height*(b+.5)/3;z++;
      for(var n=0;n<ims.length;n++){var q=ims[n].r;if(x<q.left||x>=q.right||y<q.top||y>=q.bottom)continue;
        var m=ims[n].m;if(m)s+=m[((y-q.top)/q.height*48|0)*48+((x-q.left)/q.width*48|0)];break;}}
    return s/z>135;
  }
  if(!D.getElementById('mstar'))return;/* nur der Stern am Handy liegt auf Fotos */
  function run(){
    if(D.hidden||H.classList.contains('locked'))return;
    /* Handy: Fotos im Menü (.mth) zählen nie – zu ist es unsichtbar, offen liegt die Kopfzeile auf eigenem Untergrund */
    var offen=H.classList.contains('mnav-open'),ims=[].map.call(offen?[]:D.querySelectorAll('main img'),function(im){return{im:im,r:im.getBoundingClientRect()};}).filter(function(o){return o.r.width>0&&o.r.right>0&&o.r.left<innerWidth&&o.r.bottom>0&&o.r.top<innerHeight;});
    if(H.classList.contains('dk')){ims.forEach(function(o){o.m=+getComputedStyle(o.im).opacity>.7&&map(o.im);});[].forEach.call(D.querySelectorAll('#mstar'),function(e){e.classList.toggle('kb',!H.classList.contains('mnav-open')&&!!e.offsetWidth&&hell(e,ims));});return;}
    ['mstar'].forEach(function(id){var e=D.getElementById(id);if(e)e.classList.toggle('kw',look(e,ims)==='w');});
  }
  var t=0;function soon(){if(!t)t=setTimeout(function(){t=0;run();},120);}
  D.addEventListener('scroll',soon,true);addEventListener('resize',soon);setInterval(run,800);run();
}

function page(){
  accordions();
  mobileNav();
  search();moveSearch();
  ticker();
  liste();
  projekt();
  shop();
  if(window.LJDSTART)window.LJDSTART({suche:function(q,b){archive(b,q);},archiv:function(f,b){DB.q='';DB.f=f;archive(b);},lizenz:licensePanel,frage:askPanel});
  idle();
  kontrast();
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',run);else run();
})();

;(function(){
  var q=matchMedia('(max-width:768px),(hover:none)'),war=q.matches,t;
  addEventListener('resize',function(){clearTimeout(t);t=setTimeout(function(){
    if(q.matches===war||document.documentElement.classList.contains('locked'))return;
    var f=document.activeElement;if(f&&/INPUT|TEXTAREA/.test(f.tagName)&&f.value)return;/* niemandem den Text wegnehmen */
    try{sessionStorage.setItem('ljd-sl','0')}catch(e){}
    var u=new URL(location.href);u.searchParams.set('fv','b'+Date.now());location.replace(u.href);
  },200);});
})();

/* Tastatur-Markierung nur für Leute, die mit Tab durch die Seite gehen: kein schwarzer Rahmen nach Klick und Pfeiltaste */
addEventListener('pointerdown',function(){document.documentElement.classList.add('mausi');},true);addEventListener('keydown',function(e){if(e.key==='Tab')document.documentElement.classList.remove('mausi');},true);

/* Kleines Bild neben dem Namen: zuletzt gezeigtes Bild der Diashow, Klick führt dorthin zurück */
(function(){var z=document.querySelector('a#zbild');if(!z)return;var q=null;try{q=JSON.parse(sessionStorage.getItem('ljd-zb'));}catch(e){}
if(!q){var n='LJD-'+"1003",P=(window.SITE||{}).p||{};Object.keys(P).some(function(k){return P[k].i.some(function(x){if(x[6]===n){q=[x[1],n];return 1;}});});}
if(!q){z.remove();return;}var m=new Image();m.alt='';m.onerror=function(){z.remove();};m.src=q[0];z.appendChild(m);
z.addEventListener('click',function(){try{sessionStorage.setItem('ljd-zk',q[1]);}catch(e){}});})();
