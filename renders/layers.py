"""Every layer of every watch, by day and by night: python layers.py small|fronts|straps [day|night]. Skips finished files."""
import os, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from models import *
S = 340; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
g = sys.argv[1]; t0 = time.time()


def fresh(mode, samples=26):
    reset(); setup(samples); bpy.context.scene.cycles.adaptive_threshold = .05
    if mode == 'day': env('studio'); lights()


def shot(name, mode, build, show, ghosts, c, w, h, s=S, cover=()):
    strap = name.startswith('strap'); s = (230 if mode == 'day' else 150) if strap else s
    f = f'{OUT}/{name}-{mode}.png'
    if os.path.exists(f): return
    fresh(mode, 18 if strap or mode == 'night' else 26); build()
    if mode == 'night': night()
    ortho(w, (round(w * s), round(h * s)), c); t = time.time(); shoot(f, show, ghosts, cover); print(f'{name}-{mode}', round(time.time() - t, 1), 's  total', round(time.time() - t0), flush=True)


MODES = tuple(sys.argv[2:]) or ('day', 'night')
if g == 'fronts':
    for mode in MODES:
        for tag, f in (('steel', lambda: nebula('chrome', None)), ('ti', lambda: cyphrus('cyan', None)), ('rose', lambda: aurum('rose', None)), ('yellow', lambda: aurum('yellow', None)), ('plat', lambda: aurum('plat', None))):
            shot('case-' + tag, mode, f, ['case', 'bezel', 'crown'], ['dial'], (0, 0), 5.0, 5.0)
        for v, f in [(v, lambda v=v: nebula(v, None)) for v in ('chrome', 'electric', 'aurora')] + [(v, lambda v=v: cyphrus(v, None)) for v in ('cyan', 'night', 'ember')] + [('sk-' + v, lambda v=v: aurum(v, None)) for v in ('rose', 'yellow', 'plat')]:
            shot('dial-' + v, mode, f, ['dial', 'movement'], ['case', 'bezel'], (0, 0), 3.5, 3.5)
elif g == 'small':
    for mode in MODES:
        for tag, f in (('steel', lambda: nebula('chrome', None)), ('rose', lambda: aurum('rose', None)), ('yellow', lambda: aurum('yellow', None)), ('plat', lambda: aurum('plat', None))):
            shot('cock-' + tag, mode, f, ['cock'], ['bezel', 'movement'], (-.31, -.80), 1.0, .4, cover=['dial'])
        shot('balance', mode, lambda: nebula('chrome', None), ['balance'], ['dial', 'bezel'], BAL, .84, .84)
        for tag, f in (('blued', lambda: nebula('chrome', None)), ('rh', lambda: nebula('electric', None)), ('field', lambda: cyphrus('cyan', None)), ('rose', lambda: aurum('rose', None)), ('yellow', lambda: aurum('yellow', None)), ('plat', lambda: aurum('plat', None))):
            for p in ('hour', 'minute', 'second'): shot(f'{p}-{tag}', mode, f, [p], [], (0, 0), .9, 3.3)
elif g == 'straps':
    for mode in MODES:
        for st in STRAPS: shot('strap-' + st, mode, lambda st=st: STRAPS[st](), ['strap'], [], (0, 0), 2.24, 10.0)
print('done', g, round(time.time() - t0))
