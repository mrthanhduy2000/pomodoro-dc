import * as THREE from 'three';

// Three samples red for bump and green for roughness. Share one linear map.
const sheets=new Map();
function seed(x,y) {
  let n=Math.imul(x+113,1597334677)^Math.imul(y+71,3812015801);
  n=Math.imul(n^(n>>>16),2246822507);
  return ((n^(n>>>13))>>>0)/4294967296;
}
function noise(u,v,n) {
  const x=u*n,y=v*n,a=Math.floor(x),b=Math.floor(y),c=(a+1)%n,d=(b+1)%n;
  const s=x-a,t=y-b,h=s*s*(3-2*s),k=t*t*(3-2*t);
  return (1-k)*((1-h)*seed(a,b)+h*seed(c,b))+k*((1-h)*seed(a,d)+h*seed(c,d));
}
function sheet(kind) {
  const size=512;
  const color=new Uint8ClampedArray(size*size*4),surface=new Uint8ClampedArray(color.length);
  for(let i=0;i<size*size;i++){
    const x=i%size,y=Math.floor(i/size),u=x/size,v=y/size;
    const cloud=noise(u,v,5),patch=noise(u,v,17),grain=noise(u,v,67),pore=seed(x,y);
    const patina=cloud*.53+patch*.27+grain*.14+pore*.06;
    let red,green,blue,bump,rough;
    if(kind==='panTile') {
      // Each pair consists of a convex cover and concave channel. Stagger the
      // course lips, with lichen in the hollows and a dark line under each lip.
      const gutter=u*16,run=v*20,cap=.5+.5*Math.cos(gutter*Math.PI*2);
      const column=Math.floor(gutter+.5)%16;
      const overlap=run+seed(column,81)*.8;
      const tile=seed(column,Math.floor(overlap)%20);
      const lip=overlap%1;
      const rim=Math.max(0,(lip-.88)/.12),seam=Math.max(0,1-lip*8);
      const char=Math.max(0,.51-patina)*.85;
      const moss=Math.max(0,patina-.54)*(.37+.75*(1-cap));
      const ash=Math.max(0,grain*.6+pore*.4-.79)*.7;
      const value=.71+cap*.26+(tile-.5)*.17-char+rim*.1-seam*.27+(pore-.5)*.08+ash;
      red=value-moss*.83;
      green=value-moss*.14+(cloud-.5)*.09;
      blue=value-moss*.68;
      bump=.16+.54*cap+.17*lip-.09*seam+grain*.05;
      rough=.78+grain*.15-cap*.12+moss*.24;
    } else {
      const street=kind==='oldRoad';
      const stone=(pore-.5)*(street?.12:.095)+(grain-.5)*.065;
      const moss=Math.max(0,patina-.5);
      const value=(street?.81:.78)+(patina-.5)*(street?.18:.49)+stone;
      // Distinct from the dressed pavement. The larger stains also break up
      // the continuous clearings beyond the last mapped courtyards.
      red=value-moss*(street?.22:1.06);
      green=value-moss*(street?.16:.61);
      blue=value-moss*(street?.1:1.06);
      bump=.43+stone*.95+(patch-.5)*.17;
      rough=.74+pore*.16+moss*.15;
    }
    const k=i*4;
    color[k]=255*red;color[k+1]=255*green;color[k+2]=255*blue;color[k+3]=255;
    surface[k]=255*bump;surface[k+1]=255*rough;surface[k+2]=0;surface[k+3]=255;
  }
  return [new Uint8Array(color.buffer),new Uint8Array(surface.buffer)];
}

export function townMaps(kind) {
  if(!sheets.has(kind))sheets.set(kind,sheet(kind));
  const [color,relief]=sheets.get(kind).map(bytes=>{
    const t=new THREE.DataTexture(bytes,512,512);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;
    t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
    // Five real metres per scene unit. A full paired run is about 30 cm.
    if(kind==='panTile')t.repeat.set(1/.96,1/.72);
    return t;
  });
  color.colorSpace=THREE.SRGBColorSpace;
  return {color,relief};
}

