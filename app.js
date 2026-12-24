/* Portfolio + CV site.
   Data: projects.js (projects), books.js (flip-book sizes), timeline.js (career + CV text).
   Arrangement and everything added in Edit mode is stored in layout.json (written by api.php, local only). */
(async function(){
var app=document.getElementById("app"), top=document.querySelector(".top"), cleanups=[], filter="all", pending=null;
var CAT={}; CATS.forEach(function(c){CAT[c[0]]=c[1]});
var LAYOUT={}, P=[], EDIT=false, CAN_EDIT=false, dirty=false;

function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function btn(text,fn,cls){var b=el("button","btn "+(cls||""),esc(text));b.type="button";b.onclick=fn;return b}
function img(n){return /[\/]/.test(n)?n:"media/img/"+n+".jpg"}
function inCat(p,c){return c==="all"||p.cat===c||(p.also||[]).indexOf(c)>-1}
function clone(o){return JSON.parse(JSON.stringify(o))}
function slug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"item"}
function safeUrl(u){u=String(u||"").trim();if(!u)return "";if(/^(https?:|mailto:|tel:)/i.test(u))return u;return "https://"+u.replace(/^\/+/,"")}
function host(u){try{return new URL(safeUrl(u)).host.replace(/^www\./,"")}catch(e){return u}}
var still=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- data: base list + saved layout ---------- */
try{var r=await fetch("layout.json",{cache:"no-store"});if(r.ok)LAYOUT=await r.json()||{}}catch(e){}
if(Array.isArray(LAYOUT)||typeof LAYOUT!=="object")LAYOUT={};
function build(){
  var over=LAYOUT.projects||{}, map={}, used={}, list=[];
  PROJECTS.forEach(function(p){map[p.id]=Object.assign({},p,over[p.id]||{})});
  Object.keys(over).forEach(function(id){if(!map[id]&&over[id].isNew)map[id]=Object.assign({id:id,blocks:[],tags:[],cat:"case"},over[id])});
  (LAYOUT.order||[]).forEach(function(id){if(map[id]&&!used[id]){used[id]=1;list.push(map[id])}});
  var rest=Object.keys(map).filter(function(id){return !used[id]}).map(function(id){return map[id]});
  if(!LAYOUT.order)rest.sort(function(a,b){return (!!(b.cover||b.poster))-(!!(a.cover||a.poster))});
  P=list.concat(rest);
}
build();
function shown(){return P.filter(function(p){return EDIT||!p.hidden})}
function touch(){dirty=true;build();var s=document.querySelector(".edbar .save");if(s){s.textContent="Save changes";s.classList.add("primary")}}
function patch(id,o){LAYOUT.projects=LAYOUT.projects||{};LAYOUT.projects[id]=Object.assign(LAYOUT.projects[id]||{},o);touch()}
function blocksOf(p){LAYOUT.projects=LAYOUT.projects||{};var o=LAYOUT.projects[p.id]=LAYOUT.projects[p.id]||{};if(!o.blocks)o.blocks=clone(p.blocks||[]);return o.blocks}
function rerender(){var y=scrollY;route(true);scrollTo(0,y)}

/* ---------- home ---------- */
var SECTIONS={featured:["Selected work",featured],explore:["Explore",explore],about:["About / CV",about]};
/* the home page offers two doors; each opens its own full page (#/work, #/timeline) */
var PAGES={work:["Portfolio",work],timeline:["Timeline",timeline]}, from="work";
function explore(sec){
  var jobs=0;ERAS.forEach(function(e){e.nodes.forEach(function(n){if(n.kind==="job")jobs++})});
  var opts=[["work","Portfolio","What I made",shown().length+" projects · brand, product, web, 3D, motion, print"],
            ["timeline","Timeline","How I got here","2014 → now · "+jobs+" roles, from first apps to whole platforms"]];
  var pick=el("nav","pick"); pick.setAttribute("aria-label","Choose what to see");
  opts.forEach(function(o,i){
    var b=el("a","opt",'<i class="blob"></i><span class="mono">'+esc(o[2])+'</span><b>'+esc(o[1])+'</b><small>'+esc(o[3])+'</small><i class="br"></i><em class="mono">'+(i?"Open →":"← Open")+'</em>');
    b.href="#/"+o[0]; pick.appendChild(b);
  });
  sec.appendChild(pick);
}
/* the home page shows a handful of projects with their pictures, so the work is seen without a click */
function featured(sec){
  var list=(ME.featured||[]).map(function(id){return shown().filter(function(p){return p.id===id})[0]}).filter(Boolean);
  if(!list.length){sec.hidden=true;return}
  sec.appendChild(el("div","sect",'<h2>Selected work</h2><p>Product, platforms I designed and built, and brand. Each one opens with what the job was and what I did.</p>'));
  var grid=el("div","grid feat");
  list.forEach(function(p,i){
    var a=el("a","card size-"+(i===0?"l":i<3?"m":"s")); a.href="#/"+p.id; a.innerHTML=cardHTML(p,i<3);
    grid.appendChild(a);
  });
  if(window.showcase)sec.appendChild(window.showcase(list,{img:img,cat:CAT,esc:esc,cleanups:cleanups,still:still}));
  sec.appendChild(grid);
  var more=el("p","featmore",'<a class="btn primary" href="#/work">'+ico("work")+'All '+shown().length+' projects</a><a class="btn" href="#/timeline">Career timeline →</a>');
  sec.appendChild(more);
}
/* numbers already published in the case studies, read from projects.js so they cannot drift */
function stats(){
  var want=[["hos","600+","hot"],["hos","168","pts"],["hos","15","bars"],["cycle","5,700+",""]], out=[];
  want.forEach(function(w){
    var p=shown().filter(function(x){return x.id===w[0]})[0]; if(!p)return;
    (p.blocks||[]).forEach(function(b){if(b.type!=="case")return;(b.facts||"").split("\n").forEach(function(l){
      var f=l.split("|"); if(f.length<2||f[0].trim()!==w[1])return;
      var n=parseInt(w[1],10), viz=w[2]==="pts"||w[2]==="bars"?'<div class="viz '+w[2]+'" aria-hidden="true">'+Array(n+1).join("<i></i>")+'</div>':'';
      out.push('<a class="stat '+w[2]+'" href="#/'+p.id+'"><span class="st-proj">'+esc(p.title)+'</span><b class="n">'+esc(w[1])+'</b><p>'+esc(f[1].trim())+'</p>'+viz+'<span class="st-go">Read the case study <em aria-hidden="true">→</em></span></a>');
    })});
  });
  if(!out.length)return null;
  return el("section","statsec",'<div class="sect"><h2>Case studies in numbers</h2><p>Each number comes from a real project. Open a card to read the case study behind it.</p></div><div class="stats">'+out.join("")+'</div>');
}
function page(k){
  from=k; var o=k==="work"?"timeline":"work";
  var home='<a class="back" href="#/">'+(k==="work"?"Home →":"← Home")+'</a>', sw='<a class="back mono" href="#/'+o+'">Switch to '+PAGES[o][0]+'</a>';
  app.appendChild(el("div","pagenav",k==="work"?sw+home:home+sw)); /* the portfolio sits left of home, the timeline right */
  var d=el("div","page page-"+k); app.appendChild(d); PAGES[k][1](d);
}
function home(){
  app.appendChild(hero());
  (ME.logos||[]).forEach(function(r,n){ /* every logo takes about the same area, so wide and tall ones look equal */
    app.appendChild(el("div","orgs"+(n%2?" orgs-rev":""),'<span class="mono">'+esc(r.label)+'</span><div class="mq"><div class="mq-in" style="animation-duration:'+r.logos.length*7+'s">'+[0,1].map(function(c){return '<ul'+(c?' aria-hidden="true"':'')+'>'+r.logos.map(function(o){
      return '<li><img alt="'+(c?"":esc(o[0]))+'" src="media/logos/'+esc(o[1])+'" style="--h:'+Math.min(66,Math.sqrt(5200/o[2])).toFixed(1)+'px;aspect-ratio:'+o[2]+'"></li>'}).join("")+'</ul>'}).join("")+'</div></div>'));
  });
  var st=stats(); if(st)app.appendChild(st);
  var order=(LAYOUT.sections||[]).filter(function(k){return SECTIONS[k]});
  Object.keys(SECTIONS).forEach(function(k){if(order.indexOf(k)<0)order.push(k)});
  order.forEach(function(k,i){
    var s=el("section","sec sec-"+k); s.id=k;
    var h=el("header","sech",'<span class="mono idx">'+esc(SECTIONS[k][0])+'</span>');
    if(EDIT){
      var mv=el("span","mv");
      mv.appendChild(btn("↑ Move section up",function(){move(order,i,-1)}));mv.appendChild(btn("↓ Down",function(){move(order,i,1)}));
      h.appendChild(mv);
    }
    s.appendChild(h); SECTIONS[k][1](s); app.appendChild(s);
  });
  function move(a,i,d){var j=i+d;if(j<0||j>=a.length)return;var t=a[i];a[i]=a[j];a[j]=t;LAYOUT.sections=a;touch();rerender()}
  app.appendChild(contact());
}

function hero(){
  var s=el("section","hero",
    '<div class="hero-stage" aria-hidden="true"></div>'+
    '<div class="cvx" aria-hidden="true"><div class="cross"><b></b></div></div>'+
    '<div class="aura" aria-hidden="true"><i></i><i></i><i></i></div><div class="grain" aria-hidden="true"></div>'+
    '<div class="hero-text">'+
      '<p class="mono kicker"><i></i>'+esc(ME.name)+' · Cairo</p>'+
      '<h1>I design it,<br>then I <em class="grad">build it.</em></h1>'+
      '<p class="role">'+esc(ME.title)+'</p>'+
      '<p class="lead">'+esc(ME.fields)+', plus web, 3D, motion and print. Designing since 2018, writing code since 2014. '+esc(ME.now)+'</p>'+
      '<div class="cta"><a class="btn primary" href="#/work">'+ico("work")+'See the work</a><a class="btn" href="'+esc(ME.cv)+'" download>'+ico("cv")+'Download CV</a><a class="btn" href="#contact" data-go="contact">'+ico("mail")+'Get in touch</a></div>'+
      '<p class="mono avail"><i></i>'+esc(ME.open)+'<span>'+esc(ME.where)+'</span></p>'+
    '</div>'+
    '<ul class="mono hero-meta" aria-hidden="true"><li>Brand</li><li>Product · UX/UI</li><li>Enterprise UX</li><li>Web · code</li><li>3D</li><li>Motion</li><li>Print</li></ul>');
  function go(){sliding.then(function(){if(s.isConnected&&window.initHero)cleanups.push(window.initHero(s))})} /* start the 3D only once the page slide is over */
  if(window.initHero)requestAnimationFrame(go);else addEventListener("hero-ready",go,{once:true});
  return s;
}

/* ---------- work ---------- */
function filterBar(change){
  var bar=el("div","filters");
  [["all","All work"]].concat(CATS).forEach(function(c){
    var n=shown().filter(function(p){return inCat(p,c[0])}).length; if(!n)return;
    var b=el("button","chip",esc(c[1])+"<small>"+n+"</small>"); b.type="button";
    b.setAttribute("aria-pressed",filter===c[0]);
    b.onclick=function(){filter=c[0];[].forEach.call(bar.children,function(x){x.setAttribute("aria-pressed",x===b)});change()};
    bar.appendChild(b);
  });
  return bar;
}
function coverOf(p){return p.cover?(/[\/]/.test(p.cover)?p.cover:"media/thumb/"+p.cover+".jpg"):"media/video/"+p.poster+".jpg"}
function cardHTML(p,big){
  /* cards load a small copy of the cover (media/thumb, made by _tools/make-thumbs.py); the full picture is the fallback */
  var full=p.cover?img(p.cover):p.poster?"media/video/"+p.poster+".jpg":"", src=p.cover&&!big&&!/[\/]/.test(p.cover)?"media/thumb/"+p.cover+".jpg":full;
  return '<div class="shot">'+(src?'<img loading="lazy" alt="'+esc(p.title+", "+(CAT[p.cat]||"project").toLowerCase())+'" draggable="false" src="'+esc(src)+'"'+(src!==full?' onerror="this.onerror=null;this.src=\''+esc(full)+'\'"':'')+'>':'<div class="noimg">'+esc(p.title)+'</div>')+
    '<span class="mono det">'+esc(CAT[p.cat]||"")+(p.year?" · "+esc(p.year):"")+'</span><i class="br"></i></div>'+
    '<div class="meta"><h3>'+esc(p.title)+'</h3><p>'+esc(CAT[p.cat]||"")+(p.year?" · "+esc(p.year):"")+'</p><p class="sum">'+esc(p.summary||"")+'</p></div>';
}
function work(sec){
  var view=LAYOUT.view||"grid"; /* a plain grid that scrolls; the endless drag board is still a choice in Edit mode */
  if(view==="infinite"&&!EDIT&&shown().length){infinite(sec);return}
  sec.appendChild(el("div","sect",'<h2>All work</h2><p>'+shown().length+' projects, 2020 to now. Product, websites and apps, brand, packaging, 3D, print and campaigns.</p>'));
  if(view==="infinite")sec.appendChild(el("p","mono infnote","Visitors see these as an endless grid they can drag in any direction. Arrange the order here."));
  var bar=filterBar(fill), grid=el("div","grid view-"+(view==="infinite"?"grid":view));
  function fill(){
    var was=window.FX&&FX.rects(grid); grid.innerHTML="";
    shown().filter(function(p){return inCat(p,filter)}).forEach(function(p){
      var size=p.size||(p.cat==="case"?"l":"s");
      var a=el("a","card size-"+size+(p.hidden?" off":"")); a.href="#/"+p.id; a.dataset.id=p.id;
      a.innerHTML=cardHTML(p,size==="l");
      if(EDIT)cardTools(a,p,fill);
      grid.appendChild(a);
    });
    if(was)FX.flip(grid,was);
  }
  fill(); sec.appendChild(bar); sec.appendChild(grid);
}
/* the endless grid: every project on a plane that wraps in both directions; drag, scroll or arrow keys move it */
var pan=null;
function infinite(sec){
  document.body.classList.add("inf");
  var list=shown(), stage=el("div","inf-stage"), plane=el("div","inf-plane"), tiles=[], alive=true, raf=0, drag=null, moved=false;
  var tw,cw,ch,W,H,x,y,tx,ty;
  stage.tabIndex=0; stage.setAttribute("role","region"); stage.setAttribute("aria-label","All projects. Drag, scroll or use the arrow keys to move around.");
  function mod(a,n){return ((a%n)+n)%n}
  function layout(){
    var vw=stage.clientWidth, vh=stage.clientHeight, gap=vw<700?16:30;
    tw=Math.round(Math.max(180,Math.min(340,vw/4.3))); var th=Math.round(tw*.75)+62;
    cw=tw+gap; ch=th+gap;
    var C=Math.ceil((vw+cw)/cw), R=Math.ceil((vh+ch*1.5)/ch);
    while(C*R<list.length){if(C*cw<=R*ch)C++;else R++}
    W=C*cw; H=R*ch; plane.innerHTML=""; tiles=[];
    for(var i=0;i<C*R;i++){
      var p=list[i%list.length], a=el("a","card"), col=i%C, row=(i/C)|0;
      a.href="#/"+p.id; a.style.width=tw+"px"; a.innerHTML=cardHTML(p); a.draggable=false;
      if(i>=list.length){a.tabIndex=-1;a.setAttribute("aria-hidden","true")}
      plane.appendChild(a); tiles.push({el:a,p:p,bx:col*cw,by:row*ch+(col%2?ch/2:0),rep:i>=list.length});
    }
    if(!pan)pan={x:-cw*.38,y:-ch*.3};
    x=tx=pan.x; y=ty=pan.y; dim(); draw();
  }
  function dim(){tiles.forEach(function(t){var off=!inCat(t.p,filter);t.el.classList.toggle("dim",off);t.el.tabIndex=off||t.rep?-1:0})}
  function draw(){
    tiles.forEach(function(t){t.el.style.transform="translate3d("+(mod(t.bx+x+cw,W)-cw).toFixed(1)+"px,"+(mod(t.by+y+ch,H)-ch).toFixed(1)+"px,0)"});
  }
  function frame(){
    if(!alive)return;
    if(Math.abs(tx-x)>.05||Math.abs(ty-y)>.05){
      var k=still?1:.14; x+=(tx-x)*k; y+=(ty-y)*k;
      if(Math.abs(tx-x)<.3&&Math.abs(ty-y)<.3){x=tx=Math.round(tx);y=ty=Math.round(ty)}
      pan.x=tx; pan.y=ty; draw();
    }
    raf=requestAnimationFrame(frame);
  }
  function down(e){
    if(e.button||e.target.closest(".inf-ui"))return;
    drag={x:e.clientX,y:e.clientY,vx:0,vy:0,t:performance.now()}; moved=false;
  }
  function move(e){
    if(!drag)return;
    var dx=e.clientX-drag.x, dy=e.clientY-drag.y, now=performance.now(), dt=Math.max(1,now-drag.t);
    if(!moved){if(Math.abs(dx)+Math.abs(dy)<6)return;moved=true;stage.classList.add("grabbing")}
    tx+=dx; ty+=dy; drag.vx=.7*drag.vx+.3*dx/dt; drag.vy=.7*drag.vy+.3*dy/dt; drag.x=e.clientX; drag.y=e.clientY; drag.t=now;
  }
  function up(){
    if(!drag)return;
    if(moved&&!still&&performance.now()-drag.t<80){tx+=drag.vx*260;ty+=drag.vy*260}
    drag=null; stage.classList.remove("grabbing");
  }
  function wheel(e){e.preventDefault();var m=e.deltaMode===1?32:1;if(e.shiftKey&&!e.deltaX){tx-=e.deltaY*m}else{tx-=e.deltaX*m;ty-=e.deltaY*m}}
  function key(e){
    var d={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]; if(!d)return;
    e.preventDefault(); tx+=d[0]*cw; ty+=d[1]*ch;
  }
  stage.addEventListener("pointerdown",down);
  addEventListener("pointermove",move); addEventListener("pointerup",up); addEventListener("pointercancel",up);
  stage.addEventListener("click",function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
  stage.addEventListener("dragstart",function(e){e.preventDefault()});
  stage.addEventListener("wheel",wheel,{passive:false});
  stage.addEventListener("keydown",key);
  stage.addEventListener("scroll",function(){stage.scrollLeft=stage.scrollTop=0});
  /* a tile reached with Tab is brought to the middle */
  stage.addEventListener("focusin",function(e){
    var t=tiles.filter(function(q){return q.el===e.target})[0]; if(!t||!t.el.matches(":focus-visible"))return;
    var gx=stage.clientWidth/2-tw/2-t.bx, gy=stage.clientHeight/2-ch/2-t.by;
    tx=gx+Math.round((tx-gx)/W)*W; ty=gy+Math.round((ty-gy)/H)*H;
  });
  var ui=el("div","inf-ui",'<p class="mono inf-hint"><b>'+list.length+' projects</b> · drag in any direction</p>');
  ui.appendChild(filterBar(dim));
  stage.appendChild(plane); stage.appendChild(ui); sec.appendChild(stage);
  var sz="", ro=new ResizeObserver(fit);
  function fit(){var k=stage.clientWidth+"x"+stage.clientHeight;if(k===sz||!stage.clientWidth)return;sz=k;if(pan&&tx!=null){pan.x=tx;pan.y=ty}layout()}
  fit(); ro.observe(stage); raf=requestAnimationFrame(frame);
  cleanups.push(function(){alive=false;cancelAnimationFrame(raf);ro.disconnect();removeEventListener("pointermove",move);removeEventListener("pointerup",up);removeEventListener("pointercancel",up)});
}

/* ---------- timeline ---------- */
function norm(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}
function findProject(name){
  var full=norm(name), n=full.split(" ")[0], list=shown();
  var hit=list.filter(function(p){var t=norm(p.title);return t===full||t.indexOf(full+" ")===0||full.indexOf(t+" ")===0})[0];
  if(hit||n.length<3)return hit||null;
  return list.filter(function(p){return norm(p.title).split(" ").indexOf(n)>-1||p.id===n})[0]||null;
}
function chip(name,note){
  var p=findProject(name), inner=esc(name)+(note?' <small>'+esc(note)+'</small>':'');
  return p?'<a class="side" href="#/'+p.id+'">'+inner+' <b aria-hidden="true">↗</b></a>':'<span class="side">'+inner+'</span>';
}
function timeline(sec){
  sec.appendChild(el("div","sect",'<h2>Timeline</h2><p>From shipping Windows Phone apps in 2014 to designing and building whole platforms now. Linked names open the project.</p>'));
  var wrap=el("div","tl");
  ERAS.slice().reverse().forEach(function(era){
    var e=el("div","era",'<div class="erah"><span class="mono yrs">'+esc(era.years)+'</span><h3>'+esc(era.name)+'</h3><p>'+esc(era.sub)+'</p></div>');
    var list=el("ol","nodes");
    era.nodes.slice().reverse().sort(function(a,b){return (a.kind==="own")-(b.kind==="own")}).forEach(function(n){
      var li=el("li","node "+n.kind);
      var h='<span class="mono yr">'+esc(n.years)+'</span><div class="nb"><h4>'+esc(n.role)+'</h4><p class="org">'+esc(n.org)+'</p>';
      if(n.more)h+='<ul class="more">'+n.more.map(function(m){return "<li>"+esc(m)+"</li>"}).join("")+'</ul>';
      if(n.stack)h+='<p class="mono stack">'+esc(n.stack)+'</p>';
      if(n.own)h+='<div class="sides">'+n.own.map(function(o){return chip(o[0],o[1])}).join("")+'</div>';
      if(n.side)h+='<div class="sides"><span class="mono sl">Alongside</span>'+n.side.map(function(o){return chip(o[0],o[1])}).join("")+'</div>';
      li.innerHTML=h+'</div>'; list.appendChild(li);
    });
    e.appendChild(list); wrap.appendChild(e);
  });
  sec.appendChild(wrap);
}

/* ---------- about / CV ---------- */
/* The figure stands in the middle; each label is tied to a point on the body (x,y as fractions of the picture). */
function about(sec){
  var S=ME.strengths, notes=[
    ["l",.53,.04,"Identity",ME.name,ME.title+" · "+ME.place],
    ["l",.44,.30,S[3][0],"",S[3][1]],
    ["l",.27,.52,S[2][0],"",S[2][1]],
    ["l",.36,.72,S[5][0],"",S[5][1]],
    ["l",.27,.93,"Education","",ME.education],
    ["r",.63,.078,S[0][0],"",S[0][1]],
    ["r",.69,.25,S[1][0],"",S[1][1]],
    ["r",.80,.465,S[4][0],"",S[4][1]],
    ["r",.75,.925,"Languages","",ME.languages]
  ];
  sec.appendChild(el("div","sect",'<h2>About</h2>'));
  sec.appendChild(el("p","profile",esc(ME.profile)));
  var st=el("div","anno");
  var fig=el("div","fig",'<img alt="'+esc(ME.name)+', standing" src="'+esc(ME.photo)+'">'+
    '<div class="cvbox face" style="left:42.5%;top:3.2%;width:27%;height:11.6%"><i></i><i></i><i></i><i></i><span>FACE 01</span></div>'+
    '<div class="person"><span class="mono">PERSON 01 · 428×1197</span></div><div class="sweep"></div>');
  var svg=document.createElementNS("http://www.w3.org/2000/svg","svg"); svg.setAttribute("class","wires"); svg.setAttribute("aria-hidden","true");
  var cols={l:el("div","notes nl"),r:el("div","notes nr")}, items=[];
  notes.forEach(function(n,i){
    var d=el("div","note",'<span class="mono tag">'+("0"+(i+1))+' · '+esc(n[3])+'</span>'+(n[4]?'<b>'+esc(n[4])+'</b>':'')+'<p>'+esc(n[5])+'</p>');
    d.style.setProperty("--d",(i*90)+"ms"); cols[n[0]].appendChild(d);
    var dot=el("i","pt"); dot.style.left=(n[1]*100)+"%"; dot.style.top=(n[2]*100)+"%"; fig.appendChild(dot);
    var line=document.createElementNS("http://www.w3.org/2000/svg","polyline"); svg.appendChild(line);
    items.push({side:n[0],note:d,dot:dot,line:line});
  });
  var stage3=el("div","fig-stage"); stage3.setAttribute("aria-hidden","true");
  /* phone and tablet: one readout card under the figure steps through the markers instead of a long list */
  var hud=el("div","hud",'<div class="hud-top"><span class="mono tag"></span><span class="mono cnt"></span></div><div class="hud-body"><b></b><p></p></div>'+
    '<div class="hud-nav"><button type="button" class="mono" aria-label="Previous note">←</button><div class="ticks"></div><button type="button" class="mono" aria-label="Next note">→</button></div>');
  var live=document.createElementNS("http://www.w3.org/2000/svg","polyline"); live.setAttribute("class","live"); svg.appendChild(live);
  var seq=notes.map(function(n,i){return i}).sort(function(a,b){return notes[a][2]-notes[b][2]}), at=0, hold=0, ticks=hud.querySelector(".ticks");
  seq.forEach(function(i,k){
    var t=el("button","tick"); t.type="button"; t.setAttribute("aria-label",notes[i][3]); t.onclick=function(){show(k,true)}; ticks.appendChild(t);
    items[i].dot.onclick=function(){show(k,true)}; items[i].dot.dataset.n=("0"+(i+1));
  });
  function show(k,user){
    at=(k+seq.length)%seq.length; var i=seq[at], n=notes[i];
    hud.querySelector(".tag").textContent=("0"+(i+1))+" · "+n[3];
    hud.querySelector(".cnt").textContent=("0"+(at+1))+" / "+("0"+seq.length);
    hud.querySelector("b").textContent=n[4]; hud.querySelector("b").hidden=!n[4];
    hud.querySelector("p").textContent=n[5];
    items.forEach(function(it,j){it.dot.classList.toggle("act",j===i)});
    [].forEach.call(ticks.children,function(t,j){t.classList.toggle("on",j===at)});
    var b=hud.querySelector(".hud-body"); b.classList.remove("swap"); void b.offsetWidth; b.classList.add("swap");
    if(user)hold=Date.now()+12000;
    wire();
  }
  var nav=hud.querySelectorAll(".hud-nav>button"); nav[0].onclick=function(){show(at-1,true)}; nav[1].onclick=function(){show(at+1,true)};
  var cycle=setInterval(function(){if(!still&&hud.offsetParent&&Date.now()>hold&&st.classList.contains("in"))show(at+1)},4200);
  cleanups.push(function(){clearInterval(cycle)});
  st.appendChild(stage3);st.appendChild(cols.l);st.appendChild(fig);st.appendChild(hud);st.appendChild(cols.r);st.appendChild(svg);
  sec.appendChild(st);
  /* the figure as liquid photo and particles with depth; the plain picture stays underneath until it is running */
  function go3(){sliding.then(function(){if(st.isConnected&&window.initFigure&&!still)cleanups.push(window.initFigure(st,stage3,fig,ME.photo))})}
  if(window.initFigure)requestAnimationFrame(go3);else addEventListener("hero-ready",go3,{once:true});
  function wire(){
    var r=st.getBoundingClientRect(); svg.setAttribute("viewBox","0 0 "+r.width+" "+r.height);
    items.forEach(function(it){
      var a=it.note.getBoundingClientRect(), b=it.dot.getBoundingClientRect();
      var y=a.top-r.top+9, x1=(it.side==="l"?a.right+10:a.left-10)-r.left, x2=b.left+b.width/2-r.left, y2=b.top+b.height/2-r.top;
      var bend=it.side==="l"?Math.min(x1+34,x2):Math.max(x1-34,x2);
      it.line.setAttribute("points",x1+","+y+" "+bend+","+y+" "+x2+","+y2);
      var len=Math.abs(bend-x1)+Math.hypot(x2-bend,y2-y); it.line.style.strokeDasharray=len; it.line.style.setProperty("--len",len);
    });
    if(hud.offsetParent){ /* the active marker is wired to the card: out to the side of the figure, then down */
      var it=items[seq[at]], d=it.dot.getBoundingClientRect(), f=fig.getBoundingClientRect(), h=hud.getBoundingClientRect();
      var dx=d.left+d.width/2-r.left, dy=d.top+d.height/2-r.top, ex=Math.max(8,Math.min(r.width-8,(it.side==="l"?f.left-16:f.right+16)-r.left));
      live.setAttribute("points",dx+","+dy+" "+ex+","+dy+" "+ex+","+(h.top-r.top));
    }
  }
  show(0);
  var ro=new ResizeObserver(wire); ro.observe(st);
  var img=fig.querySelector("img"); if(!img.complete)img.addEventListener("load",wire);
  var io=new IntersectionObserver(function(e){var x=e[e.length-1];if(!x.isIntersecting)st.classList.remove("in");else if(x.intersectionRatio>=.25)st.classList.add("in")},{threshold:[0,.25]}); io.observe(st);
  cleanups.push(function(){ro.disconnect();io.disconnect()});
  var rows=function(a){return a.map(function(x){return '<div><dt>'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd></div>'}).join("")};
  sec.appendChild(el("div","tools-row",'<h3 class="mono">Tools and technologies</h3><dl class="kv3">'+rows(ME.tools)+'</dl>'+
    ''));
}
/* vector icons for the call-to-action buttons: 24×24, drawn with the current text colour */
var ICONS={
  mail:'<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6.5 8.5 7 8.5-7"/>',
  phone:'<path d="M6.6 3.5h2.7l1.4 4-2 1.5a12 12 0 0 0 6.3 6.3l1.5-2 4 1.4v2.7a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
  linkedin:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7.5 10.5v6M11.5 16.5v-6M11.5 13.2c0-1.7 1.1-2.7 2.5-2.7s2.5 1 2.5 2.7v3.3"/><circle cx="7.5" cy="7.6" r=".9" fill="currentColor" stroke="none"/>',
  behance:'<path d="M3 6h5a2.7 2.7 0 0 1 0 5.5H3zM3 11.5h5.6a3.2 3.2 0 0 1 0 6.5H3zM14.5 7h5.5M21.5 14.5h-7.5a3.7 3.7 0 0 1 7.5 0zM14 14.5a3.7 3.7 0 0 0 7 1.7"/>',
  vimeo:'<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>',
  github:'<path fill="currentColor" stroke="none" transform="scale(1.5)" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>',
  cv:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M12 10.5v6M9.5 14l2.5 2.5 2.5-2.5"/>',
  work:'<rect x="3" y="3" width="7.5" height="7.5"/><rect x="13.5" y="3" width="7.5" height="7.5"/><rect x="3" y="13.5" width="7.5" height="7.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5"/>',
  link:'<path d="M7 17 17 7M9 7h8v8"/>'
};
function ico(n){return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[n]||ICONS.link)+'</svg>'}
/* the square call-to-action buttons, used in About and in Contact */
function squares(){
  var tiles=[["mail","Email",ME.email,"mailto:"+ME.email],["phone","Call",ME.phone,"tel:"+ME.phone.replace(/\s/g,"")]]
    .concat(ME.links.map(function(l){return [l[0].toLowerCase(),l[0],host(l[1]),l[1],1]}))
    .concat([["cv","CV","PDF download",ME.cv,2],["work","Portfolio",shown().length+" projects","#/work"]]);
  return tiles.map(function(t,i){
      return '<a class="sq" href="'+esc(t[3])+'"'+(t[4]===1?' target="_blank" rel="noopener"':t[4]===2?' download':'')+'>'+
        '<span class="mono n">'+("0"+(i+1))+'</span>'+ico(t[0])+'<b>'+esc(t[1])+'</b><small>'+esc(t[2]).replace("@","<wbr>@")+'</small></a>'}).join("");
}
/* the contact background: Centra's colours drifting slowly through each other, with film grain. Returns a stop function, or null without WebGL */
function flow(cv){
  var gl=cv.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power"}); if(!gl)return null;
  function sh(type,src){var o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);return o}
  var pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,"attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,[
    "#ifdef GL_FRAGMENT_PRECISION_HIGH","precision highp float;","#else","precision mediump float;","#endif",
    "uniform vec2 r;uniform float t,g;",
    "float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}",
    "float m(vec2 p){return n(p)*.68+n(p*2.03+7.1)*.32;}",
    "float b(vec2 p,vec2 c,float s){p-=c;return exp(-dot(p,p)/(s*s));}",
    "void main(){",
    " vec2 u=gl_FragCoord.xy/r;float q=r.x/r.y,z=min(q,1.8);vec2 p=vec2((u.x-.5)*q,u.y);",
    " p+=(vec2(m(p*1.3+vec2(t,-t*.6)),m(p*1.3+vec2(4.7-t*.7,2.3+t*.8)))-.5)*.75;",          /* bends the lights, so no circle shows */
    " vec3 c=vec3(.043);",
    " c+=b(p,vec2(-.30*z+.16*z*sin(t*1.9),.10+.16*cos(t*1.5)),.42)*vec3(.447,.235,.922)*.78;",
    " c+=b(p,vec2(.06*z+.20*z*cos(t*1.3),.24+.14*sin(t*2.1)),.34)*vec3(.78,.36,.624)*.52;",
    " c+=b(p,vec2(.32*z+.15*z*sin(t*1.6+2.),.12+.18*sin(t*1.7+1.)),.38)*vec3(1.,.50,.16)*.66;",
    " float l=max(c.r,max(c.g,c.b)),y=l/.66;c/=sqrt(sqrt(1.+y*y*y*y));l=min(l,.66);c=mix(vec3(.043),c,1.-smoothstep(.62,1.,u.y));",
    " float k=h(gl_FragCoord.xy+vec2(g*17.,g*31.))-.5;c+=k*(.05+.11*l);",
    " gl_FragColor=vec4(c,1.);}"].join("\n")));
  gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(pr,"p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  var ur=gl.getUniformLocation(pr,"r"), ut=gl.getUniformLocation(pr,"t"), ug=gl.getUniformLocation(pr,"g"), raf=0, on=false, last=0, time=6;
  function draw(){gl.uniform1f(ut,time*.07);gl.uniform1f(ug,Math.floor(time*12)%97);gl.drawArrays(gl.TRIANGLES,0,3)}
  function size(){var w=Math.max(1,cv.clientWidth),h=Math.max(1,cv.clientHeight);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);gl.uniform2f(ur,w,h);draw()}
  function tick(now){raf=on?requestAnimationFrame(tick):0;var d=now-last;if(d<32)return;last=now;time+=Math.min(d,100)/1000;draw()} /* about 30 frames a second, only while it is on screen */
  var ro=new ResizeObserver(size); ro.observe(cv);
  var io=new IntersectionObserver(function(e){on=e[e.length-1].isIntersecting&&!still;if(on&&!raf)raf=requestAnimationFrame(tick)}); io.observe(cv);
  cv.addEventListener("webglcontextlost",function(){on=false;if(cv.parentNode)cv.closest(".contact").classList.remove("flowing")});
  return function(){on=false;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();var x=gl.getExtension("WEBGL_lose_context");if(x)x.loseContext()};
}

