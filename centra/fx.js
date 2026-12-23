/* Motion layer for the Centra version. app.js builds the pages; this file animates them.
   FX.scan(app) runs after every page change. Nothing is hidden unless this file is running and motion is allowed. */
(function(){
var still=matchMedia("(prefers-reduced-motion: reduce)").matches, fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
var EASE="cubic-bezier(.2,.7,.2,1)", POP="cubic-bezier(.2,.9,.25,1.2)";
var doc=document.documentElement; if(!still)doc.classList.add("fx");
function all(r,s){return [].slice.call(r.querySelectorAll(s))}
function clamp(v){return v<0?0:v>1?1:v}

/* ---------- text: letters or words spring in; a gradient word stays whole, or its gradient would vanish ---------- */
function split(h,letters){
  if(h.dataset.split)return; h.dataset.split=1;
  var label=h.innerText.replace(/\s+/g," ").trim(), n=0, box=document.createElement("span"); box.setAttribute("aria-hidden","true");
  function unit(t,cls){var s=document.createElement("span");s.className="u"+(cls?" "+cls:"");s.textContent=t;s.style.setProperty("--i",n++);return s}
  function walk(from,to){
    [].slice.call(from.childNodes).forEach(function(c){
      if(c.nodeType===3)c.textContent.split(/(\s+)/).forEach(function(w){
        if(!w)return; if(/^\s+$/.test(w)){to.appendChild(document.createTextNode(" "));return}
        if(!letters){to.appendChild(unit(w));return}
        var g=document.createElement("span"); g.className="w"; w.split("").forEach(function(ch){g.appendChild(unit(ch))}); to.appendChild(g);
      });
      else if(c.nodeName==="BR")to.appendChild(document.createElement("br"));
      else to.appendChild(unit(c.textContent,c.className));
    });
  }
  walk(h,box); h.textContent="";
  var sr=document.createElement("span"); sr.className="sr"; sr.textContent=label; h.appendChild(sr); h.appendChild(box); h.classList.add("split");
}

/* ---------- numbers count up and land on the exact text they had ---------- */
function count(b){
  var full=b.textContent, m=full.match(/[\d,]+/); if(!m)return; var end=+m[0].replace(/,/g,""), comma=m[0].indexOf(",")>-1, t0=0;
  b.style.minWidth=b.offsetWidth+"px";
  requestAnimationFrame(function f(t){
    t0=t0||t; var k=Math.min(1,(t-t0)/1200), v=Math.round(end*(1-Math.pow(1-k,3)));
    b.textContent=k<1?full.replace(m[0],comma?v.toLocaleString("en-US"):v):full; if(k<1)requestAnimationFrame(f);
  });
}

/* ---------- cards glide to their new place when a filter changes ---------- */
function rects(g){if(still||!g.children.length)return null;var o={};all(g,".card").forEach(function(c){o[c.dataset.id]=c.getBoundingClientRect()});return o}
function flip(g,was){
  all(g,".card").forEach(function(c,i){
    c.classList.add("in"); if(i>14)return;
    var a=was[c.dataset.id], b=c.getBoundingClientRect();
    if(a&&a.bottom>0&&a.top<innerHeight)c.animate([{transform:"translate("+(a.left-b.left)+"px,"+(a.top-b.top)+"px) scale("+a.width/b.width+")",transformOrigin:"0 0"},{transform:"none",transformOrigin:"0 0"}],{duration:560,easing:EASE});
    else c.animate([{opacity:0,transform:"translateY(22px) scale(.96)"},{opacity:1,transform:"none"}],{duration:480,delay:Math.min(i,8)*35,easing:EASE,fill:"backwards"});
  });
}

/* ---------- which card was clicked, so it can grow into the project page ---------- */
var hit=null;
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a.card,a.sc-stage,a.sc-row");hit=a?{id:a.getAttribute("href").replace(/^#\/?/,""),el:a}:null},true);
function takeShot(id){
  var h=hit; hit=null; if(still||!h||h.id!==id||!h.el.isConnected)return null;
  var s=h.el.classList.contains("card")?h.el.querySelector(".shot"):document.querySelector(".sc-stage"); if(!s)return null;
  var r=s.getBoundingClientRect(); return r.bottom>0&&r.top<innerHeight?s:null;
}

/* ---------- pointer: one listener feeds spotlights, tilt, magnets and the cursor label ---------- */
var tip=null, tx=0, ty=0, cx=0, cy=0, tipOn=false, tiltEl=null, mag=null;
if(fine&&!still){
  tip=document.createElement("div"); tip.className="tip"; tip.setAttribute("aria-hidden","true"); tip.innerHTML="<span>Open →</span>"; document.body.appendChild(tip);
  var ticking=false;
  function follow(){cx+=(tx-cx)*.2;cy+=(ty-cy)*.2;tip.style.transform="translate("+cx.toFixed(1)+"px,"+cy.toFixed(1)+"px)";
    if(tipOn||Math.abs(tx-cx)>.5)requestAnimationFrame(follow);else ticking=false}
  addEventListener("pointermove",function(e){
    var t=e.target.closest?e.target:null; if(!t)return;
    var sp=t.closest(".opt,.stat,.sq,.fcard"), r;
    if(sp){r=sp.getBoundingClientRect();sp.style.setProperty("--mx",e.clientX-r.left+"px");sp.style.setProperty("--my",e.clientY-r.top+"px")}
    var ti=t.closest(".card .shot,.stat"); if(tiltEl&&tiltEl!==ti)tiltEl.style.transform=""; tiltEl=ti;
    if(ti){r=ti.getBoundingClientRect();var u=(e.clientX-r.left)/r.width-.5,v=(e.clientY-r.top)/r.height-.5,k=ti.offsetWidth>700?2.5:6;
      ti.style.transform="perspective(1100px) rotateX("+(-v*k).toFixed(2)+"deg) rotateY("+(u*k).toFixed(2)+"deg)"}
    var mg=t.closest(".cta .btn,.featmore .btn"); if(mag&&mag!==mg)mag.style.translate=""; mag=mg;
    if(mg){r=mg.getBoundingClientRect();mg.style.translate=((e.clientX-r.left-r.width/2)*.16).toFixed(1)+"px "+((e.clientY-r.top-r.height/2)*.28).toFixed(1)+"px"}
    var on=!!t.closest("a.card .shot,a.sc-stage"); tx=e.clientX;ty=e.clientY;
    if(on!==tipOn){tipOn=on;tip.classList.toggle("on",on);if(on&&!ticking){cx=tx;cy=ty}}
    if(on&&!ticking){ticking=true;requestAnimationFrame(follow)}
  },{passive:true});
  addEventListener("hashchange",function(){tipOn=false;tip.classList.remove("on")});
}

/* ---------- header: the pill slides to the current or hovered link ---------- */
var nav=document.querySelector(".top nav"), ind=nav.querySelector(".ind"), bar=document.querySelector(".pbar");
function current(){return nav.querySelector("[aria-current]")}
function pill(a){if(!a){ind.style.opacity=0;return}ind.style.opacity=1;ind.style.width=a.offsetWidth+"px";ind.style.transform="translateX("+a.offsetLeft+"px)"}
nav.addEventListener("pointerover",function(e){var a=e.target.closest("a");if(a)pill(a)});
nav.addEventListener("pointerleave",function(){pill(current())});
function mark(k){all(nav,"a[data-go]").forEach(function(a){if(a.dataset.go===k)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});pill(current())}

function repill(){pill(current())}
addEventListener("resize",repill); if(document.fonts)document.fonts.ready.then(repill); addEventListener("load",function(){setTimeout(repill,300)});

/* ---------- after every page change ---------- */
var spied=null;
function scan(root,o){
  mark(o.key||""); spied=null;
  if(o.morph){var cv=root.querySelector(".cover");if(cv)cv.style.viewTransitionName="cover"}
  var alive=true, scrollers=[], io=null; o.cleanups.push(function(){alive=false;if(io)io.disconnect();removeEventListener("scroll",queue);removeEventListener("resize",queue)});

  /* section links light up while their section is on screen */
  var secs=["about","contact"].map(function(id){return root.querySelector("#"+id)}).filter(Boolean);
  if(secs.length)scrollers.push(function(){var k="";secs.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<innerHeight*.45&&r.bottom>innerHeight*.3)k=s.id});if(k!==spied){spied=k;mark(k)}});
  scrollers.push(function(){var h=doc.scrollHeight-innerHeight;bar.style.transform="scaleX("+(h>0?clamp(scrollY/h):0)+")"});

  if(!still){
    /* what rises into view; siblings follow one another */
    var hs=all(root,".sect h2,.phead h1,.cpin h2"); hs.forEach(function(h){split(h)});
    var h1=root.querySelector(".hero h1"); if(h1)split(h1,true);
    var up=all(root,".sect p,.stat,.opt,.card,.featmore,.show,.part,.nums>div,.gallery button,.frame,.bk-sec,.tools-row,.kv3>div,.phead .sum,.phead .tags,.fcard,.era .erah,.node,.pn a,.kicker,.hero .role,.hero .lead,.hero .cta,.hero .avail");
    up.forEach(function(e){if(!e.classList.contains("in"))e.classList.add("rv")});
    var nums=all(root,".stat .n,.nums b");
    o.ready().then(function(){
      if(!alive)return;
      io=new IntersectionObserver(function(es){
        var k=0; es.forEach(function(e){
          if(!e.isIntersecting)return; io.unobserve(e.target); var t=e.target;
          if(nums.indexOf(t)>-1){count(t);return}
          if(t.classList.contains("rv")){t.style.setProperty("--d",(t.closest(".hero")?350+k*90:Math.min(k,7)*65)+"ms");k++;
            t.addEventListener("transitionend",function f(ev){if(ev.target===t&&ev.propertyName==="opacity"){t.removeEventListener("transitionend",f);t.classList.remove("rv");t.style.removeProperty("--d")}})}
          t.classList.add("in");
        });
      },{rootMargin:"0px 0px -7% 0px",threshold:.01});
      hs.concat(h1||[],up,nums).forEach(function(e){io.observe(e)});
    });

    /* the About paragraph lights up word by word as it is read */
    var pr=root.querySelector(".sec-about .profile");
    if(pr){
      pr.innerHTML=pr.textContent.split(/\s+/).map(function(w){return '<span class="pw">'+w.replace(/&/g,"&amp;")+'</span>'}).join(" ");
      var ws=all(pr,".pw"), lit=-1;
      scrollers.push(function(){var r=pr.getBoundingClientRect(),k=Math.round(clamp((innerHeight*.88-r.top)/(innerHeight*.42+r.height*.6))*ws.length);
        if(k===lit)return;lit=k;ws.forEach(function(w,i){w.classList.toggle("on",i<k)})});
    }
    /* the timeline draws itself down the page */
    all(root,".nodes").forEach(function(n){
      var ns=all(n,".node");
      scrollers.push(function(){var r=n.getBoundingClientRect(),y=innerHeight*(.62+.38*Math.pow(clamp(scrollY/Math.max(1,doc.scrollHeight-innerHeight)),6));if(r.bottom<-200||r.top>innerHeight+200)return;
        n.style.setProperty("--p",clamp((y-r.top)/r.height));ns.forEach(function(q){q.classList.toggle("lit",q.getBoundingClientRect().top<y)})});
    });
    /* the first screen drifts away slower than the page */
    var ht=root.querySelector(".hero-text"), hero=root.querySelector(".hero");
    if(ht)scrollers.push(function(){var k=clamp(scrollY/hero.offsetHeight);if(k<1){ht.style.translate="0 "+(k*90).toFixed(1)+"px";ht.style.opacity=1-k*1.25}});
  }
  var q=false; function run(){q=false;if(alive)scrollers.forEach(function(f){f()})}
  function queue(){if(!q){q=true;requestAnimationFrame(run)}}
  addEventListener("scroll",queue,{passive:true}); addEventListener("resize",queue); run();
}
window.FX={scan:scan,rects:rects,flip:flip,takeShot:takeShot};

