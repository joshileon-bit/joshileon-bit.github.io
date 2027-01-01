/* Farbe der Seite: am Computer weiß, am Handy blau. Wird von build.py direkt in den Seitenkopf geschrieben, damit nichts aufblitzt. */
(function(){var H=document.documentElement,q=matchMedia('(max-width:768px)');
  function f(){H.style.setProperty('--bg',q.matches?'#1B06C7':'#FFFFFF');H.classList.toggle('dk',q.matches);}
  f();q.addEventListener('change',f);
})();