function contact(){
  var s=el("section","contact"); s.id="contact";
  s.innerHTML='<div class="cpin"><canvas class="flow" aria-hidden="true"></canvas><span class="mono idx">Contact</span><h2>Open to full-time roles<br>and freelance projects.</h2>'+
    '<div class="cgrid">'+squares()+'</div><p class="mono loc">'+esc(ME.place)+' · '+esc(ME.where)+'</p>'+
    '<p class="cfoot"><span>© '+esc(ME.name)+' · Cairo</span><span class="mono">Designed and built by me</span></p></div>';
  var fl=flow(s.querySelector(".flow")); if(fl){s.classList.add("flowing");cleanups.push(fl)}
  return s;
}

/* ---------- project ---------- */
var RENDER={gallery:gallery,shoot:gallery,video:video,model:model,book:book,screens:screens,"case":caseBlock,brand:brand,logogrid:logogrid,demo:demo,pattern:pattern};
function project(p){
  var back=el("a","back",from==="timeline"?"← Timeline":"← All work"); back.href="#/"+from; app.appendChild(back);
  var facts=[["Category",CAT[p.cat]],["Year",p.year],["Role",p.role],["Client",p.client],["AI",p.ai?"AI-assisted":""]]
    .filter(function(f){return f[1]}).map(function(f){return "<div><dt>"+f[0]+"</dt><dd>"+esc(f[1])+"</dd></div>"}).join("");
  var links=(p.links||[]).map(function(l){return '<a class="btn primary" target="_blank" rel="noopener" href="'+esc(safeUrl(l[1]))+'">'+esc(l[0]||host(l[1]))+' ↗</a>'}).join("");
  var head=el("section","phead",'<div><span class="mono idx">'+esc(CAT[p.cat]||"")+'</span><h1>'+esc(p.title)+'</h1><p class="sum">'+esc(p.summary)+'</p>'+
    (links?'<div class="plinks">'+links+'</div>':'')+'<div class="tags">'+(p.tags||[]).map(function(t){return "<span>"+esc(t)+"</span>"}).join("")+'</div></div><div class="fcard">'+(p.cover||p.poster?'<div class="cover"><img alt="" src="'+esc(coverOf(p))+'"></div>':'')+'<dl class="facts">'+facts+'</dl></div>');
  if(p.cover||p.poster){var gl=el("div","glow"); gl.setAttribute("aria-hidden","true"); gl.style.backgroundImage='url("'+coverOf(p)+'")'; head.appendChild(gl)}
  app.appendChild(head);
  if(EDIT)projectTools(head,p);
  var blocks=(p.blocks||[]).filter(function(b){return RENDER[b.type]&&(EDIT||!b.hidden)});
  var secs=[], side=blocks.length>3, wrap=el("div",side?"withside":""), body=el("div","blocks"); if(side)app.appendChild(wrap); else body=app;
  blocks.forEach(function(b){
    var s=el("section","block type-"+b.type+(b.hidden?" off":"")); if(b.join)s.classList.add("join");else s.appendChild(el("h2","",esc(b.label||"")));
    if(EDIT)blockTools(s,p,(p.blocks||[]).indexOf(b));
    s.appendChild(RENDER[b.type](b));
    body.appendChild(s); if(!b.join)secs.push([(b.label||"").split(",")[0],s]);
  });
  if(side){wrap.appendChild(body);sideNav(wrap,secs,p.title)}
  if(!blocks.length)app.appendChild(el("div","empty",EDIT?"No content yet. Use “Add block” above.":"Pictures for this project are still to come."));
  if(EDIT)app.appendChild(addBlockBar(p));
  var list=shown(), i=list.indexOf(p); if(i<0||list.length<2)return;
  var a=list[(i+list.length-1)%list.length], z=list[(i+1)%list.length];
  app.appendChild(el("nav","pn",'<a href="#/'+a.id+'"><span class="mono">Previous</span><b>'+esc(a.title)+'</b></a><a href="#/'+z.id+'"><span class="mono">Next</span><b>'+esc(z.title)+'</b></a>'));
}

