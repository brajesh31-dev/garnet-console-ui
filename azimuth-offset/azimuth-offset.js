const tag="garnet-azimuth-offset";
const wrap=n=>((Math.round((n%360)*10)%3600+3600)%3600)/10;
const signed=(a,b)=>{
 let delta=(Math.round((b-a)*10)+5400)%3600-1800;
 if(delta===-1800)delta=1800;
 return delta/10;
};
const mid=360,ratio=1.48;
const marks=Array.from({length:37},(_,i)=>{
 const x=mid+((i-18)*10)*ratio;
 return `<path d="M${x} 103v${i%3===0?16:9}M${x} 151v${i%3===0?12:7}" opacity="${i%3===0?.9:.34}"/>`;
}).join("");
const comb=Array.from({length:22},(_,i)=>`<path d="M${119+i*23} 75l7-5M${119+i*23} 177l7 5"/>`).join("");
export class AzimuthOffset extends HTMLElement{
 #bearings={from:352.5,to:17.5};#fields;#result;#needle;#accent;#signal;#panel;
 #reduce=matchMedia("(prefers-reduced-motion: reduce)");
 constructor(){
  super();
  const root=this.attachShadow({mode:"open"});
  root.innerHTML=`<style>
   :host{display:block;min-width:0;color:#f4e4cd;font:15px/1.46 system-ui,sans-serif}
   section{border:1px solid #99766b;background:linear-gradient(145deg,#473a40,#322831);border-radius:.85rem;overflow:hidden;box-shadow:0 .95rem 1.9rem #39232822}
   .art{padding:.4rem .58rem 0;background:#30242b}.art svg{display:block;width:100%;height:auto;max-height:275px;margin:auto}
   .needle{transform:translateX(var(--angle-x,360px));transition:transform 410ms cubic-bezier(.22,.73,.28,1)}
   .left-tint,.right-tint{opacity:.36;transition:opacity 220ms 135ms}[data-dir=left] .left-tint,[data-dir=right] .right-tint{opacity:.92}
   .body{padding:.75rem clamp(.7rem,4vw,1.22rem) .95rem}.heading{display:flex;justify-content:space-between;gap:.3rem 1rem;align-items:baseline;flex-wrap:wrap}
   h2{font:600 1.25rem Georgia,serif;margin:0}output{color:#f0cc9c;font:700 clamp(.82rem,3vw,1.02rem) ui-monospace,monospace}
   .controls{display:grid;grid-template-columns:1fr 1fr auto;gap:.45rem .65rem;align-items:end;margin-top:.72rem}
   label{font-size:.82rem;font-weight:720}
   :is(input,button){box-sizing:border-box;min-height:44px;min-width:0;padding:.32rem .6rem;color:#ffeacb;background:#4c353d;border:1px solid #ad806a;border-radius:.39rem;font:inherit}
   input{display:block;width:100%;margin-top:.15rem}
   :is(input,button):focus-visible{outline:2px solid #ffe1af;outline-offset:3px}
   button{font-weight:700;cursor:pointer}.note{margin:.55rem 0 .1rem;color:#e2c5af;font-size:.8rem}
   @media(max-width:380px){.controls{grid-template-columns:1fr 1fr}.controls button{grid-column:1/-1;justify-self:start}}
   @media(prefers-reduced-motion:reduce){.needle,.left-tint,.right-tint{transition:none}}
  </style><section data-dir="none"><div class="art"><svg viewBox="0 0 720 235" aria-hidden="true"><defs>
   <linearGradient id="case" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#776458"/><stop offset=".5" stop-color="#4f4146"/><stop offset="1" stop-color="#3a3439"/></linearGradient>
   <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#cfab86"/><stop offset=".51" stop-color="#84665d"/><stop offset="1" stop-color="#5c4e56"/></linearGradient>
   <linearGradient id="garnet" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#a45e64"/><stop offset="1" stop-color="#5d405d"/></linearGradient>
   <linearGradient id="iris" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#94757e"/><stop offset="1" stop-color="#d29a7c"/></linearGradient>
  </defs>
  <path d="M63 35H657L679 58V179L655 202H64L40 180V59Z" fill="#292731" stroke="#a78874" stroke-width="1.3"/>
  <path d="M68 42H652L671 61V175L651 195H68L47 176V62Z" fill="url(#case)" stroke="#cfaa8a" stroke-opacity=".67"/>
  <path d="M84 70H636L647 82V171L637 182H83L72 170V81Z" fill="#37313b" stroke="#d7ac81" stroke-opacity=".66"/>
  <path d="M87 89H632L639 97V158L631 165H88L81 158V98Z" fill="url(#steel)" stroke="#e5c098" stroke-opacity=".72"/>
  <path d="M89 122H360V146H89Z" fill="url(#garnet)" class="left-tint"/><path d="M360 122H631V146H360Z" fill="url(#iris)" class="right-tint"/>
  <g stroke="#f2d0a4" stroke-width="1.14">${marks}</g>
  <g stroke="#d8b68c" stroke-opacity=".38" stroke-width=".6">${comb}</g>
  <path d="M94 133H626" stroke="#f5d0a4" stroke-opacity=".63"/><path class="accent" d="" stroke="#ffe4b3" stroke-width="2.6"/>
  <g class="needle"><path d="M-10 92H10L15 98V143L10 151H-10L-15 145V98Z" fill="#482b3b" stroke="#f6ca9c" stroke-width="1.45"/><path d="M0 104V139" stroke="#ffe7b8" stroke-width="1.6"/><circle class="signal" cy="133" r="8" opacity="0" fill="none" stroke="#ffdeb0" stroke-width="1.9"/></g>
  <g fill="#f3cfaa" font-family="monospace" font-size="9" letter-spacing=".7"><text x="91" y="62">COUNTERCLOCKWISE</text><text x="631" y="62" text-anchor="end">CLOCKWISE</text><text x="93" y="117">−180</text><text x="626" y="117" text-anchor="end">180</text><text x="360" y="190" text-anchor="middle">0° / SHORTEST TURN</text></g>
  <g fill="#302730" stroke="#bf977f"><circle cx="63" cy="67" r="3.7"/><circle cx="658" cy="67" r="3.7"/><circle cx="63" cy="171" r="3.7"/><circle cx="658" cy="171" r="3.7"/></g>
  <text x="360" y="215" text-anchor="middle" font-family="monospace" font-size="8.8" fill="#dfb99b" letter-spacing="1.67">RELATIVE BEARING / MICROMETER RAIL</text></svg></div>
  <div class="body"><div class="heading"><h2>Azimuth Offset</h2><output role="status"></output></div>
  <div class="controls"><label>From (degrees)<input type="number" step=".1" min="0" max="359.9" name="from"></label>
  <label>To (degrees)<input type="number" step=".1" min="0" max="359.9" name="to"></label><button type="button">Swap</button></div>
  <p class="note">Headings wrap around 360°. At exactly 180°, the instrument chooses clockwise.</p>
  </div></section>`;
  this.#panel=root.querySelector("section");this.#fields=[...root.querySelectorAll("input")];
  this.#result=root.querySelector("output");this.#needle=root.querySelector(".needle");this.#accent=root.querySelector(".accent");this.#signal=root.querySelector(".signal");
  for(const field of this.#fields)field.addEventListener("change",()=>{
   const n=field.valueAsNumber;
   if(Number.isFinite(n))this.#act({...this.bearings,[field.name]:n});else this.#render();
  });
  root.querySelector("button").addEventListener("click",()=>this.#act({from:this.#bearings.to,to:this.#bearings.from}));
  this.#render();
 }
 get bearings(){return {...this.#bearings};}
 set bearings(pair){
  if(!pair||!Number.isFinite(pair.from)||!Number.isFinite(pair.to))return;
  this.#bearings={from:wrap(pair.from),to:wrap(pair.to)};
  this.#render();
 }
 get offset(){return signed(this.#bearings.from,this.#bearings.to);}
 #act(pair){
  const prev=this.bearings;
  this.bearings=pair;
  if(prev.from===this.#bearings.from&&prev.to===this.#bearings.to)return;
  if(!this.#reduce.matches){
   this.#signal.getAnimations().forEach(a=>a.cancel());
   this.#signal.animate([{opacity:.55,r:"8px"},{opacity:0,r:"13px"}],{duration:355,delay:235,easing:"ease-out"});
  }
  this.dispatchEvent(new CustomEvent("garnet-azimuthchange",{detail:{bearings:this.bearings,offset:this.offset},bubbles:true,composed:true}));
 }
 #render(){
  const difference=this.offset,x=mid+difference*ratio;
  this.#panel.dataset.dir=difference<0?"left":difference>0?"right":"none";
  this.#needle.style.setProperty("--angle-x",x+"px");
  this.#accent.setAttribute("d",`M${mid} 133H${x}`);
  this.#result.value=difference===0?"0.0° · No turn":`${Math.abs(difference).toFixed(1)}° · ${difference<0?"Counterclockwise":"Clockwise"}`;
  this.#fields.forEach(field=>{field.value=String(this.#bearings[field.name]);});
 }
}
if(!customElements.get(tag))customElements.define(tag,AzimuthOffset);
