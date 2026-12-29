import { MAP_ROADS, mappedStreetProfile } from '../engine/hoianMap.js';

// Separate the three tagged spans from the similarly named southern approach.
const spans=MAP_ROADS.filter(r=>r.name==='Cầu An Hội'&&r.bridge==='yes')
  .sort((a,b)=>a.points[0].z-b.points[0].z);
const first=spans[0].points[0],last=spans.at(-1).points.at(-1);
const length=Math.hypot(last.x-first.x,last.z-first.z);
const along=p=>Math.hypot(p.x-first.x,p.z-first.z)-length/2;
const [start,end]=spans.find(r=>r.surface==='wood').points.map(along);
const half=mappedStreetProfile(spans[0]).halfWidth;
export const AN_HOI={
  first,last, x:(first.x+last.x)/2,z:(first.z+last.z)/2,
  yaw:Math.atan2(last.x-first.x,last.z-first.z),
  ids:spans.map(r=>r.id)
};
const gold='#e8b958',ink='#32252b',iron='#453537',clay='#944a36';
const rise=.455;
const height=z=>rise-.36*Math.max(0,(start-z)/(length/2+start),(z-end)/(length/2-end));

// The paired carved faces share a solid core. Gilt inlays are lit by the same dusk
// material as the silk lamps, without adding a light, texture or separate draw call.
function carving(face,point,rows,depth,tint) {
  for(let i=1;i<rows.length;i++) {
    const [a,b,c]=rows[i-1],[d,e,f]=rows[i];
    for(const s of [-1,1]) {
      const p=(u,v)=>point(u,v,depth*s);
      face(ink,[p(a,b),p(a,c),p(d,f),p(d,e)]);
      const inset=(u,v)=>point(u,v,(depth+.002)*s);
      face(tint,[inset(a,b+.012),inset(a,c-.012),inset(d,f-.012),inset(d,e+.012)],true);
    }
    for(const [v,w] of [[b,e],[c,f]])face('#704433',[
      point(a,v,-depth),point(d,w,-depth),point(d,w,depth),point(a,v,depth)
    ]);
  }
  const [a,b,c]=rows.at(-1);
  face(iron,[point(a,b,-depth),point(a,c,-depth),point(a,c,depth),point(a,b,depth)]);
}

