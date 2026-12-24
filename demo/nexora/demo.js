/* Demo copy: contact, social and outside links do nothing, forms send nothing, and a small badge says so. */
(function(){
  var b,t,rest;
  function say(m){if(!b)return;b.textContent=m;clearTimeout(t);t=setTimeout(function(){b.textContent=rest},2400)}
  /* moving a card on the pipeline board works on screen only */
  var real=window.fetch;window.fetch=function(u){return /crm\/api\.php/.test(String(u))?Promise.resolve(new Response('{"ok":true}')):real.apply(this,arguments)};
  document.addEventListener("DOMContentLoaded",function(){
    b=document.createElement("div");rest=document.body.hasAttribute("data-sample")?"Demo, invented data":"Demo, not live";b.textContent=rest;
    b.style.cssText="position:fixed;right:12px;bottom:12px;z-index:99999;padding:7px 12px;border-radius:99px;background:rgba(20,28,30,.9);color:#D9E286;font:500 12px/1.2 Poppins,sans-serif;pointer-events:none;direction:ltr";
    if(!document.body.hasAttribute("data-sample")){b.style.right="auto";b.style.left="12px"}
    document.body.appendChild(b);
  });
  window.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;
    var h=a.getAttribute("href");
    if(/^(https?:|mailto:|tel:)/i.test(h)||h==="#off"){e.preventDefault();e.stopPropagation();say("Switched off in this demo")}
  },true);
  window.addEventListener("submit",function(e){
    if(!document.body.hasAttribute("data-sample"))return;
    e.preventDefault();e.stopPropagation();
    var g=e.target.querySelector("select[name=stage]");
    if(document.body.hasAttribute("data-enter"))location.href="portal.html";
    else if(g&&e.target.method==="get")location.href="portal-leads"+(g.value?"-"+g.value:"")+".html"; /* the stage filter works, the others are off */
    else say("Saving is off in this demo");
  },true);
})();
