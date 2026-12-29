#!/usr/bin/env python3
"""Build the subject index on the front page of the three reports (run from anywhere; safe to re-run).
Reads the panes and articles that are already in tech/, nontech/ and spiritual/index.html and writes
  <!--SUBJIDX-->…<!--/SUBJIDX-->    the front-page index: one row per subject → parts → topics
  <!--SUBJECTS-->…<!--/SUBJECTS-->  the subject list used by the ☰ menu
Labels on <article>: data-part="Class 6" = its part inside the subject (default: the section name);
data-new = shown as New (remove it from older topics in the next edition)."""
import re,html,json,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# group heading → subjects → the sections (panes) each subject is made of. Add a new section here,
# in the order the sections have in the page. Subjects are numbered 1, 2, 3 … in this order and the topics of
# subject 3 are numbered 3.1, 3.2 … — this script writes those numbers into the pages, so never type them by hand.
SUBJ={'tech':[['Subjects',[
 ['System Design',['sd','sdi','sda','sdr','sdeb','sder','sdg']],
 ['Python',['py']],
 ['C#',['csb','cv2','cv3','csa','cv5','cv6','csl','csd','cst','csy','csm','csp','csh']],
 ['Design Patterns',['dp','dpp','dpg']],['Machine Learning',['ml']],['DSA',['dsa']],
 ['Kafka',['kf']],['Cassandra',['cas']],['Docker',['dk']],['Claude & AI',['cl']],['Microsoft & Azure',['ms']],
 ['.NET Web',['nw']],['Web',['wb']],['Java',['jv']],['Databases',['dbs']],['Kubernetes',['kb']]]]],
'nontech':[['Knowledge',[
 ['History',['hs']],['Geography',['gg']],['Countries',['cty']],['Science',['sci']],['English words',['ew']],
 ['GK',['gk']],['Current affairs',['ca']],['Today in History',['itd']]]]],
'spiritual':[['Spiritual',[['Stotras',['sp']],['Bhaktamar',['bk']],['Puranas',['pu']],['Dharam',['dh']],['Navkar Mantra',['nv']]]]]}
NOSEC={'front','allt','sdall','quiz','library','progress'}
esc=lambda t:html.escape(t,quote=False)
def text(h): return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',h))).strip()
CSS='''/*SUBJIDX*/
.sidx{padding:22px 0 8px;font-family:Inter,"Noto Sans Devanagari",system-ui,sans-serif;color:#25273a}
.sxbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px}
.sxbar h3{font:800 24px/1.2 Inter,system-ui,sans-serif;margin:0 auto 0 0;padding:0;border:0;color:#25273a}
.sxbar button,.sxbar a{border:1.5px solid #e8dcb2;background:#fff;border-radius:99px;padding:10px 15px;font:600 13.5px/1 Inter,system-ui,sans-serif;color:#3c3f58;cursor:pointer;text-decoration:none}
.sxbar button:hover,.sxbar a:hover{background:#fffbe8}.sxbar button[aria-pressed=true]{background:#ffe27a;border-color:#e3bd3f;color:#3a2c00}
.sxt{display:flex;flex-wrap:wrap;gap:6px 22px;align-items:baseline;margin:0 0 14px;font-size:15px;line-height:1.5;color:#4b4f66}.sxt b{color:#8a5a00;font-weight:800;font-variant-numeric:tabular-nums}.sxt>span:not(.sxsum) b{font-size:24px}.sxt a{color:#8a5a00;font-weight:600}.sxt .sxsum{flex-basis:100%}
.sxi{min-width:34px;height:34px;box-sizing:border-box;padding:0 6px;border-radius:10px;background:#ffe27a;color:#3a2c00;font:800 16px/34px Inter,system-ui,sans-serif;text-align:center;font-variant-numeric:tabular-nums}
.sxr{font-weight:600;font-size:13px;color:#8a5a00;margin-left:10px;white-space:nowrap;font-variant-numeric:tabular-nums}
#gmdrop .mno{min-width:20px;font-weight:800;color:#8a5a00;font-variant-numeric:tabular-nums}#gmdrop .mrg{display:block;font-weight:600;font-size:12px;color:#8a5a00;margin-top:2px;font-variant-numeric:tabular-nums}
.sxg{font-size:14px;font-weight:700;color:#6b6f86;margin:18px 0 8px}
.sx{background:#fff;border:1px solid #e8dcb2;border-radius:14px;margin:0 0 10px;overflow:hidden}
.sidx summary{list-style:none;cursor:pointer;display:grid;align-items:center;gap:4px 14px}
.sidx summary::-webkit-details-marker{display:none}
.sidx summary::before{content:"";width:8px;height:8px;border:solid #8a5a00;border-width:0 2px 2px 0;transform:rotate(-45deg);transition:transform .15s;margin-left:3px}
.sidx details[open]>summary::before{transform:rotate(45deg)}
.sidx summary:focus-visible,.sidx a:focus-visible,.sxbar button:focus-visible{outline:3px solid #e3bd3f;outline-offset:-3px}
.sx>summary{grid-template-columns:14px auto minmax(0,1fr) auto;padding:15px 18px}
.sx>summary:hover{background:#fffbe8}.sx[open]>summary{background:#fff6cf;border-bottom:1px solid #e8dcb2}
.sxn{font-weight:700;font-size:18px;line-height:1.3}
.sxd{display:block;font-weight:400;font-size:13.5px;line-height:1.45;color:#6b6f86;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sxc{font-size:13.5px;font-weight:600;color:#6b6f86;white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums}
.sxc.has{color:#15803d}
.sxp{border-top:1px solid #f1e6c8}.sxp:first-of-type{border-top:0}
.sxp>summary{grid-template-columns:14px minmax(0,1fr) auto;padding:12px 18px 12px 30px;font-weight:600;font-size:15.5px;line-height:1.4}
.sxp>summary:hover,.sxp[open]>summary{background:#fffbe8}
.sxl{columns:2;column-gap:28px;padding:6px 18px 14px 30px}
.sxl a{break-inside:avoid;display:grid;grid-template-columns:46px minmax(0,1fr) auto;gap:8px;align-items:baseline;padding:9px 4px;border-bottom:1px solid #f6efd8;text-decoration:none;color:#25273a;font-size:15px;line-height:1.45}
.sxl a:hover{background:#fffbe8}.sxl a:hover span{text-decoration:underline}
.sxl i{font-style:normal;font-weight:700;font-size:13px;color:#8a5a00;font-variant-numeric:tabular-nums}
.sxl small{display:block;font-size:13px;color:#6b6f86;line-height:1.4}
.sxl em{font-style:normal;font-size:12px;font-weight:700;color:#0b6b50;background:#e3f6ec;border-radius:99px;padding:3px 8px;line-height:1.2}
.sxl a.rdn span{color:#6b6f86}.sxl a.rdn em{font-size:0;background:none;padding:0}
.sxl a.rdn::after{content:"✓";color:#fff;background:#16a34a;border-radius:50%;width:19px;height:19px;font:800 12px/19px Inter,system-ui,sans-serif;text-align:center;grid-column:3;grid-row:1}
.sxall{display:block;padding:12px 18px 12px 47px;font-size:14.5px;font-weight:600;color:#8a5a00;text-decoration:none;border-bottom:1px solid #f1e6c8}.sxall:hover{text-decoration:underline}
.sidx.onlynew [data-nn="0"],.sidx.onlynew .sxl a:not(.nw),.sidx.onlynew .sxall{display:none}
#gmdrop .mrow{font-weight:700}#gmdrop .mrow.m2{padding-left:24px;font-weight:600;font-size:14px}#gmdrop .msubs>button[data-p]{padding-left:52px;font-size:14px}#gmdrop .msubs button.sub{padding-left:42px}#gmdrop .m3 button.sub{padding-left:54px}
@media(max-width:760px){.sxl{columns:1;padding:4px 12px 12px 16px}.sx>summary{padding:14px}.sxp>summary{padding:12px 14px 12px 20px}.sxall{padding-left:37px}.sxl a{padding:11px 2px}.sxbar h3{flex-basis:100%}}'''
JS='''/*SUBJIDX*/
/* works without this script too: it only adds read ticks, the buttons and remembers what is open */
(()=>{const X=document.getElementById('sidx');if(!X)return;const K='tg-sidx-open';const D=[...X.querySelectorAll('details')];
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}};
const kept=new Set(J(K,[]));let only=false,quiet=0;D.forEach(d=>{if(kept.has(d.dataset.k))d.open=true});
D.forEach(d=>d.addEventListener('toggle',()=>{if(only||quiet)return;d.open?kept.add(d.dataset.k):kept.delete(d.dataset.k);try{localStorage.setItem(K,JSON.stringify([...kept]))}catch(e){}}));
const all=v=>{D.forEach(d=>d.open=v)};
X.querySelector('[data-x=open]').onclick=()=>all(true);X.querySelector('[data-x=shut]').onclick=()=>all(false);
const nb=X.querySelector('[data-x=new]');if(nb)nb.onclick=()=>{only=!only;quiet=1;nb.setAttribute('aria-pressed',only);X.classList.toggle('onlynew',only);D.forEach(d=>d.open=only?d.dataset.nn!=='0':kept.has(d.dataset.k));setTimeout(()=>quiet=0,120)};
const paint=()=>{const S=J('tg-read-v1',{});X.querySelectorAll('.sxl a').forEach(a=>a.classList.toggle('rdn',!!S[a.dataset.k]));
 const rd=X.querySelector('[data-x=read]');rd.textContent=X.querySelectorAll('.sxl a.rdn').length;
 D.forEach(d=>{const n=d.querySelectorAll('.sxl a').length,r=d.querySelectorAll('.sxl a.rdn').length,c=d.querySelector(':scope>summary .sxc');c.textContent=r?(r===n?'✓ All '+n+' read':r+' of '+n+' read'):n+(n===1?' topic':' topics');c.classList.toggle('has',r>0)})};
paint();document.addEventListener('change',e=>{if(e.target.closest&&e.target.closest('.rd'))setTimeout(paint,80)});['storage','gyan-synced','hashchange'].forEach(v=>addEventListener(v,paint))})();'''
def between(s,tag,new):
    a=s.index(f'<!--{tag}-->')+len(tag)+7;b=s.index(f'<!--/{tag}-->',a);return s[:a]+new+s[b:]
