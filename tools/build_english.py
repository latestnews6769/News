#!/usr/bin/env python3
"""Build the fixed 1,000-word English section (run from anywhere; safe to re-run).
Source: tools/english/words.jsonl, one word per line, most used first.
Writes: nontech/g/ew001.json … (one small file per set), nontech/g/ewaz.json (A–Z list),
        the English pane in nontech/index.html (headings only), and
        nontech/english.html (the same reader with only the English section in it)."""
import re,html,json,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));NT=ROOT+'/nontech/'
esc=lambda t:html.escape(t,quote=False)
TAG={'day':'Everyday','mix':'Right usage','phr':'Phrasal verb','lnk':'Linking word','say':'Ready phrase','word':'Power word','corp':'Corporate','idm':'Idiom','genz':'Gen Z'}
INFO={'day':'रोज़ के शब्द','mix':'अक्सर होने वाली ग़लतियाँ','phr':'रोज़ बोले जाने वाले verb','lnk':'वाक्य जोड़ने वाले शब्द','say':'सीधे बोलने लायक वाक्यांश','word':'reports और interviews के असरदार शब्द','corp':'office की भाषा','idm':'मुहावरे','genz':'सिर्फ़ दोस्तों के साथ'}
W=[json.loads(l) for l in open(ROOT+'/tools/english/words.jsonl',encoding='utf-8')]
assert len(W)==1000 and len({w['w'].lower() for w in W})==1000
S=[W[i:i+5] for i in range(0,1000,5)];N=len(S)
LV=['सबसे ज़्यादा इस्तेमाल होने वाले','रोज़मर्रा के','काम और बातचीत के','निखार लाने वाले','मुहावरे और ख़ास शब्द']
TASK=['आज इन 5 में से कम-से-कम 2 शब्द किसी message, email या बातचीत में इस्तेमाल कीजिए।','हर शब्द से अपने बारे में एक सच्चा वाक्य लिखिए।','पाँचों शब्दों के पहले उदाहरण ज़ोर से 3 बार बोलिए।','हिंदी वाक्य देखकर English में बोलिए, फिर मिलाइए।','इन 5 शब्दों से एक छोटी कहानी या email बनाइए।']
CL=lambda k:'evd' if k=='day' else k  # .day is taken by the Revise tab
aid=lambda i:f'ew-{i:03d}'
tick=lambda w:f'<input type="checkbox" class="ewk" data-w="{html.escape(w.lower())}" aria-label="I remember: {html.escape(w)}" title="I remember this">'
def card(e):
    off=esc(e['office']).replace('“','‘').replace('”','’')
    return f'''<h3>{tick(e['w'])}{esc(e['w'])} <small class="ewtag {CL(e['tag'])}">{TAG[e['tag']]}</small></h3>
<div class="ewcard"><p class="ewpron">🔊 {esc(e['pron'])}</p>
<p><b>Meaning:</b> {esc(e['mean'])}</p>
<p><b>हिंदी में:</b> {esc(e['hi'])}</p>
<p class="ewex"><span class="ewb">Office में:</span> “{off}”</p>
<p><span class="ewb">कब और कैसे बोलें:</span> {esc(e['use'])}</p><div class="ewsent"><b>More examples · और उदाहरण</b><ol>'''+''.join(f'<li>{esc(a)}<small>{esc(b)}</small></li>' for a,b in e['ex'])+'</ol></div></div>\n'
os.makedirs(NT+'g',exist_ok=True);arts=[];idx=[]
for i,ws in enumerate(S,1):
    rev=[x for x in (i-1,i-5,i-20) if x>0]
    box=f'<div class="box"><b>आज का अभ्यास</b>{TASK[i%5]}'+(f' <br><b>दोहराई</b>बिना देखे set '+', '.join(f'5.{x}' for x in rev)+' के मतलब याद कीजिए।' if rev else '')+'</div>'
    body=''.join(map(card,ws))+box
    json.dump({aid(i):body},open(f'{NT}g/ew{i:03d}.json','w',encoding='utf-8'),ensure_ascii=False)
    n=len(re.sub(r'<[^>]+>',' ',body).split());a,b=i*5-4,i*5;lv=(i-1)//40
    arts.append(f'''<article class="wrap story ew" id="{aid(i)}" data-words="{n}" data-part="Level {lv+1} · {LV[lv]}">
  <header>
    <div class="kicker">English · Set {i} of {N} · Words {a}–{b}</div>
    <h2><span class="sdn">5.{i}</span> {', '.join(esc(e['w']) for e in ws)}<span class="ewhi">शब्द {a}–{b} · Level {lv+1}: {LV[lv]}</span></h2>
    <label class="rd" data-pdf="ew-1000:{aid(i)}" data-title="English {a}–{b}"><input type="checkbox"> <span>I’ve learnt these</span></label>
  </header>
  <div class="body" data-lazy="ew{i:03d}"></div>
<div style="grid-column:1/-1"><label class="rd big2" data-pdf="ew-1000:{aid(i)}" data-title="English {a}–{b}"><input type="checkbox"> <span>Done</span></label></div>
</article>
''')
    idx+=[(e['w'],i) for e in ws]
