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
const gold='#e9bb61',bronze='#8e6435',iron='#343f39',red='#a24430',stone='#aaa896';
const height=z=>.095+.36*Math.min(1,Math.max(0,(length/2-Math.abs(z))/2.35));

function crest({box,beam,tube},x,mid,r) {
  // Stepped yellow crown and open scrolls run parallel to the river crossing on each rail.
  const point=(z,y)=>[x,.455+y,mid+z*r];
  for(const side of [-1,1]) {
    box(red,point(side,.40),[.099,.81,.102]);
    box(bronze,point(side,.08),[.115,.16,.127]);
    box(gold,point(side,.735),[.13,.055,.15]);
    box(iron,point(side,.608),[.108,.21,.095]);
    for(let i=0;i<6;i++)box(gold,point(side,.53+.031*i),[.113,.009,.061]);
    const profile=[[0,.92],[.4,.924],[.43,.897],[.49,.897],[.51,.865],[.67,.84],[.87,.78],[1.15,.8]];
    for(let i=1;i<profile.length;i++) {
      const [a,h]=profile[i-1],[b,k]=profile[i];
      for(const [dy,color,radius] of [[0,bronze,.049],[.006,gold,.05],[.044,iron,.009],[-.045,iron,.009]])
        beam(color,point(side*a,h+dy),point(side*b,k+dy),radius,8);
    }
    const swirl=[];
    for(let i=0;i<=18;i++) {
      const t=i/18*2.3*Math.PI,scale=(1-i/23);
      swirl.push(point(side*(.47+.34*Math.cos(t)*scale),.655+.124*Math.sin(t)*scale));
    }
    tube('#783e2c',swirl,.019);
    tube(bronze,[[.05,.77],[.27,.705],[.43,.78],[.61,.73],[.74,.63],[.88,.595]].map(([z,y])=>point(z*side,y)),.013);
  }
  for(const [r0,color] of [[.157,bronze],[.128,gold],[.09,red]]) {
    const ring=Array.from({length:25},(_,i)=>point(Math.cos(i*Math.PI/12)*r0/r,.67+Math.sin(i*Math.PI/12)*r0));
    tube(color,ring,.014);
  }
  for(let i=0;i<8;i++)beam(gold,point(0,.67),point(.094/r*Math.sin(i*Math.PI/4),.67+.094*Math.cos(i*Math.PI/4)),.009);
}

export function buildBridge(kit) {
  const {group,box,face,beam,lantern}=kit;
  group('anHoi',()=>{
    const mid=(start+end)/2,r=(end-start)/2;
    const stations=[];
    for(const [a,b,count] of [[-length/2,start,4],[start,end,1],[end,length/2,4]]) {
      for(let i=0;i<count;i++)stations.push(a+(b-a)*i/count);
      const wood=a===start,n=wood?22:Math.ceil((b-a)/.29);
      for(let i=0;i<n;i++) {
        const z0=a+(b-a)*i/n,z1=a+(b-a)*(i+1)/n;
        const tint=wood?['#865739','#966746','#77533d']:['#bfb5a1','#c9bfa7','#b3ad9e'];
        const cols=wood?1:4;
        for(let j=0;j<cols;j++) {
          const left=-half+2*half*j/cols,right=left+2*half/cols;
          face(tint[(i+j*2)%3],[[left,height(z0),z0],[left,height(z1),z1],[right,height(z1),z1],[right,height(z0),z0]]);
        }
        for(const s of [-1,1])face(iron,[[s*half,height(z0),z0],[s*half,height(z0)-.12,z0],[s*half,height(z1)-.12,z1],[s*half,height(z1),z1]]);
        face('#595647',[[-half,height(z0)-.12,z0],[half,height(z0)-.12,z0],[half,height(z1)-.12,z1],[-half,height(z1)-.12,z1]]);
      }
    }
    stations.push(length/2);
    for(const s of [-1,1]) {
      const x=s*(half-.045);
      crest(kit,x,mid,r);
      for(const [i,z] of stations.entries()) {
        const y=height(z),h=y+.08;
        box(stone,[s*.51,h/2-.18,z],[.18,h,.136]);
        box('#646856',[s*.51,.023,z],[.19,.066,.146]);
        box('#827f6d',[s*.36,y-.124,z],[.72,.07,.205]);
        if(z!==start&&Math.abs(z-end)>.001) {
          const dz=z<mid?.133:-.133;
          box(iron,[x,y+.385,z],[.07,.79,.079]);
          box(bronze,[x,y+.755,z],[.09,.022,.092]);
          for(const sign of [-1,1]) {
            box(gold,[x+sign*.036,y+.408,z],[.009,.749,.019]);
          }
          box(gold,[x,y+.777,z+dz*.52],[.058,.032,.20]);
          beam(iron,[x,y+.77,z+dz],[x,y+.286,z+dz],.005);
          for(let k=0;k<3;k++)lantern([x,y+.678-k*.156,z+dz],.08-k*.011,'#e42c23');
        }
        if(!i)continue;
        const a=stations[i-1],n=12;
        const edge=(t,dy,dx=0)=>{
          const u=a+(z-a)*t;
          return [x+s*dx,height(u)+dy,u];
        };
        for(const [level,radius,tint] of [[.032,.014,iron],[.221,.012,iron],[.256,.018,bronze],[-.018,.009,gold],[-.105,.009,gold]]) {
          const dx=level<0?.05:0;
          beam(tint,edge(0,level,dx),edge(1,level,dx),radius);
        }
        for(let j=1;j<n;j++) {
          const t=j/n;
          beam(iron,edge(t,.036),edge(t,.25),.007,4);
          if(j%3===0) {
            const diamond=[[t-.075,.131],[t,.206],[t+.075,.131],[t,.056],[t-.075,.131]];
            kit.tube(bronze,diamond.map(([u,d])=>edge(u,d)),.009,4);
          }
        }
        for(let j=0;j<6;j++) {
          const key=[[0,-.085],[.28,-.085],[.28,-.046],[.74,-.046],[.74,-.085],[1,-.085]];
          kit.tube(gold,key.map(([u,d])=>edge((j+u)/6,d,.051)),.007,4);
        }
      }
    }
  });
}
