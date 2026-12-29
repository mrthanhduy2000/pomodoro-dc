// Street furniture is scenery only. Derive the doorways from the *clipped*
// fronts so changing the user's layout can never put a pot in a new building.
import * as THREE from 'three';
import { plotCenter } from '../city/layout.js';
import { hash01 } from '../engine/city.js';
import { MAP_ROADS, MAP_STREET_SEGMENTS, streetIntersectsEnvelope } from '../engine/hoianMap.js';
import { riverKit } from './riverGeometry.js';
import { SHORE } from './riverside.js';
import { southFronts } from './anHoiStreet.js';

const tau=Math.PI*2;
const umber='#62402d',wood='#905f3b',bronze='#513e2a',soot='#282720';
const foliage=['#315741','#547536','#608944','#749342','#9daa4c','#416f46'];
const pick=(arr,t)=>arr[Math.floor(t*arr.length)];

// A folded, drooping blade. Each side has its own normal along the midrib.
function blade({face},color,[x,y,z],angle,length,width,lift,droop) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const point=(u,v,h)=>[x+c*length*u-s*v,y+h,z+s*length*u+c*v];
  const stem=[x,y,z],tip=point(1,0,lift-droop),ridge=point(.48,0,lift*.68);
  for(const side of [-1,1]) {
    const edge=point(.46,side*width,lift*.5-width*.36);
    face(color,side>0?[ridge,stem,edge,tip]:[ridge,tip,edge,stem]);
  }
}

function planter(kit,x,z,r,h,color) {
  const {face}=kit;
  const ring=(i,y,w)=>[x+r*w*Math.cos(tau*i/10),y,z+r*w*Math.sin(tau*i/10)];
  for(let i=0;i<10;i++) {
    face(color,[ring(i,0,.65),ring(i,h*.87,1),ring(i+1,h*.87,1),ring(i+1,0,.65)]);
    face('#793f2a',[ring(i,h*.87,1),ring(i,h,1.07),ring(i+1,h,1.07),ring(i+1,h*.87,1)]);
  }
  face('#392f24',Array.from({length:10},(_,i)=>ring(i,h,1.07)));
  for(let i=0;i<12;i++) {
    const u=hash01(i+'-plant'),v=hash01(i+'-green');
    blade(kit,pick(foliage,v),[x,h,z],i*2.4,(1.5-u)*r,r*.3,(.8+2*u)*r,(1-u)*r*.83);
  }
}

// Bougainvillea fans over a post, then trails down from the eaves in uneven
// cascades. Paper bracts cluster at shoot tips, separated by darker leaves.
function vine(kit,colors,direction) {
  const {tube,beam,face,lantern}=kit;
  const d=direction;
  planter(kit,-.33*d,0,.082,.14,'#b25835');
  const stem=[[-.33*d,.13,0],[-.36*d,.34,.02],[-.31*d,.63,0],[-.22*d,.86,0],[.02*d,.92,0]];
  tube(umber,stem,.018,6);
  beam(wood,[-.39,.82,0],[.4,.82,0],.011);
  beam(wood,[-.37*d,.46,0],[-.12*d,.82,0],.009);
  beam(bronze,[.19*d,.82,0],[.19*d,.66,0],.004,4);
  lantern([.19*d,.601,0],.052,'#ffa63e',1.11);
  for(let i=0;i<12;i++) {
    const rnd=s=>hash01(i+'-bougainvillea-'+d+'-'+s);
    const x=d*(-.39+i*.07),y=.93-.09*(x*x*4)+.079*rnd('arch'),z=(rnd('back')-.5)*.094;
    const fall=(i<4?.4:i>9?.28:.13)+.17*rnd('tail');
    const tip=[x+(rnd('side')-.5)*.14,y-fall,z+.024];
    tube(umber,[[x,.82,0],[x,y,z],tip],.005,4);
    for(let j=0;j<9;j++) {
      const t=j/9,a=j*2.4+i;
      const p=[x+(tip[0]-x)*t,y-fall*t,z+.024*t];
      blade(kit,pick(foliage,rnd(j+'leaf')),p,a,.093,.044,.055,.079);
      if(j%3===2)continue;
      const [u,v,w]=p,dx=.042*Math.cos(a),dz=.053*Math.sin(a);
      const color=pick(colors,rnd(j+'petal'));
      face(color,[[u,v,w],[u+dx-.042,v+.062,w+dz],[u+dx+.038,v+.073,w+dz+.022]]);
      face(color,[[u,v,w],[u+dx,v+.056,w+dz-.047],[u+dx+.048,v+.044,w+dz+.042]]);
      face(color,[[u,v,w],[u-dx-.037,v-.031,w+.034],[u-dx+.04,v+.023,w+.048]]);
    }
  }
}

