import * as THREE from 'three';

// Build two shared vertex-coloured surfaces per design. No material or scene node per detail.
export function riverKit() {
  const shapes={},palette=new Map();
  let surfaces;
  function group(name,build) {
    surfaces=[{points:[],colors:[],indices:[]},{points:[],colors:[],indices:[]}];
    build();
    shapes[name]=surfaces.map(({points,colors,indices})=>{
      if(!points.length)return null;
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      geo.setAttribute('color',new THREE.Uint8BufferAttribute(colors,3,true));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      geo.computeBoundingBox();
      return geo;
    });
  }
  function face(color,vertices,lit=false) {
    if(!palette.has(color))palette.set(color,new THREE.Color(color).toArray().map(c=>Math.round(255*c)));
    const rgb=palette.get(color),{points,colors,indices}=surfaces[lit?1:0];
    // Share vertices inside a face, preserving sharp normal breaks between adjacent faces.
    const first=points.length/3;
    for(const vertex of vertices){points.push(...vertex);colors.push(...rgb);}
    for(let i=1;i<vertices.length-1;i++)indices.push(first,first+i,first+i+1);
  }
  function box(color,[x,y,z],[w,h,d]) {
    const vertices=Array.from({length:8},(_,i)=>[x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2]);
    for(const indices of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]])
      face(color,indices.map(i=>vertices[i]));
  }
  function beam(color,from,to,radius,sides=6) {
    const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to);
    const axis=b.clone().sub(a);
    if(axis.lengthSq()<1e-12)return;
    axis.normalize();
    const u=new THREE.Vector3(0,1,0);
    if(Math.abs(axis.y)>.95)u.set(1,0,0);
    u.cross(axis).normalize();
    const v=axis.clone().cross(u);
    const ring=Array.from({length:sides},(_,i)=>{
      const t=2*Math.PI*i/sides;
      return u.clone().multiplyScalar(Math.cos(t)*radius).addScaledVector(v,Math.sin(t)*radius);
    });
    const start=ring.map(r=>r.clone().add(a).toArray()),end=ring.map(r=>r.clone().add(b).toArray());
    for(let i=0;i<sides;i++) {
      const j=(i+1)%sides;
      face(color,[start[i],start[j],end[j],end[i]]);
    }
    face(color,end);face(color,start.reverse());
  }
  function tube(color,points,radius,sides=6) {
    for(let i=1;i<points.length;i++)beam(color,points[i-1],points[i],radius,sides);
  }
  function ellipsoid(color,[x,y,z],[rx,ry,rz],segments=10,rings=6,lit=false) {
    const point=(i,j)=>{
      const t=2*Math.PI*i/segments,p=Math.PI*j/rings;
      return [x+rx*Math.cos(t)*Math.sin(p),y+ry*Math.cos(p),z+rz*Math.sin(t)*Math.sin(p)];
    };
    for(let i=0;i<segments;i++)for(let j=0;j<rings;j++) {
      const stripe=lit?new THREE.Color(color).multiplyScalar((i%2?.86:1)*(.65+.35*Math.sin(Math.PI*(j+.5)/rings))).getHex():color;
      const loop=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];
      if(j===0)loop.shift();
      if(j===rings-1)loop.pop();
      face(stripe,loop,lit);
    }
  }
  function lantern([x,y,z],r,color,aspect=1.08) {
    const h=aspect*r;
    ellipsoid(color,[x,y,z],[r,h,r],10,6,true);
    for(const s of [-1,1])box('#bd8839',[x,y+s*h,z],[r*.74,r*.23,r*.74]);
    beam('#a82f22',[x,y-h,z],[x,y-h-.63*r,z],r*.105,5);
  }
  return {shapes,group,face,box,beam,tube,ellipsoid,lantern};
}
