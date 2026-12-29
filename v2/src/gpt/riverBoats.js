// Hoai River boats. Local +Z is the bow, Y=0 the waterline.
function hull(kit, stations, keel, floor, trim, rail) {
  // Sections run aft to forward. Changing beam and sheer lift both ends,
  // with a broad transom behind the rower and a fine, high stem in front.
  const [port, starboard] = [-1, 1].map(side => stations.map(([z, half, top]) => {
    const x = half * side;
    return [[x * .54, keel, z], [x * .82, floor, z], [x * .96, top - rail * 2, z], [x, top, z]];
  }));
  const planks = ['#503529', '#895137', trim];
  for (const frames of [port, starboard]) {
    for (let i = 1; i < frames.length; i++) {
      const a = frames[i - 1], b = frames[i];
      planks.forEach((color, j) => kit.face(color, [a[j], b[j], b[j+1], a[j+1]]));
    }
    kit.tube(trim, frames.map(f => f[3]), rail);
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

function sampan(kit, trim, silk) {
  hull(kit, [
    [-.72, .069, .155], [-.56, .136, .114], [-.34, .174, .096], [-.1, .188, .087],
    [.16, .185, .09], [.38, .163, .104], [.58, .104, .139], [.72, .013, .196],
  ], -.045, .018, trim, .009);
  for (const [z, width] of [[-.43, .275], [-.18, .339], [.09, .343], [.34, .307]]) {
    kit.box('#5e3b2b', [0, .048, z], [width * .9, .057, .027]);
    kit.box('#d1985b', [0, .077, z], [width, .019, .073]);
  }
  // The long oar rests across the benches, blade under the bow lanterns.
  kit.beam('#623822', [-.104, .135, -.62], [.066, .122, .345], .009);
  kit.face('#ad7136', [[.046, .122, .32], [.081, .122, .32], [.107, .119, .526], [.057, .119, .534]]);
  for (const side of [-1, 1]) {
    const x = side * .123;
    for (const z of [-.49, .46]) kit.beam('#60432d', [x, .025, z], [x, .39, z], .006);
    const wire = [[x, .39, -.49], [x, .36, -.34], [x, .33, -.015], [x, .36, .31], [x, .39, .46]];
    kit.tube('#3d3024', wire, .003, 4);
    const colors = side < 0 ? silk[0] : silk[1];
    colors.forEach((color, i) => {
      const [, y, z] = wire[i + 1];
      kit.beam('#704328', [x, y, z], [x, y-.04, z], .003, 4);
      kit.lantern([x, y-.075, z], .038, color);
    });
  }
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
  kit.group('sampan', () => sampan(kit, '#167976', [
    ['#df4441', '#fcc050', '#60b8b1'], ['#e78232', '#d23d64', '#efbe35'],
  ]));
  kit.group('skiff', () => sampan(kit, '#91382c', [
    ['#ffc342', '#ffedc6', '#e69427'], ['#ffedc6', '#ffc342', '#ffedc6'],
  ]));
  kit.group('launch', () => launch(kit));
}
