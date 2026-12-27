"""Turn the raw renders into the small WebP layers the site loads. Safe to run any time: it packs what exists."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

W = os.path.dirname(os.path.abspath(__file__)); IN = W + '/' + (sys.argv[2] if len(sys.argv) > 2 else 'out') + '/'
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(W, '../src/assets/watch/')
os.makedirs(OUT, exist_ok=True); total = 0; missing = []


def save(im, name, q=84):
    global total
    im.save(OUT + name + '.webp', quality=q, alpha_quality=92, method=6); total += os.path.getsize(OUT + name + '.webp')


def scale(im, k): return im if k == 1 else im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)


def glow(im, r, amount):
    """Bloom round the lume, laid under and over the part it comes from."""
    a = np.asarray(im).astype(float) / 255; lum = a[..., 1] * a[..., 3]
    m = np.clip((lum - .45) * 3, 0, 1) * (a[..., 1] > a[..., 0] * 1.04)
    M = Image.fromarray((m * 255).astype('uint8'))
    g = np.asarray(M.filter(ImageFilter.GaussianBlur(r))).astype(float) / 255 * amount + np.asarray(M.filter(ImageFilter.GaussianBlur(r * .3))).astype(float) / 255 * amount * .8
    g = np.clip(g, 0, .9); col = np.array([.30, 1.0, .74])
    # screen the glow onto the part, and let it spill past the edge
    rgb = 1 - (1 - a[..., :3]) * (1 - g[..., None] * col * .8); al = a[..., 3] + (1 - a[..., 3]) * g
    rgb = np.where(a[..., 3:] > .02, (rgb * a[..., 3:] + col * (1 - a[..., 3:]) * g[..., None]) / np.maximum(al[..., None], 1e-4), col)
    return Image.fromarray((np.clip(np.dstack([rgb, al]), 0, 1) * 255).astype('uint8'), 'RGBA')


files = sorted(f[:-4] for f in os.listdir(IN) if f.endswith('.png'))
for n in files:
    im = Image.open(IN + n + '.png')
    kind = n.split('-')[0]; night = n.endswith('-night') and kind not in ('ex', 'heat', 'beauty', 'macro')
    if kind in ('case', 'dial', 'strap', 'balance', 'cock', 'hour', 'minute', 'second'):
        im = im.convert('RGBA')
        if kind == 'strap' and im.width != 762: im = im.resize((762, 3400), Image.LANCZOS)
        if night and kind in ('case', 'dial', 'hour', 'minute'): im = glow(im, 16, .75)
        # a big size for the opening and product page, a small one for phones and tiles
        save(im, n, 78 if kind in ('case', 'dial', 'strap') else 88)
        if kind in ('case', 'dial', 'strap'): save(scale(im, .5), n + '-s', 82)
        if kind in ('hour', 'minute', 'second') and n.endswith('-day') and n.split('-')[1] in ('rh', 'field'):
            a = im.getchannel('A').filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * .42)); s = Image.new('RGBA', im.size, (6, 9, 18, 0)); s.putalpha(a)
            save(scale(s, .5), 'shade-' + n[:-4], 60)
    elif kind == 'ex':
        im = im.convert('RGBA')
        if n == 'ex-crystal':  # keep only what the glass reflects
            a = np.asarray(im).astype(float) / 255; L = a[..., :3].max(-1); al = np.clip(np.maximum(L * a[..., 3] * 1.1, a[..., 3] * .10), 0, 1)
            col = np.ones((*L.shape, 3)) * .97
            # glass is only visible at its edge, so draw the edge: a thin cool line that reads on light and dark
            M = Image.fromarray(((a[..., 3] > .02) * 255).astype('uint8')); inner = np.asarray(M.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(2.2))) / 255.
            rim = np.clip(np.asarray(M.filter(ImageFilter.GaussianBlur(.8))) / 255. - inner, 0, 1) * .62; body = (np.asarray(M) / 255.) * .07
            tint = np.array([.40, .54, .74]); k = np.clip(rim + body, 0, 1); out = al + k * (1 - al)
            col = (col * al[..., None] + tint * (k * (1 - al))[..., None]) / np.maximum(out[..., None], 1e-4); al = out
            im = Image.fromarray((np.clip(np.dstack([col, al]), 0, 1) * 255).astype('uint8'), 'RGBA')
        save(im, n); save(scale(im, .5), n + '-s')
        if n == 'ex-case':  # the near wall sits in front of the parts inside it
            S = 1400 / 5.0; h, w = im.height, im.width; y, x = np.mgrid[0:h, 0:w]; X = (x - w / 2) / S; Y = -(y - h / 2) / S
            c = .16 * .8645; inside = (X / 1.5) ** 2 + ((Y - c) / (1.5 * .5026)) ** 2 < 1; near = (Y < c) & ~inside
            a = np.asarray(im).copy(); a[..., 3] = a[..., 3] * near; f = Image.fromarray(a, 'RGBA'); save(f, 'ex-front'); save(scale(f, .5), 'ex-front-s')
    elif kind == 'heat': save(im.convert('RGBA'), n, 80)
    elif kind == 'beauty': save(im.convert('RGBA'), n, 84); save(scale(im.convert('RGBA'), .5), n + '-s', 84)
    elif kind == 'macro': save(im.convert('RGB'), n, 80); save(scale(im.convert('RGB'), .5), n + '-s', 80)
print(len(files), 'renders ->', len(os.listdir(OUT)), 'files,', round(total / 1e6, 2), 'MB')