def cnt(n): return f'{n} topic'+('' if n==1 else 's')
PANE=re.compile(r'<div class="pane" data-pane="(\w+)">')
def endtick(m):
    """every topic ends with its own "mark as read" box, the twin of the tick beside its title (same data-pdf)"""
    a=m[0];l=re.search(r'<label class="rd"[^>]*data-pdf="([^"]*)"',a)
    if 'rd big2' in a: return a
    h=re.search(r'<h2[^>]*>(.*?)</h2>',a,re.S)
    if not l or not h: print('no tick beside the title, so no end box:',a[:80]);return a
    t=html.escape(text(re.sub(r'<span class="(?:sdn|en|ewhi)"[^>]*>.*?</span>|<label.*?</label>','',h[1],flags=re.S)))
    return a[:-len('</article>')]+f'<div style="grid-column:1/-1"><label class="rd big2" data-pdf="{l[1]}" data-title="{t}"><input type="checkbox"> <span>Done</span></label></div>\n</article>'
def renumber(s,groups):
    """number the subjects and topics by their place in the page; add a section nobody listed as its own subject"""
    ms=list(PANE.finditer(s));known={p for _,g in groups for _,ps in g for p in ps}
    for m in ms:
        if m[1] not in NOSEC|known:
            b=re.search(r'<div class="wrap secband[^"]*"[^>]*><h2>(.*?)</h2>',s[m.start():m.start()+4000],re.S)
            nm=re.sub(r'^\d+\s*','',text(b[1])) if b else m[1];groups[-1][1].append([nm,[m[1]]]);print('new section added as its own subject:',nm)
    no={};k=0
    for _,g in groups:
        for _,ps in g:
            k+=1
            for p in ps:no[p]=k
    out=[s[:ms[0].start()]];cnt={}
    for m,n in zip(ms,ms[1:]+[None]):
        seg=s[m.start():n.start() if n else len(s)]
        if m[1] in no:
            q=no[m[1]]
            seg=re.sub(r'(<div class="wrap secband[^"]*"[^>]*><h2>\s*<span class="sdn[^"]*">)[^<]*',lambda x:x[1]+str(q),seg,count=1)
            def art(x):
                cnt[q]=cnt.get(q,0)+1;v=f'{q}.{cnt[q]}'
                if '<span class="sdn">' in x[3]: return x[1]+x[2]+re.sub(r'<span class="sdn">[^<]*',f'<span class="sdn">{v}',x[3],count=1)
                return x[1]+x[2]+f'<span class="sdn">{v}</span> '+x[3]
            seg=re.sub(r'(<article class="wrap story[^"]*" id="[^"]+"[^>]*>)((?:(?!</header>).)*?<h2[^>]*>)(.*?</h2>)',art,seg,flags=re.S)
            seg=re.sub(r'<article class="wrap story[^"]*" id="[^"]+".*?</article>',endtick,seg,flags=re.S)
        out.append(seg)
    s=''.join(out)
    return re.sub(r'(<a href="#(\w+)"[^>]*><span class="sdn sdnm">)[\d–]+',lambda x:x[1]+str(no.get(x[2],'')),s)