// Rasterise clipped outlines once per layout. Two penumbrae give the feet of
// the walls weight even when the sun is behind the camera. Preserve holes.
export function streetShade(footprints,ties) {
  const make=()=>{
    const canvas=document.createElement('canvas');
    canvas.width=2048;canvas.height=1024;
    return canvas.getContext('2d');
  };
  const mask=make(),blur=make();
  mask.setTransform(10,0,0,10,540,480);
  for(const {polygons} of footprints)for(const poly of polygons) {
    mask.beginPath();
    for(const ring of poly) {
      for(let j=0;j<ring.length;j++){
        const [x,z]=ring[j];
        if(j===0)mask.moveTo(x,z);
        else mask.lineTo(x,z);
      }
      mask.closePath();
    }
    mask.fill('evenodd');
  }
  blur.fillStyle='#ff0000';blur.fillRect(0,0,2048,1024);
  for(const [width,weight] of [[4,.42],[1,.45]]){
    blur.filter=`blur(${width}px)`;blur.globalAlpha=weight;
    blur.drawImage(mask.canvas,0,0);
  }
  // Red holds occlusion. Bake warm neighbourhood spill into the free green
  // channel. It fades with the same sky clock as the lanterns, no point lights.
  blur.filter='none';blur.globalAlpha=1;blur.globalCompositeOperation='lighter';
  const halo=blur.createRadialGradient(0,0,0,0,0,10);
  halo.addColorStop(0,'#00ff00');halo.addColorStop(.34,'#006f00');halo.addColorStop(1,'#000000');
  for(const {x,z,nx,nz,lamps} of ties){
    blur.save();blur.translate((x+nx*.26)*10+540,(z+nz*.26)*10+480);
    blur.fillStyle=halo;blur.globalAlpha=lamps?.88:.35;blur.fillRect(-10,-10,20,20);blur.restore();
  }
  const map=new THREE.CanvasTexture(blur.canvas);
  map.flipY=false;
  return map;
}

export function shadeGround(mat,shade,night,wall) {
  const prepare=mat.onBeforeCompile;
  const tag=mat.customProgramCacheKey();
  mat.onBeforeCompile=shader=>{
    prepare.call(mat,shader);
    shader.uniforms.streetContact={value:shade};shader.uniforms.lampAmount=night;
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nuniform sampler2D streetContact;uniform float lampAmount;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 contactUV=(vStonePosition.xz*10.+vec2(540.,480.))/vec2(2048.,1024.);
        vec2 contact=texture2D(streetContact,contactUV).rg;
        diffuseColor.rgb*=mix(1.,contact.r,1.-smoothstep(.14,.37,vStonePosition.y));
      `)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float illumination=${wall?'1.-smoothstep(.05,.67,abs(vStonePosition.y-.56))':'1.-smoothstep(.14,.29,vStonePosition.y)'};
        totalEmissiveRadiance+=vec3(.27,.105,.034)*illumination*lampAmount*contact.g*(.23+diffuseColor.rgb);
      `);
  };
  mat.customProgramCacheKey=()=>tag+'-contacts-'+Number(wall);
}

// Preserve the full Float32 map positions. Pack unit normals and discard UVs
// only for surfaces sampled entirely in world space or drawn with flat paint.
function packedTownGeometry(key,parts) {
  const count=parts.reduce((sum,p)=>sum+p.attributes.position.count,0);
  const position=new Float32Array(count*3),normal=new Int8Array(count*3);
  const uv=key==='joinery'?new Uint16Array(count*2):
    key==='timber'||key.startsWith('panTile:')?new Float32Array(count*2):null;
  let offset=0;
  for(const part of parts) {
    const a=part.attributes;
    position.set(a.position.array,offset*3);
    const n=a.normal.array;
    for(let i=0;i<n.length;i++)normal[offset*3+i]=Math.round(n[i]*127);
    if(key==='joinery') {
      const coords=a.uv.array;
      for(let i=0;i<coords.length;i++)uv[offset*2+i]=Math.round(coords[i]*65535);
    } else if(uv)uv.set(a.uv.array,offset*2);
    offset+=a.position.count;
    part.dispose();
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(position,3));
  geo.setAttribute('normal',new THREE.BufferAttribute(normal,3,true));
  if(uv)geo.setAttribute('uv',new THREE.BufferAttribute(uv,2,key==='joinery'));
  return geo;
}

export function townBlocks(batches) {
  const meshes=[];
  for(const [material,parts] of batches) {
    // Break only the large streams at neighbourhood boundaries so a street
    // camera can skip distant blocks and the sun can skip off-map casters.
    const split=parts.length>420;
    const groups=new Map();
    for(const part of parts) {
      const p=part.attributes.position;
      const block=split?Math.floor((p.getX(0)+55)/50)*2+Number(p.getZ(0)>-6):0;
      if(!groups.has(block))groups.set(block,[]);
      groups.get(block).push(part);
    }
    for(const group of groups.values())meshes.push({material,geometry:packedTownGeometry(material,group)});
  }
  return meshes;
}
