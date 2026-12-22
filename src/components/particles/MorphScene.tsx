"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  type Group,
  type Mesh,
  type ShaderMaterial,
} from "three";
import { buildShapes, FRAME_HALF_HEIGHT, FRAME_HALF_WIDTH, SHAPE } from "./shapes";
import {
  getDive,
  getOutro,
  takeFieldIntroReplay,
  takePulse,
} from "./signals";

// The field is not a backdrop: each shape lives in a slot that the page layout leaves
// empty for it. A slot is any element carrying data-field-anchor="<shape name>". The
// field sizes and positions the shape to fill whichever slot is nearest the middle of the
// screen, follows it as the page scrolls, and flies to the next slot when that one takes
// over.
type ShapeSpec = {
  shape: number;
  opacity: number;
  /** Half the width and height of the shape at rest, in world units, for fitting a slot. */
  halfWidth: number;
  halfHeight: number;
  /** A viewport shape ignores its slot's position and stays put behind the content. */
  viewport?: boolean;
};

const SPECS: Record<string, ShapeSpec> = {
  vortex: { shape: SHAPE.vortex, opacity: 1, halfWidth: 4, halfHeight: 2.6 },
  frame: {
    shape: SHAPE.frame,
    opacity: 0.95,
    halfWidth: FRAME_HALF_WIDTH,
    halfHeight: FRAME_HALF_HEIGHT,
  },
  grid: { shape: SHAPE.grid, opacity: 0.4, halfWidth: 1, halfHeight: 1, viewport: true },
  network: { shape: SHAPE.network, opacity: 0.85, halfWidth: 3.4, halfHeight: 2.3 },
  globe: { shape: SHAPE.globe, opacity: 0.85, halfWidth: 3.3, halfHeight: 2.15 },
  eye: { shape: SHAPE.eye, opacity: 0.9, halfWidth: 4.4, halfHeight: 4.4 },
};

type Anchor = { element: HTMLElement | null; spec: ShapeSpec };

// Pages with no slots (project pages, 404) get the calm floor of dots, dimmed so body text
// stays easy to read.
const AMBIENT: Anchor = {
  element: null,
  spec: { ...SPECS.grid, opacity: 0.32 },
};

// The slot whose vertical span is nearest the middle of the screen wins. Later slots win
// ties, so the field has already moved on by the time a new section is centred.
function pickAnchor(): Anchor {
  const centre = window.innerHeight / 2;
  let best: Anchor | null = null;
  let bestDistance = Infinity;
  const slots = document.querySelectorAll<HTMLElement>("[data-field-anchor]");
  for (const element of Array.from(slots)) {
    const spec = SPECS[element.dataset.fieldAnchor ?? ""];
    if (!spec) continue;
    const rect = element.getBoundingClientRect();
    // A slot hidden at this screen size has no box.
    if (rect.width === 0 && rect.height === 0) continue;
    const distance = Math.max(rect.top - centre, centre - rect.bottom, 0);
    if (distance <= bestDistance) {
      best = { element, spec };
      bestDistance = distance;
    }
  }
  return best ?? AMBIENT;
}

const FALLBACK_COLORS = { base: "#f5f3f2", accent: "#f5f3f2" };

