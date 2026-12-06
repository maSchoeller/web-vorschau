/* Ölguss im Kopfbereich der Startseite.
   Grundsatz: Das SVG steht ohne JavaScript fertig da. Dieses Skript blendet es
   höchstens kurz aus (CSS-Fallback hebt das nach 3 s von selbst auf), spielt den
   Guss erst ab, wenn Seite und Kopfbereich sichtbar sind, und erzwingt den
   Endzustand per setTimeout. Die Nachwelle danach läuft nur im Sichtbereich. */
(function(){
  var d=document.documentElement;
  if(!d.classList||!window.matchMedia||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  d.classList.add('og');
  var notbremse=setTimeout(function(){d.classList.remove('og');},3000);

  function init(){
    var svg=document.querySelector('.tropfen');
    var sec=svg&&svg.parentNode;
    if(!svg||!svg.classList){d.classList.remove('og');return;}
    var nach=svg.querySelector('.nachwelle'),flimmer=svg.querySelector('.flimmer'),faeden=svg.querySelectorAll('line');
    var gestartet=false,imBild=!('IntersectionObserver' in window),raf=0,zeit=0,letzte=0,ruhe=false;
    var DAUER=5600;

    function sichtbar(){return imBild&&document.visibilityState!=='hidden';}

    function fertig(){
      for(var i=0;i<faeden.length;i++)faeden[i].setAttribute('y1','-1400');
      svg.classList.remove('spielt');
      d.classList.remove('og');
      svg.classList.add('ruhe');
      ruhe=true;
      weiter();
    }
    function start(){
      if(gestartet||!sichtbar())return;
      gestartet=true;
      clearTimeout(notbremse);
      /* Faden während des Gusses genau ab Oberkante des Kopfbereichs zeichnen */
      try{
        var m=svg.getScreenCTM();
        if(m&&m.d>0){
          var y=(sec.getBoundingClientRect().top-m.f)/m.d-12;
          y=Math.max(-1400,Math.min(y,-20)).toFixed(1);
          for(var i=0;i<faeden.length;i++)faeden[i].setAttribute('y1',y);
        }
      }catch(e){}
      svg.classList.add('spielt');
      d.classList.remove('og');
      setTimeout(fertig,DAUER);
    }
    function weiter(){
      if(ruhe&&sichtbar()&&!raf){letzte=0;raf=requestAnimationFrame(tick);}
    }
    function tick(ts){
      raf=0;
      if(!sichtbar())return;
      var dt=letzte?Math.min(ts-letzte,50):16;
      letzte=ts;zeit+=dt;
      /* Nachwelle: alle 7 s ein neuer Ring, der sich 4,5 s lang ausbreitet */
      if(nach){
        var t=(zeit%7000)/4500;
        if(t<=1){
          var s=.04+1.06*(1-Math.pow(1-t,3));
          nach.style.transform='scale('+s.toFixed(4)+')';
          nach.style.opacity=(.55*(1-t)*Math.min(1,t*6)).toFixed(3);
        }else{nach.style.opacity='0';}
      }
      if(flimmer)flimmer.style.strokeDashoffset=(-(zeit*.045)%66).toFixed(2);
      raf=requestAnimationFrame(tick);
    }

    if(!imBild){
      new IntersectionObserver(function(e){
        imBild=e[0].isIntersecting;
        start();weiter();
      }).observe(sec);
    }
    document.addEventListener('visibilitychange',function(){start();weiter();});
    start();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
