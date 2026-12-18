#!/usr/bin/env python3
"""Generate homecoming-journey/docs/campaign-progression.svg.

Reusable editorial-style SVG diagram template for Factorio: Beyond the Edge.
Run from the repository root:

    python3 tools/homecoming-progression.py
"""
from __future__ import annotations

import html
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "homecoming-journey" / "docs" / "campaign-progression.svg"

# Canvas & panel geometry
W = 960
H = 1170
PANEL_X, PANEL_Y, PANEL_W, PANEL_H = 20, 96, 920, 1054

# Shared palette & typography tokens (high-contrast sans-serif on warm paper)
STYLE = """
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
      .mono { font-family: "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace; }
      .eyebrow { font-size: 12px; font-weight: 700; fill: #3f3f3c; letter-spacing: 0.05em; }
      .title { font-size: 24px; font-weight: 700; fill: #0a0a0a; }
      .subtitle { font-size: 13.5px; fill: #3f3f3c; }
      .label { font-size: 13.5px; font-weight: 700; fill: #0a0a0a; }
      .label-sm { font-size: 13px; font-weight: 700; fill: #0a0a0a; }
      .sub { font-size: 12px; fill: #262624; }
      .blue { fill: #1d4ed8; }
      .orange { fill: #b45309; }
      .on-dark { fill: #ffffff; }
      .on-dark-sub { fill: #e5e5e2; }
      .note { font-size: 11.5px; fill: #262624; }
      .edge-lbl { font-size: 11.5px; font-weight: 700; fill: #171717; }
      .tag { font-size: 11.5px; font-weight: 700; letter-spacing: 0.04em; fill: #262624; }
      .halo { paint-order: stroke; stroke: #f4f4f1; stroke-width: 8px; stroke-linejoin: round; }
      .edge { stroke: #171717; stroke-width: 1.75; fill: none; marker-end: url(#arrow); }
      .edge-blue { stroke: #1d4ed8; stroke-width: 1.75; fill: none; marker-end: url(#arrow-blue); }
"""


def esc(text: str) -> str:
    return html.escape(text, quote=False)


def box(
    x: float,
    y: float,
    w: float,
    h: float,
    title: str,
    subs: tuple[str, ...] | list[str] | str | None = None,
    kind: str = "plain",
) -> str:
    """Draw a square-cornered node box with centered title and 0, 1, or 2 subtitle lines."""
    lines = []
    if kind == "core":
        lines.append(f'  <rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#111111"/>')
        tc, sc = "sans label on-dark", "sans sub on-dark-sub"
    elif kind == "orange":
        lines.append(f'  <rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#f6b365" stroke="#171717" stroke-width="1.5"/>')
        tc, sc = "sans label", "sans sub"
    elif kind == "blue":
        lines.append(f'  <rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#ffffff" stroke="#1d4ed8" stroke-width="2"/>')
        tc, sc = "sans label blue", "sans sub"
    elif kind == "lime":
        lines.append(f'  <rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#e7f584" stroke="#171717" stroke-width="1.5"/>')
        tc, sc = "sans label-sm", "sans sub"
    else:
        lines.append(f'  <rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#ffffff" stroke="#171717" stroke-width="1.5"/>')
        tc, sc = "sans label", "sans sub"

    sub_list = [] if subs is None else ([subs] if isinstance(subs, str) else list(subs))
    cx = x + w / 2
    if len(sub_list) == 2:
        lines.append(f'  <text x="{cx:.1f}" y="{y + 22:.1f}" text-anchor="middle" class="{tc}">{esc(title)}</text>')
        lines.append(f'  <text x="{cx:.1f}" y="{y + 42:.1f}" text-anchor="middle" class="{sc}">{esc(sub_list[0])}</text>')
        lines.append(f'  <text x="{cx:.1f}" y="{y + 59:.1f}" text-anchor="middle" class="{sc}">{esc(sub_list[1])}</text>')
    elif len(sub_list) == 1:
        lines.append(f'  <text x="{cx:.1f}" y="{y + h * 0.42:.1f}" text-anchor="middle" class="{tc}">{esc(title)}</text>')
        lines.append(f'  <text x="{cx:.1f}" y="{y + h * 0.74:.1f}" text-anchor="middle" class="{sc}">{esc(sub_list[0])}</text>')
    else:
        lines.append(f'  <text x="{cx:.1f}" y="{y + h * 0.5 + 4.5:.1f}" text-anchor="middle" class="{tc}">{esc(title)}</text>')
    return "\n".join(lines)


