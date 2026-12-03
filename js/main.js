const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const clamp=cl;
const prog=el=>{const r=el.getBoundingClientRect();return cl(-r.top/Math.max(1,r.height-innerHeight),0,1)};

/* hero: hand-drawn birthday text */
const draw=(sel,txt,off)=>{let n=off;$(sel).innerHTML=[...txt].map(c=>c===' '?' ':`<tspan style="--i:${n++}">${c}</tspan>`).join('')};
draw('#s1','Happy Birthday',0);draw('#s2','En Chella Pondati',14);
$('#npText').textContent=CFG.title+' · '+CFG.artist;


/* wish words */
const wp=$('#wishText');wp.innerHTML=wp.textContent.split(' ').map(w=>`<span>${w}</span>`).join(' ');
const ws=$$('#wishText span');
const sp=$$('#strip img');
const spd=sp.map((el,i)=>({side:i%2,n:i>>1,r:(5+Math.random()*5)*(Math.random()<.5?-1:1),start:.05+i*(.7/sp.length),d:.4+Math.random()*.8,j:[Math.random()*3-1.5,Math.random()*3-1.5]}));
let rs=0;
function layout(){
  const stage=$('#wish .in').getBoundingClientRect(),pr=$('#wishText').getBoundingClientRect(),port=innerWidth<innerHeight,vw=innerWidth,vh=innerHeight;
  const T={l:pr.left-stage.left-14,t:pr.top-stage.top-14,r:pr.right-stage.left+14,b:pr.bottom-stage.top+14};
  const ov=(A,B)=>{const w=Math.min(A.r,B.r)-Math.max(A.l,B.l),h=Math.min(A.b,B.b)-Math.max(A.t,B.t);return w>0&&h>0?w*h/((A.r-A.l)*(A.b-A.t)):0};
  const topH=T.t-74,botH=vh-T.b-26,leftW=T.l-vw*.02-10,rightW=vw*.98-T.r-10,zs=[];
  if(topH>=110)zs.push('t');if(botH>=110)zs.push('b');if(leftW>=100)zs.push('l');if(rightW>=100)zs.push('r');
  if(!zs.length)zs.push('l');
  const seq=[];while(seq.length<sp.length)seq.push(...zs.slice().sort(()=>Math.random()-.5));
  const placed=[];
  sp.forEach((el,i)=>{
    const z=seq[i];let w,h,x0,x1,y0,y1,asp;
    if(z==='t'||z==='b'){
      asp=4/3;h=Math.min(z==='t'?topH:botH,vh*.34)*(.8+Math.random()*.2);w=h*asp;
      const mx=vw*(port?.7:.5);if(w>mx){w=mx;h=w/asp}
      x0=vw*.02;x1=vw*.98-w;y0=z==='t'?64:T.b+10;y1=z==='t'?T.t-10-h:vh-16-h;
    }else{
      asp=7/8;w=Math.min(z==='l'?leftW:rightW,vw*.3)*(.8+Math.random()*.2);h=w/asp;
      if(h>vh-100){h=vh-100;w=h*asp}
      x0=z==='l'?vw*.02:T.r+10;x1=z==='l'?T.l-10-w:vw*.98-w;y0=64;y1=vh-16-h;
    }
    let best=null,bs=9;
    for(let k=0;k<40;k++){
      const x=x0+Math.random()*Math.max(0,x1-x0),y=y0+Math.random()*Math.max(0,y1-y0),R={l:x,t:y,r:x+w,b:y+h};
      let s=0;placed.forEach((q,j)=>{if(q&&Math.abs(i-j)<=3)s+=ov(R,q)});
      if(s<bs){bs=s;best=R;if(s<.02)break}
    }
    placed[i]=best;
    el.style.left=best.l+'px';el.style.top=best.t+'px';el.style.width=w+'px';el.style.height='auto';el.style.aspectRatio=asp;
  });
}
layout();addEventListener('resize',layout);

