/** Render-only building outlines. OSM buildings are not cadastral property parcels. */
import * as THREE from 'three';
import clipping from 'polygon-clipping';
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
export function polygonHouse(b,polygons,{wall,roof,height,frontages=[],detailed=false}) {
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
  const prism=(polys,material,bottom,top)=>{
    if(!polys.length)return;
    const {vertices,uvs}=stream(material);
    const vertex=(p,y)=>{const q=world(p),heightAt=typeof y==='function'?y(p):y;vertices.push(q[0],heightAt,q[1]);uvs.push(q[0],material==='timber'?heightAt:q[1]);};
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
  // Only the observed river street gets this vocabulary. Retain splayed edges,
  // courtyards and split parcels when the full shallow mounting strip cannot fit.
  const river=b.z>7?frontages.filter(s=>s.name==='Bạch Đằng').map(s=>({
    point:local([s.x,s.z]),reach:Math.max(2.25,(s.reach||0)+.25),
  })):[];
  const ochre=b.id%3===0?'wall:#ddbf7b':'wall:#e5b65c';
  const shopfront=(strip,h,length)=>{
    // The backing sits behind all the panels within the 0.06-unit recess.
    // The lane between the doors remains open.
    const loft=h>=1.17,lintel=h*(loft?.49:.75);
    const backing=(u,v,y0,y1,mat,inset=.048)=>{
      const [ring]=strip(u,v,inset,.058-inset);
      prism([[[...ring,ring[0]]]],mat,y0,y1);
    };
    backing(.13,.87,lintel,h,ochre);
    backing(.13,.426,.065,lintel,'timber');
    backing(.574,.87,.065,lintel,'timber');
    backing(.426,.574,.065,.096,'paving',.006);
    // Panel depths are distinct. Emit a pair of triangles per face, grouped
    // by material across the house so the renderer can reuse its static batches.
    const pane=(mat,u,v,y0,y1,inset)=>{
      const {vertices,uvs}=stream(mat);
      const [a,c]=strip(u,v,inset,0)[0].slice(0,2).map(world);
      const put=(p,s,y)=>{vertices.push(p[0],y,p[1]);uvs.push(s*length,y);};
      put(a,u,y0);put(a,u,y1);put(c,v,y1);put(a,u,y0);put(c,v,y1);put(c,v,y0);
    };
    const frame='#a57c53',sill='#af8c58',wood='timber';
    pane(wood,.13,.87,lintel-.025,lintel+.036,.012);
    pane(sill,.13,.87,lintel+.017,lintel+.029,.006);
    for(const left of [.13,.574]) {
      const right=left+.296;
      for(const u of [left,right-.022])pane(frame,u,u+.022,.075,lintel-.025,.013);
      pane(frame,left+.022,right-.022,.104,.121,.016);
      pane(frame,left+.022,right-.022,lintel*.42,lintel*.42+.023,.016);
      pane(frame,left+.022,right-.022,lintel*.8,lintel*.8+.019,.016);
      for(let k=1;k<4;k++) {
        const x=left+.022+.063*k;
        pane(frame,x-.005,x+.005,.121,lintel-.025,.021);
      }
      for(let k=0;k<4;k++) {
        const x=left+.029+.063*k;
        pane('#70503b',x,x+.049,.137,lintel*.42-.009,.039);
        pane((b.id+k)%3===0?'glow':sill,x,x+.049,lintel*.8+.026,lintel-.036,.039);
      }
    }
    if(!loft) {
      // Narrow ventilation transoms below a single-storey eave.
      for(const u of [.18,.45,.72]) {
        pane(wood,u,u+.10,h*.835,h*.922,.033);
        for(let j=1;j<5;j++)pane(sill,u+.02*j-.003,u+.02*j+.003,h*.835,h*.922,.019);
      }
      return;
    }
    const bottom=lintel+.077,top=h-.096;
    for(const u of [.16,.40,.64]) {
      pane(wood,u,u+.20,bottom,top,.041);
      pane((b.id%2===0||u===.40)?'glow':'#70503b',u+.057,u+.143,bottom+.036,top-.033,.035);
      pane(wood,u+.094,u+.106,bottom+.032,top-.03,.027);
      pane(wood,u+.055,u+.145,top-.133,top-.115,.027);
      for(const x of [u+.007,u+.15]) {
        pane(frame,x,x+.043,bottom+.023,top-.023,.025);
        for(let k=1;k<6;k++) {
          const y=bottom+(top-bottom)*k/6;
          pane(wood,x,x+.043,y,y+.009,.019);
        }
      }
    }
    pane(wood,.13,.87,top,top+.034,.017);
    pane(wood,.13,.87,bottom-.032,bottom+.014,.012);
    pane(sill,.13,.87,bottom+.118,bottom+.137,.006);
    for(let j=0;j<=22;j++) {
      const x=.136+j*.033;
      pane(wood,x,x+.008,bottom+.014,bottom+.118,.010);
    }
  };
  const cut=rect=>polygonOperation('intersection',shape,rect);
  prism(shape,'paving',.015,.065);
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
      prism(slope,roof,p=>roofY(p)-.025,roofY);
      if(detailed)for(let x=minX+.08;x<maxX;x+=Math.max(.13,w/14)) {
        const channel=polygonOperation('intersection',slope,rectangle(x-.009,z0,x+.009,z1));
        prism(channel,roof,p=>roofY(p)+.002,p=>roofY(p)+.015);
      }
    }
    prism(polygonOperation('intersection',area,rectangle(minX-.01,ridge-.022,maxX+.01,ridge+.022)),roof,h+rise,h+rise+.035);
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
      const facing=frontages.some(street=>{const p=local([street.x,street.z]);return (p[0]-mid[0])*nx+(p[1]-mid[1])*nz<0;});
      if(facing&&length>.70&&h>.72&&ring===poly[0]&&river.some(({point:[x,z],reach})=>{
        const distance=Math.hypot(x-mid[0],z-mid[1]);
        return distance<reach&&(mid[0]-x)*nx+(mid[1]-z)*nz>.55*distance;
      })) {
        // Reuse the ordinary upper-wall intersection to reject notches or holes.
        // Every inset plane is strictly inside this rectangle, even on angled lots.
        const mount=strip(.13,.87,.002,.058),support=polygonOperation('intersection',area,mount);
        if(support.length===1&&support[0].length===1&&support[0][0].length===5&&
            mount[0].every(([x,z])=>support[0][0].some(p=>Math.hypot(p[0]-x,p[1]-z)<.000002))) {
          band(0,.13,ochre,.065,h);band(.87,1,ochre,.065,h);
          shopfront(strip,h,length);
          band(0,1,ochre,h,roofY);
          band(0,1,'timber',h-.055,h-.025,.014,.045);
          continue;
        }
        // A clipped rectangle remains a valid upper wall for the simple facade.
        prism(support,wall,h*.80,h);
      } else if(facing&&length>.45)band(.13,.87,wall,h*.80,h);
      if(facing&&length>.45) {
        band(0,.13,wall,.065,h);band(.87,1,wall,.065,h);
        band(.15,.43,'timber',.08,h*.77,.025,.025);band(.57,.85,'timber',.08,h*.77,.025,.025);
        for(const u of [.13,.45,.55,.87])band(u,Math.min(1,u+.02),'timber',.065,h*.82,.012,.03);
        band(.13,.87,'timber',h*.78,h*.83,.01,.04);
        band(.44,.56,'paving',.065,.095,.01,.11);
        if(h>1.25)for(const u of [.22,.65])band(u,u+.15,'timber',h*.84,h*.97,.035,.022);
      } else band(0,1,wall,.065,h);
      band(0,1,wall,h,roofY);
      band(0,1,'timber',h-.055,h-.025,.014,.045);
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