function shadeTree(kit) {
  const {tube,beam,face}=kit;
  tube('#614d37',[[0,-.13,0],[-.046,.34,0],[0,.72,.033],[.016,1.06,-.06]],.068,9);
  for(let i=0;i<9;i++) {
    const a=i*2.4,r=.25+.19*hash01(i+'-shade'),c=Math.cos(a),s=Math.sin(a);
    const x=r*c,y=1.19+.43*hash01(i+'-branch'),z=r*s;
    if(i<7)beam('#534231',[0,.28,0],[.15*c,-.056,.15*s],.029,5);
    tube('#695238',[[0,.72+i*.03,0],[x*.59,y-.22,z*.56],[x,y,z]],.029,5);
    // Overlapping scalloped skirts, pierced at their edges by sunlit shoots.
    const ring=(j,h,w)=>[x+w*Math.cos(j*tau/9),y+h+.062*Math.sin((j%9)*3.9+i),z+w*Math.sin(j*tau/9)];
    for(let j=0;j<9;j++) {
      const dark=pick(['#284937','#365932','#41603b'],hash01(j+'-shade-'+i));
      const green=pick(foliage,hash01(j+'-canopy-'+i));
      const p=ring(j,.035,.29),q=ring(j+1,.035,.29);
      face(dark,[[x,y-.16,z],p,q]);
      face(green,[q,p,[x,y+.234,z]]);
      blade(kit,green,ring(j,.05,.21),j*tau/9,.175,.076,.093,.138);
      blade(kit,pick(foliage,hash01(j+'-sun-'+i)),ring(j,.204,.084),j*tau/9+.32,.15,.068,.075,.123);
    }
  }
}

// Whitewashed lower bark and a narrow planting pocket at the outside edge
// of the pavement. Local -Z faces the road. Branches fan out above head height.
function avenueTree(kit) {
  const {box,beam,tube,face}=kit;
  box('#72685a',[0,.034,0],[.226,.215,.112]);
  box('#443b2c',[0,.142,0],[.197,.006,.098]);
  beam('#c5bba3',[0,.134,0],[-.019,.436,-.007],.048,8);
  for(const side of [-1,1])beam('#a9a18e',[0,.29,0],[side*.076,.143,0],.021,5);
  tube('#5e4b36',[[-.019,.434,-.007],[.017,.76,-.061],[-.049,1.05,-.14]],.049,7);
  const boughs=[
    [-.59,1.59,-.32],[-.17,1.51,-.53],[.39,1.63,-.36],
    [.63,1.82,-.47],[-.37,1.89,-.48],[.075,2,-.34],
  ];
  for(const [i,[x,y,z]] of boughs.entries()) {
    const c=hash01(i+'-bark');
    tube(c<.5?'#544533':'#6d553e',[[0,.85+c*.13,-.102],[x*.48,1.24+c*.12,z*.82],[x,y,z]],.023,4);
    const spray=(j,r,h)=>{
      const a=tau*j/8+i*2.4,w=r*(1+.22*Math.sin(a*3+i));
      return [x+Math.cos(a)*w,y+h+.066*Math.sin(5*a),z+Math.sin(a)*w*.51];
    };
    for(let j=0;j<8;j++) {
      const low=spray(j,.35,-.06),next=spray(j+1,.35,-.06);
      const high=spray(j,.31,.137),top=spray(j+1,.31,.137);
      const dark=pick(['#203e2f','#284831','#385c37'],hash01(i+'-'+j+'-shade'));
      const green=pick(['#597c3e','#719042','#648046','#4c773e'],hash01(i+'-'+j+'-green'));
      face(dark,[[x,y-.2,z],low,next]);
      face(i<3?dark:'#3e6234',[low,high,top,next]);
      face(green,[top,high,[x,y+.274,z]]);
      const a=tau*j/8+i*2.4;
      face(green,[high,low,[low[0]+.135*Math.cos(a),low[1]-.097,low[2]+.049*Math.sin(a)]]);
      blade(kit,green,spray(j,.26,.113),a,.126,.067,.09,.18);
    }
  }
}

