import json,subprocess,collections,re
from ext import *
OUTL=re.compile(r'(OUTPUT|Output|Expected output|Console output|Sample output)\W*$')
items=[];meta={}
for k,a,t,b in topics():
    bl=blocks(b)
    for i,x in enumerate(bl):
        if OUTL.search(x['gap'][-40:]): x['isout']=1;continue
        src='';
        for n in range(0,5):
            if i+n>=len(bl): break
            y=bl[i+n]
            if n and (OUTL.search(y['gap'][-40:]) or len(y['gap'])>60): break
            q=y['t']; m=NAME.match(q)
            if m:
                if n: break
                if not re.search(r'\.csx?\s*$',m[0].strip(),re.I): break
                q=q[m.end():]
            src+=('\n' if n else '')+q
            id=f'{a}#{i}+{n}';items.append({'id':id,'src':USE+src});meta[id]=src
json.dump(items,open('in1.json','w'));json.dump(meta,open('meta1.json','w'));print(len(items),'candidates')
