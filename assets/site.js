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
var ALL=[];Object.keys(S.p).forEach(function(k){S.p[k].i.forEach(function(x){ALL.push({p:k,l:x[0],s:x[1],w:x[2],h:x[3],n:x[4],m:x[5]||x[0],id:x[6]||''});});});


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
  /* Name steht nicht mehr auf dem Bild; nur die Passwort-Seite behält ihre Zeile */
  if(gate){var nm=el('div','fl-n');nm.textContent='Soon online';st.appendChild(nm);}
  D.body.appendChild(fl);
  /* Ein einziges Zufallsbild: erst das kleine (/img/_fl, fordert schon der <head> an), dann dasselbe Bild scharf darüber */
  var done=false,pre=(window.LJD_FL||[])[0],x=pre?ALL.filter(function(a){return a.id===pre._id;})[0]:null;
  if(!x){x=shuffle(ALL.filter(function(a){return a.id;}))[0];pre=null;}
  function show(im,z){im.alt='';im.className='fl-i';im.style.zIndex=z;
    (im.decode?im.decode():Promise.resolve()).then(function(){if(!done)st.insertBefore(im,st.firstChild);},function(){});}
  if(x){if(!pre){pre=new Image();pre.src='/img/_fl/'+x.id+'.webp';}
    show(pre,0);var big=new Image();big.src=mob()?x.m:x.l;show(big,1);}
  function close(){if(done)return;done=true;window.LJD_FL=null;fl.classList.add('out');setTimeout(function(){fl.remove();},800);}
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
    kh.innerHTML='<span class="k kl">&larr;</span><span class="k kr">&rarr;</span><span class="kt">'+'Use arrow keys'.split('').map(function(c,i){return'<b style="--i:'+i+'">'+(c===' '?'&nbsp;':c)+'</b>';}).join('')+'</span>';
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
    im.parentNode.addEventListener('click',function(e){if(zone(e.clientX))return;lightbox(list,i);});
  });
  /* Desktop: links/rechts auf dem Bildschirm (je 35 %) klicken = ein Bild zurück/weiter, Mitte = groß ansehen + LICENSE */
  function zone(x){if(mob())return 0;var r=x/innerWidth;return r>.65?1:r<.35?-1:0;}
  function arrow(z){var c=D.getElementById('cur');if(c){c.classList.toggle('c-r',z>0);c.classList.toggle('c-l',z<0);}}
  strip.addEventListener('click',function(e){var z=zone(e.clientX);if(!z||e.target.closest('a,button')||String(getSelection()))return;stepBy(z);});
  strip.addEventListener('mousemove',function(e){arrow(zone(e.clientX));},{passive:true});
  strip.addEventListener('mouseleave',function(){arrow(0);});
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
  function goTo(t){clearTimeout(idle);snapping=true;strip.scrollTo({left:t,behavior:'smooth'});clearTimeout(snapT);snapT=setTimeout(function(){snapping=false;kt=null;},1400);}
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
    e.preventDefault();stepBy(e.key==='ArrowRight'?1:-1);keyHint(e.key);});
  function stepBy(d){
    /* während einer Fahrt vom Ziel aus weiterzählen, damit schnelles Drücken/Klicken nicht verschluckt wird */
    var x=kt!==null?kt:strip.scrollLeft,pts=points(),t=d>0?pts.filter(function(p){return p>x+2;})[0]:pts.filter(function(p){return p<x-2;}).pop();
    if(t!==undefined){kt=t;goTo(t);}}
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
  if(!LP){LP=el('div');LP.id='licp';LP.setAttribute('role','dialog');LP.setAttribute('aria-modal','true');D.body.appendChild(LP);
    LP.addEventListener('click',function(e){if(e.target===LP)closeLP();});
    D.addEventListener('keydown',function(e){if(e.key==='Escape'&&LP.classList.contains('on')){e.stopImmediatePropagation();e.preventDefault();closeLP();}/* stopImmediate: sonst schließt derselbe Esc danach auch die Lightbox */},true);}
  LP.setAttribute('aria-label',label);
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

