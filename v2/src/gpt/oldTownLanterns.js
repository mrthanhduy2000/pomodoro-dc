import * as THREE from 'three';
import { MAP_ROADS } from '../engine/hoianMap.js';
import { riverKit } from './riverGeometry.js';

// Survey pictures show intermittent strings. Both ends must meet an actual
// street-facing eave. At a gap or a protected landmark simply skip the span.
const routes=MAP_ROADS.filter(r=>[35952560,35952581,610681204].includes(r.id));
function stringPairs(ties) {
  const pairs=[];
  for(const road of routes) {
    let previous=null;
    for(let j=1;j<road.points.length;j++) {
      const a=road.points[j-1],b=road.points[j],length=Math.hypot(b.x-a.x,b.z-a.z);
      const ux=(b.x-a.x)/length,uz=(b.z-a.z)/length;
      const rows=[[],[]];
      for(const tie of ties) {
        const t=(tie.x-a.x)*ux+(tie.z-a.z)*uz;
        const d=(tie.z-a.z)*ux-(tie.x-a.x)*uz;
        if(t<0||t>=length||Math.abs(d)>1.26||Math.abs(d)<.7||tie.y<.83)continue;
        if((tie.nz*ux-tie.nx*uz)*Math.sign(d)>-.78)continue;
        rows[Number(d>0)].push({...tie,t});
      }
      for(const start of rows[0].sort((p,q)=>p.t-q.t)){
        if(previous&&Math.hypot(start.x-previous.x,start.z-previous.z)<3.8)continue;
        const end=rows[1].reduce((best,p)=>Math.abs(p.t-start.t)<(best?Math.abs(best.t-start.t):.84)?p:best,null);
        if(!end)continue;
        pairs.push({start,end,scarlet:road.id===610681204});
        previous=start;
      }
    }
  }
  return pairs;
}
export function lanternStrings(ties) {
  const kit=riverKit();
  kit.group('street',()=>{
    for(const {start,end,scarlet} of stringPairs(ties)){
      const at=t=>[start.x+(end.x-start.x)*t,
        start.y+(end.y-start.y)*t-.115*4*t*(1-t),start.z+(end.z-start.z)*t];
      kit.tube('#302520',Array.from({length:9},(_,i)=>at(i/8)),.003,4);
      for(let i=1;i<8;i++){
        const p=at(i/8);
        const y=p[1]-.068;
        kit.beam('#372c26',p,[p[0],y,p[2]],.0026,4);
        kit.lantern([p[0],y,p[2]],scarlet?.041:.046,scarlet?(i%2?'#ef5331':'#ffa344'):'#ffe6a2',scarlet?.88:1.18);
      }
    }
    for(const tie of ties) {
      if(!tie.lamps)continue;
      const {x,z,nx,nz,span,head}=tie;
      const r=.034;
      for(const sign of [-1,1]) {
        const px=x+sign*nz*span*.35-nx*.068,pz=z-sign*nx*span*.35-nz*.068;
        kit.beam('#3e2416',[px,head,pz],[px,head-.07,pz],.003,4);
        kit.lantern([px,head-.081,pz],r,tie.lamps===1?'#f1b646':'#cb362b',tie.lamps===1?.86:1.22);
      }
    }
  });
  return kit.shapes.street;
}
export function hangLanterns(scene,pair) {
  const body=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  scene.disposables.push(body);
  pair.forEach((geo,i)=>{
    if(!geo)return;
    const mesh=new THREE.Mesh(geo,i?scene.artMaterials.get('riverSilk'):body);
    mesh.receiveShadow=true;
    scene.world.add(mesh);scene.disposables.push(geo);
  });
}
