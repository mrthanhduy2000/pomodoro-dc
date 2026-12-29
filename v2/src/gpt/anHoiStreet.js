import { MAP_ROADS, streetIntersectsEnvelope } from '../engine/hoianMap.js';

// Most southern lots are outside the outline survey. These shallow stage sets
// follow the street axis and are never lots, candidates or saved buildings.
const axis=MAP_ROADS.find(r=>r.id===160628079).points.slice().reverse();
const kinds=['ochreGallery','indigoShutters','teaHouse','timberGallery'];
const iron='#25443e',nightWood='#472e24',teak='#80442c',cream='#ebd4aa';

function facade(kit,kind) {
  const {box,face,lantern,ellipsoid}=kit;
  const wall=['#e2a036','#efbc57','#cd8539','#ffd378'][kind];
  const roof=['#634c40','#554f45','#875440','#4b413a'][kind];
  const wood=kind===1?'#365751':nightWood;
  const h=[1.5,1.38,.87,1.57][kind],w=.82;
  const plane=(color,x,y,z,width,height,lit=false)=>face(color,[
    [x-width/2,y,z],[x-width/2,y+height,z],[x+width/2,y+height,z],[x+width/2,y,z]
  ],lit);
  box('#908777',[0,.025,0],[1.64,.192,2.42]);
  box(wall,[0,(h+.11)/2,.21],[1.59,h-.11,1.68]);
  box('#867664',[0,.154,-.74],[1.59,.09,.30]);
  // A shaded entry three bays wide. Warm panes share the dusk response of the lamps.
  for(const x of [-.48,0,.48]) {
    plane(wood,x,.19,-.637,.43,.51);
    plane(x===0?'#8a5126':'#6b3f21',x,.37,-.644,.345,.27,true);
    for(const dx of [-.09,0,.09])plane(wood,x+dx,.36,-.65,.013,.31);
    plane(wood,x,.55,-.651,.35,.014);
    plane(teak,x,.235,-.644,.333,.094);
    if(kind!==2) {
      plane(wood,x,.88,-.64,.295,h-1);
      plane('#b76a31',x,.965,-.648,.245,h-1.13,true);
      for(const s of [-1,1]) {
        box(wood,[x+.174*s,(h+.76)/2,-.69],[.088,h-1,.089]);
        for(let i=0;i<6;i++)plane(kind===1?'#598277':'#9a5a35',x+.174*s,.914+i*(h-1)/7,-.739,.077,.013);
      }
      plane(wood,x,.935,-.655,.022,h-1.046);
    }
  }
  for(const x of [-.724,-.24,.24,.724]) {
    box(wood,[x,h/2+.04,-.919],[.047,h-.04,.053]);
    box('#a19a85',[x,.183,-.919],[.08,.134,.08]);
    box(teak,[x,.685,-.919],[.077,.047,.086]);
  }
  box(wood,[0,.743,-.893],[1.59,.071,.177]);
  if(kind!==2) {
    box(kind===1?cream:teak,[0,.805,-.836],[1.635,.082,.565]);
    for(let i=0;i<23;i++)box(wood,[(i-11)*.068,.944,-1.068],[.019,.19,.022]);
    box(wood,[0,1.045,-1.068],[1.592,.037,.041]);
    face(roof,[[-w,.885,-.622],[w,.885,-.622],[w,.757,-1.185],[-w,.757,-1.185]]);
    box(nightWood,[0,.751,-1.174],[1.64,.035,.034]);
  }
  const ridge=h+.37;
  for(const side of [-1,1]) {
    const end=side*1.18;
    // Close the rake up to the actual roof pitch and finish exposed returns.
    face(wall,[[side*.795,h,-1.18],[side*.795,ridge,0],[side*.795,h,1.18]]);
    for(const z of [-.26,.56]) {
      const x=side*.8;
      for(const low of (kind===2?[.34]:[.34,.916])){
        box(cream,[x,low-.012,z],[.033,.043,.412]);
        box(wood,[x,low+.158,z],[.017,.334,.362]);
        for(const off of [-.083,.083]){
          box(kind===1?'#4a6857':'#624230',[x*1.009,low+.158,z+off],[.016,.293,.148]);
          for(let i=0;i<8;i++)box(kind===1?'#748570':teak,[x*1.017,low+.037+i*.033,z+off],[.011,.012,.132]);
        }
      }
    }
    box('#97816e',[side*.798,.196,.21],[.03,.153,1.68]);
    for(const z of [-.633,1.045])box(cream,[side*.799,(h+.13)/2,z],[.032,h-.12,.055]);
    face(roof,[[-w,h,end],[w,h,end],[w,ridge,.001],[-w,ridge,.001]]);
    box(roof,[0,h-.018,end],[1.64,.052,.04]);
    // A cap and a shaded edge on each row of half-round roof tiles.
    for(let j=-10;j<=10;j++) {
      const x=j*.079;
      face(j%3?'#98735a':'#79604a',[[x-.019,h,end],[x,h+.022,end],[x,ridge+.019,0],[x-.019,ridge,0]]);
      face('#372e29',[[x,h+.022,end],[x+.018,h,end],[x+.018,ridge,0],[x,ridge+.019,0]]);
    }
  }
  box('#5b5145',[0,ridge+.014,0],[1.636,.08,.088]);
  box('#c4a488',[0,ridge+.054,0],[1.636,.014,.095]);
  for(const s of [-1,1]) {
    const x=s*.55;
    box(nightWood,[x,.693,-1.043],[.009,.159,.009]);
    lantern([x,.558,-1.043],.072,kind===1?'#ffab35':'#ed4027',kind===3?1.38:1);
    if(kind!==2)lantern([s*.311,h-.166,-1.043],.058,kind===0?'#ea4732':'#ffcc76',1.2);
  }
  // Bougainvillea spills over only selected balconies.
  if(kind===0||kind===3)for(let i=0;i<11;i++) {
    const x=(kind===0?1:-1)*(.12+.057*i),y=1.036+.042*Math.sin(i*1.68)-.136*Math.max(0,i-7);
    ellipsoid(i%2?'#41653a':'#5b7532',[x,y,-1.094],[.095,.074,.087],6,3);
    ellipsoid(i%3?'#cc305d':'#ed7284',[x,y+.046,-1.156],[.068,.05,.052],5,3);
  }
}