function crest({box,beam,face},x,mid,r) {
  const point=(u,y,d=0)=>[x+d,rise+y,mid+r*u];
  for(const side of [-1,1]) {
    const p=(u,y,d)=>point(side*u,y,d);
    box(clay,p(1,.233),[.122,.466,.125]);
    box('#73372b',p(1,.043),[.14,.086,.145]);
    box(iron,p(1,.582),[.127,.25,.125]);
    for(const d of [-.065,.065])for(let k=0;k<10;k++) {
      const h=.475+k*.022;
      face(gold,[p(.934,h,d),p(1.066,h,d),p(1.066,h+.013,d),p(.934,h+.013,d)],true);
    }
    beam(iron,p(1,.424),p(.498,.012),.004,4);
    // The upswept stepped arch is parallel to the railing on EACH side.
    carving(face,p,[[0,.847,.92],[.405,.847,.92],[.423,.826,.887],[.491,.801,.865],
      [.496,.769,.84],[.61,.765,.832],[.77,.733,.803],[.93,.694,.763],
      [1.10,.666,.738],[1.22,.665,.741],[1.26,.692,.744]],.073,gold);
    carving(face,p,[[0,.48,.842],[.077,.475,.835],[.105,.49,.772],[.21,.509,.755],
      [.31,.555,.741],[.40,.524,.719],[.47,.536,.707],[.56,.508,.694],
      [.67,.533,.684],[.75,.502,.652],[.805,.516,.615],[.827,.544,.583]],.036,'#eda875');
    // Each curl is a tapering marquetry strip on the two faces of a cloud.
    for(const d of [-.04,.04])for(const [u,y,sign] of [[.49,.612,-1],[.74,.565,1]]) {
      const path=(i,w)=>{
        const t=i*.52,j=1-i/21;
        return p(u+sign*(.148*j+w)*Math.cos(t),y+(.059*j+w)*Math.sin(t),d);
      };
      for(let i=0;i<18;i++)face(ink,[path(i,0),path(i,.01),path(i+1,.01),path(i+1,0)]);
    }
  }
  // Round medallion with the covered-bridge silhouette on both faces.
  const ring=(i,radius,d)=>[x+d,rise+.552+Math.sin(i*Math.PI/12)*radius,mid+Math.cos(i*Math.PI/12)*radius];
  for(let i=0;i<24;i++) {
    face(iron,[ring(i,.119,-.05),ring(i,.119,.05),ring(i+1,.119,.05),ring(i+1,.119,-.05)]);
    for(const s of [-1,1]) {
      face(ink,[ring(i,.119,.05*s),ring(i,.103,.05*s),ring(i+1,.103,.05*s),ring(i+1,.119,.05*s)]);
      face('#ffe8a7',[ring(i,.103,.05*s),ring(i+1,.103,.05*s),point(0,.552,.05*s)],true);
    }
  }
  for(const d of [-.053,.053]) {
    const q=(z,h)=>[x+d,rise+.552+h,mid+z];
    for(const s of [-1,1]) {
      for(const h of [-.014,.02,.052])face(ink,[q(0,h),q(0,h+.013),q(.078*s,h-.004),q(.078*s,h-.017)]);
      for(const z of [.022,.055])face(ink,[q(z*s,-.052),q(z*s,.018),q((z+.01)*s,.018),q((z+.01)*s,-.052)]);
    }
  }
}

// Lantern brackets project over the water. A striped box column carries each bracket.
function lampPost({box,face,beam,lantern},s,z,y) {
  const at=(u,v,d=0)=>[s*(half+u),y+v,z+d];
  box(ink,at(.029,.352),[.093,.718,.093]);
  box('#855127',at(.032,-.032),[.137,.081,.133]);
  for(const d of [-.048,.048])for(let j=0;j<24;j++) {
    const h=.024+j*.028;
    face(gold,[at(-.004,h,d),at(.063,h,d),at(.063,h+.018,d),at(-.004,h+.018,d)],true);
  }
  for(const u of [-.019,.077]) {
    for(const d of [-.04,.032])face(gold,[at(u,.018,d),at(u,.7,d),at(u,.7,d+.008),at(u,.018,d+.008)],true);
    for(let j=0;j<6;j++) {
      const h=.037+.11*j,d=j%2?-.03:.008;
      face(gold,[at(u,h,d),at(u,h+.081,d),at(u,h+.081,d+.022),at(u,h,d+.022)],true);
    }
  }
  carving(face,at,[[.073,.571,.683],[.134,.573,.673],[.17,.597,.655],
    [.232,.6,.638],[.27,.613,.655]],.025,gold);
  beam(iron,at(.199,.615),at(.199,.147),.004,4);
  for(let k=0;k<3;k++)lantern(at(.199,.507-k*.155),.068-k*.009,'#df2524');
}

