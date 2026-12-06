(function(){
  var knopf=document.querySelector('.menue-knopf'),nav=document.getElementById('hauptmenue');
  if(!knopf||!nav)return;
  document.documentElement.classList.add('js');
  var mq=window.matchMedia('(max-width:760px)');
  function sync(){if(mq.matches){nav.hidden=knopf.getAttribute('aria-expanded')!=='true'}else{nav.hidden=false}}
  knopf.setAttribute('aria-expanded','false');
  knopf.addEventListener('click',function(){
    knopf.setAttribute('aria-expanded',knopf.getAttribute('aria-expanded')==='true'?'false':'true');sync();
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&mq.matches&&knopf.getAttribute('aria-expanded')==='true'){knopf.setAttribute('aria-expanded','false');sync();knopf.focus();}
  });
  (mq.addEventListener?mq.addEventListener('change',sync):mq.addListener(sync));
  sync();
})();
