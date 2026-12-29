# exactly what the page sends to the compiler, for every task (solution and starter) and program
import pickle,json,subprocess,collections,os
from build import USE
B,LB=pickle.load(open('built.pkl','rb'));it=[]
for a,l in LB.items():
    u=l.get('usings',USE)
    for t in l['tasks']:
        for k in('sol','start'): it.append({'id':f'{a}|{t["id"]}|{k}','src':u+'#line 1 "Your code"\n'+t[k]+'\n#line 1 "Main"\n'+t['main']+'\n#line hidden\n'+l['check']})
    for g in l['programs']: it.append({'id':f'{a}|{g["id"]}|prog','src':u+'#line 1 "Program.cs"\n'+g['code']})
json.dump(it,open('l.in','w'));subprocess.run(['dotnet','bin/chk.dll','l.in','l.out'],stdout=subprocess.DEVNULL)
O={x['id']:x for x in json.load(open('l.out'))};c=collections.Counter();bad=[]
import re
nm={}
for x in it:
    o=O[x['id']];a,t,k=x['id'].split('|')
    if not o['ok']: r='nocompile'
    elif o['timeout'] or o['code']: r='crash'
    elif k=='prog': r='ok' if re.sub(r'\s','',o['out'])==re.sub(r'\s','',next(g['out'] for g in LB[a]['programs'] if g['id']==t)) else 'diff'
    elif k=='sol': r='ok' if '[PASS]' in o['out'] and '[FAIL]' not in o['out'] else 'fail'
    else: r='ok' if '[FAIL]' in o['out'] else 'passes'
    c[k+' '+r]+=1
    if r!='ok': bad.append((x['id'],r,(o.get('err') or [o['stderr'][:150],o['out'][:150]])[:2]))
print(c);[print(b) for b in bad[:25]];json.dump([b[0] for b in bad],open('bad.json','w'))