// Three.js materials need real colour values, so mirror the theme's CSS variables.
function useThemeColors() {
  const [colors, setColors] = useState(FALLBACK_COLORS);

  useEffect(() => {
    const read = () => {
      const style = getComputedStyle(document.documentElement);
      setColors({
        base: style.getPropertyValue("--foreground").trim() || FALLBACK_COLORS.base,
        accent: style.getPropertyValue("--accent").trim() || FALLBACK_COLORS.accent,
      });
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return colors;
}

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uIntro;
  uniform float uSize;
  uniform float uScale;
  uniform float uPulse;
  uniform float uTilt;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uPointerStrength;

  attribute vec3 aFrame;
  attribute vec3 aGrid;
  attribute vec3 aNetwork;
  attribute vec3 aGlobe;
  attribute vec3 aEye;
  attribute vec3 aSeed;

  varying float vAccent;
  varying float vAlpha;

  const float PI = 3.14159265;

  vec2 rotate(vec2 v, float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
  }

  float ease(float t) {
    return t * t * (3.0 - 2.0 * t);
  }

  // Progress of this point from shape "step" to shape "step + 1". Each point sets off
  // at a slightly different moment (aSeed.x), so a morph reads as a swarm, not a slide.
  float travel(float step) {
    return ease(clamp((uMorph - step) * 1.6 - aSeed.x * 0.6, 0.0, 1.0));
  }

  // Vortex: inner points orbit faster than outer ones, like water round a drain, and the
  // whole disc leans toward the camera by uTilt.
  vec3 swirl(vec3 point) {
    float radius = length(point.xz);
    point.xz = rotate(point.xz, uTime * 0.22 / (0.4 + radius * 0.5));
    point.yz = rotate(point.yz, uTilt);
    point.y -= 0.35;
    return point;
  }

  void main() {
    vec3 vortex = swirl(position);

    // Frame: the outline hugs the project screenshot; echo points drift outward from it
    // and fade, then start again. aFrame.z holds each echo point's starting phase.
    float isEcho = step(0.001, aFrame.z);
    float flow = isEcho * fract(aFrame.z + uTime * 0.045);
    vec3 frame = vec3(aFrame.xy * (1.05 + flow * 0.7), 0.0);
    float frameAlpha = mix(1.0, smoothstep(0.0, 0.1, flow) * pow(1.0 - flow, 1.6) * 0.75, isEcho);

    vec3 grid = aGrid;
    grid.y += 0.2 * sin(grid.x * 0.9 + uTime * 0.7) * cos(grid.z * 1.1 + uTime * 0.5);

    vec3 globe = aGlobe;
    globe.xz = rotate(globe.xz, uTime * 0.12);

    vec3 eye = swirl(aEye);

    float t1 = travel(0.0);
    float t2 = travel(1.0);
    float t3 = travel(2.0);
    float t4 = travel(3.0);
    float t5 = travel(4.0);

    vec3 p = mix(vortex, frame, t1);
    p = mix(p, grid, t2);
    p = mix(p, aNetwork, t3);
    p = mix(p, globe, t4);
    p = mix(p, eye, t5);

    // Mid-flight, points swing outward before settling: zero at rest in any shape.
    vec3 outward = normalize(aSeed - 0.5);
    float inFlight =
      sin(t1 * PI) + sin(t2 * PI) + sin(t3 * PI) + sin(t4 * PI) + sin(t5 * PI);
    p += outward * inFlight * 0.8;

    // A ripple asked for by the page: the project stage changing, a row being hovered.
    p += outward * uPulse * (0.2 + aSeed.y) * 0.55;

    // Idle drift so a settled shape never looks frozen.
    p += 0.03 * vec3(
      sin(uTime * 0.6 + aSeed.x * 40.0),
      cos(uTime * 0.5 + aSeed.y * 40.0),
      sin(uTime * 0.7 + aSeed.z * 40.0)
    );

    // First load: points fly in from off screen and assemble. The start positions are
    // flattened in depth so none of them begin right in front of the camera.
    float arrive = ease(clamp(uIntro * 1.5 - aSeed.y * 0.5, 0.0, 1.0));
    p = mix(outward * vec3(1.0, 1.0, 0.3) * (7.0 + aSeed.x * 6.0), p, arrive);

    vec4 world = modelMatrix * vec4(p, 1.0);

    // Points near the cursor are nudged aside.
    vec2 away = world.xy - uPointer;
    float dist = length(away);
    world.xy += (away / max(dist, 0.0001)) * smoothstep(1.3, 0.0, dist) * uPointerStrength * 0.5;

    vec4 view = viewMatrix * world;
    gl_Position = projectionMatrix * view;
    // A shape fitted into a small slot packs the same points closer, so they shrink a
    // little to keep it from glowing solid. Capped so a point drifting close to the camera
    // never balloons into a blob.
    gl_PointSize = min(
      uSize * mix(0.7, 1.0, clamp(uScale, 0.0, 1.0)) * uPixelRatio
        * (0.55 + aSeed.y * 0.9) * (6.0 / -view.z),
      5.0 * uPixelRatio
    );

    vAccent = step(0.76, aSeed.z);
    // Only apply the echo fade while the field is actually in the frame shape.
    float inFrame = t1 * (1.0 - t2);
    vAlpha = (0.3 + 0.7 * aSeed.x) * mix(1.0, frameAlpha, inFrame);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColorBase;
  uniform vec3 uColorAccent;
  uniform float uOpacity;

  varying float vAccent;
  varying float vAlpha;

  void main() {
    float alpha = smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5));
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(mix(uColorBase, uColorAccent, vAccent), alpha * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

// The hero's streak disc: a sheet of light trails orbiting the same funnel the vortex
// particles sit in. It is one mesh, laid out by radius and angle instead of x and y, so the
// fragment shader gets a clean (radius, angle) for every pixel and can draw rings on it.
const discVertexShader = /* glsl */ `
  uniform float uTilt;

  varying float vR;
  varying float vTheta;

  const float TAU = 6.28318531;

  vec2 rotate(vec2 v, float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
  }

  void main() {
    vTheta = uv.x * TAU;
    // Squared so the mesh is finest near the middle, where the funnel curves most. It
    // reaches all the way to radius 0, so the funnel has a floor for the dive's light.
    vR = 15.0 * uv.y * uv.y;
    // Same funnel and same lean as the vortex particles, so the two stay locked together.
    float funnel = -1.5 / (vR * 1.5 + 0.5) + 0.3;
    vec3 p = vec3(vR * cos(vTheta), funnel, vR * sin(vTheta));
    p.yz = rotate(p.yz, uTilt);
    p.y -= 0.35;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const discFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uGlow;
  uniform float uSpout;
  uniform vec3 uColorBase;
  uniform vec3 uColorAccent;

  varying float vR;
  varying float vTheta;

  const float TAU = 6.28318531;

  float hash(float n) {
    return fract(sin(n * 127.1) * 43758.5453123);
  }

  // One set of concentric rings. Each ring carries one to three arc-shaped streaks, bright
  // at the leading end and fading behind, orbiting at the speed the particles at that
  // radius do. Returns brightness in x and "is this ring the accent colour" in y.
  vec2 streaks(float density, float speed, float seed) {
    float pos = vR * density;
    float id = floor(pos);
    float offCentre = abs(fract(pos) - 0.5);
    float h1 = hash(id + seed);
    float h2 = hash(id * 1.31 + seed * 7.7);
    float h3 = hash(id * 2.17 + seed * 3.1);
    float h4 = hash(id * 0.73 + seed * 11.0);

    float ringRadius = (id + 0.5) / density;
    float angle = vTheta - uTime * speed / (0.4 + ringRadius * 0.5);
    float count = 1.0 + floor(h1 * 3.0);
    float along = fract(angle / TAU * count + h2);
    float len = 0.2 + 0.7 * h3;
    float tail = pow(clamp(along / len, 0.0, 1.0), 2.0) * step(along, len);

    // How many rings one screen pixel covers. Far away the rings get thinner than a
    // pixel; drawing them anyway would shimmer, so there the layer settles to its average.
    float pixel = fwidth(pos);
    // Hairlines: every trail is about a pixel and a half wide however near it is.
    float halfWidth = 0.012 + pixel * 0.75;
    float line = 1.0 - smoothstep(halfWidth * 0.4, halfWidth, offCentre);
    float sharp = clamp(1.0 - (pixel - 0.3) * 2.0, 0.0, 1.0);
    float lit = mix(0.03, line * tail * (0.2 + 0.8 * h4 * h4), sharp);
    return vec2(lit, step(0.8, h1));
  }

  void main() {
    vec2 wide = streaks(11.0, 0.22, 1.0);
    vec2 mid = streaks(24.0, 0.19, 2.0);
    vec2 fine = streaks(47.0, 0.25, 3.0);

    vec3 colour = 1.7 * (
      mix(uColorBase, uColorAccent, wide.y) * wide.x +
      mix(uColorBase, uColorAccent, mid.y) * mid.x * 0.85 +
      mix(uColorBase, uColorAccent, fine.y) * fine.x * 0.7
    );

    // The flat part of the disc: brightest round the rim, fading out toward the edge.
    float rim = smoothstep(0.14, 0.45, vR);
    float body = rim * (0.3 + 2.4 / (1.0 + vR * vR * 0.45)) * smoothstep(15.0, 6.0, vR);

    // Inside the rim is the wall of the funnel. At rest it is dark, which gives the vortex
    // its eye. In the dive it lights up: seen from the side it is a bright spout of
    // streaks, hottest at the tip.
    float wall = (1.0 - rim) * uSpout;
    colour = colour * (body + wall * 6.0)
      + uColorBase * wall * (0.22 + 1.4 * exp(-vR * 9.0));

    // The closing sequence: light wells up from the middle of the eye.
    colour += uColorBase * uGlow * exp(-vR * 1.3) * 1.8;

    gl_FragColor = vec4(colour, uOpacity);
    #include <colorspace_fragment>
  }
`;

// How far the vortex leans toward the camera, in radians: in the hero, beside the spout
// part-way through the dive, and looking almost straight down on it as a galaxy.
const TILT_REST = 0.42;
const TILT_SIDE = 0.36;
const TILT_OVERHEAD = 1.45;
// The vortex shader drops the funnel this far below its own centre.
const VORTEX_DROP = 0.35;
// Depth of the funnel at its tip (radius 0), from the funnel formula in the shaders.
const SPOUT_TIP = -2.7;
// Where the tip of the spout is held on screen in the side view, in world units below the
// middle. The hero's fog starts from the same spot (see Hero.tsx).
const TIP_SCREEN_Y = -0.5;
const CAMERA_Z = 6;
const DISC_OPACITY = 0.9;

function smooth(from: number, to: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t;
}

// World units at z = 0 that a viewport shape (the grid floor) was designed to fit across.
const DESIGN_WIDTH = 9.5;
const MIN_SCALE = 0.42;
// Higher settles faster. 2.4 puts a one-shape morph at about 1.2 seconds.
const MORPH_SPEED = 2.4;
const INTRO_SECONDS = 2.2;
// After a new slot takes over, the field glides to it and then locks on exactly, so it
// scrolls with the page instead of trailing behind it.
const LOCK_SECONDS = 1.3;

function Field({
  count,
  colors,
  reduced,
}: {
  count: number;
  colors: { base: string; accent: string };
  reduced: boolean;
}) {
  const materialRef = useRef<ShaderMaterial>(null);
  const discMaterialRef = useRef<ShaderMaterial>(null);
  const discRef = useRef<Mesh>(null);
  const groupRef = useRef<Group>(null);
  const anchorRef = useRef<Anchor>(AMBIENT);
  const motion = useRef({
    time: 0,
    morph: -1,
    opacity: 0,
    intro: 0,
    x: 0,
    y: 0,
    scale: 1,
    lock: 1,
    lockedTo: null as HTMLElement | null,
    lockedShape: -1,
    outro: 0,
    dive: 0,
    pulse: 0,
    pulseEnergy: 0,
    pointerX: 0,
    pointerY: 0,
    pointerStrength: 0,
    pointerSeen: false,
    swayX: 0,
    swayY: 0,
  });
  const viewport = useThree((state) => state.viewport);
  const invalidate = useThree((state) => state.invalidate);

  const geometry = useMemo(() => {
    const { shapes, seeds } = buildShapes(count);
    const built = new BufferGeometry();
    built.setAttribute("position", new BufferAttribute(shapes[SHAPE.vortex], 3));
    built.setAttribute("aFrame", new BufferAttribute(shapes[SHAPE.frame], 3));
    built.setAttribute("aGrid", new BufferAttribute(shapes[SHAPE.grid], 3));
    built.setAttribute("aNetwork", new BufferAttribute(shapes[SHAPE.network], 3));
    built.setAttribute("aGlobe", new BufferAttribute(shapes[SHAPE.globe], 3));
    built.setAttribute("aEye", new BufferAttribute(shapes[SHAPE.eye], 3));
    built.setAttribute("aSeed", new BufferAttribute(seeds, 3));
    return built;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uIntro: { value: 0 },
      uSize: { value: 2 },
      uScale: { value: 1 },
      uPulse: { value: 0 },
      uTilt: { value: TILT_REST },
      uPixelRatio: { value: 1 },
      uPointer: { value: [0, 0] },
      uPointerStrength: { value: 0 },
      uOpacity: { value: 0 },
      uColorBase: { value: new Color(FALLBACK_COLORS.base) },
      uColorAccent: { value: new Color(FALLBACK_COLORS.accent) },
    }),
    [],
  );

  const discUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTilt: { value: TILT_REST },
      uOpacity: { value: 0 },
      uGlow: { value: 0 },
      uSpout: { value: 0 },
      uColorBase: { value: new Color(FALLBACK_COLORS.base) },
      uColorAccent: { value: new Color(FALLBACK_COLORS.accent) },
    }),
    [],
  );

  useEffect(() => {
    for (const material of [materialRef.current, discMaterialRef.current]) {
      if (!material) continue;
      material.uniforms.uColorBase.value.set(colors.base);
      material.uniforms.uColorAccent.value.set(colors.accent);
    }
    invalidate();
  }, [colors, invalidate]);

  // Track which slot is on screen. The slow interval catches what scroll events miss: a
  // route change, or images loading and pushing sections down.
  useEffect(() => {
    const update = () => {
      anchorRef.current = pickAnchor();
      // With reduced motion the canvas only redraws when asked, so ask whenever the page
      // has moved: the still shape has to stay in its slot.
      if (reduced) invalidate();
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const interval = window.setInterval(update, 400);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.clearInterval(interval);
    };
  }, [reduced, invalidate]);

  useEffect(() => {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      motion.current.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      motion.current.pointerY = -(event.clientY / window.innerHeight) * 2 + 1;
      motion.current.pointerSeen = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  useFrame((state, delta) => {
    const material = materialRef.current;
    const discMaterial = discMaterialRef.current;
    const disc = discRef.current;
    const group = groupRef.current;
    if (!material || !discMaterial || !disc || !group) return;

    const m = motion.current;
    const u = material.uniforms;
    const d = discMaterial.uniforms;
    const viewportScale = Math.min(
      1,
      Math.max(MIN_SCALE, viewport.width / DESIGN_WIDTH),
    );
    u.uPixelRatio.value = state.viewport.dpr;

    // Where the current slot is right now, converted from pixels to world units.
    const anchor = anchorRef.current;
    let targetX = 0;
    let targetY = 0;
    let targetScale = viewportScale;
    const slot =
      anchor.element && !anchor.spec.viewport && anchor.element.isConnected
        ? anchor.element.getBoundingClientRect()
        : null;
    if (slot) {
      const { width, height } = state.size;
      targetX = ((slot.left + slot.width / 2) / width - 0.5) * viewport.width;
      targetY = -((slot.top + slot.height / 2) / height - 0.5) * viewport.height;
      targetScale = Math.min(
        ((slot.width / width) * viewport.width) / (anchor.spec.halfWidth * 2),
        ((slot.height / height) * viewport.height) / (anchor.spec.halfHeight * 2),
      );
    }

    if (reduced) {
      // Still shapes: no intro, no drift, no flight between slots. Each shape simply sits
      // in its slot and moves only because the page under it scrolls.
      group.position.set(targetX, targetY, 0);
      group.scale.setScalar(targetScale);
      u.uScale.value = targetScale;
      u.uMorph.value = anchor.spec.shape;
      u.uOpacity.value = anchor.spec.opacity;
      u.uIntro.value = 1;
      const isSwirl =
        anchor.spec.shape === SHAPE.vortex || anchor.spec.shape === SHAPE.eye;
      disc.visible = isSwirl;
      d.uOpacity.value = DISC_OPACITY;
      const stillTilt = anchor.spec.shape === SHAPE.eye ? TILT_OVERHEAD : TILT_REST;
      u.uTilt.value = stillTilt;
      d.uTilt.value = stillTilt;
      return;
    }

    // The dive out of the hero, in three moves, all read from scroll position so they
    // reverse exactly:
    //   pass   - the vortex swells a little while the headline flies past the camera
    //   side   - the camera drops beside it: the disc rises and the funnel hangs below it
    //            as a bright spout, its tip held at one spot on screen
    //   galaxy - hidden by the hero's fog, the view swaps to straight overhead, streaks
    //            off, so the fog clears on a slow spiral of dots
    // A vortex slot met after the hero (the flagship screen) simply inherits the galaxy.
    const diveTarget = getDive();
    const outroTarget = getOutro();
    const pass = smooth(0, 0.3, m.dive);
    const side = smooth(0.3, 0.66, m.dive);
    const galaxy = smooth(0.84, 0.92, m.dive);
    const isEye = anchor.spec.shape === SHAPE.eye;
    const tilt = isEye
      ? TILT_OVERHEAD
      : lerp(lerp(TILT_REST, TILT_SIDE, side), TILT_OVERHEAD, galaxy);
    if (slot && anchor.spec.shape === SHAPE.vortex) {
      const scale = targetScale * lerp(1 + 0.3 * pass - 0.4 * side, 1.05, galaxy);
      // Where the group must sit for the spout's tip to land on TIP_SCREEN_Y, allowing
      // for the tip being further from the camera than the disc.
      const tipY = Math.cos(tilt) * SPOUT_TIP - VORTEX_DROP;
      const tipZ = Math.sin(tilt) * SPOUT_TIP;
      const sideY = (TIP_SCREEN_Y * (CAMERA_Z - scale * tipZ)) / CAMERA_Z - scale * tipY;
      // Overhead, undo the drop so the galaxy turns about the middle of its slot.
      const overheadY = targetY + scale * VORTEX_DROP;
      targetY = lerp(lerp(targetY, sideY, side), overheadY, galaxy);
      targetScale = scale;
    }
    // The closing eye is far bigger than its slot, so it would spill up the page behind
    // the section above while its own stage is still below the screen. Hold it back until
    // that stage has actually started to rise into view.
    const eyePresence =
      slot && isEye
        ? Math.min(1, Math.max(0, (state.size.height - slot.top) / (state.size.height * 0.6)))
        : 1;
    if (slot && isEye) {
      // The closing eye swells toward the viewer as its middle fills with light.
      targetScale *= 1 + m.outro * m.outro * 1.3;
      targetY += targetScale * VORTEX_DROP;
    }

    // Clamp so a background tab coming back does not fast-forward the animation, while
    // still letting a slow device (down to 10 fps) keep real-time pace.
    const dt = Math.min(delta, 0.1);
    const ease = 1 - Math.exp(-dt * MORPH_SPEED);
    const first = m.morph < 0;

    if (first) {
      m.x = targetX;
      m.y = targetY;
      m.scale = targetScale;
      m.lockedTo = anchor.element;
      m.lockedShape = anchor.spec.shape;
    } else if (
      anchor.element !== m.lockedTo ||
      anchor.spec.shape !== m.lockedShape
    ) {
      // A new slot, or the same slot now asking for a different shape: glide, then lock.
      m.lockedTo = anchor.element;
      m.lockedShape = anchor.spec.shape;
      m.lock = 0;
    }
    m.lock = Math.min(1, m.lock + dt / LOCK_SECONDS);
    const follow = Math.max(ease, m.lock * m.lock * m.lock);
    m.x += (targetX - m.x) * follow;
    m.y += (targetY - m.y) * follow;
    m.scale += (targetScale - m.scale) * follow;

    m.time += dt;
    m.dive += (diveTarget - m.dive) * (1 - Math.exp(-dt * 16));
    m.outro += (outroTarget - m.outro) * (1 - Math.exp(-dt * 16));
    m.morph = first ? anchor.spec.shape : m.morph + (anchor.spec.shape - m.morph) * ease;
    m.opacity += (anchor.spec.opacity * eyePresence - m.opacity) * ease;
    if (takeFieldIntroReplay()) m.intro = 0;
    m.intro = Math.min(1, m.intro + dt / INTRO_SECONDS);
    m.pulseEnergy = Math.max(m.pulseEnergy * Math.exp(-dt * 3), takePulse());
    m.pulse += (m.pulseEnergy - m.pulse) * (1 - Math.exp(-dt * 12));
    m.pointerStrength += ((m.pointerSeen ? 1 : 0) - m.pointerStrength) * ease;
    m.swayX += (m.pointerX - m.swayX) * ease;
    m.swayY += (m.pointerY - m.swayY) * ease;

    group.position.set(m.x, m.y, 0);
    group.scale.setScalar(m.scale);
    group.rotation.y = m.swayX * 0.1;
    group.rotation.x = -m.swayY * 0.06;

    u.uTime.value = m.time;
    u.uMorph.value = m.morph;
    u.uOpacity.value = m.opacity;
    u.uIntro.value = m.intro;
    u.uScale.value = m.scale;
    u.uPulse.value = m.pulse;
    u.uTilt.value = tilt;
    u.uPointerStrength.value = m.pointerStrength;

    // The streak disc belongs to the two vortex shapes only. It fades as the particles
    // leave for another shape, is switched off for the galaxy, runs dimmer for the closing
    // eye, and is skipped entirely once it is gone.
    const asVortex = Math.min(1, Math.max(0, 1 - m.morph * 2)) * (1 - galaxy);
    const asEye =
      Math.min(1, Math.max(0, (m.morph - 4.5) * 2)) * 0.65 * eyePresence;
    const discOpacity = DISC_OPACITY * Math.max(asVortex, asEye) * m.intro;
    disc.visible = discOpacity > 0.002;
    d.uTime.value = m.time;
    d.uTilt.value = tilt;
    d.uOpacity.value = discOpacity;
    d.uSpout.value = asEye > asVortex ? 0 : side;
    d.uGlow.value = asEye > asVortex ? m.outro * m.outro : 0;
    u.uPointer.value[0] = (m.pointerX * viewport.width) / 2;
    u.uPointer.value[1] = (m.pointerY * viewport.height) / 2;
  });

  return (
    <group ref={groupRef}>
      <mesh ref={discRef} frustumCulled={false}>
        {/* Only the grid matters: the vertex shader reads each vertex's uv as (angle, radius). */}
        <planeGeometry args={[1, 1, 256, 96]} />
        <shaderMaterial
          ref={discMaterialRef}
          uniforms={discUniforms}
          vertexShader={discVertexShader}
          fragmentShader={discFragmentShader}
          transparent
          depthWrite={false}
          depthTest={false}
          side={DoubleSide}
          blending={AdditiveBlending}
        />
      </mesh>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={materialRef}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  );
}

export default function MorphScene() {
  const colors = useThemeColors();
  // This module only ever loads in the browser (see GalaxyBackground), so window is safe.
  const [reduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  // Fewer points on phones: less fill work for a weaker GPU and a smaller screen.
  const [count] = useState(() => (window.innerWidth < 768 ? 3600 : 9000));

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 55 }}
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true }}
      frameloop={reduced ? "demand" : "always"}
    >
      <Field count={count} colors={colors} reduced={reduced} />
    </Canvas>
  );
}
