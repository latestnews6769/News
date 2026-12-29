import json,subprocess
from gen import *
import sys
o,meta=load();it=[];ONLY=sys.argv[1:]
for i,src in meta.items():
    if ONLY and i.split('#')[0] not in ONLY: continue
    if good(o.get(i)) or i.endswith('w'): continue
    if not re.search(r'\bMain\s*\(',src) or re.search(r'class\s+Program',src): continue
    us=re.findall(r'^\s*using [\w.]+;.*$',src,re.M);body=re.sub(r'^\s*using [\w.]+;.*\n?','',src,flags=re.M)
    w='\n'.join(u.strip() for u in us)+('\n' if us else '')+'class Program\n{\n'+'\n'.join(('    '+l if l.strip() else l) for l in body.strip('\n').split('\n'))+'\n}'
    it.append({'id':i,'src':USE+w,'w':w})
json.dump(it,open('in2.json','w'));subprocess.run(['dotnet','bin/chk.dll','in2.json','out2.json'])
W={x['id']:x['w'] for x in it};n=0;L=list(o.values());D={x['id']:x for x in L}
for x in json.load(open('out2.json')):
    if good(x): n+=1;D[x['id']]=x;meta[x['id']]=W[x['id']];x['fix']=x.get('fix')
json.dump(list(D.values()),open('out1.json','w'));json.dump(meta,open('meta1.json','w'));print(len(it),'tried',n,'now good')
