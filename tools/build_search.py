#!/usr/bin/env python3
"""Build /search.json for the tech, non-tech and spiritual reports (run from the repo root after every edition)."""
import re, json, html, math, os
from collections import Counter
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOSEC={'front','allt','sdall','quiz','library','progress'}
STOP=set("""a an the and or of to in on for with by is are was were be been being it its this that these those as at from into than then there their they them you your we our i he she his her not no yes do does did can could will would should may might must so if but about over under up down out more most less very just also each every any all some such which who whom what when where why how one two three use used using like get got make made new via per vs etc e g ie eg here only own same other both few many much off again further once own too s t ll re ve d m o y let lets
का के की है हैं में और को से पर यह वह ये वे एक भी तो ही था थी थे कि जो जब तक नहीं या लिए कर करें करते करना होता होती होते हो गया गई इस उस इन उन अपने अपना अपनी साथ बाद पहले""".split())
def stem(w):
    if len(w)>4 and w.endswith('ies'): return w[:-3]+'y'
    if len(w)>5 and w.endswith('ing'): return w[:-3]
    if len(w)>4 and w.endswith('ed'): return w[:-2]
    if len(w)>4 and re.search(r'(ss|x|ch|sh)es$',w): return w[:-2]
    if len(w)>3 and w.endswith('s') and not w.endswith('ss'): return w[:-1]
    return w
TOK=re.compile(r'[^\W_]+(?:[\u0900-\u097F]*)',re.U)
def toks(t):
    out=[]
    for w in re.findall(r'[\w\u0900-\u0963\u0966-\u097F#+]+',t.lower()):
        w=w.strip('_')
        if len(w)<2 and w not in ('c#',): continue
        if w in STOP or w.isdigit(): continue
        out.append(stem(w))
    return out
def text(h):
    h=re.sub(r'<(script|style|svg)[\s\S]*?</\1>',' ',h)
    return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',h))).strip()
def elem_end(s,i):
    m=re.match(r'<(\w+)',s[i:]);tag=m.group(1);d=0
    for m in re.finditer(r'<(/?)'+tag+r'\b[^>]*?(/?)>',s[i:]):
        if m.group(2): continue
        d+= -1 if m.group(1) else 1
        if d==0: return i+m.end()
    return len(s)
docs=[];raw=[];rep_key=[]
for rep,key in (('tech','t'),('nontech','n'),('spiritual','s')):
    s=open(f'{ROOT}/{rep}/index.html',encoding='utf-8').read();lazy={}
    for pm in re.finditer(r'<div class="pane" data-pane="(\w+)">',s):
        pane=pm.group(1)
        if pane in NOSEC: continue
        pe=elem_end(s,pm.start());seg=s[pm.start():pe]
        bm=re.search(r'<div class="wrap secband[^"]*"[^>]*><h2>(.*?)</h2>',seg)
        sec=re.sub(r'^\d+\s*','',text(bm.group(1))) if bm else pane
        for am in re.finditer(r'<article class="[^"]*" id="([^"]+)"[^>]*>',seg):
            aid=am.group(1);ae=elem_end(seg,am.start());a=seg[am.start():ae]
            h2=re.search(r'<h2>(.*?)</h2>',a,re.S)
            if not h2: continue
            num=re.search(r'<span class="sdn">([^<]*)</span>',h2.group(1));num=num.group(1) if num else ''
            title=text(re.sub(r'<span class="sdn">[^<]*</span>|<label[\s\S]*?</label>','',h2.group(1)))
            dk=re.search(r'<p class="dek">(.*?)</p>',a,re.S);dek=text(dk.group(1)) if dk else ''
            lz=re.search(r'data-lazy="([\w-]+)"',a);body=a
            if lz:
                f=lz.group(1)
                if f not in lazy: lazy[f]=json.load(open(f'{ROOT}/{rep}/g/{f}.json',encoding='utf-8'))
                body=lazy[f].get(aid,'')
                if 'data-full' in a: body=a+body
            heads=' '.join(text(x) for x in re.findall(r'<h[3-5][^>]*>(.*?)</h[3-5]>',body,re.S))
            docs.append([aid,key,num,title,sec,dek[:160]]);rep_key.append(key)
            raw.append((toks(title),toks(sec),toks(heads),toks(dek),Counter(toks(text(body)))))
N=len(docs);df=Counter()
for r in raw: df.update(set(r[4])|set(r[0])|set(r[2]))
terms={}
for i,(t,sc,hd,dk,bc) in enumerate(raw):
    w=Counter()
    for x in t: w[x]+=40
    for x in sc: w[x]+=10
    for x,c in Counter(hd).items(): w[x]+=4*min(c,3)
    for x in dk: w[x]+=8
    tot=sum(bc.values()) or 1
    body=sorted(((c/tot*1000)*math.log(1+N/df[x]),x) for x,c in bc.items())[-(40 if re.match(r'dsa-\d\d-',docs[i][0]) else 160 if rep_key[i]=='t' else 700):]
    mx=body[-1][0] if body else 1
    for sc_,x in body: w[x]+=max(1,round(25*sc_/mx))
    for x,v in w.items():
        if len(x)>30: continue
        terms.setdefault(x,[]).extend([i,min(v,255)])
out={'v':1,'stop':sorted(STOP),'docs':docs,'terms':terms}
json.dump(out,open(f'{ROOT}/search.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('docs',N,'terms',len(terms),'bytes',os.path.getsize(f'{ROOT}/search.json'))
