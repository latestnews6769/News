"""Puts the DSA problems into the Tech report. Safe to run again on a newer page."""
import pickle,json,re,html,sys,os
sys.path.insert(0,'/home/claude/w')
N='/home/claude/news/';os.chdir('/home/claude/w');from build import allp,R,S
B,LB=pickle.load(open('built.pkl','rb'));wr=lambda p,o:json.dump(o,open(N+p,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
p=N+'tech/index.html';s=open(p,encoding='utf-8').read()
a=s.index('<div class="pane" data-pane="dsa">');b=s.index('<div class="pane" data-pane=',a+20);seg=s[a:b]
seg=re.sub(r'<article class="[^"]*" id="dsa-\d\d-\d+"[\s\S]*?</article>\n*','',seg)
seg=re.sub(r'(<div class="wrap secband" id="dsa">[\s\S]*?</h2><span>)[\s\S]*?(</span></div>)',r'\g<1>930 problems in C# from your DSA Practice Library, by topic, each with practice and tests</span></div>',seg,count=1)
part=lambda n:f' data-part="{n}"'
def setp(i,n):
    global seg
    m=re.search(rf'<article [^>]*id="{i}"[^>]*>',seg);t=re.sub(r' data-part="[^"]*"','',m[0]);seg=seg.replace(m[0],t[:-1]+part(n)+'>')
setp('dsa01','Start here');setp('dsa-lib','Start here')
txt=lambda h:html.unescape(re.sub('<[^>]+>','',h));new=[];LIB='16CWOG64ReaEH3N6vuOhioy5Q8Qb2WbzD'
for d,i,aid in allp():
    wr(f'tech/lab/{aid}.json',LB[aid])
    if aid.startswith('dsa-g'): setp(aid,d['bname'] if 'bname' in d else 'Greedy Algorithms');continue
    t=html.escape(d['title'],quote=False);wr(f'tech/g/{aid}.json',{aid:B[aid]})
    w=len(txt(B[aid]).split())+len(d['title'].split())+2;bn=NM[d['book']] if 'NM' in globals() else None
    new.append(f'<article class="wrap story cs" id="{aid}" data-part="{{{d["book"]}}}" data-words="{w}">\n<header><h2>{t}</h2><label class="rd" data-pdf="dsa:{i}" data-title="{html.escape(d["title"])}"><input type="checkbox"> <span>Done</span></label></header>\n<div class="body" data-lazy="{aid}" data-full></div>\n</article>\n')
T=json.load(open('toc.json'));nm={q['book']:q['bname'] for q in T}
x=''.join(new)
for k,v in nm.items(): x=x.replace('{'+k+'}',v)
k=seg.rindex('</article>')+len('</article>');seg=seg[:k]+'\n'+x+seg[k:]
CSS='''<style>/*DSAG*/
.dsrc{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:0 0 6px}.dlv{border-radius:99px;padding:4px 12px;font-weight:700;font-size:13px}.dlv.e{background:#e3f7ea;color:#0f6038}.dlv.m{background:#fff0c4;color:#7a5200}.dlv.h{background:#fde5df;color:#a12f12}
.dsf{display:flex;flex-direction:column;align-items:center;margin:16px 0;max-width:70ch}.dsf span{position:relative;box-sizing:border-box;max-width:100%;padding:9px 16px;margin:0 0 22px;border:1.5px solid #e3bf3d;border-radius:10px;background:#fffbe8;color:#25273a;font:500 15.5px/1.45 Inter,system-ui,sans-serif;text-align:center;overflow-wrap:anywhere}
.dsf span:last-child{margin-bottom:0}.dsf span:first-child,.dsf span:last-child{border-radius:99px;background:#fff0c4;padding:9px 22px}.dsf span:not(:last-child)::after{content:"";position:absolute;left:50%;top:calc(100% + 4px);width:9px;height:9px;border:solid #8a5a00;border-width:0 2px 2px 0;transform:translateX(-50%) rotate(45deg)}
@media(min-width:700px){td[data-l=Input] code.dsx{min-width:17em}}code.dsx{white-space:pre-wrap;display:inline-block;overflow-wrap:anywhere}.dcode{margin:10px 0 24px;max-width:760px}.dcode>summary{cursor:pointer;display:inline-block;padding:10px 16px;border:1.5px solid #e3bf3d;border-radius:10px;background:#fff6cf;color:#3a2c00;font:600 15px/1.2 Inter,system-ui,sans-serif}.dcode>summary:hover{background:#ffe27a}.dcode>summary:focus-visible{outline:3px solid #8a5a00;outline-offset:2px}
</style>
'''
s=s[:a]+seg+s[b:];s=re.sub(r'<style>/\*DSAG\*/[\s\S]*?</style>\n','',s);k=s.index('<!--LAB-->');s=s[:k]+CSS+s[k:]
open(p,'w',encoding='utf-8').write(s)
# practice on the topics that were already here
def btn(i,lab='⌨ Practice this problem'):
    f=f'tech/g/{i}.json';j=json.load(open(N+f,encoding='utf-8'))
    if 'labrun' not in j[i]: j[i]=f'\n<div class="labrun"><button type="button" data-for="{i}" data-task="P1" data-t="{lab}" aria-label="{lab[2:]}"></button></div>\n'+j[i];wr(f,j)
for i in ['dsa-g%02d'%n for n in range(1,6)]+['dsa01']: btn(i)
wr('tech/lab/dsa01.json',dict(LB['dsa-03-06'],title='Min Cost Climbing Stairs'))
f='tech/g/dsa-lib.json';j=json.load(open(N+f,encoding='utf-8'))
if 'id="dsa-lib-here"' not in j['dsa-lib']:
    j['dsa-lib']+='\n<h3 id="dsa-lib-here">All 930 problems are on this site</h3>\n<p>They are in the DSA list by topic, from Greedy Algorithms to Trie. Each one has the problem, examples, the key idea, every approach with a flow chart, and a green <strong>Practice this problem</strong> button. Write the method, press Run, and the tests tell you what is right and what is not.</p>\n<div class="hindi hi"><b>हिंदी में</b>अब सारे 930 problems यहीं हैं। पहले खुद code लिखो, Run दबाओ, और फिर "Show the C# code" खोलकर मिलाओ।</div>\n';wr(f,j)
print('added',len(new),'page MB',round(len(s.encode())/1e6,2))
