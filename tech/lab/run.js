/* Real code boxes in the guide, with Run on the box. Each .runbox holds the original picture, shown only if this file cannot load.
   The boxes live in a shadow root, so their text never moves saved highlights. */
(()=>{
const URL_='https://godbolt.org/api/compiler/dotnet100csharpcoreclr/compile';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lines=a=>(a||[]).map(x=>x.text).join('\n').replace(/\x1b\[[0-9;]*[A-Za-z]/g,'');
async function post(source,stdin,signal){const q=JSON.stringify({source,lang:'csharp',allowStoreCodeDebug:false,options:{userArguments:'',executeParameters:{args:[],stdin:stdin||''},compilerOptions:{executorRequest:true},filters:{execute:true},tools:[],libraries:[]}});
 let r;for(let n=0;n<2;n++){r=await fetch(URL_,{method:'POST',signal,headers:{'Content-Type':'application/json',Accept:'application/json'},body:q});if(r.ok||(r.status<500&&r.status!==429))break;await new Promise(f=>setTimeout(f,2000))}
 if(!r.ok)throw Error('status '+r.status);return r.json()}
const USE='global using System;global using System.Collections.Generic;global using System.IO;global using System.Linq;global using System.Net.Http;global using System.Threading;global using System.Threading.Tasks;\n';
const data={};const get=id=>data[id]||(data[id]=fetch('lab/'+id+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).catch(e=>{delete data[id];throw e}));
/* colours for C#, same as the guide's pictures */
const RE=/(\/\/[^\n]*)|(\$?@?"(?:[^"\\\n]|\\.)*")|\b(using|var|int|long|bool|string|object|void|static|class|public|private|return|new|if|else|for|foreach|in|while|do|try|catch|finally|throw|await|async|out|ref|const|is|lock|null|true|false|delegate|double|float|char|switch|break|continue|this)\b|\b(\d[\d_]*L?)\b|\b([A-Z]\w*)(?=\s*\()|\b([A-Z]\w*)\b/g;
const color=s=>{let o='',p=0;for(const m of s.matchAll(RE)){o+=esc(s.slice(p,m.index));const k=m[1]?'c':m[2]?'s':m[3]?'k':m[4]?'n':m[5]?'f':'t';o+='<i class="'+k+'">'+esc(m[0])+'</i>';p=m.index+m[0].length}return o+esc(s.slice(p))};
const CSS=`:host{display:block;margin:14px 0 20px;max-width:760px;font-family:Inter,system-ui,sans-serif}*{box-sizing:border-box}
.c,.o{border-radius:10px;overflow:hidden;background:#1e1e1e;color:#d4d4d4}.o{margin-top:10px;background:#0c0c0c}[hidden]{display:none!important}
.h{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#2d2d2d;padding:8px 10px 8px 16px;font-size:14px;font-weight:600;color:#cfcfcf}.h b{margin-right:auto;font-weight:600}.o .h{background:#262626;color:#8fd694;min-height:38px}
button{font:600 14px/1.2 Inter,system-ui,sans-serif;border-radius:8px;border:1.5px solid #6b6b6b;background:none;color:#fff;padding:9px 14px;cursor:pointer}button:hover{background:#3d3d3d}
.r{background:#1c8a57;border-color:#1c8a57;min-width:92px}.r:hover{background:#15704a}.r[disabled]{opacity:.7;cursor:progress}:focus-visible{outline:2px solid #ffe27a;outline-offset:1px}
pre{margin:0;padding:14px 16px;overflow-x:auto;font:15px/1.6 Consolas,"Cascadia Mono",Menlo,"DejaVu Sans Mono",monospace;tab-size:4}.o pre{white-space:pre-wrap;overflow-wrap:anywhere;color:#eee}
i{font-style:normal}.k{color:#6fb1e6}.s{color:#d9a084}.c i.c{background:none;color:#7fb36b}.n{color:#b5cea8}.f{color:#dcdcaa}.t{color:#4ec9b0}.x{color:#ff9d8f}.d{color:#a4a9b8}
@media print{button{display:none}}`;
function make(box,D){if(box.dataset.on)return;const p=D.programs.find(x=>x.id===box.dataset.prog);if(!p)return;box.dataset.on=1;
 const t=D.tasks.find(x=>x.lesson===p.id),h=document.createElement('div');const R=h.attachShadow({mode:'open'});
 R.innerHTML='<style>'+CSS+'</style><div class="c"><div class="h"><b>'+esc(p.name||'Program.cs')+'</b>'+(t?'<button class="p" title="'+esc(t.title)+'">Practice</button>':'')+'<button class="e">Edit</button><button class="r">▶ Run</button></div><pre tabindex="0">'+color(p.code)+'</pre></div><div class="o"'+(p.hid?' hidden':'')+'><div class="h"><b>'+(p.ro?'Output':'Output in the guide')+'</b></div><pre aria-live="polite">'+esc(p.out)+'</pre></div>';
 const q=s=>R.querySelector(s),out=q('.o pre'),lab=q('.o b'),b=q('.r');
 b.onclick=async()=>{b.disabled=true;b.textContent='Running…';q('.o').hidden=false;lab.textContent='Output';out.innerHTML='<span class="d">Compiling and running…</span>';const A=new AbortController(),k=setTimeout(()=>A.abort(),60000);
  try{const j=await post((D.usings||USE)+'#line 1 "Program.cs"\n'+p.code+'\n// run '+Date.now(),'',A.signal);const e=lines(j.stderr).trim();lab.textContent='Output · just now';
   out.innerHTML=esc(lines(j.stdout))+(e?'\n<span class="x">'+esc(e)+'</span>':'')+(j.timedOut?'\n<span class="x">Stopped: it ran too long.</span>':'')+(j.didExecute===false?'<span class="x">The online compiler could not run this. Try again.</span>':'')+(p.note?'\n\n<span class="d">'+esc(p.note)+'</span>':'')}
  catch(e){lab.textContent=p.ro?'Output':'Output in the guide';out.innerHTML=esc(p.out)+'\n\n<span class="x">Could not reach the online compiler. Check your internet and press Run again.</span>'}
  clearTimeout(k);b.disabled=false;b.textContent='▶ Run again'};
 const open=(w,x)=>{x.disabled=true;LABOPEN(box.dataset.for,w,box).finally(()=>x.disabled=false)};
 q('.e').onclick=e=>open(p.id,e.currentTarget);if(t)q('.p').onclick=e=>open(t.id,e.currentTarget);
 box.classList.add('live');box.appendChild(h);const A=box.closest('article');if(A)A.querySelectorAll('pre[data-rx="'+p.id+'"]').forEach(x=>x.style.display='none')}
const paint=()=>document.querySelectorAll('.solo-on .runbox:not([data-on]),#report>.pane.on>article:not(.cz) .runbox:not([data-on])').forEach(b=>get(b.dataset.for).then(D=>make(b,D)).catch(()=>{}));
window.LABX={USE,post,lines,get,paint};paint();addEventListener('hashchange',()=>setTimeout(paint,80));addEventListener('load',()=>setTimeout(paint,120));document.addEventListener('tg-lazy',()=>setTimeout(paint,60));
})();
