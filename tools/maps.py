# Pictures of the levels: assets/maps/<id>.jpg (three views side by side, for the race lobby) and <id>-s.jpg (the best one, for the level list).
# In ForemanBox, with playwright and pillow (the python there is ~/owt/v/bin/python):  python tools/maps.py <folder of the built game> [level id ...]
# With --sheet every view goes into <folder>/<id>-all.jpg instead, 19 of them in rows of five from 2/22 to 20/22 of the route: to choose for PICK.
# A freestyle map gets its three views from VIEWS, and also <id>-top.jpg: the whole of arena.box from straight above, north up, without what is higher than arena.cut.
# Flies a camera along the route, drops views that are dark, flat or right in front of a wall, and takes the best three, far apart from each other.
import sys, os, io, functools, threading, http.server
from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(sys.argv[1]); OUT = os.path.join(ROOT, 'assets', 'maps'); os.makedirs(OUT, exist_ok=True); SHEET = '--sheet' in sys.argv; IDS = [a for a in sys.argv[2:] if a != '--sheet']
PICK = {'green-halt': [0.64, 0.86, 0.18], 'long-barrow': [0.68, 0.23, 0.91], 'weir-street': [0.09, 0.5, 0.68], 'switchbacks': [0.82, 0.45, 0.09], 'the-chimney': [0.09, 0.86, 0.45], 'rootworks': [0.14, 0.91, 0.59], 'hydro': [0.68, 0.45, 0.09], 'rush-hour': [0.5, 0.64, 0.14], 'pier-nineteen': [0.86, 0.18, 0.59], 'end-of-the-line': [0.82, 0.27, 0.64],
  'tall-timber': [0.32, 0.18, 0.73], 'open-cast': [0.55, 0.09, 0.36], 'windrow': [0.59, 0.45, 0.86], 'sinkhole': [0.14, 0.86, 0.5], 'rollers': [0.86, 0.23, 0.18], 'thin-ice': [0.86, 0.18, 0.64], 'storeys': [0.23, 0.45, 0.91], 'slow-freight': [0.59, 0.45, 0.23], 'clockwork': [0.32, 0.09, 0.86], 'cinder': [0.14, 0.91, 0.68],
  'boneyard': [0.09, 0.45, 0.77], 'quayside': [0.14, 0.64, 0.86], 'low-water': [0.27, 0.09, 0.82], 'lost-property': [0.59, 0.41, 0.77], 'low-bridge': [0.36, 0.82, 0.18],
  'the-comb': [0.18, 0.73, 0.55], 'evensong': [0.14, 0.82, 0.36], 'portcullis': [0.23, 0.41, 0.86], 'pipeworks': [0.14, 0.86, 0.27], 'cold-stack': [0.27, 0.45, 0.64],
  'hairline': [0.41, 0.18, 0.86], 'undercroft': [0.23, 0.45, 0.91], 'orrery': [0.18, 0.55, 0.82], 'curtain-up': [0.09, 0.23, 0.82], 'collider': [0.45, 0.14, 0.68], 'stone-rain': [0.82, 0.14, 0.91], 'going-up': [0.32, 0.18, 0.91], 'live-wire': [0.45, 0.23, 0.68], 'ice-run': [0.27, 0.68, 0.91], 'stormhold': [0.68, 0.36, 0.18]}
VIEWS = {'open-country': [([-70, 58, 96], [40, 24, -120]), ([-330, 60, -30], [-560, 10, 90]), ([340, 60, 40], [480, 48, -20])],
         'mine-cavern': [([-150, 90, 60], [60, 20, -60]), ([-370, -80, -20], [-470, -120, 200]), ([300, 60, -250], [420, 40, -370])],
  'sky-islands': [([-560, 420, 640], [-40, 300, 60]), ([-60, 300, -250], [0, 356, -470]), ([-190, 300, 380], [-395, 262, 255])]}  # freestyle map: camera from, to, the best one first
# level id: places along the route (0 to 1) chosen by hand, the best one first
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
STUB = '(()=>{const no=function(){return Promise.resolve()};Element.prototype.requestPointerLock=no;Document.prototype.exitPointerLock=function(){};Element.prototype.requestFullscreen=no})()'  # never grab a real mouse
# returns how much room there is ahead
VIEW = '''f => { const r = owt.s.level.meta.route, L = r.slice(1).map((p, i) => Math.hypot(...p.map((v, k) => v - r[i][k]))), all = L.reduce((a, b) => a + b, 0);
  const at = s => { s = Math.max(0, Math.min(all - 0.01, s)); for (let i = 0; ; i++) { if (s <= L[i]) return r[i].map((v, k) => v + (r[i + 1][k] - v) * s / L[i]); s -= L[i]; } };
  const s = f * all, a = at(s), b = at(s + 30), V = owt.gfx.cam.position.constructor, p = new V(a[0], a[1] + 1.2, a[2]), d = new V(b[0], b[1] - 0.5, b[2]).sub(p).normalize(), W = owt.s.level.world, h = W.ray(p, d, 200); let side = 99; const q = new V();
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0.7, 0.5], [-0.7, 0.5]]) { q.set(d.x - d.z * x, d.y + y, d.z + d.x * x).normalize(); const k = W.ray(p, q, 60); if (k) side = Math.min(side, k.distance); }
  owt.view(p.toArray(), [b[0], b[1] - 0.5, b[2]]); return [h ? h.distance : 200, side, Math.abs(d.y)]; }'''
