/* QUEUE — reading lists, like a playlist: ⋮ on every topic (lists and open topic), "Up next" after a topic is ticked Done, and a daily goal per list.
   One file for all pages: the six reader pages, Home, Progress and learn/list.html. Raise ?v= in tools/build_pages.py and learn/*.html when it changes.
   Saved in tg-queue-v1: {L:{list id:{n name,o order,g topics a day,u}}, I:{"list|page#topic":{o,a added,t title,s subject,p tick key,n pages,m minutes,was,d,u}}, P:{auto:{v,u}}}.
   u = time of the last change, x:1 = removed. Between tabs and devices the newer change of each entry wins (merge). Synced to gyan-list.json in her private repo,
   never through GYANSYNC: a tab with an old page would wipe a key it does not know.
   Buttons put into the pages have no text (drawn with CSS), because saved highlights count the characters of an article. */
(()=>{
if(window.tgQueue)return;
const K='tg-queue-v1',CK='tg-queue-cur',BASE='q';
const J=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pl=(n,w)=>n+' '+w+(n===1?'':'s');
const day=(t=new Date())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const mins=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'');
const $=id=>document.getElementById(id);

/* ---------- addresses: "tech/#sde-gmaps" is both the name of a topic and its link ---------- */
const ROOT=location.pathname.replace(/(tech|nontech|spiritual|learn)\/[^/]*$/,'');
const norm=(p,id)=>(p==='nontech/'&&/^ew-/.test(id)?'nontech/english.html':p)+'#'+id;
const HERE=location.pathname.slice(ROOT.length).replace(/index\.html$/,'');
const REPORT=$('report');
const url=k=>ROOT+k;
const keyOf=href=>{let u;try{u=new URL(href,location.href)}catch(e){return null}
 if(u.origin!==location.origin||!u.pathname.startsWith(ROOT)||u.hash.length<2)return null;
 const p=u.pathname.slice(ROOT.length).replace(/index\.html$/,'');if(!/^(tech|nontech|spiritual)\/(english\.html|books\.html)?$/.test(p))return null;
 const id=decodeURIComponent(u.hash.slice(1));if(p===HERE&&!artOf(id))return null;return norm(p,id)};
const artOf=id=>{const a=document.getElementById(id);return a&&a.matches('#report>.pane>article[id]')&&a.querySelector('h2')?a:null};
const clean=el=>{if(!el)return '';const c=el.cloneNode(true);c.querySelectorAll('.rd,.en,input,.entg,.sdn,.cz,button,.ewhi').forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim()};
let CAT=null;const cat=()=>{if(!CAT){CAT=new Map();((J('tg-cat-v5',{})||{}).topics||[]).forEach(t=>{const k=t.url.replace(/^\.\.\//,'');CAT.set(k,t)})}return CAT};
/* what is known about a topic: from the page itself, else from the list Home keeps, else from the link that was pressed */
function info(key,el){const [p,id]=key.split('#'),a=(p===HERE||norm(HERE,id)===key)&&artOf(id);
 if(a){const l=a.querySelector('.rd[data-pdf]'),b=a.parentElement.querySelector('.secband h2');return {t:clean(a.querySelector('h2')),s:clean(b)||a.dataset.part||'',p:l?l.dataset.pdf:id,n:+a.dataset.npg||0,m:Math.max(1,Math.round((+a.dataset.words||0)/180+(+a.dataset.pics||0)*1.2))}}
 const c=cat().get(key);if(c)return {t:c.title,s:c.fam,p:c.pdf,n:c.pg||0,m:c.min||0};
 const bk=id.match(/^pv-(.+)-(\d+)$/);let t='';if(el){const T=el.querySelector('.t')||el;const c2=T.cloneNode(true);c2.querySelectorAll('small,.sdn,.ok,i,em,button').forEach(x=>x.remove());t=c2.textContent.replace(/\s+/g,' ').trim().replace(/^\d+\.\d+\s+/,'')}
 return {t:t||id,s:'',p:bk?'pv:'+bk[1]+':'+bk[2]:'',n:0,m:0}}

/* ---------- saved lists ---------- */
const fresh=()=>({L:{[BASE]:{n:'Queue',o:0,g:3,u:1}},I:{},P:{auto:{v:1,u:1}}});
const load=()=>{const s=J(K,null)||{},f=fresh();return {L:Object.assign(f.L,s.L),I:s.I||{},P:Object.assign(f.P,s.P)}};
function save(S){const old=Date.now()-7776e6;for(const b of[S.L,S.I])for(const k in b)if(b[k].x&&b[k].u<old)delete b[k];
 try{localStorage.setItem(K,JSON.stringify(S))}catch(e){toast('This browser is full, so the list could not be saved');return}changed();later()}
const lists=S=>Object.entries(S.L).filter(([,l])=>!l.x).map(([id,l])=>Object.assign({id},l)).sort((a,b)=>a.o-b.o);
const items=(S,l)=>Object.entries(S.I).filter(([k,i])=>!i.x&&k.startsWith(l+'|')).map(([k,i])=>Object.assign({k:k.slice(l.length+1)},i)).sort((a,b)=>a.o-b.o||a.a-b.a);
const inList=(S,l,k)=>{const i=S.I[l+'|'+k];return i&&!i.x?i:null};
const merge=(A,B)=>{let ch=false;for(const p of['L','I','P']){A[p]=A[p]||{};for(const k in (B&&B[p])||{}){const a=A[p][k],b=B[p][k];if(!a||b.u>a.u||(b.u===a.u&&JSON.stringify(b)>JSON.stringify(a))){if(JSON.stringify(a)!==JSON.stringify(b)){A[p][k]=b;ch=true}}}}return ch};
/* done = ticked. A topic that was already ticked when it was added (to read again) counts when it is ticked again or marked in the list */
const RD=()=>J('tg-read-v1',{}),DN=()=>J('tg-done-v1',{});
const isDone=(i,R)=>!!(i.d||(!i.was&&i.p&&R[i.p]));
const doneOn=(i,R,D)=>{if(i.d)return day(i.d);if(!isDone(i,R))return null;if(D[i.p]&&D[i.p].d)return D[i.p].d;const r=R[i.p],d=r&&r.at?new Date(r.at):null;return d&&!isNaN(d)?day(d):null};
function stat(S,l){const R=RD(),D=DN(),all=items(S,l),t=day();const todo=all.filter(i=>!isDone(i,R)),done=all.filter(i=>isDone(i,R)),today=done.filter(i=>doneOn(i,R,D)===t).length,g=Math.max(1,(S.L[l]||{}).g||3);
 return {all,todo,done,today,g,left:Math.max(0,g-today),mins:todo.reduce((a,i)=>a+(i.m||0),0)}}
function add(key,l,where,el){const S=load(),id=l+'|'+key,had=inList(S,l,key),R=RD(),inf=info(key,el);const L=items(S,l).filter(i=>i.k!==key),T=L.filter(i=>!isDone(i,R));let o;
 if(where==='next'){const c=curKey();if(!T.length)o=(L.length?L[L.length-1].o:0)+1;else if(T[0].k===c)o=T[1]?(T[0].o+T[1].o)/2:T[0].o+1;else{const before=L[L.indexOf(T[0])-1];o=before?(before.o+T[0].o)/2:T[0].o-1}}
 else o=(L.length?L[L.length-1].o:0)+1;
 const again=!had||isDone(had,R);S.I[id]=Object.assign({},inf,{o,a:had&&!again?had.a:Date.now(),u:Date.now()},again?(inf.p&&R[inf.p]?{was:1}:{}):{was:had.was});save(S);return !!had}
function remove(key,l){const S=load(),i=inList(S,l,key);if(!i)return;S.I[l+'|'+key]={x:1,o:i.o,a:i.a,u:Date.now()};save(S);return i}
function setItem(key,l,v){const S=load(),i=inList(S,l,key);if(!i)return;Object.assign(i,v,{u:Date.now()});save(S)}
function newList(n){const S=load(),id=Date.now().toString(36)+Math.random().toString(36).slice(2,5);S.L[id]={n:n.slice(0,60),o:Math.max(...Object.values(S.L).map(l=>l.o||0))+1,g:3,u:Date.now()};save(S);return id}
function setList(id,v){const S=load();if(!S.L[id])return;S.L[id]=Object.assign({},S.L[id],v,{u:Date.now()});if(v.x)for(const k in S.I)if(k.startsWith(id+'|')&&!S.I[k].x)S.I[k]={x:1,o:0,a:0,u:Date.now()};save(S)}
const curList=S=>{const c=J(CK,BASE);return S.L[c]&&!S.L[c].x?c:BASE};
const setCur=l=>{try{localStorage.setItem(CK,JSON.stringify(l))}catch(e){}};
function curKey(){if(!REPORT)return null;const a=document.querySelector('#report>.pane>article.solo-on');return a?norm(HERE,a.id):null}
function open(key,l){if(l){setCur(l);setPlay(l)}panel(false);hideNext();const [p,id]=key.split('#');if(p===HERE&&REPORT){if(location.hash==='#'+id)dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=id}else location.href=url(key)}

/* ---------- reading from a list: the arrows follow the list, not the page ----------
   Starts when a topic is opened from a list, and is kept for this tab only (tg-queue-play = list id). It holds while the open topic is in that list;
   opening a topic from the index, menu or search goes back to the page's own order. Both ends of the list stop. */
const PK='tg-queue-play';
const setPlay=l=>{try{l?sessionStorage.setItem(PK,l):sessionStorage.removeItem(PK)}catch(e){}};
const getPlay=()=>{try{return sessionStorage.getItem(PK)}catch(e){return null}};
function playing(){const l=getPlay(),k=l&&curKey();if(!k)return null;const S=load();if(!S.L[l]||S.L[l].x)return null;const all=items(S,l),i=all.findIndex(z=>z.k===k);return i<0?null:{l,n:S.L[l].n,i,all,pv:all[i-1],nx:all[i+1]}}
const ARW={gprev:-1,gnext:1,soloup:-1,solodn:1};
let orig=null,deco=false,mSolo=null,mBar=null;
const soloBar=()=>document.querySelector('#report>.pane.on>.solobar');
const grab=()=>{const u=$('soloup'),d=$('solodn'),b=soloBar();orig={u:[u.disabled,u.title],d:[d.disabled,d.title],pos:$('solopos').textContent,b,h:b?b.innerHTML:''};deco=false};
const put=(e,off,t)=>{if(!e)return;if(e.disabled!==off)e.disabled=off;if(t!==undefined&&e.title!==t)e.title=t};
/* the list's own arrows, bottom right: shown only while a topic is read from a list. – makes them one small icon (kept in this browser, tg-queue-min) */
let pbar=null;const MK='tg-queue-min';
function playBar(){const A=playing();if(!A){if(pbar)pbar.hidden=true;return}
 if(!pbar){pbar=mk('div','gqplay',true);pbar.setAttribute('role','navigation');pbar.setAttribute('aria-label','Playlist');const sv=p=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>';
  pbar.innerHTML='<button type="button" data-b="pv">'+sv('M15 5l-7 7 7 7')+'</button><button type="button" data-b="nx">'+sv('M9 5l7 7-7 7')+'</button><button type="button" data-b="min" title="Minimise" aria-label="Minimise playlist arrows">'+sv('M6 12h12')+'</button><button type="button" data-b="max" aria-label="Show playlist arrows">'+sv('M4 6h16M4 12h9M4 18h9M16.5 12.5v7l5-3.5z')+'</button>';
  const size=m=>{pbar.classList.toggle('min',m)};size(!!J(MK,0));
  pbar.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;e.stopPropagation();const q=b.dataset.b;if(q==='pv')turn(-1);else if(q==='nx')turn(1);else{const m=q==='min';size(m);try{localStorage.setItem(MK,m?'1':'0')}catch(x){}pbar.querySelector('[data-b='+(m?'max':'min')+']').focus({preventScroll:true})}}}
 const B=q=>pbar.querySelector('[data-b='+q+']'),at=A.n+' '+(A.i+1)+' / '+A.all.length,lab=(b,w,i)=>{b.disabled=!i;b.title=i?w+' in '+A.n+': '+i.t:'';b.setAttribute('aria-label',w+' in playlist')};
 lab(B('pv'),'Previous',A.pv);lab(B('nx'),'Next',A.nx);B('max').title='Show playlist arrows ('+at+')';pbar.hidden=false}
function arrows(){playBar();if(!mSolo||!orig)return;const A=playing(),u=$('soloup'),d=$('solodn');
 if(A){const T=(w,i)=>i?w+' in '+A.n+': '+i.t:'';put(u,!A.pv,T('Previous',A.pv));put(d,!A.nx,T('Next',A.nx));put($('gprev'),!A.pv);put($('gnext'),!A.nx);
  $('solopos').textContent=(A.i+1)+' / '+A.all.length;$('solopos').title='Reading from '+A.n;
  const link=(i,w,p)=>i?'<a class="pnarr" aria-label="'+w+' in '+esc(A.n)+'" title="'+esc(i.t)+'" href="'+esc(url(i.k))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg></a>':'<a class="pnarr off"></a>';
  if(orig.b)orig.b.innerHTML=link(A.pv,'Previous','M19 12H5M11 5l-7 7 7 7')+link(A.nx,'Next','M5 12h14M13 5l7 7-7 7');deco=true}
 else if(deco){deco=false;put(u,...orig.u);put(d,...orig.d);$('solopos').textContent=orig.pos;$('solopos').title='';if(orig.b)orig.b.innerHTML=orig.h;if(window.gtTitle)window.gtTitle()}
 $('solonav').classList.toggle('gqon',!!A);mSolo.takeRecords();if(mBar)mBar.takeRecords()}
function watchArrows(){if(!REPORT||!$('solopos'))return;
 /* the page writes the counter every time it opens a topic, and the top bar's buttons on every scroll */
 mSolo=new MutationObserver(()=>{grab();arrows()});mSolo.observe($('solopos'),{childList:true});
 new MutationObserver(playBar).observe(document.body,{attributes:true,attributeFilter:['class']});
 let n=0;const bar=()=>{const a=$('gprev'),b=$('gnext');if(a&&b){mBar=new MutationObserver(()=>{if(deco)arrows()});[a,b].forEach(x=>mBar.observe(x,{attributes:true,attributeFilter:['disabled']}));arrows()}else if(++n<60)setTimeout(bar,150)};bar();
 if(curKey()){grab();arrows()}}
/* true = the list has dealt with this arrow */
function turn(d){const A=playing();if(!A){setPlay(null);return false}const t=d<0?A.pv:A.nx;if(t){const M=$('gmdrop');if(M)M.hidden=true;open(t.k,A.l)}return true}
addEventListener('click',e=>{if(!getPlay()||e.button||e.ctrlKey||e.metaKey||e.shiftKey||!e.target.closest)return;
 const b=e.target.closest('#gprev,#gnext,#soloup,#solodn,.solobar a');
 if(b){if(turn(ARW[b.id]||(b.previousElementSibling?1:-1))){e.preventDefault();e.stopImmediatePropagation()}return}
 const a=e.target.closest('.gqw>a,.gqw>button.sub,.gqh a[href*="#"]');if(a){const same=curKey()&&keyOf(a.href||'#'+a.dataset.a)===curKey();setPlay(null);if(same)arrows()}},true);
addEventListener('keydown',e=>{if(!getPlay()||e.altKey||e.ctrlKey||e.metaKey||!curKey())return;const d=e.key==='ArrowRight'||(e.shiftKey&&e.key==='ArrowDown')?1:e.key==='ArrowLeft'||(e.shiftKey&&e.key==='ArrowUp')?-1:0;if(!d)return;
 if(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable],#gqpan,#gqmenu'))return;
 if(turn(d)){e.preventDefault();e.stopImmediatePropagation()}},true);

/* ---------- look ---------- */
const css=document.createElement('style');css.textContent=`
.gqd{all:unset;box-sizing:border-box;width:38px;height:38px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;color:#6b5a1e;flex:none;-webkit-tap-highlight-color:transparent}
.gqd::before{content:"";width:20px;height:20px;background:currentColor;-webkit-mask:var(--m) center/20px no-repeat;mask:var(--m) center/20px no-repeat;--m:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='5' r='2.1'/%3E%3Ccircle cx='12' cy='12' r='2.1'/%3E%3Ccircle cx='12' cy='19' r='2.1'/%3E%3C/svg%3E")}
.gqd:hover{background:#fff0b3}.gqd:focus-visible{outline:3px solid #8a5a00;outline-offset:-2px}.gqd.in{color:#0b6b19;background:#e3f6e5}
.gqw{position:relative;break-inside:avoid}.gqh{position:relative}
.gqw>.gqd,.gqh>.gqd{position:absolute!important;right:4px;top:50%;transform:translateY(-50%);width:38px!important;padding:0!important}
.gqw>a,.gqw>button.sub{padding-right:46px!important}.gqh{padding-right:50px!important}
.sidx.onlynew .sxl .gqw:has(>a:not(.nw)){display:none}
#report .pane>article>header.gqt{position:relative}
/* clear of the side tools at the right edge; the empty .gqsp keeps the title from running under the button */
#report .gqsp{float:right;width:100px;height:44px}
@media(max-width:1240px){#report .gqsp{width:122px}}
#report .pane>article>header.gqt>.gqd{position:absolute;right:48px;top:0;width:44px;height:44px;border:1.5px solid #e3bf3d;background:#fff;z-index:2}
#report .pane>article>header.gqt>.gqd.in{border-color:#7cc987;background:#e3f6e5}
@media(max-width:1240px){#report .pane>article>header.gqt>.gqd{right:72px}}
@media(max-width:640px){#report .gqsp{width:138px}#report .pane>article>header.gqt>.gqd{right:92px}}
#gqbtn{position:relative;text-decoration:none}#gqbtn b{position:absolute;right:-5px;top:-5px;min-width:18px;height:18px;box-sizing:border-box;padding:0 4px;border-radius:99px;background:#0b6b19;color:#fff;font:700 11px/18px system-ui,sans-serif;text-align:center}#gqbtn b:empty{display:none}
#gqmenu,#gqpan,#gqnext,#gqtoast,.gqui{font:15px/1.45 Inter,"Noto Sans Devanagari",system-ui,-apple-system,"Segoe UI",sans-serif;color:#25273a;text-align:left}
#gqmenu *,#gqpan *,#gqnext *,.gqui *{box-sizing:border-box}
#gqmenu{position:fixed;z-index:9300;width:min(300px,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;background:#fff;border:1px solid #e8dcb2;border-radius:14px;box-shadow:0 14px 40px rgba(20,22,40,.28);padding:6px}
#gqmenu[hidden]{display:none}
#gqmenu .h{padding:8px 12px 6px;font-weight:700;font-size:14px;border-bottom:1px solid #f1e6c8;margin-bottom:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#gqmenu .c{padding:8px 12px 2px;font-size:13px;color:#666;border-top:1px solid #f1e6c8;margin-top:4px}
#gqmenu button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;min-height:42px;padding:8px 12px;border-radius:9px;cursor:pointer;font-weight:600;overflow-wrap:anywhere}
#gqmenu button:hover,#gqmenu button:focus-visible{background:#fff6cf}#gqmenu button.del{color:#a3271b}
#gqmenu button i{flex:none;width:20px;height:20px;border:2px solid #c9a94a;border-radius:6px;font:800 13px/16px system-ui,sans-serif;text-align:center;color:#fff}#gqmenu button[aria-checked=true] i{background:#16a34a;border-color:#16a34a}
.gqform{display:flex;gap:6px;padding:6px}.gqform input{flex:1;min-width:0;height:40px;border:1.5px solid #e3bf3d;border-radius:10px;padding:0 10px;font:inherit;color:inherit;background:#fff}
#gqmenu .gqform button,.gqb{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:auto;min-height:40px;padding:8px 14px;border-radius:99px;border:1.5px solid #e8dcb2;background:#fff;color:#3c3f58;font-weight:600;font-size:14px;line-height:1.2;cursor:pointer;text-decoration:none;white-space:nowrap}
#gqmenu .gqform button,.gqb.y{background:#ffe27a;border-color:#e3bd3f;color:#3a2c00}.gqb:hover{background:#fff6cf}.gqb.y:hover{background:#ffd84f}.gqb:focus-visible,.gqui a:focus-visible,.gqtab:focus-visible{outline:3px solid #8a5a00;outline-offset:2px}
#gqveil{position:fixed;inset:0;z-index:9100;background:rgba(30,25,5,.35)}#gqveil[hidden]{display:none}
#gqpan{position:fixed;z-index:9101;right:0;top:0;bottom:0;width:min(460px,100vw);background:#fffbe8;box-shadow:-10px 0 40px rgba(20,22,40,.25);display:flex;flex-direction:column}#gqpan[hidden]{display:none}
#gqpan>header{display:flex;align-items:center;gap:8px;padding:12px 16px;background:#fff;border-bottom:1px solid #e8dcb2}#gqpan>header b{font-size:18px;margin-right:auto}
#gqpan>.gqui{overflow:auto;padding:14px 16px 90px;flex:1;overscroll-behavior:contain}
.gqtabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
.gqtab{all:unset;box-sizing:border-box;cursor:pointer;min-height:40px;padding:9px 14px;border-radius:99px;border:1.5px solid #e8dcb2;background:#fff;font-weight:600;font-size:14px;line-height:1.3;max-width:100%;overflow-wrap:anywhere}.gqtab[aria-pressed=true]{background:#ffe27a;border-color:#e3bd3f;color:#3a2c00}.gqtab small{font-weight:600;opacity:.8;margin-left:5px;font-size:13px}
.gqgoal{background:#fff;border:1px solid #e8dcb2;border-radius:16px;padding:14px 16px;margin:0 0 14px}
.gqgoal .a{display:flex;align-items:center;justify-content:space-between;gap:10px 16px;flex-wrap:wrap}.gqgoal .a>b{font-size:17px}
.gqm{display:block;height:10px;border-radius:99px;background:#e8dcb2;overflow:hidden;margin:10px 0}.gqm i{display:block;height:100%;background:#0aac23;border-radius:99px}
.gqst{display:inline-flex;align-items:center;gap:8px;font-size:14px;color:#555}.gqst button{all:unset;box-sizing:border-box;width:36px;height:36px;border-radius:50%;border:1.5px solid #e3bf3d;background:#fff;text-align:center;font:700 18px/33px system-ui,sans-serif;cursor:pointer;color:#3a2c00}.gqst button:hover{background:#fff6cf}.gqst button:focus-visible{outline:3px solid #8a5a00}.gqst b{color:#25273a;min-width:16px;text-align:center;font-size:16px}
.gqui p{margin:0;color:#555;font-size:14px}
.gqui ul{list-style:none;margin:0 0 14px;padding:0;background:#fff;border:1px solid #e8dcb2;border-radius:16px;overflow:hidden}
.gqui li{display:grid;grid-template-columns:30px minmax(0,1fr) auto 40px;gap:4px 8px;align-items:center;padding:9px 6px 9px 8px;border-top:1px solid #f4ecd0;background:#fff}.gqui li:first-child{border-top:0}
.gqui li.td{background:#fffbe8}.gqui li.now{box-shadow:inset 4px 0 0 #e3a400}.gqui li.drag{background:#fff0b3;box-shadow:0 4px 16px rgba(20,22,40,.2)}
.gqgr{width:30px;height:38px;cursor:grab;touch-action:none;display:flex;align-items:center;justify-content:center;color:#a08c4a}.gqgr::before{content:"";width:16px;height:12px;border:solid currentColor;border-width:2px 0;background:linear-gradient(currentColor,currentColor) center/100% 2px no-repeat}
.gqck{width:22px;height:22px;margin:0 4px;border-radius:50%;background:#16a34a;color:#fff;font:800 13px/22px system-ui,sans-serif;text-align:center}
.gqui li a{color:#5f3f00;font-weight:600;text-decoration:none;font-size:15.5px;line-height:1.4;overflow-wrap:anywhere}.gqui li a:hover{text-decoration:underline}.gqui li.dn a{color:#666;font-weight:500}
.gqui li small{display:block;font-size:13px;color:#666;line-height:1.4}
.gqtag{font:700 12px/1 system-ui,sans-serif;padding:5px 8px;border-radius:99px;background:#ffe27a;color:#3a2c00;white-space:nowrap}
.gqui h3{font:700 15px/1.3 Inter,system-ui,sans-serif;margin:0 0 8px;padding:0;border:0;color:#25273a}
.gqrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px}
.gqui label.au{display:flex;gap:10px;align-items:center;font-size:14.5px;cursor:pointer;margin:0 0 14px;min-height:32px}.gqui label.au input{width:20px;height:20px;accent-color:#16a34a;flex:none;margin:0}
.gqempty{background:#fff;border:1.5px dashed #e3bf3d;border-radius:16px;padding:20px;margin:0 0 14px}.gqempty b{display:block;font-size:17px;margin-bottom:4px}.gqempty p{font-size:15px;margin-bottom:12px}
#gqnext{position:fixed;z-index:9000;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(620px,calc(100vw - 16px));background:#fff;border:2px solid #e3bd3f;border-radius:18px;box-shadow:0 14px 44px rgba(20,22,40,.32);padding:14px 16px;overflow:hidden}#gqnext[hidden]{display:none}
#gqnext small{display:block;font-size:13.5px;color:#555}#gqnext .t{display:block;font-weight:700;font-size:16.5px;margin:2px 0 10px;overflow-wrap:anywhere}
#gqnext .gqrow{margin:0}#gqnext .ln{position:absolute;left:0;bottom:0;height:4px;background:#e3a400;width:100%;transform-origin:left}
#gqtoast{position:fixed;z-index:9400;left:50%;bottom:calc(26px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:flex;align-items:center;gap:14px;max-width:calc(100vw - 20px);background:#25273a;color:#fff;border-radius:14px;padding:12px 18px;font-weight:600;font-size:14.5px;box-shadow:0 8px 26px rgba(0,0,0,.3)}#gqtoast[hidden]{display:none}
#gqtoast button{all:unset;cursor:pointer;color:#ffe27a;font-weight:700;white-space:nowrap;padding:4px}#gqtoast button:focus-visible{outline:2px solid #ffe27a}
#gqhome{background:#fff;border:1px solid #e8dcb2;border-radius:18px;padding:16px 20px}#gqhome h2{margin:0 0 6px;font-size:18px}#gqhome .gqrow{margin:10px 0 0}#gqhome .n{font-weight:700;font-size:16.5px;overflow-wrap:anywhere}
#gqplay{position:fixed;z-index:47;right:max(10px,env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));display:flex;align-items:center}#gqplay[hidden]{display:none}
#gqplay button{all:unset;box-sizing:border-box;flex:none;width:40px;height:44px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#25273a;-webkit-tap-highlight-color:transparent}
/* no box and no colour; the white edge keeps the arrows readable over text and pictures */
#gqplay svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff) drop-shadow(0 0 2px #fff)}
#gqplay button:disabled{opacity:.25;cursor:default}#gqplay button:focus-visible{outline:2px solid #25273a;outline-offset:-3px;border-radius:10px}
#gqplay [data-b=min]{width:28px}#gqplay [data-b=min] svg{width:18px;height:18px}#gqplay [data-b=max] svg{width:22px;height:22px}
#gqplay [data-b=max],#gqplay.min button{display:none}#gqplay.min [data-b=max]{display:flex}
@media(max-width:640px){#gqplay{right:2px}#gqplay button{width:36px}#gqplay [data-b=min]{position:absolute;right:0;bottom:100%;width:36px;height:28px}}
#solonav.gqon .pos{background:#ffe27a;border-color:#e3bd3f;color:#3a2c00}
@media print{#gqplay,.gqd,#gqbtn,#gqmenu,#gqpan,#gqveil,#gqnext,#gqtoast{display:none!important}}`;
document.head.appendChild(css);
const mk=(t,id,h)=>{const e=document.createElement(t);e.id=id;e.hidden=!!h;document.body.appendChild(e);return e};

/* ---------- small message ---------- */
let toastEl,tt;function toast(m,label,fn){toastEl=toastEl||mk('div','gqtoast');toastEl.setAttribute('role','status');toastEl.textContent=m;if(label){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=e=>{e.stopPropagation();toastEl.hidden=true;fn()};toastEl.append(b)}toastEl.hidden=false;clearTimeout(tt);tt=setTimeout(()=>toastEl.hidden=true,label?5000:3000)}

/* ---------- the ⋮ menu ---------- */
const menu=mk('div','gqmenu',true);menu.setAttribute('role','menu');let mb=null;
const closeMenu=f=>{if(menu.hidden)return;menu.hidden=true;if(mb){mb.setAttribute('aria-expanded','false');if(f)mb.focus()}mb=null};
function place(btn){const r=btn.getBoundingClientRect(),w=menu.offsetWidth,h=menu.offsetHeight;const innerHeight=window.visualViewport?Math.min(window.innerHeight,visualViewport.height):window.innerHeight;menu.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';menu.style.top=(r.bottom+4+h<=innerHeight-8?r.bottom+4:Math.max(8,Math.min(innerHeight-h-8,r.top-h-4)))+'px'}
function show(btn,html,act){if(mb===btn&&!menu.hidden){closeMenu(true);return}closeMenu();mb=btn;menu.innerHTML=html;menu.hidden=false;btn.setAttribute('aria-expanded','true');place(btn);const b=menu.querySelector('button');if(b)b.focus({preventScroll:true});
 menu.onclick=e=>{e.stopPropagation();const x=e.target.closest('button[data-m]');if(!x)return;act(x.dataset.m,x.dataset.v)};
 menu.onsubmit=e=>{e.preventDefault();const v=e.target.elements.n.value.trim();if(v)act(e.target.dataset.m,v)}}
const form=(m,ph,v,b)=>'<form class="gqform" data-m="'+m+'"><input name="n" maxlength="60" autocomplete="off" placeholder="'+esc(ph)+'" aria-label="'+esc(ph)+'" value="'+esc(v||'')+'"><button type="submit">'+b+'</button></form>';
const askName=(m,ph,v,b)=>{menu.innerHTML=form(m,ph,v,b);place(mb);const i=menu.querySelector('input');i.focus();i.select()};
function topicMenu(btn,key,el){const T=info(key,el).t;
 const html=()=>{const S=load(),q=inList(S,BASE,key),R=RD(),Ls=lists(S).filter(l=>l.id!==BASE);const w=lists(S).map(l=>[l,inList(S,l.id,key)]).filter(x=>x[1]&&x[1].was&&!isDone(x[1],R));
  return '<div class="h">'+esc(T)+'</div><button type="button" role="menuitem" data-m="next">Read next</button><button type="button" role="menuitem" data-m="end">'+(q&&!isDone(q,R)?'Move to end of queue':'Add to end of queue')+'</button>'+(q?'<button type="button" role="menuitem" class="del" data-m="rm">Remove from queue</button>':'')+(w.length?'<button type="button" role="menuitem" data-m="again">Mark as read again</button>':'')+
  '<div class="c">Reading lists</div>'+Ls.map(l=>'<button type="button" role="menuitemcheckbox" aria-checked="'+!!inList(S,l.id,key)+'" data-m="tog" data-v="'+l.id+'"><i>'+(inList(S,l.id,key)?'✓':'')+'</i>'+esc(l.n)+'</button>').join('')+'<button type="button" role="menuitem" data-m="new">+ New reading list</button><button type="button" role="menuitem" data-m="open">Open my reading lists</button>'};
 show(btn,html(),(m,v)=>{const see=l=>()=>{view=l;panel(true)};
  if(m==='next'||m==='end'){add(key,BASE,m,el);closeMenu(true);toast(m==='next'?'It is next in your queue':'Added to the end of your queue','See queue',see(BASE))}
  else if(m==='rm'){remove(key,BASE);closeMenu(true);toast('Removed from your queue')}
  else if(m==='again'){const S=load();lists(S).forEach(l=>{const i=inList(S,l.id,key);if(i&&i.was)setItem(key,l.id,{d:Date.now()})});closeMenu(true);upNext(key)}
  else if(m==='tog'){const S=load(),n=S.L[v].n;if(inList(S,v,key)){remove(key,v);toast('Removed from '+n)}else{add(key,v,'end',el);toast('Added to '+n,'See list',see(v))}menu.innerHTML=html()}
  else if(m==='new')askName('mk','Name, like Monday or Interview','','Create');
  else if(m==='mk'){const id=newList(v);add(key,id,'end',el);closeMenu(true);toast('Added to '+v,'See list',see(id))}
  else if(m==='open'){closeMenu();panel(true)}})}
document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!(mb&&mb.contains(e.target)))closeMenu()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!menu.hidden){e.stopPropagation();closeMenu(true)}else if(pan&&!pan.hidden){e.stopPropagation();panel(false)}return}
 if(!menu.hidden&&menu.contains(e.target)){e.stopPropagation();if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const b=[...menu.querySelectorAll('button,input')],i=b.indexOf(document.activeElement);b[(i+(e.key==='ArrowDown'?1:b.length-1))%b.length].focus()}}},true);
