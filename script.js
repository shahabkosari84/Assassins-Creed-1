(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];

  // Preloader: از نمایش نیمه‌کاره‌ی صفحه جلوگیری می‌کند.
  window.addEventListener('load', () => {
    setTimeout(() => $('#preloader')?.classList.add('done'), 1250);
  });

  // منوی موبایل
  const menu = $('#menuToggle');
  const nav = $('#mainNav');
  menu?.addEventListener('click', () => {
    nav.classList.toggle('open');
    menu.classList.toggle('active');
  });
  $$('#mainNav a').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));

  // نمایش تدریجی محتوا با IntersectionObserver
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12});
  $$('.reveal').forEach(el => observer.observe(el));

  // هاله‌ی قرمز دنبال‌کننده‌ی موس
  const aura = $('.cursor-aura');
  window.addEventListener('pointermove', e => {
    if (!aura || e.pointerType === 'touch') return;
    aura.style.left = `${e.clientX}px`;
    aura.style.top = `${e.clientY}px`;
  }, {passive:true});

  // اسکرول: نوار خونین و دکمه‌ی بازگشت به بالا
  const backTop = $('#backTop');
  const wash = $('.blood-wash');
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    backTop?.classList.toggle('show', y > 650);
    wash?.classList.toggle('active', y > 450 && y > lastY);
    lastY = y;
  }, {passive:true});
  backTop?.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));

  // افکت لرزش کوتاه و کنترل‌شده برای عناصر تعاملی؛ بدون آزار کاربر.
  $$('.target-card, .btn, .city-card').forEach(el => {
    el.addEventListener('pointerenter', () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      el.animate(
        [{transform:'translateX(0)'},{transform:'translateX(-2px)'},{transform:'translateX(2px)'},{transform:'translateX(0)'}],
        {duration:180, easing:'ease-out'}
      );
    });
  });

  // GSAP: حرکت سینمایی در صورت بارگذاری CDN؛ IntersectionObserver همچنان fallback است.
  const initGSAP = () => {
    if (!window.gsap) return;
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-content > *', {
      y: 28, opacity: 0, duration: 1, stagger: .13, ease: 'power3.out', delay: 1.15
    });
    if (window.ScrollTrigger) {
      gsap.utils.toArray('.chapter').forEach((chapter, i) => {
        gsap.from(chapter.querySelector('.chapter-no'), {
          scale: .4, rotation: -35, opacity: 0, duration: .65, ease: 'back.out(2)',
          scrollTrigger: {trigger: chapter, start:'top 82%'}
        });
        gsap.from(chapter.querySelector('figure'), {
          x: i % 2 ? -45 : 45, opacity: 0, duration: .9, ease:'power2.out',
          scrollTrigger: {trigger: chapter, start:'top 78%'}
        });
      });
      gsap.to('.hero-backdrop', {
        yPercent: 13, ease:'none',
        scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}
      });
    }
  };
  if (document.readyState === 'complete') initGSAP();
  else window.addEventListener('load', initGSAP, {once:true});

  // کلید Escape منوی موبایل را می‌بندد.
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') nav?.classList.remove('open');
  });
})();
/* =========================================================
   THE BLOOD ARCHIVE — REALTIME 3D SCENE + ORIGINAL DARK SCORE
   Three.js scene is optimized for touch devices. Music is
   synthesized locally with Web Audio (no external audio file).
   ========================================================= */
