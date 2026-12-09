'use strict';
// ---------- shared helpers ----------
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp = (a,b,t)=>a+(b-a)*t;
const ease = t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const easeIO = t=>{t=clamp(t);return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2};
const easeOut = t=>1-Math.pow(1-clamp(t),3);
const easeIn = t=>Math.pow(clamp(t),3);
const easeBack = t=>{t=clamp(t);const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)};
const prog = (t,a,b)=>clamp((t-a)/(b-a));
const win = (t,a,b,fi=.25,fo=.25)=>Math.min(prog(t,a,a+fi),1-prog(t,b-fo,b));
const TAU = Math.PI*2;
const FT = 'Anton', FC = '"Inter Display", Inter, sans-serif', FTY = '"Special Elite", monospace', FS = 'Playfair, serif';

function txt(c,s,x,y,size,o={}){
  if((o.alpha??1)<=0.001) return;
  c.save(); c.globalAlpha*=o.alpha??1;
  c.translate(x,y); if(o.rot) c.rotate(o.rot); if(o.scale) c.scale(o.scale,o.scale);
  c.font=`${o.weight||''} ${size}px ${o.font||FT}`.trim();
  c.textAlign=o.align||'center'; c.textBaseline='middle';
  if(o.ls) c.letterSpacing=o.ls+'px';
  if(o.shadow!==false){ c.fillStyle='rgba(0,0,0,.35)'; c.fillText(s,0,size*.06); }
  if(o.stroke!==false){c.lineJoin='round';c.lineWidth=o.strokeW||Math.max(8,size*.16);c.strokeStyle=o.stroke||'#111';c.strokeText(s,0,0);}
  c.fillStyle=o.color||'#fff'; c.fillText(s,0,0);
  c.restore();
}
function rrect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function shake(t,times,amp=26,dur=.6){let x=0,y=0;for(const t0 of times){const d=t-t0;if(d>=0&&d<dur){const k=(1-d/dur)**2*amp;x+=Math.sin(d*93)*k;y+=Math.cos(d*71)*k;}}return {x,y};}
function flashA(t,times,dur=.3,a=.6){let v=0;for(const t0 of times){const d=t-t0;if(d>=0&&d<dur)v=Math.max(v,(1-d/dur)**2*a);}return v;}
function transp(col){const m=/rgba?\(([^,]+),([^,]+),([^,)]+)/.exec(col);return m?`rgba(${m[1]},${m[2]},${m[3]},0)`:'rgba(255,255,255,0)';}
function glow(c,x,y,r,col){if(!(r>0))return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,transp(col));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
// stamp-style label: pops in with overshoot
function stamp(c,s,x,y,size,t0,t,o={}){
  const a=prog(t,t0,t0+.16); if(a<=0) return; const sc=lerp(o.from||2.2,1,easeOut(a));
  c.save(); c.translate(x,y); c.rotate(o.rot??-.08); c.scale(sc,sc); c.globalAlpha=Math.min(1,a*1.4)*(o.alpha??1);
  c.font=`${size}px ${FT}`; const w=c.measureText(s).width+size*.7;
  if(o.box!==false){ c.lineWidth=size*.12; c.strokeStyle=o.col||'#E8231B'; rrect(c,-w/2,-size*.72,w,size*1.44,size*.18); c.fillStyle=o.bg||'rgba(255,255,255,.0)'; c.fill(); c.stroke(); }
  c.restore();
  txt(c,s,x,y,size,{color:o.col||'#E8231B',rot:o.rot??-.08,scale:sc,stroke:o.stroke||'#fff',strokeW:size*.14,alpha:Math.min(1,a*1.4)*(o.alpha??1)});
}