/* ---------- section list of a project: a sidebar on wide screens, a sheet that slides in from the side on small ones ---------- */
function sideNav(wrap,secs,title){
  var nav=el("nav","side-nav"), dlg=el("dialog","side-sheet"), open=btn("",function(){dlg.showModal()},"side-open"), lists=[];
  nav.setAttribute("aria-label","Sections"); dlg.setAttribute("aria-label","Sections of "+title); open.setAttribute("aria-haspopup","dialog");
  /* pictures load as you arrive and push the page around, so hold the section in place until it settles or the reader scrolls */
  var stop=function(){};
  function go(s){
    stop(); var ev=["wheel","touchstart","keydown","pointerdown"], ro, t;
    function put(){s.scrollIntoView({behavior:"instant",block:"start"})}
    stop=function(){if(ro)ro.disconnect();clearTimeout(t);ev.forEach(function(e){removeEventListener(e,stop)});stop=function(){}};
    put(); ro=new ResizeObserver(put); ro.observe(wrap); secs.forEach(function(x){ro.observe(x[1])});
    ev.forEach(function(e){addEventListener(e,stop,{passive:true})}); t=setTimeout(stop,4000);
  }
  function list(done){
    var u=el("ul",""); secs.forEach(function(x){var li=el("li",""); li.appendChild(btn(x[0],function(){done();go(x[1])},"side-link")); u.appendChild(li)});
    lists.push(u); return u;
  }
  nav.appendChild(list(function(){}));
  var h=el("div","side-h","<b>"+esc(title)+"</b>"); h.appendChild(btn("Close",function(){dlg.close()})); dlg.appendChild(h); dlg.appendChild(list(function(){dlg.close()}));
  dlg.onclick=function(e){if(e.target===dlg)dlg.close()};
  wrap.insertBefore(nav,wrap.firstChild); wrap.appendChild(open); wrap.appendChild(dlg);
  var now=-1, tick=0;
  function spy(){
    tick=0; var line=innerHeight*.35, k=0, r=wrap.getBoundingClientRect();
    secs.forEach(function(x,i){if(x[1].getBoundingClientRect().top<line)k=i});
    open.classList.toggle("on",r.top<line&&r.bottom>innerHeight*.5);
    if(k===now)return; now=k;
    lists.forEach(function(u){[].forEach.call(u.querySelectorAll("button"),function(b,i){if(i===k)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")})});
    open.innerHTML='<i aria-hidden="true"></i><span class="sr-only">Sections, now at </span>'+esc(secs[k][0]);
  }
  function on(){if(!tick)tick=requestAnimationFrame(spy)}
  addEventListener("scroll",on,{passive:true}); addEventListener("resize",on);
  cleanups.push(function(){stop();removeEventListener("scroll",on);removeEventListener("resize",on);if(dlg.open)dlg.close()});
  spy();
}

/* ---------- gallery + lightbox ---------- */
var light=document.getElementById("light"), limg=light.querySelector("img"), set=[], at=0;
function show(i){at=(i+set.length)%set.length;limg.src=img(set[at])}
light.querySelector(".x").onclick=function(){light.close()};
light.querySelector(".prev").onclick=function(){show(at-1)};
light.querySelector(".next").onclick=function(){show(at+1)};
light.onclick=function(e){if(e.target===light)light.close()};
light.onkeydown=function(e){if(e.key==="ArrowLeft")show(at-1);if(e.key==="ArrowRight")show(at+1)};
function zoom(items,i){set=items;show(i);light.querySelectorAll(".nav").forEach(function(k){k.hidden=set.length<2});light.showModal()}
function gallery(b){
  var style=b.style||(b.type==="shoot"?"rows":"masonry");
  var g=el("div","gallery g-"+style+(b.items.length===1?" one":"")+(b.type==="shoot"?" shoot":""));
  b.items.forEach(function(n,i){
    var x=el("button","",'<img loading="lazy" alt="'+esc(b.label)+' '+(i+1)+'" src="'+esc(img(n))+'">'); x.type="button";
    x.onclick=function(){zoom(b.items,i)};
    if(style==="rows"){var im=x.firstChild;im.onload=function(){x.style.flexGrow=x.style.aspectRatio=im.naturalWidth/im.naturalHeight;x.style.flexBasis=(im.naturalWidth/im.naturalHeight*260)+"px"}}
    if(style==="fit"){var fi=x.firstChild;fi.onload=function(){x.style.setProperty("--r",fi.naturalWidth/fi.naturalHeight)}}
    g.appendChild(x);
  });
  return g;
}

/* ---------- app screenshots, each with its link ---------- */
function screens(b){
  var g=el("div","screens"+(b.device==="phone"?" phones":""));
  var srcs=b.items.map(function(it){return it.src});
  b.items.forEach(function(it,i){
    var f=el("figure","screen");
    var url=safeUrl(it.url);
    f.innerHTML='<div class="chrome"><span class="dots"><i></i><i></i><i></i></span>'+(url?'<a class="mono url" target="_blank" rel="noopener" href="'+esc(url)+'">'+esc(host(url))+' ↗</a>':'<span class="mono url">'+esc(it.bar||it.caption||"")+'</span>')+'</div>'+
      '<button type="button"><img loading="lazy" alt="'+esc(it.caption||b.label)+'" src="'+esc(img(it.src))+'"></button>'+
      (it.caption||url?'<figcaption>'+esc(it.caption||"")+(url?' <a target="_blank" rel="noopener" href="'+esc(url)+'">Open '+esc(host(url))+' ↗</a>':'')+'</figcaption>':'');
    f.querySelector("button").onclick=function(){zoom(srcs,i)};
    g.appendChild(f);
  });
  return g;
}

/* ---------- case study text ---------- */
function caseBlock(b){
  var d=el("div","case"), html="";
  var facts=(b.facts||"").split("\n").map(function(l){return l.split("|")}).filter(function(f){return f.length>1&&f[0].trim()});
  if(facts.length)html+='<div class="nums">'+facts.map(function(f){return '<div><b>'+esc(f[0].trim())+'</b><span>'+esc(f.slice(1).join("|").trim())+'</span></div>'}).join("")+'</div>';
  var open=false;
  (b.text||"").split("\n").forEach(function(l){
    l=l.trim(); if(!l)return;
    if(/^#+\s*/.test(l)){if(open)html+="</div></div>";html+='<div class="part"><h3 class="mono">'+esc(l.replace(/^#+\s*/,""))+'</h3><div>';open=true}
    else{if(!open){html+='<div class="part"><h3 class="mono"></h3><div>';open=true}html+=/^[-•]\s+/.test(l)?'<p class="li">'+esc(l.replace(/^[-•]\s+/,""))+'</p>':'<p>'+esc(l)+'</p>'}
  });
  if(open)html+="</div></div>";
  d.innerHTML=html||'<p class="mutedp">Empty case study.</p>';
  return d;
}

/* ---------- brand system: the identity laid out like a guidelines page ----------
   logos: [{name,src,white?,mono?,r?}]  mono = one-colour SVG, tinted on the page (r = width / height); white = version for dark grounds
   colours: [{name,hex,dark?,ink?,note?}]  ink = colour a one-colour logo takes on this ground
   type: [[typeface, where it is used]]   pages: [[picture, caption]] taken from the brand book */
function brand(b){
  var d=el("div","bk"), logos=b.logos||[], cols=b.colours||[], li=0, ci=0;
  function mark(l,c){
    if(l.mono)return '<span class="bk-logo mono" role="img" aria-label="'+esc(l.name)+'" style="aspect-ratio:'+(l.r||1)+';color:'+esc(c.ink||(c.dark?"#fff":"#000"))+';-webkit-mask-image:url(\''+esc(l.src)+'\');mask-image:url(\''+esc(l.src)+'\')"></span>';
    return '<img class="bk-logo" alt="'+esc(l.name)+'" src="'+esc(c.dark&&l.white?l.white:l.src)+'">';
  }
  function head(t,s){return '<header class="bk-h"><h3>'+esc(t)+'</h3>'+(s?'<p>'+esc(s)+'</p>':'')+'</header>'}
  if(b.note)d.appendChild(el("p","bk-note",esc(b.note)));
  if(logos.length&&cols.length){
    var s=el("section","bk-sec",head("Logo",logos.length>1?"Pick a version and a ground.":"Pick a ground.")+'<div class="bk-play"><div class="bk-stage"></div><div class="bk-ctl">'+(logos.length>1?'<span class="mono">Version</span>':'')+'<div class="bk-tabs"'+(logos.length>1?'':' hidden')+'></div><span class="mono">Ground</span><div class="bk-sws"></div></div></div>');
    var stage=s.querySelector(".bk-stage"), tabs=s.querySelector(".bk-tabs"), sws=s.querySelector(".bk-sws");
    function draw(){
      var c=cols[ci]; stage.style.background=c.hex; stage.innerHTML=mark(logos[li],c)+'<span class="mono bk-cap" style="color:'+(c.dark?"#fff":"#000")+'">'+esc(logos[li].name)+' on '+esc(c.name.toLowerCase())+'</span>';
      [].forEach.call(tabs.children,function(x,k){x.setAttribute("aria-pressed",k===li)});
      [].forEach.call(sws.children,function(x,k){x.setAttribute("aria-pressed",k===ci)});
    }
    logos.forEach(function(l,k){var x=btn(l.name,function(){li=k;draw()});tabs.appendChild(x)});
    cols.forEach(function(c,k){var x=el("button","bk-sw");x.type="button";x.style.background=c.hex;x.title=c.name;x.setAttribute("aria-label","Ground: "+c.name);x.onclick=function(){ci=k;draw()};sws.appendChild(x)});
    draw(); d.appendChild(s);
    d.appendChild(el("section","bk-sec",head("Logo on colour","The same mark on each brand colour.")+'<div class="bk-tiles">'+cols.map(function(c){
      return '<figure style="background:'+esc(c.hex)+';color:'+(c.dark?"#fff":"#000")+'">'+mark(logos[0],c)+'<figcaption class="mono">'+esc(c.name)+'</figcaption></figure>'}).join("")+'</div>'));
  }
  if(b.table&&logos.length){ /* every version on every ground */
    var tb=el("section","bk-sec",head("Logo versions","Every version on every ground.")+'<div class="bk-table" style="--n:'+cols.length+'">'+logos.map(function(l,r){return cols.map(function(c,q){
      return '<figure style="background:'+esc(c.hex)+';--t:'+((r+q)*.07).toFixed(2)+'s">'+mark(l,c)+'<figcaption class="sr">'+esc(l.name+" on "+c.name)+'</figcaption></figure>'}).join("")}).join("")+'</div>');
    d.appendChild(tb);
    if(!still){var gt=tb.querySelector(".bk-table");gt.classList.add("wait");var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();gt.classList.remove("wait")}},{threshold:.15});io.observe(gt);cleanups.push(function(){io.disconnect()})}
  }
  var all=cols.concat(b.also||[]).sort(function(x,y){return (x.hex==="#FFFFFF")-(y.hex==="#FFFFFF")});
  if(all.length){
    var cs2=el("section","bk-sec",head("Colour","Press a colour to copy its code.")+'<div class="bk-cols"></div>'), row=cs2.querySelector(".bk-cols");
    all.forEach(function(c){
      var x=el("button","bk-col",'<i style="background:'+esc(c.hex)+'"></i><b>'+esc(c.name)+'</b><span class="mono">'+esc(c.hex.toUpperCase())+'</span>'+(c.note?'<small>'+esc(c.note)+'</small>':''));
      x.type="button"; x.setAttribute("aria-label","Copy "+c.name+", "+c.hex);
      x.onclick=function(){var sp=x.querySelector(".mono"),t=c.hex.toUpperCase();function ok(){sp.textContent="Copied";setTimeout(function(){sp.textContent=t},1200)}
        if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,function(){});};
      row.appendChild(x);
    });
    d.appendChild(cs2);
  }
  if((b.type2||[]).length)d.appendChild(el("section","bk-sec",head("Typefaces","As named in the brand files.")+'<div class="bk-type">'+b.type2.map(function(t){
    return '<div><span class="mono">Typeface</span><b>'+esc(t[0])+'</b>'+(t[1]?'<p>'+esc(t[1])+'</p>':'')+'</div>'}).join("")+'</div>'));
  if((b.pages||[]).length){
    var ps=el("section","bk-sec",head("From the brand book","Pages from the brand files.")), g=el("div","bk-pages"), srcs=b.pages.map(function(p){return p[0]});
    b.pages.forEach(function(p,i){
      var f=el("figure","",'<button type="button"><img loading="lazy" alt="'+esc(p[1])+'" src="'+esc(p[0])+'"></button><figcaption>'+esc(p[1])+'</figcaption>');
      f.querySelector("button").onclick=function(){zoom(srcs,i)}; g.appendChild(f);
    });
    ps.appendChild(g); d.appendChild(ps);
  }
  return d;
}

/* ---------- logo grid: the construction drawn over the real vector, step by step ----------
   src: one-path SVG; box: [w,h]; unit: bar width; clear: clear space; circles: [x,y,r]; xs: upright lines; up / down: 45 degree lines (x+y, x-y) */
function logogrid(b){
  var d=el("div","lg"), W=b.box[0], H=b.box[1], u=b.unit, c=b.clear, m=c+u*1.2, vb=[-m,-m,W+2*m,H+2*m], k=0;
  function ln(x1,y1,x2,y2,cls,t){return '<path pathLength="1" class="'+cls+'" style="--t:'+t.toFixed(2)+'s" d="M'+x1.toFixed(2)+' '+y1.toFixed(2)+'L'+x2.toFixed(2)+' '+y2.toFixed(2)+'"/>'}
  var g="", x, y;
  for(x=Math.ceil(vb[0]/u);x*u<=W+m;x++)g+=ln(x*u,vb[1],x*u,H+m,"ln mod",.02*k++);
  for(k=0,y=Math.ceil(vb[1]/u);y*u<=H+m;y++)g+=ln(vb[0],y*u,W+m,y*u,"ln mod",.02*k++);
  b.xs.forEach(function(v,i){g+=ln(v,-u,v,H+u,"ln up",.7+i*.05)});
  [0,H].forEach(function(v,i){g+=ln(-u,v,W+u,v,"ln up",.8+i*.15)});
  (b.up||[]).forEach(function(v,i){var a=Math.max(-u,v-H-u);g+=ln(a,v-a,Math.min(W+u,a+b.reach),v-Math.min(W+u,a+b.reach),"ln diag",2.2+i*.08)});
  (b.down||[]).forEach(function(v,i){var a=H+u+v;g+=ln(a,H+u,a-b.reach,H+u-b.reach,"ln diag",2.4+i*.08)});
  b.circles.forEach(function(q,i){g+='<circle pathLength="1" class="ln cir" style="--t:'+(1.1+i*.14).toFixed(2)+'s" cx="'+q[0]+'" cy="'+q[1]+'" r="'+q[2]+'"/>'});
  b.circles.forEach(function(q,i){g+='<circle class="dot" style="--t:'+(1.05+i*.14).toFixed(2)+'s" cx="'+q[0]+'" cy="'+q[1]+'" r="1"/>'});
  var r=c/2, cl='<rect pathLength="1" class="ln cs" x="'+(-c)+'" y="'+(-c)+'" width="'+(W+2*c)+'" height="'+(H+2*c)+'"/><rect pathLength="1" class="ln cs" x="0" y="0" width="'+W+'" height="'+H+'"/>'+
    [[-r,-r],[W+r,-r],[-r,H+r],[W+r,H+r]].map(function(q){return '<circle class="corner" cx="'+q[0]+'" cy="'+q[1]+'" r="'+r+'"/>'}).join("");
  d.innerHTML='<div class="lg-stage" data-mode="grid"><svg viewBox="'+vb.join(" ")+'" role="img" aria-label="'+esc(b.alt||"Logo construction grid")+'"><g class="guides">'+g+'</g><g class="space">'+cl+'</g><path class="fill"/><path class="ink" pathLength="1"/></svg></div>'+
    '<div class="lg-ctl"><div class="lg-tabs"></div><p class="cap"></p></div>';
  var st=d.querySelector(".lg-stage"), tabs=d.querySelector(".lg-tabs"), cap=d.querySelector(".cap");
  function play(){if(still)return;st.classList.remove("play");void st.offsetWidth;st.classList.add("play")}
  function mode(i){st.dataset.mode=b.modes[i][0];cap.textContent=b.modes[i][2];[].forEach.call(tabs.children,function(t,n){t.setAttribute("aria-pressed",n===i)});play()}
  b.modes.forEach(function(o,i){tabs.appendChild(btn(o[1],function(){mode(i)}))});
  tabs.children[0].setAttribute("aria-pressed",true);cap.textContent=b.modes[0][2];
  if(!still){var again=btn("Replay",play);d.querySelector(".lg-ctl").appendChild(again)}
  fetch(b.src).then(function(r){return r.text()}).then(function(t){
    var p=new DOMParser().parseFromString(t,"image/svg+xml").querySelector("path").getAttribute("d");
    [".fill",".ink"].forEach(function(q){st.querySelector(q).setAttribute("d",p)});
    if(still)return;
    st.classList.add("wait");
    var io=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;io.disconnect();st.classList.remove("wait");play()},{threshold:.35});io.observe(st);cleanups.push(function(){io.disconnect()});
  });
  return d;
}

