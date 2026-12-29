#!/usr/bin/env python3
"""Keep the reader pages light: the page holds only the headings, each topic's text sits in its own file and loads when that topic is opened.
Run after adding or changing topics (before build_index / build_search / build_pages); safe to run again.
 - text written inside an article of tech/, nontech/, spiritual/index.html moves to <report>/g/<article id>.json ({id: html});
   the page keeps <div class="body" data-lazy="<article id>" data-full></div> (data-outer when the whole block, not only its inside, is in the file)
 - old section files (several guides in one g/<section>.json) are split the same way
 - data-words (reading time), data-pics (pages that are pictures) and data-kv (number of verses to memorize) are written on the article
 - <!--TGIDS--> maps places inside a topic to their topic, where the id does not start with the topic's id
 - g/q-<section>.json: words and meanings used as the wrong answers of the quick check (needs playwright; skip with --noq)"""
import re,json,html,os,sys,glob,random
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STAY={'navkar','deco'}   # small, and other scripts fill their boxes at once (jaap counter, Python exercises)
VOID=set('area base br col embed hr img input link meta source track wbr'.split())
TAG=re.compile(r'<!--[\s\S]*?-->|<(/?)([a-zA-Z][\w:-]*)((?:[^>"\']|"[^"]*"|\'[^\']*\')*?)(/?)>')
ART=re.compile(r'(<article\b[^>]*\bid="([^"]+)"[^>]*>)([\s\S]*?)(</article>)')
PANE=re.compile(r'<div class="pane[^"]*" data-pane="(\w+)">')
def kids(h):
    """top-level children (tag, attributes, start, end); a closing tag without its opening tag is ignored, as browsers do"""
    o=[];st=[]
    for m in TAG.finditer(h):
        if m[2] is None: continue
        t=m[2].lower()
        if t in VOID or m[4]:
            if not st:o.append((t,m[3],m.start(),m.end()))
        elif m[1]:
            if t in [x[0] for x in st]:
                while True:
                    x=st.pop()
                    if x[0]==t: break
                if not st:o.append((x[0],x[1],x[2],m.end()))
        else: st.append((t,m[3],m.start()))
    return o
