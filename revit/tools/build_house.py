"""Practice house for the Revit course: a Dutch terraced house (rijtjeswoning), drawn from one set of numbers.
Writes the DXF plans, the IFC model and the SVG plans shown in the lessons.   pip install ezdxf ifcopenshell
All sizes in mm. Origin = outer street-side left corner, the same in every file."""
import json, pathlib
import ezdxf, numpy as np
import ifcopenshell, ifcopenshell.api as api, ifcopenshell.guid
from ezdxf.enums import TextEntityAlignment as TA

OUT = pathlib.Path(__file__).resolve().parent.parent
W, D, PW, FW, H, SLAB = 5700, 9700, 150, 350, 3000, 300
CLEAR = H - SLAB
SHAFT = (2450, 4250, 3050, 4850)
STAIR = (150, 1870, 1050, 4950)

# wall: (x0,y0,x1,y1); opening: kind, rect through the wall, sill, height; hinge for the door leaf: (hx,hy, dx,dy of open leaf, closed dx,dy)
SHELL = [(0, 0, PW, D), (W-PW, 0, W, D), (PW, 0, W-PW, FW), (PW, D-FW, W-PW, D)]
SHAFT_W = [(2450, 4150, 3150, 4250), (3050, 4250, 3150, 4850), (2450, 4850, 3150, 4950)]
F = {
 '00': dict(name='00 begane grond', z=0,
  walls=SHELL + SHAFT_W + [(1350, 350, 1450, 1550), (1350, 1550, 2350, 1650), (2350, 350, 2450, 4950), (150, 4950, 2450, 5050),
                           (1950, 1650, 2000, 2450), (2000, 2400, 2350, 2450)],
  opens=[('door', (250, 0, 1250, FW), 0, 2315, (250, FW, 0, 1000, 1000, 0)),
         ('door', (1350, 600, 1450, 1430), 0, 2315, (1350, 600, -830, 0, 0, 830)),
         ('door', (1950, 1700, 2000, 2350), 0, 2315, (1950, 1700, -650, 0, 0, 650)),
         ('door', (1200, 4950, 2130, 5050), 0, 2315, (1200, 5050, 0, 930, 930, 0)),
         ('window', (3000, 0, 5000, FW), 1000, 1400, None),
         ('window', (700, D-FW, 5000, D), 0, 2400, None)],
  rooms=[('HAL', 1580, 3150, None), ('TOILET', 1900, 900, 1.1), ('MK', 2175, 2050, None), ('KEUKEN', 4100, 2500, 14.3), ('WOONKAMER', 2850, 7200, 23.2), ('SCHACHT', 2750, 4550, None)]),
 '01': dict(name='01 verdieping', z=H,
  walls=SHELL + [(150, 1770, 2350, 1870), (2350, 350, 2450, 5950), (2450, 4150, 5550, 4250), (3050, 4250, 3150, 4850), (2450, 4850, 3150, 4950), (150, 5950, 5550, 6050)],
  opens=[('door', (1300, 1770, 2130, 1870), 0, 2315, (1300, 1770, 0, -830, 830, 0)),
         ('door', (2350, 1950, 2450, 2780), 0, 2315, (2450, 1950, 830, 0, 0, 830)),
         ('door', (2350, 5050, 2450, 5880), 0, 2315, (2450, 5050, 830, 0, 0, 830)),
         ('door', (300, 5950, 1130, 6050), 0, 2315, (300, 6050, 0, 830, 830, 0)),
         ('window', (3000, 0, 5000, FW), 900, 1500, None),
         ('window', (700, 0, 1700, FW), 900, 1500, None),
         ('window', (1200, D-FW, 4500, D), 900, 1500, None)],
  rooms=[('SLAAPKAMER 1', 3300, 7600, 17.8), ('SLAAPKAMER 2', 4000, 1300, 11.8), ('BADKAMER', 4400, 5000, None), ('BERGING', 1000, 900, 3.1), ('OVERLOOP', 700, 5450, None), ('SCHACHT', 2750, 4700, None)]),
 '02': dict(name='02 zolder', z=2*H, walls=SHELL + SHAFT_W + [(2350, 4150, 2450, 4950)], opens=[],
  rooms=[('ZOLDER / TECHNIEK', 2900, 7300, None), ('WTW', 4100, 5600, None), ('SCHACHT', 2750, 4550, None)]),
}
POINTS = {'P1': (2750, 4550), 'P2': (1700, 4550), 'P3': (1700, 3400), 'P4': (2500, 3400), 'P5': (1700, 6100)}   # lesson 4, plan 01 only
UNIT = (3700, 4950, 4500, 5450)   # WTW unit, attic

