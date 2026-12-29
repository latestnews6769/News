import json,re,sys,collections
from ext import *
OUTL=re.compile(r'(OUTPUT|Output|Expected output|Console output|Sample output)\W*$')
def load(): 
    o={x['id']:x for x in json.load(open('out1.json'))};return o,json.load(open('meta1.json'))
def good(x): return x and x['ok'] and x['out'].strip() and x['code']==0 and not x['timeout'] and x['big']<5900
HD=re.compile(r'<h([34])[^>]*>([\s\S]*?)</h\1>')
def headings(b): return [(m.start(),m[1],re.sub(r'\s+',' ',txt(m[2])).strip()) for m in HD.finditer(b)]
def pick(a,b,o,meta):
    """non-overlapping programs: [(first block, extra blocks, code, result)]"""
    bl=blocks(b);res=[];i=0
    while i<len(bl):
        if OUTL.search(bl[i]['gap'][-40:]): i+=1;continue
        c=[n for n in range(5) if good(o.get(f'{a}#{i}+{n}'))]
        if not c: i+=1;continue
        n=c[0]
        for k in c[1:]:
            if k==n+1 and not bl[i+k]['gap'] and not good(o.get(f'{a}#{i+k}+0')): n=k
            else: break
        x=o[f'{a}#{i}+{n}'];code=x.get('fix') or meta[f'{a}#{i}+{n}'];res.append((i,n,code.strip('\n'),x));i+=n+1
    return bl,res
def title(b,hs,pos,name):
    h=[t for p,l,t in hs if p<pos and not re.match(r'(?i)(task|solution|starter|step-by-step|output|hint|when to|key|how it)',t) and len(t)<90]
    return (h[-1] if h else name) 
if __name__=='__main__':
    o,meta=load();tot=0;tk=0;T={}
    for k,a,t,b in topics():
        bl,res=pick(a,b,o,meta);hs=headings(b);tot+=len(res)
        names=[(NAME.match(x['t']) or [''])[0].strip() for x in bl]
        st=[i for i,n in enumerate(names) if re.search('(?i)starter',n)];so=[i for i,n in enumerate(names) if re.search('(?i)solution',n)]
        gs=[r for r in res if re.search('(?i)solution',names[r[0]])]
        T[a]=(len(res),len(st),len(so),len(gs));tk+=len(gs)
    print(tot,'programs',tk,'good solutions');print(T)
