// Hoai River boats. Local +Z is the bow, Y=0 the waterline.
function hull(kit, stations, keel, floor, trim, rail, paint) {
  // Sections run aft to forward. Changing beam and sheer lift both ends,
  // with a broad transom behind the rower and a fine, high stem in front.
  const [port, starboard] = [-1, 1].map(side => stations.map(([z, half, top]) => {
    const x = half * side;
    return [[x * .54, keel, z], [x * .82, floor, z], [x * .96, top - rail * 2, z], [x, top, z]];
  }));
  const planks = paint?[...paint,trim]:['#503529', '#895137', trim];
  for (const frames of [port, starboard]) {
    for (let i = 1; i < frames.length; i++) {
      const a = frames[i - 1], b = frames[i];
      planks.forEach((color, j) => kit.face(color, [a[j], b[j], b[j+1], a[j+1]]));
    }
    if (paint) bowEye(kit,frames.at(-2),frames.at(-1));
    kit.tube(trim, frames.map(f => f[3]), rail, paint?4:6);
  }
  for (let i = 1; i < stations.length; i++) {
    const across = j => [port[i-1][j], port[i][j], starboard[i][j], starboard[i-1][j]];
    kit.face('#38271e', across(0));
    kit.face(i % 2 ? '#b07c52' : '#a97247', across(1));
    if (i === 1 || i === stations.length - 1) kit.face('#976140', across(3));
  }
  for (const i of [0, stations.length - 1]) {
    const a = port[i], b = starboard[i];
    planks.forEach((color, j) => kit.face(color, [a[j], a[j+1], b[j+1], b[j]]));
    kit.beam(trim, a[3], b[3], rail);
  }
}

// Follow the two rising planks with tapered white paint on both sides of the prow.
function bowEye(kit,a,b) {
  const side=Math.sign(a[2][0]);
  const p=(t,h,out=.002)=>{
    const [x,y,z]=a[1].map((v,i)=>{
      const u=v+(a[2][i]-v)*h,w=b[1][i]+(b[2][i]-b[1][i])*h;
      return u+(w-u)*t;
    });
    return [x+side*out,y,z];
  };
  kit.face('#fff3d3',[p(.05,.83),p(.17,.36),p(.38,.3),p(.68,.45),p(.94,.83)]);
  kit.face('#242630',[p(.35,.7,.004),p(.47,.43,.004),p(.65,.53,.004),p(.8,.73,.004)]);
}

function lifeVest({face},x,z,lean) {
  // Two panels drape over the seat. The shoulder notches meet above the belt.
  for(const s of [-1,1]) {
    const at=(u,t,d=0)=>[x+s*u,.092+t*.082+d,z+lean*(t*.043-.019+d)];
    face('#ff9926',[at(.003,0),at(.052,0),at(.052,.55),at(.041,.88),at(.021,1),at(.003,.79)]);
    face('#df6514',[at(.003,0),at(.003,.79),at(.003,.79,-.009),at(.003,0,-.009)]);
    face('#ffb63a',[at(.041,.88),at(.021,1),at(.021,1,-.009),at(.041,.88,-.009)]);
    for(const t of [.14,.42])face('#203567',[at(.003,t,.002),at(.052,t,.002),at(.052,t+.087,.002),at(.003,t+.087,.002)]);
  }
}

function boatLight(kit,s,z,tint,aspect,vine) {
  const at=(u,y)=>[u*s,y,z];
  kit.tube('#4a604f',[at(.113,.123),at(.113,.306),at(.094,.331),at(.053,.331),at(.053,.311)],.004,3);
  kit.lantern(at(.053,.31-.048*aspect),.047,tint,aspect);
  if(!vine)return;
  for(let i=0;i<9;i++) {
    const y=.312-i*.019,dx=i%2?.028:-.023;
    kit.face(i%2?'#59933a':'#306642',[at(.113,y),[s*(.113+dx),y+.007,z+.014],at(.113+dx*.65,y-.009),at(.113,y-.014)]);
    if(i%3===0)kit.ellipsoid(i===3?'#e4563c':'#efb438',at(.113+dx*.55,y),[.012,.012,.012],4,2);
  }
}

