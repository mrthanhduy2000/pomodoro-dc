import test from 'node:test';
import assert from 'node:assert/strict';
import data from './hoian-buildings.json' with {type:'json'};
import { availableFootprint, footprintArea, polygonHouse, sourceFootprint } from './footprints.js';
import { MAP_STREET_SEGMENTS } from '../engine/hoianMap.js';

// Independent point-in-ring oracle, including boundary, for a re-entrant source outline.
function contains(ring,x,z) {
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++) {
    const [ax,az]=ring[j],[bx,bz]=ring[i],dx=bx-ax,dz=bz-az,length2=dx*dx+dz*dz;
    const t=length2?Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/length2)):0;
    if(Math.hypot(x-ax-t*dx,z-az-t*dz)<2e-5)return true;
    if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
  }
  return inside;
}

test('all mapped records retain a versioned closed source outline, not a derived rectangle',()=>{
  assert.equal(data.buildings.length,2660);
  for(const b of data.buildings) {
    const {points,version}=b.outline;assert.ok(Number.isInteger(version)&&version>0);
    assert.ok(points.length>=4&&points.flat().every(Number.isFinite));
    assert.deepEqual(points[0],points.at(-1));
  }
  assert.ok(data.buildings.some(b=>b.outline.points.length>5),'irregular source geometry is retained');
});

test('concave house geometry stays inside its outline and preserves source/history inputs',()=>{
  const ring=[[0,0],[3,0],[3,1],[1,1],[1,3],[0,3],[0,0]],shape=[[ring]];
  const b=Object.freeze({id:'concave',x:0,z:0,yaw:0,plot:Object.freeze({x:0,y:0}),workMs:1234567});
  const before=JSON.stringify({b,shape});
  const parts=polygonHouse(b,shape,{wall:'wall',roof:'roof',height:1.1});
  for(const geometries of parts.values())for(const geo of geometries) {
    const p=geo.attributes.position;assert.ok(p.array.every(Number.isFinite));
    for(let i=0;i<p.count;i++)assert.ok(contains(ring,p.getX(i),p.getZ(i)),'a vertex must not fill the missing concave corner');
    for(let i=0;i<p.count;i+=3)assert.ok(contains(ring,(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3),'a triangle must not span the missing corner');
    geo.dispose();
  }
  assert.equal(JSON.stringify({b,shape}),before);
});

test('source clipping reserves walking corridors, protected lots and existing polygon neighbours',()=>{
  const b=data.buildings.find(x=>x.id===595299312),before=JSON.stringify(b),source=sourceFootprint(b);
  assert.ok(footprintArea(source)>0);
  for(const poly of source)for(const ring of poly)for(const [x,z] of ring)for(const s of MAP_STREET_SEGMENTS) {
    const t=Math.max(0,Math.min(1,((x-s.a.x)*s.dx+(z-s.a.z)*s.dz)/(s.length*s.length)));
    assert.ok(Math.hypot(x-s.a.x-s.dx*t,z-s.a.z-s.dz*t)>=s.halfWidth+.04,'source walls reserve the entire walking corridor');
  }
  assert.deepEqual(availableFootprint(b,[],[source]),[],'the same occupied outline cannot be built twice');
  assert.deepEqual(availableFootprint(b,[{c:{x:35,z:17},w:100,d:100}]),[],'an accepted lot wins over illustrative context');
  assert.equal(JSON.stringify(b),before);
});
