"""Turn text into SVG path data from a font file (no font needed at render time)."""
import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.varLib.instancer import instantiateVariableFont

def load(path, wght=None):
    f = TTFont(path)
    if wght and 'fvar' in f:
        f = instantiateVariableFont(f, {"wght": wght})
    return f

def kern_pairs(font):
    pairs = {}
    if 'GPOS' not in font: return pairs
    for lookup in font['GPOS'].table.LookupList.Lookup:
        if lookup.LookupType not in (2, 9): continue
        for st in lookup.SubTable:
            if lookup.LookupType == 9: st = st.ExtSubTable
            if st.Format == 1:
                cov = st.Coverage.glyphs
                for i, ps in enumerate(st.PairSet):
                    for r in ps.PairValueRecord:
                        v = r.Value1.XAdvance if r.Value1 and hasattr(r.Value1,'XAdvance') else 0
                        if v: pairs.setdefault((cov[i], r.SecondGlyph), v)
            elif st.Format == 2:
                cov = st.Coverage.glyphs
                c1 = st.ClassDef1.classDefs; c2 = st.ClassDef2.classDefs
                for g1 in cov:
                    rec = st.Class1Record[c1.get(g1, 0)]
                    for g2, k2 in list(c2.items()):
                        v = rec.Class2Record[k2].Value1
                        v = getattr(v, 'XAdvance', 0) if v else 0
                        if v: pairs.setdefault((g1, g2), v)
    return pairs

def text_path(font, text, size, x, y, tracking=0, extra=None):
    """tracking in em/1000; extra: {index: units} manual kerning adjustments after glyph i."""
    upm = font['head'].unitsPerEm; s = size / upm
    cmap = font.getBestCmap(); gs = font.getGlyphSet(); hmtx = font['hmtx']
    kp = kern_pairs(font); d = []; pen_x = 0
    names = [cmap[ord(c)] for c in text]
    for i, g in enumerate(names):
        sp = SVGPathPen(gs)
        gs[g].draw(TransformPen(sp, (s, 0, 0, -s, x + pen_x * s, y)))
        d.append(sp.getCommands())
        pen_x += hmtx[g][0]
        if i + 1 < len(names):
            pen_x += kp.get((g, names[i+1]), 0) + tracking * upm / 1000 + (extra or {}).get(i, 0)
    width = (pen_x) * s
    return " ".join(d), width
