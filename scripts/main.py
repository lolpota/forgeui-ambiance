"""
ForgeUI Ambiance — Settings Tab
Provides a Gradio settings UI for configuring the Ambiance theme.
Uses the v2 pattern: CSS/JS are auto-loaded; this file only adds the tab.
"""

import os
import json
import gradio as gr
from modules import scripts, script_callbacks

# ─────────────────────────────────────────────────────────────
#  PATHS
# ─────────────────────────────────────────────────────────────
EXTENSION_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG_PATH = os.path.join(EXTENSION_DIR, "ambiance_config.json")

# ─────────────────────────────────────────────────────────────
#  DEFAULT CONFIG
# ─────────────────────────────────────────────────────────────
DEFAULT_CONFIG = {
    "accentColor": "#7c3aed",
    "accentLight": "#a78bfa",
    "accentGlow": "rgba(124,58,237,0.30)",
    "blurIntensity": 14,
    "orbsEnabled": True,
    "animationsEnabled": True,
    "rippleEnabled": True,
    "glowOnHover": True,
    "compactMode": False,
}

ACCENT_PRESETS = {
    "Violet (default)": ("#7c3aed", "#a78bfa", "rgba(124,58,237,0.30)"),
    "Sky Blue":         ("#0ea5e9", "#7dd3fc", "rgba(14,165,233,0.28)"),
    "Rose":             ("#e11d48", "#fb7185", "rgba(225,29,72,0.28)"),
    "Emerald":          ("#059669", "#34d399", "rgba(5,150,105,0.28)"),
    "Amber":            ("#d97706", "#fbbf24", "rgba(217,119,6,0.28)"),
    "Pink":             ("#c026d3", "#e879f9", "rgba(192,38,211,0.28)"),
    "Indigo":           ("#4338ca", "#818cf8", "rgba(67,56,202,0.30)"),
    "Teal":             ("#0d9488", "#5eead4", "rgba(13,148,136,0.28)"),
}


# ─────────────────────────────────────────────────────────────
#  CONFIG I/O
# ─────────────────────────────────────────────────────────────
def load_config() -> dict:
    """Load saved config, falling back to defaults."""
    try:
        if os.path.exists(CONFIG_PATH):
            with open(CONFIG_PATH, "r", encoding="utf-8") as f:
                saved = json.load(f)
            return {**DEFAULT_CONFIG, **saved}
    except Exception as e:
        print(f"[Ambiance] Could not load config: {e}")
    return dict(DEFAULT_CONFIG)


def save_config(cfg: dict) -> str:
    """Persist config to disk. Returns a status message."""
    try:
        with open(CONFIG_PATH, "w", encoding="utf-8") as f:
            json.dump(cfg, f, indent=2)
        return "✅ Settings saved — reload the page to apply all changes."
    except Exception as e:
        return f"❌ Save failed: {e}"


