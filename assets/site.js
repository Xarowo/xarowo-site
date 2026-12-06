(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const page=document.body.dataset.page;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{return null}};
const BASE=()=>document.getElementById("mn")?.dataset.p||"../";
const jget=(u,k)=>fetch(u,{cache:"no-cache"}).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>(window.XW&&window.XW[k])||{});
const U=c=>BASE()+String(c||"assets/xarowo-mark.png").replace(/^\//,"");
const day=d=>{const x=new Date(d+"T12:00:00");return isNaN(x)?"":new Intl.DateTimeFormat("en",{year:"numeric",month:"long",day:"numeric"}).format(x)};
let pulse=0;
const PLAY='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';

$$("nav a[data-page]").forEach(a=>{if(a.dataset.page===page)a.setAttribute("aria-current","page")});
if(location.protocol==="file:")$$("a[href]").forEach(a=>{const h=a.getAttribute("href");if(h&&!/^(https?:|mailto:|#)/.test(h)&&h.endsWith("/"))a.setAttribute("href",h+"index.html")});

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1});
const reveal=r=>$$("[data-r]:not(.in)",r).forEach((el,i)=>{el.style.transitionDelay=Math.min(i%6,5)*60+"ms";io.observe(el)});
reveal();

if(!RM&&matchMedia("(hover:hover)").matches)$$(".btn").forEach(b=>{
  b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.28}px)`});
  b.addEventListener("pointerleave",()=>b.style.transform="");
});

async function releases(){
  const B=BASE();let names;
  try{const c=JSON.parse(sessionStorage.getItem("xr")||"null");if(c&&Date.now()-c.t<6e5)names=c.n}catch{}
  if(!names){
    if(location.protocol==="file:")names=[];
    else{
      try{const r=await fetch("https://api.github.com/repos/Xarowo/xarowo-site/contents/data/music");if(!r.ok)throw 0;names=(await r.json()).map(f=>f.name)}
      catch{try{names=await (await fetch(B+"data/music-manifest.json")).json()}catch{names=[]}}
      try{sessionStorage.setItem("xr",JSON.stringify({t:Date.now(),n:names}))}catch{}
    }
  }
  let all=(await Promise.all(names.filter(n=>n.endsWith(".json")).map(n=>fetch(B+"data/music/"+n).then(r=>r.json()).catch(()=>null)))).filter(r=>r&&r.title);
  if(!all.length&&window.XW?.releases)all=window.XW.releases.slice();
  return all.sort((a,b)=>(b.release_date||"").localeCompare(a.release_date||"")||a.title.localeCompare(b.title));
}

function tilt(el){
  if(RM||!matchMedia("(hover:hover)").matches)return;
  el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;el.style.setProperty("--ry",(x-.5)*16+"deg");el.style.setProperty("--rx",-(y-.5)*16+"deg");el.style.setProperty("--gx",x*100+"%");el.style.setProperty("--gy",y*100+"%")});
  el.addEventListener("pointerleave",()=>{el.style.setProperty("--rx","0deg");el.style.setProperty("--ry","0deg")});
}

function split(el,t){el.setAttribute("aria-label",t);el.innerHTML=[...t].map((c,i)=>`<span class="ch" aria-hidden="true" style="--i:${i}">${esc(c)}</span>`).join("")}

function dots(){
  const c=$("#dots");if(!c)return;
  const x=c.getContext("2d");let W,H,t=1,mx=-999,my=-999,sx=-999,sy=-999,on=true,rip=[];
  const size=()=>{const r=Math.min(devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;c.width=W*r;c.height=H*r;x.setTransform(r,0,0,r,0,0);draw()};
  function draw(){
    x.clearRect(0,0,W,H);sx+=(mx-sx)*.12;sy+=(my-sy)*.12;const gap=W<600?26:34;x.fillStyle="#fff";
    for(let y=gap/2;y<H;y+=gap)for(let xx=gap/2;xx<W;xx+=gap){
      const dx=xx-sx,dy=y-sy,d=Math.hypot(dx,dy)||1,f=Math.max(0,1-d/230);
      let s=1.1+.9*Math.sin(xx*.012+y*.009+t)+f*4.5;
      for(const r of rip){const q=Math.abs(Math.hypot(xx-r.x,y-r.y)-r.r);if(q<70)s+=(1-q/70)*r.a*5}
      x.globalAlpha=Math.min(.9,.12+s*.07);x.beginPath();x.arc(xx+dx/d*f*14,y+dy/d*f*14,Math.max(.6,s),0,6.283);x.fill();
    }
    rip=rip.filter(r=>(r.r+=7,r.a*=.972,r.a>.03));
  }
  addEventListener("resize",size);size();
  if(RM)return;
  const hero=c.parentElement,pos=e=>{const r=c.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top};
  hero.addEventListener("pointermove",pos);
  hero.addEventListener("pointerleave",()=>{mx=my=-999});
  hero.addEventListener("pointerdown",e=>{pos(e);rip.push({x:mx,y:my,r:0,a:1})});
  new IntersectionObserver(e=>on=e[0].isIntersecting).observe(hero);
  (function loop(){if(on&&!document.hidden){t+=.015;draw()}requestAnimationFrame(loop)})();
}

async function home(){
  dots();
  const [d,list]=await Promise.all([jget("../data/homepage.json","home"),releases()]);
  const h1=$("#hero-title");
  if(d.hero_title&&d.hero_title.trim()!==h1.getAttribute("aria-label"))split(h1,d.hero_title.trim());
  if(d.hero_subtitle)$("#hero-subtitle").textContent=d.hero_subtitle;
  about(list,d);
  if(!list.length)return;
  const belt=$("#belt"),items=list.map(r=>`<span>${esc(r.title)}</span>`).join("");
  belt.innerHTML=items+items;$(".belt").hidden=false;
  const target=d.timer_date?new Date(d.timer_date):null,valid=target&&!isNaN(target),future=!!valid&&target>new Date();
  const key=(d.timer_title||"").toLowerCase();
  const r=future?list.find(x=>x.title.toLowerCase()===key):list[0];
  const title=future?(d.timer_title||r?.title||""):r.title;
  const origin=future?target:(valid&&r.title.toLowerCase()===key?target:new Date((r.release_date||"")+"T00:00:00"));
  $("#rel-tag").textContent=future?(d.timer_tag||"Coming soon"):"Latest release";
  $("#rel-title").textContent=title;
  const grid=$("#rel-grid"),cv=$("#rel-cover"),link=r?.link||"#";
  if(r){cv.href=link;$("img",cv).src=U(r.cover);$("img",cv).alt=title+" cover art";tilt(cv)}else{cv.hidden=true;grid.classList.add("solo")}
  $("#rel-body").innerHTML=bodyHTML(r?.body);
  const btn=$("#rel-link");btn.href=link;btn.textContent=future?"Pre-save":"Listen now";if(!r)btn.hidden=true;
  if(r?.release_date&&!future)$("#rel-when").textContent="Released "+day(r.release_date);
  if(origin&&!isNaN(origin)){
    const cd=$("#cd"),chip=$("#chip");cd.hidden=false;$("#cd-l").hidden=false;chip.hidden=false;
    $("#cd-l").textContent=future?"Out in":"Out for";$("#chip-t").textContent=title+(future?" in":" out for");
    const tick=()=>{
      const diff=future?target-Date.now():Date.now()-origin,s=Math.max(0,Math.floor(diff/1e3)),v=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];
      $$("b",cd).forEach((b,i)=>{const n=String(v[i]).padStart(2,"0");if(b.textContent!==n){b.textContent=n;b.classList.remove("fl");void b.offsetWidth;b.classList.add("fl")}});
      $("#chip-c").textContent=`${v[0]}d ${String(v[1]).padStart(2,"0")}h ${String(v[2]).padStart(2,"0")}m ${String(v[3]).padStart(2,"0")}s`;
      if(future&&diff<=0){clearInterval(iv);setTimeout(()=>location.reload(),1500)}
    };
    const iv=setInterval(tick,1e3);tick();
  }
  $("#latest").hidden=false;
}

async function music(){
  const g=$("#grid"),n=$("#count"),q=$("#q"),list=await releases();
  if(!list.length){g.innerHTML='<p class="empty">Releases could not be loaded. Reload the page, or listen on <a href="https://open.spotify.com/artist/0T08LlrmaZesOsWD3VCrmw">Spotify</a>.</p>';n.textContent="";return}
  const draw=()=>{
    const s=q.value.trim().toLowerCase(),rows=list.filter(r=>r.title.toLowerCase().includes(s));
    n.textContent=rows.length+(rows.length===1?" release":" releases");
    g.innerHTML=rows.length?rows.map(r=>`<a class="card" data-r data-i="${list.indexOf(r)}" href="${esc(r.link||"#")}" target="_blank" rel="noopener noreferrer"><div class="cover"><img src="${esc(U(r.cover))}" alt="" width="600" height="600" loading="lazy"><span class="pl" aria-hidden="true">${PLAY}</span></div><h3>${esc(r.title)}</h3><p>${esc(day(r.release_date))}</p></a>`).join(""):`<p class="empty">No release matches “${esc(q.value)}”. Clear the search to see all ${list.length}.</p>`;
    reveal(g);
  };
  q.addEventListener("input",draw);draw();
  const d=$("#rd");
  g.addEventListener("click",e=>{const a=e.target.closest(".card");if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();const r=list[+a.dataset.i];
    $("#rd-i").src=U(r.cover);$("#rd-i").alt=r.title+" cover art";$("#rd-t").textContent=r.title;$("#rd-d").textContent=day(r.release_date);$("#rd-b").innerHTML=bodyHTML(r.body);$("#rd-l").href=r.link||"#";d.showModal()});
  $("#rd-x").addEventListener("click",()=>d.close());d.addEventListener("click",e=>{if(e.target===d)d.close()});
  if(!RM&&matchMedia("(hover:hover)").matches){
    g.addEventListener("pointermove",e=>{const c=e.target.closest(".card .cover");if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty("--ry",((e.clientX-r.left)/r.width-.5)*14+"deg");c.style.setProperty("--rx",-((e.clientY-r.top)/r.height-.5)*14+"deg")});
    g.addEventListener("pointerout",e=>{const c=e.target.closest(".card .cover");if(c&&!c.contains(e.relatedTarget)){c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg")}});
  }
}

async function bio(){
  const [d,list]=await Promise.all([jget("../data/biopage.json","bio"),releases()]);
  const links=Array.isArray(d.links)?d.links:[],r=list[0],ico='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  let n=0;const a=l=>`<a class="lk" style="--i:${n++}" href="${esc(l.url)}"${/^mailto:/i.test(l.url)?"":' target="_blank" rel="noopener noreferrer"'}><span>${esc(l.name)}</span>${ico}</a>`;
  const feat=r?`<a class="lk feat" style="--i:${n++}" href="${esc(r.link||"#")}" target="_blank" rel="noopener noreferrer"><img src="${esc(U(r.cover))}" alt="" width="64" height="64"><span><small>${(r.release_date||"")>new Date().toISOString().slice(0,10)?"Pre-save":"Latest release"}</small><b>${esc(r.title)}</b></span>${ico}</a>`:"";
  $("#lk").innerHTML=feat+[...new Set(links.map(l=>l.group||"More"))].map(g=>`<p class="lg">${esc(g)}</p>`+links.filter(l=>(l.group||"More")===g).map(a).join("")).join("");
}

async function contact(){
  const f=$("#cf");if(!f)return;
  const d=await jget("../data/contactpage.json","contact"),em=(d.email||"contact@xarowo.com").trim();
  if(d.title)sw($("#c-t"),d.title);if(d.description)$("#c-d").textContent=d.description;
  $$(".c-mail").forEach(a=>{a.href="mailto:"+em;if(a.classList.contains("mail"))a.textContent=em});
  f.addEventListener("submit",e=>{
    e.preventDefault();const x=new FormData(f);
    location.href=`mailto:${em}?subject=${encodeURIComponent("Xarowo inquiry: "+(x.get("subject")||"Collaboration"))}&body=${encodeURIComponent(`Name: ${x.get("name")}\nEmail: ${x.get("email")}\n\n${x.get("message")}`)}`;
    $("#cn").textContent="Your email app should open with the message ready to send. If nothing happens, write to "+em+".";
  });
}

async function legal(){
  const d=await jget("../data/legalpage.json","legal");
  $$("[data-l]").forEach(el=>{const v=(d[el.dataset.l]||"").trim();if(v){el.textContent=v;if(el.tagName==="A")el.href="mailto:"+v}});
}

function cookies(){
  const b=$("#ck");if(!b)return;
  const show=()=>{b.style.display="block";requestAnimationFrame(()=>b.classList.add("show"))};
  const done=v=>{ls("xarowo_privacy_consent",v);b.classList.remove("show");setTimeout(()=>b.style.display="none",600)};
  $("#ck-yes").addEventListener("click",()=>done("accepted"));$("#ck-no").addEventListener("click",()=>done("declined"));
  $$("[data-ck]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();show()}));
  if(!ls("xarowo_privacy_consent"))setTimeout(show,1500);
}

function bodyHTML(b){
  const l=String(b||"").replace(/\\/g,"").split("\n").map(s=>s.trim()).filter(Boolean);
  if(!l.length)return"";
  const strip=x=>x.replace(/^(\d+[.)]|[-*•])\s+/,"");
  if(l.length>1&&l.every(x=>x.length<=90))return `<ol class="tl">${l.map(x=>`<li>${esc(strip(x))}</li>`).join("")}</ol>`;
  return l.map(x=>`<p class="when">${esc(strip(x))}</p>`).join("");
}

const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);const el=e.target,n=+el.dataset.n;if(RM){el.textContent=n;return}
  const t0=performance.now();(function f(t){const p=Math.min((t-t0)/1400,1);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)}),{threshold:.6});

function about(list,d){
  if(d.about_title)sw($("#ab-title"),d.about_title);
  if(d.about_text)$("#ab-text").innerHTML=String(d.about_text).split("\n").filter(s=>s.trim()).map(p=>`<p>${esc(p.trim())}</p>`).join("");
  const g=(Array.isArray(d.genres)?d.genres:String(d.genres||"").split(",")).map(s=>String(s).trim()).filter(Boolean);
  if(g.length)$("#ab-chips").innerHTML=g.map(x=>`<span>${esc(x)}</span>`).join("");
  const last=list[0]?.release_date?new Intl.DateTimeFormat("en",{month:"short",year:"numeric"}).format(new Date(list[0].release_date+"T12:00:00")):"";
  const st=[["Releases",`<dd data-n="${list.length}">0</dd>`,list.length],["Genres",`<dd data-n="${$$("#ab-chips span").length}">0</dd>`,1],["Latest release",`<dd style="font-size:clamp(1.6rem,3.4vw,2.4rem)">${esc(last)}</dd>`,last]].filter(x=>x[2]);
  $("#stats").innerHTML=st.map(x=>`<div><dt>${x[0]}</dt>${x[1]}</div>`).join("");
  $$("[data-n]").forEach(el=>cio.observe(el));
}

function tools(){
  const gs=$$("#g-bpm,#g-bpm2"),g=$("#g-bpm"),B=()=>Math.min(300,Math.max(20,+g.value||120)),v=id=>+$("#"+id).value;
  const f=(n,d=2)=>{const s=(+n).toFixed(d);return s.includes(".")?s.replace(/\.?0+$/,""):s};
  const cp=(show,copy)=>`<button class="cp" type="button" data-cp="${esc(copy||show)}">${esc(show)}</button>`;
  const put=(id,t)=>{const e=$("#"+id);if(e.textContent!==t){e.textContent=t;e.classList.remove("fl");void e.offsetWidth;e.classList.add("fl")}};
  const toast=document.createElement("div");toast.className="toast";toast.setAttribute("role","status");document.body.append(toast);let tt;
  const say=t=>{toast.textContent=t;toast.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove("show"),1600)};
  document.addEventListener("click",e=>{const c=e.target.closest("[data-cp]");if(!c)return;const t=c.dataset.cp;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>say("Copied "+t),()=>say("Select and copy "+t))});
  const N=[[1,"1/1"],[2,"1/2"],[4,"1/4"],[8,"1/8"],[16,"1/16"],[32,"1/32"],[64,"1/64"]];
  const delay=()=>{const q=240000/B();
    $("#t-delay").innerHTML="<thead><tr><th>Note</th><th>Straight (ms)</th><th>Dotted (ms)</th><th>Triplet (ms)</th><th>LFO (Hz)</th></tr></thead><tbody>"+N.map(([n,l])=>{const s=q/n;return `<tr><th scope="row">${l}</th><td>${cp(f(s),f(s)+" ms")}</td><td>${cp(f(s*1.5),f(s*1.5)+" ms")}</td><td>${cp(f(s*2/3),f(s*2/3)+" ms")}</td><td>${cp(f(1000/s,3),f(1000/s,3)+" Hz")}</td></tr>`}).join("")+"</tbody>";
    const m=v("ms-in");put("ms-out",m>0?f(240000/(m*v("ms-note")))+" BPM":"—");
    $("#bm").textContent=`1/4 note = ${f(60000/B())} ms  ·  1/8 note = ${f(30000/B())} ms  ·  1 bar in 4/4 = ${f(240000/B()/1000,3)} s`};
  const CH=[["Tight room",.5],["Room",1],["Plate",2],["Hall",4],["Long hall",8]];
  const reverb=()=>{const beat=60000/B(),q=240000/B();
    $("#t-rev").innerHTML="<thead><tr><th>Size</th><th>Decay (s)</th><th>Length</th></tr></thead><tbody>"+CH.map(([n,b])=>`<tr><th scope="row">${n}</th><td>${cp(f(beat*b/1000),f(beat*b/1000)+" s")}</td><td>${f(b)} beat${b===1?"":"s"}</td></tr>`).join("")+"</tbody>";
    $("#pre").innerHTML=[128,64,32].map(n=>`<li><span>1/${n} note</span>${cp(f(q/n)+" ms")}</li>`).join("");
    const s=v("dec-s");put("dec-out",s>0?`${f(s*1000/beat)} beats = ${f(s*1000/beat/4)} bars`:"—")};
  const tm=ms=>{const s=ms/1000,m=Math.floor(s/60);return m+":"+(s-m*60).toFixed(2).padStart(5,"0")};
  const len=()=>{const bp=Math.max(1,v("bpb")||4),bar=bp*60000/B();
    put("len-out",tm(v("bars")*bar));put("sec-out",v("secs")>0?f(v("secs")*1000/bar)+" bars":"—");
    $("#t-len").innerHTML="<thead><tr><th>Bars</th><th>Time</th></tr></thead><tbody>"+[8,16,32,64].map(n=>`<tr><th scope="row">${n}</th><td>${cp(tm(n*bar))}</td></tr>`).join("")+"</tbody>"};
  const match=()=>{const a=v("ma"),b=v("mb2");if(!(a>0&&b>0)){put("mt-out","—");$("#mt-sub").textContent="";return}
    const p=(b/a-1)*100,s=12*Math.log2(b/a);put("mt-out",(p>=0?"+":"")+f(p)+"% tempo");
    $("#mt-sub").textContent=`Without key lock the pitch moves ${s>=0?"up":"down"} ${f(Math.abs(s))} semitones (${f(Math.abs(s)*100,0)} cents). Half or double time of ${f(a)}: ${f(a/2)} / ${f(a*2)} BPM.`};
  const NM=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
  const pitch=()=>{const a4=v("a4")||440,hz=v("hz");
    if(hz>0){const m=69+12*Math.log2(hz/a4),r=Math.round(m),c=Math.round((m-r)*100);put("hz-out",`${NM[((r%12)+12)%12]}${Math.floor(r/12)-1} ${c>=0?"+":""}${c} cents`)}else put("hz-out","—");
    const mi=(v("oct")+1)*12+v("nn");put("nn-out",f(a4*2**((mi-69)/12))+" Hz")};
  const KA=["G♯m / A♭m","D♯m / E♭m","A♯m / B♭m","Fm","Cm","Gm","Dm","Am","Em","Bm","F♯m / G♭m","C♯m / D♭m"],KB=["B","F♯ / G♭","D♭ / C♯","A♭ / G♯","E♭ / D♯","B♭ / A♯","F","C","G","D","A","E"];
  const nm=(n,l)=>(l==="A"?KA:KB)[n-1],wr=n=>((n-1+12)%12)+1;
  const cam=()=>{const k=$("#cam").value,n=+k.slice(0,-1),l=k.slice(-1),o=l==="A"?"B":"A";
    $("#cam-out").innerHTML=[["Same key",k,n,l],["Up a step",wr(n+1)+l,wr(n+1),l],["Down a step",wr(n-1)+l,wr(n-1),l],["Relative",n+o,n,o],["Energy boost",wr(n+2)+l,wr(n+2),l]].map(x=>`<span><b>${x[1]}</b>${esc(x[0])}: ${esc(nm(x[2],x[3]))}</span>`).join("")};
  const db=()=>{put("g1",f(10**(v("db1")/20),4)+"× amplitude");put("g2",f(10**(v("db1")/10),4)+"× power");const l=v("lin");put("g3",l>0?f(20*Math.log10(l),2)+" dB":"—")};
  const loud=()=>{const o=$("#plat").selectedOptions[0],t=+o.value,up=o.dataset.up==="1",cur=v("cl"),pk=v("cp2"),gn=t-cur;
    put("ld-out",gn<0?`Turned down ${f(-gn,1)} dB`:gn>0?(up?`Turned up ${f(gn,1)} dB`:"Left as it is (quieter than target)"):"Right on target");
    const np=pk+(gn<0||up?gn:0);$("#ld-sub").textContent=`Peak after playback gain: ${f(np,1)} dBTP. ${np>-1?"That is above the common −1 dBTP guideline, so a limiter or lower ceiling is wise.":"That stays under the common −1 dBTP guideline."}`};
  const size=()=>{const b=v("fm")*60*v("fsr")*(v("fbd")/8)*v("fch");put("fs-out",b>0?(b>=1e9?f(b/1e9)+" GB":f(b/1e6)+" MB"):"—")};
  const BD=[["Sub",20,60,"Sub"],["Bass",60,250,"Bass"],["Low mids",250,500,"LM"],["Mids",500,2e3,"Mid"],["Upper mids",2e3,4e3,"UM"],["Presence",4e3,8e3,"Pr"],["Air",8e3,2e4,"Air"]];
  const TX=["Felt more than heard: kick fundamentals and sub bass. Keep it mono and avoid stacking many sounds here.","The weight of the kick and bass. Most low-end clashes happen here.","Often called mud or boxiness. Small cuts here can clean up a crowded mix.","The body of vocals, synths and snares. Too much buildup can sound honky.","Attack and presence. The ear is very sensitive here, so too much sounds harsh.","Definition: hats, vocal clarity and sibilance.","Sparkle and openness. A gentle high shelf can add air."];
  $("#fb").innerHTML=BD.map((b,i)=>`<button type="button" style="--w:${Math.log10(b[2]/b[1])}" data-s="${b[3]}" data-i="${i}" aria-pressed="false"><span>${b[0]}</span></button>`).join("")+'<i class="mk" id="mk"></i>';
  const hz=()=>20*10**(3*v("fr")/1e3);let ac,os,gn;
  const freq=()=>{const h=hz(),i=BD.findIndex(b=>h<b[2]);const k=i<0?6:i;$("#mk").style.left=`calc(${v("fr")/10}% - 1px)`;
    $$("#fb button").forEach((b,x)=>{b.classList.toggle("on",x===k);b.setAttribute("aria-pressed",x===k)});
    const m=69+12*Math.log2(h/440),r=Math.round(m);put("fr-out",`${f(h,h<100?1:0)} Hz · ${NM[((r%12)+12)%12]}${Math.floor(r/12)-1}`);$("#fr-d").textContent=BD[k][0]+" ("+BD[k][1]+" Hz to "+(BD[k][2]>=1e3?BD[k][2]/1e3+" kHz":BD[k][2]+" Hz")+"): "+TX[k];
    if(os)os.frequency.setTargetAtTime(h,ac.currentTime,.03)};
  $("#fb").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=BD[+b.dataset.i];$("#fr").value=Math.log10(Math.sqrt(d[1]*d[2])/20)/3*1e3;freq()});
  const hb=$("#hear"),stopT=()=>{if(!os)return;const o=os;gn.gain.setTargetAtTime(0,ac.currentTime,.05);setTimeout(()=>o.stop(),300);os=null;hb.textContent="Hear it";hb.setAttribute("aria-pressed","false")};
  hb.addEventListener("click",()=>{if(os)return stopT();ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();os=ac.createOscillator();gn=ac.createGain();gn.gain.value=0;os.frequency.value=hz();os.connect(gn);gn.connect(ac.destination);os.start();gn.gain.setTargetAtTime(.04,ac.currentTime,.05);hb.textContent="Stop tone";hb.setAttribute("aria-pressed","true")});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stopT()});
  $("#cam").innerHTML=["A","B"].flatMap(l=>Array.from({length:12},(_,i)=>`<option value="${i+1}${l}"${i+1===8&&l==="A"?" selected":""}>${i+1}${l}  ${esc(nm(i+1,l))}</option>`)).join("");
  const dot=$("#dot");
  const update=()=>{dot.style.setProperty("--beat",60000/B()+"ms");delay();reverb();len();match();pitch();cam();db();loud();size();freq()};
  gs.forEach(el=>el.addEventListener("input",()=>gs.forEach(o=>{if(o!==el)o.value=el.value})));
  $$("input,select",$("#main")).forEach(el=>el.addEventListener("input",update));
  let taps=[];$$(".tapb").forEach(t=>t.addEventListener("click",()=>{const n=performance.now();if(taps.length&&n-taps[taps.length-1]>2200)taps=[];taps.push(n);taps=taps.slice(-9);
    if(taps.length>1){const d=(taps[taps.length-1]-taps[0])/(taps.length-1);gs.forEach(o=>o.value=f(60000/d,1));update()}}));
  $$(".filters button").forEach(b=>b.addEventListener("click",()=>{$$(".filters button").forEach(x=>x.setAttribute("aria-pressed",x===b));const k=b.dataset.f;
    $$(".tool").forEach(t=>{const show=k==="all"||t.dataset.cat===k;t.hidden=!show;if(show){t.classList.remove("pop");void t.offsetWidth;t.classList.add("pop")}})}));
  new IntersectionObserver(e=>$("#mini").classList.toggle("show",!e[0].isIntersecting)).observe($("#bpmp"));
  $$(".tool").forEach(t=>t.addEventListener("pointermove",e=>{const r=t.getBoundingClientRect();t.style.setProperty("--mx",e.clientX-r.left+"px");t.style.setProperty("--my",e.clientY-r.top+"px")}));
  update();
}

