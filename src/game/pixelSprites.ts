// Procedural 8-bit Pixel Sprite & Tile Atlas (16x16 logical pixels scaled cleanly 2x -> 32x32)

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function drawPattern(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  palette: Record<string, string>,
  scale = 2
) {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const color = palette[ch];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }
}

export interface SpriteAtlas {
  grass: HTMLCanvasElement[];
  flower: HTMLCanvasElement[];
  path: HTMLCanvasElement;
  water: HTMLCanvasElement[];
  bridge: HTMLCanvasElement;
  tree: HTMLCanvasElement;
  wall: HTMLCanvasElement;
  roofRed: HTMLCanvasElement;
  roofBlue: HTMLCanvasElement;
  roofPurple: HTMLCanvasElement;
  roofGold: HTMLCanvasElement;
  door: HTMLCanvasElement;
  woodFloor: HTMLCanvasElement;
  lampDay: HTMLCanvasElement;
  lampNight: HTMLCanvasElement;
  campfire: HTMLCanvasElement[];
  signpost: HTMLCanvasElement;
  espressoCart: HTMLCanvasElement;
  runeDim: HTMLCanvasElement;
  runeLit: HTMLCanvasElement;
  playerIdle: HTMLCanvasElement[];
  playerWalk: HTMLCanvasElement[];
  owl: HTMLCanvasElement[];
  cat: HTMLCanvasElement[];
}

function makeGrass(variant: number, night: boolean): HTMLCanvasElement {
  const [c, ctx] = createCanvas(32, 32);
  ctx.fillStyle = night ? '#1b3129' : '#539e46';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = night ? '#244236' : '#65b452';
  const blades =
    variant === 0
      ? [
          [3, 4],
          [11, 2],
          [7, 11],
          [13, 13],
        ]
      : [
          [2, 9],
          [9, 5],
          [14, 8],
          [5, 14],
        ];
  for (const [bx, by] of blades) {
    ctx.fillRect(bx * 2, by * 2, 2, 4);
    ctx.fillRect((bx + 1) * 2, (by + 1) * 2, 2, 2);
  }
  return c;
}

function makeFlower(frame: number, night: boolean): HTMLCanvasElement {
  const c = makeGrass(0, night);
  const ctx = c.getContext('2d')!;
  const offset = frame === 1 ? 2 : 0;
  ctx.fillStyle = night ? '#5f9b8c' : '#ffe875';
  ctx.fillRect(8 + offset, 8, 4, 4);
  ctx.fillRect(20 - offset, 18, 4, 4);
  ctx.fillStyle = '#e86a4a';
  ctx.fillRect(10 + offset, 10, 2, 2);
  ctx.fillRect(22 - offset, 20, 2, 2);
  return c;
}

function makePath(night: boolean): HTMLCanvasElement {
  const [c, ctx] = createCanvas(32, 32);
  ctx.fillStyle = night ? '#3c323e' : '#c99b62';
  ctx.fillRect(0, 0, 32, 32);
  const stones = [
    [1, 1, 5, 4],
    [8, 2, 6, 3],
    [2, 7, 4, 4],
    [9, 8, 5, 5],
    [4, 12, 6, 3],
  ];
  for (const [x, y, w, h] of stones) {
    ctx.fillStyle = night ? '#514452' : '#ddb47c';
    ctx.fillRect(x * 2, y * 2, w * 2, h * 2);
    ctx.fillStyle = night ? '#2c242f' : '#a97b49';
    ctx.fillRect(x * 2, (y + h - 1) * 2, w * 2, 2);
  }
  return c;
}

function makeWater(frame: number, night: boolean): HTMLCanvasElement {
  const [c, ctx] = createCanvas(32, 32);
  ctx.fillStyle = night ? '#152546' : '#3569b4';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = night ? '#2b4a7d' : '#639ee6';
  const shift = frame * 4;
  ctx.fillRect((4 + shift) % 24, 6, 8, 2);
  ctx.fillRect((16 - shift + 24) % 24, 16, 10, 2);
  ctx.fillRect((8 + shift) % 24, 24, 8, 2);
  return c;
}

function makeBridge(night: boolean): HTMLCanvasElement {
  const [c, ctx] = createCanvas(32, 32);
  ctx.fillStyle = night ? '#462b1c' : '#8d5529';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = night ? '#5f3b27' : '#b5763e';
  for (let y = 0; y < 32; y += 6) {
    ctx.fillRect(0, y, 32, 4);
  }
  ctx.fillStyle = night ? '#2b1b14' : '#5e3518';
  ctx.fillRect(0, 0, 4, 32);
  ctx.fillRect(28, 0, 4, 32);
  return c;
}