def cut(w, opens):
    """rectangles left of a wall after its openings are taken out in plan"""
    rs = [w]
    for _, o, *_ in opens:
        nxt = []
        for r in rs:
            x0, y0, x1, y1 = max(r[0], o[0]), max(r[1], o[1]), min(r[2], o[2]), min(r[3], o[3])
            if x1 <= x0 or y1 <= y0: nxt.append(r); continue
            if x1-x0 >= r[2]-r[0]: nxt += [(r[0], r[1], r[2], y0), (r[0], y1, r[2], r[3])]
            else: nxt += [(r[0], r[1], x0, r[3]), (x1, r[1], r[2], r[3])]
        rs = [r for r in nxt if r[2] > r[0] and r[3] > r[1]]
    return rs

def box(r): return [(r[0], r[1]), (r[2], r[1]), (r[2], r[3]), (r[0], r[3])]

# ---------------------------------------------------------------- DXF
def dxf(key, f):
    doc = ezdxf.new('R2010', setup=True); doc.units = 4; doc.header['$MEASUREMENT'] = 1
    for n, c in [('A-WAND', 7), ('A-WAND-ARCERING', 8), ('A-DEUR', 30), ('A-KOZIJN', 5), ('A-TRAP', 8), ('A-TEKST', 3), ('A-MAAT', 1), ('W-SCHACHT', 6), ('W-OEFENING', 2)]: doc.layers.add(n, color=c)
    m = doc.modelspace(); L = lambda a, b, l: m.add_line(a, b, dxfattribs={'layer': l})
    T = lambda s, p, h, l: m.add_text(s, height=h, dxfattribs={'layer': l, 'style': 'OpenSans'}).set_placement(p, align=TA.MIDDLE_CENTER)
    for w in f['walls']:
        for r in cut(w, f['opens']):
            m.add_lwpolyline(box(r), close=True, dxfattribs={'layer': 'A-WAND'})
            m.add_hatch(color=8, dxfattribs={'layer': 'A-WAND-ARCERING'}).paths.add_polyline_path(box(r), is_closed=True)
    for kind, o, _, _, h in f['opens']:
        if kind == 'window':
            m.add_lwpolyline(box(o), close=True, dxfattribs={'layer': 'A-KOZIJN'}); y = (o[1]+o[3])/2; L((o[0], y), (o[2], y), 'A-KOZIJN')
        else:
            hx, hy, ox, oy, cx, cy = h; r = abs(ox+oy); L((hx, hy), (hx+ox, hy+oy), 'A-DEUR')
            a, b = np.degrees(np.arctan2(oy, ox)), np.degrees(np.arctan2(cy, cx))
            if (b-a) % 360 > 180: a, b = b, a
            m.add_arc((hx, hy), r, a, b, dxfattribs={'layer': 'A-DEUR'})
    x0, y0, x1, y1 = STAIR; m.add_lwpolyline(box(STAIR), close=True, dxfattribs={'layer': 'A-TRAP'})
    for i in range(1, 14): L((x0, y0+220*i), (x1, y0+220*i), 'A-TRAP')
    L(SHAFT[:2], SHAFT[2:], 'W-SCHACHT'); L((SHAFT[0], SHAFT[3]), (SHAFT[2], SHAFT[1]), 'W-SCHACHT'); m.add_lwpolyline(box(SHAFT), close=True, dxfattribs={'layer': 'W-SCHACHT'})
    if key == '02': m.add_lwpolyline(box(UNIT), close=True, dxfattribs={'layer': 'W-SCHACHT'})
    for n, x, y, a in f['rooms']:
        if n == 'SCHACHT': continue
        h = 90 if n in ('MK', 'TOILET', 'OVERLOOP') else 140; T(n, (x, y), h, 'A-TEKST')
        if a: T(f'{a:.1f} m2'.replace('.', ','), (x, y-220), h*.8, 'A-TEKST')
    if key == '01':
        for n, (x, y) in POINTS.items():
            L((x-60, y), (x+60, y), 'W-OEFENING'); L((x, y-60), (x, y+60), 'W-OEFENING'); T(n, (x+130, y+110), 90, 'W-OEFENING')
    T(f['name'].upper()+'  -  peil +' + str(f['z']), (W/2, -1500), 200, 'A-TEKST')
    for p1, p2, base, ang in [((0, 0), (W, 0), (0, -600), 0), ((PW, FW), (W-PW, FW), (0, -950), 0), ((0, 0), (0, D), (-600, 0), 90)]:
        m.add_linear_dim(base=base, p1=p1, p2=p2, angle=ang, dimstyle='EZDXF', override={'dimtxt': 130, 'dimasz': 90, 'dimexe': 60, 'dimexo': 60, 'dimdec': 0, 'dimlfac': 1, 'dimscale': 1, 'dimtsz': 0, 'dimtad': 1, 'dimgap': 40}, dxfattribs={'layer': 'A-MAAT'}).render()
    a = doc.audit(); assert not a.errors, a.errors
    doc.saveas(OUT/'files'/f"RTW-A-{key}.dxf")