/* ---------- brand patterns: a turning circle and a running line, from the client's own artwork ---------- */
function pattern(b){
  var d=el("div","patt"), m=function(u){return "-webkit-mask-image:url('"+esc(u)+"');mask-image:url('"+esc(u)+"')"};
  d.style.setProperty("--pc",b.colour); d.style.setProperty("--pr",b.ratio);
  ["","inv"].forEach(function(k){
    d.appendChild(el("figure","patt-c "+k,'<i role="img" aria-label="Circle pattern" style="'+m(b.circle)+'"></i><figcaption>Circle</figcaption>'));
  });
  ["","inv"].forEach(function(k){
    d.appendChild(el("figure","patt-l "+k,'<i role="img" aria-label="Line pattern" style="'+m(b.line)+'"></i><figcaption>Line</figcaption>'));
  });
  return d;
}

/* ---------- working demo in a window; it loads only when asked, so it never takes the page's scroll by surprise ---------- */
function demo(b){
  var on=false, phone=false;
  return frame(b.items,function(it,stage,bar,f){
    f.classList.add("demo");
    var w=el("div","dwin"+(phone?" ph":"")), url=esc(it.src);
    stage.appendChild(w);
    function start(){on=true;w.innerHTML="";var i=el("iframe");i.title=it.name||b.label;i.allow="fullscreen; xr-spatial-tracking; gamepad; autoplay";i.src=it.src;w.appendChild(i)}
    if(on)start();
    else{w.innerHTML='<img alt="" src="'+esc(img(it.poster))+'">';w.appendChild(btn(it.open||"Open the demo",start,"primary load"));
      /* auto: a presentation starts by itself once it is on screen */
      if(b.auto){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();if(!on)start()}},{threshold:.35});io.observe(w)}}
    bar.appendChild(el("span","cap",esc(it.note||"")));
    if(b.sizes){
      var a=btn("Desktop",function(){size(false)},"dsize"),z=btn("Phone",function(){size(true)},"dsize");bar.appendChild(a);bar.appendChild(z);
      var size=function(x){phone=x;w.classList.toggle("ph",x);a.setAttribute("aria-pressed",!x);z.setAttribute("aria-pressed",x);if(x&&!on)start()};
      a.setAttribute("aria-pressed",!phone);z.setAttribute("aria-pressed",phone);
    }
    bar.appendChild(el("a","btn","New tab ↗")).href=it.src;bar.lastChild.target="_blank";bar.lastChild.rel="noopener";
    bar.appendChild(full(f));
    return function(){if(io)io.disconnect();w.innerHTML=""};
  });
}

