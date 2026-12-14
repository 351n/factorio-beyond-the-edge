// The Stargate's opening burst ("kawoosh"): the event horizon surges out through a bank of
// mist, holds for a moment, and pulls back into the gate as a sheet of foaming water.
// Shared by the kawoosh sandbox (tools/sprites/kawoosh-sandbox.html), where the shape, timing, and
// look are tuned live, and by the sprite model models/stargate-kawoosh.js.
//
// Units: the gate's inner radius is 1. The burst grows along +Z from the gate plane at z = 0.
// Parameters are a plain object (see PRESETS); the meshes read it on every update, so changing a
// value takes effect on the next frame.
import * as THREE from "three";
import { veilValue } from "./stargate-parts.js";

// One activation, from the first ripple to the rebound, spans one active veil loop.
export const FRAMES = 48, FPS = 15;

// Timing in seconds, shape in gate radii. "vortex" is the tuned look; "series" is a rounder,
// shorter cylinder after the TV series.
export const PRESETS = {
  vortex: {
    tRipple: 0.4, tBurst: 0.65, tHold: 0.45, tRetract: 1.0, tFade: 0.6, burstEase: 3,
    length: 2.7, baseR: 1.0, neckPos: 0.28, neckR: 0.86, headPos: 0.55, headR: 0.95, capStart: 0.3, capFlat: 3,
    lipSize: 0, droop: 0, recoil: 0.4,
    arms: 3, armDepth: 0.07, twist: 0.15, spin: 0,
    foldAmp: 0, foldCount: 5, noiseAmp: 0.05, noiseScale: 3, noiseFlow: 0.5, swell: 0.065, opacity: 0.1,
    water: 0.3, thickness: 1.2, roughness: 0.4, tintDepth: 3, gloss: 0.2,
    puffs: 235, puffSize: 0.33, steam: 0.78, puffFlow: 0.45, froth: 0.72,
    cloud: 1.3, cover: 0.8, cloudScale: 2.6, cloudFlow: 1.2, coreScale: 0.97, glow: 0.45,
  },
  series: {
    tRipple: 0.45, tBurst: 0.5, tHold: 0.55, tRetract: 0.9, tFade: 0.3, burstEase: 2.5,
    length: 1.9, baseR: 0.92, neckPos: 0.12, neckR: 0.82, headPos: 0.45, headR: 0.8, capStart: 0.7, capFlat: 2,
    lipSize: 0, droop: 0.35, recoil: 0.28,
    arms: 0, armDepth: 0, twist: 0, spin: 0,
    foldAmp: 0.02, foldCount: 3, noiseAmp: 0.1, noiseScale: 4, noiseFlow: 0.6, swell: 0.045, opacity: 0.92,
    water: 0.9, thickness: 1.2, roughness: 0.08, tintDepth: 1.6, gloss: 1,
    puffs: 160, puffSize: 0.32, steam: 0.55, puffFlow: 0.45, froth: 1,
    cloud: 0.6, cover: 0.5, cloudScale: 2.4, cloudFlow: 0.35, coreScale: 0.84, glow: 0.35,
  },
};

// --- 3D gradient noise (Perlin) for the foam lumps ---
const perm = new Uint8Array(512);
{ const p = [...Array(256).keys()]; let s = 1234567;
  for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; }
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const grad = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
function noise(x, y, z) {
  const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
  x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
  const u = fade(x), v = fade(y), w = fade(z), L = (a, b, t) => a + t * (b - a);
  const A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z, B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;
  return L(L(L(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u), L(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u), v),
           L(L(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u), L(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u), v), w);
}
// Billowing foam: absolute-value octaves give rounded lumps with creases between them.
const foam = (x, y, z) => 1 - Math.abs(noise(x, y, z)) * 1.6 + (0.5 - Math.abs(noise(x * 2.1, y * 2.1, z * 2.1))) * 0.5;

export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

// Seconds from the first ripple until the burst has faded back into the flat surface.
export function kawooshDuration(P) { return P.tRipple + P.tBurst + P.tHold + P.tRetract + P.tFade; }

/**
 * The burst's state `t` seconds after the gate starts forming: `phase`, `ext` its length (0 to 1),
 * `pull` its progress through retraction, `dome` how round it has become, `bend` the signed depth
 * of the returning pool in gate radii, and `frame` its position on the sprite timeline.
 */
