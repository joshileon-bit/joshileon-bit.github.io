/* Farbwelt der Seite. Wird von build.py direkt in den Seitenkopf geschrieben, damit nichts weiß aufblitzt. */
/* Farbe pro Besuch: nach Gewicht gelost; nur Weiß darf zweimal hintereinander kommen */
(function(){
  var H=document.documentElement;
  var COLORS=[ // Farbe, Gewicht (Anteil), 1 = dunkle Seite mit weißer Schrift
    ['#FFFFFF',50,0], // Weiß, am häufigsten
    ['#F6F3EC',10,0], // Offwhite
    ['#E6E6E7',10,0], // leichtes Grau
    ['#1C0F1B',10,1], // Plum Black
    ['#1B06C7',10,1], // Neonblau
    ['#A8151B',10,1]  // Rot (Träger aus Aftersun)
  ];
  var c=null,k=function(h){return COLORS.filter(function(x){return x[0]===h;})[0];};
  function draw(old){
    var a=COLORS.filter(function(x,i){return !i||x!==old;}),n=0;a.forEach(function(x){n+=x[1];});
    var r=Math.random()*n;for(var i=0;i<a.length;i++){r-=a[i][1];if(r<0)return a[i];}return a[0];
  }
  try{c=k(sessionStorage.getItem('ljd-col'));var nv=performance.getEntriesByType('navigation')[0];
    if(!c||(nv&&nv.type==='reload')){c=draw(c);sessionStorage.setItem('ljd-col',c[0]);}
  }catch(x){c=c||draw();}
  H.style.setProperty('--bg',c[0]);H.classList.toggle('dk',!!c[2]);
})();
