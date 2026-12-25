"""Bake ground cover without changing the survey, waterline or floor heights.

python tools/bake-meadow.py /path/to/local/optimized
The argument is the local metre-space CampusScene extraction (not a shipped
asset). A normal game build only needs the small finished map. The east edge
where the published plan has an apron is deliberately outside the blend.
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageFilter
import numpy as np
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

root = Path(__file__).resolve().parents[1] / 'map' / 'grounds'
scale = 6
width, height = 300*scale, 340*scale


def ground_layers(folder):
    obs, index, materials = [json.loads((folder / name).read_text())
                             for name in ['objects.json', 'index.json', 'mats.json']]
    raw = np.memmap(folder / 'mesh.bin', mode='r', dtype='u1')
    for group, name, key, _, lo, hi, matrix in obs:
        if key not in index or lo[2] > .55 or hi[2] < -.8:
            continue
        if hi[0] < -12 or lo[0] > 294 or hi[1] < -8 or lo[1] > 340:
            continue
        # Ignore overhead foliage/props in the material pass. Their outlines
        # should not be burnt into the ground as a different surface.
        if group.startswith('floor') or group in {
            'Trees_and_Planting', 'Northeast_Woodland', 'landscape', 'decorations',
            'furniture', 'Campus_NPCs', 'Tour_Plant'
        }:
            continue
        offset, n, count, uv = index[key]
        points = np.frombuffer(raw, '<f4', n*3, offset).reshape(-1, 3)
        faces = np.frombuffer(raw, '<i4', count*3, offset+12*n).reshape(-1, 3)
        material = np.frombuffer(raw, '<u2', count, offset+12*(n+count))
        transform = np.asarray(matrix, 'f')
        world = points @ transform[:3, :3].T + transform[:3, 3]
        world = world[:, [0, 2, 1]] * np.float32([1, 1, -1]) + np.float32([-42.5, -.22, 84.5])
        t = world[faces]
        # Compare top faces only. Planters and sloped walks trump base turf.
        area = np.abs(np.cross(t[:, 1]-t[:, 0], t[:, 2]-t[:, 0])[:, 1])
        keep = (area > .00002) & (t[:, :, 1].min(1) < .35) & (t[:, :, 1].max(1) > -1.5)
        if not keep.any():
            continue
        turf = np.zeros(count, bool)
        for value in np.unique(material[keep]):
            label = materials[value][0]
            if name != 'Terrain' and (label in ['Grass', 'Photo_Grass', 'V4_Grass'] or '草坪' in label):
                turf[material == value] = True
        yield t[keep], turf[keep]


def bake_cover(folder):
    layers, kinds = zip(*ground_layers(folder))
    scene = EmbreeScene()
    mesh = TriangleMesh(scene, np.concatenate(layers))
    by_face = np.r_[np.concatenate(kinds), False]
    cover = np.zeros((height, width), 'B')
    for row in range(0, height, 20*scale):
        z, x = (np.mgrid[row:row+20*scale, :width].astype('f')+.5)/scale
        p = np.stack([x-50, np.full_like(x, .35), z-250], -1).reshape(-1, 3)
        hit = scene.run(p, np.tile(np.float32([0, -1, 0]), (len(p), 1)), output=1)
        pick = by_face[hit['primID']] & (hit['tfar'] < .695)
        cover[row:row+20*scale] = pick.reshape(z.shape)*255
    return cover


def canopies():
    # These are the *same* origins used to draw the surveyed trunks, not
    # generated locations and not a screen-space ambient shadow.
    text = (root / 'orchard.js').read_text()
    def array(key):
        return json.JSONDecoder().raw_decode(text.split('const '+key+' = ')[1])[0]
    trunks = iter(array('trunks'))
    shelter = np.zeros((height, width), 'f')
    roots = np.zeros_like(shelter)
    for x, y, z, w, h, tree in array('crowns'):
        cx, cz = next(trunks) if tree in (816, 818) else (x, z)
        if not (-56 < x < 256 and -256 < z < 96):
            continue
        r = min(6.5, w*.52)
        left = max(0, int((x+50-r)*scale))
        right = min(width, int((x+50+r)*scale)+1)
        top = max(0, int((z+250-r)*scale))
        bottom = min(height, int((z+250+r)*scale)+1)
        if left >= right or top >= bottom:
            continue
        v, u = np.mgrid[top:bottom, left:right]/scale + .5/scale
        u -= 50
        v -= 250
        distance = np.hypot(u-x, v-z)/r
        shade = np.maximum(0, 1-distance**2)**2
        collar = np.exp(-np.hypot(u-cx, v-cz)**2 / (.31+.089*r)**2)
        block = np.s_[top:bottom, left:right]
        shelter[block] = np.maximum(shelter[block], shade)
        roots[block] = np.maximum(roots[block], collar)
    return shelter, roots


if __name__ == '__main__':
    grass = Image.fromarray(bake_cover(Path(sys.argv[1])))
    tree, base = canopies()
    red = np.asarray(grass.filter(ImageFilter.GaussianBlur(.64)))
    # The hem follows the edge of real beds; snow lingers by the kerb.
    hem = np.asarray(grass.filter(ImageFilter.GaussianBlur(2.95)))
    profile = np.maximum(base, np.maximum(0., red/255. - hem/255.)*.75)
    atlas = np.stack([red, np.rint(tree*255), np.rint(profile*255)], -1).astype('B')
    image = Image.fromarray(atlas)
    image.save(root / 'meadow.webp', lossless=True, method=5)
    print(image.size, 'meadow, canopy, contact | texels:', (atlas>10).sum((0, 1)))
