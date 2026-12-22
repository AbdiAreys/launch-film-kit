"""Cuts the summit out of its sky and writes both layers: uv run --with opencv-python-headless films/press/cut-peak.py"""
import os

import cv2
import numpy as np
im=cv2.imread('photos/raw/peaka_nuvVDKZz-5Y.jpg'); im=cv2.resize(im,(1920,round(1920*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA); H,W=im.shape[:2]; k=3.0
# rough outline of the summit, in the 640-wide preview's pixels
P=np.array([(333,62),(300,100),(292,140),(250,165),(238,210),(215,255),(190,290),(120,345),(80,426),(640,426),(640,215),(615,212),(585,245),(580,300),(560,322),(520,285),(488,262),(480,205),(455,150),(420,112),(385,75)])*k
m=np.full((H,W),cv2.GC_BGD,np.uint8); full=np.zeros((H,W),np.uint8); cv2.fillPoly(full,[P.astype(np.int32)],1)
ker=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
out=cv2.dilate(full,ker(61)); inn=cv2.erode(full,ker(61)); m[out>0]=cv2.GC_PR_BGD; m[full>0]=cv2.GC_PR_FGD; m[inn>0]=cv2.GC_FGD
b,g,r=[im[...,i].astype(int) for i in range(3)]; sky=(b-r>45)&(b>110)&(inn==0); m[sky]=cv2.GC_BGD
s=cv2.resize(im,None,fx=.5,fy=.5); ms=m[::2,::2][:s.shape[0],:s.shape[1]].copy(); cv2.grabCut(s,ms,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
a=np.where((ms==1)|(ms==3),255,0).astype(np.uint8); a=cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC)
n,l,st,_=cv2.connectedComponentsWithStats((a>127).astype(np.uint8)); a[l!=1+np.argmax(st[1:,4])]=0; a[sky]=0; a=cv2.GaussianBlur(a,(0,0),1.1)
# the foot of the peak is in cloud: let the cut-out fade there
yy=np.arange(H)[:,None]; a=(a*np.clip((1000-yy)/140,0,1)).astype(np.uint8)
print(W,H); os.makedirs('public/press/photos',exist_ok=True)
big=cv2.resize(cv2.imread('photos/raw/peaka_nuvVDKZz-5Y.jpg'),(3840,2552)); cv2.imwrite('public/press/photos/peak.jpg',big,[1,90]); cv2.imwrite('public/press/photos/peak-cut.webp',np.dstack([big,cv2.resize(a,(3840,2552),interpolation=cv2.INTER_CUBIC)]),[cv2.IMWRITE_WEBP_QUALITY,90])