/* ---------- shared frame ---------- */
function frame(items,open){
  var f=el("div","frame"), tabs=el("div","tabs"), stage=el("div","stage"), bar=el("div","bar");
  if(items.length>1){
    items.forEach(function(it,i){var t=btn(it.name||("Item "+(i+1)),function(){pick(i)});tabs.appendChild(t)});
    f.appendChild(tabs);
  }
  f.appendChild(stage); f.appendChild(bar);
  var end=null;
  function pick(i){
    [].forEach.call(tabs.children,function(t,k){t.setAttribute("aria-pressed",k===i)});
    if(end)end(); stage.innerHTML=""; bar.innerHTML="";
    end=open(items[i],stage,bar,f)||null;
  }
  cleanups.push(function(){if(end)end()});
  if(items.length)requestAnimationFrame(function(){pick(0)});else stage.appendChild(el("p","mutedp","Nothing here yet."));
  return f;
}
function full(f){return btn("Full screen",function(){if(document.fullscreenElement)document.exitFullscreen();else if(f.requestFullscreen)f.requestFullscreen()})}

/* ---------- video ---------- */
function video(b){
  return frame(b.items,function(it,stage,bar){
    var v;
    if(it.vimeo||it.youtube){v=el("iframe");v.src=it.vimeo?"https://player.vimeo.com/video/"+encodeURIComponent(it.vimeo)+"?dnt=1":"https://www.youtube-nocookie.com/embed/"+encodeURIComponent(it.youtube);v.allow="fullscreen; picture-in-picture";v.title=it.name||"Video"}
    else{
      var file=/[\/]/.test(it.src), poster=file?(it.poster||""):"media/video/"+it.src+".jpg";
      v=el("video");v.controls=true;v.preload=poster?"none":"metadata";v.playsInline=true;if(poster)v.poster=poster;v.src=file?it.src:"media/video/"+it.src+".mp4";
    }
    stage.appendChild(v); bar.appendChild(el("span","cap",esc((it.name||"")+(it.note?". "+it.note:""))));
    return function(){if(v.pause){v.pause();v.removeAttribute("src");v.load()}};
  });
}

