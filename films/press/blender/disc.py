"""Unrolls the photographed slice of melon so that it is a true circle, for textures.py: uv run --with pillow --with numpy --with scipy films/press/blender/disc.py"""
import numpy as np
from PIL import Image, ImageFilter
im=Image.open('photos/raw/melondisc_H7OrpdD6Gls.jpg').convert('RGB'); print(im.size)
a=np.asarray(im).astype(float); W,H=im.size
s=(a.max(2)-a.min(2))>38
s&=a.max(2)>90
ys,xs=np.nonzero(s); x0,x1=np.percentile(xs,[.2,99.8]); y0,y1=np.percentile(ys,[.2,99.8]); cx,cy=(x0+x1)/2,(y0+y1)/2
# outline radius by angle, then unroll so the melon becomes a true circle
th=np.linspace(0,2*np.pi,2048,endpoint=False); R=[]
for t in th:
    r=np.arange(200,int(max(x1-x0,y1-y0)*.6)); X=np.clip((cx+r*np.cos(t)).astype(int),0,W-1);Y=np.clip((cy+r*np.sin(t)).astype(int),0,H-1)
    k=np.nonzero(s[Y,X])[0]; R.append(r[k[-1]] if len(k) else 0)
R=np.array(R,float); 
from numpy.fft import fft,ifft
f=fft(np.r_[R]); f[24:-23]=0; R=ifft(f).real-6
N=2400; yy,xx=np.mgrid[0:N,0:N]; u=(xx-N/2)/(N/2); v=(yy-N/2)/(N/2); rr=np.hypot(u,v); t=np.arctan2(v,u)%(2*np.pi)
rad=np.interp(t,th,R,period=2*np.pi)*np.minimum(rr,1.0)*.995
from scipy.ndimage import map_coordinates as m
X=cx+rad*np.cos(t);Y=cy+rad*np.sin(t)
o=np.dstack([m(a[...,c],[Y,X],order=1,mode='nearest') for c in range(3)]).clip(0,255).astype(np.uint8)
Image.fromarray(o).save('out/press/melondisc.png'); print(cx,cy,R.min(),R.max())
