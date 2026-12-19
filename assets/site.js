(function(){
'use strict';
var D=document,H=D.documentElement,S=window.SITE||{p:{}};

// ---------- EINSTELLUNGEN ----------
var FL_MS=90;            // Loader: Millisekunden pro Bild
var TICKER_SPEED=70;     // Laufband: Pixel pro Sekunde
var HOVER_SPEED=2600;// Hover-Slideshow: ms pro Bild
var SEARCH_PH='SEARCH ARCHIVE — LICENSE VIA EMAIL';
var SEARCH_MAX=24;
var LICENSE_MAIL='contact@dreischulte.com';
var COLORS=['#002FA7','#1B06C7','#005C70','#004E64','#0E2F24','#134611','#3A4322','#3D0C11','#5C0A24','#2E0854','#4B0082','#B8290F','#A63A14','#8A1538','#0F2A33','#1E293B','#261C2C','#33272A','#1C1C1C','#003B46','#003153','#1D3B2F','#4A2040','#2B2D42'];
// -----------------------------------

var mob=function(){return matchMedia('(max-width:768px),(hover:none)').matches;};
function el(t,c,h){var e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var ALL=[];Object.keys(S.p).forEach(function(k){S.p[k].i.forEach(function(x){ALL.push({p:k,l:x[0],s:x[1],w:x[2],h:x[3],n:x[4],m:x[5]||x[0],id:x[6]||''});});});

/* Farbe pro Besuch */
(function(){
  var c;try{c=sessionStorage.getItem('ljd-col');var nv=performance.getEntriesByType('navigation')[0];
    if(!c||(nv&&nv.type==='reload')){var a=COLORS.filter(function(x){return x!==c;});c=a[Math.random()*a.length|0];sessionStorage.setItem('ljd-col',c);}
  }catch(x){c=COLORS[Math.random()*COLORS.length|0];}
  H.style.setProperty('--bg',c);
})();

/* Jahreszahlen kursiv (auch in Fließtext) */
function italicYears(root){
  var YR=/\b(?:19|20)\d{2}(?:\s*[–—-]\s*(?:(?:19|20)\d{2}|ongoing|heute|today|present))?\b/gi;
  var w=D.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
    var p=n.parentNode;if(!p||p.closest('em,i,script,style,input,button,#srch,.sr,#sra,a[href^="mailto"],a[href^="tel"]'))return 2;
    YR.lastIndex=0;return YR.test(n.nodeValue)?1:2;}});
  var ns=[];while(w.nextNode())ns.push(w.currentNode);
  ns.forEach(function(n){
    var f=D.createDocumentFragment(),s=n.nodeValue,last=0;YR.lastIndex=0;var m;
    while((m=YR.exec(s))){f.appendChild(D.createTextNode(s.slice(last,m.index)));var e=el('em','yr');e.textContent=m[0];f.appendChild(e);last=m.index+m[0].length;}
    f.appendChild(D.createTextNode(s.slice(last)));n.parentNode.replaceChild(f,n);
  });
}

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
  var x=0,last=performance.now();
  (function f(now){x-=(now-last)/1000*TICKER_SPEED;last=now;if(x<=-uw)x+=uw;r.style.transform='translateX('+x+'px)';requestAnimationFrame(f);})(last);
}

/* Loader mit schnellem Bilderlauf (bei aktiver Sperre: "SOON ONLINE" + Passwortfeld) */
function loader(onOpen){
  var gate=H.classList.contains('locked');
  /* nur bei bewusstem Neuladen oder Besuch von außen (LJD_SL), nicht beim Klick auf den Namen innerhalb der Seite */
  if(!gate&&(!ALL.length||!D.body.classList.contains('home')||window.LJD_SL===false))return;
  var fl=el('div');fl.id='fl';if(gate)fl.className='gate';var st=el('div','fl-st');fl.appendChild(st);
  var nm=el('div','fl-n');nm.textContent=gate?'SOON ONLINE':'LEON JOSHUA DREISCHULTE';st.appendChild(nm);D.body.appendChild(fl);
  // alle Bilder der Seite in zufälliger Reihenfolge; geladen werden immer nur die nächsten FL_AHEAD voraus
  var pool=shuffle(ALL.slice()),q={},i=0,cur=null,done=false,FL_AHEAD=16;
  function get(n){n=n%pool.length;if(!q[n]){var im=new Image();im.decoding='async';im.alt='';im.src=pool[n].s;q[n]=im;}return q[n];}
  var hi=0;get(0);
  function feed(){var busy=0;for(var m in q)if(!q[m].complete)busy++;while(busy<3&&hi<i+FL_AHEAD){get(++hi);busy++;}}
  function close(){if(done)return;done=true;clearInterval(t);fl.classList.add('out');setTimeout(function(){fl.remove();},800);}
  var t=setInterval(function(){
    // nächstes fertig geladenes Bild zeigen (nicht geladene kurz überspringen, sie kommen in der nächsten Runde)
    for(var k=0;k<FL_AHEAD;k++){var n=(i+k)%pool.length,im=get(n);if(im.complete&&im.naturalWidth){
      st.insertBefore(im,nm);im.classList.add('on');if(cur&&cur!==im){cur.classList.remove('on');cur.remove();}cur=im;
      for(var j=i;j<=i+k;j++){var m=j%pool.length;if(q[m]&&q[m]!==im)delete q[m];}delete q[n];
      i=(n+1)%pool.length;break;}}
    feed();
  },FL_MS);
  if(!gate){/* schon beim Drücken schließen: Safari verliert den Klick, wenn das Bild darunter gerade wechselt */fl.addEventListener('pointerdown',close);fl.addEventListener('click',close);D.addEventListener('keydown',function k(e){if(e.key==='Escape'||e.key==='Enter'||e.key===' '){D.removeEventListener('keydown',k);close();}});return;}
  var f=el('form','gf','<input type="password" placeholder="PASSWORD" aria-label="Passwort" autocomplete="current-password"><button type="submit" aria-label="Enter">→</button>');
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

/* Hover-Bilder auf der Startseite */
function hover(){
  var hv=D.getElementById('hv');if(!hv)return;
  var timer=null,dimT=null,act=null,first={};
  /* nach dem Laden je Projekt ein Hoverbild vorladen (max. 2 gleichzeitig), damit das erste Bild sofort da ist */
  if(!mob())addEventListener('load',function(){setTimeout(function(){
    var ks=D.querySelectorAll('#home a[data-p]'),q=[],busy=0;ks.forEach(function(a){var p=a.dataset.p,pr=S.p[p];if(pr&&pr.i.length&&!first[p]){first[p]=pr.i[Math.random()*pr.i.length|0];q.push(first[p][5]||first[p][0]);}});
    function nx(){while(busy<2&&q.length){busy++;var im=new Image();im.onload=im.onerror=function(){busy--;nx();};im.src=q.shift();}}nx();
  },1500);});
  /* Laden: nie mehr als ein Bild gleichzeitig; abgebrochene Hover brechen ihren Download ab,
     damit sich bei langsamer Verbindung keine Downloads stauen und irgendwann gar nichts mehr kommt */
  var pend=null,BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  function abort(){if(pend){pend.onload=pend.onerror=null;pend.src=BLANK;pend=null;}}
  function show(p){
    var pr=S.p[p];if(!pr||!pr.i.length)return;
    var list=shuffle(pr.i.slice()),k=0,shown=0;if(first[p]){list.splice(list.indexOf(first[p]),1);list.unshift(first[p]);}
    function step(){
      if(act!==p)return;abort();
      var x=list[k++%list.length],im=new Image();pend=im;
      im.onload=function(){if(pend!==im||act!==p)return;pend=null;
        hv.querySelectorAll('img').forEach(function(o){o.classList.remove('on');setTimeout(function(){o.remove();},400);});hv.appendChild(im);requestAnimationFrame(function(){im.classList.add('on');});
        /* erst wenn das erste Bild steht: fürs nächste Hover ein anderes Zufallsbild vormerken */
        if(!shown++&&pr.i.length>1){var nx;do{nx=pr.i[Math.random()*pr.i.length|0];}while(nx===list[0]);first[p]=nx;var pre=new Image();pre.fetchPriority='low';pre.src=nx[5]||nx[0];}
        timer=setTimeout(step,HOVER_SPEED);};
      im.onerror=function(){if(pend!==im||act!==p)return;pend=null;timer=setTimeout(step,300);};
      im.src=x[5]||x[0];
    }
    step();
  }
  function hide(){act=null;abort();clearTimeout(timer);timer=null;clearTimeout(dimT);hv.classList.remove('dim');hv.querySelectorAll('img').forEach(function(o){o.classList.remove('on');setTimeout(function(){o.remove();},400);});}
  // ein einziger Wächter für die ganze Startseite: zeigt immer genau das Projekt unter der Maus
  var home=D.getElementById('home');if(!home)return;
  home.addEventListener('mouseover',function(e){
    if(mob())return;
    var a=e.target.closest&&e.target.closest('a[data-p]');
    if(!a){if(act)hide();return;}
    if(a.dataset.p===act)return;
    hide();act=a.dataset.p;hv.className=a.closest('.s-commissions,.s-info')?'r':'l';show(act);
  });
  home.addEventListener('mouseleave',hide);
}

/* Lightbox */
var LB=null;
function lightbox(list,idx){
  if(!LB){LB=el('div','',' <button class="lb-p" aria-label="zurück"></button><button class="lb-q" aria-label="weiter"></button><img alt=""><button class="lb-x" aria-label="schließen">×</button><div class="lb-n"></div><button type="button" class="lb-lic">LICENSE</button>');LB.id='lb';D.body.appendChild(LB);
    LB.querySelector('.lb-lic').onclick=function(e){e.stopPropagation();var x=LB.list[LB.i];if(x&&x.id)licensePanel([x]);};
    LB.querySelector('.lb-x').onclick=function(){LB.classList.remove('on');};
    LB.querySelector('.lb-p').onclick=function(){LB.go(-1);};LB.querySelector('.lb-q').onclick=function(){LB.go(1);};
    D.addEventListener('keydown',function(e){if(!LB.classList.contains('on')||(LP&&LP.classList.contains('on')))return;if(e.key==='Escape'){LB.classList.remove('on');e.stopPropagation();}if(e.key==='ArrowRight')LB.go(1);if(e.key==='ArrowLeft')LB.go(-1);},true);
    var sx=0;LB.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
    LB.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)LB.go(d<0?1:-1);});
  }
  LB.list=list;LB.i=idx;
  LB.go=function(d){LB.i=(LB.i+d+LB.list.length)%LB.list.length;LB.show();};
  LB.show=function(){var x=LB.list[LB.i],im=LB.querySelector('img');im.src=x.s;var b=new Image();b.onload=function(){if(LB.list[LB.i]===x)im.src=x.l;};b.src=x.l;LB.querySelector('.lb-n').innerHTML=(LB.i+1)+' / '+LB.list.length+(x.id?'<b>'+esc(x.id)+'</b>':'');LB.querySelector('.lb-lic').style.display=x.id?'':'none';};
  LB.show();LB.classList.add('on');
}

