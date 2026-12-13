// Draft: the opening burst ("kawoosh", lib/kawoosh.js) on the finished gate, for judging its size,
// timing, and look at the game's scale and camera. Preview only: it has no export path, and its
// layer is not used by the mod yet.
//   node render.mjs stargate-kawoosh    then open out/stargate-kawoosh-preview.html
import { RING, RING_Z } from "../lib/stargate-parts.js";
import { FRAMES, FPS, PRESETS, createKawoosh, kawooshState } from "../lib/kawoosh.js";
import stargate from "./stargate.js";

// Let the centre dip behind the rim before the flat cover and light take over on the rebound.
const VEIL_FADE = [39, 44];
// The veil's plane (lib/stargate-parts.js VEIL_Z) and radius.
const VEIL_Z = RING_Z + 0.35, VEIL_R = RING.inner + 0.05;
const P = { ...PRESETS.vortex };
// Reveal the four real veil layers from the rim inwards. The white crest covers the edge of
// this hole, projected into screen tiles by the same camera as the sprite renderer.
const cot = 1 / Math.tan(stargate.elevation * Math.PI / 180);
const VEIL_IRIS = Array.from({ length: Math.floor(P.tRipple * FPS) + 1 }, (_, f) => {
  const radius = VEIL_R * kawooshState(P, f / FPS).iris;
  return [0, VEIL_Z - RING.cy * cot, radius, radius * cot];
});

export default {
  ...stargate,
  // Taller than the gate, so the canvas reaches the burst's tip about 16 tiles south of the ring.
  height: 12,
  frames: 1,
  loop: FRAMES,
  fps: FPS,
  variants: ["kawoosh"],
  variantColors: { kawoosh: [0.184, 0.824, 1] },
  labels: { variant: "State", idle: "Idle" },
  references: stargate.references.filter((ref) => !ref.model),
  layers: [
    { name: "main-single", tag: "base", variant: "base-single", frames: 1, preview: { building: true } },
    { name: "top", tag: "top", variant: "top", frames: 1, preview: { building: true } },
    // The same cover and glow form the pool at ignition and take over on the rebound.
    ...stargate.layers
      .filter((layer) => /^(cover|glow)-veil-(back|front)$/.test(layer.name))
      .map((layer) => ({ ...layer, preview: { ...layer.preview, variant: "kawoosh", iris: VEIL_IRIS, fadeIn: VEIL_FADE } })),
    { name: "kawoosh", tag: "kawoosh", variant: "kawoosh", frames: FRAMES, webgl: true, halfRes: true,
      preview: { variant: "kawoosh", order: 1003 } },
  ],
  export: null,
  reuseEffects: [],
  sounds: { states: [], cues: [{ variant: "kawoosh", at: 0, file: "repo:stargate/resources/audio/stargate-open.ogg" }] },

  async build() {
    const root = await stargate.build();
    const kawoosh = createKawoosh(P);
    // This is a normal-blended sprite. The renderer's unoccluded flag only skips occluders for
    // glow passes. Otherwise the deck cuts straight across the advancing flare.
    for (const m of [kawoosh.skin, kawoosh.cloud, kawoosh.flashMat, kawoosh.puffMat]) {
      m.userData.tag = "kawoosh";
      m.depthTest = false;
    }
    // An overlay of its own light: it takes and casts no building shadows.
    for (const mesh of [kawoosh.burst, kawoosh.core, kawoosh.lip, kawoosh.flash, kawoosh.puffMesh]) mesh.userData.unshadowed = mesh.userData.noCastShadow = true;
    kawoosh.group.scale.setScalar(VEIL_R);
    kawoosh.group.position.set(0, RING.cy, VEIL_Z);
    kawoosh.group.visible = false;
    root.add(kawoosh.group);
    root.userData.kawoosh = kawoosh;
    return root;
  },

  setVariant(root, name) {
    stargate.setVariant(root, name === "kawoosh" ? null : name);
    root.userData.kawoosh.group.visible = name === "kawoosh";
  },

  animate(root, t) {
    // The veil layers (variants "back" and "front") are drawn by the gate's own animation.
    if (!root.userData.kawoosh.group.visible) return stargate.animate(root, t);
    root.userData.kawoosh.update(kawooshState(P, t * FRAMES / FPS));
  },
};
