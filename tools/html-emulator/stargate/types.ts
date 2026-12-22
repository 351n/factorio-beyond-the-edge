// Types for the Stargate page only. Erased at runtime; main.js imports them with JSDoc `@import`.

import type { LightOptions } from "../common/types.ts";

/** The construction phase shown, or the finished gate and its remnants. */
export type Phase = "site" | "stage1" | "stage2" | "stage3" | "stage4" | "stage5" | "finished" | "ruin";

/** The finished gate's state. `charging`, `discharging`, `activating`, and `closing` advance on their own. */
export type GateState = "closed" | "frozen" | "charging" | "discharging" | "activating" | "active" | "closing";

/** Track layout through the gate: none, one shared lane, or separate departure and arrival lanes. */
export type Rails = "off" | "single" | "double";

/** The gate's role while linked: one-way out, one-way in, or both ways. */
export type Direction = "sending" | "receiving" | "duplex";

/** Who walks or drives through; sets the crossing sound. */
export type Traveller = "person" | "vehicle";

/** How the veil looks at one moment. */
export interface GateLook {
  /** Overall veil presence from 0 to 1. */
  alpha: number;
  /** Frame of the opening burst while it plays. */
  burst?: number;
  /** Opacity of the active veil layers during the handover from the burst. */
  veilAlpha?: number;
  /** Seconds since the shutdown started. */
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
  /** Set once the view stands for the paired gate, where he arrives. */
  arriving?: boolean;
  /** The glow the shape of the traveller (scripts/transfer.lua), while it crosses. */
  glow?: LightOptions;
  /** The flash as the traveller vanishes or appears. */
  splash?: TravellerSplash | null;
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
  /** When the train body's loop last played (scripts/railway.lua BODY_TICKS). */
  body?: number;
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
  sheets?: Record<string, import("../common/types.ts").SheetMeta & { preview?: { opacity?: number[] } }>;
  veilAlpha?: number[];
}

/** The radial flash at the traveller's body (ground point y plus its lift). */
export interface TravellerSplash {
  y: number;
  scaleX: number;
  scaleY: number;
  frame: number;
}