/* the page moved or the phone keyboard opened: the menu follows its button, and closes only when the button has left the screen */
const follow=e=>{if(menu.hidden||!mb||(e&&e.target&&e.target.nodeType===1&&menu.contains(e.target)))return;const r=mb.getBoundingClientRect(),typing=menu.contains(document.activeElement)&&document.activeElement.tagName==='INPUT';if(!typing&&(!mb.isConnected||r.bottom<0||r.top>innerHeight))closeMenu();else place(mb)};
addEventListener('resize',follow);addEventListener('scroll',follow,{passive:true,capture:true});if(window.visualViewport)visualViewport.addEventListener('resize',follow);

/* ---------- ⋮ on every topic ---------- */
const mark=(b,S)=>{const k=b.dataset.k;b.classList.toggle('in',Object.keys(S.L).some(l=>!S.L[l].x&&inList(S,l,k)))};
function dots(key,el){const b=document.createElement('button');b.type='button';b.className='gqd';b.dataset.k=key;b.title='Add to reading list';b.setAttribute('aria-label','Reading list options');b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-expanded','false');
 b.onclick=e=>{e.preventDefault();e.stopPropagation();topicMenu(b,key,el)};return b}
let SS=null;
const wrapRow=(a,key)=>{if(!key||a.parentElement.classList.contains('gqw'))return;const w=document.createElement('div');w.className='gqw';a.before(w);const b=dots(key,a);w.append(a,b);mark(b,SS)};
const hostRow=li=>{if(li.classList.contains('gqh'))return;const a=li.querySelector('a[href*="#"]'),k=a&&keyOf(a.href);if(!k)return;li.classList.add('gqh');const b=dots(k,a);li.append(b);mark(b,SS)};
function rows(){SS=load();
 document.querySelectorAll('#sidx details[open] .sxl').forEach(x=>{if(x.dataset.gq||!x.offsetParent)return;x.dataset.gq=1;x.querySelectorAll('a[href^="#"]').forEach(a=>wrapRow(a,keyOf(a.href)))});
 document.querySelectorAll('#alov li,#sdov li,#pgx li,#app .tl li,#app .newl li').forEach(hostRow);
 document.querySelectorAll('#gsr a[data-i]').forEach(a=>wrapRow(a,keyOf(a.href)));
 const M=$('gmdrop');if(M&&!M.hidden&&!M.dataset.gq){M.dataset.gq=1;M.querySelectorAll('button.sub[data-a]').forEach(a=>wrapRow(a,keyOf('#'+a.dataset.a)))}}
