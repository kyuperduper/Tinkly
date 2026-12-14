from playwright.sync_api import sync_playwright
import pathlib

EXE = "/workspace/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell"
ROOT = pathlib.Path("/workspace/Tinkly")
svg = (ROOT / "icons" / "icon.svg").read_text(encoding="utf-8")

# maskable: full-bleed background with content inside the safe zone (80%)
inner = svg.split("<rect x=\"0\" y=\"0\" width=\"512\" height=\"512\" rx=\"112\" fill=\"url(#bg)\"/>", 1)
maskable = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#F5804F"/><stop offset="1" stop-color="#E2541F"/></linearGradient></defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <g transform="translate(256,256) scale(0.78) translate(-256,-256)">
    <g fill="#FFF6EC"><circle cx="184" cy="206" r="34"/><circle cx="328" cy="206" r="34"/></g>
    <path d="M164 300c24 40 60 60 92 60s68-20 92-60" fill="none" stroke="#FFF6EC" stroke-width="30" stroke-linecap="round"/>
  </g>
</svg>"""

jobs = [
    (svg, 512, ROOT / "icons" / "icon-512.png"),
    (svg, 192, ROOT / "icons" / "icon-192.png"),
    (maskable, 512, ROOT / "icons" / "icon-maskable-512.png"),
]

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE, args=["--no-sandbox"])
    for source, size, out in jobs:
        sized = source.replace('width="512" height="512"', f'width="{size}" height="{size}"', 1)
        pg = b.new_page(viewport={"width": size, "height": size}, device_scale_factor=1)
        pg.set_content(
            f'<html><body style="margin:0;background:transparent">{sized}</body></html>'
        )
        pg.set_viewport_size({"width": size, "height": size})
        pg.locator("svg").first.screenshot(path=str(out), omit_background=True)
        print("wrote", out, out.stat().st_size)
        pg.close()
    b.close()