/* gallery: floating wall with hand-drawn captions on hover */
const wall=$('#wall');let cols=[],mws=[],curN=0;
const split2=s=>{const w=s.split(' ');if(w.length<3)return[s,''];let best=1,bd=1e9;for(let k=1;k<w.length;k++){const d=Math.abs(w.slice(0,k).join(' ').length-w.slice(k).join(' ').length);if(d<bd){bd=d;best=k}}return[w.slice(0,best).join(' '),w.slice(best).join(' ')]};
const sig=(txt,off)=>{let n=off;return [...txt].map(c=>c===' '?' ':`<tspan style="--i:${n++}">${c}</tspan>`).join('')};
const touch=matchMedia('(hover:none)').matches;
if(touch)$('#gsub').textContent='Tap a memory';
function buildWall(){
  const n=innerWidth<700?2:4;if(n===curN)return;curN=n;
  wall.style.setProperty('--n',n);
  wall.innerHTML=Array.from({length:n},()=>'<div class="col"></div>').join('');
  cols=$$('.col');
  FRAMES.forEach((f,i)=>{
    const [l1,l2]=split2(CAPS[i]||''),mc=document.createElement('div'),rot=((i*37)%7-3)*.8;
    mc.className='mc';mc.style.setProperty('--r',rot+'deg');
    mc.innerHTML=`<img src="${f}" alt="${CAPS[i]||''}"><div class="mshade"></div><svg class="sig" viewBox="0 0 600 190" aria-hidden="true"><text x="16" y="82" font-size="74">${sig(l1,0)}</text><text class="acc" x="16" y="162" font-size="74">${sig(l2,l1.replace(/ /g,'').length)}</text></svg>`;
    const on=()=>{mc.classList.add('on');wall.classList.add('hov')},off=()=>{mc.classList.remove('on');wall.classList.remove('hov')};
    if(touch)mc.onclick=()=>mc.classList.contains('on')?off():($$('.mc.on').forEach(m=>m.classList.remove('on')),on());
    else{mc.onmouseenter=on;mc.onmouseleave=off}
    const mw=document.createElement('div');mw.className='mw';mw.dataset.dir=(i%n<n/2)?-1:1;mw.appendChild(mc);cols[i%n].appendChild(mw);
  });
  mws=$$('.mw');
}
buildWall();addEventListener('resize',()=>{buildWall();update()});

/* q&a */
const pairs=$$('.pair'),N=pairs.length;
pairs.forEach((el,i)=>{const d=document.createElement('div');d.className='pic';
  d.innerHTML=`<div class="m"><img alt="" style="object-position:${[63,60,66,58,64][i%5]}% 50%"></div>`;
  d.querySelector('img').src=sp[i%sp.length].src;el.appendChild(d)});
$('#qa').style.height=(N*2*75+100)+'vh';
$('#dots').innerHTML=pairs.map(()=>'<i></i>').join('');
const dots=$$('#dots i');

function update(){
  const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
  $('#bar').style.width=(y/Math.max(1,max))*100+'%';
  /* hero */
  const p=prog($('#hero'));
  $('#vid').style.transform=`scale(${1+p*.3})`;
  $('#script').style.transform=`translateX(${-p*8}vw) scale(${1+p*.2})`;$('#script').style.opacity=1-cl(p*1.5,0,1);
  $('.song').style.transform=`translateX(${-p*40}vw)`;$('.song').style.opacity=1-cl(p*1.6,0,1);$('.hint').style.opacity=1-cl(p*3,0,1);
  /* wish */
  const wpg=prog($('#wish')),lit=cl((wpg-.1)/.6,0,1)*ws.length;
  ws.forEach((w,j)=>w.style.opacity=.22+.78*cl(lit-j,0,1));
  if(wpg<.01&&!rs){layout();rs=1}else if(wpg>.03)rs=0;
  sp.forEach((el,i)=>{const o=spd[i],a=cl((wpg-o.start)/.07,0,1),e=1-Math.pow(1-a,3),out=cl((wpg-o.start-.3)/.08,0,1);
    el.style.opacity=e*(1-out);
    el.style.transform=`translateY(${(1-e)*40-Math.max(0,wpg-o.start)*60*o.d}px) rotate(${o.r*(.4+.6*(1-e))}deg) scale(${.82+.18*e})`;
    el.style.filter=`blur(${(1-e)*10}px)`});
  /* moments wall: columns drift at different speeds while scrolling */
  const gr=$('#gal').getBoundingClientRect(),gt=cl((innerHeight-gr.top)/(gr.height+innerHeight),0,1),K=[-1,.7,-.55,.95],amp=innerWidth<700?140:300;
  cols.forEach((c,i)=>c.style.transform=`translateY(${(gt-.5)*amp*K[i%4]*-2}px)`);
  /* pictures slide in sideways: left columns from the left, right columns from the right */
  mws.forEach(m=>{const r=m.getBoundingClientRect(),e=cl((innerHeight*.98-r.top)/(innerHeight*.5),0,1),k=1-Math.pow(1-e,3);
    m.style.opacity=k;m.style.transform=`translateX(${(1-k)*m.dataset.dir*innerWidth*.6}px)`});
  /* bridge: a line draws toward the questions while the sentence fades in */
  const br=$('#bridge').getBoundingClientRect(),bk=cl(1-Math.abs((br.top+br.height/2)-innerHeight/2)/(innerHeight*.45),0,1),bp=$('#bridge p');
  bp.style.opacity=bk;bp.style.transform=`translateY(${(1-bk)*30}px)`;
  $('#bridge i').style.transform=`scaleY(${cl((innerHeight-br.top)/(innerHeight+br.height*.3),0,1)})`;
  /* q&a: question first, next scroll the answer */
  const s=prog($('#qa'))*N*2*.999;
  pairs.forEach((el,i)=>{
    const l=s-2*i,inn=cl(l/.4,0,1),ans=cl((l-1)/.4,0,1),out=i<N-1?cl((l-1.8)/.2,0,1):0;
    const v=inn*(1-out);el.style.opacity=v;el.style.visibility=v<.01?'hidden':'visible';
    const q=el.querySelector('.q'),a=el.querySelector('.a'),m=el.querySelector('.pic .m');
    q.style.transform=`translateY(${(1-inn)*40-ans*14-out*70}px)`;q.style.opacity=1-ans*.5;
    a.style.opacity=ans;a.style.transform=`translateY(${(1-ans)*30-out*50}px)`;a.style.filter=`blur(${(1-ans)*8}px)`;
    m.parentElement.style.opacity=ans;m.style.transform=`translateY(${(1-ans)*60-out*80}px) scale(${.88+.12*ans}) rotate(${(1-ans)*-6}deg)`;
    m.firstElementChild.style.transform=`scale(${1.2-cl(l-1,0,1)*.1})`;
  });
  const idx=cl(Math.floor(s/2),0,N-1);
  dots.forEach((d,i)=>d.classList.toggle('on',i===idx));
  $('#qn').textContent=String(idx+1).padStart(2,'0')+' / '+String(N).padStart(2,'0');
}
let tick=false;
addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{update();tick=false})},{passive:true});
addEventListener('resize',update);update();