/* Projektseite */
function project(){
  var strip=D.getElementById('strip');if(!strip)return;
  /* Hinweis unten links: Pfeiltasten, weiß, bleibt immer stehen; gedrückte Taste leuchtet kurz auf */
  var kh=null;
  if(!mob()&&strip.querySelectorAll('.ph').length>1){
    kh=D.createElement('div');kh.id='kh';kh.setAttribute('aria-hidden','true');
    kh.innerHTML='<span class="k kl">&larr;</span><span class="k kr">&rarr;</span><span class="kt">'+'USE ARROW KEYS'.split('').map(function(c,i){return'<b style="--i:'+i+'">'+(c===' '?'&nbsp;':c)+'</b>';}).join('')+'</span>';
    D.body.appendChild(kh);setTimeout(function(){kh.classList.add('on');},1400);}
  function keyHint(k){if(!kh)return;var c=kh.querySelector(k==='ArrowLeft'?'.kl':'.kr');if(c){c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit');}
  }
  var figs=[].slice.call(strip.querySelectorAll('.ph img'));
  var byL={};ALL.forEach(function(a){byL[a.l]=a;});
  var list=figs.map(function(im){var a=byL[im.dataset.l]||{};return{s:im.currentSrc||im.src,l:im.dataset.l,id:a.id,n:a.n,p:a.p,w:a.w,h:a.h};});
  figs.forEach(function(im,i){im.addEventListener('load',function(){list[i].s=im.currentSrc||im.src;});});
  figs.forEach(function(im,i){
    // große Version nachladen, wenn sichtbar
    if(im.complete)im.classList.add('in');else im.addEventListener('load',function(){im.classList.add('in');});
    im.parentNode.addEventListener('click',function(){lightbox(list,i);});
  });
  // Mausrad scrollt quer
  strip.addEventListener('wheel',function(e){if(mob())return;if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){strip.scrollLeft+=e.deltaY;e.preventDefault();}},{passive:false});
  // Ziehen mit der Maus
  var down=false,sx=0,sl=0,moved=0;
  strip.addEventListener('mousedown',function(e){if(mob())return;down=true;sx=e.clientX;sl=strip.scrollLeft;moved=0;});
  addEventListener('mousemove',function(e){if(!down)return;moved=Math.abs(e.clientX-sx);strip.scrollLeft=sl-(e.clientX-sx);});
  addEventListener('mouseup',function(){down=false;});
  strip.addEventListener('click',function(e){if(moved>6){e.stopPropagation();e.preventDefault();}},true);
  // Einrasten: nach dem Scrollen schließt rechts immer ein Bild vollständig mit dem Rand ab (nichts angeschnitten)
  var phs=[].slice.call(strip.querySelectorAll('.ph')),snapT=0,snapping=false,lastSL=strip.scrollLeft,dir=1;
  function points(){var max=strip.scrollWidth-strip.clientWidth,w=strip.clientWidth,pts=[0];
    phs.forEach(function(f){var t=f.offsetLeft+f.offsetWidth-w;if(t>0&&t<max-1)pts.push(Math.round(t));});pts.push(max);return pts;}
  var kt=null;/* Ziel der laufenden Tasten-Fahrt */
  function goTo(t){snapping=true;strip.scrollTo({left:t,behavior:'smooth'});clearTimeout(snapT);snapT=setTimeout(function(){snapping=false;kt=null;},1400);}
  function snap(){if(mob()||down)return;var x=strip.scrollLeft,pts=points(),best=null;
    // in Scrollrichtung zum nächsten Abschluss, wenn er nah ist; sonst zum nächstgelegenen
    pts.forEach(function(p){if(best===null||Math.abs(p-x)<Math.abs(best-x))best=p;});
    var ahead=pts.filter(function(p){return dir>0?p>=x-1:p<=x+1;}).sort(function(a,b){return Math.abs(a-x)-Math.abs(b-x);})[0];
    if(ahead!==undefined&&Math.abs(ahead-x)<strip.clientWidth*.35)best=ahead;
    if(Math.abs(best-x)>1)goTo(best);}
  var idle=0;
  strip.addEventListener('wheel',function(){snapping=false;kt=null;},{passive:true});strip.addEventListener('mousedown',function(){snapping=false;clearTimeout(idle);});
  strip.addEventListener('scroll',function(){var x=strip.scrollLeft;if(x!==lastSL)dir=x>lastSL?1:-1;lastSL=x;if(snapping){if(kt!==null&&Math.abs(x-kt)<2){kt=null;clearTimeout(snapT);snapT=setTimeout(function(){snapping=false;},120);}return;}clearTimeout(idle);idle=setTimeout(snap,160);},{passive:true});
  addEventListener('mouseup',function(){if(moved>6){clearTimeout(idle);idle=setTimeout(snap,60);}});
  addEventListener('resize',function(){clearTimeout(idle);idle=setTimeout(snap,200);});
  D.addEventListener('keydown',function(e){if(LB&&LB.classList.contains('on'))return;if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
    var ae=D.activeElement;if(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA')&&ae.value)return;/* im Suchfeld mit Text: Cursor bewegen */
    /* während einer Fahrt vom Ziel aus weiterzählen, damit schnelles Drücken nicht verschluckt wird */
    var x=kt!==null?kt:strip.scrollLeft,pts=points(),t=e.key==='ArrowRight'?pts.filter(function(p){return p>x+2;})[0]:pts.filter(function(p){return p<x-2;}).pop();
    e.preventDefault();if(t!==undefined){kt=t;goTo(t);}keyHint(e.key);});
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
function licensePanel(items){
  var L=S.lic;if(!L||!L.pl||!L.pl.length){location.href=licOld(items[0]);return;}
  var byId={};ALL.forEach(function(a){byId[a.id.toLowerCase()]=a;});
  if(!LP){LP=el('div');LP.id='licp';LP.setAttribute('role','dialog');LP.setAttribute('aria-modal','true');LP.setAttribute('aria-label','Licensing request');D.body.appendChild(LP);
    LP.addEventListener('click',function(e){if(e.target===LP)closeLP();});
    D.addEventListener('keydown',function(e){if(e.key==='Escape'&&LP.classList.contains('on')){e.stopPropagation();e.preventDefault();closeLP();}},true);}
  function closeLP(){LP.classList.remove('on');}
  var SHOW=!!L.show,PL=SHOW?L.pl:L.pl.concat([['Other · special request',0]]);
  var st={use:0,pl:-1,reach:1};
  function opts(name,arr,fmt){return arr.map(function(o,i){var lab=o[0].split(' · ');return'<button type="button" data-g="'+name+'" data-i="'+i+'"><span>'+esc(lab[0])+(lab[1]?' <i>'+esc(lab[1])+'</i>':'')+'</span>'+(fmt?'<em>'+fmt(o[1])+'</em>':'')+'</button>';}).join('');}
  LP.innerHTML='<div class="lp-box"><button type="button" class="lp-x" aria-label="schließen">×</button>'+
    '<div class="lp-h">LICENSE REQUEST</div>'+
    '<div class="lp-imgs"></div>'+
    '<label class="lp-l">IMAGE ID(S)<input class="lp-ids" type="text" autocomplete="off" spellcheck="false"></label><div class="lp-hint">ADD MORE IDS SEPARATED BY COMMAS'+(SHOW?' — EACH ADDITIONAL IMAGE −'+L.disc+' %':'')+'</div>'+
    '<div class="lp-l">USE</div><div class="lp-g lp-2">'+opts('use',L.use,SHOW&&function(v){return v===1?'':'× '+String(v).replace('.',',');})+'</div>'+
    '<div class="lp-l">PLACEMENT</div><div class="lp-g">'+opts('pl',PL,SHOW&&function(v){return v?eur(v):'';})+'</div>'+
    '<div class="lp-l">REACH</div><div class="lp-g lp-3">'+opts('reach',L.reach,SHOW&&function(v){return v===1?'':'× '+String(v).replace('.',',');})+'</div>'+
    '<label class="lp-l">NOTE / SPECIAL REQUESTS <span class="lp-opt">OPTIONAL</span><textarea class="lp-note" rows="3" placeholder="PUBLICATION, DATE, EXCLUSIVITY, DURATION, PRINT RUN …"></textarea></label>'+
    '<div class="lp-sum"><span class="lp-p">SELECT A PLACEMENT</span><span class="lp-n"></span></div>'+
    '<button type="button" class="lp-go" disabled>'+(SHOW?'REQUEST VIA EMAIL':'REQUEST A QUOTE')+'</button>'+
    '<div class="lp-foot">'+(SHOW?'ONE-TIME USE, PRINT AND DIGITAL IN CONTEXT. EXCLUSIVE RIGHTS, LONGER PERIODS, POSTERS AND VIDEO ON REQUEST. FINAL OFFER BY EMAIL.':'EVERY LICENSE IS QUOTED INDIVIDUALLY. SPECIAL REQUESTS — EXCLUSIVE RIGHTS, LONGER PERIODS, POSTERS, VIDEO OR ANYTHING NOT LISTED? JUST ADD A NOTE AND WE WILL PREPARE A TAILORED OFFER RIGHT AWAY.')+'</div></div>';
  var ids=LP.querySelector('.lp-ids');ids.value=items.map(function(x){return x.id;}).join(', ');
  function chosen(){return ids.value.split(/[\s,;]+/).map(function(t){t=t.trim().toLowerCase();if(/^\d{3,5}$/.test(t))t='ljd-'+t;return byId[t];}).filter(function(a,i,arr){return a&&arr.indexOf(a)===i;});}
  function calc(){var im=chosen(),n=im.length;
    LP.querySelector('.lp-imgs').innerHTML=im.slice(0,8).map(function(a){return'<img src="'+esc(a.s)+'" alt="'+esc(a.id)+'" title="'+esc(a.id)+'">';}).join('');
    LP.querySelectorAll('.lp-g button').forEach(function(b){b.classList.toggle('on',st[b.dataset.g]===+b.dataset.i);b.setAttribute('aria-pressed',st[b.dataset.g]===+b.dataset.i?'true':'false');});
    var p=LP.querySelector('.lp-p'),nn=LP.querySelector('.lp-n'),go=LP.querySelector('.lp-go');
    if(st.pl<0||!n){p.textContent=n?'SELECT A PLACEMENT':'ENTER A VALID IMAGE ID';nn.textContent='';go.disabled=true;return null;}
    if(!SHOW){p.textContent=n>1?n+' IMAGES':'1 IMAGE';nn.textContent='WE WILL SEND YOU A TAILORED OFFER';go.disabled=false;return{im:im};}
    var one=PL[st.pl][1]*L.use[st.use][1]*L.reach[st.reach][1],tot=one+(n-1)*one*(1-L.disc/100);
    p.textContent='EST. '+eur(tot);nn.textContent=(n>1?n+' IMAGES · ':'')+'NET'+(L.vat?' + '+String(L.vat).replace('.',',')+' % VAT':'');go.disabled=false;
    return{im:im,one:one,tot:tot};}
  LP.querySelectorAll('.lp-g button').forEach(function(b){b.addEventListener('click',function(){st[b.dataset.g]=+b.dataset.i;calc();});});
  ids.addEventListener('input',calc);
  LP.querySelector('.lp-x').onclick=closeLP;
  LP.querySelector('.lp-go').onclick=function(){var r=calc();if(!r)return;
    var lab=function(o){return o[0].replace(' · ',' – ');};
    var lines=['Hello Leon,','','I would like to license the following image(s):'];
    r.im.forEach(function(a){lines.push('• '+a.id+' – '+location.origin+'/'+a.p+'/  ('+a.n+')');});
    var note=LP.querySelector('.lp-note').value.trim();
    lines.push('','Use: '+lab(L.use[st.use]),'Placement: '+lab(PL[st.pl]),'Reach: '+lab(L.reach[st.reach]));
    if(SHOW)lines.push('Estimated fee: '+eur(r.tot)+' net'+(L.vat?' (+ '+String(L.vat).replace('.',',')+' % VAT)':'')+(r.im.length>1?' for '+r.im.length+' images':''));
    lines.push('','Note / special requests:',note||'','','Publication / client:','Planned publication date:','','Name:','Company / address for invoice:','','Thank you!');
    if(SHOW){lines.push('','———','FEE OVERVIEW (net, one-time use, print + digital in context)');
      L.pl.forEach(function(o){lines.push(lab(o)+': '+eur(o[1]));});
      lines.push('Factors: '+L.use.concat(L.reach).filter(function(o){return o[1]!==1;}).map(function(o){return o[0].split(' · ')[0]+' × '+String(o[1]).replace('.',',');}).join(' · '),
        'Each additional image in the same request: −'+L.disc+' %','Exclusive rights, longer periods, posters and video on request.');}
    var url='mailto:'+LICENSE_MAIL+'?subject='+encodeURIComponent((SHOW?'Licensing request: ':'Quote request: ')+r.im.map(function(a){return a.id;}).join(', '))+'&body='+encodeURIComponent(lines.join('\n'));
    LP.dataset.mail=url;if(!window.LJD_TEST)location.href=url;};
  calc();LP.classList.add('on');LP.scrollTop=0;
}

/* Link „Print shop“ neben der Suche – Buchstaben wellen beim Scrollen */
function printShop(f){
  if(!S.shop)return;
  var a=el('a','pshop');a.href='/editions/';a.setAttribute('aria-label','Print shop');
  if(location.pathname.indexOf('/editions/')===0)a.classList.add('on');
  'PRINT SHOP'.split('').forEach(function(c){var s=el('span');s.setAttribute('aria-hidden','true');s.textContent=c===' '?'\u00a0':c;a.appendChild(s);});
  f.insertBefore(a,f.firstChild);
  var MAX=matchMedia('(prefers-reduced-motion: reduce)').matches?4:9;
  var ls=[].slice.call(a.children),amp=0,ph=0,lastT=performance.now(),run=false;
  function tick(){
    amp*=0.92;ph+=0.22;
    ls.forEach(function(s,i){var y=Math.sin(ph-i*0.55)*amp;s.style.transform='translateY('+y.toFixed(2)+'px) skewX('+(-Math.min(amp,8)*2.2).toFixed(1)+'deg)';});
    if(amp>0.05)requestAnimationFrame(tick);else{run=false;ls.forEach(function(s){s.style.transform='';});}
  }
  function kick(v){amp=Math.min(MAX,amp+v);if(!run){run=true;requestAnimationFrame(tick);}}
  var lastS=new WeakMap();
  D.addEventListener('scroll',function(e){var t=e.target,y=(t===D||t===D.documentElement)?scrollY:(t.scrollTop||0)+(t.scrollLeft||0),p=lastS.has(t)?lastS.get(t):y,now=performance.now(),dt=Math.max(16,now-lastT);lastS.set(t,y);lastT=now;kick(Math.min(3,Math.abs(y-p)/dt*1.6));},{passive:true,capture:true});
  addEventListener('wheel',function(e){kick(Math.min(2.5,Math.abs(e.deltaY)/60));},{passive:true});
  a.addEventListener('mouseenter',function(){kick(4);});
}
function search(){
  var f=el('form');f.id='srch';f.setAttribute('role','search');
  f.innerHTML='<input type="search" placeholder="'+SEARCH_PH+'" aria-label="search" autocomplete="off"><button type="button" class="sr-all"></button><button type="button" class="sr-del">DELETE</button>';
  D.getElementById('top').appendChild(f);
  printShop(f);
  var rg=el('button','pshop pgame','RANDOM GAME');rg.type='button';
  var ps=f.querySelector('.pshop');f.insertBefore(rg,ps?ps.nextSibling:f.firstChild);
  rg.addEventListener('click',function(e){e.preventDefault();if(H.classList.contains('mnav-open')){var m=D.getElementById('mstar');if(m)m.click();}if(window.LJD_GAME)window.LJD_GAME();});
  var inp=f.querySelector('input'),all=f.querySelector('.sr-all'),del=f.querySelector('.sr-del'),msg=el('div');msg.id='srm';D.body.appendChild(msg);
  var last=[],z=60,cards=[];
  function clear(){cards.forEach(function(c){c.classList.add('bye');setTimeout(function(){c.remove();},400);});cards=[];msg.textContent='';all.classList.remove('on');f.classList.remove('has');}
  function card(x,i,n){
    var c=el('div','sr');var r=x.w/x.h,w=mob()?Math.round(Math.min(innerWidth*(.36+Math.random()*.16),innerHeight*.42*r)):Math.round(Math.min(260,Math.max(140,200*Math.sqrt(r))));
    c.innerHTML='<img src="'+esc(x.s)+'" alt=""><button type="button" class="sr-lic">LICENSE</button><div class="sr-cap"><b>'+esc(x.id)+'</b> '+esc(x.n)+'</div><div class="sr-rs"></div>';
    c.querySelector('.sr-lic').addEventListener('click',function(e){e.stopPropagation();licensePanel([x]);});
    var m=mob(),x0=m?.02:.08,y0=m?130:90;
    c.style.width=w+'px';c.style.height=Math.round(w/r)+'px';
    c.style.left=Math.round(innerWidth*x0+Math.random()*Math.max(0,innerWidth*(1-2*x0)-w))+'px';
    c.style.top=Math.round(y0+Math.random()*Math.max(10,innerHeight-y0-70-w/r))+'px';
    c.style.zIndex=++z;
    var sx,sy,ox,oy,mode=null,moved=0;
    c.addEventListener('pointerdown',function(e){if(e.target.closest('.sr-lic'))return;e.preventDefault();var sel=getSelection&&getSelection();if(sel)sel.removeAllRanges();H.classList.add('dragging');mode=e.target.classList.contains('sr-rs')?'r':'m';sx=e.clientX;sy=e.clientY;ox=mode==='r'?c.offsetWidth:c.offsetLeft;oy=c.offsetTop;moved=0;c.style.zIndex=++z;c.classList.add('drag');c.setPointerCapture(e.pointerId);});
    c.addEventListener('pointermove',function(e){if(!mode)return;var dx=e.clientX-sx,dy=e.clientY-sy;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));
      if(mode==='m'){c.style.left=(ox+dx)+'px';c.style.top=(oy+dy)+'px';}else{var nw=Math.max(80,ox+dx);c.style.width=nw+'px';c.style.height=Math.round(nw/r)+'px';}});
    c.addEventListener('pointercancel',function(){mode=null;c.classList.remove('drag');H.classList.remove('dragging');});
    c.addEventListener('pointerup',function(){var m=mode;mode=null;c.classList.remove('drag');H.classList.remove('dragging');if(m==='m'&&moved<5)lightbox(last,last.indexOf(x));});
    D.body.appendChild(c);cards.push(c);
  }
  function go(q,open){
    clear();var res=find(q);last=res;if(!q.trim())return;f.classList.add('has');
    if(!res.length){msg.textContent='NO MATCHES';return;}
    msg.textContent=res.length+(res.length===1?' IMAGE':' IMAGES');
    if(mob()){all.textContent='GRID';all.classList.add('on');}
    res.slice(0,SEARCH_MAX).forEach(card);
    if(res.length>SEARCH_MAX){all.textContent='ALL ('+res.length+')';all.classList.add('on');}
  }
  var t;inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){go(inp.value);},350);});
  f.addEventListener('submit',function(e){e.preventDefault();go(inp.value,true);inp.blur();});
  del.addEventListener('click',function(){inp.value='';clear();trash();});
  all.addEventListener('click',function(){allView(last,inp.value);});
}
function allView(list,q){
  var o=D.getElementById('sra');if(!o){o=el('div');o.id='sra';D.body.appendChild(o);
    D.addEventListener('keydown',function(e){if(e.key==='Escape'&&o.classList.contains('on')&&!(LB&&LB.classList.contains('on'))&&!(LP&&LP.classList.contains('on'))){o.classList.remove('on');H.style.overflow='';}},true);}
  o.innerHTML='<div class="sra-h"><span>'+esc(q.toUpperCase())+' — '+list.length+' IMAGES</span><button aria-label="schließen">×</button></div><div class="sra-g"></div>';
  var g=o.querySelector('.sra-g');
  list.forEach(function(x,i){var f=el('figure','','<img loading="lazy" src="'+esc(x.s)+'" width="'+x.w+'" height="'+x.h+'" alt=""><button type="button" class="sr-lic">LICENSE</button><figcaption><b>'+esc(x.id)+'</b> '+esc(S.p[x.p].t)+'</figcaption>');
    f.addEventListener('click',function(e){if(e.target.closest('.sr-lic')){licensePanel([x]);return;}lightbox(list,i);});g.appendChild(f);});
  o.querySelector('button').onclick=function(){o.classList.remove('on');H.style.overflow='';};
  o.classList.add('on');H.style.overflow='hidden';o.scrollTop=0;
}
function trash(){
  try{var A=new (window.AudioContext||window.webkitAudioContext)(),n=A.sampleRate*.35,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);
    for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)*(i<n*.1?i/(n*.1):1);
    var s=A.createBufferSource(),fl=A.createBiquadFilter();fl.type='bandpass';fl.frequency.value=1400;s.buffer=b;s.connect(fl);fl.connect(A.destination);s.start();}catch(x){}
}


