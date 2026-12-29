import * as THREE from 'three';
import { MAP_ROADS } from '../engine/hoianMap.js';
import { riverKit } from './riverGeometry.js';
import { buildBridge, AN_HOI } from './anHoiBridge.js';
import { buildGarden } from './riverGarden.js';
import { buildBoats } from './riverBoats.js';

const way=id=>MAP_ROADS.find(road=>road.id===id).points;
const northEdge=p=>({
  x:p.x,
  // Near the market the road bends inland through a block. Keep water outside its buildings.
  z:p.x>122?Math.max(p.z+1.3,22.7-.065*(p.x-127)):p.z+1.3
});

// Water, quays and moorings all derive from the same fixed reference lines, west to east.
const west=way(170807880).map(northEdge).reverse();
const east=way(160628022).map(northEdge).reverse();
const approach=[northEdge(way(296134432).at(-1)),AN_HOI.first,east[0]];
const junction=way(160628026).at(-1);
const south=way(160628079).map(p=>({
  x:p.x+(AN_HOI.last.x-junction.x),z:p.z+(AN_HOI.last.z-junction.z)
})).reverse();
// Only model the short visible inlet at Chua Cau. Its previous extension ran through the town.
const creek=[{x:-1.1,z:west.at(-1).z},{x:-1.1,z:-4},{x:1.1,z:-4},{x:1.1,z:approach[0].z}];
export const SHORE={west,east,approach,south,
  outline:[{x:-100,z:west[0].z},...west,...creek,...approach,...east.slice(1),{x:200,z:12},
    {x:200,z:36},...east.filter(p=>p.x>south.at(-1).x).map(p=>({x:p.x,z:p.z+9.7})).reverse(),
    ...south.slice().reverse(),{x:-100,z:31}]};

function bankAt(line,x) {
  const i=line.findIndex(p=>p.x>=x),a=line[i-1],b=line[i];
  const slope=(b.z-a.z)/(b.x-a.x);
  return {x,z:a.z+(x-a.x)*slope,yaw:-Math.atan(slope)};
}

// Boats are movable, so these are mooring arrangements, not coordinates of individual craft.
export function riverPlacements() {
  const parts=[{name:'anHoi',x:AN_HOI.x,z:AN_HOI.z,y:0,yaw:AN_HOI.yaw}];
  for(const [name,x] of [['gardenWest',1.5],['gardenEast',14]]) {
    const p=bankAt(south,x);
    parts.push({name,...p,y:0,z:p.z+1.54});
  }
  for(const [start,count,step] of [[2.65,7,.70],[17.15,11,.70],[41.9,5,.78],[49.6,6,.72]]) {
    for(let i=0;i<count;i++) {
      const p=bankAt(start<9?approach:east,start+step*i);
      const yaw=p.yaw+.13*Math.sin(i*1.56+start);
      const off=1+.12*Math.cos(i*2.8);
      parts.push({name:i%3===1?'skiff':'sampan',x:p.x+off*Math.sin(yaw),y:.018,z:p.z+off*Math.cos(yaw),yaw});
    }
  }
  for(const x of [64.8,68.5,81.5]) {
    const p=bankAt(east,x);
    parts.push({name:'launch',x:p.x,y:.018,z:p.z+.62,yaw:p.yaw+Math.PI/2});
  }
  return parts;
}

let meshes;
function riverMeshes() {
  if(!meshes) {
    const kit=riverKit();
    buildBridge(kit);
    buildBoats(kit);
    buildGarden(kit);
    meshes=kit.shapes;
  }
  return meshes;
}

function riverMaterials(scene) {
  // Silk uses the existing dusk clock. Colour each emissive fragment with its own fabric tint.
  const body=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,
    roughness:scene.a.weather==='rain'?.55:.83});
  const silk=body.clone();
  silk.emissive.set('#ffffff');
  silk.emissiveIntensity=.33;
  silk.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor.rgb;');
  };
  silk.customProgramCacheKey=()=> 'hoi-an-river-silk';
  scene.artMaterials.set('riverSilk',silk);
  scene.disposables.push(body,silk);
  return [body,silk];
}

export function drawRiverside(scene) {
  const shapes=riverMeshes(),palette=riverMaterials(scene);
  const placements=riverPlacements();
  for(const [name,geometry] of Object.entries(shapes)) {
    const items=placements.filter(p=>p.name===name);
    const transforms=items.map(p=>new THREE.Matrix4().makeRotationY(p.yaw).setPosition(p.x,p.y,p.z));
    geometry.forEach((geo,i)=>{
      if(!geo)return;
      const mesh=scene.instanced(geo,palette[i],items.length,{shadow:i===0});
      mesh.name=name+(i?'-silk':'');
      transforms.forEach((matrix,j)=>mesh.setMatrixAt(j,matrix));
      mesh.computeBoundingSphere();
      mesh.frustumCulled=true;
    });
    if(name.startsWith('garden')) {
      const sizes=name==='gardenWest'?[.68,.9,.73]:[.87,.68,.8];
      for(const [i,x] of [-3.14,.1,3.08].entries()) {
        const p=new THREE.Vector3(x,0,.5).applyMatrix4(transforms[0]);
        scene.tree(p.x,p.z,sizes[i],name+'-'+i);
      }
    }
  }
}