export function kawooshState(P, t) {
  const a = P.tRipple, b = a + P.tBurst, c = b + P.tHold, d = c + P.tRetract, e = d + P.tFade;
  // The centre ignites while the rim is still filling. Carry the light out on the leading face.
  const fill = a > 0 ? Math.min(1, t / a) : 1;
  const iris = t <= a ? 1 - .82 * fill : null; // radius of the hole in the forming mist
  const flash = smooth(.14, .92, fill) * (1 - smooth(a, a + .22, t));
  let phase, ext = 0, dome = 0, bend = 0, alpha = 1, settle = 0;
  if (t < a) phase = "ripple";
  else if (t < b) { phase = "burst"; const k = (t - a) / P.tBurst; ext = 1 - Math.pow(1 - k, P.burstEase); }
  else if (t < c) { phase = "hold"; ext = 1; }
  else if (t < d) {
    phase = "retract";
    const k = (t - c) / P.tRetract;
    // Meet the returning pool at its inward velocity, without stopping at the gate plane.
    // Limit the end slope so even a short sandbox fade gives a monotone pull-back.
    const slope = P.tFade > 0 ? Math.min(3, 2 * Math.PI * P.recoil * P.tRetract / (P.length * P.tFade)) : 0;
    ext = 1 - k * k * (1 + (2 - slope) * (1 - k));
    dome = smooth(.2, 1, k);
    settle = .45 * smooth(.55, 1, k);
  } else if (t < e) {
    phase = "recoil";
    const k = (t - d) / P.tFade;
    // One damped cycle: bow behind the gate, rebound a little, then land flat at rest.
    bend = -P.recoil * Math.sin(2 * Math.PI * k) * (1 - k);
    dome = 1;
    settle = .45 + .55 * smooth(0, 1, k);
    alpha = 1 - smooth(.7, 1, k);
  } else { phase = "settled"; settle = 1; alpha = 0; }
  const spinT = Math.min(Math.max(t - b, 0), P.tHold);
  // Integrate a reversal of the current, rather than flipping the sign of absolute time. A
  // particle slows at the start of the pull and retraces its path even when scrubbing backwards.
  const pull = Math.min(1, Math.max(0, (t - c) / P.tRetract));
  const flow = t - P.tRetract * pull * pull - 2 * Math.max(0, t - d);
  const frame = Math.round(t * FPS);
  return { phase, ext, dome, bend, alpha, fill, iris, flash, t, spinT, settle, flow, pull, frame };
}

// Only the moving wave crests belong on the burst. The baked opening texture also contains an
// opaque cover. Sample the same wave field as drawVeil instead, before cover or light is applied.
// Keep the 48 small masks for the live sandbox, which can revisit a frame many times per second.
function veilWaves() {
  const size = 160, frames = [];
  const map = new THREE.DataTexture(null, size, size, THREE.RedFormat);
  map.minFilter = map.magFilter = THREE.LinearFilter;
  function paint(frame) {
    const f = (frame % FRAMES + FRAMES) % FRAMES;
    if (!frames[f]) {
      const data = new Uint8Array(size * size);
      for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
        // DataTexture starts at the bottom, while drawVeil paints its canvas from the top.
        const x = (i + 0.5) * 2 / size - 1, y = 1 - (j + 0.5) * 2 / size;
        data[j * size + i] = 255 * Math.min(1, veilValue(x, y, f / FRAMES) / 1.2);
      }
      frames[f] = data;
    }
    if (map.image.data === frames[f]) return;
    map.image.data = frames[f];
    map.needsUpdate = true;
  }
  return { map, paint };
}

// Radius of the burst at fraction u (0 at the gate, 1 at the front) before noise.
function profile(P, u, dome) {
  let r = mix(P.baseR, P.neckR, smooth(0, P.neckPos, u));
  r = mix(r, P.headR, smooth(P.neckPos, P.headPos, u));
  const c = Math.min(1, Math.max(0, (u - P.capStart) / (1 - P.capStart)));
  r *= Math.pow(Math.max(0, 1 - Math.pow(c, P.capFlat)), 1 / P.capFlat);
  const domeR = Math.sqrt(Math.max(0, 1 - u * u)) * P.baseR; // a retracting burst settles into a dome
  return mix(r, domeR, dome);
}

