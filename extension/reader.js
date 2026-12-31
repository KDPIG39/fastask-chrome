// Generated from src/reader.js and src/reader.css by scripts/build.cjs
(()=>{
'use strict';
const trialPage=typeof fastAskTrial==='function' && ['file:','chrome-extension:'].includes(location.protocol);
const demo=trialPage && !liveReading;
const ignored='textarea,input,select,option,form,[contenteditable]:not([contenteditable="false"]),[role=textbox],script,style,noscript,template,svg,canvas,iframe,[hidden],[inert],[aria-hidden=true],nav,aside,footer,[role=navigation],[role=banner],[role=complementary],button,[role=button],dialog';
const clean=s=>s.replace(/\s+/g,' ').trim();
const parent=n=>n.nodeType===1?n:n.parentElement;
function eligible(el){
  return el && !el.isContentEditable && !el.closest(ignored);
}
function readable(p){
  if(!eligible(p) || p===host) return false;
  if(p.checkVisibility && !p.checkVisibility({checkOpacity:true,checkVisibilityCSS:true,contentVisibilityAuto:true})) return false;
  return p.getClientRects().length && getComputedStyle(p).visibility==='visible';
}
function capture(){
  const sel=window.getSelection();
  if(!sel?.rangeCount || sel.isCollapsed || host?.contains(sel.anchorNode)) return;
  const range=sel.getRangeAt(0).cloneRange();
  if(!eligible(parent(range.startContainer)) || !eligible(parent(range.endContainer))) return;
  const term=clean(sel.toString());
  if(!term || term.length>600) return;
  if(range.commonAncestorContainer.nodeType!==3 && range.cloneContents().querySelector(ignored)) return;
  const rect=range.getBoundingClientRect();
  if(!rect.width || !rect.height || rect.bottom<0 || rect.top>innerHeight) return;
  return {range,term,rect,href:location.href};
}
function context({range,term}){
  const el=parent(range.commonAncestorContainer);
  const scope=el.closest('article,[role=article],.rich_media_content,.article-content,.post-content,.entry-content') || el.closest('main,[role=main]') || document.body;
  const block='p,h1,h2,h3,h4,h5,h6,li,pre,blockquote,div,td,section,article';
  // Walk outwards from the actual range, even when the same word occurs many times.
  function around(reverse){
    const edge=reverse?range.startContainer:range.endContainer;
    const offset=reverse?range.startOffset:range.endOffset;
    const walk=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
    walk.currentNode=edge;
    let result='',prev=parent(edge)?.closest(block);
    if(edge.nodeType===3) result=reverse?edge.data.slice(0,offset):edge.data.slice(offset);
    else if(edge.childNodes.length){
      const marker=document.createRange();
      marker.setStart(edge,offset);marker.collapse(true);
      const all=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
      let last=scope,n;
      while((n=all.nextNode()) && marker.comparePoint(n,0)<0) last=n;
      walk.currentNode=reverse?(n||last):last;
      if(reverse && !n && last.nodeType===3 && readable(last.parentElement)) result=last.data;
    }
    for(let i=0;i<500 && result.trim().length<1550;i++){
      const node=reverse?walk.previousNode():walk.nextNode();
      if(!node) break;
      const p=node.parentElement;
      if(!readable(p)) continue;
      const group=p.closest(block),sep=prev!==group?'\n':'';
      prev=group;
      const chunk=node.data.replace(/\s+/g,' ');
      result=reverse?chunk+sep+result:result+sep+chunk;
    }
    result=result.replace(/[ \t]+/g,' ').replace(/ *\n\s*/g,'\n').trim();
    return reverse?result.slice(-1500):result.slice(0,1500);
  }
  let heading='';
  for(const h of scope.querySelectorAll('h1,h2,h3,h4,[role=heading]')){
    if(range.comparePoint(h,0)>0) break;
    if(readable(h)) heading=clean(h.innerText).slice(0,140);
  }
  return {title:clean(document.title).slice(0,180),heading,before:around(true),term,after:around(false)};
}

const shapes={"link":[256,"M165.66,90.34a8,8,0,0,1,0,11.32l-64,64a8,8,0,0,1-11.32-11.32l64-64A8,8,0,0,1,165.66,90.34ZM215.6,40.4a56,56,0,0,0-79.2,0L106.34,70.45a8,8,0,0,0,11.32,11.32l30.06-30a40,40,0,0,1,56.57,56.56l-30.07,30.06a8,8,0,0,0,11.31,11.32L215.6,119.6a56,56,0,0,0,0-79.2ZM138.34,174.22l-30.06,30.06a40,40,0,1,1-56.56-56.57l30.05-30.05a8,8,0,0,0-11.32-11.32L40.4,136.4a56,56,0,0,0,79.2,79.2l30.06-30.07a8,8,0,0,0-11.32-11.31Z"],"check":[256,"M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z"],"gear":[256,"M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm88-29.84q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.21,107.21,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.71,107.71,0,0,0-26.25-10.87,8,8,0,0,0-7.06,1.49L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.21,107.21,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06Zm-16.1-6.5a73.93,73.93,0,0,1,0,8.68,8,8,0,0,0,1.74,5.48l14.19,17.73a91.57,91.57,0,0,1-6.23,15L187,173.11a8,8,0,0,0-5.1,2.64,74.11,74.11,0,0,1-6.14,6.14,8,8,0,0,0-2.64,5.1l-2.51,22.58a91.32,91.32,0,0,1-15,6.23l-17.74-14.19a8,8,0,0,0-5-1.75h-.48a73.93,73.93,0,0,1-8.68,0,8,8,0,0,0-5.48,1.74L100.45,215.8a91.57,91.57,0,0,1-15-6.23L82.89,187a8,8,0,0,0-2.64-5.1,74.11,74.11,0,0,1-6.14-6.14,8,8,0,0,0-5.1-2.64L46.43,170.6a91.32,91.32,0,0,1-6.23-15l14.19-17.74a8,8,0,0,0,1.74-5.48,73.93,73.93,0,0,1,0-8.68,8,8,0,0,0-1.74-5.48L40.2,100.45a91.57,91.57,0,0,1,6.23-15L69,82.89a8,8,0,0,0,5.1-2.64,74.11,74.11,0,0,1,6.14-6.14A8,8,0,0,0,82.89,69L85.4,46.43a91.32,91.32,0,0,1,15-6.23l17.74,14.19a8,8,0,0,0,5.48,1.74,73.93,73.93,0,0,1,8.68,0,8,8,0,0,0,5.48-1.74L155.55,40.2a91.57,91.57,0,0,1,15,6.23L173.11,69a8,8,0,0,0,2.64,5.1,74.11,74.11,0,0,1,6.14,6.14,8,8,0,0,0,5.1,2.64l22.58,2.51a91.32,91.32,0,0,1,6.23,15l-14.19,17.74A8,8,0,0,0,199.87,123.66Z"],"right":[256,"M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"],"local":[256,"M208,40H48A24,24,0,0,0,24,64V176a24,24,0,0,0,24,24h72v16H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V200h72a24,24,0,0,0,24-24V64A24,24,0,0,0,208,40ZM48,56H208a8,8,0,0,1,8,8v80H40V64A8,8,0,0,1,48,56ZM208,184H48a8,8,0,0,1-8-8V160H216v16A8,8,0,0,1,208,184Z"],"copy":[256,"M184,64H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H184a8,8,0,0,0,8-8V72A8,8,0,0,0,184,64Zm-8,144H48V80H176ZM224,40V184a8,8,0,0,1-16,0V48H72a8,8,0,0,1,0-16H216A8,8,0,0,1,224,40Z"],"send":[256,"M205.66,117.66a8,8,0,0,1-11.32,0L136,59.31V216a8,8,0,0,1-16,0V59.31L61.66,117.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0l72,72A8,8,0,0,1,205.66,117.66Z"],"down":[256,"M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z"],"close":[256,"M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"],"mini":[256,"M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128Z"],"globe":[256,"M128,24h0A104,104,0,1,0,232,128,104.12,104.12,0,0,0,128,24Zm88,104a87.61,87.61,0,0,1-3.33,24H174.16a157.44,157.44,0,0,0,0-48h38.51A87.61,87.61,0,0,1,216,128ZM102,168H154a115.11,115.11,0,0,1-26,45A115.27,115.27,0,0,1,102,168Zm-3.9-16a140.84,140.84,0,0,1,0-48h59.88a140.84,140.84,0,0,1,0,48ZM40,128a87.61,87.61,0,0,1,3.33-24H81.84a157.44,157.44,0,0,0,0,48H43.33A87.61,87.61,0,0,1,40,128ZM154,88H102a115.11,115.11,0,0,1,26-45A115.27,115.27,0,0,1,154,88Zm52.33,0H170.71a135.28,135.28,0,0,0-22.3-45.6A88.29,88.29,0,0,1,206.37,88ZM107.59,42.4A135.28,135.28,0,0,0,85.29,88H49.63A88.29,88.29,0,0,1,107.59,42.4ZM49.63,168H85.29a135.28,135.28,0,0,0,22.3,45.6A88.29,88.29,0,0,1,49.63,168Zm98.78,45.6a135.28,135.28,0,0,0,22.3-45.6h35.66A88.29,88.29,0,0,1,148.41,213.6Z"],"external":[256,"M200,64V168a8,8,0,0,1-16,0V83.31L69.66,197.66a8,8,0,0,1-11.32-11.32L172.69,72H88a8,8,0,0,1,0-16H192A8,8,0,0,1,200,64Z"],"stop":[256,"M200,40H56A16,16,0,0,0,40,56V200a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,160H56V56H200V200Z"],"spark":[256,"M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z"],"deepseek":[24,"M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588zM11.581 18c-2.089-1.642-3.102-2.183-3.52-2.16-.392.024-.321.471-.235.763.09.288.207.486.371.739.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.167-1.361-.802-2.5-1.86-3.301-3.307-.774-1.393-1.224-2.887-1.298-4.482-.02-.386.093-.522.477-.592a4.696 4.696 0 011.529-.039c2.132.312 3.946 1.265 5.468 2.774.868.86 1.525 1.887 2.202 2.891.72 1.066 1.494 2.082 2.48 2.914.348.292.625.514.891.677-.802.09-2.14.11-3.054-.614zm1-6.44a.306.306 0 01.415-.287.302.302 0 01.2.288.306.306 0 01-.31.307.303.303 0 01-.304-.308zm3.11 1.596c-.2.081-.399.151-.59.16a1.245 1.245 0 01-.798-.254c-.274-.23-.47-.358-.552-.758a1.73 1.73 0 01.016-.588c.07-.327-.008-.537-.239-.727-.187-.156-.426-.199-.688-.199a.559.559 0 01-.254-.078c-.11-.054-.2-.19-.114-.358.028-.054.16-.186.192-.21.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.391.451.462.576.685.914.176.265.336.537.445.848.067.195-.019.354-.25.452z","#3073ff"],"qwen":[24,"M19.713 2.825h-5.907c0-.251-.066-.503-.196-.728L12.819.728A1.46 1.46 0 0 0 11.559 0h-1.58c-.52 0-1 .275-1.26.728l-2.42 4.19a1.45 1.45 0 0 0 0 1.453l.791 1.37c.26.448.74.727 1.26.727h11.36c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-.79-1.37a1.46 1.46 0 0 0-1.26-.728zM.195 9.905l2.951 5.115a1.46 1.46 0 0 0-.531.531l-.791 1.37a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h4.84c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451L5.086 7.083a1.46 1.46 0 0 0-1.26-.728h-1.58c-.52 0-1 .276-1.26.728l-.79 1.37a1.45 1.45 0 0 0 0 1.452m15.888 13.367 2.951-5.115c.217.125.469.196.728.196h1.582c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-2.42-4.191a1.46 1.46 0 0 0-1.259-.728h-1.582c-.52 0-1 .276-1.259.728l-5.678 9.838a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h1.582c.52 0 1-.275 1.26-.728z","#615bea"]};
function icon(type,size=16){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
  const [dim,d,fill]=shapes[type]||[24,'M12 7 C10 4 5 4 2 4 V18 Q8 17 12 21 Q16 17 22 18 V9 M12 7V21 M18 1 Q18 6 13 6 Q18 6 18 11 Q18 6 23 6 Q18 6 18 1Z','none'];
  for(const [k,v] of Object.entries({width:size,height:size,viewBox:'0 0 '+dim+' '+dim,fill:fill||'currentColor','aria-hidden':true}))svg.setAttribute(k,v);
  if(type==='book'){
    svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linejoin','round');
  }
  p.setAttribute('d',d);svg.append(p);return svg;
}
function make(tag,cls='',text=''){
  const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
}
function btn(cls,name,symbol,handler,label=false){
  const b=make('button',cls);
  b.title=name;b.type='button';b.setAttribute('aria-label',name);
  if(symbol) b.append(icon(symbol));
  if(!symbol||label) b.append(name);
  b.onclick=e=>{if(e.isTrusted)handler(e);};
  return b;
}
let host,shadow,selection,session,delay;
function mount(){
  if(host?.isConnected) return;
  if(session) close();
  host=document.createElement('div');
  shadow=host.attachShadow({mode:'closed'});
  const style=new CSSStyleSheet();style.replaceSync(":host{all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important;display:block!important;color-scheme:light!important}\n*{box-sizing:border-box}\n[hidden]{display:none!important}\nsection,button,textarea,select{font:350 14px/1.6 -apple-system,BlinkMacSystemFont,\"PingFang SC\",\"Microsoft YaHei\",Arial,sans-serif;color:#262628;letter-spacing:0;text-align:left;writing-mode:horizontal-tb}\nbutton{appearance:none;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;background:transparent;border:0;color:inherit;padding:0;border-radius:9px;white-space:nowrap}\nbutton:focus-visible,a:focus-visible,select:focus-visible{outline:2px solid #8abaff;outline-offset:1px}\nbutton:disabled{cursor:default}\nsvg{display:block;flex:none}\n.launch,.panel,.mini{position:fixed;pointer-events:auto}\n.launch,.mini{font-size:13px;font-weight:350;border-radius:24px;padding:8px 15px 8px 12px;color:#202124;background:#fff;box-shadow:0 4px 18px #18243b21,0 0 0 1px #141c3110;line-height:20px}\n.launch svg,.mini svg,header>svg,.webControl svg:first-child{color:#1875ff}\n.launch:hover,.mini:hover,.icon:hover,.copy:hover{background:#f3f5f8}\n.mini{bottom:20px;right:20px;max-width:90vw}\n.mini span,.modelName,.modelOption .label{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}\n.mini span{max-width:210px}\n.panel{display:flex;flex-direction:column;width:min(400px,calc(100vw - 20px));max-height:min(680px,calc(100dvh - 24px));background:#fff;border-radius:23px;box-shadow:0 8px 34px -6px #25365424,0 2px 6px #25365408,0 0 0 .5px #28395a0d;overflow:hidden;overflow-wrap:anywhere}\nheader,.row,footer,.actions,.compose,.source,.resultTools{display:flex;align-items:center}\nheader{flex:none;padding:14px 14px 14px 20px;gap:9px;cursor:grab;touch-action:none;user-select:none}\nheader:active{cursor:grabbing}\nheader strong{font-size:17px;letter-spacing:.3px;font-weight:350;flex:none}\n.switcher{background:white;height:34px;min-width:0;padding:0 12px 0 14px;gap:7px;margin-right:auto;margin-left:8px;border-radius:20px;box-shadow:0 3px 14px #1e242c0b,0 0 0 .6px #22242d09;color:#1a1b1e;font-size:14px;font-weight:350}\n.switcher:hover:enabled,.switcher[aria-expanded=true]{background:#fafafb}\n.switcher svg{color:#55585c}\n.suffix{color:#78797e}\n.switcher[aria-expanded=true] svg,.sub[aria-expanded=true] svg{transform:rotate(180deg)}\n.icon,.copy{width:30px;height:30px;color:#606268;flex:none;border-radius:50%}\n.icon svg{width:18px;height:18px}\n.panel:has(.modelMenu:not([hidden])){min-height:min(260px,calc(100dvh - 24px))}\n.modelMenu{pointer-events:auto;position:absolute;z-index:2;top:51px;left:clamp(12px,calc(100% - 275px),97px);width:min(218px,calc(100% - 24px));max-height:calc(100% - 63px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;border-radius:18px;background:white;padding:8px 9px;box-shadow:0 12px 36px #18233820,0 2px 7px #16213608,0 0 0 .6px #22273012}\n.menuTitle{font-size:12px;color:#727378;padding:2px 10px 6px}\n.modelOption,.manage{width:100%;justify-content:start;gap:12px;padding:8px 10px;line-height:21px;font-weight:350;letter-spacing:.02px}\n.modelOption .label,.manage .label{margin-right:auto}\n.modelOption:hover,.manage:hover,.modelOption:focus-visible,.manage:focus-visible{background:#f4f5f7;outline:none}\n.modelOption[aria-checked=true] svg:last-child{color:#1476ff}\n.manage{border-radius:0 0 10px 10px;box-shadow:0 -1px #eeeff2;margin-top:8px;padding-top:11px;padding-bottom:6px}\n.manage svg{color:#6d7076}\n.scroll{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#dedfe3 transparent;min-height:0;padding:12px 23px 0}\n.row{gap:8px;justify-content:space-between}\n.term{font-size:21px;font-weight:350;line-height:1.5;letter-spacing:.1px;white-space:pre-wrap}\n.sub,.link,.refs{font-size:13px;color:#77797e;gap:6px;flex:none}\n.sub:hover,.link:hover,.refs:hover,.copy:hover{color:#1b1e25}\n.excerpt{white-space:pre-wrap;background:#f6f7f9;padding:12px;border-radius:13px;font-size:13px;line-height:1.8;color:#565860;margin:14px 0;max-height:155px;overflow:auto;overscroll-behavior:contain}\nmark{color:inherit;background:#d6e7ff}\n.answer{white-space:pre-wrap;margin-top:19px;line-height:1.78;font-weight:350;font-size:15.5px;letter-spacing:.48px}\n.answer:empty{display:none}\n.waiting{margin:18px 0 14px;color:#747780;font-size:13px;animation:breath 1.3s ease-in-out infinite alternate}\n@keyframes breath{to{opacity:.55}}\n.question{background:#f4f4f5;color:#2b2c2f;border-radius:15px;max-width:91%;margin:21px 0 0 auto;padding:7px 14px;width:fit-content;white-space:pre-wrap;font-size:15px;letter-spacing:.3px;line-height:1.6;font-weight:350}\n.error{padding:16px 0 18px;color:#994326;font-size:13px}\n.error div{margin-top:8px;display:flex;gap:5px}\n.error button{color:#116be4;background:#f3f6fb;font-size:13px;padding:5px 10px;border-radius:16px}\n.resultTools{margin-top:21px;justify-content:space-between;gap:4px}\n.copy{margin-left:auto;color:#67696e;width:auto;min-width:27px}\n.refs[aria-expanded=true] svg:last-child{transform:rotate(90deg)}\n.actions{flex:none;padding:26px 22px 0;gap:12px;flex-wrap:wrap}\n.actions button{font-size:13px;padding:5px 14px;line-height:20px;border-radius:18px;background:#f5f5f6;color:#343539;font-weight:350}\n.actions button:hover{background:#edeef0}\n.hint{padding:10px 22px 0;font-size:12px;color:#696d75}\nfooter{padding:30px 14px 23px;flex:none}\n.compose{border-radius:30px;width:100%;padding:9px 12px 9px 17px;gap:19px;background:#fff;box-shadow:0 6px 22px #18233910,0 1px 5px #18233906,0 0 0 .6px #23263209}\n.compose:focus-within{box-shadow:0 6px 22px #18233912,0 0 0 1px #dee6ef}\ntextarea{resize:none;flex:1;min-width:0;outline:0;line-height:22px;padding:4px 0;border:0;background:transparent;height:30px;max-height:95px;font-size:15px;font-weight:350}\ntextarea::placeholder{color:#95969b}\n.send{background:#f4f4f4;color:#585a60;border-radius:50%;width:37px;height:37px;flex:none}\n.send svg{width:21px;height:21px}\n.send:enabled{background:#eaf3ff;color:#0766db}\n.send:hover:enabled{background:#dceaff}\n@media(prefers-reduced-motion:reduce){.waiting{animation:none}}\n.webControl{flex:none;position:relative;display:flex;align-items:center;height:32px;color:#2c2e32;cursor:pointer}\n.webControl svg{pointer-events:none;position:absolute;left:0;width:18px;height:18px}\n.webControl svg:last-child{left:auto;right:3px;width:13px;height:13px}\n.mode{appearance:none;border:none;cursor:pointer;color:inherit;background:transparent;border-radius:10px;padding:0 21px 0 25px;height:32px;font:350 14px/1.5 -apple-system,BlinkMacSystemFont,\"PingFang SC\",\"Microsoft YaHei\",sans-serif}\n.mode:disabled{opacity:.6;cursor:wait}\n.mode option{background:white;color:#24262a}\n.web{margin-top:9px;font-size:12px;color:#4f5259}\n.web.muted,.web.notice{display:flex;align-items:center;gap:6px;margin-top:0;color:#797b80}\n.web.notice{color:#99532a}\n.source{color:#252629;text-decoration:none;padding:7px 5px;border-radius:10px;gap:9px;line-height:1.45}\n.source:hover,.source:focus-visible{background:#f6f7f8}\n.source svg{margin-left:auto;color:#737781}\n.num{background:#f0f3f8;color:#414651;border-radius:5px;font-size:11px;min-width:19px;text-align:center;line-height:19px}\n.lines{min-width:0}\n.domain,.sourceText{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;font-size:13px}\n.domain{color:#737781;font-size:11px;margin-top:1px}\n.web .link{margin:5px 0}\n@media(max-width:390px){header{gap:5px;padding-inline:14px}.switcher{margin-left:1px;padding-inline:10px;font-size:13px}.actions{padding-inline:14px;gap:6px}.actions button{padding-inline:9px}footer{padding-inline:10px}.compose{gap:7px;padding-left:12px}.scroll{padding-inline:17px}.mode{font-size:13px;padding-left:22px}}\n@media(max-height:520px){footer{padding-block:11px}.actions{padding-top:8px}header{padding-block:8px}.modelMenu{top:44px}.resultTools{margin-top:9px}.scroll{padding-top:4px}textarea{max-height:50px}}\n\n.answer .paraGap{display:block;height:14px;white-space:normal;line-height:0;font-size:0}\n");
  shadow.adoptedStyleSheets=[style];
  document.documentElement.append(host);
  for(const k of ['keydown','keyup','keypress','pointerdown','pointerup','click','mouseup','mousedown']) shadow.addEventListener(k,e=>e.stopPropagation());
  shadow.addEventListener('keydown',e=>{if(e.key==='Escape' && !e.isComposing) close();});
}
function clearButton(){selection?.button.remove();selection=null;if(!session){host?.remove();host=null;}}
function close(){
  clearButton();clearTimeout(delay);
  session?.observer?.disconnect();session?.cancel?.();session=null;host?.remove();host=null;
}
function reveal(){
  clearButton();
  if(!demo && !chrome.runtime?.id) return;
  if(document.activeElement===host) return;
  const item=capture();
  if(!item) return;
  mount();
  const button=btn('launch','AI 查询','spark',()=>{
    if(item.href!==location.href || !item.range.startContainer.isConnected) return clearButton();
    if(item.range.toString().replace(/\s/g,'')!==item.term.replace(/\s/g,'') && clean(getSelection()?.toString()||'')!==item.term) return clearButton();
    const ctx=context(item);
    const rect=item.range.getBoundingClientRect();
    const articleBox=parent(item.range.commonAncestorContainer).closest('article,main,[role=article],p')?.getBoundingClientRect();
    close();mount();show(ctx,rect,articleBox);
  },true);
  button.onmousedown=e=>e.preventDefault();
  shadow.append(button);
  selection={...item,button};
  const r=item.rect;
  const x=Math.max(6,Math.min(innerWidth-button.offsetWidth-6,(r.left+r.right-button.offsetWidth)/2));
  const y=r.bottom+47<innerHeight?r.bottom+7:Math.max(4,r.top-43);
  Object.assign(button.style,{top:y+'px',left:x+'px'});
}
function openSettings(){
  if(demo && location.protocol==='file:') return;
  chrome.runtime.sendMessage({type:'settings'}).catch(()=>{});
}
function sourcePanel(web){
  const box=make('div','web');
  if(!web.sources.length){
    const problem=web.state==='failed'?'联网搜索失败，未核实最新信息。':
      web.state==='empty'?'已尝试搜索，未返回可核对的网页。':
      web.mode==='prefer'?'模型未执行搜索，本次回答未经联网核实。':'本次未联网搜索';
    box.classList.add(web.state==='unused'&&web.mode==='auto'?'muted':'notice');
    box.append(icon('globe',13),problem);
    return box;
  }
  const extra=make('div','extra');extra.hidden=true;
  web.sources.forEach((item,i)=>{
    const a=make('a','source');
    a.href=item.url;a.target='_blank';a.rel='noreferrer noopener';a.referrerPolicy='no-referrer';
    a.title=item.title+'\n'+item.url;
    const lines=make('span','lines');
    lines.append(make('span','sourceText',item.title),make('span','domain',item.host+(item.date?' · '+item.date:'')));
    a.append(make('span','num',String(item.number||i+1)),lines,icon('external',13));
    (i<2?box:extra).append(a);
  });
  if(web.sources.length>2){
    const more=btn('link','展开其余 '+(web.sources.length-2)+' 条来源',null,()=>{
      extra.hidden=!extra.hidden;
      more.textContent=extra.hidden?'展开其余 '+(web.sources.length-2)+' 条来源':'收起来源';
      more.setAttribute('aria-expanded',String(!extra.hidden));
      more.setAttribute('aria-label',more.textContent);
    });
    more.setAttribute('aria-expanded','false');box.append(extra,more);
  }
  return box;
}
const exampleModels=[
  {id:'trial-d',model:'deepseek-flash',provider:'deepseek',webAvailable:true,defaultMode:'auto'},
  {id:'trial-q',model:'qwen-plus',provider:'qwen',webAvailable:true,defaultMode:'auto'}
];
let pageModel=null;
function displayName(item){
  if(!item) return '选择模型';
  if(item.model==='deepseek-flash') return 'DeepSeek Flash';
  if(item.model==='qwen-plus') return 'Qwen Plus';
  return item.model;
}
function picker(s,top,mode,webControl,modeTitle,input){
  const menu=make('div','modelMenu');
  menu.setAttribute('role','menu');menu.setAttribute('aria-label','已配置的模型');menu.hidden=true;
  let ticket=0;
  const toggle=btn('switcher','切换模型',null,()=>menu.hidden?open():hide(true));
  toggle.setAttribute('aria-haspopup','menu');toggle.setAttribute('aria-expanded','false');
  function hide(focus=false){
    ticket++;menu.hidden=true;toggle.setAttribute('aria-expanded','false');
    if(focus)toggle.focus({preventScroll:true});
  }
  function setChoice(item,manual=false){
    const previous=s.selected;
    s.selected=item;s.identity=item?.identity||null;
    const name=displayName(item),label=make('span','modelName');
    if(item && /^(DeepSeek|Qwen) /.test(name)){
      const split=name.indexOf(' ');
      label.append(name.slice(0,split),make('span','suffix',name.slice(split)));
    }else label.textContent=name;
    toggle.replaceChildren(label,icon('down',13));
    toggle.title=(demo?'离线示例 · ':'')+name+' · 切换模型';
    toggle.setAttribute('aria-label','切换模型，当前为'+name);
    webControl.hidden=!item?.webAvailable;
    if(!previous || item?.id!==previous.id){
      mode.value=previous && mode.value==='off'?'off':(item?.defaultMode||'auto');
      modeTitle();
    }
    if(manual){
      pageModel=item;
      if(item.id!==previous?.id && (s.history.length || demo)){
        s.hint.textContent=demo?'示例已切换至 '+name+'，使用预设回答。':'下次追问将与 '+name+' 共享原文及近期对话。';
        s.hint.hidden=false;
      }
      hide();
      if(!input.closest('footer').hidden)input.focus({preventScroll:true});
      else toggle.focus({preventScroll:true});
    }
  }
  async function open(){
    const nonce=++ticket;
    menu.hidden=false;toggle.setAttribute('aria-expanded','true');
    menu.replaceChildren(make('div','menuTitle','正在读取模型…'));
    let data;
    try{data=demo?{items:exampleModels}:await chrome.runtime.sendMessage({type:'models'});}catch{}
    if(nonce!==ticket || session!==s)return;
    const choices=data?.items||[];
    let caption=demo?'示例模型 · 离线试读':'已配置的模型';
    if(!data?.items)caption='读取失败，请刷新网页';
    else if(!choices.length)caption='还没有可用模型';
    menu.replaceChildren(make('div','menuTitle',caption));
    for(const item of choices){
      const name=displayName(item);
      const selected=item.id===s.selected?.id && item.model===s.selected?.model;
      const entry=btn('modelOption',name,null,()=>setChoice(item,true));
      entry.setAttribute('role','menuitemradio');entry.setAttribute('aria-checked',String(selected));
      entry.dataset.provider=item.provider;
      entry.replaceChildren(icon(item.provider,19),make('span','label',name));
      entry.title=(item.provider==='local'?'本机 Ollama':item.provider)+' · '+item.model;
      if(selected)entry.append(icon('check',17));
      menu.append(entry);
    }
    const manage=btn('manage','管理模型',null,()=>{
      hide(true);
      if(demo && location.protocol==='file:'){
        s.hint.textContent='离线试读使用示例模型。安装扩展后可在设置中添加密钥。';s.hint.hidden=false;
      }else openSettings();
    });
    manage.setAttribute('role','menuitem');
    manage.replaceChildren(icon('gear',18),make('span','label','管理模型'),icon('right',14));
    menu.append(manage);
    (menu.querySelector('[aria-checked="true"]')||menu.querySelector('button')).focus({preventScroll:true});
  }
  s.menu=menu;s.hideMenu=hide;s.setChoice=setChoice;s.picker=toggle;
  setChoice(pageModel||(demo?exampleModels[0]:null));
  top.append(toggle);
  s.panel.addEventListener('pointerdown',event=>{
    if(!menu.hidden&&!menu.contains(event.target)&&!toggle.contains(event.target)) hide();
  },true);
  menu.onkeydown=e=>{
    const list=[...menu.querySelectorAll('button')];
    if(e.key==='Tab'){hide(true);return;}
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    e.preventDefault();
    const pos=list.indexOf(shadow.activeElement);
    const i=e.key==='Home'?0:e.key==='End'?list.length-1:(pos+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;
    list[i].focus();
  };
  toggle.onkeydown=e=>{if(e.key==='ArrowDown'&&menu.hidden){e.preventDefault();open();}};
}
function resultTools(answer,web){
  const bar=make('div','resultTools');
  let list;
  if(web?.sources.length){
    list=sourcePanel(web);list.hidden=true;
    const name=(web.sample?'示例来源 ':web.cited?'参考来源 ':'搜索来源 ')+web.sources.length;
    const expand=btn('refs',name,null,()=>{
      list.hidden=!list.hidden;
      expand.setAttribute('aria-expanded',String(!list.hidden));
      if(!list.hidden)list.querySelector('a')?.scrollIntoView({block:'nearest'});
    });
    expand.setAttribute('aria-expanded','false');
    expand.replaceChildren(icon('link',16),name,icon('right',13));bar.append(expand);
  }else if(web)bar.append(sourcePanel(web));
  const copy=btn('copy','复制回答','copy',async()=>{
    const refs=web?.sources.map((x,i)=>'['+(x.number||i+1)+'] '+x.title+' '+x.url).join('\n');
    try{
      await navigator.clipboard.writeText(answer.textContent+(refs?'\n\n'+refs:''));
      copy.replaceChildren(icon('check',17));copy.title='已复制';
    }catch{copy.textContent='请手动复制';}
    setTimeout(()=>{copy.replaceChildren(icon('copy',17));copy.title='复制回答';},1700);
  });
  bar.append(copy);
  return list?[bar,list]:[bar];
}

function show(ctx,rect,articleBox){
  const panel=make('section','panel'),top=make('header'),scroll=make('div','scroll'),row=make('div','row');
  const actions=make('div','actions'),foot=make('footer'),compose=make('div','compose');
  const excerpt=make('div','excerpt'),input=make('textarea');
  const s=session={panel,href:location.href,history:[],identity:null,cancel:null};
  panel.setAttribute('role','dialog');panel.setAttribute('aria-label','速问 · 语境解读');
  const mini=btn('mini','展开速问','book',()=>{mini.hidden=true;panel.hidden=false;place();});
  mini.append(make('span','',ctx.term));mini.hidden=true;
  top.append(icon('book',23),make('strong','','速问'));
  s.hint=make('div','hint');s.hint.hidden=true;s.hint.setAttribute('role','status');
  excerpt.hidden=true;
  const title=[ctx.title,ctx.heading].filter(Boolean).join(' · ');
  excerpt.append(title+'\n\n'+ctx.before,make('mark','',ctx.term),ctx.after);
  const expand=btn('sub','查看原文','down',()=>{
    excerpt.hidden=!excerpt.hidden;
    expand.setAttribute('aria-expanded',String(!excerpt.hidden));
    if(!excerpt.hidden) excerpt.scrollTop=excerpt.querySelector('mark').offsetTop-excerpt.offsetTop-55;
  },true);
  expand.replaceChildren('查看原文',icon('down',14));
  row.append(make('div','term',ctx.term),expand);
  scroll.append(row,excerpt);
  const simple=btn('','说得简单点',null,()=>ask('说得简单点'));
  const example=btn('','举个例子',null,()=>ask('结合这段话，举个具体例子。'));
  const webControl=make('label','webControl'),mode=make('select','mode');
  mode.setAttribute('aria-label','追问联网模式');
  for(const [value,text] of [['auto','自动联网'],['prefer','联网优先'],['off','关闭联网']]){
    const option=make('option','',text);option.value=value;mode.append(option);
  }
  function modeTitle(){
    webControl.title={auto:'模型按需搜索。联网可能增加费用。',prefer:'请模型先搜索核实，实际搜索情况见回答下方。',off:'不搜索网页或查询汇率。仍使用已配置的模型。'}[mode.value];
  }
  mode.onchange=modeTitle;
  webControl.append(icon('globe',14),mode,icon('down',13));
  webControl.hidden=!demo;modeTitle();
  picker(s,top,mode,webControl,modeTitle,input);
  top.append(btn('icon','收起','mini',()=>{s.hideMenu();panel.hidden=true;mini.hidden=false;}),btn('icon','关闭','close',close));
  actions.append(simple,example);
  if(demo) actions.append(btn('sample','联网示例',null,()=>ask('DeepSeek 现在支持联网搜索吗？')));

  input.rows=1;input.maxLength=800;input.placeholder='继续追问…';input.setAttribute('aria-label','继续追问');
  input.oninput=()=>{input.style.height='30px';input.style.height=Math.min(95,input.scrollHeight)+'px';if(!busy) send.disabled=!input.value.trim();};
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing && e.keyCode!==229){e.preventDefault();submit();}};
  function submit(){if(!busy && input.value.trim()){const q=input.value.trim();input.value='';input.oninput();ask(q);}}
  const send=btn('send','发送','send',()=>busy?s.cancel?.(true):submit());
  compose.append(webControl,input,send);foot.append(compose);panel.append(top,scroll,actions,s.hint,foot,s.menu);shadow.append(panel,mini);

  const clamp=(a,x,b)=>Math.max(a,Math.min(x,b));
  const width=panel.offsetWidth;
  let x=rect.right+width+26<innerWidth?rect.right+14:rect.left-width-14>10?rect.left-width-14:innerWidth-width-18;
  if(articleBox && articleBox.right+width+34<=innerWidth) x=articleBox.right+20;
  else if(articleBox && articleBox.left>=width+34) x=articleBox.left-width-20;
  else if(rect.right+width+26<innerWidth) x=innerWidth-width-14;
  else if(rect.left>width+26) x=14;
  let y=trialPage && innerWidth>1100?120:rect.top-38;
  if(x<rect.right && x+width>rect.left) y=innerHeight-rect.bottom>320?rect.bottom+10:rect.top-420;
  function place(){
    panel.style.left=clamp(10,x,innerWidth-panel.offsetWidth-10)+'px';
    panel.style.top=clamp(10,y,innerHeight-panel.offsetHeight-10)+'px';
  }
  const observer=new ResizeObserver(place);
  observer.observe(panel);
  s.place=place;s.observer=observer;
  top.onpointerdown=e=>{
    if(e.target.closest('button') || e.button!==0) return;
    const dx=e.clientX-panel.offsetLeft,dy=e.clientY-panel.offsetTop;
    top.setPointerCapture(e.pointerId);
    top.onpointermove=ev=>{x=ev.clientX-dx;y=ev.clientY-dy;place();};
    top.onlostpointercapture=()=>{top.onpointermove=null;};
  };
  let busy=false,failure;
  function controls(loading){
    busy=loading;mode.disabled=loading;s.picker.disabled=loading;
    actions.hidden=loading || !s.history.length;
    foot.hidden=!loading && !s.history.length;
    send.disabled=!loading&&!input.value.trim();
    send.replaceChildren(icon(loading?'stop':'send',18));
    send.title=loading?'停止生成':'发送';send.setAttribute('aria-label',send.title);
  }
  function ask(question=''){
    if(busy || session!==s || s.href!==location.href) return;
    s.hideMenu();s.hint.hidden=true;
    if(failure){if(input.value===question){input.value='';input.oninput();} failure.forEach(n=>n?.remove());failure=null;}
    const prompt=question?make('div','question',question):null,answer=make('div','answer');
    const waiting=make('div','waiting',question?'正在准备回答…':'正在结合前后文解读…');
    waiting.setAttribute('role','status');
    if(prompt) scroll.append(prompt);
    scroll.append(waiting);
    let webResult=null;
    scroll.append(answer);controls(true);place();
    scroll.scrollTop=scroll.scrollHeight;
    let ended=false,disconnect=()=>{};
    const finish=(error,setup)=>{
      if(ended) return;
      ended=true;s.cancel=null;disconnect();
      if(session!==s) return;
      waiting.remove();
      const nearBottom=scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<65;
      if(error){
        if(!answer.textContent) answer.remove();
        const errorBox=make('div','error',error),links=make('div');
        if(!demo) links.append(btn('',setup?'连接模型':'模型设置',null,openSettings));
        links.append(btn('','重试',null,()=>ask(question)));
        errorBox.append(links);scroll.append(errorBox);
        failure=[errorBox,answer,prompt];
        if(question && !input.value){input.value=question;input.oninput();}
      }else{
        const paragraphs=answer.textContent.split(/(\n{2,})/);
        if(paragraphs.length>1)answer.replaceChildren(...paragraphs.map((part,i)=>i%2?make('span','paraGap',part):part));
        scroll.querySelectorAll('.resultTools:not(:has(.refs,.web))').forEach(node=>node.remove());
        scroll.append(...resultTools(answer,webResult));
        if(question) s.history.push(question);
        s.history.push(answer.textContent);
        if(s.history.length>9) s.history.splice(1,2);
      }
      controls(false);place();
      if(error || nearBottom) scroll.scrollTop=scroll.scrollHeight;
    };
    s.cancel=stopped=>{if(stopped) finish('已停止生成。');else{ended=true;disconnect();}};
    const handle=data=>{
      if(ended || session!==s) return;
      if(data.model && !question) s.setChoice(data);
      if(data.phase){
        waiting.textContent={sample:'正在展示预设来源…',searching:'正在联网搜索…',reading:'正在整理搜索结果…',fx:'正在查询汇率…'}[data.phase]||'正在准备回答…';
        if(!waiting.isConnected) answer.before(waiting);
      }
      if(data.part){
        waiting.remove();
        const follow=scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<44;
        answer.textContent+=data.part;
        if(follow) scroll.scrollTop=scroll.scrollHeight;
      }
      if(data.error) finish(data.error,data.setup);
      if(data.done){webResult=data.web;finish();}
    };
    const payload={context:ctx,history:s.history,identity:s.identity,modelId:s.selected?.id,question,webMode:question?mode.value:undefined};
    try{
      if(demo) disconnect=fastAskTrial(payload,handle);
      else{
        const port=chrome.runtime.connect({name:'fastask'});
        disconnect=()=>port.disconnect();
        port.onMessage.addListener(handle);
        port.onDisconnect.addListener(()=>{void chrome.runtime.lastError;finish('连接已断开，请刷新网页后再试。');});
        port.postMessage(payload);
      }
    }catch{finish('插件已更新，请刷新网页后再试。');}
  }
  ask();
}

if(trialPage) document.addEventListener("fastask-trial-selection",()=>{clearTimeout(delay);delay=setTimeout(reveal,50);});
document.addEventListener('pointerdown',e=>{
  if(e.target===host) return;
  session?.hideMenu();clearTimeout(delay);clearButton();
  if(session && location.href!==session.href) close();
},true);
document.addEventListener('pointerup',e=>{
  if(e.target===host || e.button!==0 || !e.isTrusted) return;
  clearTimeout(delay);delay=setTimeout(reveal,35);
},true);
document.addEventListener('keyup',e=>{
  if(e.target!==host && e.isTrusted && (e.key==='Shift'||e.shiftKey)){clearTimeout(delay);delay=setTimeout(reveal,60);}
},true);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.isComposing&&(selection||session)){
    if(session && !session.menu.hidden){e.stopPropagation();e.preventDefault();session.hideMenu(true);}
    else close();
  }
},true);
window.addEventListener('scroll',e=>{if(e.target!==host) clearButton();},true);
window.addEventListener('resize',()=>{clearButton();session?.place();});
window.addEventListener('pagehide',close);
window.addEventListener('popstate',close);
if(window.navigation) navigation.addEventListener('navigatesuccess',()=>{if(session && session.href!==location.href) close();});
})();
