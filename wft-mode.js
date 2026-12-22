/* WFT light/dark mode: applies saved choice early, adds a toggle button */
(function(){
  var KEY="wft-theme",root=document.documentElement;
  function saved(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function pref(){var s=saved();if(s==="dark"||s==="light")return s;return "light"}
  function apply(t){root.setAttribute("data-theme",t)}
  apply(pref());
  document.addEventListener("DOMContentLoaded",function(){
    if(document.querySelector(".wft-mode-toggle"))return;
    var b=document.createElement("button");
    b.type="button";b.className="wft-mode-toggle";
    function label(){var d=root.getAttribute("data-theme")==="dark";
      b.setAttribute("aria-label",d?"Switch to light mode":"Switch to dark mode");
      b.setAttribute("aria-pressed",d?"true":"false");
      b.innerHTML=d?'<span aria-hidden="true">☀</span><span>Light</span>':'<span aria-hidden="true">☾</span><span>Dark</span>'}
    b.addEventListener("click",function(){
      var n=root.getAttribute("data-theme")==="dark"?"light":"dark";
      apply(n);try{localStorage.setItem(KEY,n)}catch(e){}label()});
    label();document.body.appendChild(b);
  });

  /* Dark mode: tag surfaces/text/borders that use hard-coded light colours */
  function parse(c){var m=c&&c.match(/rgba?\(([^)]+)\)/);if(!m)return null;var p=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}
  function lum(c){function f(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)}
  var SKIP={SCRIPT:1,STYLE:1,svg:1,SVG:1,IMG:1,CANVAS:1,IFRAME:1,VIDEO:1,PATH:1,NOSCRIPT:1};
  function effBg(el){var e=el;while(e&&e.nodeType===1){var cs=getComputedStyle(e),c=parse(cs.backgroundColor);if(c&&c.a>.5&&cs.backgroundImage==="none")return c;if(cs.backgroundImage!=="none")return null;e=e.parentElement}return parse(getComputedStyle(document.body).backgroundColor)}
  function tag(){
    if(root.getAttribute("data-theme")!=="dark")return;
    var els=document.body.querySelectorAll("*");
    for(var i=0;i<els.length;i++){var el=els[i];if(SKIP[el.tagName]||el.closest("svg,.wft-mode-toggle"))continue;
      if(el.dataset.wftDk==="1")continue;
      var cs=getComputedStyle(el),bg=parse(cs.backgroundColor);
      if(bg&&bg.a>.5&&cs.backgroundImage==="none"){var L=lum(bg);if(L>.78)el.classList.add(L>.93?"wft-dk-bg1":"wft-dk-bg2")}
      var bd=parse(cs.borderTopColor);if(bd&&bd.a>.3&&parseFloat(cs.borderTopWidth)>0&&lum(bd)>.55)el.classList.add("wft-dk-bd");
      el.dataset.wftDk="1"}
    for(var j=0;j<els.length;j++){var e=els[j];if(SKIP[e.tagName]||e.closest("svg,.wft-mode-toggle"))continue;
      var has=false;for(var k=0;k<e.childNodes.length;k++){var n=e.childNodes[k];if(n.nodeType===3&&n.nodeValue.trim()){has=true;break}}
      if(!has&&e.tagName!=="INPUT"&&e.tagName!=="SELECT"&&e.tagName!=="TEXTAREA")continue;
      var fg=parse(getComputedStyle(e).color),b=effBg(e);if(!fg||!b)continue;
      var lf=lum(fg),lb=lum(b);
      if(lb<.2&&lf<.3)e.classList.add(lf<.08?"wft-dk-fg":"wft-dk-fg2")}
  }
  var timer=null;function schedule(){clearTimeout(timer);timer=setTimeout(tag,120)}
  document.addEventListener("DOMContentLoaded",function(){
    schedule();window.addEventListener("load",schedule);
    new MutationObserver(function(m){if(root.getAttribute("data-theme")==="dark")schedule()}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","style","hidden"]});
    new MutationObserver(function(){if(root.getAttribute("data-theme")==="dark")schedule()}).observe(root,{attributes:true,attributeFilter:["class"]});
    document.addEventListener("click",function(e){if(e.target.closest(".wft-mode-toggle"))schedule()});
  });
})();