const NOISE_GLSL = `
  vec4 perm(vec4 x){ return mod(((x * 34.) + 1.) * x, 289.); }
  float noise(vec3 p){ vec3 a = floor(p); vec3 d = p - a; d = d * d * (3. - 2. * d);
    vec4 b = a.xxyy + vec4(0., 1., 0., 1.); vec4 k1 = perm(b.xyxy); vec4 k2 = perm(k1.xyxy + b.zzww);
    vec4 c = k2 + a.zzzz; vec4 k3 = perm(c); vec4 k4 = perm(c + 1.);
    vec4 o1 = fract(k3 / 41.), o2 = fract(k4 / 41.); vec4 o3 = o2 * d.z + o1 * (1. - d.z);
    vec2 o4 = o3.yw * d.x + o3.xz * (1. - d.x); return o4.y * d.y + o4.x * (1. - d.y); }
  float fbm(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`;

/**
 * Builds the burst: a water skin (glass-like physical material) over a smaller mist core (glowing
 * noise), and an optional rolled lip around the rim. `update(state)` reshapes it for a state from
 * kawooshState(). `rings` and `segs` set the lathe grid's resolution.
 */
export function createKawoosh(P, { rings = 140, segs = 112 } = {}) {
  const group = new THREE.Group();
  const waves = veilWaves();
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array((rings + 1) * (segs + 1) * 3);
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  { const idx = [];
    for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) {
      const a = i * (segs + 1) + j, b = a + segs + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    geo.setIndex(idx); }

  // The skin is drawn from both sides, so looking into the gate shows the burst's far wall, and
  // writes no depth, so the mist drawn after it shows through. `gloss` sets how wet it looks.
  const skin = new THREE.MeshPhysicalMaterial({
    color: 0x9fbbe6, metalness: 0, roughness: 0.08, ior: 1.33, transmission: 0.9, thickness: 1.2,
    attenuationColor: new THREE.Color(0x2f6fe0), attenuationDistance: 1.6, clearcoat: 1, clearcoatRoughness: 0.04,
    specularIntensity: 1, envMapIntensity: 1.6, transparent: true, side: THREE.DoubleSide, depthWrite: false,
  });
  // Foam core, after the film: a cloud of blue-white spray. Smooth 3D noise makes soft billows
  // (`cloudScale` their size, `cover` how much they fill). Each billow is self-shadowed by
  // sampling the noise a little toward the light (above and slightly south), so crowns are bright
  // and the parts beneath them blue-grey. Density follows how squarely the surface faces the
  // camera, as a volume's depth would: dense in the middle, thinning to see-through at the edges.
  // No surface bumps: lit bumps read as rock, snow, or ice at sprite size.
  const cloud = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide, clipping: true,
    uniforms: {
      time: { value: 0 }, current: { value: 0 }, reach: { value: 0 }, density: { value: 0.6 }, scale: { value: 2.4 },
      glow: { value: 0.35 }, cover: { value: 0.5 }, alpha: { value: 1 }, fray: { value: 0 }, settle: { value: 0 },
      veilMap: { value: waves.map }, coreScale: { value: 1 }, iris: { value: -1 },
    },
    // The clipping chunks let a model cut the core with material.clippingPlanes, like built-in materials.
    vertexShader: `#include <clipping_planes_pars_vertex>
      varying vec3 vPos, vNo, vN, vV; uniform float coreScale;
      void main(){ vPos = position; vNo = normal;
        // The mist tapers inside the water skin, but both meet the same circle at z = 0.
        vec3 inner = position;
        inner.xy *= mix(1., coreScale, smoothstep(0., .4, position.z));
        vec4 mvPosition = modelViewMatrix * vec4(inner, 1.);
        vN = normalize(normalMatrix * normal); vV = normalize(-mvPosition.xyz); gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader: `#include <clipping_planes_pars_fragment>
      varying vec3 vPos, vNo, vN, vV;
      uniform float time, current, reach, density, scale, glow, cover, alpha, fray, settle, iris;
      uniform sampler2D veilMap;${NOISE_GLSL}
      void main(){
        #include <clipping_planes_fragment>
        if (length(vPos.xy) < iris) discard;
        float facing = abs(dot(normalize(vN), normalize(vV)));
        vec3 p = vPos * scale + vec3(0., time * .35, -current);
        // Unroll the pool over the shoulders and nose. A plain xy projection would repeat the
        // same strip down each side. The bend and refraction vanish as the dome flattens.
        vec2 water = vec2(vPos.x, (vPos.y + .6 * reach - 1.2 * vPos.z) / (1. + .6 * reach));
        // Keep the crests on the bending sheet. They crowd towards the hollow, then spread
        // back out on the rebound. At rest these are the flat veil's exact coordinates.
        float pool = smoothstep(.24, .48, settle);
        water = mix(water, vPos.xy * (1. - .65 * vPos.z), pool);
        // Register the receding highlights with the real pool as its light takes over. Otherwise
        // both sets of crests show on the rebound. The camera projects z down by tan(50°).
        vec2 projected = vPos.xy - vec2(0., 1.192 * vPos.z);
        water = mix(water, projected, smoothstep(.48, .65, settle));
        vec2 bend = vec2(noise(p), noise(p + 8.3)) - .5;
        vec2 chop = vec2(noise(p * 3.1), noise(p * 3.1 + 4.7)) - .5;
        water += (bend * .17 + chop * .065) * (1. - smoothstep(0., .6, settle));
        float crest = smoothstep(.44, .97, texture2D(veilMap, water * .5 + .5).r);
        vec3 L = normalize(vec3(-.65, 1., .35));
        float n = fbm(p);
        float billow = smoothstep(.55 - cover * .35, .8 - cover * .2, n);
        // self-shadow: denser noise toward the light means this point sits under a billow
        float occl = fbm(p + L * .35);
        float lit = clamp(.72 + (n - occl) * 2.6 + (billow - .5) * .3, 0., 1.);
        // The lathe's winding points inward. Light its outside, from the upper left.
        float body = clamp(dot(-normalize(vNo), L) * .5 + .55, 0., 1.);
        lit *= mix(.4, 1.08, body);
        vec3 shadow = vec3(.14, .33, .56), foam = vec3(.51, .72, .93);
        vec3 col = mix(shadow, foam, smoothstep(.12, .9, lit)) * (.92 + glow * .2);
        // thin spray at the edges takes the blue of the light passing through it
        col = mix(col, vec3(.62, .78, 1.), pow(1. - facing, 1.5) * .4);
        float depth = clamp(vPos.z * 2.5, -1., 1.) * pool;
        // The active veil adds light on top of its cover. This sheet blends normally, so carry
        // that cyan light in the water itself until the two active layers take over.
        col = mix(col, vec3(.085, .55, .86), smoothstep(.12, .52, settle));
        col *= 1. + .05 * depth;
        col = mix(col, mix(vec3(.62, .96, 1.), vec3(.39, 1., 1.), pool), crest * mix(.7 + .3 * n, 1., pool));
        // Fine spray follows the current instead of remaining pinned in object space.
        float speck = smoothstep(.73, .93, noise(vPos * scale * 11. + vec3(0., time, -current * 4.)));
        speck *= smoothstep(.26, .68, n + crest * .25) * (1. - smoothstep(.12, .54, settle));
        col = mix(col, vec3(.97, .99, 1.), speck);
        float a = density * mix(.38, .62, billow) * smoothstep(0., .65, facing);
        a = min(.96, a + .28 * crest + speck * .4);
        // The sprite model sets the final coverage after all the wisps have been drawn.
        a = mix(a, .5 + .5 * smoothstep(-.8, .8, projected.y), pool);
        // The leading spray tears apart first. Keep the base attached to the opening.
        float tear = fray * smoothstep(0., .6, vPos.z / max(.01, reach));
        a *= smoothstep(tear * .62, tear * .62 + .15, n + .1);
        // Keep the mist attached even at grazing angles. The depth belongs to the projected
        // opening, not the height of a point on the column, which moves during the pull.
        float seal = smoothstep(.12, .60, reach) * (1. - smoothstep(.07, .46, vPos.z));
        a = mix(a, .5 + .5 * smoothstep(-.8, .8, projected.y), seal);
        gl_FragColor = vec4(col, a * alpha); }`,
  });
  // Billows: soft lit spheres scattered over the burst's surface give the cloud its volume, which a
  // texture on one smooth surface cannot. Each is lit from above and slightly south with wrapped
  // light (bright crown, blue-grey underside), carries fine noise, and fades to see-through at its
  // outline, so overlapping billows merge like a cumulus. `puffs` sets how many are shown,
  // `puffSize` their size relative to the local radius.
  const PUFF_MAX = 600;
  const puffSeed = []; { let r = 987654321; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < PUFF_MAX; i++) puffSeed.push({ u: Math.pow(rnd(), 0.8), th: rnd() * Math.PI * 2, size: 0.6 + rnd() * 0.6, depth: rnd(), phase: rnd() * Math.PI * 2 }); }
  // Each billow is a camera-facing soft sprite (as game smoke is), so it has no hard outline: a
  // round fade broken into wisps by noise, shaded as if it were a sphere lit from above.
  // No depth test: each sprite is a flat card, so any surface it crossed in depth cut it with a
  // straight edge (showing as stripes); the steam simply lies over the burst.
  const puffMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, clipping: true,
    uniforms: {
      alpha: { value: 1 }, glow: { value: 0.35 }, steamAlpha: { value: 0.6 }, time: { value: 0 },
      froth: { value: 0 }, lightView: { value: new THREE.Vector3(0, 1, 0) }, iris: { value: -1 },
    },
    vertexShader: `#include <clipping_planes_pars_vertex>
      attribute vec2 puff;
      varying vec2 vUv, vPuff, vGate;
      void main(){ vUv = uv; vPuff = puff; vec4 c = instanceMatrix * vec4(0., 0., 0., 1.);
        float size = length(instanceMatrix[0].xyz);
        vec4 mvPosition = modelViewMatrix * c;
        float k = length((modelViewMatrix * vec4(1., 0., 0., 0.)).xyz);
        mvPosition.xy += position.xy * size * k;
        // Project each billboard back onto the gate plane for the moving iris mask.
        vGate = c.xy + position.xy * size / vec2(1., max(.01, length(modelViewMatrix[1].xy) / k));
        gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader: `#include <clipping_planes_pars_fragment>
      varying vec2 vUv, vPuff, vGate; uniform float alpha, glow, steamAlpha, time, froth, iris; uniform vec3 lightView;${NOISE_GLSL}
      void main(){
        #include <clipping_planes_fragment>
        vec2 q = vUv * 2. - 1.; float r2 = dot(q, q);
        if (r2 > 1.) discard;
        vec3 N = vec3(q, sqrt(1. - r2));
        // Anchor detail to the moving puff, not its world position or draw order.
        float seed = vPuff.x;
        vec3 p = vec3(q * 2.4, time) + seed * vec3(7., 13., 3.);
        float n = fbm(p);
        float grain = noise(vec3(p.xy * 9., p.z * 1.8));
        float lit = dot(N, normalize(lightView)) * .5 + .5 + (n - .5) * 1.35;
        vec3 shade = vec3(.33, .51, .71), steam = vec3(.96, .98, 1.);
        vec3 col = mix(shade, steam, smoothstep(.45, 1., lit)) * (.92 + glow * .15);
        float cloud = smoothstep(.28, .74, n + .12 * (grain - .5));
        float a = .11 + .83 * cloud;
        if (froth > 0.) {
          // Broken arcs on the crests of the billows. The finer grain lights only part of each
          // bubble and breaks away as droplets. Full outlines looked like cracks in glass.
          vec2 warp = vec2(n, noise(p + 3.2)) - .5;
          float film = noise(vec3(p.xy * 3.5 + warp * 1.6, p.z));
          float arc = 1. - smoothstep(.015, .14, abs(film - .63));
          float spray = smoothstep(.67, .94, grain);
          float white = (arc * smoothstep(.25, .75, grain) + spray) * smoothstep(.27, .66, n);
          vec3 water = mix(vec3(.25, .48, .69), vec3(.64, .85, .96), cloud);
          col = mix(col, mix(water, vec3(.97, 1., 1.), min(1., white * 1.7)), froth);
          a = mix(a, .27 * cloud + 1.85 * white, froth);
        }
        a *= pow(1. - r2, 1.2) * vPuff.y;
        if (iris >= 0.) {
          float r = length(vGate);
          a *= smoothstep(iris - .03, iris + .03, r) * (1. - smoothstep(.91, 1., r));
        }
        gl_FragColor = vec4(col, clamp(a * steamAlpha, 0., 1.) * alpha); }`,
  });
  const puffMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), puffMat, PUFF_MAX);
  const puffData = new THREE.InstancedBufferAttribute(new Float32Array(2 * PUFF_MAX), 2);
  puffMesh.geometry.setAttribute("puff", puffData);
  puffMesh.renderOrder = 4; puffMesh.frustumCulled = false;
  const puffM = new THREE.Matrix4(), puffV = new THREE.Vector3(), puffQ = new THREE.Quaternion(), puffS = new THREE.Vector3();
  const core = new THREE.Mesh(geo, cloud); core.renderOrder = 3;
  const burst = new THREE.Mesh(geo, skin); burst.renderOrder = 2;
  const lipGeo = new THREE.TorusGeometry(1, 1, 20, 96);
  const lipBase = Float32Array.from(lipGeo.attributes.position.array);
  const lip = new THREE.Mesh(lipGeo, skin);
  // The white crest and flare ride above the same water and steam that lift off at launch.
  const flashMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { veilMap: { value: waves.map }, fill: { value: 0 }, flash: { value: 0 }, iris: { value: -1 } },
    vertexShader: `varying vec2 p;
      void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec2 p; uniform sampler2D veilMap; uniform float fill, flash, iris;
      void main(){
        float r = length(p);
        float wave = texture2D(veilMap, p * .5 + .5).r;
        float front = abs(r + .045 * (wave - .45) - iris);
        // A broad white crest falls through cyan into a soft blue halo on either side.
        float lip = 1. - smoothstep(.05, .186, front);
        float halo = exp(-front * front / (.20 * .20)) * (1. - smoothstep(.24, .40, front));
        vec3 ring = mix(vec3(.15, .63, 1.), vec3(.60, .92, 1.), halo);
        ring = mix(ring, vec3(1.), lip);
        float radius = .08 + .58 * fill * fill;
        float d = r / radius;
        float light = flash * exp(-d * d * .85) * (1. + .52 * wave) * (1. - smoothstep(.42, .82, r));
        vec3 flare = mix(vec3(.31, .87, 1.), vec3(.99, 1., 1.), 1. - smoothstep(.42, 1.48, d));
        float a = max(mix(.73 * halo, 1., lip), min(1., 1.65 * light));
        gl_FragColor = vec4(mix(ring, flare, min(1., 1.9 * light)), a * (1. - smoothstep(.975, 1., r)));
      }`,
  });
  const flash = new THREE.Mesh(new THREE.CircleGeometry(1, 96), flashMat); flash.renderOrder = 5;
  group.add(burst, core, lip, flash, puffMesh);

  function update(s) {
    waves.paint(s.frame);
    const L = P.length * s.ext, flow = s.flow * P.noiseFlow;
    // Start with a flattened dome. Its billows ride out with the advancing wall instead of
    // replacing the open veil with a different material on the first frame of the burst.
    const launch = s.pull === 0 ? 1 - smooth(0, 1.5, L) : 0;
    const shape = s.dome + launch;
    const relief = Math.min(1, L * 2) * (1 - s.settle);
    // On the dome, u³ = (1 - radius²)^(3/2). It keeps the rim fixed with a flat tangent
    // and lets the centre pass through z = 0. Carry the last foam on the same surface.
    const bowl = smooth(.83, 1, s.pull);
    const surfaceZ = u => L * mix(u, u ** 3, bowl) + s.bend * u ** 3;
    for (let i = 0; i <= rings; i++) {
      const u = i / rings, z = surfaceZ(u), free = smooth(0, .16, u);
      let r = profile(P, u, shape);
      // folds: stacked rings travelling outward, strongest on the head
      r *= 1 + P.foldAmp * Math.sin(u * P.foldCount * Math.PI * 2 - s.t * 4) * smooth(P.neckPos, P.headPos, u);
      const droopY = -P.droop * u * u * L * 0.5;
      for (let j = 0; j <= segs; j++) {
        const th = (j / segs) * Math.PI * 2, cx = Math.cos(th), cy = Math.sin(th);
        // vortex: the surface pattern turns with distance from the gate (twist) and while held (spin)
        const sw = th + u * P.twist * Math.PI * 2 - s.spinT * P.spin, sx = Math.cos(sw), sy = Math.sin(sw);
        const grooves = 1 - free * relief * P.armDepth * (0.5 + 0.5 * Math.cos(P.arms * sw)) * (1 - smooth(0.85, 1, u));
        const rr = r * grooves;
        // noise sampled in the swirled frame at the surface point, so lumps follow the spiral and
        // stay continuous across the front tip
        const n = foam(sx * rr * P.noiseScale, sy * rr * P.noiseScale + flow, u * P.noiseScale * 1.7 - flow * 0.5);
        const capN = smooth(P.capStart, 1, u); // on the front cap, push lumps forward as well as out
        // Broad travelling swells roll over the head between the finer folds. Sample in x and y,
        // not the angle, so all vertices at the tip still coincide. Pin the base to the ring.
        const swell = noise(cx * rr * 1.8, cy * rr * 1.8 + s.t * .65, u * 3.5 - s.flow * 2.4);
        const d = (P.noiseAmp * n + P.swell * swell * 2) * relief * free;
        const k = (i * (segs + 1) + j) * 3;
        pos[k] = cx * (rr + d * (1 - capN)); pos[k + 1] = cy * (rr + d * (1 - capN)) + droopY; pos[k + 2] = z + d * capN;
      }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    // the first and last segment share a position but not triangles; average them to hide the seam
    const nr = geo.attributes.normal.array;
    for (let i = 0; i <= rings; i++) {
      const a = i * (segs + 1) * 3, b = a + segs * 3;
      for (let c = 0; c < 3; c++) nr[a + c] = nr[b + c] = (nr[a + c] + nr[b + c]) / 2;
    }
    // Every vertex of the last ring sits on the tip, so its fan of triangles gave each a different
    // normal and the tip showed lines radiating from its centre. Give the tip ring one shared normal,
    // the average of the ring before it, so the tip shades smoothly.
    { const tip = rings * (segs + 1) * 3, prev = (rings - 1) * (segs + 1) * 3; let x = 0, y = 0, z = 0;
      for (let j = 0; j <= segs; j++) { x += nr[prev + j * 3]; y += nr[prev + j * 3 + 1]; z += nr[prev + j * 3 + 2]; }
      const l = Math.hypot(x, y, z) || 1;
      for (let j = 0; j <= segs; j++) { nr[tip + j * 3] = x / l; nr[tip + j * 3 + 1] = y / l; nr[tip + j * 3 + 2] = z / l; } }
    burst.visible = L > 0.005 || s.phase === "recoil";
    core.visible = burst.visible || s.iris !== null;
    const coreScale = mix(P.coreScale, 1, s.dome);
    cloud.uniforms.coreScale.value = coreScale;
    core.scale.z = 0.5 + coreScale * 0.5;
    // rolled lip around the rim, curling back behind the gate plane
    const lp = lipGeo.attributes.position.array, ls = P.lipSize * Math.min(1, s.ext * 1.5) * (1 - s.dome);
    for (let k = 0; k < lp.length; k += 3) {
      const x = lipBase[k], y = lipBase[k + 1], zz = lipBase[k + 2], th = Math.atan2(y, x);
      const tx = x - Math.cos(th), ty = y - Math.sin(th);
      const tube = ls * (1 + foam(Math.cos(th) * 4, Math.sin(th) * 4 + flow, zz * 3) * 0.35);
      lp[k] = Math.cos(th) * (1.02 + tube * 0.6) + tx * tube; lp[k + 1] = Math.sin(th) * (1.02 + tube * 0.6) + ty * tube; lp[k + 2] = zz * tube * 1.3 + tube * 0.4;
    }
    lipGeo.attributes.position.needsUpdate = true; lipGeo.computeVertexNormals();
    lip.visible = ls > 0.005;
    flashMat.uniforms.fill.value = s.fill;
    flashMat.uniforms.flash.value = s.flash;
    flashMat.uniforms.iris.value = cloud.uniforms.iris.value = puffMat.uniforms.iris.value = s.iris ?? -1;
    flash.position.z = L;
    flash.visible = s.phase === "ripple" || s.flash > .01;
    skin.opacity = P.opacity * s.alpha * (1 - s.settle);
    Object.assign(skin, {
      transmission: P.water, thickness: P.thickness, roughness: P.roughness, attenuationDistance: P.tintDepth,
      clearcoat: P.gloss, specularIntensity: P.gloss, envMapIntensity: 0.4 + 1.2 * P.gloss,
    });
    // place the billows on the surface, sorted back to front for the Factorio camera (from the
    // south and above), as see-through instances are drawn in order
    const count = Math.min(PUFF_MAX, Math.round(P.puffs));
    const placed = [];
    // At reversal the outer droplets run ahead briefly. They catch the collapsing dome at
    // different times instead of leaving a stationary ring of steam outside the gate.
    const wet = smooth(.08, .78, s.pull);
    const lag = .35 * Math.sin(Math.PI * s.pull) * s.pull;
    for (let i = 0; i < count && core.visible; i++) {
      // The steam streams: each billow rides out from the gate to the front and is reborn at the
      // gate, swelling as it goes and shrinking away at the front, so the surface keeps churning
      // like the veil does. Each also sways around the column and breathes in and out.
      const q = puffSeed[i], travel = q.u + s.flow * P.puffFlow * (0.7 + 0.6 * q.depth);
      const u = travel - Math.floor(travel);
      const life = smooth(0, 0.14, u) * (1 - smooth(0.91, 1, u));
      const r = profile(P, u, shape);
      if (r < 0.04 || life < 0.02) continue;
      const th = q.th + 0.15 * Math.sin(s.t * (1 + q.depth) + q.phase), breathe = 1 + 0.08 * Math.sin(s.t * 3.1 + q.phase * 1.7);
      const spray = lag * q.depth ** 2;
      const rr = r * (.62 + .39 * q.depth) * breathe * (1 - .1 * s.dome - .2 * s.settle) + .28 * spray;
      const size = P.puffSize * q.size * Math.max(r, .6) * Math.min(1, L + shape) * breathe * (1 - .14 * s.dome - .22 * s.settle);
      // The same spray covers a smaller area as it returns. Let the inner billows drain first
      // instead of stacking all of them into a white disc on top of the veil.
      // The compressed spray would turn into a uniform white sheet. Leave the outer
      // clusters bright and thin out the inner ones until the wall spreads out.
      const strength = life * (.42 + .68 * q.depth) * (1 - s.dome * (.62 - .45 * q.depth)) * mix(1, .15 + .95 * q.depth ** 2, launch);
      placed.push([Math.cos(th) * rr, Math.sin(th) * rr, surfaceZ(u) + u * spray * .85, size, q.phase, strength]);
    }
    // The gate model's camera is 50 degrees above the ground.
    placed.sort((a, b) => (a[1] - b[1]) * .766 + (a[2] - b[2]) * .643);
    placed.forEach(([x, y, z, size, seed, strength], i) => {
      puffMesh.setMatrixAt(i, puffM.compose(puffV.set(x, y, z), puffQ, puffS.setScalar(size)));
      puffData.setXY(i, seed, strength);
    });
    puffData.needsUpdate = true;
    puffMesh.count = placed.length; puffMesh.instanceMatrix.needsUpdate = true;
    puffMesh.visible = placed.length > 0;
    puffMesh.onBeforeRender = (r, sc, cam) => { puffMat.uniforms.lightView.value.set(-.65, 1, .35).transformDirection(puffMesh.matrixWorld).transformDirection(cam.matrixWorldInverse); };
    puffMat.uniforms.steamAlpha.value = P.steam; puffMat.uniforms.time.value = s.t * 0.9;
    puffMat.uniforms.froth.value = wet * P.froth;
    puffMat.uniforms.alpha.value = s.alpha * (1 - .3 * wet) * (1 - smooth(.08, .6, s.settle));
    puffMat.uniforms.glow.value = P.glow;
    const cu = cloud.uniforms;
    cu.time.value = s.t; cu.current.value = s.flow * P.cloudFlow; cu.reach.value = L;
    cu.density.value = P.cloud; cu.scale.value = P.cloudScale; cu.glow.value = P.glow; cu.cover.value = P.cover;
    // Leave the depth of the settled pool to the gate's actual translucent cover and light.
    cu.alpha.value = s.alpha * (1 - smooth(.69, 1, s.settle));
    cu.fray.value = .7 * s.dome * (1 - s.settle); cu.settle.value = s.settle;
  }

  return { group, burst, core, lip, flash, puffMesh, skin, cloud, flashMat, puffMat, update, veilMap: waves.map };
}