let rq=0;const soon=()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;rows()})};
function attach(){for(const id of['alov','sdov','pgx','gsr','app']){const e=$(id);if(e)new MutationObserver(soon).observe(e,{childList:true,subtree:true})}
 const M=$('gmdrop');if(M)new MutationObserver(soon).observe(M,{attributes:true,attributeFilter:['hidden']});
 const X=$('sidx');if(X)X.addEventListener('toggle',soon,true);
 if(REPORT)REPORT.querySelectorAll(':scope>.pane>article[id]>header').forEach(h=>{const a=h.parentElement;if(!h.querySelector('h2')||/^s-/.test(a.id))return;const b=dots(norm(HERE,a.id),a);h.classList.add('gqt');h.append(b);const sp=document.createElement('span');sp.className='gqsp';h.querySelector('h2').prepend(sp)});
 rows();paint()}

/* ---------- the list itself (side panel in the reports, whole page on learn/list.html) ---------- */
let view=null,pan=null,veil=null;const PAGE=$('gqpage');
function html(){const S=load();if(!view||!S.L[view]||S.L[view].x)view=curList(S);const Ls=lists(S),l=S.L[view],x=stat(S,view),c=curKey(),R=RD();
 let h='<div class="gqtabs">'+Ls.map(y=>'<button type="button" class="gqtab" data-q="tab" data-v="'+y.id+'" aria-pressed="'+(y.id===view)+'">'+esc(y.n)+'<small>'+stat(S,y.id).todo.length+'</small></button>').join('')+'<button type="button" class="gqtab" data-q="new">+ New list</button></div>';
 if(!x.all.length)h+='<div class="gqempty"><b>'+(view===BASE?'Your queue is empty':esc(l.n)+' is empty')+'</b><p>Press ⋮ on the right of any topic, then choose '+(view===BASE?'Read next or Add to end of queue':esc(l.n))+'.</p><div class="gqrow" style="margin:0"><a class="gqb" href="'+url('tech/#alltopics')+'">Tech</a><a class="gqb" href="'+url('nontech/#alltopics')+'">Non-tech</a><a class="gqb" href="'+url('spiritual/#alltopics')+'">Spiritual</a></div></div>';
 else{const days=Math.ceil(Math.max(0,x.todo.length-x.left)/x.g),e=new Date();e.setDate(e.getDate()+days);
  h+='<section class="gqgoal"><div class="a"><b>Today: '+x.today+' of '+x.g+' done</b><span class="gqst"><button type="button" data-q="goal" data-v="-1" aria-label="Fewer topics a day">−</button><b>'+x.g+'</b><button type="button" data-q="goal" data-v="1" aria-label="More topics a day">+</button> a day</span></div><span class="gqm" role="img" aria-label="'+x.today+' of '+x.g+' done today"><i style="width:'+Math.min(100,x.today/x.g*100)+'%"></i></span><p>'+(x.todo.length?(x.left?'':'Today’s goal is done. ')+pl(x.todo.length,'topic')+' left'+(x.mins?', about '+mins(x.mins):'')+'. At this goal you finish '+(days?'on '+e.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'}):'today')+'.':'You have finished every topic in this list. 🎉')+'</p></section>';
  if(x.todo.length)h+='<div class="gqrow"><button type="button" class="gqb y" data-q="go" data-v="'+esc(x.todo[0].k)+'">▶ Start reading</button></div>'+
   '<ul>'+x.todo.map((i,n)=>row(i,n,x,c,R)).join('')+'</ul>';
  if(x.done.length)h+='<h3>Finished ('+x.done.length+')</h3><ul>'+x.done.map(i=>row(i,-1,x,c,R)).join('')+'</ul>'}
 h+='<label class="au"><input type="checkbox" data-q="auto"'+(S.P.auto.v?' checked':'')+'> <span>When I tick a topic as Done, open the next one by itself</span></label>';
 h+='<div class="gqrow">'+(x.done.length?'<button type="button" class="gqb" data-q="clear">Clear finished</button>':'')+(view!==BASE?'<button type="button" class="gqb" data-q="ren">Rename list</button><button type="button" class="gqb" data-q="del">Delete list</button>':'')+'</div>';
 h+='<p>'+(tok()?(note&&note!=='ok'?'Saved in this browser, not on your other devices yet: '+esc(note)+'.':'Your lists are on all your devices where sync is on.'):'Your lists are saved in this browser only. <a href="'+url('learn/#backup')+'">Turn on sync</a> to have them on every device.')+'</p>';
 return h}
function row(i,n,x,c){const d=n<0;return '<li data-k="'+esc(i.k)+'" class="'+(d?'dn':n<x.left?'td':'')+(i.k===c?' now':'')+'">'+(d?'<span class="gqck" role="img" aria-label="Done">✓</span>':'<span class="gqgr" title="Drag to change the order"></span>')+
 '<span><a href="'+esc(url(i.k))+'" data-q="go" data-v="'+esc(i.k)+'">'+esc(i.t)+'</a><small>'+[esc(i.s),i.n?pl(i.n,'page'):'',i.m?'~'+i.m+' min':'',i.was&&!d?'read before':''].filter(Boolean).join(' · ')+'</small></span>'+(!d&&n<x.left?'<span class="gqtag">Today</span>':'<span></span>')+'<button type="button" class="gqd" data-q="more" data-v="'+esc(i.k)+'" title="More" aria-label="More options" aria-haspopup="menu"></button></li>'}
let dragging=false;
function draw(){if(dragging)return;const box=PAGE||(pan&&!pan.hidden&&pan.querySelector('.gqui'));if(box){const y=box.scrollTop,f=document.activeElement,a=box.contains(f)&&f.dataset.q?[f.dataset.q,f.dataset.v]:null;box.innerHTML=html();box.scrollTop=y;if(a){const g=[...box.querySelectorAll('[data-q="'+a[0]+'"]')].find(z=>z.dataset.v===a[1]);if(g)g.focus({preventScroll:true})}}}
function acts(box){
 box.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const q=b.dataset.q,v=b.dataset.v;if(q==='auto')return;if(q==='go'&&(e.ctrlKey||e.metaKey||e.shiftKey))return;e.preventDefault();e.stopPropagation();
  if(q==='tab'){view=v;setCur(v);draw()}
  else if(q==='go')open(v,view);
  else if(q==='goal'){const S=load();setList(view,{g:Math.max(1,Math.min(50,(S.L[view].g||3)+ +v))})}
  else if(q==='new'){show(b,'<div></div>',(m,n)=>{view=newList(n);setCur(view);closeMenu();draw()});askName('mk','Name, like Monday or Interview','','Create')}
  else if(q==='ren'){const id=view;show(b,'<div></div>',(m,n)=>{setList(id,{n:n.slice(0,60)});closeMenu()});askName('mk','List name',load().L[id].n,'Save')}
  else if(q==='del'){const id=view,L=load().L[id];show(b,'<div class="h">Delete “'+esc(L.n)+'”?</div><div class="c" style="border:0;margin:0;padding-top:0">Your ticks and topics stay as they are.</div><button type="button" class="del" data-m="y">Delete list</button><button type="button" data-m="n">Keep it</button>',m=>{closeMenu();if(m==='y'){setList(id,{x:1});view=BASE;setCur(BASE);draw()}})}
  else if(q==='clear'){const S=load(),old={};stat(S,view).done.forEach(i=>{const id=view+'|'+i.k;old[id]=S.I[id];S.I[id]={x:1,o:i.o,a:i.a,u:Date.now()}});save(S);toast('Finished topics cleared','Undo',()=>{const Z=load();for(const id in old)Z.I[id]=Object.assign({},old[id],{u:Date.now()});save(Z)})}
  else if(q==='more')rowMenu(b,v)});
 box.addEventListener('change',e=>{if(e.target.dataset.q==='auto'){const S=load();S.P.auto={v:e.target.checked?1:0,u:Date.now()};save(S)}});
 box.addEventListener('pointerdown',e=>{const g=e.target.closest('.gqgr');if(!g||e.button>0)return;e.preventDefault();const li=g.closest('li');dragging=true;li.classList.add('drag');const sc=PAGE?null:box;
  const mv=ev=>{if(sc){const r=sc.getBoundingClientRect();if(ev.clientY<r.top+50)sc.scrollTop-=10;else if(ev.clientY>r.bottom-50)sc.scrollTop+=10}else if(ev.clientY<80)scrollBy(0,-10);else if(ev.clientY>innerHeight-60)scrollBy(0,10);
   for(;;){const p=li.previousElementSibling,n=li.nextElementSibling;if(p&&ev.clientY<p.getBoundingClientRect().top+p.offsetHeight/2)li.after(p);else if(n&&ev.clientY>n.getBoundingClientRect().top+n.offsetHeight/2)li.before(n);else break}};
  const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);dragging=false;reorder(li)};
  document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)})}
