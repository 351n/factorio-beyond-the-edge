// The control panel on the right of every page: titled sections of choices, buttons, switches, and
// sliders, plus one untitled quick-actions section that phones show below the view. Each control returns a small typed handle; pages read `.value` when they draw.

/**
 * @template {string} T
 * @typedef {{ value: T, label: string, title?: string }} ChoiceOption
 */

/**
 * @param {string} tag
 * @param {string} [className]
 * @param {string} [text]
 */
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export class Panel {
  #root;
  #quickRoot;
  /** @type {Section | undefined} */
  #quick;
  /**
   * @param {HTMLElement} root
   * @param {HTMLElement} [quickRoot] where `quick()` controls go; on phones the only controls shown outside the menu
   */
  constructor(root, quickRoot) {
    this.#root = root;
    this.#quickRoot = quickRoot;
  }

  /**
   * Adds a titled section; later sections go below.
   * @param {string} title
   */
  section(title) {
    const node = element("section", "section");
    node.append(element("h2", "", title));
    this.#root.append(node);
    return new Section(node);
  }

  /** The quick actions, such as Engage and Pause; every call returns the same untitled section. */
  quick() {
    if (!this.#quick) {
      const node = element("section", "section");
      (this.#quickRoot ?? this.#root).append(node);
      this.#quick = new Section(node);
    }
    return this.#quick;
  }
}

export class Section {
  #node;
  /** @param {HTMLElement} node */
  constructor(node) {
    this.#node = node;
  }

  /**
   * A row with a label on the left and a control on the right, or a full-width control.
   * @param {string | undefined} label
   * @param {HTMLElement} control
   */
  #row(label, control) {
    const row = element("div", "row");
    if (label) row.append(element("span", "label", label));
    row.append(control);
    this.#node.append(row);
    return row;
  }

  /**
   * A segmented control: one of several values, such as a phase or a recipe.
   * @template {string} T
   * @param {{ label?: string, options: readonly ChoiceOption<T>[], value: T, onChange?: (value: T) => void }} spec
   */
  choice({ label, options, value, onChange }) {
    const group = element("div", "segmented");
    group.setAttribute("role", "radiogroup");
    /** @type {Map<T, HTMLButtonElement>} */
    const buttons = new Map();
    const handle = new Choice(value, buttons);
    for (const option of options) {
      const button = /** @type {HTMLButtonElement} */ (element("button", "", option.label));
      button.type = "button";
      button.setAttribute("role", "radio");
      if (option.title) button.title = option.title;
      button.onclick = () => {
        handle.value = option.value;
        onChange?.(option.value);
      };
      buttons.set(option.value, button);
      group.append(button);
    }
    handle.value = value;
    this.#row(label, group).classList.add("stacked");
    return handle;
  }

  /**
   * A row of action buttons, such as Activate or Build.
   * @template {string} K
   * @param {Record<K, { label: string, title?: string, onClick: () => void }>} spec
   * @returns {Record<K, Action>}
   */
  actions(spec) {
    const group = element("div", "actions");
    /** @type {Partial<Record<K, Action>>} */
    const handles = {};
    for (const key of /** @type {K[]} */ (Object.keys(spec))) {
      const { label, title, onClick } = spec[key];
      const button = /** @type {HTMLButtonElement} */ (element("button", "action", label));
      button.type = "button";
      if (title) button.title = title;
      button.onclick = onClick;
      group.append(button);
      handles[key] = new Action(button);
    }
    this.#node.append(group);
    return /** @type {Record<K, Action>} */ (handles);
  }

  /**
   * A row of small square buttons drawn with an icon, such as Pause and the zoom steps.
   * @template {string} K
   * @param {Record<K, { icon: Icon, label: string, onClick: () => void }>} spec
   * @returns {Record<K, IconButton>}
   */
  icons(spec) {
    const group = element("div", "icons");
    /** @type {Partial<Record<K, IconButton>>} */
    const handles = {};
    for (const key of /** @type {K[]} */ (Object.keys(spec))) {
      const { icon, label, onClick } = spec[key];
      const button = /** @type {HTMLButtonElement} */ (element("button", "action icon"));
      button.type = "button";
      button.onclick = onClick;
      group.append(button);
      handles[key] = new IconButton(button, icon, label);
    }
    this.#node.append(group);
    return /** @type {Record<K, IconButton>} */ (handles);
  }

  /**
   * An on/off switch.
   * @param {{ label: string, value: boolean, title?: string, onChange?: (value: boolean) => void }} spec
   */
  toggle({ label, value, title, onChange }) {
    const control = element("label", "switch");
    const input = /** @type {HTMLInputElement} */ (element("input"));
    input.type = "checkbox";
    input.checked = value;
    input.setAttribute("role", "switch");
    if (onChange) input.onchange = () => onChange(input.checked);
    control.append(input, element("span", "track"), element("span", "text", label));
    if (title) control.title = title;
    this.#node.append(control);
    return new Toggle(input);
  }

  /**
   * A slider with its value shown on the right.
   * @param {{ label: string, min: number, max: number, step: number, value: number, title?: string,
   *   format?: (value: number) => string, onChange?: (value: number) => void }} spec
   */
  slider({ label, min, max, step, value, title, format = String, onChange }) {
    const wrap = element("label", "slider");
    const output = element("output");
    if (title) wrap.title = title;
    const input = /** @type {HTMLInputElement} */ (element("input"));
    input.type = "range";
    Object.assign(input, { min: String(min), max: String(max), step: String(step), value: String(value) });
    const show = () => { output.textContent = format(+input.value); };
    input.oninput = () => { show(); onChange?.(+input.value); };
    show();
    wrap.append(element("span", "label", label), input, output);
    this.#node.append(wrap);
    return new Slider(input, show);
  }

  /**
   * A line of explanatory text.
   * @param {string} text
   */
  note(text) {
    const node = element("p", "note", text);
    this.#node.append(node);
    return node;
  }
}