function bicycle(kit) {
  const {beam,tube,box,face}=kit;
  const sea='#276568',steel='#9d9785',leather='#7c3c24';
  for(const x of [-.117,.117]) {
    const p=(j,r,z=0)=>[x+Math.sin(j*tau/20)*r,.075+Math.cos(j*tau/20)*r,z];
    for(let j=0;j<20;j++) {
      for(const z of [-.004,.004])face(soot,[p(j,.075,z),p(j+1,.075,z),p(j+1,.065,z),p(j,.065,z)]);
      face('#403b34',[p(j,.075,-.004),p(j+1,.075,-.004),p(j+1,.075,.004),p(j,.075,.004)]);
      if(j<10)face(steel,[p(j,.067),p(j+.12,.067),p(j+10,.067),p(j+10.12,.067)]);
    }
    beam(steel,[x,.075,-.013],[x,.075,.013],.007);
  }
  const seat=[-.046,.174,0],hub=[-.012,.065,0],fork=[.077,.184,0];
  tube(sea,[seat,[-.117,.075,0],hub,seat,fork,hub],.005,5);
  tube(sea,[[.117,.075,0],fork,[.064,.227,0]],.005,5);
  tube(steel,[[.03,.222,-.048],[.064,.227,-.038],[.064,.227,.038],[.03,.222,.048]],.004,5);
  beam(steel,seat,[-.055,.198,0],.004);
  box(leather,[-.055,.202,0],[.051,.012,.032]);
  beam(steel,hub,[-.012,.065,.016],.022,9);
  beam(soot,hub,[-.032,0,.056],.004);
  box(wood,[.123,.175,0],[.069,.009,.082]);
  beam(steel,fork,[.13,.173,0],.004);
  for(let j=0;j<4;j++) {
    const y=.184+j*.012;
    for(const s of [-1,1]) {
      const z=s*.04,x=.123+s*.034;
      face('#bf8950',[[.089,y,z],[.157,y,z],[.157,y+.008,z],[.089,y+.008,z]]);
      face('#a46f40',[[x,y,-.04],[x,y,.04],[x,y+.008,.04],[x,y+.008,-.04]]);
    }
  }
  for(let j=0;j<8;j++)blade(kit,foliage[j%6],[.123,.21,0],j*2.4,.046,.01,.055,.022);
}

function streetShapes() {
  const kit=riverKit(),{group,box,beam,lantern}=kit;
  group('paperFlowers',()=>vine(kit,['#b32159','#d72761','#f74b8b','#fe8b9d'],1));
  group('apricotFlowers',()=>vine(kit,['#ffdbc0','#fff2d7','#e8743d','#ffa55a'],-1));
  group('banyan',()=>shadeTree(kit));
  group('avenue',()=>avenueTree(kit));
  group('step',()=>{
    box('#706459',[0,-.075,0],[.96,.11,.95]);
    box('#9d9080',[0,-.01,0],[1,.02,1]);
  });
  group('pots',()=>{
    planter(kit,-.058,0,.056,.113,'#476865');
    planter(kit,.058,.016,.041,.077,'#b76335');
  });
  group('cycle',()=>bicycle(kit));
  group('tea',()=>{
    for(const x of [-.175,0,.175]) {
      const h=x ? .074 : .132;
      for(const i of [-1,1])for(const j of [-1,1])
        beam(umber,[x+i*.044,0,j*.044],[x+i*.035,h,j*.035],.008,4);
      if(x)box(wood,[x,h,0],[.102,.014,.102]);
      else beam('#8e5034',[x,h-.006,0],[x,h+.008,0],.093,12);
    }
    for(const x of [-.046,.046])beam('#dfdcc6',[x,.14,.014],[x,.167,.014],.014,8);
    beam('#467374',[0,.14,-.024],[0,.186,-.024],.029,8);
    beam('#d9c8a8',[0,.186,-.024],[0,.191,-.024],.021,8);
  });
  group('silkStand',()=>{
    box('#75675c',[0,.039,0],[.111,.079,.117]);
    beam(umber,[0,.052,0],[0,.819,0],.015);
    beam(wood,[-.128,.784,0],[.147,.784,0],.012);
    for(const [x,y,r,color] of [[-.101,.642,.063,'#d72d21'],[.091,.559,.073,'#ffa22d'],[-.098,.411,.049,'#efa349']]) {
      beam(bronze,[x,.784,0],[x,y,0],.003,4);
      lantern([x,y,0],r,color,1.32);
    }
  });
  return Object.fromEntries(Object.entries(kit.shapes).map(([name,surfaces])=>{
    const bounds=surfaces.reduce((box,g)=>g?box.union(g.boundingBox):box,new THREE.Box3());
    return [name,{surfaces,size:bounds.getSize(new THREE.Vector3()),center:bounds.getCenter(new THREE.Vector3())}];
  }));
}