function reorder(li){const S=load(),o=x=>x?(inList(S,view,x.dataset.k)||{}).o:undefined,a=o(li.previousElementSibling),b=o(li.nextElementSibling);const v=a===undefined?(b===undefined?0:b-1):b===undefined?a+1:(a+b)/2;setItem(li.dataset.k,view,{o:v});draw()}
function rowMenu(btn,key){const S=load(),l=view,x=stat(S,l),i=inList(S,l,key),R=RD(),dn=isDone(i,R),n=x.todo.findIndex(z=>z.k===key),B=(m,t,c)=>'<button type="button" role="menuitem" data-m="'+m+'"'+(c?' class="del"':'')+'>'+t+'</button>';
 show(btn,'<div class="h">'+esc(i.t)+'</div>'+(!dn&&n>0?B('top','Move to top')+B('up','Move up'):'')+(!dn&&n<x.todo.length-1?B('dn','Move down')+B('bot','Move to end'):'')+(i.was&&!dn?B('again','Mark as read again'):'')+B('other','Add to another list')+B('rm','Remove from this list',1),m=>{
  const T=x.todo,mid=(a,b)=>a&&b?(a.o+b.o)/2:a?a.o+1:b.o-1;closeMenu(m!=='other');
  if(m==='top')setItem(key,l,{o:mid(null,T[0])});else if(m==='bot')setItem(key,l,{o:mid(T[T.length-1],null)});
  else if(m==='up')setItem(key,l,{o:mid(T[n-2],T[n-1])});else if(m==='dn')setItem(key,l,{o:mid(T[n+1],T[n+2])});
  else if(m==='again')setItem(key,l,{d:Date.now()});
  else if(m==='rm'){remove(key,l);toast('Removed from '+S.L[l].n,'Undo',()=>{const Z=load();Z.I[l+'|'+key]=Object.assign({},i,{u:Date.now()});save(Z)})}
  else if(m==='other')topicMenu(btn,key,null)})}
