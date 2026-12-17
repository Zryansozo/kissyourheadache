import * as T from 'three';

// Paired plush figures. Arms rotate around the shoulder, heads around the neck.
export function cuddle(parent,{live,group,ball,wire,mesh,charm}){
  const blue='#18798c', milk='#fff0c4', yellow='#ffb420', bill='#ffdf91', blush='#ef8789', ink='#482738';
  const root=live(parent),pair=group(root);
  const pad=ball(root,'#ff8eb5',0,.02,0,2.18,.34,1.42);
  ball(root,'#ffd0df',0,.05,0,2.21,.115,1.45);
  const bear=group(pair,-.48,.1,-.13);
  ball(bear,blue,0,1.31,0,1.45,1.37,1.08);
  ball(bear,milk,.12,1.24,.384,1.212,1.15,.848);
  const head=group(bear,-.155,2.64,.03);
  ball(head,blue,0,0,0,1.19,1.002,.945);
  for(const side of [-1,1]){
    const ear=mesh(head,new T.ConeGeometry(.338,.826,32),blue,.883*side,.757,-.046);
    ear.rotation.z=-side*.51;
  }
  // Project the two rounded lobes of the cream face onto the head.
  const mask=new T.PlaneGeometry(1,1,48,24);
  const pos=mask.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)*2.04;
    const upper=.49-.5*Math.pow((Math.abs(x)-.52)/.52,2);
    const lower=-.805*Math.sqrt(Math.max(0,1-(x/1.02)**2));
    const y=lower+(upper-lower)*(pos.getY(i)+.5);
    pos.setXYZ(i,x,y,.963*Math.sqrt(Math.max(.01,1-(x/1.19)**2-y*y)));
  }
  mask.computeVertexNormals();mesh(head,mask,milk,0,0,0);
  for(const side of [-1,1]){
    const eye=group(head,.46*side,.02,.895);eye.rotation.y=side*.31;
    wire(eye,ink,[[-.166,.013,0],[0,-.015,.009],[.166,.013,0]],.021);
    const cheek=ball(head,blush,.64*side,-.148,.812,.15,.071,.033);
    cheek.rotation.y=side*.46;
    const tooth=mesh(head,new T.ConeGeometry(.048,.124,12),'#ffffff',.267*side,-.147,.935);
    tooth.rotation.z=-side*.17;
    const leg=group(bear,side*1.12,.508,.829);
    leg.rotation.set(-.32,side*.38,-side*.35);
    ball(leg,blue,0,0,-.073,.53,.567,.52);
    ball(leg,milk,0,0,.226,.485,.518,.312);
    ball(leg,'#b98565',0,-.054,.506,.27,.284,.054);
    for(let n=-1;n<=1;n++)mesh(leg,new T.ConeGeometry(.079,.221,14),milk,n*.166,.49-Math.abs(n)*.036,.24).rotation.z=-n*.23;
  }
  wire(head,ink,[[-.326,-.19,.914],[0,-.26,.943],[.326,-.19,.914]],.018);
  const left=group(bear,-1.03,1.92,.182);
  const right=group(bear,1.05,1.81,-.18);
  // Far arm behind the duck, curling around its back.
  ball(right,blue,.48,-.32,.28,.934,.409,.43).rotation.z=-.25;
  ball(right,blue,1.15,-.655,.81,.381,.381,.78).rotation.y=-.29;
  ball(right,blue,1.055,-.84,1.486,.428,.308,.373).rotation.z=.22;
  const duck=group(pair,1.02,.31,.91);
  ball(duck,yellow,0,.725,0,.81,.849,.668);
  for(const i of [-1,1]){
    const foot=group(duck,i*.395,.106,.337);
    foot.rotation.y=i*.42;
    for(let j=-1;j<=1;j++)ball(foot,bill,j*.118,0,.145,.145,.116,.328).rotation.y=j*.42;
    ball(foot,bill,0,0,0,.248,.12,.3);
  }
  const duckHead=group(duck,0,1.746,0);
  ball(duckHead,yellow,0,0,0,.903,.856,.84);
  for(let i=-1;i<=1;i++){
    wire(duckHead,ink,[[.08,.78,-.067],[.095+i*.073,.99,-.114],[.11+i*.22,1.136-i*i*.065,-.164]],.035);
  }
  for(const side of [-1,1]){
    const eye=group(duckHead,side*.39,.074,.757);eye.rotation.y=side*.44;
    wire(eye,ink,[[-.139,.024,0],[0,-.037,.013],[.139,.024,0]],.023);
    ball(duckHead,blush,side*.563,-.113,.658,.119,.067,.026).rotation.y=side*.66;
  }
  ball(duckHead,bill,0,-.33,.785,.464,.15,.368);
  ball(duckHead,bill,0,-.234,.83,.505,.177,.405);
  for(const i of [-1,1])ball(duckHead,'#b67b42',i*.142,-.073,.931,.021,.017,.037);
  const wing=group(duck,.508,.998,.213);
  ball(wing,yellow,-.687,-.042,.487,.864,.211,.212).rotation.y=.29;
  ball(duck,yellow,-.728,.88,-.01,.552,.204,.26).rotation.z=-.41;
  ball(left,blue,.05,-.418,.637,.448,.439,.963).rotation.x=.52;
  ball(left,blue,.128,-.802,1.223,.399,.344,.49).rotation.y=.52;
  ball(left,blue,.928,-.991,1.47,1.084,.365,.411).rotation.z=-.132;
  for(let i=-1;i<=1;i++)ball(left,milk,1.964,-1.122+i*.096,1.545,.108,.045,.057);
  const sparks=Array.from({length:9},(_,i)=>{
    const o=charm(root,i%2?'#ff507b':'#ffc754',0,0,0,.3,i%2?'heart':'star');
    o.castShadow=false;return o;
  });
  const smooth=n=>{const f=Math.min(1,Math.max(0,n));return f*f*(3-2*f)};
  return function pose(time,age,repeat,still){
    const rise=repeat?1:smooth((age-.11)/.66);
    const clasp=repeat?1:smooth((age-.56)/.63);
    const squeeze=Math.sin(Math.PI*smooth((age-(repeat?0:1.03))/.77));
    const breath=still?0:Math.sin(time*2)*.012;
    root.visible=rise>0;
    root.position.set(0,.68+.233*rise,.31);
    root.scale.setScalar(rise*1.035);
    pair.scale.set(1+.026*squeeze,1+breath-.044*squeeze,1);
    pad.scale.y=.34-.028*squeeze;
    head.rotation.set(-.075,.174,-.046-.136*clasp-.057*squeeze);
    duck.position.x=1.4-.54*clasp-.057*squeeze;
    duckHead.rotation.set(-.13,-.37,.018+.208*clasp+.041*squeeze);
    duckHead.position.x=-.08*clasp;
    left.rotation.set(-.03*clasp, -.32*(1-clasp)+.025*squeeze, -.62*(1-clasp)+.104*squeeze);
    right.rotation.y=.18-.13*clasp-.05*squeeze;
    wing.rotation.z=.62*(1-clasp)-.175*clasp-.065*squeeze;
    sparks.forEach((o,i)=>{
      const f=smooth((age-(repeat?0:.83)-i*.069)/1.18);
      const side=i%4<2?-1:1;
      o.visible=!still&&f>0&&f<1;
      o.position.set(side*(1.8+f*(.72+i%3*.19)),1.89+f*1.76,.93);
      o.rotation.z=side*(.47-f*.84);
      o.scale.setScalar(Math.sin(Math.PI*f)*(i%2?.39:.275));
    });
  };
}