function fx(){
  if(RM||!matchMedia("(hover:hover) and (pointer:fine)").matches)return;
  let mx=-1e4,my=-1e4,act=false,raf=0;
  const loop=()=>{raf=0;let busy=false;
    for(const r of $$("[data-fx]")){const b=r.getBoundingClientRect();if(b.bottom<-200||b.top>innerHeight+200)continue;
      for(const c of $$(".ch",r)){const q=c.getBoundingClientRect(),d=Math.hypot(mx-(q.left+q.width/2),my-(q.top+q.height/2)),R=Math.max(150,q.height),t=act?Math.max(0,1-d/R)**2:0,p=+c.dataset.p||0,n=p+(t-p)*.16;
        c.dataset.p=n;if(Math.abs(n-p)>.001||n>.01){c.style.setProperty("--p",n.toFixed(3));busy=true}else if(p)c.style.setProperty("--p",0)}}
    if(busy||act)raf=requestAnimationFrame(loop)};
  addEventListener("pointermove",e=>{mx=e.clientX;my=e.clientY;act=true;if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
  document.documentElement.addEventListener("pointerleave",()=>{act=false;if(!raf)raf=requestAnimationFrame(loop)});
}

let mrl=0;
async function menuFx(o){
  if(!o||mrl)return;mrl=1;const a=$("#mn-rel");if(!a)return;
  try{const r=(await releases())[0];if(!r)return;$("b",a).textContent=r.title;$("img",a).src=U(r.cover);a.hidden=false}catch{}
}

function theme(){
  const K="xarowo_theme",r=document.documentElement;
  const apply=m=>{if(m==="dark")r.setAttribute("data-theme","dark");else r.removeAttribute("data-theme");$$("[data-th]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.th===m)))};
  apply(ls(K)==="dark"?"dark":"light");
  $$("[data-th]").forEach(x=>x.addEventListener("click",()=>{const m=x.dataset.th;r.classList.add("tt");setTimeout(()=>r.classList.remove("tt"),700);
    if(m==="dark")ls(K,"dark");else{try{localStorage.removeItem(K)}catch{}}apply(m)}));
}

function smooth(){
  if(RM||!matchMedia("(hover:hover) and (pointer:fine)").matches)return;
  const root=document.documentElement;let cur=scrollY,tar=scrollY,run=false,last=0;
  const max=()=>root.scrollHeight-innerHeight,clamp=y=>Math.max(0,Math.min(max(),y));
  const step=t=>{const dt=Math.min(50,t-last||16.7);last=t;cur+=(tar-cur)*(1-Math.pow(1-.11,dt/16.7));if(Math.abs(tar-cur)<.4){cur=tar;run=false}scrollTo({top:cur,behavior:"instant"});if(run)requestAnimationFrame(step)};
  const go=y=>{tar=clamp(y);if(!run){cur=scrollY;run=true;last=0;requestAnimationFrame(step)}};
  const busy=()=>root.classList.contains("mo")||document.querySelector("dialog[open]");
  addEventListener("wheel",e=>{
    if(e.ctrlKey||e.defaultPrevented||Math.abs(e.deltaX)>Math.abs(e.deltaY)||busy()||e.target.closest?.("textarea,select"))return;
    if(e.deltaMode===0&&Math.abs(e.deltaY)<50)return;
    e.preventDefault();go((run?tar:scrollY)+(e.deltaMode===1?e.deltaY*32:e.deltaY));
  },{passive:false});
  addEventListener("keydown",e=>{
    const ae=document.activeElement;
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||busy()||/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(ae?.tagName)||ae?.isContentEditable)return;
    const h=innerHeight*.88,b=run?tar:scrollY,m={ArrowDown:b+70,ArrowUp:b-70,PageDown:b+h,PageUp:b-h," ":b+(e.shiftKey?-h:h),Home:0,End:max()}[e.key];
    if(m!==undefined){e.preventDefault();go(m)}
  });
  document.addEventListener("click",e=>{
    const a=e.target.closest("a[href^='#']"),id=a&&a.getAttribute("href").slice(1);
    if(!a||e.defaultPrevented||!id||e.button||e.metaKey||e.ctrlKey)return;
    const t=document.getElementById(decodeURIComponent(id));if(!t)return;
    e.preventDefault();go(t.getBoundingClientRect().top+scrollY-70);t.setAttribute("tabindex","-1");t.focus({preventScroll:true});
    try{history.replaceState(null,"","#"+id)}catch{}
  });
  addEventListener("scroll",()=>{if(!run)cur=tar=scrollY},{passive:true});
}

function cursor(){
  if(RM||!matchMedia("(hover:hover) and (pointer:fine)").matches)return;
  const mk=(c,p)=>{const e=document.createElement(c==="cur-d"?"i":"i");e.className=c;(p||document.body).append(e);return e};
  const dot=mk("cur-d"),ring=mk("cur-r"),lab=document.createElement("span");ring.append(lab);
  const LAB=[["#rel-cover","Listen"],[".card","Open"],[".cp","Copy"],[".mn-rel","Open"]],HOV="a,button,summary,label,input[type=range],.fb button";
  let x=-100,y=-100,rx=-100,ry=-100,s=1,st=1,seen=false,down=false;
  addEventListener("pointermove",e=>{
    x=e.clientX;y=e.clientY;
    if(!seen){seen=true;rx=x;ry=y;document.documentElement.classList.add("cur");dot.classList.add("on");ring.classList.add("on")}
    const t=e.target,field=t.closest?.("input:not([type=range]),textarea,select"),L=LAB.find(l=>t.closest?.(l[0])),h=!!t.closest?.(HOV);
    dot.classList.toggle("off",!!field);ring.classList.toggle("off",!!field);
    ring.classList.toggle("lab",!!L);dot.classList.toggle("lab",!!L);ring.classList.toggle("hov",h&&!L);
    if(L)lab.textContent=L[1];
    st=L?2.1:h?1.6:1;
  },{passive:true});
  addEventListener("pointerdown",()=>down=true);addEventListener("pointerup",()=>down=false);
  document.documentElement.addEventListener("pointerleave",()=>{dot.classList.remove("on");ring.classList.remove("on");seen=false});
  (function f(){
    rx+=(x-rx)*.2;ry+=(y-ry)*.2;s+=((down?st*.8:st)-s)*.18;
    dot.style.transform=`translate3d(${x}px,${y}px,0)`;
    ring.style.transform=`translate3d(${rx}px,${ry}px,0) scale(${s})`;lab.style.transform=`translate(-50%,-50%) scale(${1/s})`;
    requestAnimationFrame(f);
  })();
}

function sw(el,t){el.setAttribute("aria-label",t);const L=el.hasAttribute("data-fx");el.innerHTML=t.split(" ").map((w,i)=>`<span class="w" aria-hidden="true"><span style="--i:${i}">${L?[...w].map(c=>`<i class="ch">${esc(c)}</i>`).join(""):esc(w)}</span></span>`).join(" ");io.observe(el)}
$$("[data-w]").forEach(el=>sw(el,el.textContent.trim()));
const cvo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){$$("[data-c]",e.target).forEach(c=>c.classList.add("in"));cvo.unobserve(e.target)}}),{threshold:.2});
$$("[data-c]").forEach(el=>cvo.observe(el.parentElement));
theme();smooth();fx();cursor();