function panel(on){if(PAGE)return on&&draw();if(!pan){if(!on)return;veil=mk('div','gqveil',true);pan=mk('aside','gqpan',true);pan.setAttribute('role','dialog');pan.setAttribute('aria-label','My reading lists');pan.innerHTML='<header><b>My reading lists</b><a class="gqb" href="'+url('learn/list.html')+'">Full page</a><button type="button" class="gqb" data-c="1" aria-label="Close">✕</button></header><div class="gqui"></div>';acts(pan.querySelector('.gqui'));veil.onclick=()=>panel(false);pan.querySelector('[data-c]').onclick=()=>panel(false);pan.addEventListener('keydown',e=>{if(/^Arrow/.test(e.key))e.stopPropagation()})}
 if(on===!pan.hidden)return on&&draw();pan.hidden=veil.hidden=!on;if(on){if(toastEl)toastEl.hidden=true;closeMenu();hideNext();draw();pan.querySelector('[data-c]').focus()}else{const b=$('gqbtn');if(b)b.focus({preventScroll:true})}}

/* ---------- up next ---------- */
let nx=null,nt=0;const SEC=10;
function hideNext(){clearInterval(nt);if(nx)nx.hidden=true}
function upNext(key){const S=load(),c=curList(S),L=[c,...lists(S).map(l=>l.id)].find(l=>inList(S,l,key))||(stat(S,c).todo.length?c:BASE),x=stat(S,L),own=inList(S,L,key);
 if(!x.all.length)return;const n=(own?x.todo.find(i=>i.o>own.o):null)||x.todo.find(i=>i.k!==key);
 if(!n){if(own)toast('You finished every topic in '+S.L[L].n+' 🎉');return}
 const goal=own&&x.today>=x.g,met=goal&&x.today===x.g;let left=SEC;const auto=S.P.auto.v&&!met;
 nx=nx||mk('section','gqnext',true);nx.setAttribute('aria-label','Up next');nx.innerHTML='<small>'+(met?'<b>Today’s goal is done 🎉</b> Next in ':'Up next in ')+esc(S.L[L].n)+(own?' · '+x.today+' of '+x.g+' done today':'')+'</small><span class="t">'+esc(n.t)+'</span><div class="gqrow"><button type="button" class="gqb y" data-n="go">Open now'+(auto?' ('+left+')':'')+'</button><button type="button" class="gqb" data-n="no">Not now</button><button type="button" class="gqb" data-n="list">See list</button></div>'+(auto?'<i class="ln"></i>':'');
 nx.hidden=false;const go=nx.querySelector('[data-n=go]'),ln=nx.querySelector('.ln');
 nx.onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;e.stopPropagation();if(b.dataset.n==='go')open(n.k,L);else if(b.dataset.n==='no')hideNext();else{hideNext();view=L;panel(true)}};
 clearInterval(nt);if(!auto)return;const from=Date.now();
 /* anything she does on the page stops the clock: the next topic never opens while she is still reading or doing the quick check */
 const stop=e=>{if(e&&e.target&&e.target.closest&&nx.contains(e.target)||Date.now()-from<400)return;end();go.textContent='Open now';if(ln)ln.remove()};
 const ev=['pointerdown','wheel','keydown','touchmove'];const end=()=>{clearInterval(nt);ev.forEach(z=>removeEventListener(z,stop,true))};ev.forEach(z=>addEventListener(z,stop,{capture:true,passive:true}));
 nt=setInterval(()=>{if(nx.hidden){end();return}if(document.visibilityState!=='visible'){stop();return}const s=(Date.now()-from)/1000;ln.style.transform='scaleX('+Math.max(0,1-s/SEC)+')';const r=Math.ceil(SEC-s);if(r!==left){left=r;go.textContent='Open now ('+Math.max(0,r)+')'}if(s>=SEC){end();open(n.k,L)}},200)}
