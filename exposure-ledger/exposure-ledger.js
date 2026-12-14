const tag="garnet-exposure-ledger";
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ranges={frames:[1,999,0],exposure:[.1,900,1],gap:[0,120,1]};
const defaults={frames:24,exposure:30,gap:2};
const fit=(key,value)=>{
 const [a,b,digits]=ranges[key],factor=10**digits;
 return clamp(Math.round(value*factor)/factor,a,b);
};
const tenth=n=>Math.round(n*10)/10;
const time=n=>{
 const hours=Math.floor(n/3600),minutes=Math.floor(n%3600/60),seconds=tenth(n%60);
 return [hours?hours+" h":null,(minutes||hours)?minutes+" m":null,seconds+" s"].filter(Boolean).join(" ");
};
const separators=Array.from({length:18},(_,i)=>`<path d="M${75+i*32} 76v12M${75+i*32} 145v12" opacity="${i%3===0?.88:.36}"/>`).join("");
export class ExposureLedger extends HTMLElement{
 #settings={...defaults};#inputs;#lit;#idle;#bar;#integration;#wall;#overhead;#caption;#flash;
 #reduce=matchMedia("(prefers-reduced-motion: reduce)");
 constructor(){
  super();
  const root=this.attachShadow({mode:"open"});
  root.innerHTML=`<style>
    :host{display:block;min-width:0;color:#f5e1c8;font:15px/1.45 system-ui,sans-serif}
    section{background:linear-gradient(145deg,#4a3037,#30262e);border:1px solid #9d6c62;border-radius:.9rem;overflow:hidden;box-shadow:0 .9rem 2.2rem #36192329}
    .art{background:#33252e;padding:.25rem .65rem 0}.art svg{width:100%;height:auto;display:block;max-height:285px;margin:auto}
    .live{transition:transform 320ms cubic-bezier(.23,.78,.25,1);transform:translateX(var(--boundary,75px))}
    .body{padding:.76rem clamp(.75rem,3vw,1.24rem) 1rem}
    h2{margin:.05rem 0 .55rem;font:600 1.26rem Georgia,serif}
    .controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7.8rem),1fr));gap:.48rem .65rem}
    label{display:block;font-weight:700;font-size:.85rem}input{width:100%;min-width:0;box-sizing:border-box;min-height:44px;padding:.4rem .55rem;color:#ffe8c9;background:#452d36;border:1px solid #ad7a68;border-radius:.4rem;font:inherit;margin-top:.2rem}
    input:focus-visible{outline:2px solid #ffdda7;outline-offset:3px}
    dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,7.8rem),1fr));margin:.8rem 0 .56rem;gap:.55rem;border-block:1px solid #825851;padding:.56rem 0}
    dt{font-size:.73rem;color:#e9c6a8}dd{margin:.14rem 0;font:700 .95rem/1.4 ui-monospace,monospace}
    output{color:#e8c6a8;font-size:.83rem}
    @media(prefers-reduced-motion:reduce){.live{transition:none}}
  </style><section><div class="art"><svg viewBox="0 0 720 223" aria-hidden="true"><defs>
   <linearGradient id="panel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#76544d"/><stop offset=".5" stop-color="#4f3b43"/><stop offset="1" stop-color="#332d38"/></linearGradient>
   <linearGradient id="amber" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d9a06e"/><stop offset=".4" stop-color="#ad7359"/><stop offset="1" stop-color="#75504f"/></linearGradient>
   <linearGradient id="garnet" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b06c68"/><stop offset="1" stop-color="#753b53"/></linearGradient>
   <pattern id="perforation" patternUnits="userSpaceOnUse" width="36" height="57"><rect x="6" y="3" width="15" height="7" rx="1.5" fill="#332832" opacity=".72"/><rect x="6" y="47" width="15" height="7" rx="1.5" fill="#332832" opacity=".72"/><path d="M24 15v27" stroke="#f4c6a3" stroke-opacity=".28"/></pattern>
  </defs>
  <path d="M66 27H651L675 51V177L650 201H65L41 176V53Z" fill="#2a232d" stroke="#b2856e" stroke-width="1.4"/>
  <path d="M70 32H648L668 54V174L648 195H69L48 174V56Z" fill="url(#panel)" stroke="#e0ab82" stroke-opacity=".65"/>
  <path d="M71 86H649V147H71Z" fill="#302833" stroke="#d1a383" stroke-width="1.15"/>
  <rect class="lit" x="75" y="88" height="57" fill="url(#amber)"/><rect class="idle" y="88" height="57" fill="url(#garnet)"/>
  <rect x="75" y="88" width="570" height="57" fill="url(#perforation)"/>
  <g stroke="#f2bb90" stroke-width="1">${separators}</g>
  <path d="M75 117H645" stroke="#f4d2a6" stroke-opacity=".43" stroke-width=".75"/>
  <g class="live"><path d="M0 78V155" stroke="#fce0af" stroke-width="2"/><path d="M-7 74H7L0 82Z" fill="#ffdaab"/><circle class="flash" cy="117" r="10" opacity="0" fill="none" stroke="#ffe7bb" stroke-width="2.4"/></g>
  <g fill="#efcaa5" font-family="monospace" font-size="10" letter-spacing="1.25"><text x="74" y="65">CAPTURE WINDOW</text><text x="75" y="174">INTEGRATION</text><text x="645" y="174" text-anchor="end">INTER-FRAME GAPS</text></g>
  <g fill="#322a32" stroke="#c19174"><circle cx="62" cy="55" r="3.7"/><circle cx="656" cy="55" r="3.7"/><circle cx="62" cy="173" r="3.7"/><circle cx="656" cy="173" r="3.7"/></g>
  <text x="360" y="216" text-anchor="middle" fill="#dfb790" font-family="monospace" font-size="8.5" letter-spacing="1.6">PLANIMETER / TOTAL SERIES TIME</text>
  </svg></div><div class="body"><h2>Exposure Ledger</h2>
  <div class="controls"><label>Frames<input type="number" min="1" max="999" step="1" name="frames"></label>
  <label>Exposure (seconds)<input type="number" min=".1" max="900" step=".1" name="exposure"></label>
  <label>Gap (seconds)<input type="number" min="0" max="120" step=".1" name="gap"></label></div>
  <dl><div><dt>Integration</dt><dd class="integration"></dd></div><div><dt>Gap overhead</dt><dd class="overhead"></dd></div><div><dt>Wall clock</dt><dd class="wall"></dd></div></dl>
  <output role="status"></output></div></section>`;
  this.#inputs=[...root.querySelectorAll("input")];this.#lit=root.querySelector(".lit");this.#idle=root.querySelector(".idle");this.#bar=root.querySelector(".live");this.#flash=root.querySelector(".flash");
  this.#integration=root.querySelector(".integration");this.#wall=root.querySelector(".wall");this.#overhead=root.querySelector(".overhead");this.#caption=root.querySelector("output");
  for(const field of this.#inputs){
   field.addEventListener("change",()=>{
    const key=field.name,num=field.valueAsNumber;
    if(!Number.isFinite(num)){field.value=String(this.#settings[key]);return;}
    const defaultValue=this.#settings[key],normalized=fit(key,num);
    this.plan={...this.plan,[key]:normalized};
    if(normalized===defaultValue)return;
    if(!this.#reduce.matches){
     this.#flash.getAnimations().forEach(a=>a.cancel());
     this.#flash.animate([{opacity:.68,r:"8px"},{opacity:0,r:"18px"}],{duration:330,easing:"ease-out"});
    }
    this.dispatchEvent(new CustomEvent("garnet-exposureplan",{bubbles:true,composed:true,detail:{plan:this.plan,result:this.result}}));
   });
  }
  this.#render();
 }
 get plan(){return {...this.#settings};}
 set plan(next){
  if(!next||!Object.keys(ranges).every(key=>Number.isFinite(next[key])))return;
  this.#settings=Object.fromEntries(Object.keys(ranges).map(key=>[key,fit(key,next[key])]));this.#render();
 }
 get result(){
  const {frames,exposure,gap}=this.#settings;
  const integration=tenth(frames*exposure),overhead=tenth((frames-1)*gap);
  return {integration,overhead,total:tenth(integration+overhead)};
 }
 #render(){
  const {integration,overhead,total}=this.result,w=570*integration/total;
  this.#inputs.forEach(field=>{field.value=String(this.#settings[field.name]);});
  this.#lit.setAttribute("width",String(w));this.#idle.setAttribute("x",String(75+w));this.#idle.setAttribute("width",String(570-w));this.#bar.style.setProperty("--boundary",(75+w)+"px");
  this.#integration.textContent=time(integration);this.#overhead.textContent=time(overhead);this.#wall.textContent=time(total);
  this.#caption.value=`${this.#settings.frames-1} gap${this.#settings.frames===2?"":"s"} between frames; no gap after the final frame.`;
 }
}
if(!customElements.get(tag))customElements.define(tag,ExposureLedger);
