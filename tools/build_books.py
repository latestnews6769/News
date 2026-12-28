#!/usr/bin/env python3
"""Build the readers for her own books, both from spiritual/index.html (same reader, only these books in it):
  spiritual/books.html  from tools/books.json  (Puranas)
  nontech/books.html    from tools/ncert.json  (NCERT History and Geography, Hindi + English)
Run after every change to spiritual/index.html. The two lists have book → chapters (titles and word counts only).
The text itself is in copyright: it is only in books/<book>/<nn>.json of her private sync repo and is read from there with the
key saved in her browser. Never put it in this repo."""
import re,json,html,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SP=ROOT+'/spiritual/'
e=html.escape
def sub(a,b,n=1):
    global s
    assert s.count(a)>=1 if n is None else s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
def cut(a,b,new=''):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
def pend(i):
    d=0
    for m in re.finditer(r'<(/?)div\b[^>]*>',s[i:]):
        d+=-1 if m[1] else 1
        if d==0: return i+m.end()
NC='''<style>/*NCERT — look of her Hindi + English PDFs*/
#report .pane.pvb{--kbg:#fff;--kink:#1b1b1b;--krule:#fbc02d;--ktitle:#5c4300;--kmute:#6d675c}
#report .story.ncb{font-family:"Segoe UI",system-ui,"Nirmala UI","Noto Sans Devanagari",sans-serif}
#report .ncb>header h2{font-size:clamp(22px,2.7vw,30px);line-height:1.45}
#report .ncb .kpage{background:#fff;border:0;border-radius:0;box-shadow:none;padding:4px clamp(12px,4vw,40px);margin:0;max-width:none}#report .ncb .kpage p,#report .ncb .kpage h3{max-width:none}
#report .ncb .kpage p{margin:0;text-align:left;text-indent:0;color:#1b1b1b;font-size:18px;line-height:1.65}#report .ncb .kpage p+p{margin-top:.4em}
.ncb .bpr{margin:0 0 24px}
.ncb .bhi{background:#fffde7;border:1px dashed #f9a825;border-radius:8px;padding:10px 14px}
#report .ncb .kpage .bhi p{font-family:"Nirmala UI","Noto Sans Devanagari","Segoe UI",sans-serif;line-height:1.85}
.ncb .ben{margin-top:10px;padding:0 2px}.ncb u{text-decoration:none;color:#8a2578}.ncb h3 u{color:inherit}.ncb .be{display:block}
#report .ncb h3.bh{margin:28px 0 14px!important;background:#fff1b8;border:0!important;border-left:4px solid #fbc02d!important;padding:8px 14px!important;font-size:20px;line-height:1.5;color:#3a2c00;font-family:inherit;text-align:left}
#report .ncb h3.bact{background:#f6eaf4;border-left-color:#8a2578!important;color:#8a2578}
.ncb .bcp .ben{background:#eceff1;border-left:3px solid #fbc02d;padding:8px 12px;border-radius:5px}#report .ncb .kpage .bcp .ben p{font-size:16.5px}
.ncb .bfg{text-align:center;margin:6px 0 18px}.ncb .bfg img{display:block;margin:0 auto;max-width:100%;height:auto;max-height:80vh;object-fit:contain;background:#faf8f0}
</style>
<script>/*PVIMG — the pictures of these books are private too: each one comes from the private repo when it is near*/
(()=>{const U={};
const pic=async p=>{const c=pvKey();if(!c)throw 0;const r=await fetch('https://api.github.com/repos/'+(c.repo||'latestnews6769/6769261226-d')+'/contents/books/'+p,{headers:{'Authorization':'Bearer '+c.token,'Accept':'application/vnd.github.raw+json','X-GitHub-Api-Version':'2022-11-28'}});if(!r.ok)throw 0;return URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:'image/webp'}))};
const go=(i,again)=>{const p=i.dataset.pv;(U[p]=U[p]||pic(p)).then(u=>{i.src=u}).catch(()=>{delete U[p];if(!again)setTimeout(()=>go(i,1),4000);else i.alt='Picture did not load. Reload the page to try again.'})};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);go(e.target)}}),{rootMargin:'1200px 0px'});
document.addEventListener('tg-lazy',e=>e.detail.querySelectorAll('img[data-pv]').forEach(i=>io.observe(i)))})(); /* listens from the start: a chapter opened by link can load before the page is complete */</script>'''
PAGES=[dict(src='books.json',out='spiritual/books.html',h1='मेरे <span>पुराण</span>',name='मेरे पुराण',art='pvs',store=('pv','pv'),
  sum='{b} पुस्तकें · {c} अध्याय · पढ़े हुए ✓, पढ़ रहे ▸ और बाकी ○',back='← Spiritual',
  lock='यह पुस्तक निजी है। इसे पढ़ने के लिए इस browser में sync चालू होना चाहिए। <a href="../learn/#backup">Sync चालू करें</a>',
  key='ये पुस्तकें निजी हैं। पढ़ने के लिए इस browser में sync चालू करें: <a href="../learn/#backup">Home → Sync</a>',extra=''),
 dict(src='ncert.json',out='nontech/books.html',h1='NCERT <span>Hindi + English</span>',name='NCERT · Hindi + English',art='pvs ncb',store=('nb','nb'),
  sum='{b} books · {c} chapters · done ✓, reading ▸ and not started ○',back='← Non-Tech',
  lock='This book is private. To read it, sync must be on in this browser. <a href="../learn/#backup">Turn on sync</a>',
  key='These books are private. To read them, turn on sync in this browser: <a href="../learn/#backup">Home → Sync</a>',extra=NC)]