function makeTree(night: boolean): HTMLCanvasElement {
  const c = makeGrass(0, night);
  const ctx = c.getContext('2d')!;
  drawPattern(
    ctx,
    [
      '......LLLL......',
      '....LLLLLLLL....',
      '...LLDDDDDDLL...',
      '..LLDDDDDDDDLL..',
      '...LLDDDDDDLL...',
      '..LLDDDDDDDDLL..',
      '.LLDDDDDDDDDDLL.',
      '.LLDDDDDDDDDDLL.',
      '..DDDDDDDDDDDD..',
      '...DDDDDDDDDD...',
      '......TTTT......',
      '......TTTT......',
      '......TTTT......',
      '.....STTTTS.....',
      '................',
      '................',
    ],
    {
      L: night ? '#285240' : '#4cae4e',
      D: night ? '#163529' : '#256b32',
      T: night ? '#3c2519' : '#6c4223',
      S: night ? '#13201b' : '#2f5829',
    }
  );
  return c;
}

function makeWall(night: boolean): HTMLCanvasElement {
  const [c, ctx] = createCanvas(32, 32);
  ctx.fillStyle = night ? '#3b3248' : '#efe1b9';
  ctx.fillRect(0, 0, 32, 32);
  // Timber framing & warm window
  ctx.fillStyle = night ? '#231c2c' : '#6c462f';
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillRect(0, 28, 32, 4);
  ctx.fillRect(0, 0, 4, 32);
  ctx.fillRect(28, 0, 4, 32);
  // Window
  ctx.fillStyle = night ? '#ffbf49' : '#619bd8';
  ctx.fillRect(10, 10, 12, 12);
  ctx.fillStyle = night ? '#ffe394' : '#c6e5ff';
  ctx.fillRect(12, 12, 4, 4);
  ctx.fillStyle = night ? '#231c2c' : '#422c20';
  ctx.fillRect(15, 10, 2, 12);
  ctx.fillRect(10, 15, 12, 2);
  return c;
}

function makeRoof(colorMain: string, colorHighlight: string, colorDark: string): HTMLCanvasElement {
  const [c, ctx] = createCanvas(32, 32);
  ctx.fillStyle = colorMain;
  ctx.fillRect(0, 0, 32, 32);
  for (let y = 0; y < 32; y += 8) {
    ctx.fillStyle = colorHighlight;
    ctx.fillRect(0, y, 32, 2);
    ctx.fillStyle = colorDark;
    ctx.fillRect(0, y + 6, 32, 2);
    for (let x = (y % 16 === 0 ? 0 : 8); x < 32; x += 16) {
      ctx.fillRect(x, y, 2, 8);
    }
  }
  return c;
}

function makeDoor(night: boolean): HTMLCanvasElement {
  const c = makeWall(night);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = night ? '#231c2c' : '#4a2b1c';
  ctx.fillRect(6, 4, 20, 28);
  ctx.fillStyle = night ? '#7a4b29' : '#9c5c2d';
  ctx.fillRect(8, 6, 16, 26);
  // Glowing golden knob & archway highlight
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(20, 18, 3, 4);
  ctx.fillStyle = night ? '#ffb84d' : '#ffdf91';
  ctx.fillRect(12, 2, 8, 2);
  return c;
}

function makeWoodFloor(night: boolean): HTMLCanvasElement {
  const [c, ctx] = createCanvas(32, 32);
  ctx.fillStyle = night ? '#31231b' : '#9a683a';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = night ? '#412e23' : '#b8824d';
  ctx.fillRect(2, 2, 28, 12);
  ctx.fillRect(2, 18, 28, 12);
  return c;
}

function makeLamp(night: boolean): HTMLCanvasElement {
  const c = makeGrass(0, night);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2b2434';
  ctx.fillRect(14, 12, 4, 18);
  ctx.fillRect(10, 28, 12, 4);
  ctx.fillStyle = night ? '#ffcf5c' : '#8596a6';
  ctx.fillRect(11, 4, 10, 8);
  ctx.fillStyle = '#1f1726';
  ctx.fillRect(10, 2, 12, 2);
  return c;
}

