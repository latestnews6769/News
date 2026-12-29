import re,json
Q={(q['book']+'-'+q['n']):q for q in json.load(open('toc.json'))};out=[];M={}
ind=lambda s:'\n'.join('    '+l if l.strip() else '' for l in s.strip('\n').split('\n'))
for b in open('mine.txt',encoding='utf-8').read().split('=== ')[1:]:
    hd,rest=b.split('\n',1);i,desc=[x.strip() for x in hd.split('|',1)]
    if rest.startswith('@'): rest=M[rest[1:].strip()]
    M[i]=rest;sig,sol,ts=rest.split('\n---\n');ex='';hp=''
    if '+++' in sol: sol,ex,hp=[x.strip('\n') for x in sol.split('+++')]
    cls='P'+i.replace('-','_');sig='public '+sig.strip()
    pre=ex and ind(ex)+'\n\n'
    st=f'static partial class {cls}\n{{\n{pre}    {sig}\n    {{\n        throw new NotImplementedException();\n    }}\n}}'
    so=f'static partial class {cls}\n{{\n{pre}    {sig}\n    {{\n{ind(sol)}\n    }}'.replace('\n','\n')+(('\n\n'+ind(hp)) if hp else '')+'\n}'
    # the body is written with 4 spaces already
    T=[];E=[]
    for l in ts.strip('\n').split('\n'):
        n,r=l.split(' :: ',1);c,w=(r+' ').split(' => ',1);w=w[:-1] if w.endswith(' ') else w;w=w.strip()
        q=lambda s:'"'+s.replace('\\','\\\\').replace('"','\\"')+'"'
        ex2=f'{c}.ToString()' if re.match(r'static char ',sig[7:]) else c
        T.append(f'        Harness.Check({q(n)}, () => {ex2}, {q(w)});');E.append((c,w))
    mn=f'static partial class {cls}\n{{\n    public static void Test()\n    {{\n'+'\n'.join(T)+'\n    }\n}'
    stmt='// PROBLEM: '+desc+'\n// EXAMPLE: '+E[0][0]+'\n//          -> '+(E[0][1] or '(empty)')
    out.append(dict(file='/x/x/mine/'+cls,cls=cls,ok=True,stmt=stmt,usings='',start=st,sol=so,main=mn,level='',mine=i))
json.dump(json.load(open('conv.json'))+out,open('conv.json','w'));print(len(out),sorted(set(k for k,q in Q.items() if not q['file'])-set(M)))