function sampan(kit,skiff) {
  const paint=skiff?['#216e92','#cb7441']:['#362822','#613629'];
  const trim=skiff?'#d79254':'#206559';
  const deck=skiff?['#b87544','#c37e4d']:['#976345','#ab714a'];
  hull(kit, [
    [-.72, .045, .155], [-.566, .126, .12], [-.365, .17, .12], [-.1, .188, .096],
    [.16, .185, .096], [.365, .158, .12], [.55, .105, .12], [.72, .013, .196],
  ], -.045, .018, trim, .008, paint);
  // Broad planked decks at either end leave a low central well for the two benches.
  for(const s of [-1,1]) {
    const near=s<0?.17:.158,far=s<0?.126:.105,end=s<0?.566:.55;
    const point=(t,side)=>[side*(near+(far-near)*t),.12,s*(.365+(end-.365)*t)];
    for(let i=0;i<5;i++) {
      const a=i/5,b=(i+1)/5;
      kit.face(deck[i%2],[point(a,-1),point(a,1),point(b,1),point(b,-1)]);
    }
    kit.box('#76432d',[0,.069,s*.365],[near*1.9,.102,.012]);
    kit.box('#85502e',[0,.046,s*.139],[.324,.055,.022]);
    kit.box(deck[1],[0,.082,s*.139],[.342,.02,.072]);
    lifeVest(kit,-.068,s*.139,s);
    if(skiff||s>0)lifeVest(kit,.057,s*.139,s);
  }
  // Coiled painter, then the oar stowed along the starboard rail.
  const rope=Array.from({length:18},(_,i)=>{
    const t=i*.788,r=.018+.0018*i;
    return [Math.cos(t)*r,.125,.488+Math.sin(t)*r*.81];
  });
  rope.push([.054,.125,.412]);
  kit.tube('#c5ab72',rope,.003,3);
  kit.beam('#533825',[.1,.146,-.53],[.143,.117,.184],.008,4);
  kit.face('#97623f',[[.13,.117,.176],[.157,.117,.176],[.168,.133,.356],[.12,.133,.356]]);
  boatLight(kit,-1,.407,skiff?'#ffb124':'#ffe8a3',skiff?1.14:.96,true);
  boatLight(kit,1,-.41,skiff?'#e05b40':'#ff87ac',1.02,false);
  if(!skiff)boatLight(kit,-1,-.465,'#ffbe38',.95,false);
}

function launch(kit) {
  hull(kit, [
    [-1.48, .239, .201], [-1.21, .299, .178], [-.84, .319, .163], [-.36, .328, .156],
    [.32, .326, .159], [.81, .298, .183], [1.17, .218, .226], [1.49, .02, .301],
  ], -.086, .039, '#ae4933', .013);
  for (const z of [-.9, -.55, -.2, .15, .5, .85]) {
    kit.box('#533222', [0, .081, z], [.46, .084, .033]);
    kit.box('#cb9358', [0, .13, z], [.52, .022, .119]);
    kit.box('#92613e', [0, .18, z-.055], [.515, .091, .02]);
  }
  // A curved fabric awning over an open-sided timber frame.
  const ribs = [[-.35, .554], [-.26, .604], [0, .64], [.26, .604], [.35, .554]];
  for (const z of [-1.08, -.39, .3, .99]) {
    for (const side of [-1, 1]) kit.beam('#643a23', [side*.234, .04, z], [side*.298, .582, z], .012);
    kit.tube('#724931', ribs.map(([x, y]) => [x, y-.01, z]), .009);
  }
  for (let i = 0; i < 10; i++) {
    const a = -1.19 + .23*i, b = -1.19 + .23*(i+1);
    for (let j = 1; j < ribs.length; j++) {
      const [x, y] = ribs[j-1], [u, v] = ribs[j];
      kit.face(i === 0 || i === 9 ? '#357e80' : '#d79a4a', [[x, y, a], [u, v, a], [u, v, b], [x, y, b]]);
    }
    for (const x of [-.35, .35]) {
      kit.face('#357e80', [[x, .554, a], [x, .554, b], [x, .506, b], [x, .506, a]]);
    }
  }
  for (const side of [-1, 1]) {
    for (const [z, color] of [[-.75, '#db4830'], [-.04, '#ffc649'], [.66, '#db4830']]) {
      const x = side*.306;
      kit.beam('#543827', [x, .572, z], [x, .476, z], .004, 4);
      kit.lantern([x, .432, z], .046, color);
    }
    // Rubber tyre fenders hang outboard just above the waterline.
    for (const [z, x] of [[-.91, .333], [.02, .343], [.83, .316]]) {
      const ring = Array.from({length: 12}, (_, i) => {
        const angle = i * Math.PI / 6;
        return [side*x, .081+.054*Math.cos(angle), z+.054*Math.sin(angle)];
      });
      kit.tube('#373533', [...ring, ring[0]], .014);
      kit.beam('#c3a274', ring[0], [side*(x-.018), .18, z], .006);
    }
  }
}

export function buildBoats(kit) {
  kit.group('sampan', () => sampan(kit, false));
  kit.group('skiff', () => sampan(kit, true));
  kit.group('launch', () => launch(kit));
}