/* ---- music: plays continuously (looping) ---- */
let ac,mg,audio,muted=false;
const YT='kPhpHvnnn0Q';let yt;
function music(){
  if(CFG.src){audio=new Audio(CFG.src);audio.loop=true;audio.play().catch(()=>{});return}
  /* try the YouTube song first; if the player never answers, fall back to the built-in tune */
  yt=document.createElement('iframe');
  yt.allow='autoplay';yt.setAttribute('aria-hidden','true');yt.title='Perfect - Ed Sheeran';
  yt.style.cssText='position:fixed;left:-9999px;top:0;width:220px;height:220px;border:0';
  let ok=false;
  addEventListener('message',e=>{if(String(e.origin).includes('youtube.com'))ok=true});
  yt.onload=()=>yt.contentWindow.postMessage('{"event":"listening","id":1}','*');
  yt.src='https://www.youtube.com/embed/'+YT+'?autoplay=1&loop=1&playlist='+YT+'&enablejsapi=1&controls=0&playsinline=1';
  document.body.appendChild(yt);
  setTimeout(()=>{if(!ok){yt.remove();yt=null;synth()}},5000);
}
function synth(){
  ac=new (window.AudioContext||window.webkitAudioContext)();
  mg=ac.createGain();mg.gain.value=0;
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;
  const dl=ac.createDelay();dl.delayTime.value=.42;
  const fb=ac.createGain();fb.gain.value=.4;dl.connect(fb);fb.connect(dl);
  lp.connect(mg);lp.connect(dl);dl.connect(mg);mg.connect(ac.destination);
  mg.gain.linearRampToValueAtTime(.32,ac.currentTime+3);
  const ch=[[57,60,64,69],[53,57,60,65],[48,52,55,60],[55,59,62,67]],f=m=>440*2**((m-69)/12);
  const tone=(m,t,d,v,type,a)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f(m);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(lp);o.start(t);o.stop(t+d+.1)};
  let bar=0,next=ac.currentTime+.1;
  (function sched(){
    while(next<ac.currentTime+6){
      const c=ch[bar%4];
      c.slice(0,3).forEach(m=>tone(m-12,next,5,.09,'sine',1.4));
      for(let k=0;k<8;k++)tone(c[k%4]+12,next+k*.5,1.6,.07,'triangle',.02);
      next+=4;bar++;
    }
    setTimeout(sched,1000);
  })();
}
$('#mute').onclick=()=>{
  muted=!muted;
  if(audio)audio.muted=muted;
  if(yt)yt.contentWindow.postMessage(JSON.stringify({event:'command',func:muted?'mute':'unMute',args:[]}),'*');
  if(mg)mg.gain.setTargetAtTime(muted?0:.32,ac.currentTime,.3);
  $('#mute').textContent=muted?'Music off':'Music on';
  $('#chip').classList.toggle('paused',muted);
};
$('#go').onclick=()=>{
  $('#gate').classList.add('off');document.body.classList.remove('lock');
  document.fonts.ready.then(()=>$('#script').classList.add('go'));
  $('#vid').play().catch(()=>{});
  music();
};
$('#again').onclick=()=>scrollTo({top:0});
const ev=$('#endVid');
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){ev.play().catch(()=>{});ev.style.opacity=1}else{ev.pause();ev.style.opacity=0}}),{threshold:.15}).observe(ev.parentElement);
