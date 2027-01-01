"""Turns what Blender made into pixel art: a few colors, and dots to mix them."""
import numpy as np; from PIL import Image
from scipy.cluster.vq import kmeans2
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32-.5
def grade(rgb,con=1.12,sat=1.12,gain=1.0):
    x=np.clip(rgb*gain,0,1); x=np.clip((x-.5)*con+.5,0,1); g=x.mean(-1,keepdims=True); return np.clip(g+(x-g)*sat,0,1)
def pal(px,n):
    np.random.seed(1); i=np.random.choice(len(px),min(len(px),24000),False); c,_=kmeans2(px[i],n,minit='++',iter=12,seed=1); return np.unique((c*255).round(),axis=0)/255
def dither(im,p,amp=.075):
    h,w,_=im.shape; b=np.tile(B,(h//4+1,w//4+1))[:h,:w,None]; q=(im+b*amp).reshape(-1,3).astype('f4'); out=np.empty(len(q),int)
    for a in range(0,len(q),40000): out[a:a+40000]=((q[a:a+40000,None]-p[None])**2).sum(-1).argmin(1)
    return p[out].reshape(h,w,3)
def load(f):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(float)/255; return a[...,:3],a[...,3]>.5
