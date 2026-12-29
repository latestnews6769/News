import pickle,json,re,collections,html
P=pickle.load(open('pages.pkl','rb'));T=json.load(open('toc.json'))
K={}
for i,q in enumerate(T): K.setdefault(q['book'],[]).append(q)
esc=lambda s:html.escape(s,quote=False)
def rich(S):
    o=''
    for f,z,c,t in S:
        t=t.replace('\u200b','')
        if not t: continue
        if not t.strip(): o+=t;continue
        a,b=re.match(r'\s*',t)[0],re.search(r'\s*$',t)[0];m=esc(t.strip())
        if 'Consolas' in f:m=f'<code>{m}</code>'
        elif 'Black' in f or 'Bold' in f:m=f'<strong>{m}</strong>'
        elif 'Italic' in f:m=f'<em>{m}</em>'
        o+=a+m+b
    return o
def glue(a,b):
    if not a: return b
    if re.search(r'[A-Za-z]-$',a) and re.match(r'[a-z0-9]',b): return a+b      # word with its own hyphen, broken at the hyphen
    r=a.rstrip()+' '+b.lstrip()
    return r
def tidy(h):
    for t in('strong','code','em'): h=re.sub(rf'</{t}>(\s*)<{t}>',r'\1',h)
    return re.sub(r'\s+',' ',h).strip()
starts=sorted({q['page'] for q in T})
import bisect
# pages of section fronts and indexes are not part of a problem
def front(p): 
    t=' '.join(s[3] for l in P[p] for s in l[3]);return bool(re.search(r'Index — |^\s*\d\d · ',t[:400])) or any(s[1]>=22 for l in P[p] for s in l[3])
bad=collections.Counter();R=[]
scale={}
for b,qs in K.items():
    c=collections.Counter(round(s[1],1) for q in qs for l in P[q['page']] for s in l[3] if 'Semibold' in s[0] and s[3].strip()=='Problem Statement');scale[b]=c.most_common(1)[0][0]/16.5
