"""The three watches, and every colour, metal and strap they come in."""
from watch import *
import watch as W
INK, INKD = (.86, .88, .92), (.05, .07, .12)
rh = lambda: polished(RHOD, 'rh'); bl = lambda: polished(BLUED, 'blued')
STRAPS = {
    'calf-black': lambda: strap('leather', (.010, .011, .013), (.30, .33, .37)), 'calf-cognac': lambda: strap('leather', (.17, .055, .018), (.62, .45, .28)),
    'rubber-black': lambda: strap('rubber', (.012, .012, .014)), 'textile-navy': lambda: strap('textile', (.012, .028, .075), (.10, .16, .30)), 'textile-black': lambda: strap('textile', (.014, .015, .017), (.16, .17, .18)),
    'bracelet-steel': lambda: strap('bracelet', (STEEL, 'steel')), 'bracelet-ti': lambda: strap('bracelet', (TI, 'ti')),
    'bracelet-rose': lambda: strap('bracelet', (ROSE, 'rose')), 'bracelet-yellow': lambda: strap('bracelet', (YELLOW, 'yellow')), 'bracelet-plat': lambda: strap('bracelet', (PLAT, 'plat')),
}
DIALS = {  # colour, metallic, roughness, print, hour-marker metal
    'electric': ((.010, .075, .42), 1, .27, INK, RHOD), 'chrome': ((.80, .81, .83), 1, .30, INKD, BLUED), 'aurora': ((.16, .045, .38), 1, .27, INK, RHOD),
    'cyan': ((.006, .13, .16), 1, .27, INK, RHOD), 'night': ((.030, .033, .040), 1, .27, INK, RHOD), 'ember': ((.42, .022, .012), 1, .27, INK, RHOD),
}


def hands(kind, m):
    if kind == 'field': hand('hour', .90, .27, .26, .150, m, True, 'field'); hand('minute', 1.42, .20, .30, .200, m, True, 'field')
    else: hand('hour', .94, .17, .24, .150, m); hand('minute', 1.46, .13, .28, .200, m)
    seconds(m)


def nebula(v='electric', st='calf-black'):
    case('steel'); c = DIALS[v]; dial('ripple', c[:3], c[3], c[4], v); balance(); cock(turned(STEEL, 'steel')); movement(); STRAPS[st]() if st else None
    hands('lance', bl() if v == 'chrome' else rh())


def aurum(v='rose', st='calf-cognac'):
    case('rose', v); g = METALS[v]; dial('skeleton', ((.022, .020, .024), 1, .30), (.80, .74, .66), g, 'sk-' + v); balance(); cock(turned(g, v)); movement('black', True); STRAPS[st]() if st else None
    hands('lance', polished(g, v))


def cyphrus(v='cyan', st='rubber-black'):
    case('ti'); c = DIALS[v]; dial('field', c[:3], c[3], c[4], v); balance(); cock(turned(STEEL, 'steel')); movement(); STRAPS[st]() if st else None
    hands('field', rh())


ALL = ['case', 'bezel', 'crown', 'back', 'strap', 'dial', 'balance', 'cock', 'movement', 'hour', 'minute', 'second']


def set_time(h, m, s):
    for p, a in (('hour', tau * ((h % 12) + m / 60) / 12), ('minute', tau * (m + s / 60) / 60), ('second', tau * s / 60)):
        R = Matrix.Rotation(-a, 4, 'Z')
        for o in P[p]:
            o['m0'] = o.get('m0') or [x for row in o.matrix_basis for x in row]
            v = list(o['m0']); o.matrix_basis = R @ Matrix([v[i:i + 4] for i in range(0, 16, 4)])


def lights(k=1.0):
    area((-5, 6, 9), (0, 0, 0), 3, 260 * k); area((5, -2, 7), (0, 0, 0), 3, 60 * k)


def night():
    """Rim light, and lume glowing from inside the markers and hands."""
    env('dark'); area((-6, 4, 3), (0, 0, 0), 2, 26, (.75, .85, 1))
    b = lume().node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (.07, 1.0, .60, 1); b.inputs['Emission Strength'].default_value = 1.7; b.inputs['Base Color'].default_value = (.2, .8, .62, 1)
