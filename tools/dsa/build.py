import pickle,json,re,html,os,subprocess,sys,collections
N='/home/claude/news/';W='/home/claude/w/';os.chdir(W)
R=pickle.load(open('R2b.pkl','rb'));T={q['book']+'-'+q['n']:q for q in json.load(open('toc2.json'))}
C={c['file']:c for c in json.load(open('conv2.json'))};C.update({'/x/x/mine/'+c['cls']:c for c in C.values() if c.get('mine')})
S={}  # difficulty: from the three volumes
from pypdf import PdfReader
if not os.path.exists('tier.json'):
    for k,l in(('1_Easy','Easy'),('2_Medium','Medium'),('3_Hard','Hard')):
        r=PdfReader(f'/mnt/user-data/uploads/05_DSAlgo/DSA_Practice_Library_{k}.pdf');bk=None
        def w(o,d=0):
            global bk
            for x in o:
                if isinstance(x,list): w(x,d+1)
                elif d==0: bk=str(x.title)[:2]
                elif (m:=re.match(r'(\d+)\. ',str(x.title))): S[bk+'-'+m[1]]=l
        w(r.outline)
    json.dump(S,open('tier.json','w'))
S=json.load(open('tier.json'))
H={}
for f in 'abc':
    for l in open(f'hi/{f}.txt',encoding='utf-8'):
        a,b=l.rstrip('\n').split('|',1);H[a]=b
first={};
for d in R:
    k=re.sub(r'\W','',d['title'].lower());first.setdefault(k,d['book']+'-'+d['n'])
hindi=lambda d:H.get(d['book']+'-'+d['n']) or H.get(first[re.sub(r'\W','',d['title'].lower())])
esc=lambda s:html.escape(s,quote=False)
def tidy(h):
    for t in('strong','code','em'): h=re.sub(rf'</{t}>(\s*)<{t}>',r'\1',h)
    h=re.sub(r'</code> ([.,;:)])',r'</code>\1',h)
    return re.sub(r'[ \n]+',' ',h).strip()
def paras(L):
    o='';lst=None
    for b,h in L:
        k='ol' if b and b!='•' else 'ul' if b else None
        if lst and lst!=k: o+=f'</{lst}>\n'
        if k and lst!=k: o+=f'<{k}>'
        lst=k;h=tidy(h);o+=f'<li>{h}</li>' if k else f'<p>{h}</p>\n'
    return o+(f'</{lst}>\n' if lst else '')
def table(L,hd=None):
    h=hd or [tidy(x) for x in L[0]];p=[re.sub('<[^>]+>','',x) for x in h]
    return '<table class="stack"><thead><tr>'+''.join(f'<th>{x}</th>' for x in h)+'</tr></thead><tbody>\n'+''.join('<tr>'+''.join(f'<td data-l="{html.escape(p[i])}">{tidy(x)}</td>' for i,x in enumerate(r))+'</tr>\n' for r in L[1:])+'</tbody></table>\n'
def cell(L,k):
    if not L: return ''
    x0=min(x for x,_ in L);t='\n'.join(' '*max(0,round((x-x0)/(6.6*k)))+s.rstrip() for x,s in L);return f'<code class="dsx">{esc(t)}</code>'
K={'02':.98182,'04':.99394,'07':.95152,'14':.99394}
LIB='16CWOG64ReaEH3N6vuOhioy5Q8Qb2WbzD'
def clean_lab(c,nm):
    """class name without the E06_ in front, friendlier test names"""
    short=re.sub(r'^[A-Z]\d+_','',c['cls']);o={}
    if c.get('mine'): short=re.sub(r'\W','',''.join(w[0].upper()+w[1:] for w in re.findall(r'[A-Za-z]+',next(d['title'] for d in R if d['book']+'-'+d['n']==c['mine']))))
    if short[0].isdigit(): short='Problem'+short
    if re.search(r'\b'+short+r'\b',c['start']+c['sol']+c['main']): short+='Practice'
    for k in('start','sol','main'): o[k]=re.sub(r'\b'+c['cls']+r'\b',short,c[k]) if nm else c[k]
    o['cls']=short if nm else c['cls'];o['main']=re.sub(r'(Harness\.Check\(")GfG:? ',r'\1example: ',o['main'])
    o['usings']=c['usings']+''.join(re.findall(r'^using [^\n(=]*;\n',o['sol'],re.M));o['sol']=re.sub(r'^using [^\n(=]*;\n','',o['sol'],flags=re.M).lstrip('\n')
    o['stmt']=re.sub(r'\bGfG\b','the original',c['stmt']);return o
