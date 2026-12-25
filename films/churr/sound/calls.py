# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26"]
# ///
"""The birds of the film: cut out of field recordings, cleaned, and laid on the beat.

  uv run films/churr/sound/calls.py <folder with the recordings>

Writes  public/churr/audio/birds.wav     what is heard
        public/churr/photos/song.png     the picture of exactly that: 300 columns a second, 432 rows from 260 Hz to 9 kHz
        films/churr/calls.json           a box round every call, in frames and heights, for the picture

So the shapes on screen, the boxes round them and the sound are one list and cannot drift apart. The folder holds the recordings
in SOURCES, each saved under its name here (whip1.mp3 and so on).
"""
import glob
import json
import sys
from pathlib import Path
import struct
import subprocess
import zlib

import numpy as np

SR=24000
def load(p,ss=0,t=None):
    a=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(a,capture_output=True).stdout,np.float32).copy()
N=1024;H=256;W=np.hanning(N).astype(np.float32)
def stft(y,h=H):
    n=1+max(0,(len(y)-N))//h
    return np.stack([np.fft.rfft(W*y[i*h:i*h+N]) for i in range(n)])
def istft(S,L,h=H):
    y=np.zeros(L+N);w=np.zeros(L+N)
    for i,s in enumerate(S):
        y[i*h:i*h+N]+=np.fft.irfft(s)*W; w[i*h:i*h+N]+=W*W
    return (y/np.maximum(w,1e-3))[:L].astype(np.float32)
def clean(y,lo,hi,k=2.2,floor=.03):
    """keeps what stands above each band's own noise, inside lo..hi Hz"""
    S=stft(np.pad(y,(0,N)));A=np.abs(S);n=np.median(A,0)*1.0+1e-9
    g=np.clip((A/(n*k)-1)/1.6,0,1)
    # smooth over time and frequency so that nothing chirps
    ker=np.array([.25,.5,.25])
    g=np.apply_along_axis(lambda v:np.convolve(v,ker,'same'),0,g); g=np.apply_along_axis(lambda v:np.convolve(v,ker,'same'),1,g)
    f=np.fft.rfftfreq(N,1/SR); b=np.clip((f-lo*.85)/(lo*.15),0,1)*np.clip((hi*1.1-f)/(hi*.1),0,1)
    return istft(S*(floor+(1-floor)*g)*b,len(y))
def png(p,a):
    h,w=a.shape;raw=b''.join(b'\0'+a[i].tobytes() for i in range(h))
    c=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    open(p,'wb').write(b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',w,h,8,0,0,0,0))+c(b'IDAT',zlib.compress(raw,6))+c(b'IEND',b''))
def wav(p,y):
    y=(np.clip(y,-1,1)*32767).astype('<i2');d=y.tobytes()
    open(p,'wb').write(b'RIFF'+struct.pack('<I',36+len(d))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,SR,SR*2,2,16)+b'data'+struct.pack('<I',len(d))+d)

REPO=Path(__file__).resolve().parents[3]
SOURCES={
 "whip1": "https://www.inaturalist.org/observations/117747018",
 "screech0": "https://www.inaturalist.org/observations/402082435",
 "thrush1": "https://www.inaturalist.org/observations/220492782",
 "thrush2": "https://www.inaturalist.org/observations/220478335",
 "cardinal0": "https://www.inaturalist.org/observations/382288848",
 "cardinal1": "https://www.inaturalist.org/observations/359365123",
 "wren1": "https://www.inaturalist.org/observations/83864479",
 "wren2": "https://www.inaturalist.org/observations/202471037",
 "robin2": "https://www.inaturalist.org/observations/358314364",
 "barredowl1": "https://www.inaturalist.org/observations/356364342"
}
FPS=30;TOTAL=32.0
#  name, source, cut from, to, at (frame), gain, speed (1.03 = 3% faster and higher)
CALLS=[
 ('whip','whip1',2.56,3.30,0,.9,1),('whip','whip1',3.66,4.40,30,.9,1),('whip','whip1',5.02,5.52,60,.8,1),('whip','whip1',2.56,3.30,90,.6,1),('screech','screech0',2.62,3.40,104,.45,1),
 ('thrush','thrush2',3.62,4.44,135,.8,1),('cardinal','cardinal1',1.42,3.60,150,.7,1),('wren','wren2',1.50,3.10,180,.8,1),('robin','robin2',1.34,2.60,206,.7,1),('barredowl','barredowl1',3.55,5.02,234,1,1),
 ('barredowl','barredowl1',8.90,9.52,314,1,1),
 ('cardinal','cardinal0',.15,1.70,368,.6,1),('whip','whip1',2.56,3.30,411,.7,1),
 ('thrush','thrush1',6.42,7.52,484,.95,1),('thrush','thrush2',4.93,6.28,540,.7,1),
 ('screech','screech0',7.70,10.00,606,.4,1),('whip','whip1',3.66,4.40,651,.5,1),
 ('robin','robin2',1.34,3.24,696,.6,1),('wren','wren1',5.50,7.24,708,.7,1),('thrush','thrush2',4.93,6.28,720,.75,1),('cardinal','cardinal1',1.42,4.48,732,.7,1),('robin','robin2',5.76,6.90,750,.6,1.04),('wren','wren2',1.50,3.10,762,.8,1),('thrush','thrush1',6.42,7.52,774,.8,1),('cardinal','cardinal0',.15,2.75,782,.7,1),('robin','robin2',1.34,3.24,798,.6,.97),('thrush','thrush2',3.62,4.44,808,.7,1),('wren','wren2',1.50,3.10,816,.6,1.03),
 ('whip','whip1',2.56,3.30,870,.8,1)]