# ---------------------------------------------------------------- SVG (y up -> y down)
def svg(key, f):
    y = lambda v: D-v; R = lambda r, c: f'<rect class="{c}" x="{r[0]}" y="{y(r[3])}" width="{r[2]-r[0]}" height="{r[3]-r[1]}"/>'
    s = []
    s.append(R(STAIR, 'st')); s += [f'<path class="ln" d="M{STAIR[0]} {y(STAIR[1]+220*i)}H{STAIR[2]}"/>' for i in range(1, 14)]
    s += [R(r, 'wl') for w in f['walls'] for r in cut(w, f['opens'])]
    for kind, o, _, _, h in f['opens']:
        if kind == 'window': s.append(R(o, 'wn')); s.append(f'<path class="wl2" d="M{o[0]} {y((o[1]+o[3])/2)}H{o[2]}"/>')
        else:
            hx, hy, ox, oy, cx, cy = h; r = abs(ox+oy); sw = 1 if ox*cy-oy*cx < 0 else 0
            s.append(f'<path class="dr" d="M{hx} {y(hy)}L{hx+ox} {y(hy+oy)}A{r} {r} 0 0 {sw} {hx+cx} {y(hy+cy)}"/>')
    s.append(R(SHAFT, 'sh'))
    if key == '02': s.append(R(UNIT, 'sh'))
    for n, x, yy, a in f['rooms']:
        if n == 'SCHACHT': continue
        s.append(f'<text class="rm" x="{x}" y="{y(yy)}" font-size="{130 if n in ("MK","TOILET","OVERLOOP") else 190}">{n}</text>')
    return ''.join(s)

