/* Code pad: write, run and save code. Opens as a panel in the Tech report (PAD block) or as its own page.
   Saved files: tg-pad-v1 (and gyan-pad.json in the reader's private repo, same key as the progress sync).
   Typed but not saved: tg-pad-draft-v1, this browser only, so closing the page never loses code. */
(()=>{
const $=i=>document.getElementById(i),app=$('app'),panel=/[?&]panel/.test(location.search)&&parent!==window;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ---------- languages ---------- */
const USE='global using System;global using System.Collections.Generic;global using System.IO;global using System.Linq;global using System.Net.Http;global using System.Threading;global using System.Threading.Tasks;\n';
const LANG={
 cs:{n:'C#',mo:'csharp',cm:'text/x-csharp',id:'dotnet100csharpcoreclr',ce:'csharp',wrap:c=>USE+'#line 1 "Program.cs"\n'+c,file:'Program.cs',start:'class Program\n{\n    static void Main()\n    {\n        Console.WriteLine("Hello");\n    }\n}\n'},
 py:{n:'Python',mo:'python',cm:'python',id:'python314',ce:'python',file:'main.py',with:/\.(py|txt|csv|json)$/,start:'def main():\n    print("Hello")\n\n\nmain()\n'},
 java:{n:'Java',mo:'java',cm:'text/x-java',id:'java2502',ce:'java',wrap:c=>c.replace(/^public(?=\s+(?:(?:final|abstract|sealed)\s+)*(?:class|interface|enum|record)\b)/gm,'      '),file:'Main.java',start:'class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello");\n    }\n}\n'},
 cpp:{n:'C++',mo:'cpp',cm:'text/x-c++src',id:'g152',ce:'c++',args:'-std=c++23 -O1',file:'main.cpp',with:/\.(h|hpp)$/,start:'#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello" << endl;\n}\n'},
 go:{n:'Go',mo:'go',cm:'go',id:'gl1257',ce:'go',file:'main.go',start:'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello")\n}\n'},
 js:{n:'JavaScript',mo:'javascript',cm:'javascript',file:'main.js',start:'console.log("Hello");\n'},
 sql:{n:'SQL',mo:'sql',cm:'text/x-sqlite',file:'query.sql',start:'CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO people (name, city) VALUES (\'Asha\', \'Pune\'), (\'Ravi\', \'Delhi\');\n\nSELECT * FROM people;\n'},
 html:{n:'HTML',mo:'html',cm:'htmlmixed',file:'index.html',start:'<!doctype html>\n<html>\n<head>\n  <style>\n    body { font-family: sans-serif; }\n  </style>\n</head>\n<body>\n  <h1>Hello</h1>\n  <script>\n    console.log("ready");\n  </script>\n</body>\n</html>\n'},
 css:{n:'CSS',mo:'css',cm:'css',file:'style.css'},json:{n:'JSON',mo:'json',cm:'application/json',file:'data.json'},md:{n:'Markdown',mo:'markdown',cm:'null',file:'notes.md'},txt:{n:'Plain text',mo:'plaintext',cm:'null',file:'notes.txt'}};
const ALIAS={htm:'html',cc:'cpp',cxx:'cpp',c:'cpp',h:'cpp',hpp:'cpp',mjs:'js',markdown:'md'};
const ext=n=>(/\.([a-z0-9+]+)$/i.exec(n)||[,''])[1].toLowerCase(),kind=n=>{const e=ext(n);return LANG[e]?e:ALIAS[e]||'txt'};
/* ---------- storage ---------- */
const K='tg-pad-v1',KD='tg-pad-draft-v1',KU='tg-pad-ui',KB='tg-pad-sync';
const J=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage.getItem(k)||'{}'))}catch(e){return d}};
let full=false;const W=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));full=false;return true}catch(e){full=true;toast('This browser has no space left, so this is not saved. Use Download to keep your code.');return false}};
let F={},DR={};const read=()=>{F=J(K,{f:{}}).f;DR=J(KD,{})};read();
const mut=fn=>{read();fn();const a=W(K,{v:1,f:F}),b=W(KD,DR);return a&&b};
/* F[id] = {n name, c saved code, t time of last save, i input} or {x:1,t} when deleted. DR[id] = {n,c,i,t: the save it started from} */
const U=J(KU,{open:[],cur:null,files:innerWidth>900,pan:false,ph:0});const ui=()=>{try{localStorage.setItem(KU,JSON.stringify(U))}catch(e){}};
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const ids=()=>[...new Set([...Object.keys(F).filter(i=>!F[i].x),...Object.keys(DR)])].filter(live).sort((a,b)=>name(a).localeCompare(name(b),undefined,{numeric:true,sensitivity:'base'}));
const live=i=>!!(DR[i]||F[i]&&!F[i].x),get=i=>DR[i]||F[i]||{},name=i=>get(i).n||'',dirty=i=>!!DR[i];
const free=(n,not)=>{const has=x=>ids().some(i=>i!==not&&name(i).toLowerCase()===x.toLowerCase());if(!has(n))return n;const m=/^(.*?)(\.[^.]*)?$/.exec(n);for(let k=2;;k++){const x=m[1]+k+(m[2]||'');if(!has(x))return x}};
/* put a changed name, code or input in the draft; a draft equal to the saved file goes away */
function edit(i,p){mut(()=>{const s=F[i]&&!F[i].x?F[i]:null,d=Object.assign({n:'',c:'',i:'',t:s?s.t:0},s?{n:s.n,c:s.c,i:s.i||''}:{},DR[i]||{},p);if(s&&d.n===s.n&&d.c===s.c&&d.i===(s.i||''))delete DR[i];else DR[i]=d})}
/* ---------- editor: Monaco with a keyboard and mouse, CodeMirror on touch screens ---------- */
let E=null,cur=null,quiet=false;const touch=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
const js=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const css=u=>new Promise((ok,no)=>{const s=document.createElement('link');s.rel='stylesheet';s.href=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function monacoEd(){await js('vs/loader.js');require.config({paths:{vs:new URL('vs',location.href).href}});await new Promise((ok,no)=>require(['vs/editor/editor.main'],ok,no));
 monaco.editor.defineTheme('pad',{base:'vs-dark',inherit:true,rules:[{token:'string.sql',foreground:'CE9178'}],colors:{'editor.background':'#1b1f27','editor.lineHighlightBackground':'#242a35','editorGutter.background':'#1b1f27','minimap.background':'#1b1f27'}});
 const h=document.createElement('div');h.className='mo';$('ed').appendChild(h);
 const e=monaco.editor.create(h,{theme:'pad',automaticLayout:true,fontSize:15,lineHeight:23,fontFamily:getComputedStyle(document.documentElement).getPropertyValue('--mono'),minimap:{enabled:innerWidth>1100},scrollBeyondLastLine:false,tabSize:4,bracketPairColorization:{enabled:true},padding:{top:6},fixedOverflowWidgets:true,model:null});
 const M={},V={};let decor=null;
 e.onDidChangeModelContent(()=>{if(!quiet)typed()});e.onDidChangeCursorPosition(p=>pos(p.position.lineNumber,p.position.column));
 return{show(i,text,k){if(cur&&M[cur])V[cur]=e.saveViewState();let m=M[i];if(!m)m=M[i]=monaco.editor.createModel(text,LANG[k].mo);else if(m.getValue()!==text)m.setValue(text);m.updateOptions({tabSize:'js html css json'.includes(k)?2:4});monaco.editor.setModelLanguage(m,LANG[k].mo);if(e.getModel()!==m){e.setModel(m);if(V[i])e.restoreViewState(V[i])}},
  val:()=>e.getValue(),drop(i){if(M[i]){M[i].dispose();delete M[i];delete V[i]}},focus:()=>e.focus(),put(t){e.executeEdits('pad',[{range:e.getModel().getFullModelRange(),text:t}])},
  marks(a){if(e.getModel())monaco.editor.setModelMarkers(e.getModel(),'pad',a.map(x=>({severity:8,message:x.m,startLineNumber:x.l,startColumn:x.c||1,endLineNumber:x.l,endColumn:x.c?x.c+1:999})));},
  go(l,c){e.setPosition({lineNumber:l,column:c||1});e.revealLineInCenterIfOutsideViewport(l);e.focus()},fit(){}}}
async function touchEd(){await Promise.all([css('../lab/cm.min.css'),js('../lab/cm.min.js')]);await js('lib/cm-modes.js');
 const e=CodeMirror($('ed'),{lineNumbers:true,lineWrapping:true,indentUnit:4,autoCloseBrackets:true,matchBrackets:true,styleActiveLine:true,inputStyle:'contenteditable'});const M={};let mk=[];
 e.on('change',()=>{if(!quiet)typed()});e.on('cursorActivity',()=>{const c=e.getCursor();pos(c.line+1,c.ch+1)});
 return{show(i,text,k){const m=M[i]||(M[i]=CodeMirror.Doc(text,LANG[k].cm));if(e.getDoc()!==m)e.swapDoc(m);if(e.getValue()!==text)e.setValue(text);e.setOption('mode',LANG[k].cm);const u='js html css json'.includes(k)?2:4;e.setOption('indentUnit',u);mk=[];setTimeout(()=>e.refresh(),0)},
  val:()=>e.getValue(),drop(i){delete M[i]},focus:()=>e.focus(),put(t){e.setValue(t)},marks(a){mk.forEach(l=>e.removeLineClass(l,'background','errl'));mk=a.map(x=>{const l=Math.min(x.l-1,e.lastLine());e.addLineClass(l,'background','errl');return l})},
  go(l,c){e.focus();e.setCursor(l-1,(c||1)-1);e.scrollIntoView(null,80)},fit(){e.refresh()}}}
const pos=(l,c)=>{$('pos').textContent='Line '+l+', column '+c};
function typed(){edit(cur,{c:E.val()});if(ERRS.length){ERRS=[];E.marks([])}paint()}
/* ---------- screen ---------- */
const PEN='<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',BIN='<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>',DWN='<svg viewBox="0 0 24 24"><path d="M12 5v11M7.5 11.5 12 16l4.5-4.5M5 20h14"/></svg>';
let sig='';
function paint(){U.open=U.open.filter(live);const s=JSON.stringify([ids().map(i=>[i,name(i),dirty(i)]),U.open,cur]);
 if(s!==sig){sig=s;$('list').innerHTML=ids().map(i=>'<li data-i="'+i+'" class="'+(i===cur?'on ':'')+(dirty(i)?'dirty':'')+'"><button class="n" title="'+esc(name(i))+'">'+esc(name(i))+'</button><button class="m" data-a="ren" title="Rename" aria-label="Rename '+esc(name(i))+'">'+PEN+'</button><button class="m" data-a="dl" title="Download" aria-label="Download '+esc(name(i))+'">'+DWN+'</button><button class="m" data-a="del" title="Delete" aria-label="Delete '+esc(name(i))+'">'+BIN+'</button></li>').join('');
  $('tabs').innerHTML=U.open.map(i=>'<div class="tab'+(i===cur?' on':'')+(dirty(i)?' dirty':'')+'" data-i="'+i+'"><button class="n" role="tab" aria-selected="'+(i===cur)+'">'+esc(name(i))+'</button><button class="c" title="Close tab" aria-label="Close '+esc(name(i))+'"></button></div>').join('');
  const o=document.querySelector('.tab.on');if(o)o.scrollIntoView({block:'nearest',inline:'nearest'})}
 const d=dirty(cur),k=kind(name(cur));$('bSave').classList.toggle('dirty',d);$('lang').value=k;
 $('state').textContent=d?'Not saved yet':F[cur]?'Saved '+when(F[cur].t):'';
 $('bRun').disabled=false;const L=LANG[k],empty=E&&!E.val();$('hint').hidden=!empty;
 if(empty&&$('hint').dataset.k!==k){$('hint').dataset.k=k;$('hint').innerHTML='Write your '+(L.n)+' here.'+(L.start?'<br><button>Add starter code</button>':'')}}
const when=t=>{const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString([],{day:'numeric',month:'short'})};
function show(i,focus){if(!live(i))return;quiet=true;const k=kind(name(i));E.show(i,get(i).c||'',k);if(cur!==i){ERRS=[];E.marks([])}cur=i;U.cur=i;if(!U.open.includes(i))U.open.push(i);quiet=false;$('in').value=get(i).i||'';ui();paint();if(focus&&!touch)E.focus()}
function layout(){app.classList.toggle('files',U.files);app.classList.toggle('pan',U.pan);if(U.ph)document.documentElement.style.setProperty('--ph',U.ph+'%');$('bPan2').textContent=U.pan?'Hide output':'Show output';if(E)E.fit()}
function pane(p){U.pan=true;$('pan').dataset.p=p;document.querySelectorAll('.ph [data-p]').forEach(b=>{b.classList.toggle('on',b.dataset.p===p);b.setAttribute('aria-selected',b.dataset.p===p)});layout();ui()}
let tt=0;function toast(t,b,f){const e=$('toast');e.textContent=t;if(b){const x=document.createElement('button');x.textContent=b;x.onclick=()=>{e.hidden=true;f()};e.append(x)}e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,b?10000:5000)}
function ask(title,val,go,note){const d=$('dlg'),n=$('dn');d.querySelector('h2').textContent=title;d.querySelector('p').textContent=note||'';d.querySelector('.go').textContent=go;n.hidden=val===null;n.value=val||'';d.returnValue='no';d.showModal();if(val!==null){n.focus();const p=val.lastIndexOf('.');n.setSelectionRange(0,p>0?p:val.length)}
 return new Promise(ok=>d.addEventListener('close',()=>ok(d.returnValue==='ok'?(val===null?true:n.value.trim().replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').slice(0,80)):null),{once:true}))}
$('dn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('dlg').close('ok')}});
/* ---------- files ---------- */
function add(n,c){const i=nid();n=free(n);mut(()=>{DR[i]={n,c:c||'',i:'',t:0}});return i}
async function create(){const k=kind(name(cur)),n=await ask('New file',free(LANG[k].file),'Create','The ending sets the language: .cs  .py  .java  .cpp  .go  .js  .sql  .html');if(!n)return;show(add(ext(n)?n:n+'.'+k),true);small()}
async function rename(i){const n=await ask('Rename file',name(i),'Rename');if(!n||n===name(i))return;setName(i,ext(n)?n:n+'.'+(ext(name(i))||'txt'))}
/* a new name of a saved file is saved at once, without touching unsaved code */
function setName(i,n){n=free(n,i);mut(()=>{const s=F[i];if(s&&!s.x){s.n=n;s.t=Date.now();if(DR[i]){DR[i].n=n;DR[i].t=s.t}}else if(DR[i])DR[i].n=n});if(i===cur)show(i);paint();CS.later()}
async function remove(i){const n=name(i);if(!await ask('Delete '+n+'?',null,'Delete','It is removed from all your devices.'))return;const f=F[i],d=DR[i];
 mut(()=>{delete DR[i];if(F[i])F[i]={x:1,t:Date.now()}});gone(i);CS.later();
 toast('Deleted '+n,'Undo',()=>{mut(()=>{if(f)F[i]=Object.assign({},f,{t:Date.now()});if(d)DR[i]=Object.assign({},d,f?{t:F[i].t}:{})});show(i,true);CS.later()})}
function gone(i){const at=U.open.indexOf(i);U.open=U.open.filter(x=>x!==i);if(cur===i){const nx=U.open[Math.max(0,at-1)]||ids().find(x=>x!==i)||(live(i)?i:add('Program.cs'));show(nx);if(nx===i)return}E.drop(i);paint();ui()}
function closeTab(i){/* an empty file that was never saved just goes; anything else stays in the list */
 if(!F[i]&&DR[i]&&!DR[i].c&&ids().length>1)mut(()=>{delete DR[i]});gone(i)}
function down(i){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([get(i).c||''],{type:'text/plain'}));a.href=u;a.download=name(i);a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}
function save(){if(!cur)return;const i=cur;if(dirty(i)){if(!mut(()=>{const d=DR[i];if(!d)return;F[i]={n:d.n,c:d.c,i:d.i||'',t:Math.max(Date.now(),((F[i]||{}).t||0)+1)};delete DR[i]}))return}paint();if(CS.on())CS.now();else{foot();toast('Saved in this browser.')}}
$('pick').onchange=async e=>{let l=null;for(const f of e.target.files){if(f.size>500000){toast(f.name+' is too big. The limit is 500 KB.');continue}const t=await f.text();if(t.includes('\0')){toast(f.name+' is not a text file.');continue}l=add(f.name,t.replace(/\r\n?/g,'\n'))}e.target.value='';if(l){show(l,true);small()}};
const small=()=>{if(innerWidth<=700&&U.files){U.files=false;layout();ui()}};
/* ---------- sync: one file in the private repo, newer save wins, nothing is thrown away ---------- */
const CS=(()=>{const FILE='gyan-pad.json';let X=J(KB,{b:{}}),sha=null,busy=null,again=false,timer=0,last=0,note='';
 const cfg=()=>{try{const c=JSON.parse(localStorage.getItem('gs-sync')||'null');return c&&c.token?c:null}catch(e){return null}};
 const enc=x=>{const b=new TextEncoder().encode(x);let r='';for(let i=0;i<b.length;i+=8192)r+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(r)},dec=x=>new TextDecoder().decode(Uint8Array.from(atob(x.replace(/\s/g,'')),c=>c.charCodeAt(0)));
 const api=(c,body)=>fetch('https://api.github.com/repos/'+(c.repo||'latestnews6769/6769261226-d')+'/contents/'+FILE+(body?'':'?t='+Date.now()),{method:body?'PUT':'GET',cache:'no-store',headers:{'Authorization':'Bearer '+c.token,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},body});
 const bad=r=>Error(r.status===401||r.status===403?'the sync key was not accepted':'GitHub error '+r.status);
 const dev=(n,w)=>{const m=/^(.*?)(\.[^.]*)?$/.exec(n);return free(m[1]+' ('+w+')'+(m[2]||''))};
 function merge(R){const ch=[];let kept='';mut(()=>{for(const i in R){const r=R[i],m=F[i],b=X.b[i]||0;if(!r||typeof r.t!=='number')continue;
   if(m&&m.t===r.t)continue;
   if(m&&!m.x&&!r.x&&m.c!==r.c&&m.t>b&&r.t>b){const o=m.t<r.t?m:r,k=nid();F[k]={n:dev(o.n,'other copy'),c:o.c,i:o.i||'',t:Date.now()};kept=F[k].n}
   if(!m||r.t>m.t){if(DR[i]&&!r.x&&DR[i].c!==r.c&&(!m||m.c!==r.c)){const k=nid();DR[k]={n:dev(DR[i].n,'unsaved here'),c:DR[i].c,i:DR[i].i,t:0};delete DR[i];kept=DR[k].n}
     else if(DR[i]&&!r.x){if(DR[i].c===r.c)delete DR[i];else DR[i].t=r.t}
     else if(DR[i]&&r.x)DR[i].t=0;
     F[i]=r;ch.push(i)}}});
  if(kept)toast('This file was changed on two devices. Both are kept: see “'+kept+'”.');return ch}
 async function run(){const c=cfg();if(!c)return;try{for(let n=0;n<4;n++){const r=await api(c);let R={};if(r.status===404)sha=null;else{if(!r.ok)throw bad(r);const j=await r.json();sha=j.sha;R=(j.content?JSON.parse(dec(j.content)):await(await fetch(j.download_url,{cache:'no-store'})).json()).f||{}}
    const ch=merge(R);if(ch.length)fresh();
    const out={};for(const i in F)out[i]=F[i];
    if(Object.keys(out).some(i=>!R[i]||R[i].t!==out[i].t)){const w=await api(c,JSON.stringify({message:'code pad '+new Date().toISOString(),content:enc(JSON.stringify({v:1,f:out})),...(sha?{sha}:{})}));if(w.status===409||w.status===422)continue;if(!w.ok)throw bad(w)}
    X.b={};for(const i in out)X.b[i]=out[i].t;try{localStorage.setItem(KB,JSON.stringify(X))}catch(e){}last=Date.now();note='ok';return}throw Error('busy, trying again soon')}
  catch(e){note=e.message==='Failed to fetch'?'no internet':e.message}}
 const now=()=>{clearTimeout(timer);timer=0;if(!cfg()){foot();return Promise.resolve()}if(busy){again=true;return busy}$('sync').textContent='Saving to your devices…';busy=run().finally(()=>{busy=null;foot();if(again){again=false;now()}});return busy};
 const later=()=>{if(!cfg()){foot();return}clearTimeout(timer);timer=setTimeout(now,1500)};
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'?Date.now()-last>30000:timer)now()});
 addEventListener('online',()=>{if(note!=='ok')now()});setInterval(()=>{if(cfg()&&note&&note!=='ok'&&document.visibilityState==='visible')now()},60000);
 return{now,later,on:()=>!!cfg(),bad:()=>!!cfg()&&note&&note!=='ok',text:()=>!cfg()?'Saved in this browser only. <a href="../../learn/" target="_blank">Turn on sync</a> for all devices':note==='ok'?'Saved files are on all your devices':note?'Saved in this browser, not on other devices yet: '+esc(note):''}})();
function foot(){$('sync').innerHTML=CS.text();$('sync').classList.toggle('bad',!!CS.bad())}
/* storage changed by a sync or another tab */
function fresh(){if(!E)return;if(!live(cur)){const i=cur;U.open=U.open.filter(live);cur=null;show(U.open[0]||ids()[0]||add('Program.cs'));E.drop(i)}else if((get(cur).c||'')!==E.val())show(cur);paint()}
addEventListener('storage',e=>{if(e.key===K||e.key===KD){read();fresh()}});
/* ---------- run ---------- */
let ERRS=[],job=null;const out=$('out');
const say=h=>{out.innerHTML=h;out.scrollTop=0};
const text=a=>(a||[]).map(x=>x.text).join('\n').replace(/\x1b\[[0-9;]*[A-Za-z]/g,'');
function stop(){if(job){job.stop();job=null}}
function running(v){const b=$('bRun');b.classList.toggle('stop',v);b.querySelector('span').textContent=v?'Stop':'Run'}
async function run(){if(job){job.why='stop';stop();return}const i=cur,k=kind(name(i)),L=LANG[k],code=E.val();
 if(!code.trim()){pane('out');say('<span class="d">There is no code to run yet.</span>');return}
 if(k==='html')return web(code);
 if(k==='css'||!L.ce&&k!=='js'&&k!=='sql'){pane('out');say('<span class="d">'+L.n+' files do not run.'+(k==='css'?' Link this file from an HTML file and run that.':'')+'</span>');return}
 pane('out');say('<span class="d">Running…</span>');ERRS=[];E.marks([]);running(true);const me=job={stop(){},why:''},t0=performance.now();let h;
 try{h=k==='js'?await runJs(code,me):k==='sql'?await runSql(code,me):await runCe(L,code,me,i)}catch(e){h=me.why==='stop'?'<span class="d">Stopped.</span>':me.why==='time'?'<span class="e">Stopped: no answer after 60 seconds.</span>':'<span class="e">Could not reach the online compiler.</span> <span class="d">Check your internet and press Run again. Your code is safe.</span>'}
 if(job===me)job=null;if(!job)running(false);if(cur!==i)h='<span class="d">'+esc(name(i))+'</span>\n'+h;say(h+(me.ok?'\n<span class="d">Finished in '+((performance.now()-t0)/1000).toFixed(1)+' s</span>':''));if(cur===i&&ERRS.length)E.marks(ERRS)}
async function runCe(L,code,me,i){const A=new AbortController();me.stop=()=>A.abort();const tm=setTimeout(()=>{me.why='time';A.abort()},60000);
 try{const files=L.with?ids().filter(x=>x!==i&&L.with.test(name(x))).map(x=>({filename:name(x),contents:get(x).c||''})):[];
  const q=JSON.stringify({source:(L.wrap?L.wrap(code):code)+'\n',lang:L.ce,files,allowStoreCodeDebug:false,options:{userArguments:L.args||'',executeParameters:{args:[],stdin:$('in').value?$('in').value.replace(/\n?$/,'\n'):''},compilerOptions:{executorRequest:true},filters:{execute:true},tools:[],libraries:[]}});
  let r;for(let n=0;n<2;n++){r=await fetch('https://godbolt.org/api/compiler/'+L.id+'/compile',{method:'POST',signal:A.signal,headers:{'Content-Type':'application/json',Accept:'application/json'},body:q});if(r.ok||r.status<500&&r.status!==429)break;await new Promise(f=>setTimeout(f,2000))}
  if(!r.ok)return '<span class="e">The online compiler answered with error '+r.status+'.</span> <span class="d">Please try again in a minute.</span>';
  const j=await r.json(),B=j.buildResult||{},max=code.split('\n').length;
  const find=t=>{const seen={};for(const x of t.matchAll(/(?:Program\.cs\((\d+),(\d+)[^)]*\): error (.+))|(?:(?:<source>|example\.\w+|main\.\w+|output\.\w+):(\d+)(?::(\d+))?: (?:fatal )?(?:error: )?(?!warning|note)(.+))|(?:File "[^"]*(?:example\.py|output\.\w+)", line (\d+))/g)){const l=+(x[1]||x[4]||x[7]),c=+(x[2]||x[5]||0),m=(x[3]||x[6]||t.trim().split('\n').pop()||'').replace(/\s*\[\/[^\]]*\]$/,'').trim();if(l&&l<=max&&!seen[l+m]){seen[l+m]=1;ERRS.push({l,c,m})}}};
  const links=()=>ERRS.slice(0,20).map((e,n)=>'<button data-e="'+n+'">Line '+e.l+': '+esc(e.m)+'</button>').join('');
  if(j.didExecute===false||B.code&&B.code!==0){const t=[text(B.stdout),text(B.stderr),text(j.stdout),text(j.stderr)].filter(Boolean).join('\n');find(t);return '<span class="e">Your code did not compile.</span>\n'+(ERRS.length?links():esc(t.trim()||'The compiler gave no details.'))}
  const o=text(j.stdout),er=text(j.stderr).trim();if(er)find(er);
  let h=o?esc(o):er?'':'<span class="d">The program printed nothing.</span>';if(er)h+=(o?'\n':'')+(ERRS.length?links():'')+'<span class="e">'+esc(er)+'</span>';
  if(j.timedOut)h+='\n<span class="e">Stopped: the program ran too long.</span>';else if(j.code)h+='\n<span class="e">Ended with exit code '+j.code+'</span>';else me.ok=true;
  if(er&&/EOFError|NullReference|NoSuchElement/.test(er)&&!$('in').value)h+='\n<span class="d">If your program asks for input, type it in the Input tab first.</span>';return h}finally{clearTimeout(tm)}}
/* JavaScript runs in a worker inside a sandboxed frame: it cannot see this page, the saved files or the sync key */
const SAND=(code,input)=>'<script>const src='+JSON.stringify(code).replace(/</g,'\\u003c')+',inp='+JSON.stringify(input).replace(/</g,'\\u003c')+';'+`
const pre="const __f=(v,d=0)=>{if(typeof v==='string')return d?JSON.stringify(v):v;if(typeof v==='bigint')return v+'n';if(typeof v==='function')return '[Function '+(v.name||'')+']';if(v instanceof Error)return v.stack||String(v);if(v===null||typeof v!=='object')return String(v);if(d>4)return '…';if(Array.isArray(v))return '['+v.map(x=>__f(x,d+1)).join(', ')+']';if(v instanceof Map)return 'Map('+v.size+') {'+[...v].map(([a,b])=>__f(a,d+1)+' => '+__f(b,d+1)).join(', ')+'}';if(v instanceof Set)return 'Set('+v.size+') {'+[...v].map(x=>__f(x,d+1)).join(', ')+'}';if(v instanceof Date||v instanceof RegExp)return String(v);const n=v.constructor&&v.constructor.name;return (n&&n!=='Object'?n+' ':'')+'{ '+Object.entries(v).map(([k,x])=>k+': '+__f(x,d+1)).join(', ')+' }'};const __s=(k,a)=>postMessage({k,t:a.map(x=>__f(x)).join(' ')});for(const m of ['log','info','debug','dir','table'])console[m]=(...a)=>__s('o',a);for(const m of ['error','warn'])console[m]=(...a)=>__s('e',a);const __in="+JSON.stringify(inp.split('\\n'))+";self.prompt=self.readline=()=>__in.length?__in.shift():null;self.alert=(...a)=>__s('o',a);let __p=0;const __st=setTimeout,__ct=clearTimeout,__si=setInterval,__ci=clearInterval,__t=new Set;self.setTimeout=(f,ms,...a)=>{const i=__st(()=>{__t.delete(i);f(...a)},ms);__t.add(i);return i};self.clearTimeout=i=>{__t.delete(i);__ct(i)};self.setInterval=(f,ms,...a)=>{const i=__si(f,ms,...a);__t.add(i);return i};self.clearInterval=i=>{__t.delete(i);__ci(i)};const __fe=self.fetch;self.fetch=(...a)=>{__p++;return __fe(...a).finally(()=>__p--)};const __x=e=>{const m=/blob:[^\\\\s)]*:(\\\\d+):(\\\\d+)/.exec(e&&e.stack||'');postMessage({k:'x',t:e instanceof Error?e.name+': '+e.message:'Uncaught '+__f(e),l:m?+m[1]-1:0,c:m?+m[2]:0})};self.addEventListener('unhandledrejection',e=>__x(e.reason));self.addEventListener('error',e=>{if(e.error){e.preventDefault();__x(e.error)}});let __q=0;__si(()=>{__q=__p||__t.size?0:__q+1;if(__q===2)postMessage({k:'end'})},60);(async()=>{";
const w=new Worker(URL.createObjectURL(new Blob([pre+"\\n"+src+"\\n})().catch(__x)"],{type:'text/javascript'})));
w.onmessage=e=>parent.postMessage(e.data,'*');w.onerror=e=>{e.preventDefault();parent.postMessage({k:'x',t:e.message,l:e.lineno-1,c:e.colno},'*')};<\/script>`;
function runJs(code,me){return new Promise(ok=>{const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.style.display='none';let h='',n=0;const done=x=>{clearTimeout(tm);removeEventListener('message',on);f.remove();ok((h||(x?'':'<span class="d">The program printed nothing. Use console.log to print.</span>'))+(x||''))};
 const on=e=>{if(e.source!==f.contentWindow)return;const d=e.data;if(d.k==='end'){me.ok=true;done();return}if(d.k==='x'){if(d.l>0)ERRS.push({l:d.l,c:d.c,m:d.t});done(d.l>0?'<button data-e="0">Line '+d.l+': '+esc(d.t)+'</button>':'<span class="e">'+esc(d.t)+'</span>');return}
  if(++n>5000){done('<span class="e">Stopped: more than 5,000 lines of output.</span>');return}h+=d.k==='e'?'<span class="e">'+esc(d.t)+'</span>\n':esc(d.t)+'\n';if(n%200===0||n<20)say(h)};
 addEventListener('message',on);const tm=setTimeout(()=>done('<span class="e">Stopped after 20 seconds.</span>'),20000);me.stop=()=>done('<span class="d">Stopped.</span>');f.srcdoc=SAND(code,$('in').value);document.body.append(f)})}
/* SQL: SQLite in a worker, a new empty database on every run */
function runSql(code,me){return new Promise((ok,no)=>{const w=new Worker('lib/worker.sql-wasm.js');const end=h=>{clearTimeout(tm);w.terminate();ok(h)};const tm=setTimeout(()=>end('<span class="e">Stopped after 20 seconds.</span>'),20000);me.stop=()=>end('<span class="d">Stopped.</span>');w.onerror=()=>end('<span class="e">The database could not load. Check your internet and try again.</span>');
 w.onmessage=e=>{const d=e.data;if(d.id===1){w.postMessage({id:2,action:'exec',sql:code});return}if(d.error){end('<span class="e">'+esc(d.error)+'</span>');return}if(d.id===2){me.ok=true;const R=d.results||[];end(R.length?R.map(r=>'<table><tr>'+r.columns.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr>'+r.values.slice(0,500).map(v=>'<tr>'+v.map(x=>'<td>'+(x===null?'<span class="d">NULL</span>':esc(x))+'</td>').join('')+'</tr>').join('')+'</table>'+(r.values.length>500?'<span class="d">First 500 of '+r.values.length+' rows</span>\n':'')).join(''):'<span class="d">Done. Add a SELECT to see rows.</span>')}};
 w.postMessage({id:1,action:'open'})})}
/* HTML: a preview that can use your saved .css and .js files by name */
let webOn=null;function web(code){const by=n=>{const i=ids().find(x=>name(x)===n.replace(/^\.\//,''));return i?get(i).c||'':null};
 code=code.replace(/<link\b[^>]*href=["']([^"']+\.css)["'][^>]*>/gi,(m,n)=>{const c=by(n);return c===null?m:'<style>'+c.replace(/<\/style/gi,'<\\/style')+'</style>'}).replace(/<script\b([^>]*)src=["']([^"']+\.js)["']([^>]*)>\s*<\/script>/gi,(m,a,n,b)=>{const c=by(n);return c===null?m:'<script'+a+b+'>'+c.replace(/<\/script/gi,'<\\/script')+'</'+'script>'});
 const spy='<script>(()=>{const s=(k,a)=>parent.postMessage({k,t:a.map(x=>{try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(" ")},"*");for(const m of ["log","info","warn","error"]){const o=console[m];console[m]=(...a)=>{s(m==="log"||m==="info"?"o":"e",a);o.apply(console,a)}}addEventListener("error",e=>s("e",[e.message]))})()</'+'script>';
 const f=document.createElement('iframe');f.title='Preview';f.setAttribute('sandbox','allow-scripts allow-forms allow-modals');f.srcdoc=/<head[^>]*>/i.test(code)?code.replace(/<head[^>]*>/i,m=>m+spy):/<!doctype[^>]*>/i.test(code)?code.replace(/<!doctype[^>]*>/i,m=>m+spy):spy+code;
 $('web').replaceChildren(f);say('');if(webOn)removeEventListener('message',webOn);let n=0;webOn=e=>{if(e.source!==f.contentWindow||++n>2000)return;out.insertAdjacentHTML('beforeend',(e.data.k==='e'?'<span class="e">'+esc(e.data.t)+'</span>':esc(e.data.t))+'\n')};addEventListener('message',webOn);
 if(!U.pan||U.ph<30){U.ph=50}pane('web')}
/* ---------- events ---------- */
$('lang').innerHTML=Object.entries(LANG).map(([k,l])=>'<option value="'+k+'">'+l.n+'</option>').join('');
$('lang').onchange=e=>{const k=e.target.value,n=name(cur),d=Object.values(LANG).some(l=>n===l.file);setName(cur,d?LANG[k].file:n.replace(/\.[^.]*$/,'')+'.'+k);if(!touch)E.focus()};
$('bRun').onclick=run;$('bSave').onclick=save;$('bNew').onclick=create;$('bOpen').onclick=()=>$('pick').click();
$('bSide').onclick=()=>{U.files=!U.files;layout();ui()};$('veil').onclick=small;
$('bPan').onclick=$('bPan2').onclick=()=>{if(U.pan){U.pan=false;layout();ui()}else pane($('pan').dataset.p||'out')};$('bClr').onclick=()=>{say('');$('web').replaceChildren()};
document.querySelector('.ph').onclick=e=>{const b=e.target.closest('[data-p]');if(b)pane(b.dataset.p)};
$('hint').onclick=e=>{if(e.target.closest('button')){E.put(LANG[kind(name(cur))].start);E.focus()}};
$('in').oninput=e=>{edit(cur,{i:e.target.value});paint()};
out.onclick=e=>{const b=e.target.closest('[data-e]');if(b&&ERRS[b.dataset.e])E.go(ERRS[b.dataset.e].l,ERRS[b.dataset.e].c)};
$('list').onclick=e=>{const l=e.target.closest('li');if(!l)return;const a=(e.target.closest('[data-a]')||{dataset:{}}).dataset.a,i=l.dataset.i;if(a==='ren')rename(i);else if(a==='dl')down(i);else if(a==='del')remove(i);else{show(i,true);small()}};
$('tabs').onclick=e=>{const t=e.target.closest('.tab');if(!t)return;if(e.target.closest('.c'))closeTab(t.dataset.i);else show(t.dataset.i,true)};
$('tabs').onauxclick=e=>{const t=e.target.closest('.tab');if(t&&e.button===1){e.preventDefault();closeTab(t.dataset.i)}};
addEventListener('keydown',e=>{if($('dlg').open||!E)return;const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();let f=null;if(c&&k==='s')f=save;else if(c&&e.key==='Enter')f=run;else if(c&&k==='b')f=$('bSide').onclick;else if(c&&e.code==='Backquote')f=$('bPan').onclick;if(f){e.preventDefault();e.stopPropagation();f()}},true);
const g=$('grip');g.onpointerdown=e=>{e.preventDefault();g.setPointerCapture(e.pointerId);g.classList.add('on');const m=document.querySelector('main').getBoundingClientRect();g.onpointermove=v=>{U.ph=Math.round(Math.max(14,Math.min(80,(m.bottom-v.clientY)/m.height*100)));layout()};g.onpointerup=g.onpointercancel=()=>{g.onpointermove=null;g.classList.remove('on');ui()}};
if(panel){$('bX').onclick=()=>parent.PADCLOSE&&parent.PADCLOSE()}else{$('bX').hidden=true;$('bFull').hidden=true}
if(innerWidth<=900)U.files=false;$('pan').dataset.p='out';pane('out');U.pan=innerHeight>560&&innerWidth>700;layout();say('<span class="d">Press Run to see the output here.</span>');
(async()=>{try{E=await(touch?touchEd():monacoEd())}catch(e){try{E=await touchEd()}catch(x){$('ed').innerHTML='<p style="padding:20px">The editor could not load. Check your internet and open this page again.</p>';return}}
 /* a new device: get the saved files first, so no extra blank file is made */
 const p=CS.now();if(!ids().length&&CS.on())await Promise.race([p,new Promise(f=>setTimeout(f,5000))]);
 show(live(U.cur)?U.cur:ids()[0]||add('Program.cs'),true);window.PAD={ready:true};foot()})();
})();