/* Lichttisch-Foto auf der Startseite: verschieben + an der Ecke größer ziehen */
function lighttable(){
  var home=D.getElementById('home'),info=D.querySelector('.s-info');if(!home||!info||!S.pp)return;
  var pp=el('div','','<img alt="" draggable="false"><i></i>');pp.id='pp';
  var im=pp.firstChild;im.src=mob()?S.pp[1]:S.pp[0];im.width=S.pp[2];im.height=S.pp[3];
  var px=0,py=0,M=mob();
  if(M)info.querySelector('.acc-i').appendChild(pp);else home.appendChild(pp);
  function place(){
    var h=info.querySelector('.acc-h').getBoundingClientRect(),hb=home.getBoundingClientRect();
    pp.style.left=Math.round(h.left-hb.left+21+Math.min(520,innerWidth*.34)+40)+'px';
    pp.style.top=Math.round(h.top-hb.top)+'px';
  }
  function sync(){info.style.minHeight=(pp.offsetTop-info.offsetTop+pp.offsetHeight)+'px';}
  if(!M){place();addEventListener('resize',function(){place();sync();});
    im.addEventListener('load',sync);sync();
    new MutationObserver(sync).observe(info,{attributes:true,attributeFilter:['class']});}
  pp.addEventListener('pointerdown',function(e){
    e.preventDefault();
    var rs=e.target.tagName==='I',sx=e.clientX,sy=e.clientY,ox=px,oy=py,ow=pp.offsetWidth;
    pp.setPointerCapture(e.pointerId);pp.classList.add('drag');H.classList.add('dragging');
    function mv(v){var dx=v.clientX-sx;
      if(rs)pp.style.width=Math.max(140,Math.min(innerWidth*.9,ow+dx))+'px';
      else{px=ox+dx;py=oy+v.clientY-sy;pp.style.translate=px+'px '+py+'px';}}
    function up(){pp.removeEventListener('pointermove',mv);pp.classList.remove('drag');H.classList.remove('dragging');if(rs&&!M)sync();}
    pp.addEventListener('pointermove',mv);
    pp.addEventListener('pointerup',up,{once:true});pp.addEventListener('pointercancel',up,{once:true});
  });
}

