"""Small Hours Pictures custom wordmark.
Stacked: the two l's of 'Small' run down and become the two stems of the H in 'Hours'.
Horizontal: one line, with the H's hairline crossbar joining the two l's of 'Small'."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from outline import load, kern_pairs, text_path
from glyphgeo import glyph_geom, to_svg_d
from shapely.geometry import box
from shapely.ops import unary_union
from shapely.affinity import translate, scale as sscale

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.environ.get("SHP_FONTS", os.path.join(HERE, "..", "fonts"))
OUT = sys.argv[1]
caslon = load(os.path.join(FONTS, "LibreCaslonDisplay-Regular.ttf"))
hanken = load(os.path.join(FONTS, "HankenGrotesk-VF.ttf"), wght=500)
cmap = caslon.getBestCmap(); kp = kern_pairs(caslon)

def word(text, x0=0, track=8, gaps=None):
    """Place glyphs; returns list of (char, geom_at_position, x) and end x. Units = font units, y up."""
    out = []; x = x0
    for i, ch in enumerate(text):
        if ch == " ":
            x += caslon['hmtx'][cmap[32]][0]; continue
        g, adv = glyph_geom(caslon, ch)
        out.append((ch, translate(g, x, 0), x))
        x += adv + track + (gaps or {}).get(i, 0)
        if i + 1 < len(text) and text[i+1] != " ":
            x += kp.get((cmap[ord(ch)], cmap[ord(text[i+1])]), 0)
    return out, x

L_STEM = (79, 144)          # stem of l in font units
H_STEMS = ((122, 199), (532, 609))
BAR_Y = (355, 371)          # hairline crossbar of H
H_GEOM, H_ADV = glyph_geom(caslon, "H")

def h_parts():
    """Bottom serifs of H, narrowed to the l's stem width."""
    k = (L_STEM[1]-L_STEM[0]) / (H_STEMS[0][1]-H_STEMS[0][0])
    parts = []
    for (a, b), (xa, xb) in zip(H_STEMS, ((0, 366), (366, 731))):
        piece = H_GEOM.intersection(box(xa, -5, xb, 120))
        cxs = (a+b)/2
        piece = sscale(piece, xfact=k, yfact=1, origin=(cxs, 0))
        parts.append((piece, cxs))
    return parts

def stacked():
    LEAD = 820                                   # baseline-to-baseline, font units
    LL_GAP = 140                                  # open the two l's a little so the H isn't cramped
    small, endx = word("Small", gaps={3: LL_GAP})
    l1 = [g for g in small if g[0] == "l"][0]; l2 = [g for g in small if g[0] == "l"][1]
    c1 = l1[2] + sum(L_STEM)/2; c2 = l2[2] + sum(L_STEM)/2
    w = L_STEM[1]-L_STEM[0]
    keep = []
    for ch, g, x in small:
        if ch == "l":   # drop the l's bottom serif; the stem carries on down
            g = g.intersection(box(x-50, 60, x+300, 900))
        keep.append(g)
    yb = -LEAD
    stems = [box(c-w/2, yb+60, c+w/2, 80) for c in (c1, c2)]
    serifs = []
    for (piece, cxs), c in zip(h_parts(), (c1, c2)):
        serifs.append(translate(piece, c - cxs, yb))
    bar = box(c1, yb+BAR_Y[0], c2, yb+BAR_Y[1])
    # 'ours' follows the H; H's right sidebearing ≈ 731-609 = 122, scaled
    ours, oend = word("ours", x0=c2 + w/2 + 122*0.8 + caslon['hmtx']['H'][0]*0 + kp.get(('H','o'),0))
    ours = [translate(g, 0, yb) for _, g, _ in ours]
    geom = unary_union(keep + stems + serifs + [bar] + ours)
    global LIG
    ltops = [k for (ch, _, _), k in zip(small, keep) if ch == "l"]
    LIG = unary_union(ltops + stems + serifs + [bar])
    return geom, yb, (c1, c2, w)

def horizontal():
    small, endx = word("Small Hours")
    ls = [x for ch, g, x in small if ch == "l"]
    c1 = ls[0] + sum(L_STEM)/2; c2 = ls[1] + sum(L_STEM)/2
    bar = box(c1, BAR_Y[0]+40, c2, BAR_Y[1]+40)   # a touch higher than H's bar, at the l's optical middle
    return unary_union([g for _, g, _ in small] + [bar])

def svg(w, h, body, label):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.1f} {h:.1f}" width="{w:.0f}" '
            f'height="{h:.0f}" role="img" aria-label="{label}"><title>{label}</title>{body}</svg>\n')

S = 0.064   # font units -> px (64px type)
pic_d, pic_w = text_path(hanken, "PICTURES", 12.5, 0, 0, tracking=420)