document.addEventListener('change',e=>{const l=e.target.closest&&e.target.closest('.rd[data-pdf]');if(!l)return;const a=l.closest('#report>.pane>article[id]'),on=e.target.checked;setTimeout(()=>{if(a){const key=norm(HERE,a.id),S=load();let ch=false;lists(S).forEach(L=>{const i=inList(S,L.id,key);if(i&&(i.was||i.d)){i.d=on?Date.now():0;i.u=Date.now();ch=true}});if(ch)save(S);if(on)upNext(key);else hideNext()}changed()},150)});
addEventListener('hashchange',()=>{hideNext();closeMenu();paint();draw()});

/* ---------- button in the top bar, card on Home ---------- */
function paint(){const S=load();document.querySelectorAll('.gqd[data-k]').forEach(b=>mark(b,S));const b=$('gqbtn');if(b){const n=stat(S,curList(S)).todo.length;b.querySelector('b').textContent=n?(n>99?'99+':n):''}
 const H=$('gqhome');if(H){const c=curList(S),x=stat(S,c),n=x.todo[0];H.classList.add('gqui');H.innerHTML='<h2>📑 My reading list'+(x.all.length?': '+esc(S.L[c].n):'')+'</h2>'+(x.all.length?'<p>'+x.today+' of '+x.g+' done today · '+pl(x.todo.length,'topic')+' left</p>'+(n?'<div class="n" style="margin-top:8px">Next: '+esc(n.t)+'</div>':'')+'<div class="gqrow">'+(n?'<a class="gqb y" data-play="'+esc(c)+'" href="'+esc(url(n.k))+'">▶ Read it</a>':'')+'<a class="gqb" href="list.html">Open my lists</a></div>':'<p>Press ⋮ next to any topic in the reports to add it here, and read your topics one after another.</p><div class="gqrow"><a class="gqb" href="list.html">Open my lists</a></div>')}}
