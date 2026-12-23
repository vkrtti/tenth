#!/usr/bin/env python3
"""Does the page still start? Run before pushing any change to index.html:  python3 tools/smoke.py
Needs playwright (pip install playwright; python3 -m playwright install chromium)."""
import os
import sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))

    def serve(r):
        u = r.request.url
        path = os.path.join(ROOT, (u.split('x.test/')[1].split('?')[0] or 'index.html')) if 'x.test/' in u else ''
        return r.fulfill(path=path) if path and os.path.isfile(path) else r.abort()
    pg.route('**/*', serve)
    pg.goto('http://x.test/?audit')
    pg.wait_for_timeout(2000)
    cats = pg.locator('#groups button').count()
    hook = pg.evaluate("typeof T === 'object' && !!T.weekly && typeof T.weekly.cats === 'function'")
    b.close()
print('categories', cats, '| check hook', hook, '| errors', errs)
sys.exit(0 if cats >= 37 and hook and not errs else 'FAILED: do not push')