/* ---------- 3D viewer ---------- */
function model(b){
  return frame(b.items,function(it,stage,bar,f){
    var dead=false, stop=null;
    var poster=el("img","poster");if(it.poster)poster.src=img(it.poster);poster.alt="";
    var load=btn("View in 3D"+(it.mb?" ("+it.mb+" MB)":""),start,"primary load");
    var cap=el("span","cap",esc(it.caption||it.name||""));
    if(it.poster)stage.appendChild(poster);stage.appendChild(load);bar.appendChild(cap);
    function start(){
      load.remove();
      var status=el("div","status","Loading 3D…");stage.appendChild(status);
      Promise.all([import("three"),import("three/addons/loaders/GLTFLoader.js"),import("three/addons/controls/OrbitControls.js"),import("three/addons/environments/RoomEnvironment.js"),import("three/addons/libs/meshopt_decoder.module.js")]).then(function(m){
        if(dead)return;
        var T=m[0], R=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
        R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=it.preset==="hall"?.95:.9;
        var pack=it.preset==="product";
        var scene=new T.Scene();scene.background=new T.Color(pack?0xe4e4e2:0x0d0d0d);
        var pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(new m[3].RoomEnvironment(),.04).texture;pm.dispose();
        scene.environmentIntensity=.75;
        var sun=new T.DirectionalLight(0xfff1dc,1.1);sun.position.set(3,8,6);scene.add(sun);
        var cam=new T.PerspectiveCamera(40,1,.05,2000);
        var ctl=new m[2].OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.dampingFactor=.08;ctl.maxPolarAngle=Math.PI*(pack?.8:.495);
        var raf=0, seen=true, root=null;
        function size(){var w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
        var ro=new ResizeObserver(size);ro.observe(stage);
        var io=new IntersectionObserver(function(e){seen=e[0].isIntersecting});io.observe(stage);
        function loop(){raf=requestAnimationFrame(loop);if(!seen)return;ctl.update();R.render(scene,cam)}
        stop=function(){cancelAnimationFrame(raf);ro.disconnect();io.disconnect();ctl.dispose();
          scene.traverse(function(o){if(o.geometry)o.geometry.dispose();[].concat(o.material||[]).forEach(function(mt){for(var k in mt)if(mt[k]&&mt[k].isTexture)mt[k].dispose();mt.dispose()})});
          R.dispose();R.forceContextLoss()};
        new m[1].GLTFLoader().setMeshoptDecoder(m[4].MeshoptDecoder).load(it.src,function(g){
          if(dead)return;
          root=it.preset==="hall"?batch(T,g.scene):g.scene;scene.add(root);
          /* match the studio renders, which show the set without the stand-in people */
          if(it.preset==="studio"){var people=[];root.traverse(function(o){if(o.isSkinnedMesh)people.push(o)});people.forEach(function(o){o.visible=false})}
          var box=new T.Box3().setFromObject(root), c=box.getCenter(new T.Vector3()), s=box.getSize(new T.Vector3());
          var span=Math.max(s.x,s.z), views;
          function v(px,py,pz,tx,ty,tz,fov){return [new T.Vector3(px,py,pz),new T.Vector3(tx,ty,tz),fov||40]}
          if(pack){
            var r=Math.max(s.y,span)*(stage.clientWidth<stage.clientHeight?3.1:2.15);
            views={"Front":v(c.x,c.y+r*.12,c.z+r,c.x,c.y,c.z),"Angle":v(c.x+r*.62,c.y+r*.3,c.z+r*.72,c.x,c.y,c.z),"Back":v(c.x,c.y+r*.12,c.z-r,c.x,c.y,c.z),"Top":v(c.x,c.y+r,c.z+r*.25,c.x,c.y,c.z)};
            cam.near=r/100;cam.far=r*20;cam.updateProjectionMatrix();span=Math.max(s.y,span);
          }else if(it.preset==="studio"){
            views={"Wide":v(2,1.5,5,1.9,1,.4),"Guests":v(3,1.3,3.1,1.2,1,.9),"Host":v(1.4,1.3,3.2,3,1,1.2),"Top":v(1.9,6.5,3.2,1.9,0,1)};
          }else{
            var by=box.min.y;
            views={"Aerial":v(c.x+span*0.599,by+span*0.592,c.z+span*0.885,c.x+span*0.12,by,c.z+span*0.18),"Plan":v(c.x,by+span*1.5,c.z+.01,c.x,by,c.z)};
            if(it.preset==="hall"){views.Avenue=v(58,1.8,-20.5,57,1.7,-32.5,56);views.Stage=v(38,2.9,-79.4,43.3,2.5,-90.2,60);views.Lounge=v(51.6,4.8,-72.4,47.8,4.1,-63.2,54)}
            else views.Floor=v(c.x+span*.16,by+span*.07,c.z+span*.34,c.x,by,c.z);
            cam.near=span/200;cam.far=span*30;cam.updateProjectionMatrix();
          }
          function go(name){cam.fov=views[name][2];cam.updateProjectionMatrix();cam.position.copy(views[name][0]);ctl.target.copy(views[name][1]);ctl.update()}
          size();stage.appendChild(R.domElement);poster.remove();status.remove();
          Object.keys(views).forEach(function(n){bar.appendChild(btn(n,function(){ctl.autoRotate=false;go(n)}))});
          bar.appendChild(full(f));
          ctl.minDistance=span*(pack?.7:.08);ctl.maxDistance=span*(pack?6:2.4);
          go(Object.keys(views)[0]);
          if((pack||it.preset==="hall")&&!still){ctl.autoRotate=true;ctl.autoRotateSpeed=pack?1.6:.5}
          ctl.addEventListener("start",function(){ctl.autoRotate=false});
          f._view={go:go,render:function(){R.render(scene,cam)},canvas:R.domElement};
          loop();
        },function(e){if(e.total)status.textContent="Loading 3D "+Math.round(e.loaded/e.total*100)+"%"},
        function(){status.textContent="The 3D model could not load."});
      }).catch(function(){status.textContent="3D is not supported on this device."});
    }
    if(it.auto||/[?&]autoload/.test(location.search))requestAnimationFrame(start);
    return function(){dead=true;if(stop)stop()};
  });
}

/* draw repeated parts (booths, shelves, products) in one call each */
function batch(T,src){
  src.updateMatrixWorld(true);
  var groups={}, out=new T.Group();
  src.traverse(function(o){
    if(!o.isMesh||o.isSkinnedMesh)return;
    var flip=o.matrixWorld.determinant()<0;
    var k=o.geometry.uuid+"|"+o.material.uuid+"|"+flip;
    (groups[k]=groups[k]||{g:o.geometry,m:o.material,flip:flip,list:[]}).list.push(o.matrixWorld.clone());
  });
  Object.keys(groups).forEach(function(k){
    var x=groups[k], mat=x.m;
    if(x.flip){mat=mat.clone();mat.side=T.DoubleSide}
    var im=new T.InstancedMesh(x.g,mat,x.list.length);
    x.list.forEach(function(M,i){im.setMatrixAt(i,M)});
    im.computeBoundingSphere();out.add(im);
  });
  return out;
}

/* ---------- flip book (print work; pages are pictures made from the PDF) ---------- */
function book(b){
  return frame(b.items,function(it,stage,bar,f){
    var info=BOOKS[it.key]||it, dir=it.dir||("media/books/"+it.key), pages=[], spreads, at=0, single=false, busy=false, wait=0, dead=false, cache={};
    for(var i=1;i<=info.n;i++)pages.push(dir+"/"+(i<10?"0":"")+i+".jpg");
    var bk=el("div","book"), L=el("div","half l"), Rr=el("div","half r"); bk.appendChild(L);bk.appendChild(Rr);stage.appendChild(bk);
    var prev=btn("Previous",function(){turn(-1)}), next=btn("Next",function(){turn(1)}), count=el("span","cap");
    bar.appendChild(prev);bar.appendChild(next);bar.appendChild(count);
    if(it.pdf){var dl=el("a","btn","PDF ↓");dl.href=it.pdf;dl.download="";bar.appendChild(dl)}
    bar.appendChild(full(f));

    function build(){
      var cur=spreads?spreads[at].filter(function(x){return x!=null})[0]:0;
      var ratio=info.w/info.h, W=stage.clientWidth-24, H=stage.clientHeight-24;
      single=W<620||(ratio>1.25&&W<760);
      var pw=Math.floor(Math.min(single?W:W/2, H*ratio)), ph=Math.round(pw/ratio); /* whole pixels, so no dark line shows between pages */
      bk.style.setProperty("--pw",pw+"px");bk.style.setProperty("--ph",ph+"px");
      bk.style.width=(single?pw:pw*2)+"px";bk.style.height=ph+"px";bk.classList.toggle("single",single);
      spreads=[];
      if(single){pages.forEach(function(_,i){spreads.push([null,i])})}
      else{
        spreads.push([null,0]);
        for(var i=1;i<pages.length;i+=2)spreads.push([i,i+1<pages.length?i+1:null]);
        if(it.rtl)spreads=spreads.map(function(s){return [s[1],s[0]]});
      }
      at=0;spreads.some(function(s,i){if(s.indexOf(cur)>-1){at=i;return true}});
      draw();
    }
    /* each page picture is made once, decoded ahead of time and then moved around, so a turn never waits for one */
    function pic(i){
      if(i==null)return null;
      if(!cache[i]){var m=new Image();m.alt="Page "+(i+1);m.draggable=false;m.decoding="async";m.src=pages[i];
        m.ok=(m.decode?m.decode():Promise.resolve()).then(function(){if(Math.abs(m.naturalWidth/m.naturalHeight/(info.w/info.h)-1)<.02)m.style.objectFit="fill"},function(){});cache[i]=m}
      return cache[i];
    }
    function fill(h,i){var m=pic(i);if(m){if(h.firstChild!==m||h.childNodes.length>1)h.replaceChildren(m)}else h.replaceChildren()}
    function put(l,r){fill(L,l);fill(Rr,r)}
    function ready(k){return Promise.all((spreads[k]||[]).map(function(x){var m=pic(x);return m?m.ok:null}))}
    function shift(s){
      var pw=parseFloat(bk.style.getPropertyValue("--pw"));
      bk.style.transform=single?"none":"translateX("+(s[0]==null?-pw/2:s[1]==null?pw/2:0)+"px)";
    }
    function draw(){
      var s=spreads[at];put(s[0],s[1]);shift(s);
      var n=s.filter(function(x){return x!=null}).map(function(x){return x+1}).sort(function(a,b){return a-b});
      count.textContent="Page "+n.join("–")+" of "+pages.length+(it.note?". "+it.note:"");
      prev.disabled=at===0;next.disabled=at===spreads.length-1;
      [at+1,at-1,at+2].forEach(ready);
      Object.keys(cache).forEach(function(k){if(!cache[k].isConnected&&Math.abs(k-n[0])>12)delete cache[k]});
    }
    function turn(d){
      if(busy){wait=d;return} /* a quick second press is kept and played next */
      var to=at+d; if(to<0||to>=spreads.length)return;
      if(still){at=to;draw();return}
      busy=true;
      var late=new Promise(function(r){setTimeout(r,1500)});
      Promise.race([ready(to),late]).then(function(){if(!dead)flip(d,to)});
    }
    function flip(d,to){
      var a=spreads[at], z=spreads[to], ms=wait?420:680, ease="cubic-bezier(.4,.05,.2,1)";
      var side=(d>0)!==!!it.rtl?1:0; /* 1 = lift the right page, 0 = lift the left page */
      var leaf=el("div","leaf"), front=el("div",""), rear=el("div","rear"), from=0, end, pw=parseFloat(bk.style.getPropertyValue("--pw"));
      leaf.appendChild(front);
      if(single){
        leaf.style.left="0px";leaf.style.transformOrigin=it.rtl?"right center":"left center";
        var sign=it.rtl?1:-1;
        if(d>0){front.appendChild(pic(a[1]));put(null,z[1]);end=sign*100}
        else{front.appendChild(pic(z[1]));from=sign*100;end=0}
      }else{
        leaf.style.left=(side?pw:0)+"px";leaf.style.transformOrigin=side?"left center":"right center";
        leaf.classList.add(side?"from-r":"from-l");
        if(a[side]!=null)front.appendChild(pic(a[side]));
        if(z[1-side]!=null)rear.appendChild(pic(z[1-side]));
        leaf.appendChild(rear);
        put(side?a[0]:z[0], side?z[1]:a[1]);shift(z);
        end=side?-180:180;
      }
      var opt={duration:ms,easing:ease,fill:"both"};
      var cast=el("div","cast "+(side||single?"r":"l")); cast.style.left=(side&&!single?pw:0)+"px";
      bk.appendChild(cast); bk.appendChild(leaf);
      [front,rear].forEach(function(x){var sh=el("i","shade");x.appendChild(sh);sh.animate(x===front?[{opacity:0},{opacity:1}]:[{opacity:1},{opacity:0}],opt)});
      cast.animate(from?[{opacity:0},{opacity:.8}]:[{opacity:.8},{opacity:0}],opt);
      leaf.animate([{transform:"rotateY("+from+"deg)"},{transform:"rotateY("+end+"deg)"}],opt).finished.then(function(){
        if(dead)return;
        at=to;draw();leaf.remove();cast.remove();busy=false;
        if(wait){var w=wait;wait=0;turn(w)}
      },function(){});
    }
    L.onclick=function(){turn(it.rtl?1:-1)};
    Rr.onclick=function(){turn(it.rtl&&!single?-1:1)};
    var x0=null;
    bk.onpointerdown=function(e){x0=e.clientX};
    bk.onpointerup=function(e){if(x0!=null&&Math.abs(e.clientX-x0)>45){turn((e.clientX<x0)!==!!it.rtl?1:-1)}x0=null};
    f.tabIndex=0;
    f.onkeydown=function(e){if(e.key==="ArrowRight")turn(it.rtl?-1:1);if(e.key==="ArrowLeft")turn(it.rtl?1:-1)};
    build();
    var ro=new ResizeObserver(function(){if(!busy)build()});ro.observe(stage);
    return function(){dead=true;ro.disconnect()};
  });
}

/* =====================================================================
   EDIT MODE (only on this computer, where api.php answers)
   ===================================================================== */
var ed=document.getElementById("ed");
function api(doit,body,json){
  var o={method:body?"POST":"GET",headers:{"X-Folio":"1"},cache:"no-store"};
  if(body){o.body=json?JSON.stringify(body):body;if(json)o.headers["Content-Type"]="application/json"}
  return fetch("api.php?do="+doit,o).then(function(r){return r.json()}).then(function(j){if(!j.ok)throw new Error(j.error||"failed");return j});
}
async function upload(file,dir,name,overwrite){
  /* sent in 1 MB pieces: the local PHP only accepts 2 MB per upload */
  var size=1048576, n=Math.max(1,Math.ceil(file.size/size)), id=(Date.now().toString(36)+Math.random().toString(36).slice(2,10)).replace(/[^a-z0-9]/g,""), j;
  for(var i=0;i<n;i++){
    var q="put&dir="+encodeURIComponent(dir)+"&name="+encodeURIComponent(name||file.name)+"&id="+id+"&i="+i+"&n="+n+(overwrite?"&overwrite=1":"");
    var r=await fetch("api.php?do="+q,{method:"POST",headers:{"X-Folio":"1","Content-Type":"application/octet-stream"},body:file.slice(i*size,(i+1)*size)});
    j=await r.json(); if(!j.ok)throw new Error(j.error||"upload failed");
  }
  return j.path;
}
function toast(t,bad){var e=el("div","toast"+(bad?" bad":""),esc(t));document.body.appendChild(e);setTimeout(function(){e.remove()},bad?6000:2600)}
function save(){
  return api("save",LAYOUT,true).then(function(){dirty=false;toast("Saved");var s=document.querySelector(".edbar .save");if(s){s.textContent="Saved";s.classList.remove("primary")}})
    .catch(function(e){toast("Could not save: "+e.message,true)});
}
function pickFiles(accept,multiple){
  return new Promise(function(res){var i=el("input");i.type="file";i.accept=accept;i.multiple=!!multiple;i.onchange=function(){res([].slice.call(i.files))};i.click()});
}

/* small form dialog: fields = [{k,label,type:text|area|select|check,options,hint}] */
function ask(title,fields,vals,okText){
  vals=vals||{};
  return new Promise(function(res){
    ed.innerHTML="";
    var f=el("form","","<h2>"+esc(title)+"</h2>"); f.method="dialog";
    fields.forEach(function(d){
      var l=el("label",d.type==="check"?"chk":"","<span>"+esc(d.label)+"</span>"), i;
      if(d.type==="area"){i=el("textarea");i.rows=d.rows||5}
      else if(d.type==="select"){i=el("select");d.options.forEach(function(o){var op=el("option","",esc(o[1]));op.value=o[0];i.appendChild(op)})}
      else{i=el("input");i.type=d.type==="check"?"checkbox":"text"}
      i.name=d.k; if(d.type==="check")i.checked=!!vals[d.k];else i.value=vals[d.k]==null?"":vals[d.k];
      if(d.type==="check")l.insertBefore(i,l.firstChild);else l.appendChild(i);
      if(d.hint)l.appendChild(el("small","",esc(d.hint)));
      f.appendChild(l);
    });
    var row=el("div","row");
    row.appendChild(btn("Cancel",function(){ed.close();res(null)}));
    var ok=btn(okText||"Apply",null,"primary");ok.type="submit";row.appendChild(ok);
    f.appendChild(row);
    f.onsubmit=function(e){e.preventDefault();var o={};fields.forEach(function(d){var i=f.elements[d.k];o[d.k]=d.type==="check"?i.checked:i.value.trim()});ed.close();res(o)};
    ed.appendChild(f);ed.showModal();
  });
}

function editBar(){
  var old=document.querySelector(".edbar");if(old)old.remove();
  document.body.classList.toggle("editing",EDIT);
  if(!EDIT)return;
  var b=el("div","edbar",'<span class="mono">EDIT MODE</span><span class="hint">Drag cards to reorder. Open a project to edit its content.</span>');
  var v=el("select","");[["infinite","Display: infinite grid"],["grid","Display: grid"],["big","Display: large"],["list","Display: list"],["mosaic","Display: mosaic"]].forEach(function(o){var op=el("option","",o[1]);op.value=o[0];v.appendChild(op)});
  v.value=LAYOUT.view||"grid"; v.onchange=function(){LAYOUT.view=v.value;touch();rerender()}; v.setAttribute("aria-label","How the work grid is displayed");
  b.appendChild(v);
  b.appendChild(btn("Add project",newProject));
  var s=btn(dirty?"Save changes":"Saved",save,"save"+(dirty?" primary":""));b.appendChild(s);
  b.appendChild(btn("Done",function(){if(dirty&&!confirm("Leave edit mode without saving? Changes stay on screen until you reload."))return;EDIT=false;editBar();rerender()}));
  document.body.appendChild(b);
}
function newProject(){
  ask("New project",[{k:"title",label:"Title"},{k:"cat",label:"Category",type:"select",options:CATS},{k:"year",label:"Year"},{k:"summary",label:"Summary",type:"area",rows:3}],{cat:"code"},"Create").then(function(o){
    if(!o||!o.title)return;
    var id=slug(o.title), n=2, base=id; while(P.some(function(p){return p.id===id}))id=base+"-"+(n++);
    o.isNew=true;o.blocks=[];o.tags=[];
    LAYOUT.order=[id].concat(P.map(function(p){return p.id}));
    patch(id,o); location.hash="#/"+id;
  });
}

/* cards: drag to reorder, size, hide */
var dragId=null;
function cardTools(a,p,refill){
  a.draggable=true;
  var t=el("div","tools");
  var size=p.size||(p.cat==="case"?"l":"s"), next={s:"m",m:"l",l:"s"}[size];
  function tb(txt,title,fn){var x=el("button","",txt);x.type="button";x.title=title;x.setAttribute("aria-label",title);x.onclick=function(e){e.preventDefault();e.stopPropagation();fn()};t.appendChild(x)}
  t.appendChild(el("span","grip","⠿ drag"));
  tb("Size "+size.toUpperCase(),"Change card size (small, medium, large)",function(){patch(p.id,{size:next});rerender()});
  tb(p.hidden?"Show":"Hide",p.hidden?"Show this project on the site":"Hide this project from the site",function(){patch(p.id,{hidden:!p.hidden});rerender()});
  tb("◀","Move earlier",function(){nudge(p.id,-1)});tb("▶","Move later",function(){nudge(p.id,1)});
  a.appendChild(t);
  a.ondragstart=function(e){dragId=p.id;a.classList.add("drag");e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",p.id)};
  a.ondragend=function(){dragId=null;a.classList.remove("drag")};
  a.ondragover=function(e){if(dragId&&dragId!==p.id){e.preventDefault();a.classList.add("over")}};
  a.ondragleave=function(){a.classList.remove("over")};
  a.ondrop=function(e){e.preventDefault();a.classList.remove("over");if(!dragId||dragId===p.id)return;
    var ids=P.map(function(x){return x.id}), from=ids.indexOf(dragId), to=ids.indexOf(p.id);
    ids.splice(from,1);ids.splice(ids.indexOf(p.id)+(from<to?1:0),0,dragId);
    LAYOUT.order=ids;touch();rerender()};
}
function nudge(id,d){
  var vis=P.filter(function(p){return inCat(p,filter)}).map(function(p){return p.id}), i=vis.indexOf(id), other=vis[i+d]; if(!other)return;
  var ids=P.map(function(p){return p.id}), a=ids.indexOf(id), b=ids.indexOf(other); ids[a]=other;ids[b]=id;
  LAYOUT.order=ids;touch();rerender();
}

/* project page tools */
function projectTools(head,p){
  var t=el("div","ptools");
  t.appendChild(btn("Edit details and links",function(){
    ask("Project details",[
      {k:"title",label:"Title"},{k:"cat",label:"Category",type:"select",options:CATS},{k:"year",label:"Year"},{k:"role",label:"Role"},{k:"client",label:"Client"},
      {k:"summary",label:"Summary",type:"area",rows:4},{k:"tags",label:"Tags",hint:"Separate with commas"},
      {k:"links",label:"Links",type:"area",rows:3,hint:"One per line: Label | https://address. Shown as buttons under the summary."},
      {k:"ai",label:"AI-assisted",type:"check"},{k:"hidden",label:"Hide this project from the site",type:"check"}],
      {title:p.title,cat:p.cat,year:p.year,role:p.role,client:p.client,summary:p.summary,tags:(p.tags||[]).join(", "),links:(p.links||[]).map(function(l){return l[0]+" | "+l[1]}).join("\n"),ai:p.ai,hidden:p.hidden}).then(function(o){
      if(!o)return;
      o.tags=o.tags?o.tags.split(",").map(function(s){return s.trim()}).filter(Boolean):[];
      o.links=o.links.split("\n").map(function(l){var a=l.split("|");return a.length>1?[a[0].trim(),a.slice(1).join("|").trim()]:[host(l.trim()),l.trim()]}).filter(function(l){return l[1]});
      patch(p.id,o);rerender();
    });
  }));
  t.appendChild(btn("Change cover picture",function(){
    pickFiles("image/*").then(function(fs){if(!fs[0])return;return upload(fs[0],p.id).then(function(path){patch(p.id,{cover:path});toast("Cover changed");rerender()})}).catch(function(e){toast(e.message,true)});
  }));
  if(p.isNew)t.appendChild(btn("Delete project",function(){if(!confirm("Delete “"+p.title+"”? Uploaded files stay in media/up."))return;delete LAYOUT.projects[p.id];touch();location.hash="#/"}));
  head.parentNode.insertBefore(t,head);
}
var ADD=[["gallery","Gallery"],["shoot","Photoshoot"],["screens","App screenshots + links"],["video","Videos"],["model","3D models"],["book","PDF flip-book"],["case","Case study text"]];
function addBlockBar(p){
  var t=el("div","ptools add",'<span class="mono">ADD BLOCK</span>');
  ADD.forEach(function(a){t.appendChild(btn("+ "+a[1],function(){
    var bl=blocksOf(p), b={type:a[0],label:a[1],items:[]};
    if(a[0]==="case"){delete b.items;b.label="Case study";b.text="## The brief\n\n## What I did\n\n## Result\n";b.facts=""}
    bl.push(b);touch();rerender();editBlock(p,bl.length-1);
  }))});
  return t;
}
function blockTools(sec,p,i){
  var b=p.blocks[i], t=el("div","btools");
  function mv(d){var bl=blocksOf(p), j=i+d;if(j<0||j>=bl.length)return;var x=bl[i];bl[i]=bl[j];bl[j]=x;touch();rerender()}
  t.appendChild(btn("↑",function(){mv(-1)}));t.appendChild(btn("↓",function(){mv(1)}));
  t.appendChild(btn("Edit",function(){editBlock(p,i)},"primary"));
  if(b.type==="gallery"||b.type==="shoot"){
    var s=el("select");[["masonry","Layout: masonry"],["rows","Layout: rows"],["grid","Layout: square grid"],["strip","Layout: sliding strip"],["wide","Layout: one per row"],["fit","Layout: one row, full width"]].forEach(function(o){var op=el("option","",o[1]);op.value=o[0];s.appendChild(op)});
    s.value=b.style||(b.type==="shoot"?"rows":"masonry"); s.onchange=function(){blocksOf(p)[i].style=s.value;touch();rerender()}; s.setAttribute("aria-label","Gallery layout"); t.appendChild(s);
  }
  if(b.type==="screens")t.appendChild(btn(b.device==="phone"?"Frame: phone":"Frame: browser",function(){var x=blocksOf(p)[i];x.device=x.device==="phone"?"":"phone";touch();rerender()}));
  t.appendChild(btn(b.hidden?"Show":"Hide",function(){var x=blocksOf(p)[i];x.hidden=!x.hidden;touch();rerender()}));
  t.appendChild(btn("Delete",function(){if(!confirm("Delete the block “"+b.label+"”?"))return;blocksOf(p).splice(i,1);touch();rerender()}));
  sec.appendChild(t);
}

/* block editor: label + its items */
var KIND={
  gallery:{accept:"image/*",fields:[]}, shoot:{accept:"image/*",fields:[]},
  screens:{accept:"image/*",fields:[["caption","Caption"],["url","Link, e.g. https://app.example.com"]]},
  video:{accept:"video/mp4,video/webm",fields:[["name","Name"],["note","Note"]],link:true},
  model:{accept:".glb",fields:[["name","Name"],["caption","Caption"]]},
  book:{accept:"application/pdf",fields:[["name","Name"]]}
};
function editBlock(p,i){
  var bl=blocksOf(p), b=bl[i];
  if(b.type==="case"){
    ask("Case study",[{k:"label",label:"Block title"},
      {k:"facts",label:"Key numbers (optional)",type:"area",rows:3,hint:"One per line: value | what it measures. Example: 2 | languages, Arabic and English"},
      {k:"text",label:"Text",type:"area",rows:14,hint:"Start a line with ## for a section heading, and with - for a list item."}],b).then(function(o){if(!o)return;Object.assign(b,o);touch();rerender()});
    return;
  }
  var K=KIND[b.type], str=b.type==="gallery"||b.type==="shoot";
  if(!K){toast("This block is edited in projects.js, not here.",true);return}
  var items=b.items.map(function(x){return str?{src:x}:clone(x)});
  ed.innerHTML="";
  var f=el("form","wide","<h2>"+esc((ADD.filter(function(a){return a[0]===b.type})[0]||[0,b.type])[1])+"</h2>"); f.method="dialog";
  var lab=el("label","","<span>Block title</span>"), li=el("input");li.value=b.label||"";lab.appendChild(li);f.appendChild(lab);
  var list=el("div","items"), status=el("p","mono status2","");
  function thumb(it){
    if(b.type==="video")return it.poster?'<img src="'+esc(it.poster)+'" alt="">':'<div class="ph">'+(it.vimeo?"Vimeo":it.youtube?"YouTube":/\//.test(it.src||"")?"Video":'<img src="media/video/'+esc(it.src)+'.jpg" alt="">')+'</div>';
    if(b.type==="model")return '<div class="ph">3D</div>';
    if(b.type==="book"){var d=it.dir||("media/books/"+it.key);return '<img src="'+esc(d)+'/01.jpg" alt="">'}
    return '<img src="'+esc(img(it.src))+'" alt="">';
  }
  function draw(){
    list.innerHTML="";
    if(!items.length)list.appendChild(el("p","mutedp","Nothing yet. Add files below."));
    items.forEach(function(it,k){
      var r=el("div","item",thumb(it)), fs=el("div","fs");
      K.fields.forEach(function(fd){var x=el("input");x.placeholder=fd[1];x.value=it[fd[0]]||"";x.setAttribute("aria-label",fd[1]);x.oninput=function(){it[fd[0]]=x.value};fs.appendChild(x)});
      if(b.type==="book"){var c=el("label","chk",'<span>Arabic (opens right to left)</span>'),ci=el("input");ci.type="checkbox";ci.checked=!!it.rtl;ci.onchange=function(){it.rtl=ci.checked};c.insertBefore(ci,c.firstChild);fs.appendChild(c)}
      if(b.type==="model"){var sl=el("select");[["product","Object: light studio, turns all the way round"],["scene","Space: dark, seen from above"]].forEach(function(o){var op=el("option","",o[1]);op.value=o[0];sl.appendChild(op)});sl.value=it.preset==="product"?"product":it.preset?"scene":"product";if(it.preset&&it.preset!=="product"&&it.preset!=="scene")sl.disabled=true;sl.onchange=function(){it.preset=sl.value;it.auto=sl.value==="product"};fs.appendChild(sl)}
      if(!K.fields.length)fs.appendChild(el("span","mono fn",esc(String(it.src).split("/").pop())));
      r.appendChild(fs);
      var ops=el("div","ops");
      ops.appendChild(btn("↑",function(){if(k){items.splice(k-1,0,items.splice(k,1)[0]);draw()}}));
      ops.appendChild(btn("↓",function(){if(k<items.length-1){items.splice(k+1,0,items.splice(k,1)[0]);draw()}}));
      ops.appendChild(btn("Remove",function(){items.splice(k,1);draw()}));
      r.appendChild(ops);list.appendChild(r);
    });
  }
  f.appendChild(list);
  var addrow=el("div","row left");
  addrow.appendChild(btn({book:"Add PDF",model:"Add .glb models",video:"Add video files"}[b.type]||"Add pictures",function(){
    pickFiles(K.accept,b.type!=="book").then(async function(files){
      for(var n=0;n<files.length;n++){
        var file=files[n], nm=file.name.replace(/\.[^.]+$/,"");
        try{
          status.textContent="Uploading "+file.name+" ("+(n+1)+" of "+files.length+")…";
          if(b.type==="book"){
            var key="book-"+slug(nm), info=await pdfToBook(file,p.id+"/"+key,function(a,z){status.textContent="Turning PDF into pages: "+a+" of "+z+"…"});
            var bk=Object.assign({name:nm,dir:"media/up/"+p.id+"/"+key},info);
            try{bk.pdf=await upload(file,p.id+"/"+key,"original.pdf",true)}catch(e){toast("Pages are in. The original PDF could not be stored for download.",true)}
            items.push(bk);
          }else{
            var path=await upload(file,p.id);
            if(str)items.push({src:path});
            else if(b.type==="screens")items.push({src:path,caption:"",url:""});
            else if(b.type==="model")items.push({name:nm,src:path,preset:"product",auto:true,caption:"Drag to turn it, scroll or pinch to zoom."});
            else if(b.type==="video"){var it={name:nm,src:path,note:""};try{var pb=await posterOf(file);if(pb)it.poster=await upload(pb,p.id,slug(nm)+"-poster.jpg")}catch(e){}items.push(it)}
          }
          draw();
        }catch(e){toast(file.name+": "+e.message,true)}
      }
      status.textContent="";
    });
  }));
  if(K.link)addrow.appendChild(btn("Add Vimeo or YouTube link",function(){
    var u=prompt("Paste the Vimeo or YouTube address");if(!u)return;
    var v=u.match(/vimeo\.com\/(?:video\/)?(\d+)/), y=u.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{6,})/);
    if(v)items.push({name:"Video",vimeo:v[1],note:""});else if(y)items.push({name:"Video",youtube:y[1],note:""});else return toast("That is not a Vimeo or YouTube address",true);
    draw();
  }));
  addrow.appendChild(status);f.appendChild(addrow);
  var row=el("div","row");
  row.appendChild(btn("Cancel",function(){ed.close()}));
  row.appendChild(btn("Apply",function(){b.label=li.value.trim()||b.label;b.items=str?items.map(function(x){return x.src}):items;ed.close();touch();rerender()},"primary"));
  f.appendChild(row);ed.appendChild(f);draw();ed.showModal();
}
function posterOf(file){
  return new Promise(function(res){
    var v=el("video"),u=URL.createObjectURL(file),done=false;
    function end(b){if(done)return;done=true;URL.revokeObjectURL(u);res(b)}
    v.muted=true;v.preload="auto";v.src=u;
    v.onloadeddata=function(){v.currentTime=Math.min(1,(v.duration||2)/3)};
    v.onseeked=function(){var c=el("canvas"),s=Math.min(1,1280/v.videoWidth);c.width=v.videoWidth*s;c.height=v.videoHeight*s;c.getContext("2d").drawImage(v,0,0,c.width,c.height);c.toBlob(end,"image/jpeg",.85)};
    v.onerror=function(){end(null)};setTimeout(function(){end(null)},8000);
  });
}
async function pdfToBook(file,dir,prog){
  var pdfjs=await import("./vendor/pdfjs/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc=new URL("vendor/pdfjs/pdf.worker.min.mjs",location.href).href;
  var doc=await pdfjs.getDocument({data:await file.arrayBuffer()}).promise, w=0, h=0;
  for(var n=1;n<=doc.numPages;n++){
    prog(n,doc.numPages);
    var page=await doc.getPage(n), vp=page.getViewport({scale:1}), s=1600/Math.max(vp.width,vp.height); vp=page.getViewport({scale:s});
    var c=el("canvas");c.width=Math.round(vp.width);c.height=Math.round(vp.height);
    var cx=c.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,c.width,c.height);
    await page.render({canvasContext:cx,viewport:vp}).promise;
    if(n===1){w=c.width;h=c.height}
    var blob=await new Promise(function(r){c.toBlob(r,"image/jpeg",.86)});
    await upload(blob,dir,(n<10?"0":"")+n+".jpg",true);
  }
  return {n:doc.numPages,w:w,h:h};
}

/* ---------- router ---------- */
/* pages sit side by side: portfolio | home | timeline, projects further right. Moving right, the old page
   slides off to the left and the new one comes in from the right; moving left it reverses. Scroll position of each page is kept for the way back. */
var lastKey=null, scrolls={}, sliding=Promise.resolve();
function rank(k){return k===""?0:PAGES[k]?1:2}                      /* depth: home, page, project */
function pos(k){return k==="work"?-1:k===""?0:k==="timeline"?1:2}   /* left to right: portfolio, home, timeline, project */
function jump(y){window.scrollTo({top:y,left:0,behavior:"instant"})}
function route(keep){
  var id=location.hash.replace(/^#\/?/,""), pg=PAGES[id]?id:null, p=pg?null:P.filter(function(x){return x.id===id&&(EDIT||!x.hidden)})[0];
  var key=pg||(p?p.id:""), prev=lastKey, back=prev!==null&&rank(key)<rank(prev), left=prev!==null&&pos(key)<pos(prev);
  if(prev!==null&&keep!==true)scrolls[prev]=scrollY;
  function swap(){
    cleanups.forEach(function(fn){fn()});cleanups=[];
    if(light.open)light.close();
    app.innerHTML="";
    document.body.classList.toggle("home",!p&&!pg); document.body.classList.remove("inf");
    if(p)project(p);else if(pg)page(pg);else home();
    document.title=(p?p.title+" · ":pg?PAGES[pg][0]+" · ":"")+ME.name+(p||pg?"":" · "+ME.title);
    lastKey=key;
    if(keep!==true){
      var t=null;
      if(!key&&pending){t=document.getElementById(pending);pending=null}
      else if(!key&&(SECTIONS[id]||id==="contact"))t=document.getElementById(id);
      if(t)jump(t.getBoundingClientRect().top+scrollY-72);
      else jump(back&&scrolls[key]!=null?scrolls[key]:0);
    }
    solid();
    if(window.FX)FX.scan(app,{ready:function(){return sliding},cleanups:cleanups,key:key,morph:morph});
  }
  if(keep===true||prev===null||prev===key||still||!document.startViewTransition){swap();return}
  document.documentElement.dataset.dir=left?"back":"fwd";
  var shot=p&&window.FX&&FX.takeShot(p.id), morph=!!shot;
  if(shot)shot.style.viewTransitionName="cover";
  sliding=document.startViewTransition(swap).finished.catch(function(){}).then(function(){var c=app.querySelector(".cover");if(c)c.style.viewTransitionName=""});
}
function solid(){top.classList.toggle("solid",!document.body.classList.contains("home")||scrollY>80)}
addEventListener("scroll",solid,{passive:true});
addEventListener("hashchange",function(){route()});
document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest("[data-go]"); if(!a)return;
  e.preventDefault(); var k=a.dataset.go;
  if(PAGES[k]){location.hash="#/"+k;return}
  var t=document.body.classList.contains("home")?document.getElementById(k):null;
  if(t)t.scrollIntoView({behavior:still?"auto":"smooth"});
  else{pending=k;location.hash="#/"}
});
addEventListener("beforeunload",function(e){if(dirty){e.preventDefault();e.returnValue=""}});
route();

/* the Edit button appears only where the local back end answers */
api("ping").then(function(){
  CAN_EDIT=true;
  var b=btn("Edit",function(){EDIT=!EDIT;editBar();rerender()},"editbtn");
  top.querySelector("nav").appendChild(b);
  if(/[?&]edit/.test(location.search)){EDIT=true;editBar();rerender()}
}).catch(function(){});
})();
