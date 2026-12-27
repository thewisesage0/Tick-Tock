"""The exploded view, heated hand, product photos and close-ups: python scenes.py explode|heat|beauty|macro [scale]."""
import os, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from models import *
import watch as W
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'); g = sys.argv[1]; k = float(sys.argv[2]) if len(sys.argv) > 2 else 1; t0 = time.time()
AX = (0, -.8645, .5026)
# colours steel passes through as it is heated, as thin oxide films (linear RGB)
TEMPER = {20: (.74, .75, .77), 225: (.80, .66, .36), 250: (.68, .33, .07), 270: (.30, .06, .09), 283: (.16, .025, .22), 300: (.012, .050, .44), 330: (.20, .36, .52)}


def go(name, res, build, cam, show, ghosts=(), samples=64, mode='day', transparent=True):
    f = f'{OUT}/{name}.png'
    if os.path.exists(f) and k == 1: return
    reset(); setup(int(samples * (.55 if k == 1 else .35)), transparent=transparent); bpy.context.scene.cycles.adaptive_threshold = .04
    if mode == 'day': env('studio'); lights()
    build()
    if mode == 'night': night()
    bpy.context.scene.cycles.film_transparent_glass = True
    r = (round(res[0] * k), round(res[1] * k)); cam(r); t = time.time(); shoot(f if k == 1 else f.replace('/out/', '/pre/'), show, ghosts)
    print(name, round(time.time() - t, 1), 's  total', round(time.time() - t0), flush=True)


os.makedirs(OUT.replace('/out', '/pre'), exist_ok=True)
if g == 'explode':
    def b(): nebula('chrome', None); crystal(); rotor(); set_time(10, 9, 34)
    layers = {'back': ['back'], 'case': ['case', 'crown'], 'rotor': ['rotor'], 'movement': ['movement', 'balance', 'cock'], 'dial': ['dial'], 'hands': ['hour', 'minute', 'second'], 'bezel': ['bezel'], 'crystal': ['crystal']}
    for n, ps in layers.items(): go('ex-' + n, (1400, 952), b, lambda r: ortho(5.0, r, (0, 0, 0), AX), ps)
elif g == 'beauty':
    for n, f, a, tm in (('nebula', nebula, ('electric', 'calf-black'), (10, 9, 36)), ('aurum', aurum, ('rose', 'calf-cognac'), (10, 9, 36)), ('cyphrus', cyphrus, ('cyan', 'rubber-black'), (10, 9, 36))):
        def b(f=f, a=a, tm=tm): f(*a); set_time(*tm)
        go('beauty-' + n, (1800, 1500), b, lambda r: persp((3.3, -5.4, 6.6), (.05, -.10, -.1), 66, r), ALL)
elif g == 'macro':
    def b1(): aurum('rose'); set_time(10, 9, 34)
    def b2(): nebula('chrome'); set_time(10, 9, 38)
    def b3(): cyphrus('cyan'); set_time(10, 9, 36)
    go('macro-aurum', (2000, 1250), b1, lambda r: persp((-2.4, -3.6, 3.2), (-.05, -.35, .05), 88, r, fstop=.35), ALL, transparent=False, samples=90)
    go('macro-nebula', (1800, 1500), b2, lambda r: persp((2.3, -3.7, 3.0), (.10, -.45, .05), 92, r, fstop=.35), ALL, transparent=False, samples=96)
    go('macro-cyphrus', (1800, 1500), b3, lambda r: persp((2.6, -3.4, 3.1), (.15, .15, .05), 78, r, fstop=.5), ALL, mode='night', transparent=False, samples=90)
elif g == 'heat':
    for c, col in TEMPER.items():
        def b(col=col):
            hand('minute', 1.46, .13, .28, .200, mat('temper', col, 1, .13), False)
            W.P['minute'][-1]
        go(f'heat-{c}', (2000, 640), b, lambda r: persp((.55, -1.2, 3.5), (.02, .70, .21), 104, r, roll=pi / 2 - .10), ['minute'])
print('done', g, round(time.time() - t0))