C=dict(whip=(1000,4500),wren=(1500,7500),cardinal=(1200,8000),thrush=(1500,8000),robin=(1500,7000),screech=(600,2500),barredowl=(220,1100))
cache={}
def cut(n,s,a,b,sp):
    if s not in cache:
        y=load(glob.glob(f'{sys.argv[1]}/{s}.*')[0],0,16);cache[s]=clean(y,*C[n],floor=.0)
    y=cache[s][int(a*SR):int(b*SR)].copy();k=int(.012*SR);y[:k]*=np.linspace(0,1,k);y[-k*3:]*=np.linspace(1,0,k*3)
    if sp!=1: x=np.arange(0,len(y)-1,sp);y=np.interp(x,np.arange(len(y)),y).astype(np.float32)
    return y/(np.abs(y).max()+1e-9)
L=int(TOTAL*SR);out=np.zeros(L+SR*4,np.float32)
COLS=300;ROWS=432;FLO,FHI=260.,9000.   # the picture: columns a second, rows, lowest and highest pitch
hop=SR//COLS;fr=np.fft.rfftfreq(N,1/SR);rows=FLO*(FHI/FLO)**(np.arange(ROWS)/(ROWS-1))
def pic(y):
    S=np.abs(stft(np.pad(y,(N//2,N)),hop)).astype(np.float32);A=20*np.log10(S+1e-7)
    P=np.stack([np.interp(rows,fr,a) for a in A]);return P
spec=np.full((int(TOTAL*COLS)+COLS*4,ROWS),-140.,np.float32);boxes=[]
for n,s,a,b,at,g,sp in CALLS:
    y=cut(n,s,a,b,sp);i=int(at/FPS*SR);out[i:i+len(y)]+=y*g
    P=pic(y);P-=P.max();c=int(at/FPS*COLS);m=min(len(P),len(spec)-c);spec[c:c+m]=np.maximum(spec[c:c+m],P[:m])
    on=P>-26;t=np.where(on.sum(1)>2)[0];q=np.where(on.sum(0)>2)[0]
    boxes.append(dict(name=n,at=at,from_=round(float(at+t[0]/COLS*FPS),1),to=round(float(at+t[-1]/COLS*FPS),1),low=round(float(q[0]/(ROWS-1)),3),high=round(float(q[-1]/(ROWS-1)),3)))
spec=spec[:int(TOTAL*COLS)];G=np.clip((spec+46)/46,0,1)**1.15
# the wood itself: insects as a soft band, and the grain of the night
r=np.random.default_rng(7);T=G.shape[0];noise=r.random(G.shape)**3
sm=lambda v,k:np.convolve(v,np.ones(k)/k,'same')
band=np.exp(-((np.arange(ROWS)/ROWS-.80)/.035)**2);pulse=(np.sin(np.arange(T)/COLS*2*np.pi*7.0)>-.2)*(sm(r.random(T),90)*1.0);
low=np.exp(-np.arange(ROWS)/ROWS*7);slow=sm(r.random(T),200)
G=np.maximum(G,(.10+.16*low[None]*slow[:,None]*2)*noise+(band[None]*pulse[:,None]*.42)*(.4+.6*r.random(G.shape)))
png(REPO/'public/churr/photos/song.png',(np.clip(G,0,1).T[::-1]*255).astype(np.uint8))
y=out[:L];y*=.8/np.abs(y).max();wav(REPO/'public/churr/audio/birds.wav',y)
json.dump(dict(cols=COLS,rows=ROWS,low=FLO,high=FHI,calls=[{('from' if k=='from_' else k):v for k,v in b.items()} for b in boxes]),open(REPO/'films/churr/calls.json','w'),indent=0)
for b in boxes:print(b['name'],b['at'],b['from_'],b['to'],b['low'],b['high'])
