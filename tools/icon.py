#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Makes every size of the icon from ports/icon.svg.

    python3 tools/icon.py

It needs Pillow and Playwright, and Google Chrome or Chromium (CHROME=/path/to/it when it is somewhere else).
Change ports/icon.svg, run this, and the app, the website and all three systems have the new icon.
"""
import base64, io, os, re, shutil

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
at = lambda p: os.path.join(ROOT, p)
SVG = open(at("ports/icon.svg"), encoding="utf-8").read()
FULL = re.sub(r' rx="\d+"', "", SVG)  # without round corners, for systems that cut it themselves
FONT = base64.b64encode(open(at("web/fonts/lx/anton-latin.woff2"), "rb").read()).decode()


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME") or shutil.which("google-chrome") or shutil.which("chromium"))
        page = b.new_page()

        def shot(html, w, h):
            page.set_viewport_size({"width": w, "height": h})
            page.set_content(f'<style>*{{margin:0}}html,body{{width:{w}px;height:{h}px;overflow:hidden;background:transparent}}svg{{display:block;position:absolute}}</style>{html}')
            page.evaluate("()=>document.fonts.ready")
            return Image.open(io.BytesIO(page.screenshot(omit_background=True))).convert("RGBA")

        def icon(size, share=1.0, svg=SVG):
            """share: how much of the picture the icon fills."""
            k = round(size * share)
            e = (size - k) // 2
            return shot(svg.replace("<svg ", f'<svg width="{k}" height="{k}" style="left:{e}px;top:{e}px" ', 1), size, size)

        def save(im, path):
            im.save(at(path))
            print(f"{path}  {im.width} x {im.height}")

        save(icon(1024, 824 / 1024), "ports/icon.png")  # macOS leaves room around its icons
        save(icon(128), "ports/shared/icon-128.png")
        save(icon(192), "web/icon-192.png")
        save(icon(512), "web/icon-512.png")
        save(icon(512, 1, FULL), "web/icon-full.png")  # phones cut their own shape out of it
        for n in (48, 64, 128, 256, 512):
            save(icon(n), f"ports/linux/icons/{n}.png")
        for n in (44, 50, 150):
            save(icon(n), f"ports/windows/store/logo-{n}.png")
        sizes = (256, 128, 64, 48, 40, 32, 24, 20, 16)
        big = re.sub(r'viewBox="0 0 512 512"', 'viewBox="44 44 424 424"', FULL).replace("<svg ", '<svg overflow="hidden" ', 1)  # the marks fill more of it when it is tiny
        every = [icon(n, 1, big if n < 33 else SVG) for n in sizes]
        for im in every:  # and it stays round there
            if im.width < 33:
                m = icon(im.width).getchannel("A")
                im.putalpha(m)
        every[0].save(at("ports/windows/lyrics.ico"), sizes=[(n, n) for n in sizes], append_images=every[1:])
        print("ports/windows/lyrics.ico")
        # the side of the Windows installer
        marks = "".join(re.findall(r"<path .*?/>", SVG))
        side = shot(
            f"<style>@font-face{{font-family:P;src:url(data:font/woff2;base64,{FONT})}}body{{background:#ff4f7d!important}}"
            "b{position:absolute;left:18px;bottom:16px;font:400 34px/1 P;color:#fff6ea}</style>"
            f'<svg viewBox="104 118 304 270" width="128" style="left:18px;top:26px">{marks}</svg><b>Lyrics</b>',
            164,
            314,
        )
        save(side.convert("RGB"), "ports/windows/welcome.bmp")
        b.close()


if __name__ == "__main__":
    main()
