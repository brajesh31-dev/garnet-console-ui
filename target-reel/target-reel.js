const tag="garnet-target-reel";
const initial=[
 {id:"vellum",label:"Vellum Field",ra:2.514,dec:43.82,note:"Northern rehearsal point"},
 {id:"meridian",label:"Meridian Fold",ra:7.826,dec:10.32,note:"Low sweep rehearsal"},
 {id:"reed",label:"Reed Arc",ra:12.398,dec:-29.12,note:"Southern rehearsal point"},
 {id:"lace",label:"Lace Meridian",ra:17.644,dec:19.635,note:"Crossing mark"},
 {id:"halo",label:"Halo Spur",ra:22.123,dec:-55.542,note:"Outer sweep rehearsal"}
];
const origin=[192,190], radius=117;
const coordinate=(angle,r)=>[origin[0]+Math.sin(angle)*r,origin[1]-Math.cos(angle)*r];
const chart=t=>coordinate(t.ra*Math.PI/12,radius*(90-t.dec)/180);
const ticks=Array.from({length:96},(_,i)=>{
 const a=i*Math.PI/48,[x,y]=coordinate(a,135),[u,v]=coordinate(a,i%8===0?145:i%4===0?142:139);
 return `<path d="M${x} ${y}L${u} ${v}" opacity="${i%4===0?.82:.35}"/>`;
}).join("");
const bearings=Array.from({length:8},(_,i)=>{
 const a=i*Math.PI/4,[x,y]=coordinate(a,9),[u,v]=coordinate(a,117);
 return `<path d="M${x} ${y}L${u} ${v}"/>`;
}).join("");
const flakes=Array.from({length:54},(_,i)=>{
 const a=i*2.39996,r=10+(i*29)%103,[x,y]=coordinate(a,r);
 return `<circle cx="${x}" cy="${y}" r="${i%8===0?1.14:.53}" opacity="${i%6===0?.69:.26}"/>`;
}).join("");
const node=(type,props)=>{
 const n=document.createElementNS("http://www.w3.org/2000/svg",type);
 for(const [key,val] of Object.entries(props))n.setAttribute(key,String(val));
 return n;
};
const copy=t=>({...t});