function corners({x,z,width,depth,yaw=0}) {
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
    [x+(c*i*width+s*j*depth)/2,z+(c*j*depth-s*i*width)/2]);
}

// In the proposed object's axes test each edge against the box, then use
// ray crossing to catch boxes wholly enclosed by a concave footprint.
function intersects({x,z,width,depth,yaw},ring,margin=.006) {
  const c=Math.cos(yaw),s=Math.sin(yaw),w=width/2+margin,d=depth/2+margin;
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++) {
    const [ax,az]=ring[j],[bx,bz]=ring[i];
    if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
    const u=c*(ax-x)-s*(az-z),v=s*(ax-x)+c*(az-z);
    const dx=c*(bx-ax)-s*(bz-az),dz=s*(bx-ax)+c*(bz-az);
    if(Math.abs(2*u+dx)>2*w+Math.abs(dx)||Math.abs(2*v+dz)>2*d+Math.abs(dz))continue;
    if(Math.abs(u*dz-v*dx)<=w*Math.abs(dz)+d*Math.abs(dx))return true;
  }
  return inside;
}

function spatialGrid() {
  const cells=new Map();
  const key=(x,z)=>x*1000+z;
  return {
    add(item,points,pad) {
      const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
      const right=Math.floor((Math.max(...xs)+pad)/4),bottom=Math.floor((Math.max(...zs)+pad)/4);
      for(let i=Math.floor((Math.min(...xs)-pad)/4);i<=right;i++)
        for(let j=Math.floor((Math.min(...zs)-pad)/4);j<=bottom;j++) {
          const k=key(i,j);
          if(!cells.has(k))cells.set(k,[]);
          cells.get(k).push(item);
        }
    },
    near(x,z){return cells.get(key(Math.floor(x/4),Math.floor(z/4)))||[];},
  };
}

const water=SHORE.outline.map(p=>[p.x,p.z]);
const streetName=new Map(MAP_ROADS.map(r=>[r.id,r.name]));
const avenueSpacing=new Map([['Phan Châu Trinh',2.57],['Nguyễn Thị Minh Khai',3.48],['Lê Lợi',7.6]]);
const roads=spatialGrid();
for(const seg of MAP_STREET_SEGMENTS)roads.add(seg,[[seg.a.x,seg.a.z],[seg.b.x,seg.b.z]],3);

// Find the closest reasonably parallel street in front of each usable edge.
// Keep the edge's own angle and outward normal, even on very short alleys.
function frontage(ring) {
  const winding=Math.sign(ring.reduce((area,[x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length];return area+x*v-z*u;
  },0));
  let best=null;
  for(let i=0;i<ring.length;i++) {
    const [a,b]=ring[i],[u,v]=ring[(i+1)%ring.length],length=Math.hypot(u-a,v-b);
    if(length<.46)continue;
    const x=(a+u)/2,z=(b+v)/2,nx=winding*(v-b)/length,nz=winding*(a-u)/length;
    for(const r of roads.near(x,z)) {
      const t=Math.max(0,Math.min(1,((x-r.a.x)*r.dx+(z-r.a.z)*r.dz)/(r.length*r.length)));
      const dx=r.a.x+t*r.dx-x,dz=r.a.z+t*r.dz-z,distance=Math.hypot(dx,dz);
      const gap=distance-r.halfWidth;
      if(gap<.15||gap>1.38||dx*nx+dz*nz<distance*.87||Math.abs(r.dx*nx+r.dz*nz)>r.length*.45)continue;
      if(!best||gap<best.gap)best={x,z,nx,nz,length,gap,street:streetName.get(r.roadId)};
    }
  }
  return best;
}