for G in PAGES:
    BK=json.load(open(ROOT+'/tools/'+G['src'],encoding='utf-8'));s=open(SP+'index.html',encoding='utf-8').read()
    keys=[b['k'] for b in BK];tot=sum(len(b['ch']) for b in BK)
    # the spiritual topics go out (their shared styles stay); the books come in
    for k in ('dh','pu','bk','sp','allt'):
        i=s.index(f'<div class="pane" data-pane="{k}">');j=pend(i);s=s[:i]+''.join(re.findall(r'<style>[\s\S]*?</style>',s[i:j]))+('<!--BOOKS-->' if k=='sp' else '')+s[j:]
    P=[]
    for n,b in enumerate(BK,1):
        P.append(f'<div class="pane pvb" data-pane="{b["k"]}">\n<div class="wrap secband ksb" id="pv-{b["k"]}"><h2><span class="sdn sdns">{n}</span> {e(b["t"])}</h2><span>{e(b["by"])}</span></div>')
        for i,c in enumerate(b['ch'],1):
            key=f'pv:{b["k"]}:{i:03d}';t=e(b['t']+' · '+c['t'])
            P.append(f'''<article class="wrap story pu dr {G['art']}" id="{c['id']}" data-words="{c['w']}"{f' data-part="{e(c["p"])}"' if c.get('p') else ''}>
  <header><h2><span class="sdn">{n}.{i}</span> {e(c['t'])}</h2>
    <div class="src"><a href="https://drive.google.com/file/d/{b['pdf']}/view" class="ico" title="PDF" aria-label="PDF" target="_blank" rel="noopener">📄</a></div>
    <label class="rd" data-pdf="{key}" data-title="{t}"><input type="checkbox"> <span>I’ve read this</span></label></header>
  <div class="body" data-lazy="{b['k']}/{i:03d}" style="grid-column:1/-1"></div>
  <div style="grid-column:1/-1"><label class="rd big2" data-pdf="{key}" data-title="{t}"><input type="checkbox"> <span>Done</span></label></div>
</article>''')
        P.append('<nav class="wrap pnav" aria-label="Section navigation"></nav>\n</div>')
    sub('<!--BOOKS-->','\n'.join(P))
    # front: where you stopped, then all the books with progress
    cut('  <!--PVLINK-->','<!--/PVLINK-->');sub('<!--/PVLINK-->','')
    cut('  <div id="spnav"','  <div id="spcont"');cut('<script>/*SPJAAP','<script>/*SPCONT')
    cut('<!--SUBJIDX-->','<!--/SUBJIDX-->','''<div class="wrap secband" id="alltopics"><h2>'''+G['name']+'''</h2><span>'''+G['sum'].format(b=len(BK),c=tot)+'''</span></div>
<p id="pvkey" class="wrap" hidden></p>
<div class="alov" id="alov" aria-live="polite"></div>
<p class="sxt"><a href="./">'''+G['back']+'''</a></p>
''')
    s=s.replace('<style>/*SPFRONT*/','<style>/*SPFRONT*/#front #alltopics.secband{margin:14px 0 0;padding-left:clamp(16px,3vw,40px);padding-right:clamp(16px,3vw,40px)}#front .sxt a{color:#8a5a00;font-weight:600}#pvkey{margin:14px 0;padding:14px 18px;background:#fff;border:1.5px solid #e39b4c;border-radius:12px;font-size:16px;line-height:1.6}\n',1)
    s=s.replace('<h1>Spiritual <span>Gyan</span></h1>','<h1>'+G['h1']+'</h1>')
    m=re.search(r'window\.TGSUBJ=\[.*?\];\n',s);s=s[:m.start()]+'window.TGSUBJ='+json.dumps([[G['name'],[[b['t'],[b['k']]] for b in BK]]],ensure_ascii=False,separators=(',',':'))+';\n'+s[m.end():]
    names=','.join(f"{b['k']}:{json.dumps(b['t'],ensure_ascii=False)}" for b in BK);assert s.count("dh:'Dharam'")>=5;s=s.replace("dh:'Dharam'","dh:'Dharam',"+names)
    sub("['Spiritual',['allt','sp','bk','pu','dh'],true]","['"+G['name']+"',"+json.dumps(keys)+",true]")
    a,b=G['store'];s=s.replace("'tg-prog-sp-v1'",f"'tg-prog-{a}-v1'").replace("'tg-allt-open'",f"'tg-allt-{b}'")
    if a!='pv': s=s.replace("'tg-prog-nt-v1'",f"'tg-prog-{a}-v1'")
    s=s.replace("return e.textContent='Spiritual'","")
    # text: from the private repo
    sub("fetch('g/'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()})","window.pvGet(k)")
    sub("rootMargin:'2500px 0px'","rootMargin:'500px 0px'")
    sub("}).catch(()=>{delete LZ[k];","}).catch(x=>{delete LZ[k];if(x==='key'){b.innerHTML='<p class=\"lzmsg\">"+G['lock']+"</p>';delete b.dataset.state;return}")
    H='''<script>/*PVGET — her own books, read from her private sync repo with the key saved in this browser*/
window.pvKey=()=>{try{const c=JSON.parse(localStorage.getItem('gs-sync')||'null');return c&&c.token?c:null}catch(e){return null}};
window.pvGet=async k=>{const c=pvKey();if(!c)throw 'key';const r=await fetch('https://api.github.com/repos/'+(c.repo||'latestnews6769/6769261226-d')+'/contents/books/'+k+'.json',{cache:'no-store',headers:{'Authorization':'Bearer '+c.token,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});if(!r.ok)throw r.status===401||r.status===403?'key':0;
 const j=await r.json();return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\\s/g,'')),x=>x.charCodeAt(0))))};
document.addEventListener('DOMContentLoaded',()=>{const p=document.getElementById('pvkey');if(!pvKey()){p.hidden=false;p.innerHTML='__KEY__'}});
/* a link to a spiritual topic that is not on this page opens the main page */
addEventListener('hashchange',()=>{const h=decodeURIComponent(location.hash.slice(1));if(h&&!document.getElementById(h)&&!['summary','revise','allt'].includes(h)&&!/^sync=/.test(h)){if(/^(pv-|allt)/.test(h))return;location.replace('./#'+h)}});</script>
<style>/*PVB*/
#report .pane.pvb{--kbg:#fff9ef;--kink:#2a2420;--krule:#e39b4c;--ktitle:#7a2e0e;--kmute:#7a7067}
#report .story.pvs::before,#report .story.pvs::after{display:none!important}
.pvs .kpage p{margin:0 0 1em}.pvs .pvv{color:#5a2a10;margin:0 0 1.1em;padding-left:14px;border-left:3px solid #f0c48e;white-space:pre-wrap}
#report .pvs .kpage p.pvf{font-size:13px;line-height:1.6;color:#6f6257;text-align:left;text-indent:0;border-top:1px solid #f0dcc0;padding-top:6px}
.pvs .dw{border-bottom:1.5px dotted #b3261e}
#gmdrop [data-p="quiz"],#gmdrop [data-p="library"],#gmdrop [data-p="summary"],#gmdrop [data-p="revise"]{display:none}
</style>'''
    i=s.index('</head>');s=s[:i]+H.replace('__KEY__',G['key'])+'\n'+(G['extra']+'\n' if G['extra'] else '')+s[i:]
    sub("l.textContent=nm(t)};","l.textContent=t.querySelector('.rd[data-title]').dataset.title};")
    if G['out'].startswith('nontech'):
        sub("'जहाँ छोड़ा था:':'यहाँ से शुरू करें:'","'Where you stopped:':'Start here:'")
        s=re.sub(r'<footer class="wrap">[\s\S]*?</footer>','<footer class="wrap">NCERT History and Geography textbooks, Hindi and English paragraph by paragraph. For private study.</footer>',s,count=1).replace('data-g="spi">Spiritual ▾','data-g="spi">NCERT ▾')
    open(ROOT+'/'+G['out'],'w',encoding='utf-8').write(s);print(G['out'],'books',len(BK),'chapters',tot,'bytes',len(s.encode()))
