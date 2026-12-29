# Pictures of the levels for the lobby: three views along the route, side by side. Runs in ForemanBox next to t.py of the race tests.
#   python maps.py [level id ...]   writes maps/<id>.jpg, copy them to assets/maps
import io, os
from t import *
from PIL import Image
ONLY = [a for a in sys.argv[1:] if a[0] != '-']; os.makedirs(TMP + '/maps', exist_ok=True)
VIEW = '''f => { const r = owt.s.level.meta.route, L = r.slice(1).map((p, i) => Math.hypot(...p.map((v, k) => v - r[i][k]))), all = L.reduce((a, b) => a + b, 0);
  const at = s => { s = Math.max(0, Math.min(all - 0.01, s)); for (let i = 0; ; i++) { if (s <= L[i]) return r[i].map((v, k) => v + (r[i + 1][k] - v) * s / L[i]); s -= L[i]; } };
  const s = f * all, a = at(s), b = at(s + 26); owt.view([a[0], a[1] + (f ? 1.2 : 3), a[2]], [b[0], b[1] + (f ? -0.5 : 0), b[2]]); }'''
with sync_playwright() as pw:
    b = browser(pw); p = P(b, 'M', w=800, h=450); ids = p.e("import('./src/data.js').then(m => m.LEVELS.map(l => l.id))"); log(ids)
    p.p.add_style_tag(content='body>*:not(canvas):not(:has(canvas)),main,#hud{visibility:hidden!important}')
    for i in ONLY or ids:
        p.e(f'owt.manual=false; owt.play("{i}")'); p.wait(f'owt.s.level && owt.s.level.meta.id==="{i}" || owt.s.screen==="play" && owt.s.sim', 60); p.p.wait_for_timeout(2500); p.e('owt.manual=true'); s = Image.new('RGB', (1200, 225))
        for k, f in enumerate((0, .36, .72)):
            p.p.evaluate(VIEW, f); s.paste(Image.open(io.BytesIO(p.p.screenshot())).convert('RGB').resize((400, 225), Image.LANCZOS), (400 * k, 0))
        s.save(f'{TMP}/maps/{i}.jpg', quality=80, optimize=True); log(i, os.path.getsize(f'{TMP}/maps/{i}.jpg'))
    b.close()
    a = [Image.open(f'{TMP}/maps/{i}.jpg') for i in ONLY or ids]; o = Image.new('RGB', (1200, 225 * len(a))); [o.paste(x, (0, 225 * k)) for k, x in enumerate(a)]; o.save(TMP + '/maps-all.png')