gr={}
for w,i in sorted(idx,key=lambda x:x[0].lower()): gr.setdefault(w[0].upper(),[]).append(f'<span class="ewi">{tick(w)}<a href="#{aid(i)}">{esc(w)} <small>5.{i}</small></a></span>')
json.dump({'html':''.join(f'<p><b>{g}</b>{"".join(v)}</p>' for g,v in gr.items())},open(NT+'g/ewaz.json','w',encoding='utf-8'),ensure_ascii=False)
levels=' '.join(f'<a href="#{aid(k*40+1)}">Level {k+1} <small>{k*200+1}–{k*200+200}</small></a>' for k in range(5))
def pane(link):
    return f'''<div class="pane" data-pane="ew">
<!--EWSTATIC-->
<style>/*EWSTATIC*/
.ewtag.phr{{background:#fff6cf;color:#8a5a00}}.ewtag.idm{{background:#ffeeda;color:#a34a00}}.ewtag.mix{{background:#d9f3f5;color:#0b6470}}
.ewtag.evd{{background:#e9edf3;color:#33475f}}.ewtag.lnk{{background:#f4efc6;color:#6a5800}}.ewtag.say{{background:#ffe4e1;color:#a32c20}}
#report .story.ew h2{{font-size:clamp(22px,2.6vw,32px);line-height:1.3}}
#report .story.ew .body[data-lazy]{{min-height:50vh}}
#ew.secband{{padding-top:4px;padding-bottom:4px;margin-top:10px;align-items:center;justify-content:flex-start;gap:4px;cursor:pointer;border-radius:12px}}#ew.secband h2{{font-size:18px;line-height:1.3;margin:0}}
#ewtg{{all:unset;box-sizing:border-box;width:44px;height:40px;display:grid;place-items:center;cursor:pointer;color:#6b4100}}#ewtg::before{{content:"▾";font-size:18px;line-height:1}}#ewtg[aria-expanded=true]::before{{content:"▴"}}#ewtg:focus-visible{{outline:2px solid #a15c00;border-radius:8px}}
.ewb{{font-weight:700}}
body:has(.pane.on[data-pane="ew"]) #soloall{{display:none}}
.ewk{{width:22px;height:22px;margin:0 10px 0 0;vertical-align:-2px;accent-color:#16a34a;cursor:pointer;flex:none}}.ewi{{display:inline-flex;align-items:center}}.ewi .ewk{{width:18px;height:18px;margin:0 7px 0 0}}
.ewcnt{{margin-top:10px;font-weight:700;font-size:15px;color:#16794a}}
.ewplan{{font-size:15px;line-height:1.65;margin-top:12px}}.ewplan a.ewsolo{{font-weight:700;color:#a15c00}}
.ewlv{{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}}.ewlv a{{text-decoration:none;color:#6b4100;background:#fff1c7;border-radius:10px;padding:9px 14px;font-weight:700;font-size:14px}}.ewlv small{{font-weight:500}}
.ewaz{{margin-top:12px;font-size:15px}}.ewaz summary{{cursor:pointer;font-weight:700;color:#a15c00;padding:10px 0}}
.ewaz p{{display:flex;flex-wrap:wrap;gap:4px 16px;margin:0;padding:8px 0;border-top:1px solid #f1e6c8}}.ewaz p>b{{min-width:20px;color:#a15c00}}
.ewaz a{{text-decoration:none;color:inherit;padding:3px 0}}.ewaz a:hover{{text-decoration:underline}}.ewaz a small{{color:var(--mute)}}
</style>
<div class="wrap secband" id="ew"><h2><span class="sdn sdns">5</span> English</h2><button type="button" id="ewtg" aria-expanded="false" aria-controls="ewmore" aria-label="Show or hide the English guide and A–Z list" title="Guide and A–Z list"></button></div>
<div id="ewmore" hidden>
<div class="wrap ewcnt"></div>
<div class="wrap ewlegend">{' '.join(f'<span class="ewtag {CL(k)}">{v}</span> {INFO[k]}' for k,v in TAG.items())}</div>
<div class="wrap ewplan"><b>कैसे पढ़ें:</b> सोमवार से शुक्रवार रोज़ एक set (5 शब्द), शनिवार-रविवार दोहराई। 1,000 शब्द 40 हफ़्तों में पूरे होंगे।{link}</div>
<div class="wrap ewlv">{levels}</div>
<details class="wrap ewaz"><summary>A–Z सूची: सभी 1,000 शब्द</summary><div class="ewazb">Loading…</div></details>
</div>
<script>/*EWSTATIC*/(()=>{{
/* one set per page: the section address #ew opens the set last read (or the next one not done), never the whole list */
const LAST='tg-ew-last',SET=/^#(ew-\\d{{3}})$/,rd=(k,d)=>{{try{{return JSON.parse(localStorage.getItem(k)||'null')||d}}catch(e){{return d}}}};
const one=()=>{{if(location.hash==='#ew'){{const R=rd('tg-read-v1',{{}}),id=n=>'ew-'+String(n).padStart(3,'0'),st=+(rd(LAST,'ew-001').slice(3))||1;let n=st;for(let i=0;i<{N}&&R['ew-1000:'+id(n)];i++)n=n%{N}+1;history.replaceState(null,'','#'+id(n))}}
 const m=SET.exec(location.hash);if(m)try{{localStorage.setItem(LAST,JSON.stringify(m[1]))}}catch(e){{}}}};
one();addEventListener('hashchange',one,true);
document.addEventListener('DOMContentLoaded',()=>{{const m=SET.exec(location.hash),a=m&&document.getElementById(m[1]);if(a){{a.classList.add('solo-on');document.body.classList.add('solo')}}}});
const B=document.getElementById('ewtg'),X=document.getElementById('ewmore'),K='tg-ew-top';const set=o=>{{X.hidden=!o;B.setAttribute('aria-expanded',o)}};let O=false;try{{O=localStorage.getItem(K)==='1'}}catch(e){{}}set(O);document.getElementById('ew').addEventListener('click',()=>{{O=!O;set(O);try{{localStorage.setItem(K,O?'1':'0')}}catch(e){{}}}});
const d=document.querySelector('.ewaz'),b=d.querySelector('.ewazb');let on=0;
/* a checkbox before every word: saved with the memorised ticks (tg-mem-v1), so it syncs between devices */
const MK='tg-mem-v1',get=()=>{{try{{return JSON.parse(localStorage.getItem(MK)||'{{}}')||{{}}}}catch(e){{return {{}}}}}};
const paint=()=>{{const m=get();document.querySelectorAll('.ewk').forEach(i=>{{i.checked=!!m['ew:'+i.dataset.w]}});document.querySelector('.ewcnt').textContent=Object.keys(m).filter(k=>k.startsWith('ew:')).length+' of 1,000 words remembered'}};
document.addEventListener('click',e=>{{if(e.target.classList&&e.target.classList.contains('ewk'))e.stopPropagation()}},true);
document.addEventListener('change',e=>{{const i=e.target;if(!i.classList||!i.classList.contains('ewk'))return;const m=get(),k='ew:'+i.dataset.w;if(i.checked)m[k]={{at:new Date().toISOString()}};else delete m[k];try{{localStorage.setItem(MK,JSON.stringify(m))}}catch(x){{}}paint()}});
['tg-lazy','DOMContentLoaded'].forEach(n=>document.addEventListener(n,()=>setTimeout(paint,0)));['storage','gyan-synced','pageshow'].forEach(n=>addEventListener(n,paint));paint();
d.addEventListener('toggle',()=>{{if(!d.open||on)return;on=1;fetch('g/ewaz.json').then(r=>{{if(!r.ok)throw 0;return r.json()}}).then(j=>{{b.innerHTML=j.html;paint()}}).catch(()=>{{on=0;b.textContent='Could not load the list. Close it and open it again.'}})}})}})()</script>
{''.join(arts)}<nav class="wrap pnav" aria-label="Section navigation"></nav>
</div>
'''
P=NT+'index.html';s=open(P,encoding='utf-8').read()
a=s.index('<div class="pane" data-pane="ew">');b=s.index('<div class="pane" data-pane="gk">')
was=len(re.findall(r'<article class="wrap story ew"',s[a:b]))
s=s[:a]+pane(' <a class="ewsolo" href="english.html#ew">सिर्फ़ English वाला हल्का page खोलें →</a>')+s[b:]
if was!=N:
    m=re.search(r'(\d+) topics in this edition',s);T=int(m[1]);T2=T-was+N
    s=s.replace(f'{T} topics in this edition',f'{T2} topics in this edition').replace(f'Every one of the {T} topics',f'Every one of the {T2} topics')