function makeCampfire(frame: number, night: boolean): HTMLCanvasElement {
  const c = makeWoodFloor(night);
  const ctx = c.getContext('2d')!;
  // Logs
  ctx.fillStyle = '#5a3118';
  ctx.fillRect(6, 22, 20, 6);
  ctx.fillStyle = '#3b1f0e';
  ctx.fillRect(8, 24, 16, 4);
  // Animated 8-bit flames + iron cooking pot
  ctx.fillStyle = '#ec5432';
  ctx.fillRect(10, 12 - frame * 2, 12, 10);
  ctx.fillStyle = '#ffb838';
  ctx.fillRect(12, 14 + frame * 2, 8, 8);
  ctx.fillStyle = '#3a3444';
  ctx.fillRect(8, 4, 16, 8); // cooking pot!
  ctx.fillStyle = '#73be6f';
  ctx.fillRect(10, 2, 12, 2); // simmering broth highlight
  return c;
}

function makeSignpost(): HTMLCanvasElement {
  const [c, ctx] = createCanvas(32, 32);
  drawPattern(
    ctx,
    [
      '................',
      '..BBBBBBBBBBBB..',
      '.BPPPPPPPPPPPPB.',
      '.BPTTTTPPTTTTPB.',
      '.BPPPPPPPPPPPPB.',
      '.BPTTTTTTPPPPPB.',
      '.BPPPPPPPPPPPPB.',
      '..BBBBBBBBBBBB..',
      '......BBBB......',
      '......BBBB......',
      '......BBBB......',
      '......BBBB......',
      '.....DDDDDD.....',
      '................',
      '................',
      '................',
    ],
    {
      B: '#4a2b1c',
      P: '#f4d998',
      T: '#7c5334',
      D: '#2a1a12',
    }
  );
  return c;
}

function makeEspressoCart(): HTMLCanvasElement {
  const [c, ctx] = createCanvas(32, 32);
  drawPattern(
    ctx,
    [
      '..RRRRRRRRRRRR..',
      '.RRWWWRRWWWRRWW.',
      '.BBBBBBBBBBBBBB.',
      '..S..........S..',
      '..S...CCCC...S..',
      '..S..CCCCCC..S..',
      '..WWWWWWWWWWWW..',
      '..WTTTTTTTTTTW..',
      '..WTTTTTTTTTTW..',
      '..WWWWWWWWWWWW..',
      '...OO......OO...',
      '..OOOO....OOOO..',
      '...OO......OO...',
      '................',
      '................',
      '................',
    ],
    {
      R: '#c84b31',
      W: '#fff4d6',
      B: '#2a1a12',
      S: '#5a3b27',
      C: '#f7e5b7',
      T: '#8a522c',
      O: '#1f1726',
    }
  );
  return c;
}

function makeRune(lit: boolean): HTMLCanvasElement {
  const [c, ctx] = createCanvas(32, 32);
  ctx.fillStyle = lit ? 'rgba(255, 209, 102, 0.25)' : 'rgba(60, 48, 70, 0.14)';
  ctx.fillRect(6, 6, 20, 20);
  ctx.fillStyle = lit ? '#ffd166' : 'rgba(95, 76, 65, 0.28)';
  ctx.fillRect(10, 8, 12, 2);
  ctx.fillRect(14, 10, 4, 12);
  ctx.fillRect(10, 14, 12, 2);
  ctx.fillRect(10, 22, 12, 2);
  return c;
}

function makePlayer(dirIdx: number, step: boolean): HTMLCanvasElement {
  const [c, ctx] = createCanvas(32, 32);
  // Crisp cute 8-bit character: dark hair, retro spectacles/visor, cinnamon jacket, denim legs
  const legShift = step ? 2 : 0;
  // Shadow
  ctx.fillStyle = 'rgba(18, 12, 22, 0.35)';
  ctx.fillRect(8, 28, 16, 4);
  // Legs
  ctx.fillStyle = '#2c3d69';
  ctx.fillRect(10, 22 - legShift, 5, 6);
  ctx.fillRect(17, 22 + (step ? 0 : 0), 5, 6 - (step ? 2 : 0));
  // Jacket torso
  ctx.fillStyle = '#c84b31';
  ctx.fillRect(8, 14, 16, 9);
  ctx.fillStyle = '#f4e8c1';
  ctx.fillRect(14, 15, 4, 7); // inner shirt
  // Head
  ctx.fillStyle = '#f8cfa2';
  ctx.fillRect(8, 5, 16, 9);
  // Hair
  ctx.fillStyle = '#1f1726';
  ctx.fillRect(8, 3, 16, 4);
  if (dirIdx === 0) {
    // Facing down
    ctx.fillRect(10, 9, 3, 3);
    ctx.fillRect(19, 9, 3, 3);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(10, 8, 12, 1);
  } else if (dirIdx === 1) {
    // Facing up
    ctx.fillRect(8, 5, 16, 8);
  } else if (dirIdx === 2) {
    // Facing left
    ctx.fillRect(9, 9, 3, 3);
    ctx.fillRect(18, 4, 6, 6);
  } else {
    // Facing right
    ctx.fillRect(20, 9, 3, 3);
    ctx.fillRect(8, 4, 6, 6);
  }
  return c;
}