function twinLamp({beam,face,tube,box}) {
  beam(iron,[0,.075,0],[0,1.02,0],.023,8);
  beam(iron,[0,.08,0],[0,.32,0],.051,8);
  for(const [y,r] of [[.093,.074],[.307,.057],[.833,.036],[.981,.039]])
    beam(iron,[0,y-.018,0],[0,y+.018,0],r,8);
  for(const sign of [-1,1]) {
    const x=.142*sign;
    tube(iron,[[0,.804,0],[x*.42,.79,0],[x,.85,0],[x,.902,0]],.014,5);
    tube(iron,[[0,.938,0],[x*.48,.865,0],[x,.857,0]],.009,4);
    box(iron,[x,.906,0],[.092,.025,.092]);
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    const ring=(i,r,y)=>[x+corners[i%4][0]*r,y,corners[i%4][1]*r];
    for(let i=0;i<4;i++) {
      face('#ffdc91',[ring(i,.04,.918),ring(i+1,.04,.918),ring(i+1,.069,1.058),ring(i,.069,1.058)],true);
      face(iron,[ring(i,.085,1.058),ring(i+1,.085,1.058),[x,1.139,0]]);
      beam(iron,ring(i,.04,.918),ring(i,.07,1.064),.005,4);
    }
    beam(iron,[x,1.124,0],[x,1.166,0],.012);
  }
}

export function buildQuayKits(kit) {
  kinds.forEach((name,i)=>kit.group(name,()=>facade(kit,i)));
  kit.group('quayLamp',()=>twinLamp(kit));
  kit.group('areca',()=>{
    const {beam,face}=kit;
    const p=t=>[.18*t*t,.045+2.21*t,.06*t];
    for(let j=0;j<9;j++)beam(j%3===0?'#83715a':'#9b896c',p(j/9),p((j+1)/9),.055-j*.0027,6);
    for(let j=0;j<11;j++) {
      const angle=j*2.4,l=.67+(j%4)*.085,lift=.32+.08*(j%3);
      const point=(t,d=0)=>[.18+Math.cos(angle)*t*l-Math.sin(angle)*d,
        2.255+lift*Math.sin(2.79*t)-(.21+.15*(j%3))*t*t-Math.abs(d)*.54,.06+Math.sin(angle)*l*t+Math.cos(angle)*d];
      const green=['#426434','#809339','#547642','#38613f'][j%4];
      for(let i=0;i<8;i++) {
        const t=i/8,u=t+.125,w=.145*Math.sin((t+.08)*Math.PI)**.72;
        for(const s of [-1,1])face(s===1?green:'#456830',[point(t),point(u),point(u+.085,s*w*.86),point(t+.105,s*w)]);
      }
    }
  });
  kit.group('mooring',()=>{
    for(const [lo,hi,r,c] of [[.055,.095,.089,'#978e79'],[.095,.218,.064,'#aba18b'],[.218,.239,.087,'#928575'],[.239,.293,.106,'#c9c0aa']])
      kit.beam(c,[0,lo,0],[0,hi,0],r,10);
    kit.ellipsoid('#ded2b8',[0,.29,0],[.106,.028,.106],10,4);
  });
}

// Work in the local axes of each candidate so roofs never cross a street or one another.
function overlaps(a,b) {
  const axisOf=p=>[Math.cos(p.yaw),-Math.sin(p.yaw)];
  const radius=(box,u,v)=>{
    const [x,z]=axisOf(box);
    return (box.width*Math.abs(x*u+z*v)+box.depth*Math.abs(x*v-z*u))/2;
  };
  return [a,b].every(p=>{
    const [x,z]=axisOf(p);
    return [[x,z],[-z,x]].every(([u,v])=>
      Math.abs((a.x-b.x)*u+(a.z-b.z)*v)<radius(a,u,v)+radius(b,u,v)+.003);
  });
}

export function southFronts(lots) {
  const reserved=lots.map(({c,w,d})=>({x:c.x,z:c.z,width:w,depth:d,yaw:c.yaw||0}));
  const fronts=[];
  let next=.87;
  for(let i=1;i<axis.length;i++) {
    const a=axis[i-1],b=axis[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    const yaw=-Math.atan2(dz,dx);
    for(;next<len;next+=1.72) {
      const x=a.x+(dx*next-dz*2.14)/len,z=a.z+(dz*next+dx*2.14)/len;
      if(x< -41||x>44)continue;
      const p={x,z,yaw,y:0,width:1.65,depth:2.43};
      if(streetIntersectsEnvelope(p)||fronts.some(o=>overlaps(o,p)))continue;
      fronts.push({...p,name:kinds[[0,1,3,2,0,3,1,2,3][fronts.length%9]]});
    }
    next-=len;
  }
  // Removing a blocked facade must not renumber or change any other facade.
  return fronts.filter(p=>!reserved.some(o=>overlaps(o,p)));
}
