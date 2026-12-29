import json,subprocess,collections,re,sys,time
USE='global using System;global using System.Collections.Generic;global using System.IO;global using System.Linq;global using System.Net.Http;global using System.Threading;global using System.Threading.Tasks;\n'
CK=open('check.cs').read();C=[c for c in json.load(open('conv.json')) if c['ok']]
def src(c,k): 
    u=''.join(l+'\n' for l in (c['usings']+(''.join(re.findall(r'^using [^\n(]*;\n',c[k],re.M)) if k=='sol' else '')).split('\n') if l.strip())
    u=''.join(dict.fromkeys(x+'\n' for x in u.split('\n') if x));b=re.sub(r'^using [^\n(]*;\n','',c[k],flags=re.M) if k=='sol' else c[k]
    return USE+u.replace('using ','global using ')+'#line 1 "Your code"\n'+b+'\n#line 1 "Main"\n'+c['main']+'\n#line hidden\n'+CK.replace('CLS',c['cls'])
it=[{'id':f"{k}|{c['file']}",'src':src(c,k)} for c in C for k in('sol','start')]
json.dump(it,open('v.in','w'));t=time.time();subprocess.run(['dotnet','bin/chk.dll','v.in','v.out'],stdout=subprocess.DEVNULL);print('sec',time.time()-t)
O={x['id']:x for x in json.load(open('v.out'))};cnt=collections.Counter();n=[]
for c in C:
    o=O['sol|'+c['file']];nm=c['file'].split('/')[-3]+'/'+c['cls']
    k='nocompile' if not o['ok'] else 'timeout' if o['timeout'] else 'crash' if o['code'] else 'fail' if '[FAIL]' in o['out'] else 'ok' if '[PASS]' in o['out'] else 'none'
    c['v']=k;cnt['sol '+k]+=1
    if k!='ok' and cnt['sol '+k]<=12: print(k,nm,(o.get('err') or [o['stderr'][:200],[l for l in o['out'].split('\n') if 'FAIL' in l][:3]]))
    n.append(o.get('out','').count('[PASS]'))
    s=O['start|'+c['file']];k='nocompile' if not s['ok'] else 'timeout' if s['timeout'] else 'crash' if s['code'] else 'ok' if '[FAIL]' in s['out'] else 'passes'
    c['s']=k;cnt['start '+k]+=1
    if k!='ok' and cnt['start '+k]<=8: print('START',k,nm,(s.get('err') or [s['stderr'][:200],s['out'][:100]]))
json.dump(C,open('conv2.json','w'));print(cnt,'tests',sum(n),'fewest',sorted(n)[:12])