print(scale)
for q in T:
    k=scale[q['book']];i=bisect.bisect_right(starts,q['page']);end=starts[i] if i<len(starts) else len(P)
    d=dict(book=q['book'],n=q['n'],title=q['title'],url=q['url'],page=q['page'],sec=q['sec'],file=q['file'],stmt=[],ex=[],keyt='',key=[],apps=[],cmp=[],rem=[],pic=None,notes=[],diff='')
    st='head';ap=None;cur=None;px=0;ly=None;col=None;exl=None
    def para(L,S,y,x,p,gap,bullet=None):
        """append a line to a list of paragraphs"""
        h=rich(S)
        new=not L or gap or bullet
        if new: L.append([bullet or '',h])
        else: L[-1][1]=glue(L[-1][1],h)
    prev=(None,None)
    for p in range(q['page'],end):
        if p>q['page'] and front(p): break
        # rows
        rows=[]
        for l in P[p]:
            y,x,x2,S,yb=l
            if rows and abs(rows[-1][0]-y)<4*k: rows[-1][1].append((x,x2,S))
            else: rows.append([y,[(x,x2,S)]])
        for y,cells in rows:
            cells.sort(key=lambda c:c[0]);S=[s for c in cells for s in c[2]];f,z0,c0,_=next((s for s in S if s[3].strip('\u200b ')),S[0]);z=round(z0/k*2)/2;x=cells[0][0];t=''.join(s[3] for s in S).replace('\u200b','').strip()
            if not t and 'Consolas' not in f: continue
            gapy=(y-prev[1])/k if prev[0]==p else None
            bold='Bold' in f and 'Semibold' not in f;semi='Semibold' in f
            newp=gapy is not None and gapy>29 or gapy is None and False
            if semi and 16<=z<=17:
                st={'Problem Statement':'stmt','Examples':'ex','Idea':'idea','C# Code':'code','Comparing the Approaches':'cmp','Dry Run':'dry','Steps':'steps','Picture It':'pic'}.get(t) or bad.update([f'H {t}']) or 'stmt'
                if st=='pic': d['pic']=[p,y]
                col=None;prev=(p,y);first=True;continue
            if bold and 15<=z<=16 or (st=='apt' and bold and 9.5<=z<=11):
                tg='';tt=''
                for s in S:
                    if s[1]/k<12.5: tg+=s[3]
                    else: tt+=s[3]
                if st=='apt' and prev[1] is not None: ap['title']=(ap['title'].rstrip()+' '+tt.strip()).strip();ap['tag']=(ap['tag']+' '+tg.strip()).strip()
                else:
                    ap=dict(title=tt.strip(),tag=tg.strip(),idea=[],steps=[],flow=[],dry=[],dryt=[],time='',space='',code=[],out=[]);d['apps'].append(ap)
                st='apt';prev=(p,y);continue
            if st=='head' or z>=18:
                if 'Difficulty' in t: d['diff']=t
                elif re.match('Also in',t) or 'Italic' in f: d['notes'].append(t)
                prev=(p,y);continue
            if bold and z==13 and c0==0x26313e and x>36:
                if t in('Key Idea','Key Greedy Idea'): st='key'
                elif t=='Remember': st='rem'
                else: st='box';d.setdefault('boxes',[]).append([t,[]])
                prev=(p,y);continue
            if bold and z==12.5 and re.match(r'Example \d+$',t): d['ex'].append({'Input':[],'Output':[],'Why':[]});st='ex';exl=None;prev=(p,y);continue
            if st=='ex':
                c=cells
                if bold and x<60 and cells[0][2][0][3].strip() in('Input','Output','Why'):
                    exl=cells[0][2][0][3].strip();c=cells[1:]
                if c and d['ex'] and exl: d['ex'][-1][exl].append((c[0][0],rich([s for z1 in c for s in z1[2]]) if exl=='Why' else ''.join(s[3] for z1 in c for s in z1[2]).replace('\u200b','')))
                else: bad['ex? '+t[:30]]+=1
                prev=(p,y);continue
            if 'Black' in f and z==13 and ap is not None:
                m=re.match(r'Time:\s*(.*?)\s*\|\s*Space:\s*(.*)',t)
                if m: ap['time'],ap['space']=m[1],m[2]
                else: ap['time']=re.sub(r'^Time:\s*','',t)
                st='tsp';prev=(p,y);continue
            if st=='tsp':
                if 'Space:' in t and not ap['space']:
                    a,b=t.split('Space:',1);ap['time']=(ap['time']+' '+a.strip(' |')).strip(' |');ap['space']=b.strip()
                elif ap['space']: ap['space']+=' '+t
                else: ap['time']+=' '+t
                prev=(p,y);continue
            if bold and re.match(r'Flow of Approach|Flow',t) and 11.5<=z<=12.5: st='flow';prev=(p,y);continue
            if bold and 9<=z<=10 and t.startswith('OUTPUT'): st='out';prev=(p,y);continue
            if bold and 9<=z<=10 and t.startswith('C#'): st='code';prev=(p,y);continue
            if st=='code':
                n=cells[0][2][0]
                if n[2]==0x237893 and re.fullmatch(r'\d+',n[3].strip()): ap['code'].append([int(n[3]),cells[1][0] if len(cells)>1 else 0,''.join(s[3] for c in cells[1:] for s in c[2]).replace('\u200b','')])
                elif ap['code']: ap['code'][-1].append((x,''.join(s[3] for s in S)))
                else: bad['code?']+=1
                prev=(p,y);continue
            if st=='out': ap['out'].append((x,''.join(s[3] for c in cells for s in c[2]).replace('\u200b','')));prev=(p,y);continue
            if st in('cmp','dry') and (len(cells)>1 or col):
                hd=bold and (11.5<=z<=12.5 or z==11)
                L=d['cmp'] if st=='cmp' else ap['dryt']
                if hd and (not col or len(L)==1 and gapy is not None and gapy<22):
                    if not col: col=[c[0] for c in cells];L.append([rich(c[2]).replace('<strong>','').replace('</strong>','') for c in cells])
                    else:
                        for c in cells: j=max(j for j,v in enumerate(col) if v<=c[0]+3);L[-1][j]=glue(L[-1][j],re.sub('</?strong>','',rich(c[2])))
                    prev=(p,y);continue
                if col:
                    if st=='dry' and z>=13.5: col=None
                    else:
                        if len(L)==1 or gapy is None or gapy>21: L.append(['']*len(col))
                        for c in cells: j=max([j for j,v in enumerate(col) if v<=c[0]+3] or [0]);L[-1][j]=glue(L[-1][j],rich(c[2]))
                        prev=(p,y);continue
            if st=='flow':
                if gapy is not None and gapy<22 and ap['flow']: ap['flow'][-1]=glue(ap['flow'][-1],t)
                else: ap['flow'].append(t)
                prev=(p,y);continue
            if st=='pic': prev=(p,y);continue
            L={'stmt':d['stmt'],'key':d['key'],'rem':d['rem'],'box':d.get('boxes',[['',[]]])[-1][1]}.get(st)
            if L is None and ap: L={'idea':ap['idea'],'steps':ap['steps'],'dry':ap['dry']}.get(st)
            if L is None: bad[f'? {st} {t[:40]}']+=1;prev=(p,y);continue
            bl=None;mm=re.match(r'(\d+\.|•)\s*(.*)',t)
            base=26 if st not in('key','rem','box') else 42
            if mm and x>base*k*0.9+2 and x<62:
                bl=mm[1];S=[list(s) for s in S];cut=len(''.join(s[3] for s in S))-len(''.join(s[3] for s in S).lstrip()[len(mm[1]):].lstrip())
                S2=[]
                for s in S:
                    if cut>=len(s[3]): cut-=len(s[3]);continue
                    S2.append((s[0],s[1],s[2],s[3][cut:]));cut=0
                S=S2
            lim=26 if z<=13 else 28
            para(L,S,y,x,p,(gapy is not None and gapy>lim),bl)
            prev=(p,y)
    for a in d['apps']:
        # code: indent from x, wrapped lines joined
        o=[];xs=[l[1] for l in a['code'] if l[1] and l[2].strip()];x0=min(xs) if xs else 0
        for l in a['code']:
            s=l[2].rstrip()
            pre=round((l[1]-x0)/CW[q['book']]) if s.strip() and 'CW' in globals() else 0
            for w in l[3:]:
                cont=w[1]
                s=(l[2] if s==l[2].rstrip() else s)+cont if True else s
            o.append((l[0],l[1]-x0,s.rstrip()))
        a['raw']=o;del a['code']
        x1=min([x for x,_ in a['out']] or [0]);a['out']=[(x-x1,t) for x,t in a['out']]
        for z in('time','space'): a[z]=a[z].strip()
    R.append(d)
pickle.dump(R,open('R.pkl','wb'));print(bad.most_common(40))
c=collections.Counter()
for d in R:
    for f in('stmt','ex','key','apps','cmp','rem'): c['no '+f]+=not d[f]
    c['bad diff']+='Difficulty' not in d['diff'] and 'Level' not in d['diff']
    for a in d['apps']:
        for f in('idea','flow','raw','out','time','space'): c['app no '+f]+=not a[f]
        ns=[l[0] for l in a['raw']];c['line numbers broken']+=ns!=list(range(1,len(ns)+1))
print(c,len(R),sum(len(d['apps']) for d in R))
xs=collections.Counter(round(l[1],1) for d in R if d['book']=='01' for a in d['apps'] for l in a['raw']);print(xs.most_common(12))
print(collections.Counter(d['diff'][:32] for d in R).most_common(12));print(collections.Counter(n for d in R for n in d['notes']).most_common(3))
print(json.dumps({k:v for k,v in R[5].items() if k!='apps'},ensure_ascii=False,default=str)[:2500]);print({k:v for k,v in R[5]['apps'][1].items() if k!='raw'})
