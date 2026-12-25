"""Local ambient light for the gallery entrance and adjusted dining furniture.
Run from the game root after serve.py. Requires numpy, scipy, embreex and PIL.
Replace only the dining red channel. The two residence channels are independent.
"""
import subprocess,os
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
from PIL import Image

path=Path('map/residence/lighting.webp')
base=Image.open(os.getenv('LIGHT_SOURCE',str(path))).convert('RGB')
tri=np.frombuffer(subprocess.check_output(['node','tools/diningGeometry.mjs']),dtype='<f4').reshape(-1,3,3)
scene=EmbreeScene()
geometry=TriangleMesh(scene,tri.copy())
img=np.array(base)
h,w=img.shape[:2]
y,x=np.mgrid[:h,:w]
x=59+(x+.5)*76/w
z=-99+(y+.5)*24/h
# The red channel also lights the display hall. Retain its existing lighting
# away from the stands. Keep solid walls and the columns in the ray scene.
def rect(l,t,r,b,soft=.48):
 a=np.minimum(np.minimum(x-l,r-x),np.minimum(z-t,b-z))
 v=np.clip(a/soft,0,1)
 return v*v*(3.-2.*v)
a=np.maximum.reduce([rect(73.16,-91,76.76,-84.68),rect(82.5,-98.92,132.44,-74.32)])
use=a>0
px,pz=x[use],z[use]
# Cosine-distributed hemisphere, pixel jitter and a fixed seed. Contact near
# a thin steel leg should fade much faster than contact at a cupboard.
rng=np.random.default_rng(3821)
samples=64
baked=np.zeros_like(x)
values=[]
for first in range(0,len(px),24000):
 xx=px[first:first+24000];zz=pz[first:first+24000]
 acc=np.zeros(len(xx))
 spin=rng.uniform(0,2*np.pi,len(xx))
 for i in range(samples):
  rad=np.sqrt((i+rng.random(len(xx)))/samples)
  angle=spin+i*2.39996323
  d=np.stack([np.cos(angle)*rad,np.sqrt(1-rad*rad),np.sin(angle)*rad],-1).astype('f')
  p=np.stack([xx+rng.uniform(-.024,.024,len(xx)),np.full(len(xx),.021),
              zz+rng.uniform(-.011,.011,len(xx))],-1).astype('f')
  hit=scene.run(p,d,output=1)
  r=np.clip(hit['tfar'],0,16)
  acc+=.62*np.exp(-r/.49)+.38*np.exp(-r/1.13)
 values.append(np.clip(1.012-1.34*acc/samples,.21,1.))
baked[use]=np.concatenate(values)
# Keep the luminance channel seamless at the transition into unedited bays.
baked[~use]=img[:,:,0][~use]/255.
baked=gaussian_filter(baked,sigma=(1.29,.66))
img[:,:,0]=np.round(255*baked*a+img[:,:,0].astype(float)*(1.-a))
Image.fromarray(img).save(path,lossless=True,method=4)