/* Link „Print shop“ neben der Suche – Buchstaben wellen beim Scrollen */
function printShop(f){
  if(!S.shop)return;
  var a=el('a','pshop');a.href='/editions/';a.setAttribute('aria-label','Print shop');
  if(location.pathname.indexOf('/editions/')===0)a.classList.add('on');
  'Print shop'.split('').forEach(function(c){var s=el('span');s.setAttribute('aria-hidden','true');s.textContent=c===' '?'\u00a0':c;a.appendChild(s);});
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
  f.innerHTML='<input type="search" placeholder="'+SEARCH_PH+'" aria-label="search" autocomplete="off"><button type="button" class="sr-all"></button><button type="button" class="sr-del">Delete</button>';
  D.getElementById('top').appendChild(f);
  printShop(f);
  var cnt=el('button','sr-cnt');cnt.type='button';imgs(ALL.length).split('').forEach(function(c){var s=el('span');s.setAttribute('aria-hidden','true');s.textContent=c===' '?'\u00a0':c;cnt.appendChild(s);});cnt.setAttribute('aria-label',imgs(ALL.length)+' online, open archive');cnt.addEventListener('click',function(){archive(cnt);});f.insertBefore(cnt,f.querySelector('input'));
  var inp=f.querySelector('input'),all=f.querySelector('.sr-all'),del=f.querySelector('.sr-del'),msg=el('div');msg.id='srm';D.body.appendChild(msg);
  if(D.body.classList.contains('project')&&!mob()){/* Projektseiten: nur das Wort „Search“, klappt beim Anklicken auf – die Fotos bleiben frei */
    f.classList.add('zu');inp.placeholder='Search';
    inp.addEventListener('focus',function(){f.classList.remove('zu');inp.placeholder=SEARCH_PH;});
    inp.addEventListener('blur',function(){if(!inp.value){f.classList.add('zu');inp.placeholder='Search';}});
    del.addEventListener('click',function(){f.classList.add('zu');inp.placeholder='Search';});}
  var last=[],z=60,cards=[];
  function clear(){cards.forEach(function(c){c.classList.add('bye');setTimeout(function(){c.remove();},400);});cards=[];msg.textContent='';all.classList.remove('on');f.classList.remove('has');}
  function card(x,i,n){
    var c=el('div','sr');var r=x.w/x.h,w=mob()?Math.round(Math.min(innerWidth*(.36+Math.random()*.16),innerHeight*.42*r)):Math.round(Math.min(260,Math.max(140,200*Math.sqrt(r))));
    c.innerHTML='<img src="'+esc(x.s)+'" alt=""><button type="button" class="sr-lic">License</button><div class="sr-cap"><b>'+esc(x.id)+'</b> '+esc(x.n)+'</div><div class="sr-rs"></div>';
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
    if(!res.length){msg.textContent='No matches';return;}
    msg.textContent=res.length+(res.length===1?' image':' images');
    if(mob()){all.textContent='Grid';all.classList.add('on');}
    res.slice(0,SEARCH_MAX).forEach(card);
    if(res.length>SEARCH_MAX){all.textContent='All ('+res.length+')';all.classList.add('on');}
  }
  var t;inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){go(inp.value);},350);});
  f.addEventListener('submit',function(e){e.preventDefault();go(inp.value,true);inp.blur();});
  del.addEventListener('click',function(){inp.value='';clear();trash();});
  all.addEventListener('click',function(){allView(last,inp.value);});
}
/* Archiv: alle Bilder oder nach Themen (S.th aus _themen.txt) */
function imgs(n){return n+(n===1?' image':' images');}
function gridInto(g,list){
  g.textContent='';
  list.forEach(function(x,i){var f=el('figure','','<img loading="lazy" src="'+esc(x.s)+'" width="'+x.w+'" height="'+x.h+'" alt="'+esc(x.id)+'" tabindex="0"><button type="button" class="sr-lic">License</button><figcaption><b>'+esc(x.id)+'</b> '+esc(S.p[x.p].t)+'</figcaption>');
    f.addEventListener('click',function(e){if(e.target.closest('.sr-lic')){licensePanel([x]);return;}lightbox(list,i);});
    f.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName==='IMG')lightbox(list,i);});g.appendChild(f);});
}
function archive(back){
  var o=sraBox(),TH=S.th||[],pos=0;
  o.innerHTML='<div class="sra-h"><span class="ar-n"></span><nav class="ar-v"><button type="button" data-v="img">Images</button>'+(TH.length?'<button type="button" data-v="th">Topics</button>':'')+'</nav><button type="button" class="sra-x" aria-label="Close">×</button></div><div class="ar-b"></div>';
  var b=o.querySelector('.ar-b'),n=o.querySelector('.ar-n');
  function uniq(t){var s={};t[1].forEach(function(u){u[1].forEach(function(i){s[i]=1;});});return Object.keys(s).map(Number).sort(function(a,c){return a-c;});}
  function mark(v){o.querySelectorAll('.ar-v button').forEach(function(x){var on=x.dataset.v===v;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false');});}
  function grid(list,title){
    b.innerHTML=(title?'<div class="ar-t"><button type="button">← Topics</button><span>'+esc(title)+' — '+imgs(list.length)+'</span></div>':'')+'<div class="sra-g"></div>';
    if(title)b.querySelector('.ar-t button').onclick=function(){topics();o.scrollTop=pos;};
    gridInto(b.querySelector('.sra-g'),list);o.scrollTop=0;}
  function topics(){mark('th');
    b.innerHTML='<div class="ar-l">'+TH.map(function(t,i){return'<section><button type="button" class="ar-o" data-i="'+i+'"><span>'+esc(t[0])+'</span><em>'+uniq(t).length+'</em></button>'+t[1].map(function(u,j){return'<button type="button" data-i="'+i+'" data-j="'+j+'"><span>'+esc(u[0])+'</span><em>'+u[1].length+'</em></button>';}).join('')+'</section>';}).join('')+'</div><p class="ar-f">An image can belong to more than one topic.</p>';
    b.querySelectorAll('.ar-l button').forEach(function(x){x.onclick=function(){pos=o.scrollTop;var t=TH[x.dataset.i],u=x.dataset.j===undefined?null:t[1][x.dataset.j];grid((u?u[1]:uniq(t)).map(function(i){return ALL[i];}),t[0]+(u?' / '+u[0]:''));};});
    o.scrollTop=0;}
  n.textContent=imgs(ALL.length);
  o.querySelectorAll('.ar-v button').forEach(function(x){x.onclick=function(){if(x.dataset.v==='th')topics();else{mark('img');grid(ALL);}};});
  o.querySelector('.sra-x').onclick=o._close;o._back=back;
  mark('img');grid(ALL);o.classList.add('on');H.style.overflow='hidden';o.tabIndex=-1;o.focus({preventScroll:true});
}
function sraBox(){
  var o=D.getElementById('sra');if(o)return o;
  o=el('div');o.id='sra';D.body.appendChild(o);
  o._close=function(){o.classList.remove('on');H.style.overflow='';if(o._back){o._back.focus({preventScroll:true});o._back=null;}};
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&o.classList.contains('on')&&!(LB&&LB.classList.contains('on'))&&!(LP&&LP.classList.contains('on')))o._close();},true);
  return o;
}
function allView(list,q){
  var o=sraBox();
  o.innerHTML='<div class="sra-h"><span>'+esc(q)+' — '+imgs(list.length)+'</span><button type="button" class="sra-x" aria-label="Close">×</button></div><div class="sra-g"></div>';
  gridInto(o.querySelector('.sra-g'),list);
  o.querySelector('.sra-x').onclick=o._close;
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
      var ms=D.getElementById('msr');/* Suche + Print shop stecken schon im Menü: beim Nachladen der Reiter behalten */
      home.innerHTML=d.innerHTML;if(ms)home.insertBefore(ms,home.firstChild);accordions(home);italicYears(home);thumbs(home);moveSearch();});}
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
  /* Tippen = weiter (Überblendung), Wischen = Bild folgt dem Finger: nach links weiter, nach rechts zurück */
  var list=shuffle(ALL.slice()),n=list.length,i=0,cur=null,cache={},token=0;
  function get(k){k=(k%n+n)%n;if(!cache[k]){var im=new Image();im.alt='';im.decoding='async';im.draggable=false;im.src=list[k].m;cache[k]=im;}return cache[k];}
  function near(){for(var k in cache){var d=Math.abs(k-i);d=Math.min(d,n-d);if(d>2&&cache[k]!==cur&&!cache[k].parentNode)delete cache[k];}get(i+1);get(i-1);}
  function high(im){if(im.naturalWidth)box.style.height=Math.round(box.offsetWidth*im.naturalHeight/im.naturalWidth)+'px';}
  function clear(){box.querySelectorAll('img').forEach(function(o){if(o!==cur)o.remove();});}
  function pos(im,x){im.style.transform=x?'translate3d('+x+'px,0,0)':'';}
  function fade(d){var t=++token,k=((i+d)%n+n)%n,im=get(k);
    function go(){if(t!==token)return;i=k;clear();var old=cur;if(old===im)return;high(im);im.classList.remove('drag','on');pos(im,0);box.appendChild(im);void im.offsetWidth;im.classList.add('on');cur=im;
      if(old){old.classList.remove('on');setTimeout(function(){if(cur!==old)old.remove();},1200);}near();}
    if(im.complete&&im.naturalWidth)go();else{im.onload=go;im.onerror=function(){if(t===token){i=k;fade(d);}};}}
  var sx=0,sy=0,dx=0,t0=0,mode=0,nb=null,swiped=0,settle=0;
  function finish(){if(settle){clearTimeout(settle.t);var f=settle.f;settle=0;f();}}
  function side(d){var im=get(i+d);if(nb===im)return;if(nb&&nb!==cur)nb.remove();nb=im;im.classList.add('drag','on');box.appendChild(im);}
  box.addEventListener('touchstart',function(e){if(e.touches.length>1||!cur)return;finish();sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;mode=1;t0=Date.now();},{passive:true});
  box.addEventListener('touchmove',function(e){if(!mode)return;var x=e.touches[0].clientX-sx,y=e.touches[0].clientY-sy;
    if(mode===1){if(Math.abs(x)<8&&Math.abs(y)<8)return;if(Math.abs(y)>Math.abs(x)){mode=0;return;}mode=2;token++;clear();cur.classList.add('drag');}
    if(e.cancelable)e.preventDefault();dx=x;var W=box.offsetWidth,d=dx<0?1:-1;side(d);pos(cur,dx);pos(nb,dx+d*W);},{passive:false});
  function end(e){if(mode!==2){mode=0;return;}mode=0;swiped=Date.now();
    var W=box.offsetWidth,d=dx<0?1:-1,ok=e.type==='touchend'&&(Math.abs(dx)>W*.22||(Math.abs(dx)>30&&Date.now()-t0<300)),a=cur,b=nb;nb=null;
    [a,b].forEach(function(o){o.classList.add('glide');});void a.offsetWidth;pos(a,ok?-d*W:0);pos(b,ok?0:d*W);
    if(ok){i=((i+d)%n+n)%n;cur=b;if(b.naturalWidth)high(b);else b.addEventListener('load',function(){if(cur===b)high(b);},{once:true});}
    settle={f:function(){[a,b].forEach(function(o){o.classList.remove('glide','drag');pos(o,0);if(o!==cur){o.classList.remove('on');o.remove();}});near();}};
    settle.t=setTimeout(finish,340);}
  box.addEventListener('touchend',end);box.addEventListener('touchcancel',end);
  box.addEventListener('click',function(){if(Date.now()-swiped<400)return;finish();fade(1);});fade(0);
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
}
/* ===== Ruhe: nach 30 s Reiter zu, nach 45 s Bildschirmschoner · RANDOM GAME: eins von 5 Spielen ===== */
var IDLE_CLOSE=30000,IDLE_SAVER=45000;
function idle(){
  if(!ALL.length)return;
  try{if(sessionStorage.getItem('ljd-idle-test')){IDLE_CLOSE=3000;IDLE_SAVER=6000;}}catch(e){}/* nur zum Testen */
  var t1=0,t2=0,ss=null,cur=null,stop=null;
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
  var top=D.getElementById('top');
  function run(){
    if(D.hidden||H.classList.contains('locked'))return;
    /* Handy: Fotos im Menü (.mth) zählen nie – zu ist es unsichtbar, offen liegt die Kopfzeile auf eigenem Untergrund */
    var offen=H.classList.contains('mnav-open'),ims=[].map.call(offen?[]:D.querySelectorAll('.ph img,#hv img.on,#mslide img'),function(im){return{im:im,r:im.getBoundingClientRect()};}).filter(function(o){return o.r.width>0&&o.r.right>0&&o.r.left<innerWidth&&o.r.bottom>0&&o.r.top<innerHeight;});
    if(H.classList.contains('dk')){ims.forEach(function(o){o.m=+getComputedStyle(o.im).opacity>.7&&map(o.im);});[].forEach.call(D.querySelectorAll('#kh,#mstar,#name,.pshop span,.sr-cnt span,#srch input'),function(e){e.classList.toggle('kb',!H.classList.contains('mnav-open')&&!!e.offsetWidth&&hell(e,ims));});return;}
    ['kh','mstar'].forEach(function(id){var e=D.getElementById(id);if(e)e.classList.toggle('kw',look(e,ims)==='w');});
    if(!top||!/\b(home|project)\b/.test(D.body.className))return;
    var els=[].slice.call(top.querySelectorAll('#name,.pshop,.sr-cnt,#srch input')).filter(function(e){return e.offsetWidth;}),v=els.map(function(e){return look(e,ims);}),ok=v.indexOf('')<0;
    top.classList.toggle('kx',ok);els.forEach(function(e,i){e.classList.toggle('kw',ok&&v[i]==='w');});
  }
  var t=0;function soon(){if(!t)t=setTimeout(function(){t=0;run();},40);}
  D.addEventListener('scroll',soon,true);addEventListener('resize',soon);setInterval(run,250);run();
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
  kontrast();
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',run);else run();
})();
