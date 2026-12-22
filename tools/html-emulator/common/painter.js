// An immediate-mode drawing layer over Pixi. Pages describe each frame in draw order, in screen
// tiles, as they would on a 2D canvas; the painter reuses pooled Pixi objects, so a frame allocates
// nothing once warm, and Pixi batches every sprite that shares a texture and blend mode.
//
// Night follows Factorio's lightmap: the world is drawn normally, then multiplied by a lightmap made
// of the ambient night colour, every game light, and the silhouette of every `draw_as_glow` sprite,
// so glow layers keep their full brightness and lights only show in the dark.
/** @import { Blend, Bounds, GlowOptions, LightOptions, Rgb, Sheet, SheetOptions } from "./types.ts" */
/** @import { Renderer } from "pixi.js" */
import { ColorMatrixFilter, Container, Graphics, RenderTexture, Sprite, Texture } from "pixi.js";

/**
 * Packs a 0 to 1 RGB triple into the 0xRRGGBB number Pixi uses for tints.
 * @param {Rgb} rgb
 */
export function rgbNumber([r, g, b]) {
  /** @param {number} v */
  const byte = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255);
  return (byte(r) << 16) | (byte(g) << 8) | byte(b);
}

// The radial falloff of Factorio's `utility/light_medium` (core/graphics/light-medium.png, 300 px,
// 9.375 tiles at scale 1), sampled along its radius: [distance as a share of the radius, brightness].
const LIGHT_PROFILE = [[0, 0.99], [0.1, 0.98], [0.2, 0.96], [0.3, 0.91], [0.4, 0.79], [0.5, 0.6], [0.6, 0.38],
  [0.7, 0.2], [0.8, 0.094], [0.9, 0.031], [1, 0]];
/** Lightmap resolution as a share of the view's: lights are soft, so half is enough. */
const LIGHTMAP_SCALE = 0.5;

/**
 * A pool of display objects of one kind, handed out in order each frame.
 * @template {Container} T
 */