# stacked lockup (the logo)
g, yb, (c1, c2, w) = stacked()
minx, miny, maxx, maxy = g.bounds
pad = 4
W = (maxx-minx)*S + pad*2; Ht = (maxy-miny)*S + pad*2
ox = -minx*S + pad; oy = maxy*S + pad
d = to_svg_d(g, S, ox, oy)
pic_y = oy - yb*S
# PICTURES spans from the S's left edge to just short of the H's left serif
serif_left = min(gg.bounds[0] for gg in [g.intersection(box(c1-200, yb-5, c1+10, yb+60))])
x_start = ox + 2
x_end = ox + serif_left*S - 0.55*(w*S)*3
pic_size = 12.5
_, w0 = text_path(hanken, "PICTURES", pic_size, 0, 0, tracking=0)
track = ((x_end - x_start) - w0) / 7 / pic_size * 1000   # spread over the 7 gaps
pic_d, pic_w = text_path(hanken, "PICTURES", pic_size, 0, 0, tracking=track)
pic = f'<path fill="currentColor" transform="translate({x_start:.1f} {pic_y:.1f})" d="{pic_d}"/>'
# the one lit stroke: the H's crossbar, a light left on in the small hours
BAR_GROW = 4   # a touch heavier than Caslon's hairline so it can carry the light
lit = box(c1 + w/2 - 1, yb + BAR_Y[0] - BAR_GROW, c2 - w/2 + 1, yb + BAR_Y[1] + BAR_GROW)
dark = g.difference(box(c1 + w/2 - 1, yb + BAR_Y[0] - BAR_GROW - 1, c2 - w/2 + 1, yb + BAR_Y[1] + BAR_GROW + 1))
d_dark = to_svg_d(dark, S, ox, oy); d_lit = to_svg_d(lit, S, ox, oy)
LIT = "#F2C987"
mono = f'<path fill="currentColor" fill-rule="evenodd" d="{d}"/>' + pic
two = (f'<path fill="currentColor" fill-rule="evenodd" d="{d_dark}"/>'
       f'<path class="lit" fill="{LIT}" d="{d_lit}"/>' + pic)
open(os.path.join(OUT, "logo.svg"), "w").write(svg(W, Ht, two, "Small Hours Pictures"))
open(os.path.join(OUT, "logo-mono.svg"), "w").write(svg(W, Ht, mono, "Small Hours Pictures"))
FILTERS = """<defs>
<filter id="print" x="-10%" y="-20%" width="120%" height="140%" color-interpolation-filters="sRGB">
  <feMorphology in="SourceGraphic" operator="dilate" radius="0.12" result="fat"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="edge"/>
  <feDisplacementMap in="fat" in2="edge" scale="0.55" xChannelSelector="R" yChannelSelector="G" result="rough"/>
  <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="3" result="grain"/>
  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.28 1.04" result="density"/>
  <feComposite in="rough" in2="density" operator="in" result="printed"/>
  <feGaussianBlur in="fat" stdDeviation="2.2" result="b1"/>
  <feFlood flood-color="#E0924A" flood-opacity="0.55"/><feComposite in2="b1" operator="in" result="halo"/>
  <feGaussianBlur in="fat" stdDeviation="0.6" result="b2"/>
  <feFlood flood-color="#F6D9A3" flood-opacity="0.5"/><feComposite in2="b2" operator="in" result="bloom"/>
  <feMerge><feMergeNode in="halo"/><feMergeNode in="bloom"/><feMergeNode in="printed"/></feMerge>
</filter>
<filter id="lamp" x="-80%" y="-1500%" width="260%" height="3100%" color-interpolation-filters="sRGB">
  <feMorphology in="SourceGraphic" operator="dilate" radius="1.2" result="lampfat"/>
  <feGaussianBlur in="lampfat" stdDeviation="8" result="room"/>
  <feComponentTransfer in="room" result="roomA"><feFuncA type="linear" slope="1.5"/></feComponentTransfer>
  <feFlood flood-color="#C9894A" flood-opacity="0.7"/><feComposite in2="roomA" operator="in" result="spill"/>
  <feGaussianBlur in="lampfat" stdDeviation="2.6" result="wide"/>
  <feComponentTransfer in="wide" result="wideA"><feFuncA type="linear" slope="1.5"/></feComponentTransfer>
  <feFlood flood-color="#EFA55A" flood-opacity="0.75"/><feComposite in2="wideA" operator="in" result="halo"/>
  <feGaussianBlur in="SourceGraphic" stdDeviation="0.8" result="near"/>
  <feFlood flood-color="#FFE7B8" flood-opacity="1"/><feComposite in2="near" operator="in" result="core"/>
  <feMerge><feMergeNode in="spill"/><feMergeNode in="halo"/><feMergeNode in="core"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter></defs>"""
