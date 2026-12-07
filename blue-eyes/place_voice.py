#!/usr/bin/env python3
# Run from blue-eyes/: python3 place_voice.py  -> voice.mp3 (then tools/words.py, caps.py, voice.py)
# Place take A's phrases on the old voice timeline (words.json) so every shot stays in sync.
import json, subprocess, difflib, re, numpy as np
SR=44100
new=json.load(open('words_take_a.json')); old=json.load(open('timeline_words.json'))
norm=lambda w: re.sub(r'[^a-z]','',w.lower())
sm=difflib.SequenceMatcher(None,[norm(w[2]) for w in new],[norm(w[2]) for w in old],autojunk=False)
m={}
for a,b,n in sm.get_matching_blocks():
    for k in range(n): m[a+k]=b+k
assert len(m)==len(new)
raw=subprocess.run(['ffmpeg','-v','error','-i','voice_take_a.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
A=np.frombuffer(raw,np.float32)
ph=[[0]]
for i in range(1,len(new)):
    if new[i][0]-new[i-1][1]>.12: ph.append([i])
    else: ph[-1].append(i)
END=old[-1][1]+.2
BASE=1.2
def rate(k):
    p=ph[k]; s0=old[m[p[0]]][0]
    nxt=old[m[ph[k+1][0]]][0]-.07 if k+1<len(ph) else END
    ns,ne=max(0,new[p[0]][0]-.03),new[p[-1]][1]+.06
    return max(BASE,(ne-ns)/(nxt-s0+.03)),ns,ne,s0
k=0
while k<len(ph)-1:
    if rate(k)[0]>1.38: ph[k]+=ph.pop(k+1)
    else: k+=1
out=np.zeros(int(SR*(END+.5))); rs=[]
for k,p in enumerate(ph):
    r,ns,ne,s0=rate(k); rs.append(r)
    dev=[(round(s0+(new[i][0]-ns)/r-old[m[i]][0],2),new[i][2]) for i in p]; bad=[d for d in dev if abs(d[0])>.2]
    print(round(r,2), round(s0,2), ' '.join(new[i][2] for i in p))
    PRE=min(.04,ns); seg=A[int((ns-PRE)*SR):int(ne*SR)]
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={r:.4f}','-f','f32le','-'],input=seg.tobytes(),capture_output=True).stdout,np.float32).copy()
    f=int(.012*SR); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f)
    o=max(0,int((s0-.03-PRE/r)*SR)); out[o:o+len(y)]+=y[:len(out)-o]
out=out[:int(END*SR)]
subprocess.run(['ffmpeg','-y','-v','error','-f','f64le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','192k','voice.mp3'],input=out.tobytes())
print('phrases',len(ph),'tempo',round(min(rs),2),round(max(rs),2),round(np.mean(rs),2),'peak',round(np.abs(out).max(),2),'dur',round(len(out)/SR,2))