class Pool {
  /** @type {T[]} */
  items = [];
  #used = 0;
  /** @param {() => T} create */
  constructor(create) {
    this.create = create;
  }
  /** @returns {T} */
  next() {
    return (this.items[this.#used++] ??= this.create());
  }
  reset() {
    this.#used = 0;
  }
}

export class Painter {
  /** Device pixels per tile at the current zoom. */
  pixelsPerTile = 64;
  /** Canvas pixel position of the building's centre. */
  originX = 0;
  originY = 0;
  /** The visible area in tiles. */
  view = { left: -1, top: -1, right: 1, bottom: 1 };
  /** The ambient night colour, or null by day. Set by the page before drawing. */
  /** @type {Rgb | null} */
  night = null;

  #renderer;
  #root;
  /** @type {Container} */
  #target;
  #sprites = new Pool(() => new Sprite());
  #shapes = new Pool(() => new Graphics());
  /** @type {Map<string, { group: Container, mask: Graphics }>} */
  #masked = new Map();
  /** @type {Map<string, Texture>} */
  #glows = new Map();
  /** @type {Texture | null} */
  #lightTexture = null;

  // The lightmap: the ambient colour, then lights and glow silhouettes added on top.
  #lightStage = new Container();
  #ambient = new Sprite(Texture.WHITE);
  #lights = new Container();
  #silhouettes = new Container();
  #lightSprites = new Pool(() => new Sprite());
  #silhouetteSprites = new Pool(() => new Sprite());
  /** @type {RenderTexture | null} */
  #lightmap = null;
  #lightmapSprite = new Sprite();

  /**
   * @param {Renderer} renderer
   * @param {Container} root the stage the painter owns; its children are replaced each frame
   */
  constructor(renderer, root) {
    this.#renderer = renderer;
    this.#root = root;
    this.#target = root;
    this.#lights.blendMode = "add";
    // Glow sprites count by their coverage alone: white where opaque, whatever their colour.
    const coverage = new ColorMatrixFilter();
    coverage.matrix = [0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1];
    coverage.blendMode = "add";
    this.#silhouettes.filters = [coverage];
    this.#lightStage.addChild(this.#ambient, this.#lights, this.#silhouettes);
    this.#ambient.blendMode = "normal";
    this.#lightmapSprite.blendMode = "multiply";
  }

  /**
   * Starts a frame at the given scale.
   * @param {Bounds} view
   * @param {number} pixelsPerTile
   */
  begin(view, pixelsPerTile) {
    this.view = view;
    this.pixelsPerTile = pixelsPerTile;
    this.originX = -view.left * pixelsPerTile;
    this.originY = -view.top * pixelsPerTile;
    this.night = null;
    this.#root.removeChildren();
    this.#lights.removeChildren();
    this.#silhouettes.removeChildren();
    this.#target = this.#root;
    for (const pool of [this.#sprites, this.#shapes, this.#lightSprites, this.#silhouetteSprites]) pool.reset();
  }

  /** Finishes a frame: at night, renders the lightmap and lays it over the world. */
  end() {
    if (!this.night) return;
    const width = Math.max(1, Math.ceil(this.#viewWidth() * LIGHTMAP_SCALE));
    const height = Math.max(1, Math.ceil(this.#viewHeight() * LIGHTMAP_SCALE));
    if (!this.#lightmap || this.#lightmap.width !== width || this.#lightmap.height !== height) {
      this.#lightmap?.destroy(true);
      this.#lightmap = RenderTexture.create({ width, height, autoGenerateMipmaps: false });
    }
    this.#ambient.tint = rgbNumber(this.night);
    this.#ambient.width = width;
    this.#ambient.height = height;
    this.#lightStage.scale.set(1);
    this.#renderer.render({ container: this.#lightStage, target: this.#lightmap, clear: true });
    const sprite = this.#lightmapSprite;
    sprite.texture = this.#lightmap;
    sprite.position.set(0, 0);
    sprite.width = this.#viewWidth();
    sprite.height = this.#viewHeight();
    this.#root.addChild(sprite);
  }

  #viewWidth() {
    return (this.view.right - this.view.left) * this.pixelsPerTile;
  }

  #viewHeight() {
    return (this.view.bottom - this.view.top) * this.pixelsPerTile;
  }

  /** @param {number} x tiles */
  px(x) {
    return this.originX + x * this.pixelsPerTile;
  }

  /** @param {number} y tiles */
  py(y) {
    return this.originY + y * this.pixelsPerTile;
  }

  /**
   * Draws one frame of a sheet where the game would: centred on the entity's centre plus the
   * sheet's shift, with the sheet's own blend mode and glow flag unless overridden.
   * @param {Sheet | undefined} sheet
   * @param {number} frame
   * @param {SheetOptions} [options]
   */
  sheet(sheet, frame, options = {}) {
    if (!sheet) return;
    const alpha = Math.max(0, Math.min(1, options.alpha ?? 1));
    if (alpha <= 0) return;
    const { meta, pixelsPerTile } = sheet;
    const scaleX = options.scaleX ?? options.scale ?? 1, scaleY = options.scaleY ?? options.scale ?? 1;
    const texture = sheet.frame(frame);
    const x = this.px((options.x ?? 0) + meta.shift[0] * scaleX), y = this.py((options.y ?? 0) + meta.shift[1] * scaleY);
    const size = this.pixelsPerTile / pixelsPerTile;
    const rotation = (options.turn ?? 0) * Math.PI * 2;
    const sprite = this.#sprites.next();
    sprite.texture = texture;
    sprite.anchor.set(0.5);
    sprite.position.set(x, y);
    sprite.scale.set(size * scaleX, size * scaleY);
    sprite.rotation = rotation;
    sprite.blendMode = options.blend ?? sheet.blend;
    sprite.alpha = alpha;
    sprite.tint = options.tint ? rgbNumber(options.tint) : 0xffffff;
    this.#target.addChild(sprite);
    if (this.night && (options.glow ?? sheet.glow)) {
      const silhouette = this.#silhouetteSprites.next();
      silhouette.texture = texture;
      silhouette.anchor.set(0.5);
      silhouette.position.set(x * LIGHTMAP_SCALE, y * LIGHTMAP_SCALE);
      silhouette.scale.set(size * scaleX * LIGHTMAP_SCALE, size * scaleY * LIGHTMAP_SCALE);
      silhouette.rotation = rotation;
      silhouette.alpha = alpha;
      silhouette.blendMode = "add";
      silhouette.tint = 0xffffff;
      this.#silhouettes.addChild(silhouette);
    }
  }

  /**
   * A game light. It only shows at night, by lifting the lightmap; by day it changes nothing.
   * @param {LightOptions} light
   */
  light({ x, y, size, height, intensity, color }) {
    if (!this.night || intensity <= 0) return;
    const texture = (this.#lightTexture ??= lightTexture());
    const sprite = this.#lightSprites.next();
    sprite.texture = texture;
    sprite.anchor.set(0.5);
    sprite.position.set(this.px(x) * LIGHTMAP_SCALE, this.py(y) * LIGHTMAP_SCALE);
    const scale = this.pixelsPerTile * LIGHTMAP_SCALE / texture.width;
    sprite.scale.set(size * scale, (height ?? size) * scale);
    sprite.alpha = Math.min(1, intensity);
    sprite.tint = rgbNumber(color);
    sprite.blendMode = "add";
    this.#lights.addChild(sprite);
  }

  /**
   * Draws a whole texture over a rectangle in tiles, such as a pre-rendered floor.
   * @param {Texture} texture
   * @param {Bounds} rect
   */
  image(texture, rect) {
    const sprite = this.#sprites.next();
    sprite.texture = texture;
    sprite.anchor.set(0);
    sprite.position.set(this.px(rect.left), this.py(rect.top));
    sprite.scale.set((rect.right - rect.left) * this.pixelsPerTile / texture.width, (rect.bottom - rect.top) * this.pixelsPerTile / texture.height);
    sprite.rotation = 0;
    sprite.blendMode = "normal";
    sprite.alpha = 1;
    sprite.tint = 0xffffff;
    this.#target.addChild(sprite);
  }

  /**
   * Fills the whole view with a colour.
   * @param {Rgb} color
   */
  fill(color) {
    const sprite = this.#sprites.next();
    sprite.texture = Texture.WHITE;
    sprite.anchor.set(0);
    sprite.position.set(0, 0);
    sprite.scale.set(this.#viewWidth() / Texture.WHITE.width, this.#viewHeight() / Texture.WHITE.height);
    sprite.rotation = 0;
    sprite.blendMode = "normal";
    sprite.alpha = 1;
    sprite.tint = rgbNumber(color);
    this.#target.addChild(sprite);
  }

  /**
   * A soft round glow added to the world, for stand-ins of engine effects such as arc flashes.
   * @param {GlowOptions} glow
   */
  glow({ x, y, radius, alpha, color }) {
    if (alpha <= 0) return;
    const key = color.join(",");
    let texture = this.#glows.get(key);
    if (!texture) {
      texture = gradientTexture([[0, `rgba(${color.map((v) => Math.round(v * 255)).join(",")},1)`], [1, `rgba(${color.map((v) => Math.round(v * 255)).join(",")},0)`]]);
      this.#glows.set(key, texture);
    }
    const sprite = this.#sprites.next();
    sprite.texture = texture;
    sprite.anchor.set(0.5);
    sprite.position.set(this.px(x), this.py(y));
    sprite.scale.set(radius * 2 * this.pixelsPerTile / texture.width);
    sprite.rotation = 0;
    sprite.blendMode = "add";
    sprite.alpha = Math.min(1, alpha);
    sprite.tint = 0xffffff;
    this.#target.addChild(sprite);
  }

  /**
   * A cleared vector shape drawn in tiles (line widths too), for stand-ins the game draws with
   * its own engine graphics.
   * @param {Blend} [blend]
   * @returns {Graphics}
   */
  shape(blend = "normal") {
    const shape = this.#shapes.next();
    shape.clear();
    shape.position.set(this.originX, this.originY);
    shape.scale.set(this.pixelsPerTile);
    shape.blendMode = blend;
    shape.alpha = 1;
    this.#target.addChild(shape);
    return shape;
  }

  /**
   * Draws `draw` with an elliptical hole cut out of it, or unclipped when `hole` is null.
   * `id` keeps one masked group per use, so its mask is set up once.
   * @param {string} id
   * @param {readonly [x: number, y: number, rx: number, ry: number] | null} hole in tiles
   * @param {() => void} draw
   */
  withHole(id, hole, draw) {
    if (!hole) {
      draw();
      return;
    }
    let entry = this.#masked.get(id);
    if (!entry) {
      const group = new Container();
      const mask = new Graphics();
      group.setMask({ mask, inverse: true });
      entry = { group, mask };
      this.#masked.set(id, entry);
    }
    const { group, mask } = entry;
    group.removeChildren();
    const [x, y, rx, ry] = hole;
    mask.clear().ellipse(this.px(x), this.py(y), rx * this.pixelsPerTile, ry * this.pixelsPerTile).fill(0xffffff);
    group.addChild(mask);
    this.#root.addChild(group);
    const outer = this.#target;
    this.#target = group;
    try {
      draw();
    } finally {
      this.#target = outer;
    }
  }

  /**
   * Uploads textures and compiles every blend mode's shader before the first frame, so the first
   * use of an effect (such as entering warp) does not stall a frame.
   * @param {Iterable<Texture>} textures
   */
  warm(textures) {
    const stage = new Container();
    const target = RenderTexture.create({ width: 4, height: 4 });
    for (const texture of textures) {
      for (const blendMode of /** @type {const} */ (["normal", "add", "multiply"])) {
        const sprite = new Sprite(texture);
        sprite.blendMode = blendMode;
        sprite.width = sprite.height = 4;
        stage.addChild(sprite);
      }
    }
    const silhouettes = new Container();
    silhouettes.filters = [...this.#silhouettes.filters];
    silhouettes.addChild(new Sprite(Texture.WHITE));
    stage.addChild(silhouettes);
    // Vector shapes (arcs, stand-ins) too large for the sprite batcher use their own shader, compiled
    // on first use: entering warp stalled a frame for 10 to 15 ms (Chrome CPU profile, linkProgram).
    for (const blendMode of /** @type {const} */ (["normal", "add"])) {
      const shape = new Graphics().rect(0, 0, 2, 2).fill(0xffffff).moveTo(0, 0).lineTo(3, 3).stroke({ width: 1, color: 0xffffff });
      shape.context.batchMode = "no-batch";
      shape.blendMode = blendMode;
      stage.addChild(shape);
    }
    this.#renderer.render({ container: stage, target, clear: true });
    stage.destroy({ children: true });
    target.destroy(true);
  }
}

/**
 * A 256 px radial gradient texture.
 * @param {[number, string][]} stops
 */
function gradientTexture(stops) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return Texture.from(canvas);
}

/** A white light with the falloff of `utility/light_medium`. */
function lightTexture() {
  return gradientTexture(LIGHT_PROFILE.map(([offset = 0, value = 0]) => [offset, `rgba(255,255,255,${value})`]));
}
