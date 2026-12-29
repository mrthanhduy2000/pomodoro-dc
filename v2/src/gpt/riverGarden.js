// The photographed lawns and granite plinths inform the setting. The carvings are original.
function sculpture(kit, x, form) {
  const z = -.476;
  kit.box('#555857', [x,.115,z], [.384,.098,.32]);
  kit.box('#88867d', [x,.18,z], [.35,.044,.286]);
  kit.box('#c2a570', [x,.131,z-.162], [.114,.045,.008]);
  const stone = ['#9caaa1','#d5c9b3','#858e88','#c0aca0'][form];
  const point = (dx,y,dz) => [x+dx,.2+y,z+dz];
  if (form % 2 === 0) {
    // An open, twisting river loop frames a smaller stone across the aperture.
    const loop = Array.from({length:25}, (_,i) => {
      const a = i*Math.PI/12;
      return point(.169*Math.sin(a)+.066*Math.sin(2*a), .29+.246*Math.cos(a), .082*Math.sin(a*2));
    });
    kit.tube(stone, loop, .061, 8);
    kit.ellipsoid('#b98151', point(0,.065,0), [.104,.105,.083]);
    if (form === 2) kit.beam(stone, point(-.1,0,.068), point(.1,.66,.063), .038, 7);
  } else {
    // Staggered stone sails. Each ring sweeps back and thins towards the tip.
    for (const side of [-1,1]) {
      const height = side === 1 ? .68 : .445;
      let previous;
      for (let i=0; i<=9; i++) {
        const t = i/9;
        const dx = side*(.08+.102*Math.sin(t*Math.PI)-.065*t);
        const radius = .075*(1-t**3)+.009;
        const ring = Array.from({length:8}, (_,j) => point(
          dx+radius*Math.sin(j*Math.PI/4), height*t, side*(t-.5)*.15+radius*Math.cos(j*Math.PI/4),
        ));
        if (previous) for (let j=0; j<8; j++) {
          const k = (j+1)%8;
          kit.face(stone, [previous[j],previous[k],ring[k],ring[j]]);
          if (i===9) kit.face(stone, [ring[j],ring[k],point(dx,height+.018,side*.075)]);
        }
        previous = ring;
      }
    }
    if (form===3) kit.ellipsoid('#685e56', point(.006,.3,0), [.088,.11,.075]);
  }
}

function lawn(kit, east) {
  kit.box(east?'#749453':'#7f9b55', [0,.005,0], [7.36,.12,1.56]);
  const center = x => .105*Math.sin(1.32*x+(east?1.65:0));
  const tile = (x,z) => [x,.07,center(x)+z];
  for (let i=0; i<32; i++) {
    const x = (i-16)*.23, end = x+.23;
    for (const [a,b,color] of [
      [-.18,-.151,'#9e6145'],[-.151,.151,['#bfaf96','#cdbda6','#c5b8a4'][i%3]],[.151,.18,'#9e6145'],
    ]) kit.face(color, [tile(x,a),tile(end,a),tile(end,b),tile(x,b)]);
  }
  for (const side of [-1,1]) {
    for (let j=0; j<8; j++) {
      kit.box(j%3?'#cdbda6':'#bbaa92', [side*2.3,.069,(j-3.5)*.195], [.39,.011,.191]);
    }
    // Benches face the river. Lower planting keeps the view of the carvings clear.
    const x = side*1.19;
    for (const dx of [-.235,.235]) {
      kit.box('#696a60', [x+dx,.114,.451], [.053,.095,.128]);
      kit.beam('#474638', [x+dx,.144,.499], [x+dx,.297,.532], .012);
    }
    for (let j=0; j<3; j++) {
      kit.box('#9e6441', [x,.164,.396+.05*j], [.634,.022,.043]);
      kit.box('#ad734a', [x,.205+.038*j,.493+.01*j], [.634,.032,.017]);
    }
    for (const base of [3.045,.31]) for (let j=0; j<6; j++) {
      const p = side*(base+.105*j-.238), z = -.536+.06*Math.sin(2*j);
      const h = .074+.035*Math.sin(j*1.7)**2;
      kit.ellipsoid(j%2?'#427245':'#668441', [p,.09,z], [.119,h,.12], 7, 4);
      kit.ellipsoid((j+Number(east))%3?'#c74e72':'#eb9260', [p,.088+h,z-.035], [.046,.035,.053], 6, 4);
    }
    sculpture(kit, side*(east?1.29:1.45), (east?2:0)+(side===1?1:0));
  }
}

export function buildGarden(kit) {
  kit.group('gardenWest', () => lawn(kit, false));
  kit.group('gardenEast', () => lawn(kit, true));
}
