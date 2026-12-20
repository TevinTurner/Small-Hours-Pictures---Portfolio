"""Glyph outlines as shapely geometry (even-odd), for custom lettering."""
from fontTools.pens.basePen import BasePen
from shapely.geometry import Polygon
from shapely.affinity import affine_transform

class FlatPen(BasePen):
    def __init__(self, gs, steps=12):
        super().__init__(gs); self.contours=[]; self.cur=[]; self.steps=steps
    def _moveTo(self, p): self.cur=[p]
    def _lineTo(self, p): self.cur.append(p)
    def _curveToOne(self, p1, p2, p3):
        p0=self.cur[-1]
        for i in range(1,self.steps+1):
            t=i/self.steps; mt=1-t
            self.cur.append((mt**3*p0[0]+3*mt*mt*t*p1[0]+3*mt*t*t*p2[0]+t**3*p3[0],
                             mt**3*p0[1]+3*mt*mt*t*p1[1]+3*mt*t*t*p2[1]+t**3*p3[1]))
    def _qCurveToOne(self, p1, p2):
        p0=self.cur[-1]
        for i in range(1,self.steps+1):
            t=i/self.steps; mt=1-t
            self.cur.append((mt*mt*p0[0]+2*mt*t*p1[0]+t*t*p2[0], mt*mt*p0[1]+2*mt*t*p1[1]+t*t*p2[1]))
    def _closePath(self):
        if len(self.cur)>2: self.contours.append(self.cur)
        self.cur=[]
    _endPath=_closePath

def glyph_geom(font, ch):
    """Geometry in font units, y up."""
    gs=font.getGlyphSet(); name=font.getBestCmap()[ord(ch)]
    pen=FlatPen(gs); gs[name].draw(pen)
    g=None
    for c in pen.contours:
        p=Polygon(c).buffer(0)
        g=p if g is None else g.symmetric_difference(p)
    return g, font['hmtx'][name][0]

def to_svg_d(geom, s, x, y):
    """Font units (y up) -> SVG (y down) path, scale s, origin x,y = baseline."""
    g=affine_transform(geom,[s,0,0,-s,x,y])
    polys=[g] if g.geom_type=='Polygon' else list(g.geoms)
    out=[]
    for p in polys:
        for ring in [p.exterior,*p.interiors]:
            pts=list(ring.coords)[:-1]
            out.append("M"+" L".join(f"{a:.2f},{b:.2f}" for a,b in pts)+" Z")
    return " ".join(out)