const bt=$("#belt");
if(bt&&!RM){bt.style.animation="none";let bx=0,last=scrollY,v=0,dir=1;
  (function f(){const dy=scrollY-last;last=scrollY;v+=(Math.min(Math.abs(dy),70)-v)*.08;if(dy)dir=dy>0?1:-1;
    const w=bt.scrollWidth/2;if(w>0&&!bt.parentElement.matches(":hover")){bx-=dir*(.7+v*.4);if(bx<=-w)bx+=w;if(bx>0)bx-=w;bt.style.transform=`translateX(${bx}px)`}
    requestAnimationFrame(f)})();}

const mn=$("#mn"),mbs=$$("#mb");
const setM=o=>{if(!mn)return;menuFx(o);mn.classList.toggle("open",o);o?mn.removeAttribute("inert"):mn.setAttribute("inert","");document.documentElement.classList.toggle("mo",o);mbs.forEach(b=>b.setAttribute("aria-expanded",o));(o?$("#mn-x"):mbs[0])?.focus()};
mbs.forEach(b=>b.addEventListener("click",()=>setM(true)));
$("#mn-x")?.addEventListener("click",()=>setM(false));
addEventListener("keydown",e=>{if(e.key==="Escape"&&mn?.classList.contains("open"))setM(false)});
const wp=$(".wipe");
document.addEventListener("click",e=>{
  const a=e.target.closest("a[href]");if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute("download"))return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;
  if(u.pathname===location.pathname&&u.search===location.search){if(a.closest("#mn")&&!u.hash){e.preventDefault();setM(false)}return}
  if(!wp)return;e.preventDefault();wp.classList.add("in");setTimeout(()=>location.href=a.href,RM?0:550);
});
addEventListener("pageshow",e=>{if(e.persisted&&wp){wp.classList.remove("in");setM(false)}});

const sp=$(".sp"),hw=$(".hero .wrap");
const onScroll=()=>{const m=document.documentElement.scrollHeight-innerHeight;if(sp)sp.style.transform=`scaleX(${m>0?scrollY/m:0})`;
  if(hw&&!RM){const y=Math.min(scrollY,innerHeight);hw.style.transform=`translateY(${y*.22}px)`;hw.style.opacity=Math.max(0,1-y/innerHeight*.9)}};
addEventListener("scroll",onScroll,{passive:true});onScroll();

if(page==="splash"){
  setTimeout(()=>$(".splash").classList.add("out"),RM?300:1100);
  setTimeout(()=>location.replace(location.protocol==="file:"?"home/index.html":"home/"),RM?600:1500);
}
({home,music,bio,contact,legal,tools})[page]?.();
cookies();
})();
