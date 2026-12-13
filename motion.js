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

// Orthographic globe. Each Natural Earth 1:110m land row contains latitude,
// number of samples around the parallel and inclusive land intervals.
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
function initGlobe(){
  const canvas=document.querySelector('.art canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const button=document.querySelector('.pause');
  const {PI,sin,cos,sqrt}=Math, rad=PI/180;
  const land=[[-89,6,-3,3],[-88,13,-6,6],[-87,19,-9,9],[-86,25,-12,12],[-85,31,-15,-15,-12,15],[-84,38,-18,-18,-15,18],[-83,44,-18,-8,-7,20],[-82,50,-21,-9,-7,-7,-5,22],[-81,56,-8,-8,-23,-11,-5,24],[-80,63,-9,-8,-25,-14,-5,28],[-79,69,-31,-31,-9,-9,-29,-15,-6,31],[-78,75,-32,-16,-7,34],[-77,81,-33,-18,-6,36],[-76,87,-35,-17,-5,39],[-75,93,-35,-28,-27,-27,-25,-17,-4,42],[-74,99,-33,-33,-28,-17,-4,46],[-73,105,-30,-29,-26,-26,-20,-18,-4,49],[-72,111,-31,-31,-23,-22,-20,-19,-3,21,22,52],[-71,117,-23,-23,-22,-21,-2,-2,1,22,24,54],[-70,123,-24,-24,-23,-22,6,6,11,23,26,54],[-69,129,-24,-23,12,12,15,24,29,55],[-68,135,-25,-25,17,23,24,25,31,55],[-67,141,-26,-26,20,22,40,46,48,57],[-66,146,-26,-26,22,22,42,42,46,46,55,55],[-64,158,-26,-26],[-55,206,-40,-39,-38,-38],[-54,212,-43,-43,-41,-40],[-53,217,-42,-42,-44,-43],[-52,222,-46,-43],[-51,227,-47,-44],[-50,231,-48,-44],[-49,236,-49,-45],[-48,241,-50,-45],[-47,246,-50,-46],[-46,250,116,118,-52,-47],[-45,255,119,121,-52,-47],[-44,259,122,123,-52,-47],[-43,263,107,107,108,108,125,126,-54,-54,-53,-48],[-42,268,109,110,128,129,-55,-49],[-41,272,110,110,111,112,133,133,-55,-50,-48,-48],[-40,276,135,135,-56,-48],[-39,280,136,138,-57,-49],[-38,284,138,140,111,114,115,116,-58,-46],[-37,288,140,140,112,119,-58,-46],[-36,291,141,141,113,121,-58,-47],[-35,295,142,142,96,96,114,123,-59,-48],[-34,298,96,99,112,113,114,125,-59,-49,-48,-45,16,18],[-33,302,98,104,113,115,116,127,-60,-45,16,23],[-32,305,99,108,113,129,-60,-44,16,24],[-31,309,100,131,-61,-44,16,25],[-30,312,100,132,-61,-44,15,26],[-29,315,101,134,-62,-44,15,27],[-28,318,101,135,-62,-43,14,28],[-27,321,102,136,-63,-44,14,29],[-26,324,103,137,-63,-44,14,29],[-25,326,40,42,103,138,-63,-44,14,30],[-24,329,40,43,104,138,-64,-43,14,32],[-23,331,40,43,105,138,-64,-40,14,32],[-22,334,154,154,41,44,107,138,-65,-39,14,32],[-21,336,154,154,41,45,109,139,-65,-39,13,32],[-20,338,42,45,112,139,-65,-38,13,32],[-19,340,42,46,115,138,-66,-38,12,33],[-18,342,169,169,42,46,117,138,-67,-38,12,35],[-17,344,43,47,119,132,135,139,-68,-38,12,37],[-16,346,44,47,120,131,136,139,-71,-38,12,38],[-15,348,46,48,121,130,137,140,-73,-38,12,39],[-14,349,47,48,123,123,126,131,138,139,-74,-38,12,39],[-13,351,48,48,128,133,139,139,-74,-38,13,39],[-12,352,130,131,133,133,139,139,-75,-37,14,39],[-11,353,-76,-37,14,39],[-10,355,119,119,122,122,146,147,-77,-36,14,39],[-9,356,124,124,116,116,140,141,145,147,-77,-35,13,39],[-8,356,109,113,137,142,145,146,-78,-35,13,38],[-7,357,106,111,138,145,-79,-35,13,39],[-6,358,106,106,154,154,149,150,138,146,-80,-35,13,38],[-5,359,151,151,137,145,120,120,104,105,-81,-37,12,38],[-4,359,133,133,135,144,120,120,122,122,103,105,-80,-39,12,39],[-3,360,129,130,133,134,136,142,119,120,121,122,102,106,111,111,112,116,-80,-40,11,40],[-2,360,133,134,137,139,120,121,101,104,111,116,-80,-45,10,41],[-1,360,131,134,120,120,122,122,101,103,110,117,-80,-49,-48,-47,9,42],[0,360,120,120,128,128,100,103,110,117,-80,-51,10,42],[1,360,121,121,128,128,99,102,110,118,-79,-50,10,44],[2,360,99,101,112,117,-78,-51,10,45,103,104],[3,360,98,99,113,117,-77,-51,10,46,102,103],[4,359,97,98,114,117,-77,-52,9,47,101,103],[5,359,96,97,115,118,-77,-53,-9,-6,-3,-2,6,48,101,103],[6,358,116,117,124,124,80,80,-76,-57,-55,-55,-10,1,5,48,100,101],[7,357,123,124,125,125,80,81,-77,-58,-11,49,99,100],[8,356,121,125,79,80,-80,-80,-77,-59,-12,49,98,99],[9,356,80,80,-82,-82,-79,-77,-75,-61,-13,49,76,77,98,98,104,104],[10,355,121,121,-84,-84,-83,-82,-74,-71,-70,-62,-14,50,76,78,104,105],[11,353,117,117,120,120,-84,-83,-73,-71,-69,-68,-14,42,47,50,75,78,97,97,102,106],[12,352,122,122,-84,-82,-70,-70,-16,42,74,78,97,97,101,106],[13,351,118,118,121,121,-85,-82,-16,41,43,44,73,78,97,97,99,106],[14,349,117,119,-88,-81,-16,40,42,46,47,47,73,77,96,105],[15,348,117,117,-89,-81,-16,39,42,48,72,77,95,105],[16,346,116,117,-93,-92,-90,-86,-15,37,42,50,71,77,91,92,94,104],[17,344,116,117,-95,-85,-15,37,41,51,71,78,91,102],[18,342,115,116,-63,-63,-74,-73,-68,-68,-97,-84,-15,36,40,53,70,79,90,101],[19,340,-68,-66,103,104,-147,-147,-98,-91,-86,-83,-15,35,39,54,69,79,89,99],[20,338,104,104,-146,-146,-72,-71,-99,-91,-84,-83,-15,34,38,54,69,80,88,99],[21,336,-73,-71,-98,-91,-84,-82,-15,34,37,54,66,66,68,81,87,100,103,103],[22,334,-148,-148,-78,-78,-74,-73,-98,-91,-15,34,37,55,65,82,83,83,86,104],[23,331,-76,-74,111,111,-101,-101,-97,-90,-15,32,36,54,64,106],[24,329,-71,-71,111,111,-101,-101,-97,-90,-14,32,35,52,62,107],[25,326,110,110,-101,-101,-98,-89,-13,31,34,45,46,46,50,51,61,107],[26,324,-101,-101,-98,-88,-73,-73,-13,30,33,45,46,46,52,107],[27,321,-101,-100,-98,-87,-73,-72,-12,30,33,44,48,49,51,107],[28,318,-100,-100,-98,-86,-73,-72,-11,29,30,30,32,42,46,106],[29,315,-100,-100,-98,-84,-72,-71,-9,28,29,30,31,42,45,106],[30,312,-100,-100,-97,-78,-74,-74,-72,-71,-8,42,43,43,44,105],[31,309,-99,-99,-97,-70,-8,14,18,24,26,27,28,28,30,104],[32,305,111,111,-99,-69,-8,13,17,20,30,103],[33,302,109,110,-98,-67,-7,10,30,101],[34,298,110,110,111,111,109,109,112,112,-98,-65,-5,8,30,99],[35,295,27,27,21,21,109,114,-98,-63,-5,8,30,97,104,105],[36,291,110,113,-98,-62,1,8,30,97,103,104],[37,288,12,12,111,112,-97,-62,-7,-7,-5,-2,5,6,7,8,18,18,22,97,102,103],[38,284,10,12,110,111,-96,-61,-6,-1,17,18,21,93,99,101],[39,280,109,110,-96,-60,-59,-59,-7,-1,13,13,16,17,21,91,98,99],[40,276,7,7,108,108,-95,-57,-6,0,12,12,14,14,16,17,18,18,21,91,94,98],[41,272,7,7,106,106,-93,-56,-55,-55,-6,0,11,13,15,20,23,28,30,97],[42,268,7,7,105,105,-92,-53,-6,2,9,11,15,20,25,26,32,96],[43,263,103,105,-90,-52,-6,2,8,10,13,20,30,96,97,97],[44,259,102,103,-89,-50,-47,-47,-1,5,8,9,12,20,29,97],[45,255,101,101,-87,-48,-46,-44,0,8,11,20,24,25,27,96],[46,250,-86,-45,-42,-42,0,21,24,24,27,95],[47,246,-38,-38,97,97,-84,-49,-47,-45,-1,25,27,94],[48,241,-39,-36,-83,-83,-81,-47,-46,-44,-3,93],[49,236,-82,-82,-38,-36,-80,-45,-43,-43,-1,91],[50,231,-82,-81,-37,-37,-36,-36,92,92,-80,-43,1,90],[51,227,90,90,-2,0,-80,-38,2,88],[52,222,88,88,-6,-5,-3,0,-78,-51,-48,-35,3,87,97,97],[53,217,86,86,-5,-4,-2,0,-77,-50,-47,-34,3,85,95,95],[54,212,-78,-78,84,84,-5,-4,-1,-1,-76,-49,-46,-34,6,8,9,80,82,82,92,94],[55,206,-4,-4,7,7,-2,-1,-93,-93,-74,-48,-45,-34,5,5,12,77,89,92],[56,201,-3,-2,-89,-89,-73,-49,-42,-35,5,5,8,8,12,76,87,90],[57,196,-84,-84,-3,-2,-86,-86,-72,-49,-41,-34,5,5,7,8,12,75,86,88],[58,191,-2,-2,-83,-83,-71,-50,-40,-34,7,8,13,74,84,85],[59,185,-83,-83,-82,-79,-71,-49,-40,-36,-33,-33,3,4,6,9,13,73,78,79,83,83],[60,180,-83,-83,-82,-77,-75,-75,-71,-48,-38,-35,3,9,12,12,15,77,81,82],[61,175,-80,-74,-73,-46,-37,-34,3,8,11,75,78,78,80,83,-23,-21],[62,169,-77,-44,-36,-35,3,8,11,76,78,82,-23,-20],[63,163,-74,-42,-32,-31,-30,-30,4,8,10,81,-22,-20],[64,158,-37,-37,-36,-36,-9,-8,-70,-40,-31,-29,5,9,11,16,17,78,-22,-18],[65,152,-36,-36,-9,-6,-76,-76,-74,-73,-70,-37,-33,-29,5,8,11,14,17,76,-22,-18],[66,146,-9,-9,-8,-8,-7,-6,-73,-73,-72,-69,-67,-35,-30,-28,-26,-26,6,9,10,14,17,73,-21,-15],[67,141,-70,-69,-68,-68,-63,-32,-28,-25,6,16,19,28,29,70,-20,-14],[68,135,-67,-67,-61,-44,-40,-39,-35,-34,-32,-31,-27,-25,6,15,17,17,19,27,29,67,-19,-13],[69,129,-58,-50,-48,-43,-33,-33,-32,-32,-30,-30,-40,-39,-37,-37,-27,-25,7,13,22,23,25,26,27,60,62,64,-18,-10],[70,123,-55,-50,-49,-49,-32,-32,-40,-35,-29,-28,-26,-24,7,10,23,24,26,54,-18,-8],[71,117,-58,-58,-51,-51,-31,-31,-38,-34,-28,-24,-40,-40,18,18,8,8,9,9,22,23,24,42,43,49,51,51,-17,-9,-8,-8],[72,111,-36,-34,-33,-33,-27,-24,-31,-30,-38,-38,16,17,22,22,23,23,24,24,26,39,44,46,-17,-8],[73,105,-34,-34,-23,-23,-26,-26,-24,-24,-29,-29,-28,-27,-36,-35,16,16,24,35,36,37,-16,-7],[74,99,-26,-26,-34,-33,15,15,24,30,-15,-6],[75,93,38,38,36,37,-29,-28,15,15,-23,-21,23,29,-15,-6],[76,87,34,34,-24,-24,-28,-28,15,16,-22,-22,23,23,24,27,-14,-5],[77,81,-27,-27,23,23,-20,-18,-16,-5],[78,75,-23,-23,-21,-21,3,3,-17,-17,-15,-5],[79,69,-20,-20,3,4,19,19,-18,-17,-16,-15,-13,-4],[80,63,3,3,4,4,17,17,-16,-16,-15,-13,-11,-4],[81,56,15,15,-13,-11,-10,-3],[82,50,-12,-9,-8,-8,-7,-7,-6,-4],[83,44,-9,-8,-5,-3]];
  const points=[];
  function xyz(lat,lon){
    const r=cos(lat*rad);
    return [r*sin(lon*rad),-sin(lat*rad),r*cos(lon*rad)];
  }
  for(const [lat,n,...ends] of land){
    for(let i=0;i<ends.length;i+=2){
      for(let j=ends[i];j<=ends[i+1];j++)points.push(xyz(lat,360*j/n));
    }
  }
  const cities=[[19.08,72.88],[51.5,-.12],[1.3,103.8],[35.68,139.69],[-33.9,151.2],[-1.29,36.82],[25.2,55.27],[40.7,-74],[-23.55,-46.63],[37.77,-122.42],[37.56,126.98],[48.86,2.35],[-33.92,18.42],[13,80]].map(c=>xyz(...c));
  // Illustrative paths, not traffic measurements.
  const routes=[[0,1],[0,2],[0,3],[0,5],[0,6],[2,4],[3,9],[1,7],[5,12],[8,7],[7,9],[8,12],[11,6],[2,10],[13,2]].map(([a,b])=>{
    const start=cities[a],end=cities[b];
    const distance=Math.hypot(...start.map((v,i)=>v-end[i]));
    return Array.from({length:81},(_,i)=>{
      const t=i/80,p=start.map((v,j)=>v*(1-t)+end[j]*t);
      const k=(1+.22*distance*sin(PI*t))/Math.hypot(...p);
      return p.map(v=>v*k);
    });
  });
  let seed=41;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const stars=Array.from({length:510},()=>[rand()*1000-500,rand()*1000-500,rand()]);
  let yaw=72*rad,pitch=17*rad,time=0,frame,last=0,visible=false,paused=false,drag=null,speed=0;
  const R=337;
  function draw(){
    const light=document.documentElement.dataset.theme==='light';
    const scale=canvas.width/1000;
    ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
    ctx.clearRect(-500,-500,1000,1000);
    const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
    function project([x,y,z]){
      const v=x*sy+z*cy;
      return [R*(x*cy-z*sy),R*(y*cp+v*sp),v*cp-y*sp];
    }
    function disk(x,y,r,color){
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();
    }
    function glow(x,y,r,color){
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disk(x,y,r,g);
    }
    ctx.fillStyle=light?'#53428e':'#d5e6ff';
    for(const [x,y,s] of stars){
      ctx.globalAlpha=s*.7;
      ctx.fillRect(x,y,1+s*2,1+s*2);
    }
    ctx.globalAlpha=1;
    glow(0,0,494,light?'#9265ffa0':'#6f45ffbd');
    const orbit=(front)=>{
      ctx.save();ctx.rotate(-.43);
      ctx.strokeStyle=front?'#b1acff7c':'#9788ff5c';ctx.lineWidth=1.25;
      ctx.beginPath();ctx.ellipse(0,0,480,147,0,front?0:PI,front?PI:2*PI);ctx.stroke();
      const t=(time*.48+.48)%(2*PI);
      if((t<PI)===front){
        const x=480*cos(t),y=147*sin(t);
        glow(x,y,28,'#8cdbff');disk(x,y,4.4,'#fff');
      }
      ctx.restore();
    };
    orbit(false);
    const sphere=ctx.createRadialGradient(-80,-110,8,0,0,R);
    for(const [stop,color] of [[0,'#212965'],[.52,'#10153c'],[.84,'#151341'],[.965,'#352a82'],[1,'#787be4']])sphere.addColorStop(stop,color);
    disk(0,0,R,sphere);
    ctx.strokeStyle='#99bdff3a';ctx.lineWidth=.9;
    function trace(list){
      ctx.beginPath();let pen=false;
      for(const p of list){
        if(p[2]<0&&p[0]*p[0]+p[1]*p[1]<R*R){pen=false;continue}
        if(pen)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);
        pen=true;
      }
      ctx.stroke();
    }
    for(const line of grid)trace(line.map(project));
    const ink=ctx.createLinearGradient(-260,-235,240,260);
    ink.addColorStop(0,'#6aeaff');ink.addColorStop(.48,'#b4b4ff');ink.addColorStop(1,'#dd94ff');
    ctx.fillStyle=ink;
    for(const p of points){
      const [x,y,z]=project(p);
      if(z<0)continue;
      const size=1.65+z*2.25;
      ctx.fillRect(x-size/2,y-size/2,size,size);
    }
    orbit(true);
    for(const [i,path] of routes.entries()){
      const line=path.map(project);
      ctx.lineWidth=i<5?1.8:1.3;
      ctx.strokeStyle=i<5?'#bdedffad':'#bcafff8a';
      trace(line);
      const travel=((time*(.24+i%3*.055)+i*.237)%1)*80;
      const index=Math.floor(travel);
      const [x,y,z]=line[index].map((v,j)=>v+(line[index+1][j]-v)*(travel-index));
      if(z<0&&x*x+y*y<R*R)continue;
      glow(x,y,15,'#5fddff');disk(x,y,2.9,'#ffffff');
    }
    for(let i=cities.length-1;i>=0;i--){
      const city=cities[i];
      const [x,y,z]=project(city);
      if(z<0)continue;
      const c=i?'#72eaff':'#ffbd6c';
      glow(x,y,i?18:33,c);disk(x,y,i?4:7,'#fff');
      ctx.strokeStyle=c;ctx.lineWidth=1.8;
      ctx.beginPath();ctx.arc(x,y,i?8:14+sin(time*3)*3,0,PI*2);ctx.stroke();
      if(!i&&z>.4){
        ctx.fillStyle='#090e28ed';ctx.beginPath();ctx.roundRect(x-70,y+25,140,44,22);ctx.fill();
        ctx.fillStyle='#fff';ctx.font='600 26px Inter,sans-serif';ctx.textAlign='center';ctx.fillText('Mumbai',x,y+56);
      }
    }
  }
  const grid=[];
  for(let lon=-180;lon<180;lon+=15)grid.push(Array.from({length:91},(_,i)=>xyz(i*2-90,lon)));
  for(let lat=-75;lat<=75;lat+=15)grid.push(Array.from({length:181},(_,i)=>xyz(lat,i*2)));
  function tick(now){
    if(now-last>=30){
      const dt=Math.min(.06,(now-last)/1000);last=now;
      time+=dt;
      if(!drag){
        yaw+=(.085+speed)*dt;
        speed*=Math.exp(-dt*2.7);
      }
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    const moving=motionPreference.matches&&!paused;
    button.hidden=!motionPreference.matches;
    canvas.closest('.hero').classList.toggle('is-paused',!moving);
    button.textContent=paused?'▶':'Ⅱ';
    button.setAttribute('aria-label',paused?'Play animation':'Pause animation');
    draw();
    if(visible&&moving)frame=requestAnimationFrame(tick);
  }
  const clamp=v=>Math.max(-1.35,Math.min(1.35,v));
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag=e;speed=0;
  };
  canvas.onpointermove=e=>{
    if(!drag||drag.pointerId!==e.pointerId)return;
    const step=3.6/canvas.clientWidth;
    const angle=(drag.clientX-e.clientX)*step;
    yaw+=angle;
    pitch=clamp(pitch+(e.clientY-drag.clientY)*step);
    speed=Math.max(-4,Math.min(4,angle*1000/Math.max(12,e.timeStamp-drag.timeStamp)));
    drag=e;
    if(paused||!motionPreference.matches){speed=0;draw()}
  };
  canvas.onlostpointercapture=e=>{
    if(drag&&e.timeStamp-drag.timeStamp>80)speed=0;
    drag=null;
  };
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
    e.preventDefault();speed=0;
    if(e.key==='Home'){yaw=72*rad;pitch=17*rad}
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?.22:-.22;
    else pitch=clamp(pitch+(e.key==='ArrowUp'?-.16:.16));
    draw();
  };
  button.onclick=()=>{paused=!paused;speed=0;sync()};
  motionPreference.addEventListener('change',sync);
  new MutationObserver(sync).observe(document.documentElement,{attributeFilter:['data-theme']});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  new ResizeObserver(()=>{
    canvas.width=canvas.height=Math.min(1400,Math.round(canvas.clientWidth*2));
    sync();
  }).observe(canvas);
}
initGlobe();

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
