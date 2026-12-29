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
// Mix the final bits, too. Adjacent plot numbers otherwise move together in rows.
function noise(key,i) {
  let n=hash01('grove/'+i+'/'+key)*4294967296;
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
const edges=SHORE.outline.map((a,i)=>{
  const b=SHORE.outline[(i+1)%SHORE.outline.length],dx=b.x-a.x,dz=b.z-a.z;
  return {a,b,dx,dz,length:Math.hypot(dx,dz),halfWidth:2.6};
}).filter(e=>e.length>.001);
const minBank=Math.min(...SHORE.outline.map(p=>p.z))-2.65;
const maxBank=Math.max(...SHORE.outline.map(p=>p.z))+2.65;

function plantingClearance(scene) {
  const cells=new Map();
  const cellKey=(x,z)=>x*1024+z;
  function reserve({minX,minZ,maxX,maxZ},segments=null) {
    const box={minX,minZ,maxX,maxZ,segments};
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
  // Index the padded walking corridors alongside the lots. Most of the distant
  // foliage has no streets nearby and can skip the segment tests altogether.
  for(const segment of MAP_STREET_SEGMENTS) {
    const {a,b,halfWidth}=segment,pad=halfWidth+.36;
    reserve({minX:Math.min(a.x,b.x)-pad,minZ:Math.min(a.z,b.z)-pad,
      maxX:Math.max(a.x,b.x)+pad,maxZ:Math.max(a.z,b.z)+pad},[segment]);
  }

  // Use a margin around the whole bank, including the inlet and sculpture garden.
  return (x,z,r)=>{
    const boxes=cells.get(cellKey(Math.floor(x/8),Math.floor(z/8)));
    const box={x,z,width:2*r,depth:2*r};
    if(boxes?.some(b=>x+r>=b.minX&&x-r<=b.maxX&&z+r>=b.minZ&&z-r<=b.maxZ&&
      (!b.segments||streetIntersectsEnvelope(box,.36,b.segments))))return false;
    if(z+r<minBank||z-r>maxBank)return true;
    if(streetIntersectsEnvelope(box,.05,edges))return false;
    let wet=false;
    for(const {a,b,dx,dz} of edges)if((a.z>z)!==(b.z>z)&&x<a.x+(z-a.z)*dx/dz)wet=!wet;
    return !wet;
  };
}

// Several overlapping, off-axis crowns give each stand a ragged profile. Weld
// each ring to the one above it so the foliage catches light as one soft volume.
// At the perimeter the lower boughs meet the ground, forming continuous thickets.
function broadleaf(near) {
  const positions=[],colors=[],indices=[];
  function point(x,y,z,color) {
    positions.push(x,y,z);
    colors.push(...new THREE.Color(color).toArray());
  }
  function lobe(x,y,z,w,h,n,seed,tiered) {
    const bottom=positions.length/3,top=bottom+1;
    point(x,y-h,z,'#193e32');
    point(x+w*.12,y+h,z-w*.09,'#92b85f');
    for(let i=0;i<n;i++) {
      const a=i*tau/n+seed;
      const r=w*(.89+.21*noise(i,seed));
      const v=noise(i+17,seed);
      const tint=['#4a844e','#356f46','#508341','#3d8050'][(seed+i)%4];
      point(x+r*Math.cos(a),y+h*(v*.52-.26),z+r*Math.sin(a),tint);
      if(tiered)point(x+w*.68*Math.cos(a+.31),y+h*(.6+.28*noise(i+29,seed)),
        z+w*.67*Math.sin(a+.31),i%3?'#77a74c':'#5c9645');
      const k=tiered?2:1,p=top+1+i*k,q=top+1+((i+1)%n)*k;
      indices.push(bottom,p,q,top,q+k-1,p+k-1);
      if(tiered)indices.push(p,p+1,q+1,p,q+1,q);
    }
  }
  if(near) {
    const kit=riverKit();
    kit.group('trunk',()=>{
      kit.beam('#564632',[0,-.02,0],[.045,.78,0],.056,6);
      for(let j=0;j<5;j++) {
        const a=j*2.4;
        kit.beam('#5f4f38',[.044,.51,0],[.46*Math.sin(a),1.12,.46*Math.cos(a)],.029,3);
        const root=[.154*Math.sin(a),0,.154*Math.cos(a)];
        kit.face('#493c29',[[.01,.24,0],root,[.055*Math.cos(a),0,-.055*Math.sin(a)]]);
        kit.face('#67533a',[[.01,.24,0],root,[-.055*Math.cos(a),0,.055*Math.sin(a)]]);
      }
    });
    const g=kit.shapes.trunk[0];
    positions.push(...g.attributes.position.array);
    for(const byte of g.attributes.color.array)colors.push(byte/255);
    indices.push(...g.index.array);
    lobe(0,1.5,0,.58,.54,10,0,true);
    for(let i=0;i<6;i++) {
      const a=2.4*i,r=.43+.08*Math.sin(i*5);
      const x=Math.sin(a),z=Math.cos(a),y=1.21+.16*Math.sin(2*a);
      lobe(r*x,y,r*z,.43,.45,8,i+1,true);
      lobe(.76*x,y+.07,.76*z,.21,.24,5,i+19,false);
      lobe(.56*x,y+.36,.56*z,.23,.19,5,i+29,false);
    }
  } else {
    lobe(-.16,.69,.07,.79,.72,6,9,true);
    lobe(.45,.42,-.24,.54,.48,5,11,false);
    lobe(.13,.39,.53,.48,.42,5,21,false);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}

// One tiny, mipmapped sheet of overlapping leaves. The two sides of each blade
// have different values to preserve dappled light without a normal map or extra
// transparent cards. Mipmap filtering melts the pattern into the distant crowns.
function leafPixels() {
  const size=128,data=new Uint8Array(size*size*4);
  data.fill(255);
  for(let i=0;i<data.length;i+=4)data[i]=data[i+1]=data[i+2]=111;
  for(let i=0;i<1600;i++) {
    const x=Math.floor(noise(i,'xLeaf')*size),z=Math.floor(noise(i,'zLeaf')*size);
    const a=noise(i,'leaf')*tau,c=Math.cos(a),s=Math.sin(a),tone=98+110*noise(i,'tint');
    for(let ix=-4;ix<=4;ix++)for(let iz=-4;iz<=4;iz++) {
      const u=c*ix+s*iz,v=c*iz-s*ix;
      if(.065*u*u+.34*v*v>1)continue;
      const k=4*(((z+iz+size)%size)*size+(x+ix+size)%size);
      const value=tone+(v>0?45:-16);
      data[k]=value;data[k+1]=value;data[k+2]=value*.96;
    }
  }
  return data;
}
let foliage;
function leafSheet() {
  foliage??=leafPixels();
  const texture=new THREE.DataTexture(foliage,128,128);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;
  texture.generateMipmaps=true;texture.needsUpdate=true;
  return texture;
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
  const geo=new THREE.CircleGeometry(1,8).rotateX(-Math.PI/2);
  const colors=[];
  for(let i=0;i<geo.attributes.position.count;i++)colors.push(1,1,1,i===0?.64:0);
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  return geo;
}

let shared;
function geometries() {
  if(shared)return shared;
  const kit=riverKit();
  kit.group('coconut',()=>coconut(kit));
  shared={canopy:broadleaf(true),grove:broadleaf(false),coconut:kit.shapes.coconut[0],contact:contact()};
  for(const geo of [shared.canopy,shared.grove,shared.coconut]) {
    const uv=[],p=geo.attributes.position;
    for(let i=0;i<p.count;i++)uv.push(p.getX(i)+p.getY(i)*.52,p.getZ(i)-p.getY(i)*.72);
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  }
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
  function plant(key,x,z,r,height,kind,near) {
    const radius=r*(kind==='coconut'?1.16:1.12);
    if(!vacant(x,z,radius))return;
    const yaw=tau*noise(key,'spin'),value=.83+.46*noise(key,'value');
    const tint=new THREE.Color().setRGB(.64+.56*noise(key,'red'),.91+.19*noise(key,'lime'),
      .74+.40*noise(key,'blue')).multiplyScalar(value);
    groups[kind].push({x,z,yaw,r,height,tint});
    groups.contact.push({x,z,yaw,r:radius,height:1});
    if(!near)return;
    scene.treeCrowns.push({x,z,y:(kind==='coconut'?2.4:kind==='canopy'?1.36:.66)*height,r:radius});
    if(kind!=='grove'&&noise(key,'fern')>.18) {
      groups.grove.push({x:x+.38*r*Math.sin(yaw),z:z+.38*r*Math.cos(yaw),yaw,r:.54*r,height:.39*r,tint});
    }
  }
  for(let j=-45;j<46;j++)for(let i=-61;i<98;i++) {
    const key=i+':'+j;
    const x=(i+1.72*noise(key,'x')-.36)*2.65,z=(j+1.72*noise(key,'z')-.36)*2.65;
    const outside=Math.max(-50-x,x-145,-38-z,z-38);
    const near=outside<10;
    const grove=Math.sin(.166*x+.56*Math.sin(.16*z))+.68*Math.cos(.238*z+.13*x)+.56*Math.sin(.51*z-.29*x);
    const chance=outside< -2?.48:outside<27?.88:outside<51?.56:.18;
    if(noise(key,'keep')>chance+.29*grove)continue;
    const palm=near&&noise(key,'palm')<(z>25?.20:.065);
    const kind=palm?'coconut':outside<3?'canopy':'grove';
    const r=(kind==='grove'?1.21:.63)+noise(key,'size')*(kind==='grove'?1.34:.54);
    // A low, broad crown near the western sight line keeps the foothills visible.
    const height=kind==='grove'?(.72+noise(key,'height')*(x< -44?.77:1.22)):r*(.78+.42*noise(key,'height'));
    plant(key,x,z,r,height,kind,near);
  }
  // A broken band of back gardens follows the arc of Nguyen Phuc Chu. Draw its
  // trees in small families at uneven setbacks, leaving the promenade open.
  for(let i=1;i<SHORE.south.length;i++) {
    const a=SHORE.south[i-1],b=SHORE.south[i],length=Math.hypot(b.x-a.x,b.z-a.z);
    for(let j=0;j<length/3.2;j++) {
      const key='bank/'+i+'/'+j,t=(j+noise(key,'offset'))/Math.ceil(length/3.2);
      const cx=a.x+(b.x-a.x)*t,cz=a.z+(b.z-a.z)*t+8+noise(key,'setback')*5;
      for(let k=0;k<5;k++) {
        const id=key+'/'+k,x=cx+5*(noise(id,'dx')-.5),z=cz+7*(noise(id,'dz')-.5);
        const kind=k===0?'canopy':'grove',r=.92+noise(id,'r')*(k===0?.42:1.13);
        const height=k===0?1.11+.62*noise(id,'h'):.74+1.25*noise(id,'h');
        plant(id,x,z,r,height,kind,true);
      }
    }
  }
  const map=leafSheet();
  const leaves=new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide});
  scene.disposables.push(map);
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