function rail({beam,face,box},s,a,b,centre) {
  const x=s*(half-.105),n=centre?4:3;
  const point=(t,dy,dx=0)=>{
    const z=a+(b-a)*t;
    return [x+s*dx,height(z)+dy,z];
  };
  for(const h of [.037,.15,.197])beam(iron,point(0,h),point(1,h),h>.19?.012:.005,4);
  for(let i=0;i<n;i++) {
    const t=(i+.5)/n;
    if(i)box(iron,point(i/n,.1),[.022,.2,.021]);
    // Round fretwork with a central band and alternating verticals.
    const q=(z,h)=>point(t+z/(b-a),.094+h);
    const ring=(j,r)=>q(Math.cos(j*Math.PI/6)*r,Math.sin(j*Math.PI/6)*r);
    for(let j=0;j<12;j++)face(iron,[ring(j,.058),ring(j,.052),ring(j+1,.052),ring(j+1,.058)]);
    face(iron,[q(-.055,-.006),q(-.055,.006),q(.055,.006),q(.055,-.006)]);
    for(const sign of [-1,1]) {
      face(iron,[q(-.005,0),q(-.005,.053*sign),q(.005,.053*sign),q(.005,0)]);
      for(const f of [.26,.37]) {
        const u=t+f*sign/n;
        face(iron,[point(u,.037),point(u,.15),point(u+.007,.15),point(u+.007,.037)]);
      }
    }
  }
  // Flat gilding belongs on the fascia. Keeping it flush avoids hundreds of tiny tubes.
  const panel=(l,r,h,k)=>face('#c3964b',[point(l,h,.108),point(l,k,.108),point(r,k,.108),point(r,h,.108)],true);
  panel(0,1,-.018,-.008);
  panel(0,1,-.131,-.121);
  for(let i=0;i<6;i++) {
    const edge=(l,r,h,k)=>panel((i+l)/6,(i+r)/6,h,k);
    edge(0,.30,-.099,-.082);
    edge(.30,.42,-.099,-.045);
    edge(.42,.69,-.062,-.045);
    edge(.69,.80,-.099,-.045);
    edge(.80,1,-.099,-.082);
    edge(.48,.61,-.098,-.075);
  }
}

export function buildBridge(kit) {
  const {group,box,face,beam}=kit;
  group('anHoi',()=>{
    const mid=(start+end)/2,r=(end-start)/2;
    const stations=[];
    for(const [a,b,count] of [[-length/2,start,4],[start,end,1],[end,length/2,4]]) {
      for(let i=0;i<count;i++)stations.push(a+(b-a)*i/count);
      const wood=a===start,n=wood?22:Math.ceil((b-a)/.29);
      const tint=wood?['#996c4c','#ae7d55','#976748']:['#a7a7a1','#b9b7af','#aeb1ab','#b2b0a9','#a8a9a8'];
      const cols=wood?2:7;
      for(let i=0;i<n;i++) {
        const z0=a+(b-a)*i/n,z1=a+(b-a)*(i+1)/n;
        for(let j=0;j<cols;j++) {
          const left=-half+2*half*j/cols,right=left+2*half/cols;
          const shade=(i+j*2+i*j*3)%tint.length;
          face(tint[shade],[[left,height(z0),z0],[left,height(z1),z1],[right,height(z1),z1],[right,height(z0),z0]]);
        }
      }
      for(const s of [-1,1])face(ink,[[s*half,height(a),a],[s*half,height(a)-.14,a],
        [s*half,height(b)-.14,b],[s*half,height(b),b]]);
      face('#514c47',[[-half,height(a)-.14,a],[half,height(a)-.14,a],[half,height(b)-.14,b],[-half,height(b)-.14,b]]);
    }
    for(const z of [start,mid,end])box('#beb698',[0,rise+.002,z],[half*2,.004,.018]);
    stations.push(length/2);
    for(const s of [-1,1]) {
      crest(kit,s*(half-.105),mid,r);
      for(const [i,z] of stations.entries()) {
        const y=height(z);
        box('#928a77',[s*.5,(y-.29)/2,z],[.173,y+.01,.154]);
        box('#595e48',[s*.5,.005,z],[.182,.085,.165]);
        box('#706958',[s*.36,y-.146,z],[.72,.06,.212]);
        if(z!==start&&z!==end) {
          lampPost(kit,s,z,y);
          const cap=h=>[s*(half-.105),y+h,z];
          box('#85815a',cap(.108),[.072,.216,.079]);
          beam('#767455',cap(.205),cap(.23),.037,8);
          beam('#a49f6b',cap(.23),cap(.26),.05,8);
        }
        if(i)rail(kit,s,stations[i-1],z,z===end);
      }
    }
  });
}