# ---------------------------------------------------------------- IFC2x3
def ifc():
    m = api.run('project.create_file', version='IFC2X3'); c = m.create_entity
    per = api.run('owner.add_person', m, identification='course', family_name='Course'); org = api.run('owner.add_organisation', m, identification='course', name='Practice model')
    api.run('owner.add_person_and_organisation', m, person=per, organisation=org); api.run('owner.add_application', m, application_developer=org)
    prj = api.run('root.create_entity', m, ifc_class='IfcProject', name='Rijtjeswoning (oefenmodel)')
    api.run('unit.assign_unit', m, length={'is_metric': True, 'raw': 'MILLIMETERS'}, area={'is_metric': True, 'raw': 'METERS'}, volume={'is_metric': True, 'raw': 'METERS'})
    ctx = api.run('context.add_context', m, context_type='Model')
    body = api.run('context.add_context', m, context_type='Model', context_identifier='Body', target_view='MODEL_VIEW', parent=ctx)
    site, bld = (api.run('root.create_entity', m, ifc_class=k, name=n) for k, n in [('IfcSite', 'Terrein'), ('IfcBuilding', 'Rijtjeswoning')])
    def tree(parent, kids): api.run('aggregate.assign_object', m, products=kids, relating_object=parent)
    tree(prj, [site]); tree(site, [bld])
    def place(p, z=0): api.run('geometry.edit_object_placement', m, product=p, matrix=np.array([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, z], [0, 0, 0, 1]], float), is_si=False)
    place(site); place(bld)
    pt = lambda *v: c('IfcCartesianPoint', [float(i) for i in v]); dr = lambda *v: c('IfcDirection', [float(i) for i in v])
    def solid(pts, h, axis=None):
        """extrude a polygon: up from z (axis = z), or along +x for a (y,z) profile (axis = 'x')"""
        prof = c('IfcArbitraryClosedProfileDef', 'AREA', None, c('IfcPolyline', [pt(*p) for p in pts+[pts[0]]]))
        pos = c('IfcAxis2Placement3D', pt(axis[1], 0, 0), dr(1, 0, 0), dr(0, 1, 0)) if isinstance(axis, tuple) else c('IfcAxis2Placement3D', pt(0, 0, axis or 0), None, None)
        return c('IfcShapeRepresentation', body, 'Body', 'SweptSolid', [c('IfcExtrudedAreaSolid', prof, pos, dr(0, 0, 1), float(h))])
    def add(cls, name, st, z, rep, host=None):
        e = api.run('root.create_entity', m, ifc_class=cls, name=name); e.Representation = c('IfcProductDefinitionShape', None, None, [rep])
        if host is None: api.run('spatial.assign_container', m, products=[e], relating_structure=st)
        else: api.run('feature.add_feature', m, feature=e, element=host)
        place(e, z); return e
    sts = {}
    for k, f in F.items():
        s = api.run('root.create_entity', m, ifc_class='IfcBuildingStorey', name=f['name']); s.Elevation = float(f['z']); sts[k] = s
    tree(bld, list(sts.values()))
    for k, f in F.items(): place(sts[k], f['z'])
    inner = (PW, FW, W-PW, D-FW)
    for k, f in F.items():
        s, z = sts[k], f['z']
        slab = add('IfcSlab', 'Vloer '+k, s, z, solid(box(inner), SLAB, -SLAB)); slab.PredefinedType = 'FLOOR'
        if k != '00':
            for r in (STAIR, SHAFT): add('IfcOpeningElement', 'Sparing', s, z, solid(box(r), SLAB+100, -SLAB-50), slab)
        for i, w in enumerate(f['walls']):
            party, front = i < 2, i in (2, 3)
            if k == '02' and party:   # gable
                rep = solid([(0, 0), (D, 0), (D, 1000), (D/2, 4000), (0, 1000)], PW, ('x', w[0]))
            else: rep = solid(box(w), (1000 if k == '02' else H) if (party or front) else (CLEAR if k != '02' else 2500))
            wall = add('IfcWall', 'Woningscheidende wand' if party else 'Gevel' if front else 'Binnenwand', s, z, rep)
            for kind, o, sill, h, _ in f['opens']:
                if not (max(w[0], o[0]) < min(w[2], o[2]) and max(w[1], o[1]) < min(w[3], o[3])): continue
                op = add('IfcOpeningElement', 'Sparing', s, z, solid(box(o), h, sill), wall)
                t = o; hor = (o[2]-o[0]) > (o[3]-o[1])                       # thin leaf in the middle of the wall
                if hor: q = (o[1]+o[3])/2; t = (o[0], q-20, o[2], q+20)
                else: q = (o[0]+o[2])/2; t = (q-20, o[1], q+20, o[3])
                e = add('IfcDoor' if kind == 'door' else 'IfcWindow', 'Deur' if kind == 'door' else 'Kozijn', s, z, solid(box(t), h, sill))
                e.OverallHeight = float(h); e.OverallWidth = float(max(o[2]-o[0], o[3]-o[1])); api.run('feature.add_filling', m, opening=op, element=e)
        if k != '02':                                                         # 15 risers of 200, 14 treads of 220
            up = [(STAIR[1], 0)]
            for i in range(14): up += [(STAIR[1]+220*i, 200*(i+1)), (STAIR[1]+220*(i+1), 200*(i+1))]
            up += [(STAIR[3], 2550), (STAIR[1]+250, 0)]
            add('IfcStair', 'Trap', s, z, solid([(float(a), float(b)) for a, b in up], STAIR[2]-STAIR[0], ('x', STAIR[0])))
    z = 2*H
    for n, a, b in [('Dak voor', (0, 1000), (D/2, 4000)), ('Dak achter', (D/2, 4000), (D, 1000))]:
        r = add('IfcSlab', n, sts['02'], z, solid([a, b, (b[0], b[1]+250), (a[0], a[1]+250)], W, ('x', 0))); r.PredefinedType = 'ROOF'
    owner = m.by_type('IfcOwnerHistory')[0]                                  # both are required in IFC2x3
    for r in m.by_type('IfcRelFillsElement') + m.by_type('IfcRelVoidsElement'): r.OwnerHistory = r.OwnerHistory or owner
    for r in m.by_type('IfcStair'): r.ShapeType = 'STRAIGHT_RUN_STAIR'
    m.write(str(OUT/'files'/'RTW-A-model.ifc'))

if __name__ == '__main__':
    for k, f in F.items(): dxf(k, f)
    ifc()
    data = {'w': W, 'd': D, 'points': POINTS, 'plans': {k: svg(k, f) for k, f in F.items()}}
    (OUT/'js'/'house.js').write_text('/* made by tools/build_house.py */\nwindow.HOUSE = ' + json.dumps(data) + ';\n')