film = (FILTERS + f'<g filter="url(#print)"><path fill="currentColor" fill-rule="evenodd" d="{d_dark}"/>{pic}</g>'
        f'<path class="lit" filter="url(#lamp)" fill="{LIT}" d="{d_lit}"/>')
open(os.path.join(OUT, "logo-film.svg"), "w").write(svg(W, Ht, film, "Small Hours Pictures"))
open(os.path.join(OUT, "wordmark.svg"), "w").write(svg(W, Ht, f'<path fill="currentColor" fill-rule="evenodd" d="{d}"/>', "Small Hours"))

# the ligature alone: two tall l-stems that become an H. Icon, favicon, header.
def clean(geo, min_frac=0.02):
    # keep only real parts (drops slivers left over from clipping)
    parts = [geo] if geo.geom_type == 'Polygon' else list(geo.geoms)
    big = max(p.area for p in parts)
    return unary_union([p for p in parts if p.area >= big*min_frac])
lig = clean(LIG)
def compact(geo, keep_h=0.42, grow=10):
    """Shorter, heavier version for small sizes: cut out the middle of the stems, thicken."""
    b = geo.bounds; H = b[3]-b[1]
    cut_lo = b[1] + H*0.36; cut_hi = b[3] - H*(1-keep_h) + H*0.0
    top = geo.intersection(box(b[0]-50, cut_hi, b[2]+50, b[3]+50))
    bot = geo.intersection(box(b[0]-50, b[1]-50, b[2]+50, cut_lo))
    top = translate(top, 0, -(cut_hi - cut_lo))
    bar = box(c1, yb+BAR_Y[0]-28, c2, yb+BAR_Y[1]+28)
    return clean(unary_union([top, bot, bar]).buffer(grow, join_style=2))
def icon_svg(fill, bg=None, heavy=False):
    geo = compact(lig, grow=22 if bg else 12) if heavy else lig
    b = geo.bounds; gw = b[2]-b[0]; gh = b[3]-b[1]
    if bg:
        k = 64*0.78/gh
        dd = to_svg_d(geo, k, (64 - gw*k)/2 - b[0]*k, (64 - gh*k)/2 + b[3]*k)
        return svg(64, 64, f'<rect width="64" height="64" fill="{bg}"/><path fill="{fill}" fill-rule="evenodd" d="{dd}"/>', "Small Hours Pictures")
    k = 64/gh
    dd = to_svg_d(geo, k, -b[0]*k, b[3]*k)
    return svg(gw*k, 64, f'<path fill="{fill}" fill-rule="evenodd" d="{dd}"/>', "Small Hours Pictures")
open(os.path.join(OUT, "mark.svg"), "w").write(icon_svg("currentColor"))
open(os.path.join(OUT, "mark-small.svg"), "w").write(icon_svg("currentColor", heavy=True))
open(os.path.join(OUT, "favicon.svg"), "w").write(icon_svg("#F2C987", bg="#120D0A", heavy=True))
print("logo", round(W), "x", round(Ht), "tracking", round(track))

# ---- ident parts: the logo split into the order it's built (for the opening animation)
XH = 424                     # x-height: the l's start drawing down from here
STEM_LO = yb + 110           # ...to just above the H's foot serifs
stem_box = box(c1 - w*0.75, STEM_LO, c2 + w*0.75, XH)
bar_box = box(c1 + w/2 - 1, yb + BAR_Y[0] - BAR_GROW - 1, c2 - w/2 + 1, yb + BAR_Y[1] + BAR_GROW + 1)
part_stems = g.intersection(stem_box).difference(bar_box)
part_small = g.intersection(box(-1e4, -40, 1e5, 2000)).difference(stem_box)
part_rest = g.difference(box(-1e4, -40, 1e5, 2000)).difference(stem_box).difference(bar_box)
def P(geo, cls):
    return f'<path class="{cls}" fill="currentColor" fill-rule="evenodd" d="{to_svg_d(geo, S, ox, oy)}"/>'
ident = (FILTERS
  + '<g filter="url(#print)">'
  + P(part_small, "id-small") + P(part_stems, "id-stems") + P(part_rest, "id-hours")
  + f'<path class="id-pictures" fill="currentColor" transform="translate({x_start:.1f} {pic_y:.1f})" d="{pic_d}"/>'
  + '</g>'
  + f'<path class="id-bar lit" filter="url(#lamp)" fill="{LIT}" d="{d_lit}"/>')
open(os.path.join(OUT, "ident.svg"), "w").write(svg(W, Ht, ident, "Small Hours Pictures"))
print("stems px:", round(oy - XH*S, 1), "to", round(oy - STEM_LO*S, 1))
