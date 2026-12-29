import * as THREE from 'three';

// The atlas contains individual pieces of joinery, not flattened houses. One pair
// of maps serves the town. Frame depth, sills, galleries and arches are geometry.
export function joineryAtlas() {
  const make=()=>{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const context=canvas.getContext('2d');
    context.fillStyle='#000';context.fillRect(0,0,1024,1024);
    return context;
  };
  const paint=make(),light=make();
  let seed=23961;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let tile=0;tile<16;tile++) {
    const scheme=tile%4;
    const [base,edge,shade]=[
      ['#64402b','#b27f51','#2e1b15'],['#36594e','#8eaca0','#172e27'],
      ['#3b575d','#849a97','#182e36'],['#492d23','#92603b','#241811'],
    ][scheme];
    for(const ctx of [paint,light]) {
      ctx.save();ctx.translate(scheme*256,Math.floor(tile/4)*256);
      ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip();
    }
    const rect=(color,x,y,w,h,lit='#000')=>{
      paint.fillStyle=color;paint.fillRect(x,y,w,h);
      light.fillStyle=lit;light.fillRect(x,y,w,h);
    };
    const circle=(x,y,r,color,lit='#000')=>{
      for(const ctx of [paint,light]){
        ctx.fillStyle=ctx===paint?color:lit;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      }
    };
    const panel=(x,y,w,h)=>{
      rect(shade,x,y,w,h);rect(edge,x+3,y+3,w-6,h-6);
      rect(base,x+4,y+5,w-9,h-10);rect(shade,x+8,y+9,w-16,h-18);
      rect(base,x+11,y+12,w-22,h-24);
    };
    rect(shade,0,0,256,256);rect(base,5,6,246,246);
    if(tile===1){
      // Four painted boards share one slot. Product names only, no implied
      // merchant, address or historic inscription.
      const goods=['LỤA','GỐM','THỔ CẨM','TRÀ'];
      for(let i=0;i<4;i++) {
        const y=64*i;
        rect('#271a13',0,y,256,64);
        rect(['#68251d','#194941','#743b22','#34231e'][i],5,y+5,246,54);
        for(let k=0;k<65;k++)rect(k%2?'#d4925230':'#1c080638',6+rand()*188,y+6+rand()*52,rand()*58,rand()*2);
        for(const t of [9,54])rect('#dfb46a',12,y+t,232,1.5);
        for(const x of [14,242]){
          rect('#be8343',x-1,y+9,2,46);
          for(const t of [16,48])circle(x,y+t,2.7,'#e3bd74');
          for(const r of [7,4])circle(x===14?25:231,y+32,r,r===7?'#d29c50':'#582616');
        }
        for(const ctx of [paint,light]){
          ctx.font='bold 36px Georgia, "Times New Roman", serif';
          ctx.textAlign='center';
          ctx.fillStyle=ctx===paint?'#190e08':'#000';
          ctx.fillText(goods[i],129,y+46,178);
          ctx.fillStyle=ctx===paint?'#ffe19a':'#9d5a22';
          ctx.fillText(goods[i],128,y+44,178);
        }
      }
    } else if(tile===12) {
      // Lengths of dyed silk. Fine warp, broad folds and embroidered hems.
      for(let i=0;i<4;i++){
        const x=i*64;
        rect(['#aa3a28','#227373','#ce8831','#723c54'][i],x,0,64,256,'#29180e');
        for(let j=0;j<64;j++){
          const f=Math.sin(j*.22)+.3*Math.sin(j*.46);
          rect(f<0?'rgba(31,10,8,'+(-f*.44)+')':'rgba(255,227,184,'+(f*.35)+')',x+j,0,1,256,'#29180e');
        }
        for(const y of [13,19,219,223,243])rect('#e4b567',x,y,64,2);
        for(let j=0;j<4;j++){
          for(const y of [39,103,167,234]){
            circle(x+8+j*16,y,5,'#d6a858');circle(x+8+j*16,y,3,shade);
          }
        }
      }
    } else if(tile<4) {
      // Detachable horizontal boards and double doors, with paired lintel eyes.
      if(tile===2) {
        for(let i=0;i<10;i++){
          const y=i*23+12;
          rect(i%2?'#574032':'#493124',6,y,244,22);
          rect('#986f4b',6,y+1,244,1);
        }
        for(const x of [8,226])panel(x,13,22,230);
      } else {
        for(const x of [11,128]){
          panel(x,12,117,231);panel(x+9,29,99,130);panel(x+9,164,99,70);
          if(tile!==0) {
            rect('#674835',x+20,38,77,107,tile===3?'#f3bc79':'#6b4733');
            for(let k=0;k<6;k++)rect(base,x+21+k*14,38,5,107);
            for(let k=0;k<3;k++)rect(shade,x+20,52+35*k,77,5);
          }
          for(const y of [54,195])rect('#271e19',x===11?6:211,y,39,6);
        }
        for(const x of [56,200]){
          circle(x,19,11,'#682d23');circle(x,18,8,'#aa7434');circle(x,18,5,shade);
        }
        for(const x of [112,144]){circle(x,144,8,'#b6894b');circle(x,146,6,shade);}
      }
    } else if(tile<8) {
      // Ventilated wooden shutters. The colour in the bevel varies across slats.
      for(const x of [10,129]){
        panel(x,8,117,239);
        for(let i=0;i<21;i++) {
          const y=23+10*i;
          rect(shade,x+13,y,91,9,i%4===2?'#362419':'#0e0906');
          rect(base,x+14,y+1,89,6);rect(edge,x+14,y+6,89,1);
        }
        rect(base,x+10,146,95,9);rect(edge,x+10,154,95,1);
        for(const y of [41,201])rect('#241f1b',x===10?6:215,y,34,5);
      }
    } else if(tile===8||tile===9) {
      // A recessed, dim shop behind the open folding leaves.
      rect('#241b18',8,8,240,240,'#140c06');
      if(tile===8) {
        const silk=['#914931','#b58342','#d9b785','#6b8b80','#563639','#6b4231'];
        for(let i=0;i<11;i++){
          const x=15+i*21,y=48+rand()*15;
          rect(silk[i%silk.length],x,y,19,140-rand()*25,'#4e2f1c');
          rect('#34232280',x+1,y,6,120);rect('#ffddad66',x+14,y,2,104);
        }
        for(const y of [40,185,213])rect('#905b34',12,y,230,8);
      } else {
        for(let j=0;j<4;j++){
          const y=64+j*48;
          for(let i=0;i<6;i++){
            const x=32+i*38,r=7+rand()*7;
            const color=['#9baeb1','#b2764d','#bbab90','#687768'][(i+3*j)%4];
            rect(color,x-r*.5,y-r*2.4,r,14,'#53301d');
            circle(x,y-r,r,color,'#53301d');circle(x-r*.35,y-r*1.4,2,'#ead8b3','#7f5336');
          }
          rect('#745039',8,y,240,9);rect('#af8054',8,y,240,2);
        }
      }
      for(const x of [68,189]){rect('#3d2a1d',x-1,0,2,28);circle(x,31,11,'#e59c4e','#ffcc82');}
    } else {
      // Glazed fanlights, ceramic lattice vents and shadowed panes.
      const warm=tile===10||tile===15;
      const pane=tile===13?'#142628':warm?'#946747':'#3e3029';
      const grid=tile===13?'#6c9990':base;
      rect(pane,13,13,230,230,warm?'#ebbb83':'#251709');
      const count=tile===13?5:tile===15?2:3;
      for(let i=1;i<count;i++)rect(shade,10+236*i/count-4,10,9,236);
      for(let i=1;i<=count;i++)rect(grid,11,10+236*i/(count+1)-3,234,7);
      if(tile===13)for(let i=0;i<count;i++)for(let j=0;j<=count;j++) {
        const x=10+236*(i+.5)/count,y=10+236*(j+.5)/(count+1);
        circle(x,y,13,grid);circle(x,y,8,pane,warm?'#eca967':'#120c09');
      }
      rect(edge,10,239,236,3);
    }
    // Weathering and the contact shadow under the head of the frame.
    for(let i=0;i<270;i++){
      paint.fillStyle=i%2?'#edcc981b':'#19150f2b';
      paint.fillRect(rand()*256,rand()*256,rand()*2,rand()*35);
    }
    const shadow=paint.createLinearGradient(0,0,0,256);
    shadow.addColorStop(0,'#180e09a8');shadow.addColorStop(.36,'#210f070e');shadow.addColorStop(1,'#21150630');
    if(tile!==1){paint.fillStyle=shadow;paint.fillRect(0,0,256,256);}
    for(const ctx of [paint,light])ctx.restore();
  }
  const texture=ctx=>{
    const map=new THREE.CanvasTexture(ctx.canvas);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    return map;
  };
  return {color:texture(paint),emission:texture(light)};
}