/* ---------- Selected work: a list whose lit row drives the large picture ---------- */
window.showcase=function(list,o){
  var STEP=6000, box=document.createElement("div"), at=-1, t=null, hold=false, seen=false, off=o.still, anims=[], esc=o.esc; box.className="show";
  box.innerHTML='<div class="sc-list"><i class="sc-hot" aria-hidden="true"><b></b></i>'+list.map(function(p,i){
      return '<a class="sc-row" href="#/'+p.id+'"><span class="tile">0'+(i+1)+'</span><span class="tx"><b>'+esc(p.title)+'</b><small>'+esc(o.cat[p.cat]||"")+(p.year?" · "+esc(p.year):"")+'</small></span><em aria-hidden="true">→</em></a>'}).join("")+
      '<button type="button" class="sc-play"></button></div>'+
    '<a class="sc-stage" tabindex="-1" aria-hidden="true">'+list.map(function(p,i){return '<div class="sc-pic"><img alt="" '+(i?'loading="lazy" ':'')+'src="'+esc(p.cover?o.img(p.cover):"media/video/"+p.poster+".jpg")+'"></div>'}).join("")+'<div class="sc-cap"><p></p><div class="tags"></div></div></a>';
  var rows=all(box,".sc-row"), pics=all(box,".sc-pic"), hot=box.querySelector(".sc-hot"), stage=box.querySelector(".sc-stage"), cap=box.querySelector(".sc-cap"), play=box.querySelector(".sc-play");
  function place(){var r=rows[at];if(r){hot.style.height=r.offsetHeight+"px";hot.style.transform="translateY("+r.offsetTop+"px)"}}
  /* tall screenshots scroll inside the frame, wide pictures ease in */
  function pan(d){
    var im=d.firstChild; if(!im.naturalWidth){im.addEventListener("load",function(){if(pics[at]===d)pan(d)},{once:true});return}
    var W=stage.clientWidth,H=stage.clientHeight,h=W*im.naturalHeight/im.naturalWidth; if(!W)return;
    d.classList.toggle("tall",h>H*1.02);
    if(o.still)return;
    var a=h>H*1.02?im.animate([{transform:"none"},{transform:"translateY(-"+Math.min(h-H,H*.6).toFixed(0)+"px)"}],{duration:STEP+900,easing:"cubic-bezier(.45,.05,.55,.95)",fill:"forwards"})
                  :im.animate([{transform:"scale(1.09)"},{transform:"none"}],{duration:STEP,easing:"cubic-bezier(.2,.7,.2,1)",fill:"forwards"});
    anims.push(a);
  }
  function go(i){
    i=(i+rows.length)%rows.length; if(i===at)return; var old=at; at=i;
    rows.forEach(function(r,k){r.classList.toggle("on",k===i)});
    pics.forEach(function(d,k){d.classList.toggle("on",k===i);d.classList.toggle("was",k===old)});
    anims.splice(0,Math.max(0,anims.length-1)).forEach(function(a){a.cancel()});
    place(); pan(pics[i]);
    var p=list[i]; stage.href="#/"+p.id;
    cap.classList.remove("in"); void cap.offsetWidth; cap.firstChild.textContent=p.summary;
    cap.lastChild.innerHTML=(p.tags||[]).slice(0,4).map(function(x){return "<span>"+esc(x)+"</span>"}).join(""); cap.classList.add("in");
    arm();
  }
  function arm(){
    clearTimeout(t); hot.classList.remove("run"); var live=!off&&!hold&&seen;
    play.textContent=off?"Play":"Pause"; play.setAttribute("aria-label",off?"Play the slideshow":"Pause the slideshow");
    if(live){void hot.offsetWidth;hot.classList.add("run");t=setTimeout(function(){go(at+1)},STEP)}
  }
  hot.style.setProperty("--step",STEP+"ms");
  rows.forEach(function(r,i){r.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse"){hold=true;go(i);arm()}});r.addEventListener("focus",function(){if(r.matches(":focus-visible")){hold=true;go(i);arm()}})});
  box.addEventListener("pointerleave",function(){hold=false;arm()}); stage.addEventListener("pointerenter",function(){hold=true;arm()});
  box.addEventListener("focusout",function(e){if(!box.contains(e.relatedTarget)){hold=false;arm()}});
  play.onclick=function(){off=!off;hold=false;arm()};
  var io=new IntersectionObserver(function(e){seen=e[0].isIntersecting;arm()},{threshold:.3}), ro=new ResizeObserver(place); io.observe(box); ro.observe(box);
  requestAnimationFrame(function(){go(0)});
  o.cleanups.push(function(){clearTimeout(t);io.disconnect();ro.disconnect()});
  return box;
};
})();