def score(im, room, side, steep):  # bright, many colours, something standing out, not nose to the wall
    s = im.resize((80, 45)); g = ImageStat.Stat(s.convert('L')); c = ImageStat.Stat(s); m = g.mean[0]; spread = sum(c.stddev) / 3
    v = spread + 0.35 * min(m, 130) + 0.3 * ImageStat.Stat(s.convert('HSV').split()[1]).mean[0] * (m > 50)
    return v - (30 if room < 22 else 0) - (30 if side < 5 else 0) - 50 * max(0, steep - 0.55)
with sync_playwright() as pw:
    b = pw.chromium.launch(headless=True, args=['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 800, 'height': 450}); c.add_init_script(STUB); p = c.new_page()
    p.goto(f'http://127.0.0.1:{srv.server_port}/', timeout=120000, wait_until='commit'); p.wait_for_function('window.owt && owt.s.screen!=="load"', timeout=120000); ids = p.evaluate("[...document.querySelectorAll('#oPick option')].map(o => o.value).slice(1)")
    p.add_style_tag(content='body>*:not(canvas):not(:has(canvas)),main,#hud{visibility:hidden!important}')
    for i in IDS or ids:
        p.evaluate(f'owt.manual=false; owt.play("{i}")'); p.wait_for_function(f'owt.s.level && owt.s.level.id==="{i}" && owt.s.screen==="fly"', timeout=120000); p.wait_for_timeout(1500); p.evaluate('owt.manual=true'); l = []
        arena = p.evaluate('owt.s.level.meta.arena || null')
        if arena:
            for a, t in VIEWS[i]: p.evaluate('([a, t]) => { for (let k = 0; k < 2; k++) { owt.view(a, t); owt.arena.look?.update(5, owt.gfx.cam); } owt.view(a, t); }', [a, t]); l.append(Image.open(io.BytesIO(p.screenshot(timeout=120000))).convert('RGB').resize((400, 225), Image.LANCZOS))
            s = Image.new('RGB', (1200, 225)); [s.paste(x, (400 * k, 0)) for k, x in enumerate(l)]; s.save(f'{OUT}/{i}.jpg', quality=80, optimize=True); l[0].resize((192, 108), Image.LANCZOS).save(f'{OUT}/{i}-s.jpg', quality=78, optimize=True)
            a, z = arena['box']; w, h = z[0] - a[0], z[2] - a[2]; k = 900 / max(w, h); p.set_viewport_size({'width': round(w * k), 'height': round(h * k)}); p.wait_for_timeout(400)
            p.evaluate('''([a, z, cut]) => { owt.gfx.level.children.forEach(c => { c.visible = true; }); const c = owt.gfx.cam, w = (z[0] - a[0]) / 2, h = (z[2] - a[2]) / 2, top = Math.min(cut ?? 9999, z[1] + 200), f = top - a[1] + 300; c.up.set(0, 0, -1); c.updateProjectionMatrix = () => {}; c.projectionMatrix.set(1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / f, -1, 0, 0, 0, 1); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); const m = [(a[0] + z[0]) / 2, top, (a[2] + z[2]) / 2]; for (let k = 0; k < 2; k++) owt.view(m, [m[0], 0, m[2]]); }''', [a, z, arena.get('cut')])
            im = Image.open(io.BytesIO(p.screenshot(timeout=120000))).convert('RGB'); im.resize((round(w * k * 0.8), round(h * k * 0.8)), Image.LANCZOS).save(f'{OUT}/{i}-top.jpg', quality=80, optimize=True); print(i, 'freestyle', flush=True)
            p.set_viewport_size({'width': 800, 'height': 450}); p.reload(wait_until='commit'); p.wait_for_function('window.owt && owt.s.screen!=="load"', timeout=120000); p.add_style_tag(content='body>*:not(canvas):not(:has(canvas)),main,#hud{visibility:hidden!important}'); continue
        for f in (not SHEET and PICK.get(i)) or [k / 22 for k in range(2, 21)]:
            how = p.evaluate(VIEW, f); im = Image.open(io.BytesIO(p.screenshot(timeout=120000))).convert('RGB').resize((400, 225), Image.LANCZOS); l.append((score(im, *how), f, im))
        if SHEET: s = Image.new('RGB', (2000, 900)); [s.paste(x[2], (k % 5 * 400, k // 5 * 225)) for k, x in enumerate(l)]; s.save(f'{ROOT}/{i}-all.jpg', quality=80); print(i, flush=True); continue
        if i in PICK: best = l[:3]
        else:
            best = []
            for x in sorted(l, key=lambda x: -x[0]):
                if len(best) < 3 and all(abs(x[1] - y[1]) > 0.17 for y in best): best.append(x)
        s = Image.new('RGB', (1200, 225)); [s.paste(x[2], (400 * k, 0)) for k, x in enumerate(best)]; s.save(f'{OUT}/{i}.jpg', quality=80, optimize=True); best[0][2].resize((192, 108), Image.LANCZOS).save(f'{OUT}/{i}-s.jpg', quality=78, optimize=True)
        print(i, [round(x[1], 2) for x in best], os.path.getsize(f'{OUT}/{i}.jpg'), os.path.getsize(f'{OUT}/{i}-s.jpg'), flush=True)
    b.close()