/* Commissions-Liste: immer einzeilig — passt sie nicht, wird die Schrift der ganzen Seite einheitlich kleiner */
function fitLists(){
  H.style.removeProperty('--fs');
  if(mob())return;
  var u=D.querySelector('.s-commissions .acc-b ul');if(!u)return;
  var b=u.closest('.acc-b'),need=u.scrollWidth,av=b.clientWidth-parseFloat(getComputedStyle(b).paddingLeft);
  H.classList.remove('stack');
  if(need>av){var f=parseFloat(getComputedStyle(u).fontSize)*av/need-.2;
    if(f<11)H.classList.add('stack');else H.style.setProperty('--fs',f.toFixed(2)+'px');}
}

/* Eigener Mauszeiger (nur mit Maus/Trackpad) */
function cursor(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  /* Safari vergisst den versteckten Zeiger nach Fensterwechsel/Klick: kurz einen anderen unsichtbaren Zeiger setzen, damit er neu angewendet wird */
  var nT=0;function nudge(){H.classList.add('cur-nudge');clearTimeout(nT);nT=setTimeout(function(){H.classList.remove('cur-nudge');},60);}
  addEventListener('focus',nudge);addEventListener('pageshow',nudge);D.addEventListener('visibilitychange',function(){if(!D.hidden)nudge();});D.addEventListener('mouseenter',nudge);addEventListener('mouseup',nudge);
  var c=el('div');c.id='cur';c.appendChild(el('div')).id='cur-dot';c.appendChild(el('div')).id='cur-arr';D.body.appendChild(c);
  var tx=-99,ty=-99,x=-99,y=-99,shown=false,last=0,raf=0,SEL='a,button,[role="button"],.acc-h,.ph,label,select,#fl,#sra figure';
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
  addEventListener('wheel',function(e){if(scrollY<=0||innerHeight+scrollY>=D.documentElement.scrollHeight-1||e.target.closest('#strip'))kick(e.deltaY||e.deltaX);},{passive:true});
  addEventListener('touchmove',function(e){var y=e.touches[0].clientY;if(lty!=null)kick((lty-y)*2);lty=y;},{passive:true});
  addEventListener('touchend',function(){lty=null;},{passive:true});
  set();setTimeout(function(){kick(120);},900);
}

