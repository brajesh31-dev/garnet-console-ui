import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import assert from 'node:assert/strict';

const root=resolve('.');
const browser=process.env.CHROME_PATH||process.env.CHROMIUM_BIN||'chromium';
const profile=await mkdtemp(join(tmpdir(),'garnet-browser-'));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const server=createServer(async(req,res)=>{
  try{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const file=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
    if(!file.startsWith(root+sep))return res.writeHead(403).end();
    const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'};
    const bytes=await readFile(file);
    res.writeHead(200,{'Content-Type':types[file.split('.').at(-1)]||'text/plain'}).end(bytes);
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const chrome=spawn(browser,['--no-sandbox','--headless','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
let stderr='',launchError,ws;
chrome.stderr.on('data',data=>{stderr=(stderr+data).slice(-4000);});
chrome.on('error',error=>{launchError=error;});
try{
  let port;
  for(let i=0;i<300 && !port;i++){
    if(launchError)throw launchError;
    if(chrome.exitCode!==null)throw Error('Chromium exited: '+stderr);
    await delay(100);
    port=(await readFile(join(profile,'DevToolsActivePort'),'utf8').catch(()=>'' )).split('\n')[0];
  }
  assert(port,'Chromium did not start: '+stderr);
  const [tab]=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,fail)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',fail,{once:true});});
  let id=0;const queue=new Map(),exceptions=[];
  ws.addEventListener('message',event=>{
    const data=JSON.parse(event.data),slot=queue.get(data.id);
    if(data.method==='Runtime.exceptionThrown')exceptions.push(data.params.exceptionDetails.text);
    if(!slot)return;
    queue.delete(data.id);
    if(data.error)slot.reject(new Error(data.error.message));else slot.resolve(data.result);
  });
  const cdp=(method,params={})=>new Promise((resolve,reject)=>{
    queue.set(++id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));
  });
  const run=async expression=>{
    const r=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  };
  const open=async path=>{
    await cdp('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+path});
    for(let i=0;i<100;i++){
      await delay(40);
      if(await run('location.pathname==='+JSON.stringify(path)+'&&document.readyState==="complete"'))return;
    }
    throw Error('Page never loaded: '+path);
  };
  await cdp('Runtime.enable');await open('/');
  assert.equal(await run("!!document.querySelector('garnet-target-reel')?.shadowRoot"),true);
  await open('/target-reel/');
  await cdp('Page.bringToFront');await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});
  const setup=`window.reel=document.querySelector('garnet-target-reel');window.root=reel.shadowRoot;
    window.chart=root.querySelector('svg');window.next=root.querySelector('.next');window.back=root.querySelector('.back');
    window.catalogue=root.querySelector('#catalogue');window.digits=root.querySelector('#precision');
    window.events=[];for(const type of ['garnet-preview','garnet-cancel','garnet-target'])reel.addEventListener(type,e=>events.push([type,e.detail.id,e.bubbles,e.composed]));
    window.pos=id=>{const t=[...root.querySelectorAll('.target-dot')].find(n=>n.dataset.id===id);
      const m=t.getScreenCTM();return [m.e,m.f];
    };
    window.drawn=()=>[root.querySelector('h2').textContent,root.querySelector('.ra').textContent,root.querySelector('.dec').textContent];
    window.scrollChart=()=>chart.scrollIntoView({block:'center'});
  `;
  await run(setup);
  assert.deepEqual(await run('drawn()'),['Vellum Field','2.51 h','+43.82 °']);
  const key=async(key,code,id)=>{
    for(const type of ['rawKeyDown','keyUp'])await cdp('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode:id});
  };
  await run('next.focus()');await key(' ','Space',32);
  assert.equal(await run('reel.target'),'meridian');
  assert.equal(await run('root.activeElement===next'),true);
  assert.deepEqual(await run('events'),[['garnet-target','meridian',true,true]]);
  await run('catalogue.focus()');await key('End','End',35);await key('Enter','Enter',13);
  assert.equal(await run('reel.target'),'halo');
  assert.deepEqual(await run('events.at(-1)'),['garnet-target','halo',true,true]);
  await run('digits.focus()');await key('End','End',35);await key('Enter','Enter',13);
  assert.equal(await run('reel.precision'),3);
  assert.deepEqual(await run('drawn()'),['Halo Spur','22.123 h','−55.542 °']);
  assert.equal(await run('(window.copy=reel.selected,copy.ra=0,reel.selected.ra)'),22.123);
  await run("reel.target='vellum';events.length=0;scrollChart()");
  const mouse=async(type,[x,y],buttons)=>cdp('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'?'none':'left',buttons,clickCount:1});
  await mouse('mousePressed',await run('pos("reed")'),1);
  assert.equal(await run('reel.target'),'vellum');
  assert.equal(await run('drawn()[0]'),'Reed Arc');
  assert.deepEqual(await run('events'),[['garnet-preview','reed',true,true]]);
  await mouse('mouseMoved',await run('pos("lace")'),1);
  await run('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  assert.equal(await run('drawn()[0]'),'Lace Meridian');
  await mouse('mouseReleased',await run('pos("lace")'),0);
  assert.equal(await run('reel.target'),'lace');
  assert.deepEqual(await run('events'),[['garnet-preview','reed',true,true],['garnet-preview','lace',true,true],['garnet-target','lace',true,true]]);
  assert.equal(await run('root.querySelector(".lock").getAnimations().length'),1);
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await open('/target-reel/');await run(setup);await run('scrollChart()');
  const touch=async(type,id)=>{
    const [x,y]=id===undefined?[]:await run('pos('+JSON.stringify(id)+')');
    await cdp('Input.dispatchTouchEvent',{type,touchPoints:id===undefined?[]:[{x,y,id:0}]});
  };
  await touch('touchStart','reed');
  assert.equal(await run('drawn()[0]'),'Reed Arc');assert.equal(await run('reel.target'),'vellum');
  await touch('touchCancel');
  assert.deepEqual(await run('drawn()'),['Vellum Field','2.51 h','+43.82 °']);
  assert.deepEqual(await run('events'),[['garnet-preview','reed',true,true],['garnet-cancel','vellum',true,true]]);
  await run('events.length=0');await touch('touchStart','halo');await touch('touchEnd');
  assert.deepEqual(await run('events'),[['garnet-preview','halo',true,true],['garnet-target','halo',true,true]]);
  assert.equal(await run('reel.target'),'halo');
  assert.equal(await run('root.getAnimations().length'),0);
  assert.equal(await run('document.documentElement.scrollWidth<=innerWidth'),true);
  if(process.env.SCREENSHOT){
    const {data}=await cdp('Page.captureScreenshot',{format:'png'});
    await import('node:fs/promises').then(fs=>fs.writeFile(process.env.SCREENSHOT,Buffer.from(data,'base64')));
  }
  await run(`window.source=[{id:'wrap',label:'Wrap target',ra:23.9999,dec:-.0003}];
    reel.targets=source;source[0].ra=3;reel.precision=3;`);
  assert.deepEqual(await run('drawn()'),['Wrap target','0.000 h','+0.000 °']);
  assert.equal(await run('reel.selected.ra'),23.9999);
  assert.equal(await run('events.length'),2);
  assert.deepEqual(exceptions,[]);
  console.log('Verified live gallery, isolated target lookup, native precision, immutable coordinates, keyboard, desktop preview/commit, touch cancel and commit, reduced motion.');
}finally{
  ws?.close();
  if(chrome.exitCode===null)chrome.kill();
  server.close();
  await delay(180);
  await rm(profile,{recursive:true,force:true,maxRetries:3});
}
