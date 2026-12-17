import { cuddle } from './Cuddle';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const pink='#ff91ae', hot='#f44f81', cream='#fff3df', rose='#df537c', gold='#ffc754', oak='#e99b7d', mint='#80c69b';
const pi=Math.PI;
function place(parent,o,x,y,z){
  o.position.set(x,y,z);parent.add(o);return o;
}
function group(p,x=0,y=0,z=0){return place(p,new T.Group(),x,y,z)}
function shapeGeometry(kind){
  const s=new T.Shape();
  if(kind==='heart'){
    s.moveTo(0,-.45);s.bezierCurveTo(-1,.23,-.32,.72,0,.28);s.bezierCurveTo(.32,.72,1,.23,0,-.45);
  }else{
    for(let i=0;i<10;i++){
      const a=i*pi/5,r=i%2?.29:.51;
      s[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
    }s.closePath();
  }
  const g=new T.ExtrudeGeometry(s,{depth:.11,bevelThickness:.12,bevelSize:.062,bevelSegments:5,curveSegments:12});
  g.center();return g;
}
// Combine fixed parts, keeping moving parts and transparent surfaces separate.
function batch(root){
  root.updateMatrixWorld(true);
  const bins=new Map();
  root.traverse(o=>{
    if(!o.isMesh || o.material.transparent || o.material.map)return;
    for(let n=o;n;n=n.parent)if(n.userData.live)return;
    if(!bins.has(o.material))bins.set(o.material,[]);
    bins.get(o.material).push(o);
  });
  for(const [mat,items] of bins){
    if(items.length<2)continue;
    const parts=items.map(o=>{
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);o.removeFromParent();return g;
    });
    const mesh=new T.Mesh(mergeGeometries(parts),mat);
    mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
    parts.forEach(g=>g.dispose());
  }
}
export function studio(){
  const geometries=new Map(),materials=new Map();
  function cached(id,make){
    if(!geometries.has(id))geometries.set(id,make());
    return geometries.get(id);
  }
  function material(c){
    if(typeof c!=='string')return c;
    if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.56,metalness:c===gold?.22:0}));
    return materials.get(c);
  }
  function mesh(p,g,c,x,y,z){
    const o=place(p,new T.Mesh(g,material(c)),x,y,z);
    o.castShadow=!o.material.transparent && !o.material.map;o.receiveShadow=true;
    return o;
  }
  function box(p,c,x,y,z,w,h,d,r=.06){
    return mesh(p,cached([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,2,r)),c,x,y,z);
  }
  function ball(p,c,x,y,z,w,h=w,d=w){
    const o=mesh(p,cached('sphere',()=>new T.SphereGeometry(1,20,14)),c,x,y,z);
    o.scale.set(w,h,d);return o;
  }
  function round(p,c,x,y,z,r,h,b=r){
    return mesh(p,cached('tube'+[r,h,b],()=>new T.CylinderGeometry(r,b,h,40)),c,x,y,z);
  }
  function charm(p,c,x,y,z,size,kind='heart'){
    const o=mesh(p,cached(kind,()=>shapeGeometry(kind)),c,x,y,z);
    o.scale.setScalar(size);return o;
  }
  function wire(p,c,pts,r=.024){
    const curve=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
    return mesh(p,new T.TubeGeometry(curve,22,r,7,false),c,0,0,0);
  }
  function live(p,...xyz){const o=group(p,...xyz);o.userData.live=true;return o}
  function bow(p,x,y,z,k,c=hot){
    const b=group(p,x,y,z);b.scale.setScalar(k);
    for(const i of [-1,1]){
      ball(b,c,.32*i,0,0,.34,.285,.17).rotation.z=.24*i;
      ball(b,c,.21*i,-.24,0,.12,.32,.07).rotation.z=.52*i;
    }
    ball(b,c,0,0,.12,.185,.21,.155);
  }
  function starLights(p){
    const pts=[];
    for(let i=0;i<=18;i++){
      const x=-2.94+i*.327,y=3.99-.55*Math.abs(Math.sin(i*pi/9));
      pts.push([x,y,-1.83]);
      if(i%2===1)charm(p,glow,x,y-.11,-1.83,.22,'star');
      else ball(p,cream,x,y,-1.83,.06);
    }
    wire(p,oak,pts,.014);
  }
  function plant(p,x,y,z){
    const pot=group(p,x,y,z);
    round(pot,cream,0,.175,0,.204,.35,.14);
    round(pot,pink,0,.314,0,.22,.08);
    for(let i=-1;i<=1;i++){
      ball(pot,mint,i*.116,.5,0,.09,.24,.065).rotation.z=-i*.65;
      const f=group(pot,i*.24,.8-i*i*.12,.044);
      for(let j=0;j<5;j++)ball(f,i?pink:cream,.09*Math.sin(j*1.257),.09*Math.cos(j*1.257),0,.073);
      ball(f,gold,0,0,.045,.059);
    }
  }
  function sky(p,night){
    const w=group(p,.76,2.36,-2.17);
    const cv=document.createElement('canvas');cv.width=256;cv.height=256;
    const ctx=cv.getContext('2d'), gradient=ctx.createLinearGradient(0,0,0,256);
    gradient.addColorStop(0,night?'#3e3069':'#86cdfd');gradient.addColorStop(1,night?'#ba77b3':'#ffe8f0');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
    for(const [x,y] of [[24,111],[183,155],[41,201],[224,82]]){
      ctx.fillStyle=night?'#ad95da':'#fffcf9';
      for(let i=0;i<3;i++){
        ctx.beginPath();ctx.arc(x+i*21,y+(i===1?-9:0),i===1?19:13,0,2*pi);ctx.fill();
      }
    }
    if(night){
      ctx.fillStyle='#ffe9b2';
      ctx.beginPath();ctx.arc(171,59,23,0,2*pi);ctx.fill();
      for(let i=0;i<26;i++)ctx.fillRect(16+(i*71)%220,8+(i*39)%140,3,3);
    }
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
    box(w,cream,0,0,0,2.46,2.61,.21,.105);
    mesh(w,new T.PlaneGeometry(2.2,2.37),new T.MeshBasicMaterial({map}),0,0,.111);
    box(w,cream,0,0,.15,.078,2.5,.09);
    box(w,cream,0,.05,.15,2.26,.085,.09);
    box(w,cream,0,-1.27,.14,2.72,.155,.56);
    for(const i of [-1,1]){
      for(let j=0;j<4;j++){
        const cloth=group(w,i*(1.03+j*.104),0,.31+.06*(j%2));
        ball(cloth,j%2?'#ffbbcb':pink,-.1*i,.61,0,.19,.85,.15).rotation.z=i*.19;
        ball(cloth,pink,-.05*i,-.692,0,.156,.59,.16).rotation.z=-i*.18;
      }
      bow(w,1.19*i,-.21,.55,.49,hot);
    }
  }
  const glow=new T.MeshBasicMaterial({color:'#fff3a9'});
  function room(p,night){
    // Birch floor, striped walls and painted trim.
    box(p,'#dc738b',0,-.23,0,6.52,.46,5.18,.22);
    box(p,cream,0,-.067,0,6.43,.25,5.08,.12);
    for(let i=0;i<12;i++)box(p,i%2?'#ffd7b4':'#ffe1c2',0,.045,-2.2+i*.4,6.24,.11,.398,.024);
    for(let i=0;i<2;i++){
      const wall=group(p,i?-3.08:0,2.15,i?0:-2.38);
      wall.rotation.y=i?pi/2:0;
      const w=i?4.96:6.34;
      box(wall,'#ffcfda',0,0,0,w,4.31,.22,.09);
      for(let x=-w/2+.18;x<w/2;x+=.38)box(wall,'#ffbdce',x,0,.111,.155,4.18,.008,0);
      for(const y of [-1.95,2.1])box(wall,'#fff1df',0,y,0,w+.08,.181,.34);
      box(wall,'#ff9fb4',w/2-.05,0,0,.132,4.34,.27);
      box(wall,pink,0,2.2,0,w+.12,.115,.39);
    }
    sky(p,night);starLights(p);
    // Bed
    const bed=group(p,-1.38,.12,0);
    for(const x of [-1.06,1.06])for(const z of [-1.58,1.58]){
      round(bed,oak,x,.34,z,.096,.67);
      ball(bed,gold,x,.76,z,.132);
    }
    box(bed,oak,0,.32,0,2.27,.28,3.41,.12);
    box(bed,cream,0,.58,0,2.27,.39,3.4,.18);
    box(bed,cream,0,.945,-1.8,2.38,1.88,.29,.14);
    for(let i=-2;i<=2;i++)box(bed,pink,i*.42,1.1,-1.65,.44,1.28-i*i*.082,.29,.145);
    for(const i of [-1,1])box(bed,cream,i*.51,1,-1.15,.94,.53,.78,.255).rotation.x=-.45;
    const pillow=charm(bed,hot,0,1.24,-.75,.86);pillow.scale.z=1.55;pillow.rotation.x=-.22;
    const quilt=live(bed,0,0,0);
    box(quilt,pink,0,.74,.54,2.43,.42,2.54,.18);
    for(let j=0;j<5;j++)for(let i=0;i<5;i++){
      const c=(i+j)%2?'#ffb6c8':'#ff93b2';
      box(quilt,c,(i-2)*.48,.908,.53+(j-2)*.49,.492,.17,.5,.08);
      if((i+j)%2)ball(quilt,cream,(i-2)*.48,.993,.53+(j-2)*.49,.055,.012,.055);
    }
    box(quilt,cream,0,.95,-.54,2.5,.22,.34,.11);
    // Shelves and wall art
    const shelf=group(p,-2.9,2.44,-.52);shelf.rotation.y=pi/2;
    box(shelf,cream,0,0,.11,2.65,.125,.55);
    for(let i=0;i<5;i++)box(shelf,[hot,pink,mint,cream,gold][i],-.99+.159*i,.35,.21,.146,.55+.05*(i%3),.31,.025);
    plant(shelf,.71,.08,.22);
    const picture=group(p,-2.88,2.09,1.59);picture.rotation.y=pi/2;
    box(picture,oak,0,0,0,.96,1.24,.14);
    box(picture,cream,0,0,.08,.82,1.1,.06);
    charm(picture,hot,0,0,.18,.52);
    // Oval mirror, drawers, handles, perfume bottles and stool
    const v=group(p,2.39,.115,-.44);v.rotation.y=-.46;
    box(v,'#ffb9c7',0,.53,0,1.75,1.01,.81);
    for(let i=0;i<2;i++){
      box(v,cream,0,.34+.44*i,.425,1.62,.39,.075);
      ball(v,gold,0,.34+.44*i,.51,.075);
    }
    box(v,cream,0,1.09,0,1.98,.18,1.03);
    ball(v,hot,0,1.99,-.3,.75,.92,.11);
    ball(v,'#bfe0ff',0,1.99,-.255,.665,.825,.115);
    bow(v,0,2.8,-.13,.51);
    for(let i=0;i<3;i++){
      const x=.3+i*.21;
      ball(v,[pink,mint,'#dc9dd4'][i],x,1.31,.175,.105,.15,.11);
      round(v,gold,x,1.485,.175,.054,.08);
    }
    plant(v,-.61,1.17,.05);
    round(v,oak,0,.31,1.08,.27,.61,.34);
    ball(v,hot,0,.625,1.08,.48,.14,.48);
    // Glowing lamp
    const l=group(p,.354,.11,-1.55);
    round(l,cream,0,.41,0,.409,.81);
    round(l,oak,0,.84,0,.45,.09);
    round(l,gold,0,1.13,0,.047,.52);
    round(l,glow,0,1.49,0,.214,.45,.39);
    ball(l,gold,0,1.73,0,.074);
    place(l,new T.PointLight(0xffad68,night?4:1,3),0,1.32,.18);
    const rug=group(p,1.2,.125,1.22);
    for(let j=0;j<16;j++)ball(rug,cream,1.28*Math.sin(j*pi/8),0,.92*Math.cos(j*pi/8),.31,.043,.263);
    ball(rug,cream,0,0,0,1.34,.06,1);
    ball(rug,'#ffa3bc',0,.044,0,1.26,.05,.94);
    return {quilt};
  }

  function wardrobe(p){
    box(p,oak,0,0,0,5.12,.37,2,.16);
    box(p,'#ffcfda',0,2.24,-.88,4.96,4.49,.24);
    for(const i of [-1,1]){
      box(p,cream,2.44*i,2.3,0,.23,4.65,1.83);
      const door=group(p,2.44*i,2.34,.92);
      door.rotation.y=-i*.78;
      box(door,pink,.56*i,0,0,1.15,4.52,.235);
      box(door,cream,.56*i,0,.115,.93,4.21,.08);
      charm(door,hot,.56*i,1.42,.19,.44);
      ball(door,gold,.89*i,0,.22,.113);
    }
    box(p,cream,0,4.64,0,5.36,.36,2.11,.16);
    bow(p,0,4.82,1,1.1);
    round(p,gold,0,4.1,0,.047,4.8).rotation.z=pi/2;
    const dresses=[mint,'#ffba46'].map((color,j)=>{
      const d=live(p,j===0?-1.14:1.14,4.08,.14);
      wire(d,oak,[[-.11,.01,0],[0,.12,0],[.1,.02,0],[0,-.22,0],[-.72,-.56,0],[0,-.55,0],[.72,-.56,0],[.1,-.24,0]],.045);
      for(const i of [-1,1]){
        const sleeve=group(d,i*.75,-1.19,0);sleeve.rotation.z=i*.31;
        box(sleeve,cream,0,0,0,.35,1.34,.4,.14);
        box(sleeve,color,0,-.6,0,.37,.18,.42);
      }
      box(d,color,0,-1.04,0,1.28,1.18,.46,.18);
      for(const i of [-1,1])box(d,cream,i*.195,-.716,.234,.156,.83,.11).rotation.z=-i*.591;
      box(d,cream,-.26,-1.219,.232,.125,.672,.1).rotation.z=-.81;
      const skirt=round(d,color,0,-2.478,0,.561,2,.909);
      skirt.scale.z=.5;
      box(d,rose,0,-1.526,0,1.24,.205,.72);
      box(d,gold,0,-1.5,.384,.17,.18,.064);
      for(let i=-3;i<=3;i++){
        const z=.427*Math.sqrt(1-i*i*.073);
        ball(d,cream,i*.227,-3.33,z,.037);
      }
      return d;
    });
    return {dresses};
  }
  function packageModel(p){
    const base=live(p);
    box(base,pink,0,.88,0,3.16,1.71,2.5,.18);
    box(base,'#be416a',0,1.73,0,2.92,.06,2.28);
    box(base,cream,0,.88,0,.52,1.71,2.535);
    charm(base,hot,0,.87,1.35,.6);
    const lid=live(p,0,1.91,0);
    box(lid,hot,0,0,0,3.43,.53,2.71,.14);
    box(lid,cream,0,0,0,.54,.56,2.74);
    bow(lid,0,.53,.07,1.52,cream);
    const cushion=live(p,0,2.71,.4);
    const h=charm(cushion,hot,0,0,0,1.97);h.scale.z=3.1;
    charm(cushion,pink,0,.02,.56,.74);
    const flowers=live(p,0,1.62,0),petals=[];
    for(let j=-1;j<=1;j++){
      const stem=group(flowers,j*.18,0,0);stem.rotation.z=-j*.39;
      const top=j?1.48:2.02;
      round(stem,mint,0,top/2,0,.045,top);
      ball(stem,mint,j*.24,.62,.02,.15,.47,.11).rotation.z=-.6*j;
      const lily=group(stem,0,top,.23);lily.rotation.x=-.4;
      for(let i=0;i<6;i++){
        const axis=group(lily);axis.rotation.z=i*pi/3;
        const petal=group(axis);petals.push(petal);
        const geo=cached('petal',()=>{
          const g=new T.SphereGeometry(1,16,16),pos=g.attributes.position;
          for(let k=0;k<pos.count;k++){
            const y=pos.getY(k);
            pos.setXYZ(k,pos.getX(k)*.27*(1-Math.abs(y)*.78),.43*(1+y),.085*pos.getZ(k)-.203*y*y);
          }
          g.computeVertexNormals();return g;
        });
        mesh(petal,geo,j?cream:pink,0,0,0);
        ball(petal,hot,0,.26,.08,.028,.241,.025);
        ball(axis,oak,0,.14,.201,.037,.071,.039);
      }
      ball(lily,gold,0,0,.12,.111);
    }
    const hug=live(p);
    const poseHug=cuddle(hug,{live,group,ball,wire,mesh,charm});
    return {base,lid,flowers,cushion,petals,hug,poseHug};
  }
  function glassJar(p){
    const glass=new T.MeshPhongMaterial({color:'#ffedf9',transparent:true,opacity:.24,shininess:95,specular:0xffffff,depthWrite:false});
    const path=[[0,0],[1.21,.015],[1.41,.11],[1.5,.32],[1.5,2.61],[1.44,2.81],[1.18,3.01],[1.14,3.16],[1.14,3.51]];
    mesh(p,new T.LatheGeometry(path.map(a=>new T.Vector2(...a)),56),glass,0,0,0);
    const edge=new T.MeshPhongMaterial({color:'#fff5fc',transparent:true,opacity:.68});
    for(const [y,r] of [[.16,1.355],[3.15,1.158],[3.46,1.15]])mesh(p,new T.TorusGeometry(r,.073,12,50),edge,0,y,0).rotation.x=pi/2;
    for(let i=0;i<38;i++){
      const t=i*2.4;
      const n=group(p,Math.sin(t)*.95,.39+Math.floor(i/7)*.381,Math.cos(t)*.95);
      n.rotation.set(-.265, t, Math.sin(i*4)*.58);
      box(n,[cream,'#ffc758','#ff86aa','#dbb2ff',mint][i%5],0,0,0,.851,.556,.213,.065);
      charm(n,hot,0,0,.127,.211);
    }
    round(p,hot,0,3.151,0,1.168,.145);
    bow(p,.18,3.11,1.194,1.084);
    const lid=live(p,0,3.65,0);
    round(lid,oak,0,0,0,1.24,.31);
    round(lid,pink,0,.15,0,1.22,.067);
    const letter=live(p,0,2,0);
    box(letter,cream,0,0,0,1.26,.83,.1);
    charm(letter,hot,0,0,.069,.35);
    for(let i=0;i<2;i++)ball(p,edge,-.845-i*.223,2.01,.31+(i?.76:.96),.052,.511-i*.21,.055);
    return {lid,letter};
  }
  function build(index){
    const scene=new T.Scene(),model=group(scene),night=index===4;
    const parts=[room,wardrobe,packageModel,glassJar,room][index](model,night);
    batch(model);
    const light=place(scene,new T.DirectionalLight(0xfff1e5,night?1.05:2.08),4,8,6);
    light.castShadow=true;
    Object.assign(light.shadow.camera,{left:-6,right:6,bottom:-6,top:6,near:.1,far:25});
    light.shadow.mapSize.set(1024,1024);light.shadow.bias=-.0007;light.shadow.normalBias=.021;light.shadow.radius=3;
    light.shadow.autoUpdate=false;light.shadow.needsUpdate=true;
    scene.add(new T.HemisphereLight(night?0xbbbfff:0xfff4f7,night?0xbd6899:0xffc2ca,night?1.22:1.94));
    const charms=[[-2.56,4.97,-.56,.45],[-2.29,3.82,2.71,.45],[3.62,3.56,-.23,.62],[3.72,1.92,.27,.42],[-.58,5.18,0,.36]].map(([x,y,z,r],j)=>{
      const o=charm(scene,j%2?hot:gold,x,y,z,r,j%2?'heart':'star');
      if(index===2||index===3){
        o.position.x=x*.79;
        o.position.y=y*.775+.12;
      }
      o.castShadow=false;o.userData.y=o.position.y;o.userData.x=o.position.x;return o;
    });
    return {scene,light,model,parts,charms};
  }
  function dispose(sets){
    for(const {scene,light} of sets){
      light.shadow.dispose();
      scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});
    }
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());glow.dispose();
  }
  return {build,dispose};
}