s=s.replace('250 English words','1,000 English words').replace('English · 250 शब्द, 50 set (रोज़ 5): Corporate, phrasal verbs, idioms, power words और सही प्रयोग',f'English · 1,000 शब्द, {N} set (रोज़ 5), सबसे ज़्यादा इस्तेमाल होने वाले पहले').replace('250 words in 50 sets · fixed list',f'1,000 words in {N} sets · fixed list').replace('English: 250-word list','English: 1,000-word list')
# opening an English link directly goes to the light page, before the big report downloads
R="<script>/*EWGO*/(()=>{const h=location.hash;if(/^#ew(-|$)/.test(h))location.replace('english.html'+(/^#ew-\\d{3}$/.test(h)?h:'#ew'))})()</script>"
s=re.sub(r'<script>/\*EWGO\*/.*?</script>','',s)
k=s.index('<head>')+6;s=s[:k]+R+s[k:]
# quick check: wait for a guide that loads on demand (same line as the tech report)
t=open(ROOT+'/tech/index.html',encoding='utf-8').read();line=re.compile(r"^if\('IntersectionObserver' in window\)\{const io=.*\.qchk.*$",re.M)
s=line.sub(lambda _:line.search(t)[0],s)
open(P,'w',encoding='utf-8').write(s)
# light page: same shell and tools, only the English pane
e=s.replace(R,'')
r0=e.index('<div id="report">');first=e.index('<div class="pane" data-pane="front">')
key=re.compile(r'<div class="pane" data-pane="(\w+)">');ms=list(key.finditer(e))
def pend(i):
    d=0
    for m in re.finditer(r'<(/?)div\b[^>]*>',e[i:]):
        d+=-1 if m[1] else 1
        if d==0: return i+m.end()