function changed(){paint();draw();arrows()}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#gqhome a[data-play]');if(a){setCur(a.dataset.play);setPlay(a.dataset.play)}});
const addBtn=()=>{const h=$('gsbtn')||$('ghome');if(!h||$('gqbtn'))return !!$('gqbtn');const b=document.createElement('button');b.type='button';b.id='gqbtn';b.className='ib';b.title='My reading lists';b.setAttribute('aria-label','My reading lists');b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h9M4 18h9M16.5 12.5v7l5-3.5z"/></svg><b></b>';b.onclick=e=>{e.stopPropagation();panel(!pan||pan.hidden)};h.after(b);return true};

/* ---------- sync: gyan-list.json in her private repo, same key as the progress sync ---------- */
const FILE='gyan-list.json',REPO='latestnews6769/6769261226-d';let note='',timer=0,busy=false,again=false,last=0;
const tok=()=>{const c=J('gs-sync',null);return c&&c.token?c:null};
const enc=x=>{const b=new TextEncoder().encode(x);let r='';for(let i=0;i<b.length;i+=8192)r+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(r)};
const dec=x=>new TextDecoder().decode(Uint8Array.from(atob(x.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const api=(c,body)=>fetch('https://api.github.com/repos/'+(c.repo||REPO)+'/contents/'+FILE+(body?'':'?t='+Date.now()),{method:body?'PUT':'GET',cache:'no-store',keepalive:!!body&&body.length<60000,headers:{'Authorization':'Bearer '+c.token,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},body});
async function sync(){clearTimeout(timer);timer=0;const c=tok();if(!c)return;if(busy){again=true;return}busy=true;
 try{for(let n=0;n<4;n++){const r=await api(c);let R={},sha=null;if(r.status!==404){if(!r.ok)throw Error(r.status===401||r.status===403?'the sync key was not accepted':'GitHub error '+r.status);const j=await r.json();sha=j.sha;R=j.content?JSON.parse(dec(j.content)):await(await fetch(j.download_url,{cache:'no-store'})).json()}
   const S=load();if(merge(S,R)){localStorage.setItem(K,JSON.stringify(S));changed()}
   /* write only when this side has something the file does not; never make a file for empty lists */
   const T=JSON.parse(JSON.stringify(R));if(merge(T,S)&&(sha||Object.keys(S.I).length||Object.keys(S.L).length>1)){const w=await api(c,JSON.stringify({message:'reading lists '+new Date().toISOString(),content:enc(JSON.stringify(Object.assign({v:1},T))),...(sha?{sha}:{})}));if(w.status===409||w.status===422)continue;if(!w.ok)throw Error('GitHub error '+w.status)}
   note='ok';last=Date.now();break}}
 catch(e){note=e.message==='Failed to fetch'?'no internet':e.message}finally{busy=false;if(again){again=false;later()}else if(note!=='ok')draw()}}
const later=()=>{if(!tok())return;clearTimeout(timer);timer=setTimeout(sync,3000)};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){if(timer)sync()}else if(Date.now()-last>15000)sync()});
addEventListener('pagehide',()=>{if(timer)sync()});setInterval(()=>{if(document.visibilityState==='visible'&&Date.now()-last>60000)sync()},20000);
addEventListener('storage',e=>{if(e.key===K||e.key==='tg-read-v1'||e.key==='tg-done-v1')changed()});addEventListener('gyan-synced',changed);

/* titles, pages and tick keys of saved topics follow the page (u + 1, so it never beats a real change on another device) */
function refresh(){if(!REPORT)return;const S=load();let ch=false;for(const k in S.I){const i=S.I[k];if(i.x)continue;const key=k.slice(k.indexOf('|')+1),id=key.split('#')[1];if(key.split('#')[0]!==HERE||!artOf(id))continue;const f=info(key);if(['t','s','p','n','m'].some(z=>f[z]!==i[z])){Object.assign(i,f);i.u++;ch=true}}if(ch)save(S)}

window.tgQueue={load,merge,open:l=>{if(l)view=l;panel(true)},sync};
function start(){if(PAGE){PAGE.classList.add('gqui');acts(PAGE);draw()}attach();refresh();watchArrows();if(REPORT&&!addBtn()){let n=0;const t=setInterval(()=>{if(addBtn()||++n>60){clearInterval(t);paint()}},150)}else paint();
 /* the search button arrives a moment later: keep the order home, search, lists */
 setTimeout(()=>{const s=$('gsbtn'),b=$('gqbtn');if(s&&b&&s.nextSibling!==b)s.after(b)},1500);sync()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
