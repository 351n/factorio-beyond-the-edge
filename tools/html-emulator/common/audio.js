// Sound through the Web Audio API: decoded once, mixed through one master gain. Sound is on by
// default. Browsers keep audio suspended until the first click or key press on the page, so the
// context resumes then; sounds asked for before that are skipped. Sounds follow the game clock:
// Pause suspends them and the Speed slider changes their playback rate (and so their pitch), so
// they stay in step with the picture.
/** @import { SoundEvent, SoundHandle } from "./types.ts" */
import { REPO, params, request } from "./assets.js";

const VOLUME_KEY = "bte-emulator-volume";

export class SoundBank {
  /** @type {AudioContext} */
  #context = new AudioContext();
  /** @type {GainNode} */
  #master;
  /** @type {string} */
  #dir;
  /** @type {Map<string, Promise<AudioBuffer | null>>} */
  #buffers = new Map();
  /** @type {Set<() => void>} */
  #listeners = new Set();
  /** @type {readonly string[]} */
  #files;
  /** @type {Set<string>} */
  #gameFiles;
  /** @type {Set<AudioBufferSourceNode>} */
  #playing = new Set();
  #rate = 1;
  #paused = false;
  #gestured = false;

  /**
   * @param {string} modAudioDir the mod's audio directory from the repository root
   * @param {readonly string[]} files every file the page plays, decoded by `load`
   * @param {readonly string[]} [gameFiles] those of `files` that are game sounds, copied into sprites/ by sprites/extract.mjs
   */
  constructor(modAudioDir, files, gameFiles = []) {
    this.#files = files;
    this.#gameFiles = new Set(gameFiles);
    // ?sounds=<dir> (relative to the page) auditions other sounds under the mod's file names.
    this.#dir = params.get("sounds") ?? `${REPO}${modAudioDir}`;
    this.#master = this.#context.createGain();
    this.#master.connect(this.#context.destination);
    this.#master.gain.value = this.volume;
    const unlock = () => {
      this.#gestured = true;
      if (!this.#paused) void this.#context.resume().then(() => this.#notify());
    };
    for (const type of ["pointerdown", "keydown"]) addEventListener(type, unlock, { capture: true });
    this.#context.addEventListener("statechange", () => this.#notify());
  }

  /** Master volume from 0 to 1, kept across pages and reloads. */
  get volume() {
    const stored = Number(localStorage.getItem(VOLUME_KEY) ?? 0.6);
    return Number.isFinite(stored) ? Math.max(0, Math.min(1, stored)) : 0.6;
  }

  set volume(value) {
    localStorage.setItem(VOLUME_KEY, String(value));
    this.#master.gain.setTargetAtTime(value, this.#context.currentTime, 0.02);
  }

  /** False until the browser lets the page play sound. */
  get unlocked() {
    return this.#gestured || this.#context.state === "running";
  }

  /** @param {() => void} listener called when `unlocked` changes */
  onChange(listener) {
    this.#listeners.add(listener);
  }

  #notify() {
    for (const listener of this.#listeners) listener();
  }

  /**
   * Follows the game clock: suspended while paused, played at the Speed slider's rate.
   * @param {{ paused: boolean, rate: number }} clock
   */
  follow({ paused, rate }) {
    if (paused !== this.#paused) {
      this.#paused = paused;
      if (paused) void this.#context.suspend();
      else if (this.#gestured) void this.#context.resume();
    }
    if (rate !== this.#rate) {
      this.#rate = rate;
      for (const node of this.#playing) node.playbackRate.setTargetAtTime(rate, this.#context.currentTime, 0.02);
    }
  }

  /**
   * Decodes every file the page may play, so the first play is on time. The shell calls this
   * after the sprites have loaded, so sounds do not hold up the first frame.
   */
  load() {
    for (const file of this.#files) this.#buffer(file);
  }

  /**
   * @param {string} file
   * @returns {Promise<AudioBuffer | null>}
   */
  #buffer(file) {
    let buffer = this.#buffers.get(file);
    if (!buffer) {
      buffer = request(this.#gameFiles.has(file) ? `../sprites/${file}` : `${this.#dir}/${file}`, "arrayBuffer")
        .then((data) => this.#context.decodeAudioData(data))
        .catch((error) => { console.warn(error); return null; });
      this.#buffers.set(file, buffer);
    }
    return buffer;
  }

  /**
   * Plays the sounds a model asked for.
   * @param {Iterable<SoundEvent>} events
   */
  playAll(events) {
    for (const { file, volume } of events) this.play(file, { volume });
  }

  /**
   * Plays a file once, or looped. Returns null while the browser still blocks sound.
   * @param {string} file
   * @param {{ volume?: number, loop?: boolean }} [options]
   * @returns {SoundHandle | null}
   */
  play(file, { volume = 1, loop = false } = {}) {
    if (!this.unlocked) return null;
    const gain = this.#context.createGain();
    gain.gain.value = Math.max(0, Math.min(1, volume));
    gain.connect(this.#master);
    /** @type {AudioBufferSourceNode | null} */
    let node = null;
    let stopped = false;
    void this.#buffer(file).then((buffer) => {
      if (!buffer || stopped) return;
      const source = this.#context.createBufferSource();
      node = source;
      source.buffer = buffer;
      source.loop = loop;
      source.playbackRate.value = this.#rate;
      source.connect(gain);
      source.onended = () => { gain.disconnect(); this.#playing.delete(source); };
      this.#playing.add(source);
      source.start();
    });
    return {
      setVolume: (value) => { gain.gain.value = Math.max(0, Math.min(1, value)); },
      stop: () => {
        stopped = true;
        node?.stop();
        gain.disconnect();
      }
    };
  }
}