export class TargetReel extends HTMLElement{
 static observedAttributes=["target","precision"];
 #targets=initial.map(copy);#selected=initial[0].id;#precision=2;#draft=null;#drag=null;#reflecting=false;
 #panel;#map;#markers;#reticle;#lock;#select;#digits;#ra;#dec;#note;#name;#announce;#back;#next;
 #reduce=matchMedia("(prefers-reduced-motion: reduce)");
 constructor(){
  super();
  const root=this.attachShadow({mode:"open"});
  root.innerHTML=`<style>
    :host{display:block;min-width:0;color:#f3e4ce;font:15px/1.45 system-ui,sans-serif}
    section{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);overflow:hidden;border-radius:.9rem;border:1px solid #a37169;background:linear-gradient(140deg,#3a262b,#241d27);box-shadow:0 1.2rem 2.6rem #36182338;align-items:stretch}
    .dial{display:grid;place-items:center;padding:.45rem;background:radial-gradient(ellipse at 38% 28%,#683238,#361f2a);border-right:1px solid #744a49}
    svg{display:block;width:100%;height:auto;max-width:455px}
    .target-chart{touch-action:none;cursor:crosshair;user-select:none}
    .target-chart.active{cursor:grabbing}
    .target-dot .ruby{fill:#c49172;stroke:#efc88d;stroke-opacity:.73}
    .target-dot .orbit{opacity:0;transition:opacity 175ms;fill:none;stroke:#ffdfad}
    .target-dot[aria-current=true] .orbit{opacity:.78}.target-dot[aria-current=true] .ruby{fill:#ffcc8f}
    .reticle{transform:translate(var(--x,192px),var(--y,190px));transition:transform 260ms cubic-bezier(.19,.72,.25,1);pointer-events:none}
    [data-preview] .reticle{transition-duration:105ms}
    .iris{transform-box:fill-box;transform-origin:center;transition:transform 180ms cubic-bezier(.2,1.1,.36,1),opacity 180ms}
    [data-preview] .iris{transform:scale(1.28);opacity:.72}
    .values{padding:1rem clamp(.85rem,4vw,1.35rem);align-self:center}
    h2{font:600 1.5rem Georgia,serif;margin:.12rem 0 .4rem}
    .status{font:700 .69rem/1.4 ui-monospace,monospace;letter-spacing:.075em;color:#e7ad83}
    .readings{margin:.46rem 0 .68rem;border-block:1px solid #916359;display:grid;grid-template-columns:1fr 1fr;gap:.63rem;padding:.5rem 0}
    .readings dt{font-size:.74rem;color:#f2ccad}.readings dd{margin:.1rem 0;font:650 clamp(1.05rem,4vw,1.45rem) ui-monospace,monospace;letter-spacing:-.05em;white-space:nowrap}
    .note{color:#e9c9ad;margin:.3rem 0 .5rem;overflow-wrap:anywhere}
    .form{display:grid;gap:.35rem .6rem;grid-template-columns:1fr 1fr}
    label{font-size:.78rem;font-weight:730}.catalogue{grid-column:1/-1}.tools{margin-top:.44rem;display:flex;flex-wrap:wrap;gap:.46rem}
    select,button{min-height:44px;color:#ffebc8;background:#523239;border:1px solid #ab7966;border-radius:.39rem;padding:.35rem .55rem;font:650 .9rem system-ui,sans-serif;max-width:100%}
    select{width:100%;margin:.16rem 0 .32rem}button:disabled{opacity:.58}
    select:focus-visible,button:focus-visible{outline:2px solid #ffe6ae;outline-offset:3px}
    .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    @media(max-width:620px){section{grid-template-columns:1fr}.dial{border-right:0;border-bottom:1px solid #895950}.dial svg{max-width:390px}}
    @media(prefers-reduced-motion:reduce){.target-dot .orbit,.reticle,.iris{transition:none!important}}
  </style><section><div class="dial"><svg class="target-chart" viewBox="0 0 384 386" aria-hidden="true"><defs>
   <radialGradient id="glass" cx=".43" cy=".37" r=".71"><stop stop-color="#523044"/><stop offset=".56" stop-color="#342c41"/><stop offset="1" stop-color="#252332"/></radialGradient>
   <linearGradient id="lacquer" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9b5748"/><stop offset=".35" stop-color="#613543"/><stop offset=".61" stop-color="#4a2a37"/><stop offset="1" stop-color="#301e28"/></linearGradient>
   <linearGradient id="gold" x1="0" y1="0" x2="1" y2=".9"><stop stop-color="#efc59a"/><stop offset=".25" stop-color="#bd825e"/><stop offset=".62" stop-color="#715046"/><stop offset="1" stop-color="#d4a275"/></linearGradient>
   <linearGradient id="shine" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe6ba" stop-opacity=".19"/><stop offset=".44" stop-color="#f5c19b" stop-opacity=".035"/><stop offset="1" stop-color="#09030d" stop-opacity=".38"/></linearGradient>
  </defs>
  <path d="M65 23H319L356 58V327L321 361H63L28 327V58Z" fill="#35222c" stroke="#e3aa81" stroke-opacity=".66" stroke-width="1.5"/>
  <path d="M68 29H316L350 61V324L318 354H66L34 324V61Z" fill="url(#lacquer)" stroke="#bc8466" stroke-opacity=".69"/>
  <path d="M78 35H307L343 68V319L310 347H76L41 318V68Z" fill="none" stroke="#e6b690" stroke-opacity=".53" stroke-width=".9"/>
  <circle cx="192" cy="190" r="156" fill="#38232e" stroke="#251722" stroke-width="10"/>
  <circle cx="192" cy="190" r="150" fill="url(#gold)" stroke="#d7a77e" stroke-width="1.7"/>
  <circle cx="192" cy="190" r="147" fill="#4c303b" stroke="#ecd2a6" stroke-opacity=".62"/>
  <g fill="none" stroke="#ebc59a" stroke-width="1">${ticks}</g>
  <circle cx="192" cy="190" r="129" fill="#231c2a" stroke="#2a202c" stroke-width="4"/>
  <circle cx="192" cy="190" r="124" fill="url(#glass)" stroke="#a88477" stroke-width="1.15"/>
  <g fill="none" stroke="#d8af90" stroke-opacity=".3">${bearings}<circle cx="192" cy="190" r="29.25"/><circle cx="192" cy="190" r="58.5"/><circle cx="192" cy="190" r="87.75"/><circle cx="192" cy="190" r="117"/></g>
  <g fill="#f5ce9e">${flakes}</g>
  <path d="M115 104Q153 74 191 75Q249 76 271 113Q209 89 115 104Z" fill="url(#shine)"/>
  <g fill="#f2cfaa" text-anchor="middle" dominant-baseline="central" font-family="monospace" font-size="9"><text x="192" y="57">00h</text><text x="324" y="190">06h</text><text x="192" y="323">12h</text><text x="61" y="190">18h</text></g>
  <g class="marks"></g>
  <g class="reticle"><g class="iris" fill="none" stroke="#ffe3af" stroke-width="1.45"><path d="M-13 -6V-13H-6M6-13H13V-6M13 6V13H6M-6 13H-13V6"/><circle class="lock" r="14" opacity="0" stroke-width="2.2"/></g></g>
  <g fill="url(#gold)" stroke="#392630" stroke-width="1"><circle cx="52" cy="69" r="4.4"/><circle cx="332" cy="69" r="4.4"/><circle cx="52" cy="316" r="4.4"/><circle cx="332" cy="316" r="4.4"/></g>
  <text x="192" y="374" fill="#ebc39c" font-family="monospace" font-size="8.5" text-anchor="middle" letter-spacing="1.6">CATALOGUE REEL / NORTH PROJECTION</text>
  </svg></div><div class="values">
  <span class="status">SELECTED TARGET</span><h2></h2><p class="note"></p>
  <dl class="readings"><div><dt>Right ascension</dt><dd class="ra"></dd></div><div><dt>Declination</dt><dd class="dec"></dd></div></dl>
  <div class="form"><label class="catalogue" for="catalogue">Target<select id="catalogue"></select></label>
  <label for="precision">Readout precision<select id="precision"><option value="0">0 decimals</option><option value="1">1 decimal</option><option value="2">2 decimals</option><option value="3">3 decimals</option></select></label></div>
  <div class="tools"><button class="back" type="button">Previous</button><button class="next" type="button">Next</button></div>
  <span class="sr" role="status"></span></div></section>`;
  this.#panel=root.querySelector("section");this.#map=root.querySelector("svg");this.#markers=root.querySelector(".marks");
  this.#reticle=root.querySelector(".reticle");this.#lock=root.querySelector(".lock");
  this.#select=root.querySelector("#catalogue");this.#digits=root.querySelector("#precision");this.#ra=root.querySelector(".ra");this.#dec=root.querySelector(".dec");
  this.#name=root.querySelector("h2");this.#note=root.querySelector(".note");this.#announce=root.querySelector('[role="status"]');
  this.#back=root.querySelector(".back");this.#next=root.querySelector(".next");
  this.#back.addEventListener("click",()=>this.#step(-1));this.#next.addEventListener("click",()=>this.#step(1));
  this.#select.addEventListener("change",()=>this.#commit(this.#select.value));
  this.#digits.addEventListener("change",()=>{this.precision=+this.#digits.value;});
  this.#map.addEventListener("pointerdown",event=>this.#start(event));
  this.#map.addEventListener("pointermove",event=>this.#move(event));
  this.#map.addEventListener("pointerup",event=>this.#finish(event,false));
  this.#map.addEventListener("pointercancel",event=>this.#finish(event,true));
  this.#map.addEventListener("lostpointercapture",event=>this.#finish(event,true));
  this.#build();this.#render();
 }
 connectedCallback(){this.#readAttributes();}
 disconnectedCallback(){if(this.#drag!==null)this.#finish({pointerId:this.#drag},true);}
 attributeChangedCallback(){if(this.isConnected&&!this.#reflecting)this.#readAttributes();}
 get targets(){return this.#targets.map(copy);}
 set targets(raw){
  if(!Array.isArray(raw))return;
  const seen=new Set(),list=[];
  for(const t of raw){
   if(!t||typeof t.id!=="string"||!t.id||typeof t.label!=="string"||!t.label||seen.has(t.id)||!Number.isFinite(t.ra)||t.ra<0||t.ra>=24||!Number.isFinite(t.dec)||Math.abs(t.dec)>90)continue;
   seen.add(t.id);list.push({id:t.id,label:t.label,ra:t.ra,dec:t.dec,note:String(t.note??"")});
   if(list.length===15)break;
  }
  if(!list.length)return;
  this.#targets=list;this.#draft=null;if(!seen.has(this.target))this.#selected=list[0].id;
  this.#reflect();this.#build();this.#render();
 }
 get target(){return this.#selected;}
 set target(id){if(this.#targets.some(t=>t.id===id)){this.#selected=id;this.#draft=null;this.#reflect();this.#render();}}
 get precision(){return this.#precision;}
 set precision(raw){
  if(Number.isFinite(raw)){this.#precision=Math.min(3,Math.max(0,Math.round(raw)));this.#reflect();this.#render();}
 }
 get selected(){return copy(this.#find(this.target));}
 #find(id){return this.#targets.find(t=>t.id===id)??this.#targets[0];}
 #readAttributes(){
  const target=this.getAttribute("target"),precision=Number(this.getAttribute("precision")??this.precision);
  if(this.#targets.some(t=>t.id===target))this.#selected=target;
  if(Number.isFinite(precision))this.#precision=Math.min(3,Math.max(0,Math.round(precision)));
  this.#reflect();this.#render();
 }
 #reflect(){
  this.#reflecting=true;this.setAttribute("target",this.target);this.setAttribute("precision",String(this.precision));this.#reflecting=false;
 }
 #build(){
  this.#select.replaceChildren(...this.#targets.map(t=>{const option=document.createElement("option");option.value=t.id;option.textContent=t.label;return option;}));
  this.#markers.replaceChildren(...this.#targets.map(t=>{
   const [x,y]=chart(t),mark=node("g",{class:"target-dot",transform:`translate(${x} ${y})`});
   mark.dataset.id=t.id;
   mark.append(node("circle",{class:"orbit",r:7.8}),node("path",{class:"ruby",d:"M0-3.7L3.7 0L0 3.7L-3.7 0Z"}));
   return mark;
  }));
 }
 #step(dir){const i=this.#targets.findIndex(t=>t.id===this.target);const next=this.#targets[i+dir];if(next)this.#commit(next.id);}
 #start(event){
  if(this.#drag!==null||event.button!==0||!event.isPrimary)return;
  this.#drag=event.pointerId;this.#map.classList.add("active");
  this.#map.setPointerCapture(event.pointerId);event.preventDefault();
  this.#move(event);
 }
 #move(event){
  if(event.pointerId!==this.#drag)return;
  const matrix=this.#map.getScreenCTM();if(!matrix)return;
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
  let best=Infinity,next=null;
  for(const t of this.#targets){
   const [x,y]=chart(t),near=(x-p.x)**2+(y-p.y)**2;
   if(near<best){best=near;next=t;}
  }
  if(next&&this.#draft!==next.id){
   const hadPreview=this.#draft!==null;
   this.#draft=next.id;this.#render();
   if(hadPreview||next.id!==this.target)this.#emit("garnet-preview",next);
  }
 }
 #finish(event,canceled){
  if(this.#drag!==event.pointerId)return;
  const draft=this.#draft;
  this.#drag=this.#draft=null;this.#map.classList.remove("active");
  if(canceled){this.#render();if(draft&&draft!==this.target)this.#emit("garnet-cancel",this.#find(this.target));}
  else if(draft)this.#commit(draft);else this.#render();
 }
 #commit(id){
  const previous=this.target;
  this.target=id;
  if(this.target===previous)return;
  if(!this.#reduce.matches){
   this.#lock.getAnimations().forEach(a=>a.cancel());
   this.#lock.animate([{r:"11px",opacity:.9},{r:"20px",opacity:0}],{duration:330,easing:"ease-out"});
  }
  const t=this.#find(id);this.#announce.textContent=`${t.label} selected.`;this.#emit("garnet-target",t);
 }
 #emit(type,target){this.dispatchEvent(new CustomEvent(type,{detail:copy(target),bubbles:true,composed:true}));}
 #render(){
  const t=this.#find(this.#draft??this.target),[x,y]=chart(t),unit=this.precision;
  this.#panel.toggleAttribute("data-preview",this.#draft!==null);
  this.#panel.querySelector(".status").textContent=this.#draft!==null?"PREVIEW · RELEASE TO SELECT":"SELECTED TARGET";
  this.#reticle.style.setProperty("--x",x+"px");this.#reticle.style.setProperty("--y",y+"px");
  this.#name.textContent=t.label;this.#note.textContent=t.note||"No note for this target.";
  const roundedRa=Math.round(t.ra*10**unit)/10**unit;
  this.#ra.textContent=(roundedRa%24).toFixed(unit)+" h";
  this.#dec.textContent=(t.dec<0&&Math.abs(t.dec)>=.5*10**-unit?"−":"+")+Math.abs(t.dec).toFixed(unit)+" °";
  this.#select.value=this.target;this.#digits.value=String(unit);
  const i=this.#targets.findIndex(target=>target.id===this.target);
  this.#back.disabled=i===0;this.#next.disabled=i===this.#targets.length-1;
  [...this.#markers.children].forEach(m=>m.setAttribute("aria-current",String(m.dataset.id===t.id)));
 }
}
if(!customElements.get(tag))customElements.define(tag,TargetReel);
