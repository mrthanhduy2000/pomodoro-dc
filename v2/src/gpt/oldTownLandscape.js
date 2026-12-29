import * as THREE from 'three';
import { plotCenter } from '../city/layout.js';
import { hash01 } from '../engine/city.js';
import { MAP_STREET_SEGMENTS, streetIntersectsEnvelope } from '../engine/hoianMap.js';
import { polygonBounds } from './footprints.js';
import { southFronts } from './anHoiStreet.js';
import { SHORE } from './riverside.js';
import { riverKit } from './riverGeometry.js';

// Scenic planting, not a tree survey. A candidate belongs to a fixed terrain cell.
// Blocking one courtyard must never reseed the next street when a lot is earned.
const ground=-.055;
const tau=2*Math.PI;
const noise=(key,i)=>hash01('grove/'+i+'/'+key);
const edges=SHORE.outline.map((a,i)=>{
  const b=SHORE.outline[(i+1)%SHORE.outline.length],dx=b.x-a.x,dz=b.z-a.z;
  return {a,b,dx,dz,length:Math.hypot(dx,dz),halfWidth:2.6};
}).filter(e=>e.length>.001);
const minBank=Math.min(...SHORE.outline.map(p=>p.z))-2.65;
const maxBank=Math.max(...SHORE.outline.map(p=>p.z))+2.65;

function plantingClearance(scene) {
  const cells=new Map();
  const cellKey=(x,z)=>x*1024+z;
  function reserve({minX,minZ,maxX,maxZ}) {
    const box={minX,minZ,maxX,maxZ};
    for(let i=Math.floor((minX-3)/8);i<=Math.floor((maxX+3)/8);i++)
      for(let j=Math.floor((minZ-3)/8);j<=Math.floor((maxZ+3)/8);j++) {
        const key=cellKey(i,j);
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(box);
      }
  }
  function lot({x,z,width,depth,yaw=0},margin=.18) {
    const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
    const w=(c*width+s*depth)/2+margin,d=(s*width+c*depth)/2+margin;
    reserve({minX:x-w,minZ:z-d,maxX:x+w,maxZ:z+d});
  }
  for(const {polygons} of scene.mapFootprints)for(const polygon of polygons)reserve(polygonBounds([polygon]));
  for(const b of scene.mapContext)if(!b.outline||b.survey)lot({...b,width:b.renderWidth||b.width});
  for(const b of scene.streetModelBounds||[])lot(b);
  for(const b of scene.model.city.buildings) {
    const width=b.site?.width||3.9*(b.world?.sx||1),depth=b.site?.depth||3.2*(b.world?.sz||1);
    lot({...plotCenter(b.plot),width,depth,yaw:b.site?.yaw??b.world?.yaw},.65);
    if(b.site)lot(b.site,.65);
  }
  for(const site of scene.model.placementSites||[])lot({...site,yaw:0},.65);
  for(const b of southFronts([]))lot(b);
  for(const {x,z,r} of scene.treeCrowns)lot({x,z,width:2*r,depth:2*r});

  // Use a margin around the whole bank, including the inlet and sculpture garden.
  return (x,z,r)=>{
    const boxes=cells.get(cellKey(Math.floor(x/8),Math.floor(z/8)));
    if(boxes?.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ))return false;
    const box={x,z,width:2*r,depth:2*r};
    if(streetIntersectsEnvelope(box,.36,MAP_STREET_SEGMENTS))return false;
    if(z+r<minBank||z-r>maxBank)return true;
    if(streetIntersectsEnvelope(box,.05,edges))return false;
    let wet=false;
    for(const {a,b,dx,dz} of edges)if((a.z>z)!==(b.z>z)&&x<a.x+(z-a.z)*dx/dz)wet=!wet;
    return !wet;
  };
}