CHECK=open('check.cs').read().split('// Test helper')[1];CHECK='// Test helper'+CHECK
USE='global using System;global using System.Collections.Generic;global using System.IO;global using System.Linq;global using System.Net.Http;global using System.Threading;global using System.Threading.Tasks;\n'
strip=lambda h:html.unescape(re.sub('<[^>]+>','',h))
NAMECHK=json.load(open('names.json')) if os.path.exists('names.json') else {}
def tasks(d,i):
    fs=T[i]['files'];o=[];us=[]
    for j,f in enumerate(fs):
        c=C[f];x=clean_lab(c,NAMECHK.get(f,True));us+=[u for u in x['usings'].split('\n') if u.strip()]
        if len(fs)==1: t=d['title']
        else: t=re.sub(r'([a-z0-9])([A-Z])',r'\1 \2',re.sub(r'^[A-Z]\d+_','',c['cls']));t=t[0]+t[1:].lower()
        main=x['main']+'\n\nstatic class Program\n{\n    static void Main()\n    {\n        '+x['cls']+'.Test();\n        Console.WriteLine($"\\n{Harness.Passed} of {Harness.Total} tests passed");\n    }\n}'
        hint=strip(' '.join(tidy(h) for _,h in d['key']))
        o.append(dict(id=f'P{j+1}',title=t,desc='Write the method below and press Run. The tests check your answer; you can see them under "Main and inputs".',start=x['stmt']+'\n\n'+x['start'],main=main,sol=x['sol'],hint=hint))
    return o,list(dict.fromkeys(us))
def body(d,i,aid):
    k=K.get(d['book'],1);tier=S[i];o=[];P=[]
    tk,us=tasks(d,i);n=sum(t['main'].count('Harness.Check(') for t in tk)
    lab='⌨ Practice this problem' if len(tk)==1 else f'⌨ Practice ({len(tk)} tasks)'
    o.append(f'<div class="src dsrc"><span class="dlv {tier[0].lower()}">{tier}</span> <a href="{html.escape(d["url"])}" target="_blank" rel="noopener">Original question ↗</a> <span>DSA Practice Library · p. {d["page"]+1}</span><a href="https://drive.google.com/file/d/{LIB}/view" class="ico" title="PDF" aria-label="PDF" target="_blank" rel="noopener">📄</a></div>\n')
    st=[x for x in d['stmt'] if 'Also in' not in x[1]]
    o.append('<h3>The problem</h3>\n'+paras(st))
    hy=any(e['Why'] for e in d['ex']);rows=[]
    for e in d['ex']: rows.append([cell(e['Input'],k),cell(e['Output'],k)]+([tidy(' '.join(h for _,h in e['Why']))] if hy else []))
    hd=['Input','Output']+(['Why'] if hy else []);ex='<table class="stack"><thead><tr>'+''.join(f'<th>{x}</th>' for x in hd)+'</tr></thead><tbody>\n'
    for r in rows: ex+='<tr>'+''.join(f'<td data-l="{hd[j]}">{c}</td>' for j,c in enumerate(r))+'</tr>\n'
    o.append(ex+'</tbody></table>\n')
    o.append(f'<div class="labrun"><button type="button" data-for="{aid}" data-task="P1" data-t="{lab}" aria-label="{lab[2:]}"></button></div>\n')
    o.append('<h3>The key idea</h3>\n'+paras(d['key'])+f'<div class="hindi hi"><b>हिंदी में</b>{esc(hindi(d))}</div>\n')
    for j,a in enumerate(d['apps']):
        g=dict(id=f'G{j+1}',title=a['title'],code=a['code'],out=a['output'],ro=1);P.append(g)
        t=re.sub(r'\s+',' ',a['title']);o.append(f'<h3>{esc(t)}'+(f' ({esc(a["tag"])})' if a['tag'] else '')+'</h3>\n'+paras(a['idea'])+paras(a['steps']))
        o.append('<div class="dsf">'+''.join(f'<span>{esc(tidy(x))}</span>' for x in a['flow'])+'</div>\n')
        if a['dry'] or a['dryt']: o.append('<h4>Dry run</h4>\n'+paras(a['dry'])+(table(a['dryt']) if len(a['dryt'])>1 else ''))
        o.append(f'<p><strong>Time:</strong> <code>{esc(a["time"])}</code>'+(f' <strong>Space:</strong> <code>{esc(a["space"])}</code>' if a['space'] else '')+'</p>\n')
        o.append(f'<details class="dcode"><summary>Show the C# code</summary>\n<div class="runbox" data-for="{aid}" data-prog="G{j+1}"><pre class="gone code">{esc(a["code"])}</pre></div>\n</details>\n')
    if len(d['cmp'])>2: o.append('<h3>Comparing the approaches</h3>\n'+table(d['cmp'],['Approach','Time','Space'] if len(d['cmp'][0])==3 else None))
    if d['rem']: o.append('<div class="box"><b>Remember</b>'+'<br>'.join(tidy(h) for _,h in d['rem'])+'</div>\n')
    L=dict(title=d['title'],programs=P,tasks=tk,check=CHECK)
    if us: L['usings']=USE+''.join('global '+u+'\n' for u in us)
    return ''.join(o),L
def allp():
    for d in R:
        i=d['book']+'-'+d['n'];aid='dsa-g'+d['n'] if d['book']=='01' and int(d['n'])<6 else 'dsa-'+i;yield d,i,aid
if __name__=='__main__':
    B={};LB={};tot=0
    for d,i,aid in allp():
        B[aid],LB[aid]=body(d,i,aid);tot+=sum(t['main'].count('Harness.Check(') for t in LB[aid]['tasks'])
    pickle.dump((B,LB),open('built.pkl','wb'));print(len(B),'tasks',sum(len(l['tasks']) for l in LB.values()),'tests',tot,'body KB',sum(len(b.encode()) for b in B.values())//1024,'lab KB',sum(len(json.dumps(l,ensure_ascii=False).encode()) for l in LB.values())//1024)
