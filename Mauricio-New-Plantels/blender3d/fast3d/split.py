# the vector compiler wants one variable per declaration when one uses another: float a = 1, b = a;  →  float a = 1; float b = a;
import re,sys
s=re.sub(r"//[^\n]*", "", open(sys.argv[1]).read()); out=''; i=0; T=re.compile(r'(?:static )?(?:const )?(?:uniform |varying )?(?:unsigned int|float|int|bool|f3) (?=[A-Za-z_])')
while i<len(s):
    prev=out.rstrip()[-1:] ; m=T.match(s,i)
    if m and prev in ';{})' and (i==0 or not s[i-1].isalnum()):
        j=m.end(); d=0; parts=[]; k=j; ok=False; last=''
        while j<len(s):
            c=s[j]
            if c=='{' and d==0 and last not in '=,{': break
            if c in '([{': d+=1
            if c in ')]}': d-=1
            if d<0: break
            if c==',' and d==0: parts.append(s[k:j]); k=j+1
            if c==';' and d==0: parts.append(s[k:j]); ok=True; break
            if not c.isspace(): last=c
            j+=1
        if ok and len(parts)>1 and 'struct' not in s[max(0,i-40):i]: out+=' '.join(m.group(0)+p.strip()+';' for p in parts); i=j+1; continue
    out+=s[i]; i+=1
open(sys.argv[2],'w').write(out)