let shared;
function layout(scene,shapes) {
  const items=Object.fromEntries(Object.keys(shapes).map(name=>[name,[]]));
  const grid=spatialGrid(),candidates=[];
  // The largest crown has a projected radius below 1.5 units in either axis.
  const reserve=ring=>grid.add(ring,ring,1.8);
  const addWall=(ring,id)=>{
    reserve(ring);
    const wall=frontage(ring);
    if(wall)candidates.push({...wall,id});
  };
  for(const {id,polygons} of scene.mapFootprints)for(const [ring] of polygons)addWall(ring,id);
  for(const box of scene.streetModelBounds||[])reserve(corners(box));
  for(const b of scene.mapContext||[])if(!b.outline||b.survey)reserve(corners({...b,width:b.renderWidth||b.width}));
  for(const b of scene.model.city.buildings) {
    const box={...plotCenter(b.plot),width:b.site?.width||3.9,depth:b.site?.depth||3.2};
    reserve(corners(box));
    if(b.site)reserve(corners(b.site));
    else if(b.world)reserve(corners({...box,width:3.9*(b.world.sx||1),depth:3.2*(b.world.sz||1),yaw:b.world.yaw}));
  }
  for(const b of scene.model.placementSites||[]) {
    reserve(corners(b));
    if(b.yaw)reserve(corners({...b,yaw:0}));
  }
  for(const b of southFronts([]))addWall(corners(b),'south-'+b.x);
  for(const {x,z,r} of scene.treeCrowns)reserve(corners({x,z,width:2*r,depth:2*r}));

  function place(name,x,z,yaw,scale,offset=0,sx=scale,sz=scale) {
    const {size,center}=shapes[name],tree=name==='banyan';
    const width=size.x*sx+.017,depth=size.z*sz+.017;
    const s=Math.sin(yaw),c=Math.cos(yaw);
    x+=s*(offset+depth/2);z+=c*(offset+depth/2);
    const box={x,z,yaw,width,depth};
    if(streetIntersectsEnvelope(box,.04,roads.near(x,z))||
       grid.near(x,z).some(ring=>intersects(box,ring))||intersects(box,water,1.01))return false;
    reserve(corners(box));
    const y=tree?0:.071;
    const tx=x-c*center.x*sx-s*center.z*sz,tz=z-c*center.z*sz+s*center.x*sx;
    items[name].push(new THREE.Matrix4().makeRotationY(yaw)
      .scale(new THREE.Vector3(sx,scale,sz)).setPosition(tx,y,tz));
    if(tree)scene.treeCrowns.push({x,y:1.46*scale,z,r:Math.max(width,depth)/2});
    else items.step.push(new THREE.Matrix4().makeRotationY(yaw)
      .scale(new THREE.Vector3(width,1,depth)).setPosition(x,y,z));
    return true;
  }

  // A continuous planting rhythm follows each side of the surveyed polyline.
  // Keep at least .13 units of clear pavement beside the full carriageway.
  function streetTree(r,t,side,key) {
    const yaw=-Math.atan2(r.dz,r.dx)+(side<0?Math.PI:0),s=Math.sin(yaw),c=Math.cos(yaw);
    const tx=r.a.x+r.dx*t/r.length+s*(r.halfWidth-.022);
    const tz=r.a.z+r.dz*t/r.length+c*(r.halfWidth-.022);
    if(tx< -57||tx>143||tz< -38||tz>21)return false;
    const base={x:tx,z:tz,width:.29,depth:.112,yaw};
    const nearby=roads.near(tx,tz);
    if(streetIntersectsEnvelope(base,-.09,nearby)||
        streetIntersectsEnvelope(base,.15,nearby.filter(o=>o.roadId!==r.roadId)))return false;
    const {size,center}=shapes.avenue;
    const sx=.88+.25*hash01(key+'-spread'),sy=1+.18*hash01(key+'-height');
    const sz=Math.min(1,.7/(size.z/2-center.z));
    const x=tx+c*center.x*sx+s*center.z*sz,z=tz-s*center.x*sx+c*center.z*sz;
    const crown={x,z,yaw,width:size.x*sx,depth:size.z*sz};
    if(grid.near(x,z).some(ring=>intersects(crown,ring))||intersects(crown,water,1.01))return false;
    reserve(corners(crown));
    items.avenue.push(new THREE.Matrix4().makeRotationY(yaw)
      .scale(new THREE.Vector3(sx,sy,sz)).setPosition(tx,.142*(1-sy),tz));
    scene.treeCrowns.push({x,y:1.78*sy,z,r:crown.width/2});
    return true;
  }

  for(const [id,name] of streetName) {
    const spacing=avenueSpacing.get(name);
    if(!spacing)continue;
    const segments=MAP_STREET_SEGMENTS.filter(r=>r.roadId===id);
    for(const side of [-1,1]) {
      let t=side<0?1.02:1.02+spacing*.45;
      for(const r of segments) {
        for(;t<r.length;t+=spacing) {
          const key=r.a.x+'-'+side+'-'+t;
          const jitter=(hash01(key+'-step')-.5)*.42;
          for(const shift of [jitter,.47,-.47]) {
            if(t+shift<0||t+shift>r.length)continue;
            if(streetTree(r,t+shift,side,key))break;
          }
        }
        t-=r.length;
      }
    }
  }

  for(const {id,x,z,nx,nz,length,gap,street} of candidates) {
    const rand=salt=>hash01(id+'-doorway-'+salt);
    const pink=street==='Châu Thượng Văn'||(street==='Nguyễn Thái Học'&&rand('cascade')<.63);
    if(!pink&&rand('skip')<.23)continue;
    const bikes=street==='Trần Phú'&&rand('parked')<.32;
    const primary=pink?'paperFlowers':bikes?'cycle':
      pick(['paperFlowers','paperFlowers','apricotFlowers','cycle','tea','silkStand','pots'],rand('kit'));
    const side=rand('end')<.5?1:-1,yaw=Math.atan2(nx,nz);
    for(const name of new Set([primary,'pots',rand('fallback')<.5?'cycle':'silkStand'])) {
      const cascade=pink&&name==='paperFlowers';
      const scale=cascade?1.14+.22*rand('height'):.81+.22*rand(name);
      const sx=cascade?Math.min(1.54,(length-.054)/shapes[name].size.x):scale;
      const sz=cascade?Math.min(1.06,(gap-.08)/shapes[name].size.z):scale;
      if(cascade&&(sx<.57||sz<.36))continue;
      const free=length-shapes[name].size.x*sx-.046;
      if(free<0)continue;
      // Off to one jamb so that the centre of the doorway stays accessible.
      const along=side*free*(.38+.11*rand('shift'));
      if(!place(name,x+along*nz,z-along*nx,yaw,scale,.016,sx,sz))continue;
      if(bikes&&name==='cycle') {
        for(let i=1;i<=2;i++) {
          const next=along-side*.435*i;
          if(Math.abs(next)>free/2)break;
          if(!place(name,x+next*nz,z-next*nx,yaw,scale*.96,.024*i))break;
        }
      }
      break;
    }
  }
  for(const r of MAP_STREET_SEGMENTS) {
    if(avenueSpacing.has(streetName.get(r.roadId)))continue;
    const salt=r.roadId+'-'+r.a.x,angle=-Math.atan2(r.dz,r.dx);
    for(let t=1.3+hash01(salt)*3;t<r.length;t+=4.7) {
      const x=r.a.x+r.dx*t/r.length,z=r.a.z+r.dz*t/r.length;
      if(x< -49||x>144||z< -37||z>21)continue;
      const yaw=angle+(hash01(t+'-side-'+salt)<.5?Math.PI:0);
      const scale=.77+.38*hash01(t+'-size-'+salt);
      if(!place('banyan',x,z,yaw,scale,r.halfWidth+.11))
        place('banyan',x,z,yaw+Math.PI,scale*.86,r.halfWidth+.11);
    }
  }
  return items;
}

export function drawOldTownStreet(scene) {
  shared??=streetShapes();
  const items=layout(scene,shared);
  const body=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,
    roughness:scene.a.weather==='rain' ? .57 : .82});
  scene.disposables.push(body);
  const silk=scene.artMaterials.get('riverSilk')||body;
  for(const [name,matrices] of Object.entries(items)) {
    if(!matrices.length)continue;
    shared[name].surfaces.forEach((geometry,i)=>{
      if(!geometry)return;
      const mesh=scene.instanced(geometry,i?silk:body,matrices.length,{shadow:!i&&name!=='step'});
      mesh.name='oldTown-'+name+(i?'-silk':'');
      // Tint by position so pruning a blocked doorway cannot recolour its neighbours.
      const shade=new THREE.Color();
      matrices.forEach((matrix,j)=>{
        mesh.setMatrixAt(j,matrix);
        const key=matrix.elements[12]+'-'+matrix.elements[14];
        const light=.78+.32*hash01(key+'-patina'),warm=hash01(key+'-shade')-.5;
        mesh.setColorAt(j,shade.setRGB(light+warm*.27,light,light-warm*.26));
      });
      mesh.computeBoundingSphere();
      mesh.frustumCulled=true;
    });
  }
}
