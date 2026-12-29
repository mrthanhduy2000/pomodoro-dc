/** Render-only building outlines. OSM buildings are not cadastral property parcels. */
import * as THREE from 'three';
import clipping from 'polygon-clipping';
import { hash01 } from '../engine/city.js';
import { streetBay } from './oldTownFacades.js';
import { mapPoint, MAP_STREET_SEGMENTS } from '../engine/hoianMap.js';

// Snap local clipping inputs far below the map's 5 mm projection precision. Coincident
// facade edges must not differ by machine epsilon and break output-ring reconstruction.
function polygonOperation(operation,...polygons) {
  let error;
  for(const precision of [1e6,1e5,1e4]) {
    const snap=value=>Array.isArray(value)?value.map(snap):Math.round(value*precision)/precision;
    try{return snap(clipping[operation](...polygons.map(snap)));}catch(cause){error=cause;}
  }
  throw error;
}


const roadCuts=MAP_STREET_SEGMENTS.map(s=>{
  const r=s.halfWidth+.045,nx=s.dz/s.length,nz=-s.dx/s.length,tx=s.dx/s.length,tz=s.dz/s.length;
  return [[ [s.a.x-tx*r+nx*r,s.a.z-tz*r+nz*r],[s.b.x+tx*r+nx*r,s.b.z+tz*r+nz*r],
    [s.b.x+tx*r-nx*r,s.b.z+tz*r-nz*r],[s.a.x-tx*r-nx*r,s.a.z-tz*r-nz*r] ]];
});
const cached=new Map();
export const rectangle=(x0,z0,x1,z1)=>[[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]];
export function polygonBounds(polygons) {
  const points=polygons.flat(2),xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  return {minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)};
}
const touches=(a,b)=>a.minX<=b.maxX&&a.maxX>=b.minX&&a.minZ<=b.maxZ&&a.maxZ>=b.minZ;
const roadBoxes=roadCuts.map(p=>polygonBounds([p]));
export function sourceFootprint(b) {
  if(!b.outline?.points)return null;
  if(!cached.has(b.id)) {
    const ring=b.outline.points.map(([lat,lon])=>{const p=mapPoint(lat,lon);return [p.x,p.z];});
    const bounds=polygonBounds([[ring]]),cuts=roadCuts.filter((_,i)=>touches(bounds,roadBoxes[i]));
    cached.set(b.id,cuts.length?polygonOperation('difference',[ring],...cuts):[[ring]]);
  }
  return cached.get(b.id);
}
export function availableFootprint(b,lots,occupied=[]) {
  const source=sourceFootprint(b);if(!source?.length)return [];
  const bounds=polygonBounds(source);
  const cuts=lots.filter(l=>touches(bounds,{minX:l.c.x-l.w/2,maxX:l.c.x+l.w/2,minZ:l.c.z-l.d/2,maxZ:l.c.z+l.d/2}))
    .map(l=>rectangle(l.c.x-l.w/2-.04,l.c.z-l.d/2-.04,l.c.x+l.w/2+.04,l.c.z+l.d/2+.04));
  const neighbours=occupied.filter(other=>touches(bounds,polygonBounds(other)));
  return cuts.length||neighbours.length?polygonOperation('difference',source,...cuts,...neighbours):source;
}
export function footprintArea(polygons) {
  return polygons.reduce((sum,poly)=>sum+poly.reduce((s,ring,i)=>{
    const area=Math.abs(ring.reduce((v,p,j)=>{const q=ring[(j+1)%ring.length];return v+p[0]*q[1]-q[0]*p[1];},0))/2;
    return s+(i?-area:area);
  },0),0);
}

