import json,collections,sys
o={x['id']:x for x in json.load(open(sys.argv[1]))}
good={i:x for i,x in o.items() if x['ok'] and x['out'].strip() and x['code']==0 and not x['timeout']}
print('ok',sum(x['ok'] for x in o.values()),'good',len(good),'threw',sum(x['ok'] and x['code'] not in(0,) and not x['timeout'] for x in o.values()),'timeout',sum(bool(x.get('timeout')) for x in o.values()),'silent',sum(x['ok'] and not x['out'].strip() and x['code']==0 for x in o.values()))
T=collections.defaultdict(set)
for i in good:T[i.split('#')[0]].add(i.split('#')[1].split('+')[0])
from ext import *
import re
for k,a,t,b in topics(): print(a,len(T[a]),'/',len(blocks(b)),end='; ')
