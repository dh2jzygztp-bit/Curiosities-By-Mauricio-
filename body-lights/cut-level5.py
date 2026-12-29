# python3 body-lights/cut-level5.py : cuts the vidIQ picture of the torn face (thumb-eyes/level5-vidiq.jpg) into the pieces that make-level5.js uses:
#   level5-good.webp   his good half and the torn paper; the other half is transparent
#   level5-paper.webp  the strip of paper alone
#   level5-blank.webp  the good half without brow, pupil and smile, to draw another expression
import os
from PIL import Image, ImageFilter
import numpy as np
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'thumb-eyes','')
a=np.asarray(Image.open(D+'level5-vidiq.jpg').convert('RGB')).astype(float); H,W,_=a.shape; X=np.arange(W)[None,:]
mx=a.max(2); mn=a.min(2); sat=np.where(mx>0,(mx-mn)/np.maximum(mx,1),0)
soft=lambda m: np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7)))
save=lambda im,n: im.save(D+n,quality=94,method=6,alpha_quality=100)
# the right edge of the paper, row by row: the run of light, colourless pixels that follows the one of the row before
ok=(mx>150)&(sat<.10); R=[]; prev=None
for y in range(H):
    runs=[]; s=None
    for i,v in enumerate(np.append(ok[y,690:905],False)):
        if v and s is None: s=i
        if not v and s is not None:
            if runs and s-runs[-1][1]<=4: runs[-1][1]=i
            else: runs.append([s,i])
            s=None
    runs=[r for r in runs if r[1]-r[0]>=22]
    if not runs: R.append(R[-1]); continue
    e=690+(max(runs,key=lambda r:r[1]-r[0]) if prev is None else min(runs,key=lambda r:abs(690+r[1]-prev)))[1]
    if prev is not None and abs(e-prev)>26: e=prev+np.sign(e-prev)*6
    R.append(e); prev=e
R=np.array(R); right=np.clip((R[:,None]-1.2-X)/1.6+.5,0,1)
good=Image.fromarray(np.dstack([a.astype('uint8'),soft(right)])); save(good,'level5-good.webp')
# its left edge; where the shade is too light to find it, a line drawn by hand
ok=(mx>205)&(sat<.075); L=[]; prev=None
for y in range(H):
    x=int(R[y])-14; miss=0; last=x
    while x>640:
        if ok[y,x]: last=x; miss=0
        else:
            miss+=1
            if miss>7: break
        x-=1
    if prev is not None and abs(last-prev)>10: last=prev+np.sign(last-prev)*4
    L.append(last); prev=last
L=np.maximum(np.array(L,float),np.interp(np.arange(H),[0,150,262,360,512,560,752,900,1030,1052,1085,1172,1187,1191,1240,1254,1270,1285,1535],[760,700,738,700,722,722,722,722,734,725,735,776,784,770,741,726,732,738,722]))
save(Image.fromarray(np.dstack([a.astype('uint8'),soft(np.clip((X-L[:,None]-1)/1.6+.5,0,1)*right)])),'level5-paper.webp')
# the features go: every column is filled from the pixels above and below them
b=np.asarray(good).astype(float).copy(); lum=b[...,:3].mean(2)
for x0,y0,x1,y1 in [(335,650,560,752),(415,850,550,985),(560,1070,716,1222)]:
    m=np.zeros(lum.shape,bool); m[y0:y1,x0:x1]=lum[y0:y1,x0:x1]<205; m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(19)))>0
    for x in np.where(m.any(0))[0]:
        ys=np.where(m[:,x])[0]
        for run in np.split(ys,np.where(np.diff(ys)>1)[0]+1):
            u,v=run[0]-1,run[-1]+1; A=b[u-3:u+1,x,:3].mean(0); B=b[v:v+4,x,:3].mean(0); t=((run-u)/(v-u))[:,None]; b[run,x,:3]=A*(1-t)+B*t
save(Image.fromarray(b.clip(0,255).astype('uint8'),'RGBA'),'level5-blank.webp')