/** Build material geometry arrays once per rebuild, merged by the renderer, never per frame. */
export function polygonHouse(b,polygons,{wall,roof,height,frontages=[],detailed=false,ties}) {
  const cos=Math.cos(b.yaw),sin=Math.sin(b.yaw);
  const local=p=>[cos*(p[0]-b.x)-sin*(p[1]-b.z),sin*(p[0]-b.x)+cos*(p[1]-b.z)];
  const world=p=>[b.x+cos*p[0]+sin*p[1],b.z-sin*p[0]+cos*p[1]];
  const shape=polygons.map(poly=>poly.map(ring=>ring.map(local))),bounds=polygonBounds(shape);
  const {minX,maxX,minZ,maxZ}=bounds,w=maxX-minX,d=maxZ-minZ;
  // Share a stream for all pieces of a material before allocating Three buffers.
  // Keep triangles unindexed so the sharp edges retain their original normals.
  const streams=new Map();
  const stream=material=>{
    if(!streams.has(material))streams.set(material,{vertices:[],uvs:[]});
    return streams.get(material);
  };
  const prism=(polys,material,bottom,top,ridge)=>{
    if(!polys.length)return;
    const {vertices,uvs}=stream(material);
    const vertex=(p,y)=>{
      const q=world(p),heightAt=typeof y==='function'?y(p):y;
      vertices.push(q[0],heightAt,q[1]);
      if(ridge!=null)uvs.push(p[0],Math.abs(p[1]-ridge));
      else uvs.push(q[0],material==='timber'?heightAt:q[1]);
    };
    for(const poly of polys) {
      const rings=poly.map(r=>r.slice(0,-1).map(p=>new THREE.Vector2(...p))).filter(r=>r.length>=3);
      if(!rings.length)continue;
      const flat=rings.flat(),faces=THREE.ShapeUtils.triangulateShape(rings[0],rings.slice(1));
      for(const [a,c,e] of faces){for(const i of[e,c,a])vertex(flat[i].toArray(),top);for(const i of[a,c,e])vertex(flat[i].toArray(),bottom);}
      for(const ring of rings)for(let i=0;i<ring.length;i++) {
        const a=ring[i].toArray(),c=ring[(i+1)%ring.length].toArray();
        for(const [p,y] of [[a,bottom],[a,top],[c,top],[a,bottom],[c,top],[c,bottom]])vertex(p,y);
      }
    }
  };
  // Interpret the shell from its immutable source, independently of progress.
  const paintSeed=hash01('limewash:'+b.id);
  const plaster=paintSeed<.37?'wall:#e2ac4e':paintSeed<.55?'wall:#d3ac68':
    paintSeed<.68?'wall:#e0ca96':paintSeed<.74?'wall:#95a49b':wall;
  const streets=frontages.map(s=>({
    point:local([s.x,s.z]),reach:s.name==='Bạch Đằng'?Math.max(2.25,(s.reach||0)+.25):0,
  }));
  const cut=rect=>polygonOperation('intersection',shape,rect);
  prism(shape,'paving',-.062,.065);
  const court=d>w*1.35&&d>2.1;
  const ranges=court?[[maxZ-d*.31,maxZ,height],[minZ,minZ+d*.29,height*.82]]:[[minZ,maxZ,height]];
  if(court) {
    const gallery=cut(rectangle(minX,minZ,minX+Math.min(.18,w*.16),maxZ));
    prism(gallery,'timber',height*.63,height*.66);
    for(let z=minZ+.35;z<maxZ-.25;z+=.65)prism(cut(rectangle(minX+Math.min(.10,w*.07),z-.014,minX+Math.min(.13,w*.10),z+.014)),'timber',.065,height*.63);
  }
  for(const [lo,hi,h] of ranges) {
    const area=cut(rectangle(minX-.01,lo,maxX+.01,hi));if(!area.length)continue;
    const ridge=(lo+hi)/2,rise=Math.min(.30,(hi-lo)*.30);
    const roofY=p=>h+rise*(1-Math.abs(p[1]-ridge)/((hi-lo)/2));
    // Split at the ridge: every top face is planar, including concave and splayed outlines.
    for(const [z0,z1] of [[lo,ridge],[ridge,hi]]) {
      const slope=polygonOperation('intersection',area,rectangle(minX-.01,z0,maxX+.01,z1));
      prism(slope,roof,p=>roofY(p)-.025,roofY,ridge);
      if(detailed)for(let x=minX+.08;x<maxX;x+=Math.max(.13,w/14)) {
        const channel=polygonOperation('intersection',slope,rectangle(x-.009,z0,x+.009,z1));
        prism(channel,roof,p=>roofY(p)+.002,p=>roofY(p)+.015,ridge);
      }
    }
    const cap=polygonOperation('intersection',area,rectangle(minX-.01,ridge-.025,maxX+.01,ridge+.025));
    const mortar=paintSeed<.49?'wall:#cabd9f':'stone';
    prism(cap,mortar,h+rise-.018,h+rise+.023);
    prism(cap,roof,h+rise+.023,h+rise+.038,ridge);
    // A convex, hole-free footprint can certify an inset by its four corners.
    // Notched or split lots always go through full polygon clipping.
    const boundary=area[0][0];
    const inside=([x,z])=>boundary.every(([u,v],i)=>{
      if(!i)return true;
      const [a,b]=boundary[i-1];
      return (u-a)*(z-b)-(v-b)*(x-a)>=-1e-12;
    });
    const convex=area.length===1&&area[0].length===1&&boundary.length<=12&&boundary.every(inside);
    for(const poly of area)for(const ring of poly)for(let i=1;i<ring.length;i++) {
      const a=ring[i-1],c=ring[i],dx=c[0]-a[0],dz=c[1]-a[1],length=Math.hypot(dx,dz);if(length<.06)continue;
      const nx=-dz/length,nz=dx/length;
      const strip=(u,v,inset=0,thickness=.035)=>[[[a[0]+dx*u+nx*inset,a[1]+dz*u+nz*inset],
        [a[0]+dx*v+nx*inset,a[1]+dz*v+nz*inset],[a[0]+dx*v+nx*(inset+thickness),a[1]+dz*v+nz*(inset+thickness)],
        [a[0]+dx*u+nx*(inset+thickness),a[1]+dz*u+nz*(inset+thickness)]]];
      // Intersection keeps all timber, plaster and thresholds inside the source outline.
      const band=(u,v,mat,y0,y1,inset=0,thickness=.035)=>{
        const rect=strip(u,v,inset,thickness),r=rect[0];
        if(convex&&r.every(inside))prism([[[...r,r[0]]]],mat,y0,y1);
        else prism(polygonOperation('intersection',area,rect),mat,y0,y1);
      };
      const mid=[(a[0]+c[0])/2,(a[1]+c[1])/2];
      let front=false,near=false,quay=false;
      for(const {point:[x,z],reach} of streets){
        const distance=Math.hypot(x-mid[0],z-mid[1]);
        if((mid[0]-x)*nx+(mid[1]-z)*nz<=.51*distance)continue;
        front=true;
        if(distance<2.8)near=true;
        if(distance<reach&&b.z>7)quay=true;
      }
      const corner=Math.min(.145,.082/length);
      // Require a fully contained rectangle before adding ANY bay. An alley
      // can lose depth to an angled lot or a notch without blocking the lane.
      const supports=depth=>{
        const mount=strip(corner,1-corner,0,depth);
        if(convex)return mount[0].every(inside);
        // The outside edge coincides with this ring. Snap the test a hair
        // inwards to avoid coincident-edge rounding in the intersection.
        const inset=strip(corner,1-corner,.000002,depth-.000002);
        const clipped=polygonOperation('intersection',area,inset);
        return clipped.length===1&&clipped[0].length===1&&clipped[0][0].length===5&&
          inset[0].every(([x,z])=>clipped[0][0].some(p=>Math.hypot(p[0]-x,p[1]-z)<.000002));
      };
      const shop=ring===poly[0]&&front&&length>.45;
      let depth=0;
      if(length>=.31) {
        if(shop&&supports(.145))depth=.145;
        else if(supports(.063))depth=.063;
        else if(supports(.024))depth=.024;
      }
      if(depth) {
        const ends=strip(corner,1-corner,0,depth)[0];
        const seed=Math.floor(hash01('bay:'+b.id+':'+a.join(':'))*4294967296)>>>0;
        streetBay({a:world(ends[0]),c:world(ends[1]),h,depth,wall:plaster,
          stream,seed,shop,near:near||detailed,quay,levels:b.levels,ties});
        // Stone feet and plaster piers meet both the threshold and the eave.
        for(const [u,v] of [[0,corner],[1-corner,1]]) {
          band(u,v,'stone',.065,.143);
          band(u,v,plaster,.143,h);
        }
      } else {
        band(0,1,plaster,.065,h);
      }
      // The old single prism interpolated from eave to eave, missing the
      // whole gable when its two endpoints lay on opposite roof slopes.
      // Split the edge at the ridge and follow it with a timber fascia.
      const tip=dz?(ridge-a[1])/dz:0;
      const segments=tip>0&&tip<1?[0,tip,1]:[0,1];
      for(let j=1;j<segments.length;j++){
        const u=segments[j-1],v=segments[j];
        const first=[a[0]+dx*u,a[1]+dz*u],last=[a[0]+dx*v,a[1]+dz*v];
        const left=roofY(first),right=roofY(last);
        if(Math.max(left,right)<=h+.0001)continue;
        const p=world(first),q=world(last);
        const fill=(mat,low0,low1,high0,high1)=>{
          if(low0>=high0&&low1>=high1)return;
          const {vertices,uvs}=stream(mat);
          const add=(point,y,x)=>{vertices.push(point[0],y,point[1]);uvs.push(x*length,y);};
          if(high0>low0){add(p,low0,u);add(p,high0,u);add(q,high1,v);}
          if(high1>low1){add(p,low0,u);add(q,high1,v);add(q,low1,v);}
        };
        const rim0=Math.max(h,left-.068),rim1=Math.max(h,right-.068);
        fill(plaster,h,h,rim0,rim1);
        fill(mortar,rim0,rim1,Math.max(h,left-.026),Math.max(h,right-.026));
      }
    }
  }
  const geometries=new Map();
  for(const [material,{vertices,uvs}] of streams) {
    if(!vertices.length)continue;
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.computeVertexNormals();
    geometries.set(material,[geo]);
  }
  return geometries;
}