(() => {
  const canvas = document.getElementById('threeStage');
  const hero = document.getElementById('hero');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(pointer:coarse)').matches;
  let renderer, scene, camera, sigil, dust, shards, ringGroup, frameId;
  let pointerX=0, pointerY=0, scrollMix=0;
  if (canvas && window.THREE) {
    try {
      renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:!touch,powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,touch?1.35:1.8));
      renderer.setSize(hero.clientWidth,hero.clientHeight,false);
      renderer.outputEncoding=THREE.sRGBEncoding;
      scene=new THREE.Scene();
      camera=new THREE.PerspectiveCamera(42,hero.clientWidth/hero.clientHeight,.1,100);
      camera.position.set(0,0,12);
      ringGroup=new THREE.Group(); scene.add(ringGroup);
      const redMat=new THREE.MeshStandardMaterial({color:0x8e1020,metalness:.82,roughness:.28,emissive:0x3b0008,emissiveIntensity:.8});
      const steelMat=new THREE.MeshStandardMaterial({color:0x9b9da4,metalness:.92,roughness:.22,emissive:0x24262b,emissiveIntensity:.35});
      const blackMat=new THREE.MeshStandardMaterial({color:0x15151a,metalness:.9,roughness:.34});
      const torus=(r,t,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,t,12,100),mat);m.position.set(x,y,z);ringGroup.add(m);return m};
      torus(2.35,.018,redMat);
      const ring2=torus(2.72,.009,steelMat);ring2.rotation.x=.48;ring2.rotation.y=.3;
      const ring3=torus(1.96,.012,redMat);ring3.rotation.x=-.62;ring3.rotation.y=.7;
      // A floating, blade-like insignia assembled from extruded geometry.
      const shape=new THREE.Shape();
      shape.moveTo(0,2.15);shape.lineTo(.42,.72);shape.lineTo(.22,.42);shape.lineTo(.72,-1.62);
      shape.lineTo(.08,-.92);shape.lineTo(0,-1.9);shape.lineTo(-.08,-.92);shape.lineTo(-.72,-1.62);
      shape.lineTo(-.22,.42);shape.lineTo(-.42,.72);shape.closePath();
      const geo=new THREE.ExtrudeGeometry(shape,{depth:.14,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.045,bevelThickness:.045});
      geo.center();sigil=new THREE.Mesh(geo,steelMat);sigil.scale.set(.78,.78,.78);sigil.position.z=.1;ringGroup.add(sigil);
      const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.12,1),new THREE.MeshStandardMaterial({color:0xff243b,emissive:0xe00024,emissiveIntensity:2,metalness:.5,roughness:.2}));
      core.position.z=.5;ringGroup.add(core);
      const light=new THREE.PointLight(0xb20d25,3.4,14);light.position.set(2,2,4);scene.add(light);
      const fill=new THREE.PointLight(0x71829c,1.6,16);fill.position.set(-4,-2,3);scene.add(fill);
      scene.add(new THREE.AmbientLight(0x8a8790,.7));
      const count=touch?260:650, positions=new Float32Array(count*3), speeds=[];
      for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*18;positions[i*3+1]=(Math.random()-.5)*12;positions[i*3+2]=(Math.random()-.5)*8;speeds.push(.15+Math.random()*.65)}
      const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
      dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xd52a3c,size:touch?.022:.032,transparent:true,opacity:.72,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(dust);
      const shardGeo=new THREE.BufferGeometry(), shardPositions=[];
      for(let i=0;i<(touch?20:42);i++){const a=new THREE.Mesh(new THREE.TetrahedronGeometry(.045+Math.random()*.08),i%3?redMat:blackMat);a.position.set((Math.random()-.5)*10,(Math.random()-.5)*7,(Math.random()-.5)*4);a.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);a.userData.spin=(Math.random()-.5)*.018;scene.add(a);shardPositions.push(a)}
      shards=shardPositions;
      let clock=new THREE.Clock();
      const render=()=>{
        frameId=requestAnimationFrame(render);
        const t=clock.getElapsedTime(),dt=Math.min(clock.getDelta(),.04);
        ringGroup.rotation.y=(reduced?0:t*.12)+pointerX*.2;
        ringGroup.rotation.x=Math.sin(t*.22)*.09+pointerY*.11;
        ringGroup.position.x=pointerX*.6;ringGroup.position.y=pointerY*.38+Math.sin(t*.45)*.12;
        ringGroup.scale.setScalar(1+Math.sin(t*.8)*.025);
        light.intensity=3+Math.sin(t*1.7)*.7;
        dust.rotation.y=t*.012;dust.rotation.x=Math.sin(t*.1)*.04;
        shards.forEach((s,i)=>{s.rotation.x+=s.userData.spin;s.rotation.y+=s.userData.spin*.7;s.position.y+=Math.sin(t*.25+i)*.0007});
        camera.position.x+=(pointerX*.45-camera.position.x)*.025;
        camera.position.y+=(-pointerY*.3-camera.position.y)*.025;
        camera.lookAt(0,0,0);
        renderer.render(scene,camera);
      };
      render();
      const resize=()=>{if(!renderer)return;const w=hero.clientWidth,h=hero.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.setPixelRatio(Math.min(devicePixelRatio||1,touch?1.35:1.8))};
      addEventListener('resize',resize,{passive:true});
      if(!touch)hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();pointerX=((e.clientX-r.left)/r.width-.5)*2;pointerY=((e.clientY-r.top)/r.height-.5)*2},{passive:true});
      addEventListener('scroll',()=>{scrollMix=Math.min(1,scrollY/innerHeight)},{passive:true});
    } catch(err){console.warn('3D scene fallback:',err);canvas.style.display='none'}
  } else if(canvas){canvas.style.display='none'}

  // Floating embers on the page — fewer on small screens.
  const embers=document.querySelector('.blood-particles');
  if(embers){const n=touch?12:26;for(let i=0;i<n;i++){const s=document.createElement('span');s.style.left=(Math.random()*100)+'%';s.style.bottom=(-Math.random()*30)+'px';s.style.setProperty('--t',(7+Math.random()*12)+'s');s.style.setProperty('--d',(-Math.random()*18)+'s');s.style.setProperty('--drift',(-55+Math.random()*110)+'px');embers.appendChild(s)}}

  // Tilt surfaces with real pointer input; disabled for touch and reduced motion.
  if(!touch&&!reduced){
    document.querySelectorAll('.intro-image,.chapter figure,.target-card,.city-card').forEach(el=>{
      el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(950px) rotateX(${-y*5}deg) rotateY(${x*7}deg) translateZ(9px)`});
      el.addEventListener('pointerleave',()=>el.style.transform='');
    });
    addEventListener('pointermove',e=>{const content=document.querySelector('.hero-content');if(!content||scrollY>innerHeight)return;const x=(e.clientX/innerWidth-.5),y=(e.clientY/innerHeight-.5);content.style.transform=`translate3d(${x*-9}px,${y*-6}px,0) rotateY(${x*1.5}deg) rotateX(${y*-1.2}deg)`},{passive:true});
  }

  // Original dark ambient score: layered drones, distant metallic overtones,
  // and a slow heartbeat. Starts only after the visitor taps the sound control.
  const soundButton=document.getElementById('soundToggle');
  let audioCtx=null,master=null,voices=[],musicOn=false,heartbeatTimer=null;
  const makeDrone=(freq,type,gain,detune=0)=>{
    const osc=audioCtx.createOscillator(),amp=audioCtx.createGain(),filter=audioCtx.createBiquadFilter();
    osc.type=type;osc.frequency.value=freq;osc.detune.value=detune;
    filter.type='lowpass';filter.frequency.value=type==='sawtooth'?420:780;filter.Q.value=.7;
    amp.gain.value=0;osc.connect(filter);filter.connect(amp);amp.connect(master);osc.start();
    amp.gain.setTargetAtTime(gain,audioCtx.currentTime,2.5);voices.push({osc,amp,filter});
  };
  const heartbeat=()=>{
    if(!musicOn||!audioCtx)return;
    const now=audioCtx.currentTime;
    [0,.19].forEach((offset,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.setValueAtTime(72,now+offset);o.frequency.exponentialRampToValueAtTime(38,now+offset+.16);g.gain.setValueAtTime(.0001,now+offset);g.gain.exponentialRampToValueAtTime(i?.045:.075,now+offset+.018);g.gain.exponentialRampToValueAtTime(.0001,now+offset+.22);o.connect(g);g.connect(master);o.start(now+offset);o.stop(now+offset+.24)});
  };
  async function startMusic(){
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!audioCtx){audioCtx=new AC();master=audioCtx.createGain();master.gain.value=0;master.connect(audioCtx.destination);
      const low=audioCtx.createBiquadFilter();low.type='lowpass';low.frequency.value=1100;
      makeDrone(55,'sine',.15,-7);makeDrone(55.4,'triangle',.075,5);makeDrone(82.4,'sawtooth',.018,-11);makeDrone(110,'sine',.025,9);makeDrone(164.8,'sine',.012,0);
      // Soft filtered noise creates distant wind through stone corridors.
      const buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*3,audioCtx.sampleRate),data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.24;
      const noise=audioCtx.createBufferSource(),ng=audioCtx.createGain(),nf=audioCtx.createBiquadFilter();noise.buffer=buffer;noise.loop=true;nf.type='lowpass';nf.frequency.value=260;ng.gain.value=.022;noise.connect(nf);nf.connect(ng);ng.connect(master);noise.start();
      const lfo=audioCtx.createOscillator(),lg=audioCtx.createGain();lfo.frequency.value=.07;lg.gain.value=18;lfo.connect(lg);lg.connect(nf.frequency);lfo.start();
    }
    await audioCtx.resume();musicOn=true;master.gain.cancelScheduledValues(audioCtx.currentTime);master.gain.setTargetAtTime(.72,audioCtx.currentTime,2.2);
    heartbeat();heartbeatTimer=setInterval(heartbeat,3900);
    soundButton?.classList.add('playing');soundButton?.setAttribute('aria-pressed','true');soundButton?.querySelector('.sound-label')?.replaceChildren(document.createTextNode('توقف موسیقی تاریک'));
  }
  function stopMusic(){
    if(!audioCtx)return;musicOn=false;clearInterval(heartbeatTimer);master.gain.setTargetAtTime(0,audioCtx.currentTime,.7);
    soundButton?.classList.remove('playing');soundButton?.setAttribute('aria-pressed','false');soundButton?.querySelector('.sound-label')?.replaceChildren(document.createTextNode('پخش موسیقی تاریک'));
  }
  soundButton?.addEventListener('click',()=>musicOn?stopMusic():startMusic());
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&musicOn)stopMusic()});
})();