// Inputs are the two outer corners of a contained mounting strip. Positive
// depth always points into the lot. Leave the full width of the lane outside.
export function streetBay({a,c,depth,h,wall,stream,seed,shop,near,quay,levels,ties}) {
  const dx=c[0]-a[0],dz=c[1]-a[1],width=Math.hypot(dx,dz);
  const nx=-dz*depth/width,nz=dx*depth/width;
  const wood='timber',limestone='#d4bd94',brass='#ab7943',patina='#594437';
  const quad=(mat,A,B,C,D,tile=-1)=>{
    const {vertices,uvs}=stream(mat);
    const col=(tile%4)/4,row=1-(tile>>2)/4;
    const vertex=([u,y,z],s,t)=>{
      vertices.push(a[0]+dx*u+nx*z,y,a[1]+dz*u+nz*z);
      if(tile<0)uvs.push(u*width,y);
      // The outer ring runs right to left when seen from the street.
      else if(tile>=20)uvs.push((64*(tile-20)+3+58*s)/1024,(253-250*t)/1024);
      else if(tile>=16)uvs.push((509-250*s)/1024,1-(64*(tile-16)+3+58*t)/1024);
      else uvs.push(col+.003+s*.244,row-.003-t*.244);
    };
    vertex(A,0,1);vertex(B,0,0);vertex(C,1,0);
    vertex(A,0,1);vertex(C,1,0);vertex(D,1,1);
  };
  const face=(mat,u,v,low,high,d,tile=-1)=>quad(mat,[u,low,d],[u,high,d],[v,high,d],[v,low,d],tile);
  const panel=(tile,u,v,low,high,d)=>face('joinery',u,v,low,high,d,tile);
  const sill=(mat,u,v,y,d,back)=>quad(mat,[u,y,d],[u,y,back],[v,y,back],[v,y,d]);
  const jamb=(mat,u,y0,y1,d,back)=>quad(mat,[u,y0,d],[u,y1,d],[u,y1,back],[u,y0,back]);
  const reveal=(u,v,low,high,d,back,mat)=>{
    jamb(mat,u,low,high,d,back);jamb(mat,v,low,high,back,d);
    sill(mat,u,v,high,back,d);
  };
  const loft=levels?levels>1:h>1.09;
  const upper=loft&&h>1;
  const head=upper?Math.min(.74,h*.54):Math.min(.72,h*.75);
  const frame=seed%5===0?patina:wood;
  const shutter=[4,4,5,6,7,7,6][(seed>>>5)%7];
  const detail=near||quay;
  const arch=upper&&shop&&width>.76&&seed%5===0;
  const trim=arch?limestone:frame;
  const plinth=.147;
  const top=h-.052;
  if(!shop) {
    // Side and courtyard faces use smaller, irregularly spaced shutter pairs.
    // Always keep a light/dark break along the bottom of the plaster.
    const low=upper?.29:h*.37,high=upper?.61:h*.76;
    face('stone',0,1,.065,plinth,.12);
    face(wall,0,1,plinth,low,.12);
    face(wall,0,1,high,top,.12);
    const windows=Math.min(7,Math.max(1,Math.round(width/.74)));
    const half=Math.min(.27/windows,.19/width);
    let last=0;
    for(let i=0;i<windows;i++){
      const center=(i+.44+.12*((seed+i)%2))/windows;
      const x=center-half,z=center+half;
      face(wall,last,x,low,high,.12);
      reveal(x,z,low,high,.12,.60,patina);
      panel(seed%4===1?13:shutter,x,z,low,high,.60);
      sill(limestone,x,z,low,.04,.60);
      face(limestone,x,z,low-.025,low,.04);
      if(upper) {
        const y=top-(top-high)*.77,t=top-.079;
        panel((seed+i)%3===1?11:shutter,x,z,y,t,.075);
        face(frame,x-.018/windows,z+.018/windows,t,t+.028,.04);
        face(limestone,x-.018/windows,z+.018/windows,y-.03,y,.04);
      }
      last=z;
    }
    face(wall,last,1,low,high,.12);
    face(frame,0,1,top,h,.05);
    return;
  }

  // A narrow lot keeps its entrance to one side, wider shops have a central
  // passage with removable boards on either side. The lintel sits over the bay.
  const bays=width<.57?1:width<.91?2:width<1.95?3:width<2.9?5:7;
  const door=bays===2?(seed&1):Math.floor(bays/2);
  const open=(seed>>>3)%5;
  const trading=detail?open!==0:open>=3;
  const goods=(seed>>>12)%4;
  const signed=detail&&width>.65&&trading&&(seed>>>17)%3===0;
  const signWidth=Math.min(width*.63,goods===2?.69:.51);
  const signTop=head-(depth>.1?.062:.016);
  const signBase=signTop-signWidth*.225;
  const post=Math.min(.025/width,.115/bays);
  const threshold=.10;
  reveal(0,1,.065,head,0,1,wall);
  face('stone',0,1,.065,threshold,.02);
  sill('paving',0,1,threshold,.02,1);
  for(let j=0;j<bays;j++) {
    const x=j/bays,z=(j+1)/bays;
    const entry=j===door;
    const shopWindow=!entry&&(trading||open>1);
    const glass=arch?13:(seed+j)%3===0?10:11;
    const closed=seed%2?0:3;
    const display=8+(goods&1);
    const variant=trading?display:entry?closed:shopWindow?8+((seed+j)&1):2;
    const bottom=shopWindow?threshold+(head-threshold)*.28:threshold;
    const high=head-(detail?.083:.052);
    panel(variant,x,z,bottom,high,1);
    if(shopWindow) {
      panel(2,x,z,threshold,bottom,.77);
      sill(wood,x,z,bottom,.24,1);
      face(frame,x,z,bottom-.021,bottom,.24);
      if(detail&&trading) {
        // Merchandise sits forward of the back wall, still inside the sill.
        if(display===8) {
          for(let k=0;k<3;k++){
            const u=x+(.15+.24*k)/bays,v=u+.223/bays;
            const y=bottom+.014+.025*((seed+k+j)%3);
            const d=.35+.05*k;
            quad('joinery',[u,y,d],[u+.02/bays,high,.71],[v,high,.71],[v-.016/bays,y+.009,d+.04],20+((seed+k+j)%4));
          }
        } else {
          const y=bottom+(high-bottom)*.46;
          face(wood,x,z,y-.018,y,.42);
          sill(wood,x,z,y,.42,1);
          for(const [u,v] of [[.15,.42],[.58,.85]]){
            const l=x+u/bays,r=x+v/bays;
            face(patina,l,r,bottom,bottom+.04,.46);
            face(brass,l+.01/bays,r-.01/bays,bottom+.04,bottom+.049,.44);
          }
        }
      }
    } else if(entry&&detail&&trading) {
      // Partly folded shop doors turn in from each jamb.
      const margin=Math.min(.14/bays,post);
      for(const [u,v,d,e] of [[x+margin,x+.21/bays,.33,.87],[z-.21/bays,z-margin,.87,.33]]) {
        quad('joinery',[u,threshold,d],[u,high,d],[v,high,e],[v,threshold,e],shutter);
      }
      if(display===8&&width>.52){
        const u=x+.17/bays,v=x+.35/bays;
        quad('joinery',[u,threshold+.08,.16],[u,high,.51],[v,high,.51],[v,threshold+.12,.34],20+(seed%4));
      }
    }
    panel(glass,x,z,high,head,.79);
    sill(frame,x,z,high,1,.79);
    face(frame,x,z,high-.013,high+.014,.60);
    if(j) {
      const d=arch?.07:.29;
      face(trim,x-post,x+post,threshold,head,d);
      jamb(trim,x-post,threshold,head,1,d);jamb(trim,x+post,threshold,head,d,1);
      if(detail) {
        face(limestone,x-post*1.28,x+post*1.28,threshold,threshold+.052,.025);
        face(brass,x-post,x+post,head-.06,head-.046,d-.02);
      }
    }
    if(detail&&entry) {
      // Two dark-red mounting pads and brass door eyes above the threshold.
      for(const u of [x+.21/bays,z-.21/bays]){
        const r=Math.min(.016/width,.075/bays),y=head-.036;
        face('#822f24',u-r,u+r,y-.018,y+.018,.46);
        face(brass,u-r*.63,u+r*.63,y-.010,y+.010,.33);
      }
    }
  }
  face(trim,0,1,head,head+.04,.025);
  face(brass,0,1,head+.012,head+.018,.002);
  if(detail){
    if(signed) {
      const r=signWidth/(2*width);
      const l=.5-r,t=.5+r;
      for(const u of [l+r*.27,t-r*.27])face(brass,u-.006,u+.006,signTop-.009,head,.019);
      panel(16+goods,l,t,signBase,signTop,.009);
      sill(wood,l,t,signTop,.009,.18);
      sill(wood,l,t,signBase,.18,.009);
      jamb(wood,l,signBase,signTop,.18,.009);
      jamb(wood,t,signBase,signTop,.009,.18);
    }
    const shade=seed%4===0?'#86503d':patina;
    if(depth>.1) {
      // Fold the pitched shop hood into the reveal. Its outer edge stays on
      // the surveyed wall line even on a street too narrow for a balcony.
      quad(shade,[0,head-.035,0],[0,head+.034,.80],[1,head+.034,.80],[1,head-.035,0]);
      face('#42322c',0,1,head-.057,head-.034,0);
      sill(wood,0,1,head-.057,.85,0);
      for(let i=0;i<=bays;i++){
        const u=.025+i*.95/bays;
        quad(wood,[u-.009,head-.153,.89],[u-.009,head-.057,.12],[u+.009,head-.057,.12],[u+.009,head-.153,.89]);
      }
    }
    ties?.push({x:(a[0]+c[0])/2,z:(a[1]+c[1])/2,y:h-.03,nx:dz/width,nz:-dx/width,
      span:width,head:head-.052,lamps:depth>.1&&width>.59&&seed%3!==0?1+seed%2:0});
  }
  const base=head+.04;
  if(!upper) {
    const y0=base+(top-base)*.17,y1=top-(top-base)*.13;
    reveal(0,1,base,top,0,.78,wall);
    sill(frame,0,1,base,.02,.78);
    face(wall,0,1,base,top,.78);
    for(const center of (width>.85?[.19,.5,.81]:[.5])){
      const half=Math.min(.104,.10/width);
      panel(seed%3===0?13:14,center-half,center+half,y0,y1,.68);
    }
  } else {
    const n=width<.65?1:width<1?2:width<1.9?3:4;
    const gallery=arch||seed%3!==1;
    const rail=base+.115;
    const inset=gallery?.98:.75;
    reveal(0,1,base,top,0,inset,wall);
    sill(gallery?trim:wall,0,1,base,.01,inset);
    const low=base+(gallery?.012:.069);
    const high=top-(arch?.074:.037);
    face(wall,0,1,base,top,inset);
    for(let i=0;i<n;i++) {
      const x=i/n,z=(i+1)/n;
      const glass=(seed+i)%5<2?15:11;
      const openShutter=gallery||(seed+i)%3===0;
      if(openShutter) {
        panel(glass,x+.24/n,z-.24/n,low,high,inset-.07);
        // Hinge the leaves towards the street. A visible reveal remains behind.
        const hinge=inset-.17,edge=inset-.43;
        for(const [u,v,d,e] of [[x+.046/n,x+.27/n,edge,hinge],[z-.27/n,z-.046/n,hinge,edge]]) {
          quad('joinery',[u,low,d],[u,high,d],[v,high,e],[v,low,e],shutter);
        }
      } else panel(shutter,x+.16/n,z-.16/n,low,high,inset-.12);
      if(i&&gallery) {
        face(trim,x-post,x+post,base,top,.025);
        jamb(trim,x-post,base,top,.33,.025);jamb(trim,x+post,base,top,.025,.33);
      }
      if(arch) {
        const curve=t=>[x+t/n,top-.115+.094*Math.sin(t*Math.PI)];
        for(let k=0;k<8;k++) {
          const [u,y]=curve(k/8),[v,t]=curve((k+1)/8);
          quad(wall,[u,y,.04],[u,top,.04],[v,top,.04],[v,t,.04]);
          quad(limestone,[u,y-.018,.02],[u,y,.02],[v,t,.02],[v,t-.018,.02]);
          quad(patina,[u,y-.018,.23],[u,y-.018,.02],[v,t-.018,.02],[v,t-.018,.23]);
        }
      }
    }
    if(gallery) {
      face(trim,0,1,rail,rail+.023,.018);
      sill(trim,0,1,rail+.023,.018,.19);
      const count=Math.max(6,Math.min(30,Math.round(width/.061)));
      for(let j=0;j<count;j++){
        const u=(j+.5)/count,r=(arch?.24:.135)/count;
        face(trim,u-r,u+r,base,rail,.09);
        if(arch)face(trim,u-r*1.37,u+r*1.37,base+.03,rail-.043,.075);
      }
    }
  }
  face(trim,0,1,top,h,0);
  sill(wood,0,1,top,.8,0);
  if(detail)face(arch?limestone:patina,0,1,top-.017,top,.018);
}