// Overlapping irregular boughs with shaded undersides, highlights on new growth,
// and a ragged perimeter of smaller leaf sprays. Share the silhouettes town-wide.
function broadleaf({face,beam}) {
  beam('#604734',[0,-.02,0],[.045,.82,0],.056,5);
  for(let j=0;j<4;j++) {
    const a=j*2.4;
    const root=[.154*Math.sin(a),0,.154*Math.cos(a)];
    face('#493c29',[[.01,.24,0],root,[.055*Math.cos(a),0,-.055*Math.sin(a)]]);
    face('#67533a',[[.01,.24,0],root,[-.055*Math.cos(a),0,.055*Math.sin(a)]]);
  }
  const n=7;
  for(let j=0;j<7;j++) {
    const a=2.4*j,r=j===0?0:.34+.085*Math.sin(j*5);
    const x=r*Math.sin(a),z=r*Math.cos(a),y=j===0?1.56:1.18+.19*Math.sin(a*2);
    const w=j===0?.51:.395+.073*Math.cos(j*5);
    beam('#544430',[.044,.63,0],[x,y,z],.033,3);
    const ring=Array.from({length:n},(_,i)=>{
      const t=tau*i/n+a,l=w*(.93+.16*Math.sin(17*i+4*j));
      return [x+l*Math.cos(t),y+.098*Math.sin(19*i+j),z+l*Math.sin(t)];
    });
    for(let i=0;i<n;i++) {
      const p=ring[i],q=ring[(i+1)%n];
      face(i%2?'#405934':'#344f35',[p,q,[x,y-.69*w,z]]);
      const top=[x+.06,y+.94*w,z-.034];
      const tint=['#729947','#5b833e','#819a42','#6d934d'][(i+j)%4];
      const tip=[(p[0]+q[0]+x)/3,y+w*.64,(p[2]+q[2]+z)/3];
      face('#527538',[q,p,tip]);
      face(tint,[p,top,tip]);face(tint,[top,q,tip]);
      // Offset, folded sprays catch light beyond the broken crown edge.
      for(const side of [-1,1]){
        const leaf=[p[0]+side*.075,p[1]+.09,p[2]+.036];
        face(tint,[p,leaf,[p[0]+.13*Math.cos(a+i),p[1]-.088,p[2]+.14*Math.sin(a+i)]]);
      }
    }
  }
}

