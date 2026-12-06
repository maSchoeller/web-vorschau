(function(){
var d=document,h=d.documentElement,b=d.getElementById('menue'),n=d.getElementById('nav');
if(!b||!n)return;
h.classList.add('js');
b.setAttribute('aria-expanded','false');
function zu(){n.classList.remove('offen');b.setAttribute('aria-expanded','false');b.textContent='Menü';}
b.addEventListener('click',function(){
  var o=n.classList.toggle('offen');
  b.setAttribute('aria-expanded',o?'true':'false');
  b.textContent=o?'Schließen':'Menü';
  if(o){var a=n.querySelector('a');if(a)a.focus();}
});
d.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&n.classList.contains('offen')){zu();b.focus();}
});
n.addEventListener('focusout',function(e){
  var t=e.relatedTarget;
  if(n.classList.contains('offen')&&t&&!n.contains(t)&&t!==b)zu();
});
if(window.matchMedia){
  var m=window.matchMedia('(min-width:1121px)');
  var r=function(){if(m.matches)zu();};
  if(m.addEventListener)m.addEventListener('change',r);else if(m.addListener)m.addListener(r);
}
})();
