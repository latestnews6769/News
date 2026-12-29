"""tasks from the guides' own exercises: starter + solution + output of the solution"""
from gen import *
def strip(t):
    m=NAME.match(t);return (t[m.end():] if m else t).strip('\n')
def dedent(c):
    ls=c.split('\n');k=min((len(l)-len(l.lstrip()) for l in ls if l.strip()),default=0);return '\n'.join(l[k:].rstrip() for l in ls)
def auto(a,b,o,meta,skipped=None):
    bl,res=pick(a,b,o,meta);names=[(NAME.match(x['t']) or [''])[0].strip() for x in bl];R={r[0]:r for r in res};out=[]
    ex=[m for m in re.finditer(r'<(h[34]|p)[^>]*>\s*(?:<strong>)?\s*(Exercise|Task|Challenge|Problem)\s*(\d+)\s*[—–:\-]\s*([\s\S]*?)</\1>',b)]
    for q,m in enumerate(ex):
        e=ex[q+1].start() if q+1<len(ex) else len(b)
        ib=[i for i,x in enumerate(bl) if m.start()<x['s']<e];st=[i for i in ib if re.search('(?i)starter',names[i])];so=[i for i in ib if re.search('(?i)solution',names[i])]
        if not st or not so: continue
        N=lambda i:(re.search(r'\d+',names[i]) or [m[3]])[0]
        if N(st[0])!=m[3] or N(so[0])!=m[3]: continue  # belongs to another exercise
        s0,s1=st[0],so[0];r=R.get(s1);t=re.sub(r'\s+',' ',txt(m[4])).strip()
        if not r: 
            if skipped is not None: skipped.append((a,t));
            continue
        seg=b[m.end():bl[s0]['s']];d=txt(re.sub(r'</(h\d|p|li)>','\n',re.sub('<div class="hindi[\s\S]*?</div>','',seg)))
        d=re.split(r'Task\s*:?',d,maxsplit=1)[-1];d=re.split(r'(?i)starter code',d)[0];d=re.sub(r'\s+',' ',d).strip(' :\n')
        # the starter can run over a page
        code=strip(bl[s0]['t'])
        for k in range(s0+1,s1):
            if not bl[k]['gap']: code+='\n'+bl[k]['t']
            else: break
        else: k=s1
        lastst=k-1 if s1>s0+1 else s0
        h=txt(re.sub(r'</(h\d|p|li)>','\n',b[bl[max(s0,min(lastst,s1-1))]['e']:bl[s1]['s']]));h=re.split(r'(?i)\n\s*solution',h)[0];h=re.sub(r'(?i)^\s*(hint|solution)\s*:?','',re.sub(r'\s+',' ',h).strip()).strip()
        out.append(dict(title=t,desc=d,start=dedent(code),hint=h[:600],sol=dedent(r[2]),out=r[3]['out'],at=s1))
    return out
if __name__=='__main__':
    o,meta=load();n=0;sk=[];bad=0;C={}
    for k,a,t,b in topics():
        x=auto(a,b,o,meta,sk);C[a]=len(x);n+=len(x)
        for y in x:
            if len(y['desc'])<15: bad+=1;print('SHORT',a,y['title'],'|',y['desc'][:80])
    print(n,'tasks; no solution program',len(sk),'short',bad);print({k:v for k,v in C.items() if v})
    b=[x for x in topics() if x[1]=='cp19'][0];print(json.dumps(auto(b[1],b[3],o,meta)[3],ensure_ascii=False,indent=1))