// At the perimeter use a continuous, lobed canopy with shared normals. Colour
// follows canopy height, so the shaded skirt is still readable in overcast light.
function distantGrove() {
  const positions=[],colors=[],indices=[];
  function add(x,y,z,color) {
    positions.push(x,y,z);
    colors.push(...new THREE.Color(color).toArray());
  }
  add(.1,1.9,.06,'#86a450');
  add(0,.49,0,'#273b29');
  const n=8;
  for(let i=0;i<n;i++) {
    const t=i*tau/n,r=.84+.19*Math.sin(i*5);
    add(.57*Math.cos(t+.28),1.61+.23*Math.sin(i*11),.54*Math.sin(t+.28),i%2?'#5c853f':'#799745');
    add(r*Math.cos(t),1.05+.19*Math.cos(i*4),r*Math.sin(t),i%2?'#3d5e3a':'#385a32');
    const a=2+i*2,b=2+((i+1)%n)*2;
    indices.push(0,b,a,a,b,b+1,a,b+1,a+1,1,a+1,b+1);
  }
  for(const [x,z] of [[.065,0],[0,.065]]) {
    const k=positions.length/3;
    for(const side of [-1,1]) {
      add(x*side,0,z*side,'#453a29');
      add(x*side,.74,z*side,'#665744');
    }
    indices.push(k,k+1,k+2,k+2,k+1,k+3);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}

function coconut({face,beam}) {
  const trunk=t=>[.18*t*t,2.46*t,.045*Math.sin(4*t)];
  for(let i=0;i<9;i++)beam(i%3?'#887962':'#72654e',trunk(i/9),trunk((i+1)/9),.054-.003*i,6);
  for(let i=0;i<12;i++) {
    const a=2.4*i,dx=Math.cos(a),dz=Math.sin(a),rise=.35+.14*(i%4);
    const point=(t,w=0)=>[.18+.77*t*dx-w*dz,2.46+rise*Math.sin(2.78*t)-.58*t*t-.67*Math.abs(w),-.034+.77*t*dz+w*dx];
    for(let j=0;j<8;j++) {
      const t=j/8,w=.134*Math.sin((t+.074)*Math.PI)**.68;
      for(const s of [-1,1]) {
        const end=t+.174+.027*Math.sin(j*16+i);
        face(['#4b743b','#82a448','#64863a','#3e6433'][(i+j+(s>0?1:0))%4],
          [point(t),point(t+.125),point(end+.077,s*w*.79),point(end,s*w)]);
      }
    }
  }
}

function contact() {
  const geo=new THREE.CircleGeometry(1,12).rotateX(-Math.PI/2);
  const colors=[];
  for(let i=0;i<geo.attributes.position.count;i++)colors.push(1,1,1,i===0?.64:0);
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  return geo;
}

let shared;
function geometries() {
  if(shared)return shared;
  const kit=riverKit();
  kit.group('canopy',()=>broadleaf(kit));
  kit.group('coconut',()=>coconut(kit));
  shared={canopy:kit.shapes.canopy[0],grove:distantGrove(),coconut:kit.shapes.coconut[0],contact:contact()};
  return shared;
}

// Atmospheric backdrop on the inland (western) side only. Fade into the sky at
// the foot of each ridge and toward the coast. No relief inside the street map.
function westernHills(scene) {
  const vertices=[],colors=[],indices=[];
  for(let band=0;band<2;band++) {
    const radius=260-band*37,first=vertices.length/3;
    for(let i=0;i<=224;i++) {
      const t=i/224,a=(t-.5)*3.04;
      const x=45-radius*Math.cos(a),z=radius*Math.sin(a);
      const fade=Math.sin(Math.PI*t)**.65;
      const h=fade*(13-5*band+3.5*Math.sin(a*13+band*4)+1.8*Math.sin(a*27+band)+noise(i,band)*1.5);
      vertices.push(x,-15,z,x,h,z);
      colors.push(1,1,1,0,.44,.65,.85,fade*(band?.64:.46));
      if(i) {
        const k=first+2*i;
        indices.push(k-2,k-1,k,k,k-1,k+1);
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mat=new THREE.MeshLambertMaterial({transparent:true,vertexColors:true,depthWrite:false,
    side:THREE.DoubleSide,fog:false,opacity:scene.a.weather==='rain'?.27:.68});
  mat.forceSinglePass=true;
  const mesh=new THREE.Mesh(geo,mat);
  mesh.name='western-hills';mesh.renderOrder=-90;
  scene.world.add(mesh);scene.disposables.push(geo,mat);
}

export function drawOldTownLandscape(scene) {
  const vacant=plantingClearance(scene),geometry=geometries();
  const groups={canopy:[],coconut:[],grove:[],contact:[]};
  for(let j=-44;j<45;j++)for(let i=-60;i<97;i++) {
    const key=i+':'+j;
    const x=(i+noise(key,'x'))*2.65,z=(j+noise(key,'z'))*2.65;
    const outside=Math.max(-50-x,x-145,-38-z,z-38);
    const near=outside<12;
    const grove=Math.sin(.174*x+.24*Math.sin(z))+.68*Math.cos(.238*z+.13*x)+.56*Math.sin(.51*z-.29*x);
    const chance=outside< -2?.38:outside<10?.72:.20;
    if(noise(key,'keep')>chance+.24*grove)continue;
    const palm=near&&noise(key,'palm')<(z>25?.26:.09);
    const kind=palm?'coconut':outside<3?'canopy':'grove';
    const yaw=tau*noise(key,'spin'),height=.77+.46*noise(key,'height');
    const r=(near?.63:1.1)+noise(key,'size')*(near?.54:1.18);
    const radius=r*(palm?1.16:1.12);
    if(!vacant(x,z,radius))continue;
    const tint=new THREE.Color().setRGB(.63+.57*noise(key,'red'),.65+.39*noise(key,'lime'),.61+.60*noise(key,'blue'));
    groups[kind].push({x,z,yaw,r,height:r*height,tint});
    groups.contact.push({x,z,yaw,r:radius,height:1});
    if(near) {
      scene.treeCrowns.push({x,z,y:(palm?2.4:1.36)*r*height,r:radius});
      if(noise(key,'fern')>.32) {
        groups.grove.push({x:x+.38*r*Math.sin(yaw),z:z+.38*r*Math.cos(yaw),yaw,r:.43*r,height:.29*r,tint});
      }
    }
  }
  const leaves=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const shade=new THREE.MeshBasicMaterial({color:'#161a0d',transparent:true,vertexColors:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  scene.disposables.push(leaves,shade);
  const matrix=new THREE.Matrix4(),scale=new THREE.Vector3();
  for(const [name,items] of Object.entries(groups)) {
    const isShade=name==='contact';
    if(!items.length)continue;
    const mesh=scene.instanced(geometry[name],isShade?shade:leaves,items.length,{shadow:!isShade&&name!=='grove'});
    mesh.name='old-town-'+name;
    items.forEach(({x,z,r,yaw,height,tint},i)=>{
      matrix.makeRotationY(yaw).scale(scale.set(r,height,r)).setPosition(x,ground+(isShade?.012:0),z);
      mesh.setMatrixAt(i,matrix);
      if(tint)mesh.setColorAt(i,tint);
    });
    mesh.computeBoundingSphere();mesh.frustumCulled=true;
  }
  westernHills(scene);
}