# ─────────────────────────────────────────────────────────────
#  SETTINGS TAB UI
# ─────────────────────────────────────────────────────────────
def on_ui_tabs():
    cfg = load_config()

    with gr.Blocks(analytics_enabled=False, elem_id="ambiance_settings_tab") as tab:

        gr.Markdown("""
# ✨ ForgeUI Ambiance

A modern glassmorphism theme — frosted glass surfaces, ambient gradient orbs,
glowing scrollbars, smooth animations, and an elegant dark design system.

---
        """)

        # ── Accent color ──────────────────────────────────────────
        with gr.Group():
            gr.Markdown("### 🎨 Accent Color")

            preset_names = list(ACCENT_PRESETS.keys())
            accent_preset = gr.Dropdown(
                label="Preset",
                choices=preset_names,
                value="Violet (default)",
                info="Choose a preset or enter custom hex values below.",
            )

            with gr.Row():
                accent_color = gr.Textbox(
                    label="Primary accent (hex)",
                    value=cfg.get("accentColor", DEFAULT_CONFIG["accentColor"]),
                    placeholder="#7c3aed",
                    max_lines=1,
                )
                accent_light = gr.Textbox(
                    label="Light accent (hex)",
                    value=cfg.get("accentLight", DEFAULT_CONFIG["accentLight"]),
                    placeholder="#a78bfa",
                    max_lines=1,
                )

        # ── Effects ───────────────────────────────────────────────
        with gr.Group():
            gr.Markdown("### 🌫️ Effects")

            blur_intensity = gr.Slider(
                label="Glassmorphism blur (px)",
                minimum=4,
                maximum=32,
                step=1,
                value=cfg.get("blurIntensity", DEFAULT_CONFIG["blurIntensity"]),
                info="Controls frosted-glass blur intensity across all surfaces.",
            )

            with gr.Row():
                orbs_enabled = gr.Checkbox(
                    label="Ambient background orbs",
                    value=cfg.get("orbsEnabled", DEFAULT_CONFIG["orbsEnabled"]),
                    info="Slowly drifting colored orbs behind the UI.",
                )
                animations_enabled = gr.Checkbox(
                    label="Animations & transitions",
                    value=cfg.get("animationsEnabled", DEFAULT_CONFIG["animationsEnabled"]),
                    info="Fade-ins, hover lifts, gradient shifts.",
                )

            with gr.Row():
                ripple_enabled = gr.Checkbox(
                    label="Button ripple effect",
                    value=cfg.get("rippleEnabled", DEFAULT_CONFIG["rippleEnabled"]),
                    info="Material-style ripple on button clicks.",
                )
                glow_on_hover = gr.Checkbox(
                    label="Glow on hover",
                    value=cfg.get("glowOnHover", DEFAULT_CONFIG["glowOnHover"]),
                    info="Glowing box-shadow on interactive elements.",
                )

        # ── Layout ────────────────────────────────────────────────
        with gr.Group():
            gr.Markdown("### 📐 Layout")

            compact_mode = gr.Checkbox(
                label="Compact mode",
                value=cfg.get("compactMode", DEFAULT_CONFIG["compactMode"]),
                info="Reduce padding/spacing for denser layouts. Shortcut: Alt+Shift+C",
            )

        # ── Actions ───────────────────────────────────────────────
        with gr.Row():
            save_btn = gr.Button("💾 Save Settings", variant="primary")
            reset_btn = gr.Button("↩ Reset Defaults", variant="secondary")
            preview_btn = gr.Button("👁 Live Preview", variant="secondary")

        status_box = gr.Textbox(
            label="Status",
            interactive=False,
            value="",
            max_lines=2,
        )

        # ── Info panel ────────────────────────────────────────────
        gr.Markdown("""
---

### How it works

| File | Purpose |
|------|---------|
| `style.css` | Full design system — ForgeUI auto-loads this |
| `javascript/ambiance.js` | Orbs, ripples, animations — auto-loaded |
| `scripts/main.py` | This settings tab only |

### Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `Alt + Shift + C` | Toggle compact mode |
| `Alt + Shift + O` | Toggle ambient orbs |

### Troubleshooting

1. Settings save to `ambiance_config.json` in the extension folder.
2. **Reload the page** after saving to apply changes.
3. Live Preview applies to the current page without a reload.
4. Clear browser cache if styles don't update.
        """)

        # ── Preset → fill color fields ────────────────────────────
        def on_preset_change(preset_name):
            if preset_name in ACCENT_PRESETS:
                primary, light, _ = ACCENT_PRESETS[preset_name]
                return primary, light
            return gr.update(), gr.update()

        accent_preset.change(
            fn=on_preset_change,
            inputs=[accent_preset],
            outputs=[accent_color, accent_light],
        )

        # ── Save ─────────────────────────────────────────────────
        def on_save(preset, color, light, blur, orbs, anims, ripple, glow, compact):
            glow_val = ACCENT_PRESETS.get(preset, (color, light, "rgba(124,58,237,0.30)"))[2]
            cfg_to_save = {
                "accentColor": color.strip() or DEFAULT_CONFIG["accentColor"],
                "accentLight": light.strip() or DEFAULT_CONFIG["accentLight"],
                "accentGlow": glow_val,
                "blurIntensity": int(blur),
                "orbsEnabled": bool(orbs),
                "animationsEnabled": bool(anims),
                "rippleEnabled": bool(ripple),
                "glowOnHover": bool(glow),
                "compactMode": bool(compact),
            }
            return save_config(cfg_to_save)

        save_btn.click(
            fn=on_save,
            inputs=[
                accent_preset, accent_color, accent_light,
                blur_intensity,
                orbs_enabled, animations_enabled, ripple_enabled, glow_on_hover,
                compact_mode,
            ],
            outputs=[status_box],
        )

        # ── Reset ────────────────────────────────────────────────
        def on_reset():
            d = DEFAULT_CONFIG
            return (
                "Violet (default)",
                d["accentColor"],
                d["accentLight"],
                d["blurIntensity"],
                d["orbsEnabled"],
                d["animationsEnabled"],
                d["rippleEnabled"],
                d["glowOnHover"],
                d["compactMode"],
                "↩ Reset to defaults — click Save to persist.",
            )

        reset_btn.click(
            fn=on_reset,
            inputs=[],
            outputs=[
                accent_preset, accent_color, accent_light,
                blur_intensity,
                orbs_enabled, animations_enabled, ripple_enabled, glow_on_hover,
                compact_mode,
                status_box,
            ],
        )

        # ── Live preview via JS ───────────────────────────────────
        def on_preview(preset, color, light, blur, orbs, anims, ripple, glow, compact):
            glow_val = ACCENT_PRESETS.get(preset, (color, light, "rgba(124,58,237,0.30)"))[2]
            preview_cfg = {
                "accentColor": color.strip() or DEFAULT_CONFIG["accentColor"],
                "accentLight": light.strip() or DEFAULT_CONFIG["accentLight"],
                "accentGlow": glow_val,
                "blurIntensity": int(blur),
                "orbsEnabled": bool(orbs),
                "animationsEnabled": bool(anims),
                "rippleEnabled": bool(ripple),
                "glowOnHover": bool(glow),
                "compactMode": bool(compact),
            }
            cfg_json = json.dumps(preview_cfg)
            return f"👁 Previewing — {color} accent, {blur}px blur."

        preview_btn.click(
            fn=on_preview,
            inputs=[
                accent_preset, accent_color, accent_light,
                blur_intensity,
                orbs_enabled, animations_enabled, ripple_enabled, glow_on_hover,
                compact_mode,
            ],
            outputs=[status_box],
            js="""
(preset, color, light, blur, orbs, anims, ripple, glow, compact, ...args) => {
    const cfg = {
        accentColor: color,
        accentLight: light,
        accentGlow: 'rgba(124,58,237,0.30)',
        blurIntensity: blur,
        orbsEnabled: orbs,
        animationsEnabled: anims,
        rippleEnabled: ripple,
        glowOnHover: glow,
        compactMode: compact,
    };
    if (window.AmbianceConfig) {
        window.AmbianceConfig.save(cfg);
    }
    return [preset, color, light, blur, orbs, anims, ripple, glow, compact];
}
""",
        )

    return [(tab, "✨ Ambiance", "ambiance_settings")]


# ─────────────────────────────────────────────────────────────
#  SCRIPT CLASS (required by ForgeUI for scripts/ files)
# ─────────────────────────────────────────────────────────────
class AmbianceScript(scripts.Script):
    """Minimal script hook — theme is applied via CSS/JS auto-loading."""

    def title(self):
        return "ForgeUI Ambiance"

    def show(self, is_img2img):
        return scripts.AlwaysVisible

    def after_component(self, component, **kwargs):
        pass


# ─────────────────────────────────────────────────────────────
#  REGISTER
# ─────────────────────────────────────────────────────────────
try:
    script_callbacks.on_ui_tabs(on_ui_tabs)
    print("[Ambiance] Extension loaded — style.css and javascript/ambiance.js auto-loaded by ForgeUI.")
except Exception as e:
    print(f"[Ambiance] Warning during registration: {e}")