/** @template {string} T */
export class Choice {
  #value;
  #buttons;
  /**
   * @param {T} value
   * @param {Map<T, HTMLButtonElement>} buttons
   */
  constructor(value, buttons) {
    this.#value = value;
    this.#buttons = buttons;
  }
  get value() {
    return this.#value;
  }
  /** Selects a value without calling `onChange`. */
  set value(value) {
    this.#value = value;
    for (const [key, button] of this.#buttons) button.setAttribute("aria-checked", String(key === value));
  }
  /**
   * Shows no value as selected, such as while a timeline runs.
   * @param {boolean} cleared
   */
  setCleared(cleared) {
    for (const [key, button] of this.#buttons) button.setAttribute("aria-checked", String(!cleared && key === this.#value));
  }
  /** @param {boolean} disabled */
  setDisabled(disabled) {
    for (const button of this.#buttons.values()) button.disabled = disabled;
  }
}

export class Action {
  #button;
  /** @param {HTMLButtonElement} button */
  constructor(button) {
    this.#button = button;
  }
  /** @param {boolean} disabled */
  setDisabled(disabled) {
    this.#button.disabled = disabled;
  }
  /** Marks the action as running, such as a build timeline. @param {boolean} active */
  setActive(active) {
    this.#button.classList.toggle("active", active);
  }
  /** @param {string} label */
  setLabel(label) {
    this.#button.textContent = label;
  }
}

/** SVG paths on a 24 by 24 grid, filled with the text colour. */
const ICONS = {
  pause: "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z",
  play: "M8 5v14l11-7z",
  zoomOut: "M5 11h14v2H5z",
  zoomIn: "M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z"
};
/** @typedef {keyof typeof ICONS} Icon */

export class IconButton {
  #button;
  /**
   * @param {HTMLButtonElement} button
   * @param {Icon} icon
   * @param {string} label
   */
  constructor(button, icon, label) {
    this.#button = button;
    this.set(icon, label);
  }
  /**
   * @param {Icon} icon
   * @param {string} label read by screen readers and shown as the tooltip
   */
  set(icon, label) {
    this.#button.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="${ICONS[icon]}"/></svg>`;
    this.#button.setAttribute("aria-label", label);
    this.#button.title = label;
  }
  /** @param {boolean} active */
  setActive(active) {
    this.#button.classList.toggle("active", active);
  }
}

export class Toggle {
  #input;
  /** @param {HTMLInputElement} input */
  constructor(input) {
    this.#input = input;
  }
  get value() {
    return this.#input.checked;
  }
  /** Sets the switch without calling `onChange`. */
  set value(value) {
    this.#input.checked = value;
  }
}

export class Slider {
  #input;
  #show;
  /**
   * @param {HTMLInputElement} input
   * @param {() => void} show
   */
  constructor(input, show) {
    this.#input = input;
    this.#show = show;
  }
  get value() {
    return +this.#input.value;
  }
  set value(value) {
    this.#input.value = String(value);
    this.#show();
  }
}