PAGE={};TOT={}
for rep,groups in SUBJ.items():
    PAGE[rep]=renumber(open(f'{ROOT}/{rep}/index.html',encoding='utf-8').read(),groups)
    ps={p for _,g in groups for _,q in g for p in q};ms=list(PANE.finditer(PAGE[rep]));t=0
    for m,n in zip(ms,ms[1:]+[None]):
        if m[1] in ps:t+=len(re.findall(r'<article class="wrap story[^"]*" id=',PAGE[rep][m.start():n.start() if n else None]))
    TOT[rep]=(sum(len(g) for _,g in groups),t)
for rep,groups in SUBJ.items():
    f=f'{ROOT}/{rep}/index.html';s=PAGE[rep]
    ms=list(re.finditer(r'<div class="pane" data-pane="(\w+)">',s));P={}
    for m,n in zip(ms,ms[1:]+[None]):
        if m[1] in NOSEC: continue
        seg=s[m.start():n.start() if n else len(s)]
        band=re.search(r'<div class="wrap secband[^"]*"[^>]*><h2>(.*?)</h2>',seg,re.S)
        sec=re.sub(r'^\d+\s*','',text(band[1])) if band else m[1];A=[]
        for a in re.finditer(r'<article class="wrap story[^"]*" id="([^"]+)"([^>]*)>(.*?)</header>',seg,re.S):
            h=re.search(r'<h2[^>]*>(.*?)</h2>',a[3],re.S)[1]
            num=re.search(r'<span class="sdn">([^<]*)</span>',h);sub=re.search(r'<span class="(?:en|ewhi)"[^>]*>(.*?)</span>',h,re.S)
            t=text(re.sub(r'<span class="(?:sdn|en|ewhi)"[^>]*>.*?</span>|<label.*?</label>','',h,flags=re.S))
            pt=re.search(r'data-part="([^"]*)"',a[2])
            A.append(dict(id=a[1],num=num[1] if num else '',t=t,sub=text(sub[1]) if sub and m[1]!='ew' else '',part=html.unescape(pt[1]) if pt else None,new=bool(re.search(r'\bdata-new\b',a[2])),k=html.unescape((re.search(r'data-pdf="([^"]*)"',a[3]) or [0,a[1]])[1])))
        P[m[1]]=(sec,A)
    known=[p for _,g in groups for _,ps in g for p in ps];lost=set(P)-set(known)
    assert not lost,f'{rep}: add these sections to SUBJ: {lost}'
    sn=0;tot=sum(len(v[1]) for v in P.values());nn=sum(a['new'] for v in P.values() for a in v[1]);o=[]
    for g,subj in groups:
        if len(groups)>1:o.append(f'<div class="sxg">{esc(g)}</div>')
        for name,panes in subj:
            sn+=1;parts={}
            for p in panes:
                if p not in P: continue
                sec,A=P[p]
                for a in A: parts.setdefault(a['part'] or (sec[len(name)+3:] if sec.startswith(name+' · ') else sec),[]).append(a)
            if not parts: continue
            n=sum(map(len,parts.values()));new=lambda L:sum(a['new'] for a in L)
            row=lambda L:'<div class="sxl">'+''.join(f'<a href="#{a["id"]}" data-k="{html.escape(a["k"])}"{" class=nw" if a["new"] else ""}><i>{a["num"]}</i><span>{esc(a["t"])}'+(f'<small>{esc(a["sub"])}</small>' if a['sub'] else '')+'</span>'+('<em>New</em>' if a['new'] else '')+'</a>\n' for a in L)+'</div>'
            multi=len(parts)>1
            desc=', '.join(p.replace(' · ',': ') for p in parts) if multi else ', '.join(a['t'] for a in list(parts.values())[0][:4])
            o.append(f'<details class="sx" data-k="{html.escape(name)}" data-nn="{sum(map(new,parts.values()))}"><summary><b class="sxi">{sn}</b><span class="sxn">{esc(name)}<span class="sxd">{esc(desc)}</span></span><span class="sxc">{cnt(n)}</span></summary>')
            if name=='System Design': o.append(f'<a class="sxall" href="#sdall">All {n} on one page, with progress →</a>')
            for pn,L in parts.items():
                o.append(f'<details class="sxp" data-k="{html.escape(name+"/"+pn)}" data-nn="{new(L)}"><summary><span>{esc(pn)}<small class="sxr">{L[0]["num"]+("–"+L[-1]["num"] if len(L)>1 else "")}</small></span><span class="sxc">{cnt(len(L))}</span></summary>{row(L)}</details>' if multi else row(L))
            o.append('</details>')
    oth=[r for r in SUBJ if r!=rep];NM={'tech':'Tech','nontech':'Non-tech','spiritual':'Spiritual'}
    idx=f'''
<style>{CSS}</style>
<div class="sidx" id="sidx"><div class="sxbar"><h3>Your learning index</h3>'''+(f'<button type="button" data-x="new" aria-pressed="false">New only ({nn})</button>' if nn else '')+'''<button type="button" data-x="open">Expand all</button><button type="button" data-x="shut">Collapse all</button><a href="#alltopics">Done and not done →</a><a href="#quiz">Quiz desk →</a></div>
'''+f'''<p class="sxt"><span><b>{TOT[rep][0]}</b> subjects</span><span><b>{tot}</b> topics</span><span class="sxrd"><b data-x="read">0</b> read</span>{''.join(f'<a href="../{r}/">{NM[r]}: {TOT[r][0]} subjects, {TOT[r][1]} topics →</a>' for r in oth)}<span class="sxsum">All reports together: <b>{sum(v[0] for v in TOT.values())}</b> subjects, <b>{sum(v[1] for v in TOT.values())}</b> topics</span></p>
'''+'\n'.join(o)+f'\n</div>\n<script>{JS}</script>\n'
    if rep=='nontech':  # its front page is the All topics page, so only the links to the other pages are needed here
        idx='\n<style>.sxt{display:flex;flex-wrap:wrap;gap:6px 22px;margin:0 0 14px;font-size:15px;line-height:1.5}.sxt a{color:#8a5a00;font-weight:600}</style>\n<p class="sxt"><a href="#quiz">Quiz desk →</a>'+''.join(f'<a href="../{r}/">{NM[r]}: {TOT[r][0]} subjects, {TOT[r][1]} topics →</a>' for r in oth)+'</p>\n'
    s=between(s,'SUBJIDX',idx)
    s=between(s,'SUBJECTS','\n<script>/*SUBJECTS*/window.TGSUBJ='+json.dumps(groups,ensure_ascii=False,separators=(',',':'))+''';
/* the parts of one subject: [{name,arts}] — by data-part, else by section name */
window.tgParts=(name,panes,paneOf,artsOf)=>{const by=new Map();panes.forEach(k=>{const p=paneOf(k);if(!p)return;const h=p.querySelector('.secband h2');let sec=k;if(h){const c=h.cloneNode(true);c.querySelectorAll('.sdn').forEach(x=>x.remove());sec=c.textContent.replace(/\\s+/g,' ').trim()}
 if(sec.startsWith(name+' · '))sec=sec.slice(name.length+3);artsOf(p).forEach(a=>{const n=a.dataset.part||sec;by.has(n)||by.set(n,[]);by.get(n).push(a)})});return[...by].map(([name,arts])=>({name,arts}))};</script>
''')
    open(f,'w',encoding='utf-8').write(s);print(rep,'topics',tot,'new',nn,'subjects',sum(len(g[1]) for g in groups))
