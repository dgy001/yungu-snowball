"""Bake a fitted servery from the campus baseline. Run from the game root:
python tools/serve.py /path/to/ygmodel/chunks/L1.glb
Requires numpy, scipy and node. The output is bundled with the offline game.
"""
import json, struct, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation

src = Path(sys.argv[1]).read_bytes()
n = struct.unpack_from('<I', src, 12)[0]
doc = json.loads(src[20:20+n])
plan = json.loads(subprocess.check_output(['node','--input-type=module','-e',
    "import * as layout from './map/dining/servingPlan.js';console.log(JSON.stringify(layout))"]))
def array(i):
    a=doc['accessors'][i]
    b=doc['bufferViews'][a['bufferView']]
    fmt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'B'}[a['componentType']]
    size={'SCALAR':1,'VEC3':3}[a['type']]
    return np.frombuffer(src,dtype=fmt,count=a['count']*size,offset=28+n+
        b.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,size)

# The server split the two continuous case shells on a tile boundary.
# Reassemble by surface before editing the end faces. Do not take wall
# returns, piers or the north vestibule from adjacent meshes.
def extract():
    names=['Detail_Geometry.'+s for s in ['017','020','025','026','055']]
    names+=['Glass_Geometry.'+s for s in ['050','051','056']]
    for node in doc['nodes']:
        if node.get('name') not in names:continue
        rot=Rotation.from_quat(node.get('rotation',[0,0,0,1])).as_matrix()
        offset=np.array(node.get('translation',[0,0,0]))+[-42.5,-.22,84.5]
        for part in doc['meshes'][node['mesh']]['primitives']:
            mat=part['material']
            if mat not in (14,15,16,18,20,24,43,52,60,74,102):continue
            xyz=array(part['attributes']['POSITION'])*node.get('scale',[1,1,1])
            xyz=xyz@rot.T+offset
            tri=xyz[array(part['indices']).reshape(-1,3)]
            lower=np.array([75.7,-.004,-80.66])
            upper=np.array([125.57,3.18,-75.84])
            take=((tri>=lower)&(tri<=upper)).all(axis=(1,2))
            if take.any():yield tri[take],np.full(take.sum(),mat,dtype=int)

# Surface families in the game renderer. Preserve steel, pastel lacquer,
# original coloured tray laminations, the light strip and clear glazing.
palette={
    14:(159,165,163,15),15:(31,63,98,10),16:(151,174,71,10),
    18:(233,224,204,16),20:(243,197,55,10),24:(38,40,43,15),
    43:(73,91,102,15),52:(231,219,200,10),60:(192,143,106,12),
    74:(255,237,196,11),102:(174,206,213,20)
}
tri,mat=map(np.concatenate,zip(*extract()))
x,y,z=tri.mean(1).T
ly=tri[:,:,1].min(1); hy=tri[:,:,1].max(1)
facing=.0019446
result=[]
def put(selection,dx=0):
    t=tri[selection]+[dx,0,dx*facing]
    result.append((t,mat[selection]))
def strip(selection,lo,hi,start,end):
    # Change only the stock lengths. Leave the transverse profile,
    # centimetre edge reveals, extrusion depth and elevation untouched.
    t=tri[selection].copy()
    a=t[:,:,0]
    dx=np.interp(a,[lo+.16,hi-.16],[start-lo,end-hi])
    a+=dx
    t[:,:,2]+=dx*facing
    result.append((t,mat[selection]))

fence=(mat==43)
tape=(z<-78.58)
trays=(z<-77.192)&~tape&(mat!=18)
screens=(mat==24)&(ly>2.15)
well=((mat==14)|(mat==24))&(ly>.94)&(hy<1.03)
upright=(mat==14)&(ly>.964)&(hy<2.07)&(hy>1.1)
body=~(fence|tape|trays|screens|well|upright)
west,east=plan['banks']
strip(body&(x<104),84.922,100.451,west['left'],west['right'])
strip(body&(x>=104),107.093,125.468,east['left'],east['right'])
# Keep the actual short western partition. Its eastern tip used to stick
# out all the way to the lift lobby. The remainder lives inside the case.
strip(fence&(x<104),75.823,100.823,75.823,west['right']-.04)
strip(fence&(x>=104),106.473,121.82,east['left']+.04,121.82)
# Translate individual full-sized cases, vertical supports, wells and tray
# tables. Never scale a numbered screen or turn a round base into an oval.
for bank in plan['banks']:
    spans=[v for v in plan['windows'] if bank['left']<v['x']<bank['right']]
    poles=[bank['left']+.103]+[(a['x']+b['x'])*.5 for a,b in zip(spans,spans[1:])]+[bank['right']-.103]
    for pos in poles:put(upright&(abs(x-89.405)<.055),pos-89.405)
    for win in spans:
        put(screens&(abs(x-110.157)<.92),win['x']-110.157)
        put(well&(abs(x-87.832)<.85),win['x']-87.832)
for old,new in zip([85.825,92.455,107.995,117.475],plan['trayStations']):
    put(trays&(abs(x-old)<.57),new-old)
for row in plan['queues']:
    for pin in row:put(tape&(mat==14)&(abs(x-94.90)<.185),pin-94.9)
    strip(tape&(mat==15)&(x<103),94.9,99.06,row[0],row[-1])

# Flat game geometry with vertex colours and material streams.
verts,mats=map(np.concatenate,zip(*result))
out={'asset':{'version':'2.0','generator':'Yungu L1 / servery'},'scene':0,'scenes':[{'nodes':[0,1]}],
     'nodes':[],'meshes':[],'buffers':[],'bufferViews':[],'accessors':[]}
buf=bytearray()
def append(a,fmt,typ):
    i=len(out['accessors'])
    a=a.reshape(-1,3 if typ=='VEC3' else 4)
    part=a.tobytes()
    out['bufferViews'].append({'buffer':0,'byteOffset':len(buf),'byteLength':len(part)})
    buf.extend(part)
    buf.extend(bytes(-len(buf)%4))
    acc={'bufferView':i,'componentType':fmt,'count':len(a),'type':typ}
    if fmt==5126:acc.update(min=a.min(0).tolist(),max=a.max(0).tolist())
    else:acc['normalized']=True
    out['accessors'].append(acc)
    return i
for mask,name in [(mats!=102,'CampusL1Servery'),(mats==102,'GlassL1Servery')]:
    pos=verts[mask].reshape(-1,3).astype('<f4')
    rgba=np.repeat(np.array([palette[i] for i in mats[mask]],dtype='B'),3,axis=0)
    surf=np.full_like(rgba,[10,231,206,127])
    surf[:,0]=rgba[:,3]
    surf[:,2]=np.clip(175+pos[:,1]*26,174,223)
    attr={'POSITION':append(pos,5126,'VEC3'),'COLOR_0':append(rgba[:,:3].copy(),5121,'VEC3'),
          '_FINISH':append(surf,5121,'VEC4')}
    out['nodes'].append({'mesh':len(out['meshes']),'name':name})
    out['meshes'].append({'name':name,'primitives':[{'attributes':attr}]})
out['buffers'].append({'byteLength':len(buf)})
js=json.dumps(out,separators=(',',':')).encode()
js+=b' '*(-len(js)%4)
data=struct.pack('<4sIII4s',b'glTF',2,len(js)+len(buf)+28,len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+buf
Path('src/ygmodel/l1-servery.glb').write_bytes(data)
