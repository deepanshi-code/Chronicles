// Target positions for the morphing particle field. Every shape holds the same number
// of points, so point i can travel from its place in one shape to its place in the next.
//
// Shapes are stored at rest. Their motion (the vortex spinning, the grid rippling) is
// added in the vertex shader, so nothing here needs recomputing per frame.

export const SHAPE_COUNT = 6;

/**
 * Index of each shape in the array returned by buildShapes(). The order is the order the
 * shapes appear down the home page, because the shader morphs along this chain.
 */
export const SHAPE = {
  vortex: 0,
  frame: 1,
  grid: 2,
  network: 3,
  globe: 4,
  eye: 5,
} as const;

export type ShapeSet = {
  /** SHAPE_COUNT arrays of xyz triples, each `count * 3` long. */
  shapes: Float32Array[];
  /** Three independent 0-1 random numbers per point, used for stagger, size and colour. */
  seeds: Float32Array;
};

// Seeded so the field looks the same on every visit and the generators stay pure.
function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rand = () => number;
type Vec3 = [number, number, number];

/** Roughly normal-distributed value centred on 0; cheap stand-in for a gaussian. */
function spread(rand: Rand) {
  return (rand() + rand() + rand() - 1.5) / 1.5;
}

// Hero. A three-armed spiral disc lying flat in the xz-plane, pulled down into a funnel
// at its centre. The shader spins it about its own axis and tilts it toward the camera.
function vortex(i: number, rand: Rand): Vec3 {
  if (rand() < 0.1) {
    // Loose outer dust so the disc does not end in a hard edge.
    return [(rand() - 0.5) * 15, (rand() - 0.5) * 3 + 0.6, (rand() - 0.5) * 12];
  }
  const arm = i % 3;
  const radius = 0.22 + 3.7 * Math.pow(rand(), 0.8) + spread(rand) * 0.12;
  const armWidth = 0.75 - 0.12 * radius;
  const angle =
    (arm * Math.PI * 2) / 3 + radius * 1.35 + spread(rand) * Math.max(armWidth, 0.2);
  const funnel = -1.5 / (radius * 1.5 + 0.5);
  return [
    radius * Math.cos(angle),
    funnel + 0.3 + spread(rand) * 0.04,
    radius * Math.sin(angle),
  ];
}

// Project stage. A dotted outline the same proportions as a project screenshot, which the
// scene sizes to sit just outside the screenshot on the page. z is not a depth here: 0
// marks the outline itself, and anything above 0 is a point's starting phase in the
// "echo" outlines that the shader sends drifting outward from it.
export const FRAME_HALF_WIDTH = 1.6;
export const FRAME_HALF_HEIGHT = 1;
const ECHO_LINES = 4;

function frame(rand: Rand): Vec3 {
  const width = FRAME_HALF_WIDTH * 2;
  const height = FRAME_HALF_HEIGHT * 2;
  const along = rand() * (width + height) * 2;
  let x: number;
  let y: number;
  if (along < width) {
    x = along - FRAME_HALF_WIDTH;
    y = FRAME_HALF_HEIGHT;
  } else if (along < width + height) {
    x = FRAME_HALF_WIDTH;
    y = FRAME_HALF_HEIGHT - (along - width);
  } else if (along < width * 2 + height) {
    x = FRAME_HALF_WIDTH - (along - width - height);
    y = -FRAME_HALF_HEIGHT;
  } else {
    x = -FRAME_HALF_WIDTH;
    y = -FRAME_HALF_HEIGHT + (along - width * 2 - height);
  }

  const kind = rand();
  if (kind < 0.5) {
    return [x + spread(rand) * 0.012, y + spread(rand) * 0.012, 0];
  }
  if (kind < 0.88) {
    // Evenly spaced phases, so the echoes read as separate outlines.
    const line = Math.floor(rand() * ECHO_LINES);
    return [x, y, (line + 0.5) / ECHO_LINES];
  }
  // Loose dust between the echoes.
  return [x + spread(rand) * 0.12, y + spread(rand) * 0.12, 0.02 + rand() * 0.96];
}

// Project index. An even floor of dots low in the viewport; the shader ripples it. Sits
// below the rows rather than behind their text.
function grid(i: number, count: number, rand: Rand): Vec3 {
  const columns = Math.ceil(Math.sqrt(count * 2.6));
  const rows = Math.ceil(count / columns);
  const column = i % columns;
  const row = Math.floor(i / columns);
  return [
    (column / (columns - 1) - 0.5) * 17 + spread(rand) * 0.02,
    -2.15,
    (row / (rows - 1) - 0.5) * 8 - 1.5,
  ];
}

// Approach. A small feed-forward network: dense blobs for neurons, sparse dotted lines
// for the connections between neighbouring layers.
const LAYER_SIZES = [4, 6, 6, 3];
const LAYER_GAP = 2.1;
const NODE_GAP = 0.82;

function networkNode(layer: number, node: number): [number, number] {
  const x = (layer - (LAYER_SIZES.length - 1) / 2) * LAYER_GAP;
  const y = (node - (LAYER_SIZES[layer] - 1) / 2) * NODE_GAP;
  return [x, y];
}

function network(rand: Rand): Vec3 {
  if (rand() < 0.34) {
    const layer = Math.floor(rand() * LAYER_SIZES.length);
    const node = Math.floor(rand() * LAYER_SIZES[layer]);
    const [x, y] = networkNode(layer, node);
    return [x + spread(rand) * 0.11, y + spread(rand) * 0.11, spread(rand) * 0.11];
  }
  const layer = Math.floor(rand() * (LAYER_SIZES.length - 1));
  const [x1, y1] = networkNode(layer, Math.floor(rand() * LAYER_SIZES[layer]));
  const [x2, y2] = networkNode(
    layer + 1,
    Math.floor(rand() * LAYER_SIZES[layer + 1]),
  );
  const t = rand();
  return [
    x1 + (x2 - x1) * t + spread(rand) * 0.012,
    y1 + (y2 - y1) * t + spread(rand) * 0.012,
    spread(rand) * 0.03,
  ];
}

// About. An evenly dotted sphere with one orbit around it.
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function globe(i: number, count: number, rand: Rand): Vec3 {
  if (rand() < 0.2) {
    const angle = rand() * Math.PI * 2;
    const radius = 2.85 + spread(rand) * 0.05;
    // Tilted orbit: lifted on one side, dropped on the other.
    return [
      radius * Math.cos(angle),
      radius * Math.sin(angle) * 0.32,
      radius * Math.sin(angle) * 0.95,
    ];
  }
  const y = 1 - (2 * (i + 0.5)) / count;
  const ringRadius = Math.sqrt(1 - y * y);
  const angle = i * GOLDEN_ANGLE;
  const radius = 1.95;
  return [
    radius * ringRadius * Math.cos(angle),
    radius * y,
    radius * ringRadius * Math.sin(angle),
  ];
}

export function buildShapes(count: number): ShapeSet {
  const rand = mulberry32(20260121);
  const shapes = Array.from(
    { length: SHAPE_COUNT },
    () => new Float32Array(count * 3),
  );
  const seeds = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const points: Vec3[] = [
      vortex(i, rand),
      frame(rand),
      grid(i, count, rand),
      network(rand),
      globe(i, count, rand),
      // The closing eye: the vortex again, so the field ends where it began. Listed last
      // so the globe before it can morph straight into it.
      vortex(i, rand),
    ];
    points.forEach((point, shape) => shapes[shape].set(point, i * 3));
    seeds.set([rand(), rand(), rand()], i * 3);
  }

  return { shapes, seeds };
}
