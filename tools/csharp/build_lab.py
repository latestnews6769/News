"""programs + tasks -> tech/lab/<id>.json and Run boxes in tech/g/<article id>.json"""
import json,re,subprocess,os,glob,collections,sys
from gen import *
from tasks import auto
import qbank
from ext import inline,s as BASE
BANK=['cp21','cp22','cp23','cp24','cp25','cp26','cp27','cp28']
OUT='/home/claude/news/tech/'
def run(items,name,inv=False):
    if os.path.exists(name+'.out') and os.path.exists(name+'.in') and json.load(open(name+'.in'))==items: return {x['id']:x for x in json.load(open(name+'.out'))}
    if os.path.exists(name+'.out'): os.remove(name+'.out')
    json.dump(items,open(name+'.in','w'));env=dict(os.environ)
    if inv: env['DOTNET_SYSTEM_GLOBALIZATION_INVARIANT']='1'
    subprocess.run(['dotnet','bin/chk.dll',name+'.in',name+'.out'],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    return {x['id']:x for x in json.load(open(name+'.out'))}
def mine():
    """my/*.txt:  === topic / @L5 Title / description lines / ? hint / --- / code with ⟦answer⟧placeholder⟧"""
    T=collections.defaultdict(list)
    for f in sorted(glob.glob('my/*.txt')):
        a=None
        for blk in re.split(r'^(?====|@)',open(f,encoding='utf-8').read(),flags=re.M):
            if blk.startswith('==='): a=blk[3:].split('\n')[0].strip();continue
            if not blk.startswith('@'): continue
            hd,code=blk.split('\n---\n',1);l0,*r=hd.split('\n');m=re.match(r'@(\S+)\s+(.*)',l0)
            d=' '.join(x for x in r if x and not x.startswith('?'));h=' '.join(x[1:].strip() for x in r if x.startswith('?'));code=code.strip('\n')
            sol=re.sub(r'⟦([\s\S]*?)⟧([\s\S]*?)⟧',r'\1',code);st=re.sub(r'⟦([\s\S]*?)⟧([\s\S]*?)⟧',lambda m:m[2] or '/* your code */',code)
            T[a].append(dict(title=m[2],desc=d,hint=h,sol=sol,start=st,L=m[1]))
    return T
norm=lambda x,c:(lambda a:'\n'.join(sorted(a) if c>=1 else a))([re.sub(r'\d+([.,]\d+)*','#',l) if c>=2 else l for l in (re.sub(r'\s+',' ',l).strip() for l in x.replace('\r','').split('\n')) if l])
def main():
    o,meta=load();MY=mine();TP=[];tasks={};pr={};free={}
    for k,a,t,b in topics():
        if a=='csa41': continue
        if a=='csa41': continue
        bl,res=pick(a,b,o,meta);pr[a]=(bl,res);tasks[a]=auto(a,b,o,meta);
        if a in BANK: free[a]=qbank.tasks(b)
        TP.append((k,a,t,b))
        for x in MY.get(a,[]): tasks[a].append(x)
    for a in MY:
        if a not in tasks: print('NO TOPIC',a);
    # check solutions 4x (two of them with plain culture), starters 1x
    it=[{'id':f'{a}|{i}','src':USE+x['sol']} for a,T in tasks.items() for i,x in enumerate(T)]
    R=[run(it,'t1'),run(it,'t2',True),run(it,'t3'),run(it,'t4',True)];S=run([{'id':f'{a}|{i}','src':USE+x['start']} for a,T in tasks.items() for i,x in enumerate(T)],'t5')
    PR=run([{'id':f'{a}|{r[0]}','src':USE+r[2]} for a,(bl,res) in pr.items() for r in res],'p2')
    # a sample input that is not C# goes into comments
    FS=run([{'id':f'{a}|{i}','src':USE+x['start']} for a,T in free.items() for i,x in enumerate(T)],'t6');cm=0
    for a,T in free.items():
        for i,x in enumerate(T):
            r=FS[f'{a}|{i}']
            if not r['ok'] and any(not re.match(r'CS(5001|0103|1061|0246|0305|0234|0117|0012|1929|7036|0308|0029|0266|1503|0305|1501|0411)',e) for e in r.get('err') or ['x']):
                x['start']='// Input:\n'+'\n'.join('// '+l for l in x['start'].split('\n\n// write')[0].split('\n') if l.strip())+'\n\n// write your code here\n';cm+=1;print('comment',a,x['title'][:50],r.get('err'))
    drop=collections.Counter();np=nt=0;G=collections.defaultdict(dict);miss=[]
    for k,a,t,b in TP:
        T=[]
        for i,x in enumerate(tasks[a]):
            rs=[r[f'{a}|{i}'] for r in R]
            if not all(good(r) for r in rs):
                drop['bad']+=1
                if 'L' in x: print('BAD',a,x['title'],[r.get('err') or (r['code'],r['timeout'],r['stderr'][:160],r['out'][:40]) for r in rs if not good(r)][0])
                continue
            c=next((c for c in(0,1,2) if len({norm(r['out'],c) for r in rs})==1),None)
            if c is None:
                drop['changes every run']+=1
                if 'L' in x: print('UNSTABLE',a,x['title'],[r['out'][:80] for r in rs[:2]])
                continue
            x=dict(x);x['cmp']=c;x['want']=rs[0]['out'].rstrip('\n');s=S[f'{a}|{i}']
            if good(s) and norm(s['out'],c)==norm(x['want'],c):
                bare=lambda q:re.sub(r'//[^\n]*|/\*[\s\S]*?\*/|"(?:[^"\\\n]|\\.)*"','',q)
                w=[z for z in dict.fromkeys(re.findall(r'[A-Za-z_]\w{2,}',bare(x['sol']))) if z not in bare(x['start'])]
                if not w: 
                    drop['starter already right']+=1
                    if 'L' in x: print('STARTER OK',a,x['title'])
                    continue
                x['need']=w[:2]
            T.append(x)
        bl,res=pr[a];hs=headings(b);P=[];ins=[];byL={}
        for j,(i,n,code,r) in enumerate(res):
            h=title(b,hs,bl[i]['s'],t);nm=(NAME.match(bl[i]['t']) or [''])[0].strip();nx=bl[i+n+1] if i+n+1<len(bl) else None
            g=dict(id=f'G{j+1}',title=h,code=code,out=r['out'].rstrip('\n'),ro=1)
            if nm: g['name']=nm
            if nx and OUTL.search(nx['gap'][-40:]): g['hid']=1
            q=PR.get(f'{a}|{i}');
            if q and q.get('out')!=r['out']: g['var']=1;g['note']='Times, ids or the order of lines can change on every run.'
            P.append(g);m=re.match(r'L(\d+)\b',h)
            if m: byL.setdefault(int(m[1]),g['id'])
            e=bl[i+n]['e'];s0=bl[i]['s']
            first=b[bl[i]['s']:bl[i]['e']];ins.append((s0,bl[i]['e'],f'<div class="runbox" data-for="{a}" data-prog="{g["id"]}">'+first.replace('<pre class="code','<pre class="gone code',1)+'</div>'))
            for y in bl[i+1:i+n+1]: ins.append((y['s'],y['e'],b[y['s']:y['e']].replace('<pre ',f'<pre data-rx="{g["id"]}" ',1)))
        # my tasks in lesson order first, then the guide's exercises
        T.sort(key=lambda x:(0,int(re.sub(r'\D','',x['L']) or 99)) if 'L' in x else (1,x['at']))
        TT=[];ID={id(x):f'P{i+1}' for i,x in enumerate([x for x in T if 'L' not in x]+[x for x in T if 'L' in x])}  # the guide's own tasks keep their numbers
        for i,x in enumerate(T):
            y=dict(id=ID[id(x)],title=x['title'],desc=x['desc'],start=x['start'],sol=x['sol'],want=x['want'],cmp=x['cmp'],hint=x['hint'] or 'Read the comments in the code and compare your output with the expected output.')
            if x.get('need'): y['need']=x['need']
            if 'L' in x and x['L'][0]=='L':
                n=int(x['L'][1:]);y['at']='L%d'%n
                if n in byL: y['lesson']=byL[n]
                else: miss.append((a,n))
            elif 'at' in x:
                g=next((p for p,(i2,n2,_,_) in zip(P,res) if i2==x['at']),None)
                if g: y['lesson']=g['id']
            TT.append(y)
        for x in free.get(a,[]):
            TT.append(dict(id=f'P{len(TT)+1}',title=x['title'],desc=x['desc'],start=x['start'],want=x['want'],cmp=0,hint=x['hint'],free=1,**({'stdin':x['stdin']} if 'stdin' in x else {})))
        np+=len(P);nt+=len(TT)
        json.dump(dict(title=t,programs=P,tasks=TT),open(f'{OUT}lab/{a}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
        out='';pos=0
        for s0,e,h in sorted(ins): out+=b[pos:s0]+h;pos=e
        out+=b[pos:];lab='⌨ Practice tasks and my code' if TT else '⌨ Write and run my own code'
        G[k][a]=f'<div class="labrun"><button type="button" data-for="{a}" data-task="{TT[0]["id"] if TT else "M"}" data-t="{lab}" aria-label="{lab[2:]}"></button></div>\n'+out
        pr[a]=(len(P),len(TT))
    page=open(OUT+'index.html',encoding='utf-8').read()
    for k,m in G.items():
        j=json.load(open(f'base/g/{k}.json',encoding='utf-8'));raw=open(f'base/g/{k}.json',encoding='utf-8').read()
        for a,h in m.items():
            if a not in j:
                rx=r'(<article[^>]*id="'+a+r'"[^>]*>)([\s\S]*?)(</article>)';_,ob,_=inline(re.search(rx,BASE)[2]);assert txt(h).split()==txt(ob).split(),a
                h=h.replace('<pre class="code">','<pre>');json.dump({a:h},open(f'{OUT}g/{a}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'));print('in page',a);continue
            assert txt(h).split()==txt(j[a]).split(),a;j[a]=h
            json.dump({a:h},open(f'{OUT}g/{a}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))  # one small file per guide
    open(OUT+'index.html','w',encoding='utf-8').write(page)
    print(np,'programs',nt,'tasks; dropped',dict(drop),'| lessons without a program',miss[:20]);print({a:v for a,v in pr.items() if isinstance(v[0],int) and v[1]<3})
if __name__=='__main__': main()
