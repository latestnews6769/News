#!/usr/bin/env python3
"""Pages of every topic. Run LAST, after build_index, build_english, build_search and build_books.
Puts the PAGES block (tools/pages_block.html) and the small counter script (tools/pages_head.html) into every reader page, adds page counts to the
topic lists, and writes data-npg (number of pages) on each article. The count is made by the block's own code in a browser, so page and list always agree.
Private books: the count comes from the private repo clone (default ../6769261226-d) and is kept in tools/books.json and tools/ncert.json ("n").
Needs: pip playwright with chromium."""
import json,os,re,sys
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PRIV=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(ROOT),'6769261226-d')
QUEUE='<!--QUEUE--><script src="../learn/queue.js?v=1" defer></script><!--/QUEUE-->\n' # reading lists; raise v when learn/queue.js changes (also in learn/*.html)
PAGES=['tech/index.html','nontech/index.html','nontech/english.html','spiritual/index.html','spiritual/books.html','nontech/books.html']
BLOCK=open(ROOT+'/tools/pages_block.html',encoding='utf-8').read();HEAD=open(ROOT+'/tools/pages_head.html',encoding='utf-8').read()
rd=lambda p:open(ROOT+'/'+p,encoding='utf-8').read()
BK={p:json.load(open(f'{ROOT}/tools/{p}.json',encoding='utf-8')) for p in('books','ncert')}
ART=re.compile(r'(<article\b[^>]*\bid="([^"]+)"[^>]*>)([\s\S]*?)(</article>)')
def lists(s):
    """page counts in the topic lists (All topics, System Design)"""
    s=s.replace("""<span class="mm">~'+t.min+' min'""","""<span class="mm">'+(window.tgPgT?tgPgT(t,R):'')+'~'+t.min+' min'""")
    for w in("Time spent in this report: ","Time spent on System Design: "):
        s=re.sub(r"""(<div class="ovmeta">)("""+re.escape(w)+")",lambda m:m[1]+"""'+(window.tgPgS?'<b class="pgc">'+tgPgS("""+('fams.flatMap(f=>f.parts.flatMap(p=>p.topics))' if 'report' in w else 'secs.flatMap(s=>s.topics)')+""",R)+'</b> · ':'')+'"""+m[2],s)
    s=s.replace("""+'<span class="pc">'+d+' / '+rows.length+' done</span></header>""","""+'<span class="pc">'+d+' / '+rows.length+' done'+(window.tgPgS?'<small style="display:block;font-weight:500">'+tgPgS(rows.map(x=>x.t),R)+'</small>':'')+'</span></header>""")
    s=s.replace("""'</span><span class="pc">'+d+' / '+rows.length+' done</span></header><ul>'+""","""'</span><span class="pc">'+d+' / '+rows.length+' done'+(window.tgPgS?'<small style="display:block;font-weight:500">'+tgPgS(rows.map(x=>x.t),R)+'</small>':'')+'</span></header><ul>'+""")
    return s
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.set_content('<div id="report"></div><div id="rdpct"></div>');g.add_script_tag(content=re.search(r'<script>([\s\S]*?)</script>',BLOCK)[1])
    cnt=lambda h,c='':g.evaluate('([h,c])=>tgPageCount(h,c)',[h,c])
    for k,L in BK.items():
        for bk in L:
            for c in bk['ch']:
                f=f"{PRIV}/books/{bk['k']}/{c['id'][-3:]}.json"
                if os.path.exists(f): c['n']=cnt(json.load(open(f,encoding='utf-8'))[c['id']],'body')
        json.dump(L,open(f'{ROOT}/tools/{k}.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
    pv={c['id']:c.get('n',0) for L in BK.values() for bk in L for c in bk['ch']}
    for path in PAGES:
        s=rd(path);d=os.path.dirname(path);G={};tot=n=0
        def one(m):
            global tot,n
            tag,i,body,end=m.groups();lz=re.search(r'data-lazy="([^"]+)"',body);tag=re.sub(r' data-npg="\d+"','',tag)
            if i.startswith('s-'): return tag+body+end
            if i in pv: k=pv[i]
            elif lz:
                f=lz[1]
                if f not in G: G[f]=json.load(open(f'{ROOT}/{d}/g/{f}.json',encoding='utf-8'))
                k=cnt(G[f].get(i,''),'' if 'data-outer' in body else 'body')
            else: k=cnt(body)
            if not k: return tag+body+end
            tot+=k;n+=1;return tag[:-1]+f' data-npg="{k}">'+body+end
        s=re.sub(r'<!--PAGES-->[\s\S]*?<!--/PAGES-->\n?','',s);s=re.sub(r'<script>/\*PGCOUNT[\s\S]*?</script>\n','',s)
        s=ART.sub(one,s);s=lists(s);i=s.index('</head>');s=s[:i]+HEAD+s[i:]
        i=s.rindex('<!--PVDOC-->') if '<!--PVDOC-->' in s else s.rindex('</body>');s=s[:i]+BLOCK+s[i:]
        s=re.sub(r'<!--QUEUE-->.*?<!--/QUEUE-->\n?','',s);i=s.rindex('</body>');s=s[:i]+QUEUE+s[i:]
        open(ROOT+'/'+path,'w',encoding='utf-8').write(s);print(path,n,'topics',tot,'pages')
