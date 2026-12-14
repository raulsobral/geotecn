
document.getElementById('ano').textContent=new Date().getFullYear();
document.querySelectorAll('.c').forEach(function(b){b.addEventListener('click',function(){
  document.querySelectorAll('.c').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
  document.querySelectorAll('.leg p').forEach(function(p){p.hidden=p.dataset.i!==b.dataset.i});
})});
var fm=document.getElementById('f');if(fm)fm.addEventListener('submit',async function(e){
  e.preventDefault();
  var f=this,st=document.getElementById('status'),bt=f.querySelector('button');
  bt.disabled=true;st.textContent='Enviando...';
  try{
    var r=await fetch(f.action,{method:'POST',headers:{Accept:'application/json'},body:new FormData(f)});
    var j=await r.json();
    if(!j.success)throw new Error();
    f.reset();st.textContent='Cadastro recebido. Obrigado!';
  }catch(x){st.textContent='Não foi possível enviar agora. Tente novamente mais tarde.';}
  bt.disabled=false;
});

(function(){
var c=document.getElementById('cena'),g=c&&c.getContext('2d'),txt=document.getElementById('leitura'),mais=document.getElementById('mais');
if(!c)return;
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
var COR=['#a9573a','#dfb354','#7f9a8b','#2b414a'],W,H,furos=[],rodando=false;
var reais=[function(x){return .24+.07*Math.sin(x*7.1)+.03*Math.sin(x*19)},function(x){return .48+.09*Math.sin(x*4.3+2)+.03*Math.sin(x*15)},function(x){return .73+.07*Math.sin(x*6+4)+.02*Math.sin(x*23)}];
function estima(k,x){
  var f=furos.slice().sort(function(a,b){return a.x-b.x});
  if(x<=f[0].x)return reais[k](f[0].x);
  for(var i=1;i<f.length;i++)if(x<=f[i].x){var a=f[i-1],b=f[i],t=(x-a.x)/(b.x-a.x||1);t=t*t*(3-2*t);return reais[k](a.x)*(1-t)+reais[k](b.x)*t}
  return reais[k](f[f.length-1].x);
}
function dist(x){return Math.min.apply(null,furos.map(function(f){return Math.abs(f.x-x)}))}
function desenha(agora){
  g.clearRect(0,0,W,H);
  var prontos=furos.filter(function(f){return prog(f,agora)>=1}),vivo=false;
  var todos=furos;
  if(prontos.length>1){
    var ult=Math.max.apply(null,prontos.map(function(f){return f.t0})),a=calmo?1:Math.min(1,Math.max(0,(agora-ult-1100)/900));
    if(a<1)vivo=true;
    furos=prontos;
    var xs=prontos.map(function(f){return f.x}),ini=Math.min.apply(null,xs),fim=Math.max.apply(null,xs);
    var vai=prontos.length===2?ini+(fim-ini)*a:fim;
    for(var k=0;k<4;k++){
      g.beginPath();
      for(var p=ini*W;p<=vai*W;p+=4){var y=k?estima(k-1,p/W)*H:0;g.lineTo(p,y)}
      for(p=vai*W;p>=ini*W;p-=4){g.lineTo(p,k<3?estima(k,p/W)*H:H)}
      g.globalAlpha=.55;g.fillStyle=COR[k];g.fill();
    }
    g.globalAlpha=1;
    for(k=0;k<3;k++){
      g.beginPath();
      for(p=ini*W;p<=vai*W;p+=4){var x=p/W;g.lineTo(p,estima(k,x)*H-dist(x)*H*.3)}
      for(p=vai*W;p>=ini*W;p-=4){x=p/W;g.lineTo(p,estima(k,x)*H+dist(x)*H*.3)}
      g.fillStyle='rgba(255,255,255,.55)';g.fill();
      g.beginPath();for(p=ini*W;p<=vai*W;p+=4)g.lineTo(p,estima(k,p/W)*H);
      g.setLineDash([7,6]);g.lineWidth=2;g.strokeStyle='#10272d';g.stroke();g.setLineDash([]);
    }
  }
  furos=todos;
  furos.forEach(function(f){
    var q=prog(f,agora);if(q<1)vivo=true;
    var x=f.x*W,fundo=q*H,topo=0;
    for(var k=0;k<4;k++){var base=k<3?reais[k](f.x)*H:H;if(fundo>topo){g.fillStyle=COR[k];g.fillRect(x-9,topo,18,Math.min(base,fundo)-topo)}topo=base}
    if(q<=0)return;g.lineWidth=2;g.strokeStyle='#10272d';g.strokeRect(x-9,0,18,fundo);
    if(q>0&&q<1){g.fillStyle='#10272d';g.beginPath();g.moveTo(x-9,fundo);g.lineTo(x+9,fundo);g.lineTo(x,fundo+13);g.fill()}
  });
  if(vivo)requestAnimationFrame(desenha);else rodando=false;
}
function prog(f,t){return calmo?1:Math.min(1,Math.max(0,(t-f.t0)/1100))}
function roda(){if(!rodando){rodando=true;requestAnimationFrame(desenha)}}
function conta(){
  var m=0;for(var x=0;x<=1;x+=.01)m=Math.max(m,dist(x));
  txt.textContent=furos.length+' sondagens. Maior trecho sem informação: '+Math.round(m*100)+'% da largura.';
  mais.disabled=furos.length>=9;
}
function fura(x,atraso){
  x=Math.min(.97,Math.max(.03,x));
  if(furos.length>=9||furos.some(function(f){return Math.abs(f.x-x)<.04}))return;
  furos.push({x:x,t0:performance.now()+(atraso||0)});roda();
}
function inicia(){furos=[];var e=espera;espera=0;fura(.08,e+200);fura(.92,e+900);fura(.55,e+2600);conta()}
function mede(){var d=devicePixelRatio||1;W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);roda()}
c.addEventListener('click',function(e){var r=c.getBoundingClientRect();fura((e.clientX-r.left)/r.width);conta()});
mais.addEventListener('click',function(){
  var melhor=.5,m=0;for(var x=.03;x<=.97;x+=.01)if(dist(x)>m){m=dist(x);melhor=x}
  fura(melhor);conta();
});
document.getElementById('zera').addEventListener('click',inicia);
var logo=document.querySelector('.logo'),visto=false;
try{visto=!!sessionStorage.getItem('intro');sessionStorage.setItem('intro','1')}catch(e){}
if(visto)logo.classList.add('visto');
var espera=visto||calmo?0:2200;
logo.addEventListener('click',function(){logo.classList.add('visto');void logo.offsetWidth;logo.classList.remove('visto')});
addEventListener('resize',mede);
mede();inicia();
})();
