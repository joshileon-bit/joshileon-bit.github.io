/* Farbe der Seite: immer weiß. Wird von build.py direkt in den Seitenkopf geschrieben, damit nichts aufblitzt. */
(function(){var H=document.documentElement,q=matchMedia('(max-width:768px)');
  function f(){H.style.setProperty('--bg','#FFFFFF');H.classList.remove('dk');}
  f();q.addEventListener('change',f);
})();
