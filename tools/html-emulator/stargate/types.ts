// Types for the Stargate page only. Erased at runtime; main.js imports them with JSDoc `@import`.

/** The construction phase shown, or the finished gate and its remnants. */
export type Phase = "site" | "stage1" | "stage2" | "stage3" | "stage4" | "stage5" | "finished" | "ruin";

/** The finished gate's state. `activating` and `closing` advance to `active` and `closed` on their own. */
export type GateState = "closed" | "frozen" | "activating" | "active" | "closing";

/** Track layout through the gate: none, one shared lane, or separate departure and arrival lanes. */
export type Rails = "off" | "single" | "double";

/** Who walks or drives through; sets the crossing sound. */
export type Traveller = "person" | "vehicle";

/** How the veil looks at one moment. */
export interface GateLook {
  /** Overall veil presence from 0 to 1. */
  alpha: number;
  /** Frame of the opening burst while it plays. */
  burst?: number;
  /** Hole cut from the forming veil: centre and radii in tiles. */
  iris?: readonly [x: number, y: number, rx: number, ry: number] | undefined;
  /** Opacity of the active veil layers during the handover from the burst. */
  veilAlpha?: number;
  /** Seconds since the shutdown started. */
  closing?: number;
}

/** A walk through the gate, started at `at` (game seconds). */
export interface Transfer {
  at: number;
  departed?: boolean;
  arrived?: boolean;
}

/** Where the traveller is and what the status line says. */
export interface TransferPose {
  y: number;
  alpha: number;
  walk: number;
  /** Set while he runs out of the paired gate, facing the camera; otherwise he faces the gate. */
  south?: boolean;
  passage?: number;
  label: string;
}

/** A train through a station gate. Per carriage index: when its departing splash started, when it
 * was sent (wholly behind the veil), and when its arriving splash started. */
export interface Train {
  at: number;
  only: "in" | "out";
  gone: number[];
  flash: number[];
  come: number[];
  /** Tiles driven since the start; held at the station while the gate is closed. */
  travel: number;
  last: number;
}

/** One carriage stand-in on lane `x`, from `front` to `rear` (y, tiles). */
export interface Carriage {
  x: number;
  front: number;
  rear: number;
  loco: boolean;
  out?: boolean;
}

/** The opening burst's metadata from kawoosh.json, or render.mjs output with ?kawoosh=local. */
export interface BurstJson {
  fps: number;
  sheet?: import("../common/types.ts").SheetMeta;
  sheets?: Record<string, import("../common/types.ts").SheetMeta & { preview?: BurstPreview }>;
  fadeIn?: [number, number];
  iris?: ([number, number, number, number] | null)[];
}

/** The veil handover data stored with the burst. */
export interface BurstPreview {
  fadeIn: [number, number];
  iris: ([number, number, number, number] | null)[];
}
