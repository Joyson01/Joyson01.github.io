const motionPreference = matchMedia("(prefers-reduced-motion: no-preference)");

const hoverPointer = matchMedia("(hover: hover) and (pointer: fine)");
const ease = "cubic-bezier(.2,.85,.25,1)";
const canHover = e => motionPreference.matches && hoverPointer.matches && e.pointerType === 'mouse';
const all = selector => document.querySelectorAll(selector);
function revealSection(item) {
  if (!motionPreference.matches || item.contains(document.activeElement)) return;
  const project = item.matches('.project-card');
  const side = item.matches(':nth-child(even)') ? -1 : 1;
  item.animate([
    {opacity:.28,transform:'translateY(38px) scale(.97)'},
    {opacity:1,transform:'none'}
  ],{duration:650,easing:ease});
  if(project){
    item.querySelector('.project-art').animate([
      {transform:'perspective(950px) translateX('+side*56+'px) rotateY('+side*-14+'deg) scale(.88)',opacity:.25},
      {transform:'none',opacity:1}
    ],{duration:890,easing:ease});
  }
  item.querySelectorAll('.project-info > *, .timeline-entry, .recognition-list li, .contact-links a').forEach((child,i)=>{
    child.animate([{opacity:.1,transform:'translateY(22px)'},{opacity:1,transform:'none'}],
      {duration:530,delay:i*64,fill:'backwards',easing:ease});
  });
  item.querySelectorAll('.diagram path,.diagram rect').forEach((shape,i)=>{
    shape.animate([{opacity:0,transform:'translateX(-16px)'},{opacity:1,transform:'none'}],
      {duration:550,delay:i*45,fill:'backwards',easing:ease});
  });
}
if ('IntersectionObserver' in window) {
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      observer.unobserve(entry.target);
      revealSection(entry.target);
    }
  },{threshold:.1});
  all('.project-card,.about-copy,.skills,.experience-grid>div,.honors,.contact-inner').forEach(el=>observer.observe(el));
}
motionPreference.addEventListener('change',()=>{
  if(!motionPreference.matches) document.getAnimations().forEach(a=>a.cancel());
});

for(const el of all('.project-card,.recognition-list li,.button,.theme-toggle,.pause')){
  const control=el.matches('a,button');
  el.addEventListener('pointermove',e=>{
    if(!canHover(e))return;
    const box=el.getBoundingClientRect();
    const x=e.clientX-box.left,y=e.clientY-box.top;
    const dx=x/box.width-.5,dy=y/box.height-.5;
    if(control){
      el.style.setProperty('--mx',dx*13+'px');
      el.style.setProperty('--my',dy*11-3+'px');
    } else {
      el.style.setProperty('--pointer-x',x+'px');
      el.style.setProperty('--pointer-y',y+'px');
      el.style.setProperty('--rx',-dy*11+'deg');
      el.style.setProperty('--ry',dx*13+'deg');
      el.classList.add('pointer-lit');
    }
  },{passive:true});
  el.onpointerleave=()=>{
    el.classList.remove('pointer-lit');
    el.style.removeProperty('--mx');
    el.style.removeProperty('--my');
  };
}
for(const el of all('.button,button,.project-link,.project-card .text-link')){
  el.addEventListener('pointerdown',e=>{
    if(!motionPreference.matches || e.button!==0)return;
    const b=el.getBoundingClientRect(), r=Math.max(b.width,b.height);
    const ripple=document.createElement('i');
    ripple.className='pulse';
    ripple.style.cssText='width:'+2*r+'px;height:'+2*r+'px;left:'+(e.clientX-b.left-r)+'px;top:'+(e.clientY-b.top-r)+'px';
    el.append(ripple);
    const a=ripple.animate([{transform:'scale(.04)',opacity:.85},{transform:'scale(1)',opacity:0}],{duration:550,easing:ease});
    a.onfinish=a.oncancel=()=>ripple.remove();
  });
}
const progress = document.querySelector(".reading-progress");
const navigation = [...document.querySelectorAll("nav a[href^='#']")].map(link => ({
  link,
  section: document.querySelector(link.hash)
}));
let scrollUpdatePending = false;

function updateScrollState() {
  scrollUpdatePending = false;
  const page = document.documentElement;
  const range = page.scrollHeight - page.clientHeight;
  const position = range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0;
  progress.style.setProperty("--progress", position);

  const active = position >= 0.995 ? navigation.at(-1) :
    navigation.findLast(({ section }) => section.getBoundingClientRect().top <= innerHeight * 0.32);
  for (const item of navigation) {
    if (item === active) item.link.setAttribute("aria-current", "location");
    else item.link.removeAttribute("aria-current");
  }
}

function scheduleScrollUpdate() {
  if (scrollUpdatePending) return;
  scrollUpdatePending = true;
  requestAnimationFrame(updateScrollState);
}

window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
window.addEventListener("resize", scheduleScrollUpdate);
window.addEventListener("load", scheduleScrollUpdate);
updateScrollState();

const preview = document.querySelector(".project-preview");
const previewTitle = document.querySelector("#preview-title");
const previewImage = preview.querySelector(".preview-image");

