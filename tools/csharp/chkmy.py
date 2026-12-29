import sys
from build_lab import *
MY=mine();f=set(sys.argv[1:]);it=[];n=0
for a,T in MY.items():
    for i,x in enumerate(T): it.append({'id':f'{a}|{i}','src':USE+x['sol']});n+=1
R=[run(it,'m1'),run(it,'m2',True)];S=run([{'id':f'{a}|{i}','src':USE+x['start']} for a,T in MY.items() for i,x in enumerate(T)],'m3')
for a,T in MY.items():
    for i,x in enumerate(T):
        r,q=[z[f'{a}|{i}'] for z in R];s=S[f'{a}|{i}']
        if not good(r) or not good(q): print('BAD',a,x['title'],r.get('err') or r['stderr'][:200] or q.get('stderr','')[:200])
        elif norm(r['out'],0)!=norm(q['out'],0): print('DIFF',a,x['title'],r['out'][:60],q['out'][:60])
        elif good(s) and norm(s['out'],0)==norm(r['out'],0): print('SAMESTART',a,x['title'])
        elif not s['ok']: print('starter no compile',a,x['title'],s['err'][0][:80])
print(n,'tasks',{a:len(T) for a,T in MY.items()})