function makeOwl(flap: boolean): HTMLCanvasElement {
  const [c, ctx] = createCanvas(24, 24);
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(6, 6, 12, 12);
  ctx.fillStyle = '#f4e8c1';
  ctx.fillRect(8, 8, 3, 3);
  ctx.fillRect(13, 8, 3, 3);
  ctx.fillStyle = '#1f1726';
  ctx.fillRect(9, 9, 1, 1);
  ctx.fillRect(14, 9, 1, 1);
  ctx.fillStyle = '#ffb838';
  ctx.fillRect(11, 11, 2, 2);
  // Wings
  ctx.fillStyle = '#5c3c24';
  if (flap) {
    ctx.fillRect(2, 6, 4, 6);
    ctx.fillRect(18, 6, 4, 6);
  } else {
    ctx.fillRect(4, 10, 2, 7);
    ctx.fillRect(18, 10, 2, 7);
  }
  return c;
}

function makeCat(step: boolean): HTMLCanvasElement {
  const [c, ctx] = createCanvas(20, 20);
  ctx.fillStyle = '#d9843b';
  ctx.fillRect(5, 8, 10, 7); // body
  ctx.fillRect(6, 4, 7, 5); // head
  ctx.fillRect(6, 2, 2, 2); // ear L
  ctx.fillRect(11, 2, 2, 2); // ear R
  // tail
  ctx.fillRect(step ? 15 : 14, 5, 2, 5);
  // paws
  ctx.fillStyle = '#fff3d1';
  ctx.fillRect(6, 15, 2, step ? 2 : 3);
  ctx.fillRect(12, 15, 2, step ? 3 : 2);
  // eyes
  ctx.fillStyle = '#1f1726';
  ctx.fillRect(7, 6, 1, 1);
  ctx.fillRect(10, 6, 1, 1);
  return c;
}

export function buildSpriteAtlas(night: boolean): SpriteAtlas {
  return {
    grass: [makeGrass(0, night), makeGrass(1, night)],
    flower: [makeFlower(0, night), makeFlower(1, night)],
    path: makePath(night),
    water: [makeWater(0, night), makeWater(1, night)],
    bridge: makeBridge(night),
    tree: makeTree(night),
    wall: makeWall(night),
    roofRed: makeRoof(
      night ? '#7a2c24' : '#c84b31',
      night ? '#a33e32' : '#e66e4e',
      night ? '#4d1814' : '#8d2f1e'
    ),
    roofBlue: makeRoof(
      night ? '#284575' : '#3a6db8',
      night ? '#3d63a1' : '#6598de',
      night ? '#172947' : '#24487d'
    ),
    roofPurple: makeRoof(
      night ? '#492e6b' : '#734aa6',
      night ? '#694499' : '#966bcf',
      night ? '#2c1942' : '#4c2c73'
    ),
    roofGold: makeRoof(
      night ? '#785820' : '#cfa030',
      night ? '#9c752b' : '#f2c752',
      night ? '#47330e' : '#946d18'
    ),
    door: makeDoor(night),
    woodFloor: makeWoodFloor(night),
    lampDay: makeLamp(false),
    lampNight: makeLamp(true),
    campfire: [makeCampfire(0, night), makeCampfire(1, night)],
    signpost: makeSignpost(),
    espressoCart: makeEspressoCart(),
    runeDim: makeRune(false),
    runeLit: makeRune(true),
    playerIdle: [0, 1, 2, 3].map((d) => makePlayer(d, false)),
    playerWalk: [0, 1, 2, 3].map((d) => makePlayer(d, true)),
    owl: [makeOwl(false), makeOwl(true)],
    cat: [makeCat(false), makeCat(true)],
  };
}
