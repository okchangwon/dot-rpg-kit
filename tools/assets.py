"""Exports the built-in art to assets/: one PNG and one JSON per kind. Usage: python3 tools/assets.py (after tools/build.py)"""
import os, json, base64
from playwright.sync_api import sync_playwright
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_context(locale='en-US').new_page(); pg.goto('file://' + R + '/kit.html'); pg.wait_for_timeout(2500)
    for k in ('chars', 'monsters', 'objects', 'terrain', 'items', 'effects', 'extra'):
        u, j = pg.evaluate("k=>{const a=KIT.atlas(k);return [a.canvas.toDataURL('image/png'),a.json]}", k)
        open(f'{R}/assets/{k}.png', 'wb').write(base64.b64decode(u.split(',')[1])); open(f'{R}/assets/{k}.json', 'w', encoding='utf8', newline='\n').write(json.dumps(j, ensure_ascii=False, indent=1)); print(k, len(j['sprites']))
    b.close()
