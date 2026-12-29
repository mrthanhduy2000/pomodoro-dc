import { MAP_ROADS } from '../engine/hoianMap.js';

// Each stop is a distance along a surveyed road segment, followed by a slight
// pan across the shop windows. Keep the lens over the carriageway, not a lot.
const stops=[
  [35952560,8,1.25,1,-.29],
  [485160143,12,1.3,1,-.23],
  [610681204,6,4.1,-1,-.26],
  [35952543,1,1.1,1,.29],
  [39359517,8,.4,-1,.26],
  [35952532,0,1.15,1,.22],
  [35952573,0,3.3,1,-.27],
  [170807880,4,2.3,1,.22],
  [160628022,19,2.5,-1,-.28],
  [160628079,3,2.4,1,-.28],
];
function streetFrame([id,index,offset,direction,pan]){
  const road=MAP_ROADS.find(r=>r.id===id);
  const a=road.points[index],b=road.points[index+1];
  const length=Math.hypot(b.x-a.x,b.z-a.z);
  const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
  const x=a.x+dx*offset,z=a.z+dz*offset;
  return {id, label:road.name,
    position:{x,y:.464,z},
    target:{x:x+direction*(dx-pan*dz)*2.9,y:.46,z:z+direction*(dz+pan*dx)*2.9}};
}

export const TOWN_VIEWS=[
  {id:'roofs',label:'Trên mái Trần Phú',
    position:{x:40.7,y:3.32,z:1.28},target:{x:45.8,y:.81,z:.13}},
  ...stops.map(streetFrame),
];

// Displayed Street View locations are close to the stops, not survey marks.
export const STREET_PHOTOS=[
  ['Trần Phú','CIHM0ogKEICAgIDqxd3wsgE',78,'7/2019'],
  ['Nguyễn Thị Minh Khai','i5eb6Jhvmzqa212J8PNWiw',98,'12/2021'],
  ['Nguyễn Thái Học','vpvKFCiGGPoH2xiAimwn-A',78,'4/2026'],
  ['Lê Lợi','yxggRASQE9ySEi_kfb6qDA',166,'12/2021'],
  ['Phan Châu Trinh','Bt12zk_9AyI5oidbhQvTJg',257,'2/2020'],
  ['Châu Thượng Văn','CIHM0ogKEICAgICO3bH1CA',167,'6/2022'],
].map(([name,pano,heading,date])=>({name,date,url:`https://www.google.com/maps/@?api=1&map_action=pano&pano=${pano}&heading=${heading}`}));