def text(h): return html.unescape(re.sub(r'<[^>]+>','',re.sub(r'<!--[\s\S]*?-->','',h)))
def setattr_(tag,k,v): return re.sub(rf' {k}="[^"]*"','',tag)[:-1]+f' {k}="{v}">'
def dump(rep,i,h):
    p=f'{ROOT}/{rep}/g/{i}.json';os.makedirs(os.path.dirname(p),exist_ok=True)
    json.dump({i:h},open(p,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
def one(rep):
    f=f'{ROOT}/{rep}/index.html';s=open(f,encoding='utf-8').read();ids={m[2] for m in ART.finditer(s)};sec={};moved=split=0
    ms=list(PANE.finditer(s));pane=lambda p:next((m[1] for m in reversed(ms) if m.start()<p),'')
    assert not ids&{m[1] for m in ms if os.path.exists(f'{ROOT}/{rep}/g/{m[1]}.json')},'an article has the name of a section file'
    def art(m):
        nonlocal moved,split
        tag,i,b,end=m.groups()
        if i.startswith('s-') or i in STAY: return m[0]
        lz=re.search(r'<div class="body" data-lazy="(\w[\w-]*)"',b)
        if lz:
            k=lz[1]
            if k==i or rep=='nontech' and re.match(r'ew\d+$',k): return m[0]
            if k not in sec: sec[k]=json.load(open(f'{ROOT}/{rep}/g/{k}.json',encoding='utf-8'))
            dump(rep,i,sec[k][i]);split+=1
            return tag+b.replace(f'data-lazy="{k}"',f'data-lazy="{i}"')+end
        K=kids(b);hd=[k for k in K if k[0]=='header']
        if not hd: return m[0]
        mid=[k for k in K if k[2]>=hd[0][3] and k[0]!='aside' and 'rd big2' not in b[k[2]:k[3]][:200]]
        if not mid: return m[0]
        x,y=mid[0][2],mid[-1][3];h=b[x:y]
        assert all(k in mid for k in K if x<=k[2]<y),i
        inner=len(mid)==1 and mid[0][1].strip()=='class="body"'
        if len(h)<1500: return m[0]
        w=text(b if 'data-cl="en"' not in b else re.sub(r'<div class="body" data-cl="en"[\s\S]*','',b))
        tag=setattr_(tag,'data-words',len(w.split()))
        pics=len(re.findall(r'<img[^>]*class="cspage',h));tag=setattr_(tag,'data-pics',pics) if pics else tag
        if pane(m.start()) in('sp','bk'): tag=setattr_(tag,'data-kv',len(re.findall(r'<div(?=[^>]*\bdata-n=)[^>]*class="kverse',h)))
        dump(rep,i,h[h.index('>')+1:h.rindex('</div>')] if inner else h);moved+=1
        return tag+b[:x]+f'<div class="body" data-lazy="{i}" data-full{"" if inner else " data-outer"}></div>'+b[y:]+end
    s=ART.sub(art,s)
    for k in sec: os.remove(f'{ROOT}/{rep}/g/{k}.json')
    M={}
    for m in ART.finditer(s):
        p=f'{ROOT}/{rep}/g/{m[2]}.json'
        if 'data-full' not in m[3] or not os.path.exists(p): continue
        for q in re.findall(r'\sid="([^"]+)"',json.load(open(p,encoding='utf-8'))[m[2]]):
            x=q
            while x and x not in ids:x=x.rpartition('-')[0]
            if x!=m[2]:M[q]=m[2]
    blk='<!--TGIDS--><script>window.TGIDS='+json.dumps(M,ensure_ascii=False,separators=(',',':'))+'</script><!--/TGIDS-->\n'
    s=re.sub(r'<!--TGIDS-->[\s\S]*?<!--/TGIDS-->\n','',s);k=s.index('<style>/*LAZYBODY*/');s=s[:k]+blk+s[k:]
    open(f,'w',encoding='utf-8').write(s);print(rep,'moved out',moved,'split',split,'page now',round(len(s.encode())/1e6,2),'MB')
def terms():
    from playwright.sync_api import sync_playwright
    import functools,http.server,threading
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(s,*a):pass
    sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT));threading.Thread(target=sv.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        b=p.chromium.launch()
        for rep in('tech','nontech','spiritual'):
            g=b.new_page();g.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url else r.abort());g.goto(f'http://127.0.0.1:{sv.server_port}/{rep}/index.html')
            R=g.evaluate("""async()=>{const O={};for(const p of document.querySelectorAll('#report>.pane')){const k=p.dataset.pane,o={T:[],D:[],ET:[],ED:[]};
 for(const a0 of p.querySelectorAll(':scope>article[id]')){const a=a0.cloneNode(true),b=a.querySelector(':scope>.body[data-lazy]');if(b){const j=await fetch('g/'+b.dataset.lazy+'.json').then(r=>r.json()).catch(()=>0);if(!j)continue;if('outer' in b.dataset)b.outerHTML=j[a.id];else{b.innerHTML=j[a.id];b.removeAttribute('data-lazy')}}
  a.classList.remove('only-en');let q=tgQTerms(a);o.T.push(...q.T);o.D.push(...q.D);if(a.matches('.hs,.gg')){a.classList.add('only-en');q=tgQTerms(a);o.ET.push(...q.T);o.ED.push(...q.D)}}
 if(o.T.length||o.D.length)O[k]=o}return O}""")
            for f in glob.glob(f'{ROOT}/{rep}/g/q-*.json'): os.remove(f)
            for k,o in R.items():
                rn=random.Random(k)
                for z in o:
                    v=list(dict.fromkeys(o[z]));o[z]=sorted(rn.sample(v,min(80,len(v))))
                json.dump(o,open(f'{ROOT}/{rep}/g/q-{k}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
            print(rep,'quick check words for',len(R),'sections');g.close()
if __name__=='__main__':
    for r in('tech','nontech','spiritual'): one(r)
    if '--noq' not in sys.argv: terms()