KEEP={'ew'};cut=[]
for m in ms:
    if m[1] in KEEP or m[1] in('quiz','library','progress'): continue
    cut.append((m.start(),pend(m.start())))
m=re.search(r'<div id="summary">',e)
for x,y in reversed(cut):
    e=e[:x]+''.join(re.findall(r'<style>[\s\S]*?</style>',e[x:y]))+e[y:]  # styles inside a removed section are shared
# the page scripts expect a front pane with these ids; keep an empty one
e=e.replace('<div class="pane" data-pane="ew">','<div class="pane" data-pane="front"><section class="wrap" id="front"><div class="fig" id="leadfig"><svg></svg></div></section></div>\n<div class="pane" data-pane="ew">',1)
# other subjects' summaries stay in the full report
e=re.sub(r'<article class="wrap scard [\s\S]*?</article>','',e);e=re.sub(r'<div class="sjump">[\s\S]*?</div>','',e)
# links to anything that is not English open the full report
G="<script>/*EWONLY*/(()=>{const E=/^#ew(-\\d{3})?$/;if(!E.test(location.hash))history.replaceState(null,'','#ew');const go=h=>location.href='index.html'+h;document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^=\"#\"]');if(!a)return;const h=a.getAttribute('href');if(h.length<2||E.test(h)||a.closest('.rail')&&h==='#ew')return;e.preventDefault();e.stopImmediatePropagation();go(h)},true)})()</script>"
k=e.index('<head>')+6;e=e[:k]+G+e[k:]
e=e.replace('<h1>Non-Tech <span>Gyan</span></h1>','<h1>English <span>1,000 words</span></h1>')
e=e.replace(pane(' <a class="ewsolo" href="english.html#ew">सिर्फ़ English वाला हल्का page खोलें →</a>'),pane(' <a class="ewsolo" href="index.html">पूरा report खोलें →</a>'))
open(NT+'english.html','w',encoding='utf-8').write(e)
print('sets',N,'index',len(s.encode()),'english',len(e.encode()),'avg set',sum(os.path.getsize(f'{NT}g/ew{i:03d}.json') for i in range(1,N+1))//N)
