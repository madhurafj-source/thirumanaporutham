#!/usr/bin/env python3
"""
Daily social post kit: renders today's panchangam image card + Tamil caption.
Output: daily/<YYYY-MM-DD>-<city>.png and .txt (served at https://madhuraporutham.com/daily/...)

Usage (from repo root):  python3 tools/make-daily-card.py [YYYY-MM-DD] [city-id]
Defaults: tomorrow's date in IST (the task runs early morning, so use today's date explicitly), city chennai.
Needs: playwright (python) + a Chrome/Chromium; installs Tamil fonts from npm if missing.
"""
import base64, datetime, http.server, os, shutil, socketserver, subprocess, sys, threading, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ist = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
date = sys.argv[1] if len(sys.argv) > 1 else datetime.datetime.now(ist).date().isoformat()
city = sys.argv[2] if len(sys.argv) > 2 else 'chennai'


def ensure_fonts():
    """Headless Chrome needs real Tamil fonts installed locally (Google Fonts may be unreachable)."""
    out = subprocess.run(['fc-list'], capture_output=True, text=True).stdout
    if 'Catamaran' in out and 'Noto Serif Tamil' in out:
        return
    d = '/tmp/fontsrc'
    os.makedirs(d, exist_ok=True)
    subprocess.run('npm init -y >/dev/null 2>&1; npm i @fontsource/catamaran @fontsource/noto-serif-tamil >/dev/null 2>&1', shell=True, cwd=d)
    fdir = os.path.expanduser('~/.fonts'); os.makedirs(fdir, exist_ok=True)
    from fontTools.ttLib import TTFont  # pip install fonttools brotli
    for pkg, pat in [('catamaran', 'catamaran-tamil-'), ('noto-serif-tamil', 'noto-serif-tamil-tamil-')]:
        fdir_src = os.path.join(d, 'node_modules/@fontsource', pkg, 'files')
        for fn in os.listdir(fdir_src):
            if fn.startswith(pat) and fn.endswith('-normal.woff2') and any(w in fn for w in ('-400-', '-600-', '-800-')):
                t = TTFont(os.path.join(fdir_src, fn)); t.flavor = None
                t.save(os.path.join(fdir, fn.replace('.woff2', '.ttf')))
    subprocess.run(['fc-cache', '-f'], capture_output=True)


def chrome_path():
    for p in ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']:
        if os.path.exists(p):
            return p
    return None


def main():
    ensure_fonts()
    os.chdir(ROOT)
    handler = lambda *a, **k: http.server.SimpleHTTPRequestHandler(*a, directory=ROOT, **k)
    httpd = socketserver.TCPServer(('127.0.0.1', 0), handler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        exe = chrome_path()
        b = p.chromium.launch(executable_path=exe, args=['--no-sandbox']) if exe else p.chromium.launch(args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 1100, 'height': 900})
        pg.route('**/googletagmanager.com/**', lambda r: r.abort())
        pg.route('**/connect.facebook.net/**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{port}/panchangam/?date={date}&city={city}')
        pg.wait_for_selector('.pc-head', timeout=20000)
        pg.wait_for_timeout(800)
        data_url = pg.evaluate("window.PanchangamCard.make(window.__pc.r, window.__pc.city.ta).then(o => o.url)")
        caption = urllib.parse.unquote(pg.get_attribute('#pcWa', 'href').split('text=', 1)[1])
        b.close()
    httpd.shutdown()
    os.makedirs('daily', exist_ok=True)
    base = f'daily/{date}-{city}'
    with open(base + '.png', 'wb') as f:
        f.write(base64.b64decode(data_url.split(',', 1)[1]))
    caption = caption.replace(f'http://127.0.0.1:{port}', 'https://madhuraporutham.com')
    with open(base + '.txt', 'w') as f:
        f.write(caption + '\n')
    shutil.copyfile(base + '.png', 'daily/latest.png')
    shutil.copyfile(base + '.txt', 'daily/latest.txt')
    # keep only the last 14 days of cards
    files = sorted(fn for fn in os.listdir('daily') if fn[:4].isdigit())
    days = sorted({fn[:10] for fn in files})
    for old in days[:-14]:
        for fn in files:
            if fn.startswith(old):
                os.remove(os.path.join('daily', fn))
    print(base + '.png')
    print(caption)


if __name__ == '__main__':
    main()