for (const link of document.querySelectorAll(".preview-link, .report-link")) {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        typeof preview.showModal !== "function") return;
    event.preventDefault();
    previewTitle.textContent = link.closest("article").querySelector("h3,h4").textContent;
    previewImage.alt = link.querySelector("img")?.alt || "Attendance reporting screen";
    previewImage.src = link.href;
    preview.showModal();
  });
}

// Parallel rings along a trefoil, projected into a particle field.
function initSculpture() {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const button = document.querySelector('.pause');
  const {sin,cos,PI} = Math;
  const path = t => [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)];
  const points = [];
  const rows = 440, columns = 88;
  for(let i=0;i<rows;i++){
    const t=i*2*PI/rows;
    const [x,y,z]=path(t);
    const [a,b,c]=path(t+.001).map((v,j)=>v-[x,y,z][j]);
    const u=Math.atan2(b,a), v=Math.atan2(c,Math.hypot(a,b));
    for(let j=0;j<columns;j++){
      const angle=j*2*PI/columns+t*3;
      const r=.72+.06*sin(6*angle+9*t);
      const p=r*cos(angle), q=r*sin(angle);
      points.push([x-p*sin(u)-q*cos(u)*sin(v),y+p*cos(u)-q*sin(u)*sin(v),z+q*cos(v),j%4===0]);
    }
  }
  const dust=Array.from({length:650},()=>[Math.random(),Math.random(),Math.random()]);
  let time=0,last=0,frame,visible=true,paused=false,tx=0,ty=0,rx=0,ry=0;
  function draw(){
    const n=canvas.width;
    const light=document.documentElement.dataset.theme==='light';
    ctx.clearRect(0,0,n,n);
    ctx.globalCompositeOperation=light?'source-over':'lighter';
    ctx.fillStyle=light?'#5549a2':'#b2bdfa';
    for(const [x,y,z] of dust){
      ctx.globalAlpha=z*.65;
      ctx.fillRect(n*x,n*y,n*(.0006+.002*z),n*(.0006+.002*z));
    }
    rx+=(tx-rx)*.08;
    ry+=(ty-ry)*.08;
    const a=.38+sin(time*.42)*.55+rx,b=.26+sin(time*.31)*.46+ry,d=-.36+time*.095;
    const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cd=cos(d),sd=sin(d);
    const color=ctx.createLinearGradient(.18*n,.1*n,.82*n,.9*n);
    color.addColorStop(0,light?'#3923af':'#66cfff');
    color.addColorStop(.48,light?'#5332db':'#917aff');
    color.addColorStop(1,light?'#a731b9':'#f195ff');
    ctx.fillStyle=color;
    for(const [x,y,z,bright] of points){
      const h=x*ca+z*sa,k=z*ca-x*sa,l=y*cb-k*sb;
      const depth=(y*sb+k*cb+3.8)/7.6;
      const size=n*(bright?.0035:.0026)*(.6+depth);
      ctx.globalAlpha=(bright?.97:.68)*depth;
      ctx.fillRect(n*(.5+(h*cd-l*sd)*.12),n*(.5+(h*sd+l*cd)*.12),size,size);
    }
  }
  function tick(now){
    if(now-last>=32){
      time+=Math.min(now-last,60)/1000;
      last=now;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    button.hidden=!motionPreference.matches;
    canvas.closest('.hero').classList.toggle('is-paused',paused);
    button.textContent=paused?'▶':'Ⅱ';
    button.setAttribute('aria-label',paused?'Play animation':'Pause animation');
    draw();
    if(visible&&!paused&&motionPreference.matches) frame=requestAnimationFrame(tick);
  }
  canvas.onpointermove=e=>{
    tx=(e.offsetX/canvas.clientWidth-.5)*1.3;
    ty=(e.offsetY/canvas.clientHeight-.5)*1.3;
  };
  canvas.onpointerleave=()=>{tx=ty=0};
  button.onclick=()=>{paused=!paused;sync()};
  motionPreference.addEventListener('change',sync);
  new MutationObserver(sync).observe(document.documentElement,{attributeFilter:['data-theme']});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  new ResizeObserver(()=>{
    canvas.width=canvas.height=Math.min(1300,Math.round(canvas.clientWidth*2));
    sync();
  }).observe(canvas);
}
initSculpture();

const finder=document.querySelector('.finder');
const search=finder.querySelector('input');
const projects=[...all('.project-card,.catalog-item')];
const archive=document.querySelector('#archive');
finder.hidden=false;
function matchProjects(){
  const words=search.value.trim().toLowerCase().split(/\s+/);
  let count=0;
  for(const item of projects){
    const content=item.textContent.toLowerCase();
    const show=words.every(word=>content.includes(word));
    if(show)count++;
    item.hidden=!show;
  }
  archive.hidden=!archive.querySelector('article:not([hidden])');
  finder.querySelector('output').textContent=count ? count+(count===1?' entry':' entries'):'No matches. Try Python or SAMS.';
}
search.addEventListener('input',matchProjects);
matchProjects();