/* Handy: Stern oben rechts öffnet das Menü (alle Reiter + Suche) */
function mobileNav(){
  if(!mob())return;
  H.classList.add('m-nav');
  var b=el('button','','<span class="st"><span></span><span></span><span></span></span>');b.id='mstar';b.setAttribute('aria-label','Menü');D.body.appendChild(b);
  var home=D.getElementById('home'),loaded=!!home;
  if(home)thumbs(home);
  if(!home){home=el('main');home.id='home';D.body.appendChild(home);}
  home.classList.add('mnav-panel');
  function fill(){if(loaded)return;loaded=true;
    fetch('/').then(function(r){return r.text();}).then(function(t){var d=new DOMParser().parseFromString(t,'text/html').getElementById('home');if(!d)return;
      home.innerHTML=d.innerHTML;accordions(home);italicYears(home);thumbs(home);moveSearch();});}
  function set(o){H.classList.toggle('mnav-open',o);b.classList.toggle('open',o);if(o){fill();home.scrollTop=0;}moveSearch();}
  b.addEventListener('click',function(){set(!H.classList.contains('mnav-open'));});
  D.addEventListener('keydown',function(e){if(e.key==='Escape')set(false);});
  setTimeout(fill,1500);
}

function moveSearch(){
  var home=D.getElementById('home'),f=D.getElementById('srch');if(!home||!f||!H.classList.contains('m-nav'))return;
  var w=D.getElementById('msr')||el('div');w.id='msr';w.appendChild(f);w.appendChild(D.getElementById('srm'));
  var onHome=D.body.classList.contains('home')&&!H.classList.contains('mnav-open');
  if(onHome)D.body.insertBefore(w,D.getElementById('mslide')||home);else home.insertBefore(w,home.firstChild);
}

/* Handy: unter jedem Eintrag ein Vorschaubild (am Desktop sind das die Hover-Bilder) */
function thumbs(root){
  root.querySelectorAll('li a[data-p]').forEach(function(a){
    var pr=S.p[a.dataset.p];if(!pr||!pr.i.length)return;
    var x=pr.i[Math.random()*pr.i.length|0],t=el('a','mth');t.href=a.getAttribute('href');
    t.innerHTML='<img loading="lazy" decoding="async" alt="" data-src="'+esc(x[5]||x[0])+'" data-ss="'+esc(x[1])+' 700w, '+esc(x[5]||x[0])+' 1400w" sizes="100vw" width="'+x[2]+'" height="'+x[3]+'">';
    a.parentNode.appendChild(t);
  });
  root.querySelectorAll('.acc').forEach(function(acc){
    function load(){if(!acc.classList.contains('open'))return;acc.querySelectorAll(':scope>.acc-b img[data-src]').forEach(function(im){im.srcset=im.dataset.ss;im.src=im.dataset.src;im.removeAttribute('data-src');});}
    new MutationObserver(load).observe(acc,{attributes:true,attributeFilter:['class']});load();
  });
  /* wenn die Seite ruht: Vorschaubilder still vorladen (klein, max. 2 gleichzeitig), damit Reiter sofort gefüllt aufgehen */
  function idle(){var q=[].slice.call(root.querySelectorAll('img[data-src]')),busy=0;
    function nx(){while(busy<2&&q.length){var im=q.shift();if(!im.dataset.src)continue;busy++;var pre=new Image();pre.onload=pre.onerror=function(){busy--;nx();};pre.src=im.dataset.ss.split(' ')[0];}}nx();}
  if(D.readyState==='complete')setTimeout(idle,2000);else addEventListener('load',function(){setTimeout(idle,2000);});
}

