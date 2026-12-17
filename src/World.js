import { OrthographicCamera, PCFShadowMap, WebGLRenderer } from 'three';
import { gsap } from 'gsap';
import { studio } from './Models';

export function renderWorld(canvas, stages, state){
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  const camera=new OrthographicCamera(-5,5,4,-4,.1,60);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=PCFShadowMap;
  renderer.autoClear=false;
  const {build,dispose}=studio();
  const sets=new Map();
  let x=0,y=0,u=0,v=0,hover=-1,dirty=true,last=0,frame,width,height;
  let slow=0, pixel=Math.min(window.devicePixelRatio||1,1.65);
  let started=performance.now();
  const clamp=n=>Math.max(-1,Math.min(1,n));
  const move=e=>{
    x=clamp(e.clientX/width*2-1);y=clamp(e.clientY/height*2-1);
    hover=stages.findIndex(s=>s.contains(e.target));
  };
  const reset=()=>{x=y=0;hover=-1};
  const refresh=()=>{dirty=true};
  const observer=new ResizeObserver(refresh);
  stages.forEach(s=>observer.observe(s.parentElement));
  window.addEventListener('pointermove',move,{passive:true});
  window.addEventListener('pointerdown',move,{passive:true});
  window.addEventListener('pointercancel',reset);
  document.addEventListener('pointerleave',reset);
  window.addEventListener('scroll',refresh,{passive:true});
  function pose(index,set,t,still){
    const {parts:b,charms,model}=set;
    const {colour,gift,note,asleep}=state.current;
    const turn=state.current.turns[index];
    if(set.turn!==turn || set.asleep!==asleep || set.still!==still){
      set.repeat=gift==='hug' && set.lastGift==='hug';
      set.lastGift=gift;
      set.turn=turn;set.asleep=asleep;set.still=still;set.start=t;
    }
    const age=still?10:t-set.start;
    const step=Math.min(1,age*1.55);
    const ease=1-Math.pow(1-step,3);
    const bounce=Math.sin(step*Math.PI);
    const now=still?0:t;
    charms.forEach((o,j)=>{
      o.rotation.set(.13*Math.cos(now+j),.46*Math.sin(now+j)+u*.31,.23*Math.sin(now*.6+j));
      o.position.y=o.userData.y+.105*Math.sin(now*1.2+j)-v*.16;
      o.position.x=o.userData.x+u*.23;
    });
    if(b.quilt)b.quilt.position.z=asleep&&index===4?-.41*ease:0;
    if(b.dresses)b.dresses.forEach((d,i)=>{
      const selected=colour===(i?'Golden':'Green');
      d.rotation.z=.023*Math.sin(now*1.3+i)+u*.033+(selected?.11*bounce:0);
      d.position.z=.14+(selected?.68*ease:0);
    });
    if(index===2){
      const hugging=gift==='hug';
      const open=set.repeat?1:gift?ease:0;
      b.hug.visible=hugging;
      if(hugging)b.poseHug(t,age,set.repeat,still);
      b.base.scale.y=hugging?1-.52*open:1;
      b.lid.visible=!hugging||open<1;
      b.lid.scale.setScalar(hugging?1-open:1);
      b.lid.position.set(-1.42*open,1.91+1.23*open,-1.58*open);
      b.lid.rotation.set(-.83*open,0,.41*open);
      b.cushion.visible=gift==='kiss';
      b.cushion.scale.setScalar(.46+.6*ease+.22*bounce);
      b.cushion.position.y=1.22+1.54*ease+.084*Math.sin(now*2);
      b.flowers.visible=gift==='flowers';
      b.flowers.position.y=.51+ease;
      b.petals.forEach((o,j)=>{o.rotation.x=1.47*Math.max(0,1-Math.max(0,age-(j%6)*.081)*1.47)});
      model.rotation.y=.12+u*.077;
    }
    if(index===3){
      b.letter.visible=!!note;
      b.lid.position.set(.95*bounce,3.65+.83*bounce,-1.28*bounce);
      b.lid.rotation.z=-.74*bounce;
      b.letter.position.set(-1.51*ease,2.31+2.12*ease,.78*ease);
      b.letter.rotation.z=-.14-.49*bounce;
      b.letter.scale.y=.3+.7*ease;
      model.rotation.z=note?.042*Math.sin(step*2*Math.PI):0;
    }
  }
  let previousState;
  function paint(ms){
    frame=requestAnimationFrame(tick);
    const still=state.current.still;
    if(previousState!==state.current){dirty=true;previousState=state.current}
    if(width!==canvas.clientWidth||height!==canvas.clientHeight){
      width=canvas.clientWidth;height=canvas.clientHeight;
      renderer.setPixelRatio(pixel);renderer.setSize(width,height,false);dirty=true;
    }
    if(document.hidden||(!dirty&&(still||ms-last<(width<760?30:15))))return;
    if(ms-last>48 && !still && ++slow>=12 && pixel>.8){
      pixel=Math.max(.8,pixel*.8);renderer.setPixelRatio(pixel);slow=0;
    }
    last=ms;dirty=false;
    u=still?0:u+(x-u)*.095;v=still?0:v+(y-v)*.095;
    renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);
    stages.forEach((s,i)=>{
      const {left,top,bottom,width:w,height:h}=s.getBoundingClientRect();
      if(bottom<0||top>height||w<1||h<1)return;
      if(i===2&&still&&state.current.gift==='hug'){
        s.classList.remove('ready');
        return;
      }
      if(!sets.has(i))sets.set(i,build(i));
      const set=sets.get(i);
      const room=i===0||i===4;
      const progress=still?0:clamp((top+h/2-height/2)/height);
      const zoom=still?0:(hover===i?.025:0);
      set.zoom=still?0:(set.zoom||0)*.9+.1*zoom;
      const entrance=i===0&&!still?Math.max(0,1-(ms-started)/1250)**3:0;
      const size=[9.75,9.12,7.98,7.62,9.75][i]*(1-set.zoom+.065*Math.abs(progress)+.095*entrance);
      camera.left=-size/2;camera.right=size/2;
      camera.top=size*h/w/2;camera.bottom=-camera.top;
      const aim=[1.93,2.37,2.06,2.18,1.93][i];
      camera.position.set((room?5.68:1.54)+u*.88+progress*2.65+entrance*2,aim+(room?4.94:2.59)+v*.54,11);
      camera.lookAt(0,aim,0);camera.updateProjectionMatrix();
      pose(i,set,ms/1000,still);
      renderer.setViewport(left,height-bottom,w,h);renderer.setScissor(left,height-bottom,w,h);
      renderer.render(set.scene,camera);
      s.classList.add('ready');
    });
  }
  function tick(ms){
    try{paint(ms)}catch(err){console.warn('Using illustrated fallback',err);stop()}
  }
  function stop(){
    cancelAnimationFrame(frame);
    observer.disconnect();window.removeEventListener('scroll',refresh);
    window.removeEventListener('pointermove',move);window.removeEventListener('pointerdown',move);
    window.removeEventListener('pointercancel',reset);document.removeEventListener('pointerleave',reset);
    canvas.removeEventListener('webglcontextlost',stop);
    stages.forEach(s=>s.classList.remove('ready'));
    dispose(sets.values());renderer.dispose();canvas.style.visibility='hidden';
  }
  canvas.style.visibility='visible';
  canvas.addEventListener('webglcontextlost',stop);
  frame=requestAnimationFrame(tick);
  return stop;
}

export function trails(root){
  let last=0;
  function sprinkle(e){
    const tap=e.type==='click';
    if(!tap && (performance.now()-last<95||e.pointerType==='touch'))return;
    if(!e.clientX&&!e.clientY)return;
    last=performance.now();
    for(let j=0;j<(tap?9:1);j++){
      const o=document.createElement('span');
      o.textContent=j%3===1?'✦':'♥';
      root.appendChild(o);
      const a=Math.random()*6.28,d=tap?48+Math.random()*57:19;
      gsap.fromTo(o,{x:e.clientX-6,y:e.clientY-10,scale:tap?1:.69,opacity:.84},
        {x:e.clientX+Math.cos(a)*d,y:e.clientY+Math.sin(a)*d-39,rotation:66*Math.random()-33,scale:.35,opacity:0,duration:.91,onComplete:()=>o.remove()});
    }
  }
  window.addEventListener('pointermove',sprinkle);window.addEventListener('click',sprinkle);
  return ()=>{
    window.removeEventListener('pointermove',sprinkle);window.removeEventListener('click',sprinkle);
    if(root.children.length)gsap.killTweensOf(Array.from(root.children));
    root.replaceChildren();
  };
}