def stacked_blue_box(x: float, y: float, w: float, h: float, title: str, subs: tuple[str, str]) -> str:
    """Draw a stacked-border blue box representing multiple parallel databank researches."""
    lines = [
        f'  <rect x="{x + 10}" y="{y - 10}" width="{w}" height="{h}" fill="#f8fafc" stroke="#1d4ed8" stroke-width="1.5"/>',
        f'  <rect x="{x + 5}" y="{y - 5}" width="{w}" height="{h}" fill="#f8fafc" stroke="#1d4ed8" stroke-width="1.5"/>',
        box(x, y, w, h, title, subs, "blue"),
    ]
    return "\n".join(lines)


def arrow(x1: float, y1: float, x2: float, y2: float, blue: bool = False) -> str:
    cls = "edge-blue" if blue else "edge"
    return f'  <line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" class="{cls}"/>'


def build_svg() -> str:
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="fig-title fig-desc">',
        '  <title id="fig-title">Homecoming Journey campaign progression from Nauvis signal to Shattered Planet exit</title>',
        '  <desc id="fig-desc">A top-down four-stage progression diagram for Beyond the Edge: Homecoming Journey. Phase 1: Warp Drive first activation detects the Nauvis tachyon signal at the ruined Nauvis gate, clearing its Fulgoran Mechanoid garrison and inspecting outpost records yields DB 1 (Lingua and Base-8 Codex), whose Ruin Deciphering research unlocks restoring ancient gates; restoring the Nauvis gate opens a one-way connection to the ruined Fulgora gate, where clearing and restoring the site yields HW 1 (Primary Emitter Arc) and reveals the Vulcanus, Gleba, and Aquilo gate addresses, while the first return trip unlocks optional Stargate upgrades. Phase 2: One ancient gate per planet across Vulcanus, Gleba, and Aquilo can be dialed and cleared in any order, each yielding both its orbital hardware segment (HW 2 through HW 4) and its scientific databank (DB 2 through DB 4), and restoring all five ancient gates unlocks optional Player-Craftable Stargates and Multiple gates per surface. Phase 3 splits into two parallel tracks: HW 1 through HW 4 align and merge into the Inter-Stellar Stargate on a space platform to launch the flagship early and charge from surplus power, while all four tachyon-boosted Databank researches complete in parallel to populate the Fulgoran Codex and coordinate dialer. Phase 4 converges at the Shattered Planet (4,000,000 km) to open the exit portal for Homecoming.</desc>',
        '  <metadata>',
        '    <brief xmlns="urn:article-figures:1"><![CDATA[',
        'intent: Show the complete causal progression of Homecoming Journey across the five ancient planetary gates (one per world), Fulgoran DB 1-4 databanks, HW 1-4 orbital segments, and optional Stargate unlocks.',
        'audience: Players and contributors reading homecoming-journey/VISION.md',
        'used-in: homecoming-journey/VISION.md',
        'sources:',
        '  - homecoming-journey/VISION.md',
        '  - homecoming-journey/PLAN.md',
        'encoding:',
        '  dark ink box (#111111): campaign start trigger and final victory milestone',
        '  white box with dark border: core expedition, flight, and charging stages',
        '  orange box (#f6b365): all four Inter-Stellar Stargate hardware segments (HW 1-4) and orbital merge',
        '  white box with blue border (#1d4ed8): all four scientific databanks (DB 1-4), tachyon-boosted researches, and Fulgoran Codex dialer',
        '  stacked blue box: all four databank researches completed in any order (parallel, not sequential)',
        '  lime box (#e7f584): optional Stargate upgrades and player-craftable gates',
        '  dashed amber zone: Phase 2 five-gate planetary network (Vulcanus, Gleba, and Aquilo tackled in any order)',
        'layout: 960x1170 canvas, panel x=20..940 y=96..1150; 2-line detailed subtitles across all nodes; Phase 1 3-col x 2-row y=128..384; Phase 2 3-col dashed zone y=412..630 with optional player gates y=646; Phase 3 two straight vertical columns y=736..1006; Phase 4 centered convergence y=1036; legend y=1134',
        'regenerate: python3 tools/homecoming-progression.py',
        'changelog:',
        '  - 2026-11-30 created in tools/homecoming-progression.py',
        '  - 2026-12-17 updated to five ancient gates (one per planet), precursor ruins reverse-engineered by Fulgorans, shared HW 2-4 + DB 2-4 rewards across Vulcanus, Gleba, and Aquilo, and Stargate 0.2.0 rules',
        ']]></brief>',
        '  </metadata>',
        '  <defs>',
        '    <style>' + STYLE + '    </style>',
        '    <pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse">',
        '      <path d="M12 0H0V12" fill="none" stroke="#e7e7e3" stroke-width="0.75"/>',
        '    </pattern>',
        '    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">',
        '      <path d="M0 0L10 5L0 10z" fill="#171717"/>',
        '    </marker>',
        '    <marker id="arrow-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">',
        '      <path d="M0 0L10 5L0 10z" fill="#1d4ed8"/>',
        '    </marker>',
        '  </defs>',
    ]

    # Canvas & header
    parts.append(f'  <rect width="{W}" height="{H}" fill="#fafaf7"/>')
    parts.append('  <text x="28" y="32" class="mono eyebrow">HOMECOMING JOURNEY · CAMPAIGN PROGRESSION</text>')
    parts.append('  <text x="28" y="60" class="sans title">From first Nauvis signal to the Shattered Planet exit</text>')
    parts.append('  <text x="28" y="80" class="sans subtitle">5 ancient planetary gates · 4 orbital hardware segments · 4 astrogation databanks · optional logistics</text>')

    # Drafting panel
    parts.append(f'  <rect x="{PANEL_X}" y="{PANEL_Y}" width="{PANEL_W}" height="{PANEL_H}" fill="#f4f4f1"/>')
    parts.append(f'  <rect x="{PANEL_X}" y="{PANEL_Y}" width="{PANEL_W}" height="{PANEL_H}" fill="url(#grid)" stroke="#dcdcd6" stroke-width="1"/>')

    # ---------------- PHASE 1: FIRST CONTACT (NAUVIS AND FULGORA) ----------------
    parts.append('  <text x="38" y="118" class="mono tag">PHASE 1 · FIRST CONTACT (NAUVIS AND FULGORA)</text>')

    c1_x, c1_w = 40, 256
    c2_x, c2_w = 346, 258
    c3_x, c3_w = 654, 266
    r1_y, r1_h = 128, 70
    r2_y, r2_h = 228, 70
    r3_y, r3_h = 316, 68

    # Row 1A: Warp Drive -> Clear Nauvis gate -> DB 1
    parts.append(box(
        c1_x, r1_y, c1_w, r1_h,
        "Warp Drive activation",
        ("First subspace jump detects ancient", "tachyon signal on distant Nauvis"),
        "core",
    ))
    parts.append(arrow(c1_x + c1_w, r1_y + r1_h / 2, c2_x - 3, r1_y + r1_h / 2))
    parts.append(box(
        c2_x, r1_y, c2_w, r1_h,
        "Nauvis ancient gate",
        ("Defeat Fulgoran Mechanoid garrison", "Inspect outpost records for DB 1"),
        "plain",
    ))
    parts.append(arrow(c2_x + c2_w, r1_y + r1_h / 2, c3_x - 3, r1_y + r1_h / 2, blue=True))
    parts.append(box(
        c3_x, r1_y, c3_w, r1_h,
        "DB 1: Lingua & Base-8 Codex",
        ("Ruin Deciphering · Fulgoran Codex", "Unlocks gate restoration and blueprint"),
        "blue",
    ))

    # Vertical arrow from DB 1 down to Restore Nauvis gate
    c2_cx = c2_x + c2_w / 2
    c3_cx = c3_x + c3_w / 2
    parts.append(arrow(c3_cx, r1_y + r1_h, c3_cx, r2_y - 3, blue=True))
    parts.append(f'  <text x="{c3_cx - 10:.1f}" y="{r1_y + r1_h + 18:.1f}" text-anchor="end" class="sans edge-lbl blue halo">enables restoration</text>')

    # Row 1B (right to left): Restore Nauvis gate -> Fulgora ancient gate -> HW 1
    parts.append(box(
        c3_x, r2_y, c3_w, r2_h,
        "Restore Nauvis gate",
        ("Deliver materials and 10 GJ charge", "One-way jump to Fulgora ruin"),
        "plain",
    ))
    parts.append(arrow(c3_x, r2_y + r2_h / 2, c2_x + c2_w + 3, r2_y + r2_h / 2))
    parts.append(f'  <text x="{(c2_x + c2_w + c3_x)/2:.1f}" y="{r2_y + r2_h/2 - 9:.1f}" text-anchor="middle" class="sans edge-lbl halo">one-way</text>')

    parts.append(box(
        c2_x, r2_y, c2_w, r2_h,
        "Fulgora ancient gate",
        ("Defeat Mechanoid garrison on island", "Restore gate and claim HW 1 on site"),
        "plain",
    ))
    parts.append(arrow(c2_x, r2_y + r2_h / 2, c1_x + c1_w + 3, r2_y + r2_h / 2))
    parts.append(box(
        c1_x, r2_y, c1_w, r2_h,
        "HW 1: Primary Emitter Arc",
        ("First Inter-Stellar Stargate segment", "Recovered at Fulgora gate outpost"),
        "orange",
    ))

    # Optional Stargate upgrades (on first return trip between restored gates)
    rail_x, rail_w = 620, 300
    parts.append(f'  <path d="M 556 {r2_y + r2_h} V {r3_y + r3_h / 2:.1f} H {rail_x - 3}" class="edge"/>')
    parts.append(f'  <text x="{rail_x - 10}" y="{r3_y + r3_h / 2 + 18:.1f}" text-anchor="end" class="sans note halo">first return trip</text>')
    parts.append(box(
        rail_x, r3_y, rail_w, r3_h,
        "Optional: Stargate Upgrades",
        ("Operating time, Duplex, Circuits, Rail", "Unlocks on first return trip"),
        "lime",
    ))

    # Down arrow from Fulgora gate into Phase 2
    z2_x, z2_y, z2_w, z2_h = 38, 412, 884, 218
    parts.append(arrow(c2_cx, r2_y + r2_h, c2_cx, z2_y - 3))
    parts.append(f'  <text x="{c2_cx - 10:.1f}" y="{r2_y + r2_h + 38:.1f}" text-anchor="end" class="sans edge-lbl halo">reveals Vulcanus, Gleba, and Aquilo gate addresses</text>')

    # ---------------- PHASE 2: FIVE-GATE PLANETARY NETWORK ----------------
    parts.append(f'  <rect x="{z2_x}" y="{z2_y}" width="{z2_w}" height="{z2_h}" fill="none" stroke="#d97706" stroke-width="1.75" stroke-dasharray="7 5"/>')
    parts.append(f'  <text x="{z2_x + 10}" y="{z2_y - 6}" class="mono tag orange halo">PHASE 2 · REMAINING THREE PLANETARY GATES (DIAL IN ANY ORDER)</text>')

    col_w, col_gap = 276, 14
    cols = [
        (52, "Vulcanus ancient gate",
         ("HW 2: Phase Stabilizer Arc", ("Tungsten stabilizer segment", "Recovered at Vulcanus gate outpost"), "orange"),
         ("DB 2: Galactic Ecliptic Telemetry", ("Galactic Plane Astrogation", "Galactic plane and 3D inclination"), "blue")),
        (52 + col_w + col_gap, "Gleba ancient gate",
         ("HW 3: Thermal Capacitor Arc", ("Thermal capacitor segment", "Recovered at Gleba gate outpost"), "orange"),
         ("DB 3: Interstellar Scale Metrics", ("Star-Chart Scale Calibration", "Scale units and erased Fulgoran exit"), "blue")),
        (52 + 2 * (col_w + col_gap), "Aquilo ancient gate",
         ("HW 4: Subspace Anchor Arc", ("Cryogenic anchor segment", "Recovered at Aquilo gate outpost"), "orange"),
         ("DB 4: Phase Offset & Checksum Data", ("Final Astrogation & Matrix Lock", "Phase offset, drift, and checksum"), "blue")),
    ]

    for cx0, cname, top_spec, bot_spec in cols:
        parts.append(f'  <text x="{cx0 + col_w/2:.1f}" y="432" text-anchor="middle" class="sans label-sm">{esc(cname)}</text>')
        parts.append(box(cx0, 440, col_w, 70, top_spec[0], top_spec[1], top_spec[2]))
        parts.append(f'  <line x1="{cx0 + col_w / 2:.1f}" y1="510.0" x2="{cx0 + col_w / 2:.1f}" y2="529.0" stroke="#171717" stroke-width="1.75"/>')
        parts.append(box(cx0, 529, col_w, 70, bot_spec[0], bot_spec[1], bot_spec[2]))

    parts.append('  <text x="52" y="618" class="sans note">One ancient gate per planet · any restored gate dials any discovered gate · 30-min Mechanoid raids hit 1–2 cleared gates</text>')

    # Optional player-craftable Stargates hanging under Phase 2 right edge
    pg_x, pg_y, pg_w, pg_h = 620, 646, 302, 68
    parts.append(arrow(pg_x + pg_w / 2, z2_y + z2_h, pg_x + pg_w / 2, pg_y - 3))
    parts.append(box(
        pg_x, pg_y, pg_w, pg_h,
        "Optional: Player-Craftable Stargates",
        ("Unlocks once all 5 ancient gates are restored", "Craft kits and build extra gates anywhere"),
        "lime",
    ))

    # ---------------- PHASE 3: PARALLEL ORBITAL FINALE (TWO STRAIGHT COLUMNS) ----------------
    left_x, col3_w = 56, 384
    right_x = 520
    left_cx = left_x + col3_w / 2    # 248
    right_cx = right_x + col3_w / 2  # 712

    y3_tag = 736
    y3_a = 748
    y3_b = 842
    y3_c = 936
    h3 = 70

    # Feeds from Phase 2 straight down into each column
    parts.append(arrow(left_cx, z2_y + z2_h, left_cx, y3_a - 3))
    parts.append(f'  <text x="{left_cx + 10}" y="672" class="sans edge-lbl halo">HW 1–4 + Orbital tech</text>')

    stack_y, stack_h = y3_a + 14, 72
    parts.append(arrow(560, z2_y + z2_h, 560, stack_y - 13, blue=True))
    parts.append('  <text x="550" y="672" text-anchor="end" class="sans edge-lbl blue halo">DB 1–4 (any order)</text>')

    # Column section tags
    parts.append(f'  <text x="{left_x}" y="{y3_tag}" class="mono tag orange halo">HARDWARE AND FLIGHT TRACK</text>')
    parts.append(f'  <text x="{right_x + col3_w}" y="{y3_tag}" text-anchor="end" class="mono tag blue halo">ASTROGATION AND DIALER TRACK</text>')

    # Left vertical column (Hardware & Flight)
    parts.append(box(
        left_x, y3_a, col3_w, h3,
        "Assemble Inter-Stellar Stargate",
        ("Align and merge HW 1–4 into one ring", "Space platform only · clear central opening"),
        "orange",
    ))
    parts.append(arrow(left_cx, y3_a + h3, left_cx, y3_b - 3))
    parts.append(box(
        left_x, y3_b, col3_w, h3,
        "Launch flagship to Shattered Planet",
        ("Depart while DB 4 research still runs", "Warp Drive · Space Lab · 12 fusion reactors"),
        "plain",
    ))
    parts.append(arrow(left_cx, y3_b + h3, left_cx, y3_c - 3))
    parts.append(f'  <text x="{left_cx + 10}" y="{y3_b + h3 + 17}" class="sans note halo">4,000,000 km voyage</text>')
    parts.append(box(
        left_x, y3_c, col3_w, h3,
        "Surplus capacitor charging",
        ("Charges from spare power in tachyon zone", "Defenses and Warp Drive keep priority"),
        "plain",
    ))

    # Right vertical column (Stacked parallel DB researches -> Codex & Coordinate Lock)
    parts.append(stacked_blue_box(
        right_x, stack_y, col3_w - 10, stack_h,
        "All 4 Databank researches complete",
        ("DB 1–4 researched in parallel in any order", "Planet or platform labs · tachyon-boosted"),
    ))
    dial_y, dial_h = y3_c - 4, 74
    parts.append(arrow(right_cx - 5, stack_y + stack_h, right_cx - 5, dial_y - 3, blue=True))
    parts.append(f'  <text x="{right_cx + 5}" y="{(stack_y + stack_h + dial_y)/2 + 4:.1f}" class="sans note blue halo">populates Fulgoran Codex</text>')
    parts.append(box(
        right_x, dial_y, col3_w, dial_h,
        "Fulgoran Codex and coordinate dialer",
        ("Convert ship black-box home-star reading", "Specific diagnostics on wrong entries"),
        "blue",
    ))

    # ---------------- PHASE 4: CONVERGENCE & HOMECOMING ----------------
    y4, h4 = 1036, 70
    win_x, win_w = 190, 580
    parts.append(box(
        win_x, y4, win_w, h4,
        "Exit portal opens → Homecoming",
        ("Inter-Stellar Stargate opens single-ring exit at 4,000,000 km", "Ends campaign · save stays open for continued play"),
        "core",
    ))

    parts.append(arrow(left_cx, y3_c + h3, left_cx, y4 - 3))
    parts.append(arrow(right_cx, dial_y + dial_h, right_cx, y4 - 3, blue=True))

    # ---------------- LEGEND ----------------
    ly = 1134
    legend_items = [
        (36, "#111111", "#111111", "Start / Victory"),
        (160, "#f6b365", "#171717", "Orbital hardware (HW 1–4)"),
        (352, "#ffffff", "#1d4ed8", "Databanks and Astrogation (boosted by Warp Drive tachyons)"),
        (754, "#e7f584", "#171717", "Optional logistics"),
    ]
    for lx, fill, stroke, text in legend_items:
        parts.append(f'  <rect x="{lx}" y="{ly - 9}" width="11" height="11" fill="{fill}" stroke="{stroke}" stroke-width="1.5"/>')
        parts.append(f'  <text x="{lx + 17}" y="{ly}" class="sans note">{esc(text)}</text>')

    parts.append('</svg>')
    return "\n".join(parts) + "\n"


def main() -> None:
    out_path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_OUT
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(build_svg(), encoding="utf-8")
    print(f"wrote {out_path}")


if __name__ == "__main__":
    main()