/* Handy-Startseite: ein Zufallsbild, Tippen zeigt das nächste */
function mobileSlide(){
  if(!mob()||!D.body.classList.contains('home')||!ALL.length)return;
  var box=el('div');box.id='mslide';D.body.insertBefore(box,D.getElementById('home'));
  var bag=[],cur=null;
  function next(){if(!bag.length)bag=shuffle(ALL.slice());var p=bag.pop(),im=new Image();im.alt='';im.decoding='async';im.src=p.m;
    im.onload=function(){box.style.height=Math.round(box.offsetWidth*im.naturalHeight/im.naturalWidth)+'px';box.appendChild(im);requestAnimationFrame(function(){im.classList.add('on');});
      var old=cur;cur=im;if(old){old.classList.remove('on');setTimeout(function(){old.remove();},1200);}};
    var q=bag[bag.length-1];if(q){var pre=new Image();pre.src=q.m;}}
  box.addEventListener('click',next);next();
}
/* Start */
function run(){
  cursor();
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
    if(buy&&buy.dataset.mail==='order')buy.textContent=z.link?'BUY NOW':'ORDER VIA EMAIL';}
  pr.querySelectorAll('.pi-sz button').forEach(function(b){b.addEventListener('click',function(){cur=+b.dataset.i;pr.querySelectorAll('.pi-sz button').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');});upd();});});
  upd();
  if(buy)buy.addEventListener('click',function(e){e.preventDefault();var z=P.sz[cur]||{},name=P.t+(P.y?', '+P.y:''),url;
    if(buy.dataset.mail==='order'&&z.link){url=z.link;}
    else if(buy.dataset.mail==='order'){url='mailto:'+LICENSE_MAIL+'?subject='+encodeURIComponent('Order: '+name+(z.label?' – '+z.label:''))+'&body='+encodeURIComponent('Hello Leon,\n\nI would like to order:\n'+name+(z.label?'\nSize: '+z.label:'')+(z.price!=null?'\nPrice: € '+z.price+' ('+P.note.toLowerCase()+')':'')+'\nQuantity: 1\n\nName:\nShipping address:\n\nThank you!');}
    else{url='mailto:'+LICENSE_MAIL+'?subject='+encodeURIComponent('Next edition: '+name)+'&body='+encodeURIComponent('Hello Leon,\n\nplease let me know about the next edition / restock of '+name+'.\n\nThank you!');}
    buy.dataset.go=url;if(!window.LJD_TEST)location.href=url;});
  var figs=[].slice.call(pr.querySelectorAll('.pg img')),list=figs.map(function(im){return{s:im.currentSrc||im.src,l:im.dataset.l};});
  figs.forEach(function(im,i){im.addEventListener('click',function(){list[i].s=im.currentSrc||im.src;lightbox(list,i);});});
}
/* ===== Ruhe: nach 30 s Reiter zu, nach 45 s Bildschirmschoner · RANDOM GAME: eins von 5 Spielen ===== */
var IDLE_CLOSE=30000,IDLE_SAVER=45000;
function idle(){
  if(!ALL.length)return;
  try{if(sessionStorage.getItem('ljd-idle-test')){IDLE_CLOSE=3000;IDLE_SAVER=6000;}}catch(e){}/* nur zum Testen */
  var t1=0,t2=0,ss=null,cur=null,stop=null,drift=0,pool=[],lastGame=-1;
  var IMGS=ALL.filter(function(x){return x.w&&x.h&&!(S.p[x.p]&&S.p[x.p].x);});
  function busy(){return D.getElementById('fl')||(D.getElementById('lb')&&D.getElementById('lb').classList.contains('on'))||(D.getElementById('licp')&&D.getElementById('licp').classList.contains('on'));}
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
    if(ss){if(!ss.classList.contains('game'))leave(e);return;}
    arm();
  }
  ['mousemove','mousedown','keydown','wheel','touchstart','scroll'].forEach(function(ev){addEventListener(ev,act,{passive:ev!=='keydown',capture:true});});
  arm();

  /* gemeinsame Bühne: oben Name/Status/Close, unten Name, Hinweis und der License-Knopf (bleibt immer) */
  function shell(){
    if(ss)return ss;
    ss=el('div','','<div class="mg-top"><span class="mg-name"></span><span class="mg-st"></span><button type="button" class="mg-x">CLOSE ×</button></div><div class="mg-stage"></div>'+
      '<div class="ss-bar"><span class="ss-me">LEON JOSHUA DREISCHULTE</span><span class="ss-mid"></span><button type="button" class="ss-lic">LICENSE THIS IMAGE</button></div>');
    ss.id='ss';D.body.appendChild(ss);ss.dataset.t=Date.now();
    requestAnimationFrame(function(){ss.classList.add('on');});
    ss.querySelector('.mg-x').addEventListener('click',close);
    ss.querySelector('.ss-lic').addEventListener('click',function(e){e.stopPropagation();var x=cur&&cur.id?cur:IMGS[Math.random()*IMGS.length|0];close();setTimeout(function(){licensePanel([x]);},50);});
    D.addEventListener('keydown',gameKey,true);
    return ss;
  }
  function setCur(x){cur=x;if(ss){var b=ss.querySelector('.ss-lic');b.innerHTML='LICENSE THIS IMAGE'+(x&&x.id?' <b>'+esc(x.id)+'</b>':'');}}
  function clean(){clearInterval(drift);if(stop){try{stop();}catch(e){}stop=null;}}
  function close(){if(!ss)return;clean();var o=ss;ss=null;o.classList.remove('on');setTimeout(function(){o.remove();},600);D.removeEventListener('keydown',gameKey,true);lx=-1;ly=-1;arm();}
  function gameKey(e){if(e.key==='Escape'){e.preventDefault();close();}}

  function saver(){
    if(busy()||D.hidden){arm();return;}
    shell();ss.classList.remove('game');ss.classList.add('saver');
    ss.querySelector('.mg-stage').innerHTML='<div class="ss-pics"></div>';
    var mid=ss.querySelector('.ss-mid');mid.innerHTML='<button type="button" class="ss-play">PRESS SPACE TO PLAY</button>';
    mid.querySelector('.ss-play').addEventListener('click',function(e){e.stopPropagation();play();});
    pool=shuffle(IMGS.slice());next();drift=setInterval(next,2600);
  }
  function next(){
    if(!ss||!ss.classList.contains('saver'))return;var box=ss.querySelector('.ss-pics');var x=pool.shift();if(!x){pool=shuffle(IMGS.slice());x=pool.shift();}
    var im=new Image();im.alt='';
    im.onload=function(){if(!ss||!ss.classList.contains('saver'))return;
      var vh=innerHeight,vw=innerWidth,h=vh*(.28+Math.random()*.26),w=h*im.naturalWidth/im.naturalHeight;
      if(w>vw*.6){w=vw*.6;h=w*im.naturalHeight/im.naturalWidth;}
      im.style.width=w+'px';im.style.left=(Math.random()*(vw-w))+'px';im.style.top=(30+Math.random()*Math.max(0,vh-h-120))+'px';
      im.style.setProperty('--dx',(Math.random()*40-20)+'px');im.style.setProperty('--dy',(Math.random()*30-15)+'px');
      box.appendChild(im);requestAnimationFrame(function(){im.classList.add('on');});setCur(x);
      var all=box.querySelectorAll('img.on');if(all.length>4){var o=all[0];o.classList.remove('on');o.classList.add('off');setTimeout(function(){o.remove();},1600);}
    };
    im.src=x.m||x.l;
  }
  function leave(e){
    if(!ss)return;
    if(e&&e.type==='keydown'&&(e.key===' '||e.code==='Space')){e.preventDefault();play();return;}
    if(Date.now()-(+ss.dataset.t)<700)return;
    if(e&&(e.type==='touchstart'||e.type==='mousedown')&&e.target.closest&&e.target.closest('.ss-play,.ss-lic'))return;
    close();
  }

  /* ---------- Spiele ---------- */
  var GAMES=[['MEMORY',memory,'FIND THE PAIRS'],['PUZZLE',puzzle,'SLIDE THE TILES BACK INTO PLACE'],['DARKROOM',darkroom,'STOP WHEN THE PRINT LOOKS RIGHT'],['CATCH',catcher,'CATCH THE FRAMES WITH THE VIEWFINDER'],['QUIZ',quiz,'WHICH PROJECT IS IT FROM?']];
  function play(i){
    shell();clean();ss.classList.remove('saver');ss.classList.add('game');ss.dataset.t=Date.now();
    if(i==null){do{i=Math.random()*GAMES.length|0;}while(GAMES.length>1&&i===lastGame);}
    lastGame=i;var G=GAMES[i];
    ss.querySelector('.mg-name').textContent=G[0];ss.querySelector('.ss-mid').textContent=G[2];
    var old=ss.querySelector('.mg-win');if(old)old.remove();
    var st=ss.querySelector('.mg-st');st.textContent='';
    var stage=ss.querySelector('.mg-stage');stage.innerHTML='';stage.className='mg-stage g-'+G[0].toLowerCase();
    var api={status:function(t){st.textContent=t;},cur:setCur,end:function(head,sub){
      var w=el('div','mg-win','<p>'+esc(head)+(sub?'<br><em>'+esc(sub)+'</em>':'')+'</p><div><button type="button" class="mg-again">PLAY AGAIN</button><button type="button" class="mg-other">ANOTHER GAME</button><button type="button" class="mg-back">BACK TO SITE</button></div>');
      stage.appendChild(w);requestAnimationFrame(function(){w.classList.add('on');});
      w.querySelector('.mg-again').addEventListener('click',function(){play(i);});
      w.querySelector('.mg-other').addEventListener('click',function(){play();});
      w.querySelector('.mg-back').addEventListener('click',close);}};
    stop=G[1](stage,api)||null;
  }
  window.LJD_GAME=function(i){play(typeof i==="number"?i:null);};
  function pick(n){return shuffle(IMGS.slice()).slice(0,n);}
  function fit(box,ar){var bw=box.clientWidth,bh=box.clientHeight,w=bw,h=w/ar;if(h>bh){h=bh;w=h*ar;}return[w,h];}

  /* 1 MEMORY – Bilder im Originalformat */
  function memory(stage,api){
    var n=mob()?6:8,pics=pick(n),cards=shuffle(pics.concat(pics)),moves=0,found=0,open=[],lock=false,start=Date.now();
    var g=el('div','mg-grid '+(mob()?'c3':'c4'));stage.appendChild(g);
    function fmt(){var s=Math.floor((Date.now()-start)/1000);return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}
    api.status('MOVES 0 · 0:00');var tick=setInterval(function(){if(found<n)api.status('MOVES '+moves+' · '+fmt());},1000);
    cards.forEach(function(x){
      var c=el('button','mg-c','<span class="mg-f mg-b">*</span><span class="mg-f mg-i"><img alt="" src="'+esc(x.s||x.m)+'"></span>');c.type='button';
      c.addEventListener('click',function(){
        if(lock||c.classList.contains('up'))return;
        c.classList.add('up');open.push(c);api.cur(x);c._x=x;
        if(open.length===2){moves++;api.status('MOVES '+moves+' · '+fmt());lock=true;var a=open[0],b=open[1];
          if(a._x===b._x){setTimeout(function(){a.classList.add('ok');b.classList.add('ok');open=[];lock=false;found++;if(found===n){clearInterval(tick);api.end('SOLVED',moves+' moves, '+fmt());}},350);}
          else setTimeout(function(){a.classList.remove('up');b.classList.remove('up');open=[];lock=false;},950);}
      });
      g.appendChild(c);
    });
    return function(){clearInterval(tick);};
  }

  /* 2 PUZZLE – Schiebepuzzle 3×3, das Brett hat das Format des Bildes */
  function puzzle(stage,api){
    var x=pick(1)[0],N=3,ar=x.w/x.h,moves=0,done=false;api.cur(x);
    var wrap=el('div','pz-wrap');stage.appendChild(wrap);
    var sz=fit(stage,ar),W=sz[0]*.92,Hh=sz[1]*.92;
    var b=el('div','pz');b.style.width=W+'px';b.style.height=Hh+'px';wrap.appendChild(b);
    var pos=[];for(var i=0;i<N*N;i++)pos.push(i);/* pos[tile]=Feld */
    var empty=N*N-1,tiles=[];
    for(var t=0;t<N*N-1;t++){var d=el('button','pz-t');d.type='button';
      d.style.width=(W/N)+'px';d.style.height=(Hh/N)+'px';d.style.backgroundImage='url("'+(x.m||x.l)+'")';d.style.backgroundSize=W+'px '+Hh+'px';
      d.style.backgroundPosition=(-(t%N)*W/N)+'px '+(-Math.floor(t/N)*Hh/N)+'px';d._t=t;b.appendChild(d);tiles.push(d);
      d.addEventListener('click',function(){move(this._t,true);});}
    function place(){tiles.forEach(function(d){var p=pos[d._t];d.style.transform='translate('+((p%N)*W/N)+'px,'+(Math.floor(p/N)*Hh/N)+'px)';});}
    function adj(a,c){return(Math.abs(a%N-c%N)+Math.abs(Math.floor(a/N)-Math.floor(c/N)))===1;}
    function move(t,user){if(done)return;var p=pos[t];if(!adj(p,empty))return;pos[t]=empty;empty=p;
      if(user){moves++;api.status('MOVES '+moves);place();
        if(pos.every(function(v,k){return v===k;})){done=true;setTimeout(function(){b.classList.add('done');},300);setTimeout(function(){api.end('SOLVED',moves+' moves');},1300);}}}
    var last=-1;for(var k=0;k<90;k++){var opts=[];for(var q=0;q<N*N-1;q++)if(adj(pos[q],empty)&&q!==last)opts.push(q);var c=opts[Math.random()*opts.length|0];move(c,false);last=c;}
    var lastT=el('span','pz-t pz-last');lastT.style.cssText='width:'+(W/N)+'px;height:'+(Hh/N)+'px;background-image:url("'+(x.m||x.l)+'");background-size:'+W+'px '+Hh+'px;background-position:'+(-(N-1)*W/N)+'px '+(-(N-1)*Hh/N)+'px;transform:translate('+((N-1)*W/N)+'px,'+((N-1)*Hh/N)+'px)';b.appendChild(lastT);
    place();api.status('MOVES 0');
  }

  /* 3 DARKROOM – das Bild entwickelt sich unter Rotlicht; im richtigen Moment stoppen */
  function darkroom(stage,api){
    var round=0,total=0,raf=0,list=pick(3),wrap=el('div','dr-wrap');stage.appendChild(wrap);
    function go(){
      var x=list[round];api.cur(x);api.status('PRINT '+(round+1)+' / 3 · SCORE '+total);
      wrap.innerHTML='<div class="dr-pic"><img alt="" src="'+esc(x.m||x.l)+'"><span class="dr-red"></span></div><button type="button" class="dr-stop">STOP</button><p class="dr-msg"></p>';
      var pic=wrap.querySelector('.dr-pic'),img=pic.querySelector('img'),btn=wrap.querySelector('.dr-stop'),msg=wrap.querySelector('.dr-msg');
      var sz=fit({clientWidth:stage.clientWidth,clientHeight:stage.clientHeight-90},x.w/x.h);pic.style.width=sz[0]*.9+'px';pic.style.height=sz[1]*.9+'px';
      var dur=5200+Math.random()*2600,ideal=.5+Math.random()*.2,t0=0,b=3,stopped=false;
      function bright(t){return t<ideal?3-2*(t/ideal):1-.85*((t-ideal)/(1-ideal));}
      function frame(now){if(!t0)t0=now;var t=Math.min(1,(now-t0)/dur);b=bright(t);img.style.filter='brightness('+b.toFixed(3)+') contrast('+(.6+.4*Math.min(1,t/ideal)).toFixed(3)+')';
        if(t>=1){end();return;}raf=requestAnimationFrame(frame);}
      function end(){if(stopped)return;stopped=true;cancelAnimationFrame(raf);pic.classList.add('lit');
        var diff=Math.abs(b-1),pts=Math.max(0,Math.round(100-diff*140));total+=pts;
        msg.textContent=(pts>=90?'PERFECT PRINT':pts>=65?'GOOD PRINT':b>1?'TOO LIGHT':'TOO DARK')+' · '+pts+' POINTS';btn.textContent=round<2?'NEXT PRINT':'RESULT';
        api.status('PRINT '+(round+1)+' / 3 · SCORE '+total);
        btn.onclick=function(){round++;if(round<3)go();else api.end('YOUR SCORE: '+total,'out of 300');};}
      btn.onclick=end;pic.addEventListener('click',function(){if(!stopped)end();});
      img.onload=function(){raf=requestAnimationFrame(frame);};if(img.complete)raf=requestAnimationFrame(frame);
    }
    go();
    function key(e){if(e.key===' '){e.preventDefault();var b=wrap.querySelector('.dr-stop');if(b)b.click();}}
    D.addEventListener('keydown',key,true);
    return function(){cancelAnimationFrame(raf);D.removeEventListener('keydown',key,true);};
  }

  /* 4 CATCH – Bilder fallen, mit dem Sucher auffangen */
  function catcher(stage,api){
    var box=el('div','ct');stage.appendChild(box);
    var vf=el('div','ct-vf','<i></i><i></i><i></i><i></i>');box.appendChild(vf);
    var W=box.clientWidth,Hh=box.clientHeight,vw=Math.max(110,Math.min(190,W*.17)),vx=W/2,keys=0,score=0,lives=3,items=[],raf=0,last=0,spawnT=0,speed=Hh/4.2,over=false,q=shuffle(IMGS.slice());
    vf.style.width=vw+'px';vf.style.height=vw*.72+'px';
    function stat(){api.status('CAUGHT '+score+' · '+'●●●'.slice(0,lives)+'○○○'.slice(0,3-lives));}stat();
    function mv(cx){var r=box.getBoundingClientRect();vx=Math.max(vw/2,Math.min(W-vw/2,cx-r.left));}
    function pm(e){mv(e.touches?e.touches[0].clientX:e.clientX);}
    box.addEventListener('mousemove',pm);box.addEventListener('touchmove',function(e){e.preventDefault();pm(e);},{passive:false});box.addEventListener('touchstart',pm,{passive:true});
    function kd(e){if(e.key==='ArrowLeft')keys=-1;if(e.key==='ArrowRight')keys=1;}function ku(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight')keys=0;}
    D.addEventListener('keydown',kd,true);D.addEventListener('keyup',ku,true);
    function spawn(){var x=q.shift()||IMGS[Math.random()*IMGS.length|0];var w=Math.max(60,Math.min(110,W*.09)),h=w*x.h/x.w;
      var im=new Image();im.alt='';im.className='ct-i';im.src=x.s||x.m;im.style.width=w+'px';box.appendChild(im);
      items.push({el:im,x:w/2+Math.random()*(W-w),y:-h,w:w,h:h,d:x});}
    function frame(now){if(over)return;if(!last)last=now;var dt=Math.min(.05,(now-last)/1000);last=now;
      vx=Math.max(vw/2,Math.min(W-vw/2,vx+keys*W*.9*dt));var vy=Hh-vw*.72-14;vf.style.transform='translate('+(vx-vw/2)+'px,'+vy+'px)';
      spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(.55,1.5-score*.04);}
      speed+=dt*6;
      for(var i=items.length-1;i>=0;i--){var it=items[i];it.y+=speed*dt;it.el.style.transform='translate('+(it.x-it.w/2)+'px,'+it.y+'px)';
        var cy=it.y+it.h/2;
        if(cy>=vy&&cy<=vy+vw*.72&&Math.abs(it.x-vx)<vw/2){score++;api.cur(it.d);vf.classList.remove('hit');void vf.offsetWidth;vf.classList.add('hit');it.el.remove();items.splice(i,1);stat();continue;}
        if(it.y>Hh){it.el.remove();items.splice(i,1);lives--;stat();box.classList.remove('miss');void box.offsetWidth;box.classList.add('miss');
          if(lives<=0){over=true;api.end('YOU CAUGHT '+score+(score===1?' FRAME':' FRAMES'),score>=20?'sharp eye':'');return;}}}
      raf=requestAnimationFrame(frame);}
    raf=requestAnimationFrame(frame);
    return function(){over=true;cancelAnimationFrame(raf);D.removeEventListener('keydown',kd,true);D.removeEventListener('keyup',ku,true);};
  }

  /* 5 QUIZ – aus welchem Projekt ist das Bild? */
  function quiz(stage,api){
    var keys=Object.keys(S.p).filter(function(k){return S.p[k].i.length&&!S.p[k].x;});
    var round=0,score=0,R=5,wrap=el('div','qz');stage.appendChild(wrap);
    function title(k){var p=S.p[k];return(p.t||k)+(p.y?', '+p.y:'');}
    function go(){
      var k=keys[Math.random()*keys.length|0],pr=S.p[k],xi=pr.i[Math.random()*pr.i.length|0];
      var x=IMGS.filter(function(a){return a.l===xi[0];})[0]||IMGS[0];api.cur(x);
      var opts=shuffle(keys.filter(function(o){return o!==k;})).slice(0,2).concat([k]);opts=shuffle(opts);
      api.status('QUESTION '+(round+1)+' / '+R+' · SCORE '+score);
      wrap.innerHTML='<div class="qz-pic"><img alt="" src="'+esc(x.m||x.l)+'"></div><div class="qz-o"></div>';
      var pic=wrap.querySelector('.qz-pic'),sz=fit({clientWidth:stage.clientWidth,clientHeight:stage.clientHeight-(mob()?190:110)},x.w/x.h);pic.style.width=sz[0]+'px';pic.style.height=sz[1]+'px';
      var o=wrap.querySelector('.qz-o'),lock=false;
      opts.forEach(function(ok){var b=el('button','',esc(title(ok).toUpperCase()));b.type='button';o.appendChild(b);
        b.addEventListener('click',function(){if(lock)return;lock=true;
          [].forEach.call(o.children,function(c,j){if(opts[j]===k)c.classList.add('right');});
          if(ok===k)score++;else b.classList.add('wrong');
          api.status('QUESTION '+(round+1)+' / '+R+' · SCORE '+score);
          setTimeout(function(){round++;if(round<R)go();else api.end(score+' / '+R+' RIGHT',score===R?'you know the archive':'');},1300);});});
    }
    if(keys.length<3){api.end('NOT ENOUGH PROJECTS');return;}
    go();
  }
}

function page(){
  accordions();
  mobileNav();
  mobileSlide();
  italicYears(D.body);
  search();moveSearch();
  ticker();
  hover();
  fitLists();addEventListener('resize',fitLists);
  lighttable();
  project();
  shop();
  idle();
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',run);else run();
})();
