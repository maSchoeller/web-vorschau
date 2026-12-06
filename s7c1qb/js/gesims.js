/* Gesims ziehen: Schablone fährt einmal über das Gesims am Fuß des Kopfbereichs.
   Ohne JS, bei reduzierter Bewegung oder nach Zeitlimit steht das fertige Gesims da. */
(function(){
var g=document.getElementById('gesims');
if(!g||!window.requestAnimationFrame||!('IntersectionObserver' in window))return;
if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var deck=g.querySelector('.gesims-deck'),sch=g.querySelector('.gesims-schablone');
if(!deck||!sch)return;

var DAUER=2800,LIMIT=6000,gestartet=false,fertig=false,sichtbar=false,
    raf=0,t0=0,vergangen=0,notbremse=0,wache=0,letzter=0,W=0,SW=0,krumen=0,naechste=0.06;

function weich(p){return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;}
function mass(){W=g.clientWidth;SW=sch.getBoundingClientRect().width||40;}

function setze(p){
  var x=-SW+(W+SW*1.2)*weich(p);
  sch.style.transform='translate3d('+x.toFixed(1)+'px,0,0)';
  deck.style.transform='translate3d('+(x+SW*.72).toFixed(1)+'px,0,0)';
  if(p>=naechste&&p<.95&&krumen<9){naechste+=.1;krumen++;krume(x+SW*.78);}
}

function krume(x){
  var w=document.createElement('span');w.className='gesims-krume';
  w.style.transform='translateX('+x.toFixed(0)+'px)';
  var i=document.createElement('i');
  i.style.setProperty('--dx',(Math.random()*14-4).toFixed(0)+'px');
  w.appendChild(i);g.appendChild(w);
  i.addEventListener('animationend',function(){if(w.parentNode)w.parentNode.removeChild(w);});
}

function ende(){
  if(fertig)return;fertig=true;
  cancelAnimationFrame(raf);clearTimeout(notbremse);clearInterval(wache);
  g.classList.remove('zieht');
  sch.style.transform='';deck.style.transform='';
  var k=g.querySelectorAll('.gesims-krume');for(var j=0;j<k.length;j++)k[j].parentNode.removeChild(k[j]);
  g.classList.add('fertig');
  if(io)io.disconnect();
  document.removeEventListener('visibilitychange',sicht);
  window.removeEventListener('resize',mass);
}

function bild(now){
  if(fertig)return;
  if(!t0)t0=now-vergangen;
  vergangen=now-t0;letzter=performance.now();
  var p=Math.min(vergangen/DAUER,1);
  setze(p);
  if(p>=1){ende();return;}
  cancelAnimationFrame(raf);raf=requestAnimationFrame(bild);
}

function los(){
  if(fertig)return;
  if(!gestartet){
    gestartet=true;mass();
    notbremse=setTimeout(ende,LIMIT);
    // Falls requestAnimationFrame gedrosselt wird: grob weiterschalten statt stehenbleiben.
    wache=setInterval(function(){
      if(fertig){clearInterval(wache);return;}
      var jetzt=performance.now();
      if(raf&&jetzt-letzter>250){bild(jetzt);}
    },150);
    window.addEventListener('resize',mass);
    g.classList.add('zieht');
    mass();setze(0);
  }
  cancelAnimationFrame(raf);t0=0;letzter=performance.now();
  raf=requestAnimationFrame(bild);
}
function halt(){cancelAnimationFrame(raf);raf=0;}

function pruefe(){
  if(fertig)return;
  if(sichtbar&&document.visibilityState==='visible')los();
  else if(gestartet)halt();
}
function sicht(){
  // Tab wird verborgen, während gezogen wird: sofort fertig zeigen.
  if(gestartet&&document.visibilityState!=='visible'){ende();return;}
  pruefe();
}

var io=new IntersectionObserver(function(e){
  sichtbar=e[e.length-1].isIntersecting;pruefe();
},{threshold:.6});
document.addEventListener('visibilitychange',sicht);
try{io.observe(g);}catch(err){ende();}
})();
