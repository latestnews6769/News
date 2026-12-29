/* Code practice: the guide on the left, a C# editor on the right. Programs and tasks: tech/lab/<article id>.json
   Code is compiled and run by Compiler Explorer (godbolt.org), so threads are real threads. */
(()=>{
const K='tg-code-v1';let S={c:{},done:{},in:{},w:0};try{S=Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const el=document.createElement('section');el.id='lab';el.hidden=true;el.setAttribute('aria-label','Code practice');
el.innerHTML='<div class="l-grip" title="Drag to resize"></div><div class="l-top"><button class="l-tab" data-m="g">Guide code</button><button class="l-tab" data-m="p">Practice</button><button class="l-tab" data-m="m">My code</button><button class="l-full" title="Full screen" aria-label="Full screen">⛶ Full screen</button><button class="l-x" title="Close" aria-label="Close code practice">✕</button></div><div class="l-pick"><select aria-label="Choose"></select><span class="l-cnt"></span></div><div class="l-desc"></div><div class="l-files"></div><div class="l-ed"></div><div class="l-bar"></div><div class="l-hint" hidden></div><label class="l-inp">Input<textarea spellcheck="false"></textarea></label><div class="l-outh"></div><div class="l-out" role="log" aria-live="polite"></div><div class="l-foot">Runs on .NET 10 at godbolt.org, a public service. Don’t paste passwords or company code.</div>';
document.body.appendChild(el);const $=s=>el.querySelector(s);
const cm=CodeMirror($('.l-ed'),{mode:'text/x-csharp',lineNumbers:true,lineWrapping:true,indentUnit:4,tabSize:4,autoCloseBrackets:true,matchBrackets:true,styleActiveLine:true,
 extraKeys:{'Ctrl-Enter':()=>run(),'Cmd-Enter':()=>run(),'Ctrl-/':'toggleComment','Cmd-/':'toggleComment',Tab:c=>c.somethingSelected()?c.indentSelection('add'):c.replaceSelection('    ')}});
const MY='class Program\n{\n    static void Main()\n    {\n        // Console.ReadLine() reads the Input box, one line at a time\n        string name = Console.ReadLine() ?? "friend";\n        int count = int.Parse(Console.ReadLine() ?? "2");\n\n        for (int i = 1; i <= count; i++)\n            Console.WriteLine($"{i}. Hello {name}");\n    }\n\n    // write your code here\n}';
let A=null,D=null,mode='g',item=null,file='code',outTab='out',last={},busy=null,mark=[];
const pick={g:'L1',p:'P1',m:'M'};
const same=(o,t)=>{const N=x=>x.replace(/\r/g,'').split('\n').map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean),f=x=>{let a=N(x);if(t.cmp>=2)a=a.map(l=>l.replace(/\d+([.,]\d+)*/g,'#'));if(t.cmp>=1)a=a.sort();return a.join('\n')};return f(o)===f(t.want)};
const bare=c=>c.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'');
/* writing: the code fills the panel. Run (or the Show button) brings up the output and the input; typing hides them again, unless opened by hand */
let shown=false,pinned=false;
function panel(v,pin){shown=v;pinned=!!pin;el.classList.toggle('showout',v);const b=$('[data-a=io]');if(b){b.textContent=(v?'Hide ':'Show ')+(mode==='m'?'input and output':'output');b.setAttribute('aria-expanded',v)}cm.refresh();cm.scrollIntoView(null,40)}
/* full screen: the whole screen where the browser allows it, otherwise the whole window */
function full(v){el.classList.toggle('full',v);const b=$('.l-full');b.textContent=v?'⛶ Exit full screen':'⛶ Full screen';b.title=b.textContent.slice(2);b.setAttribute('aria-label',b.title);
 if(v&&el.requestFullscreen)el.requestFullscreen().catch(()=>{});else if(!v&&document.fullscreenElement===el)document.exitFullscreen().catch(()=>{});setTimeout(()=>cm.refresh(),60)}
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement!==el&&el.classList.contains('full'))full(false);cm.refresh()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&el.classList.contains('full')&&!document.fullscreenElement)full(false)},true);
const key=f=>A+':'+item.id+(f==='main'?':main':'');
const orig=f=>mode==='g'?item.code:mode==='m'?(D.my||MY):f==='main'?item.main:f==='sol'?item.sol:item.start;
const text=f=>f==='sol'?item.sol:(S.c[key(f)]??orig(f));
const clear=()=>{mark.forEach(l=>cm.removeLineClass(l,'background','errl'));mark=[]};
let setting=false;const load=()=>{clear();setting=true;cm.setValue(text(file));cm.clearHistory();cm.setOption('readOnly',file==='sol');setting=false;cm.refresh()};
cm.on('change',()=>{if(setting||file==='sol')return;clear();if(shown&&!pinned)panel(false);const v=cm.getValue();if(v===orig(file))delete S.c[key(file)];else S.c[key(file)]=v;save()});
function show(){if(mode==='g'&&!D.programs.length||mode==='p'&&!D.tasks.length)mode='m';item=mode==='g'?D.programs.find(p=>p.id===pick.g)||D.programs[0]:mode==='p'?D.tasks.find(t=>t.id===pick.p)||D.tasks[0]:{id:'M'};file='code';outTab='out';
 el.querySelectorAll('.l-tab').forEach(b=>{b.classList.toggle('on',b.dataset.m===mode);b.setAttribute('aria-pressed',b.dataset.m===mode);b.hidden=b.dataset.m==='g'&&!D.programs.length||b.dataset.m==='p'&&!D.tasks.length});
 $('.l-pick').style.display=mode==='m'?'none':'';
 $('select').innerHTML=mode==='g'?D.programs.map(p=>'<option value="'+p.id+'">'+(p.id[0]==='G'?'':p.id+' · ')+esc(p.title)+'</option>').join(''):mode==='p'?D.tasks.map((t,i)=>'<option value="'+t.id+'">'+(S.done[A+':'+t.id]?'✓ ':'')+(i+1)+'. '+esc(t.title)+(t.want!=null&&!t.at?'':t.lesson?' ('+(t.at||t.lesson)+')':'')+'</option>').join(''):'';
 $('select').value=item.id;$('.l-cnt').textContent=mode==='p'?D.tasks.filter(t=>S.done[A+':'+t.id]).length+' of '+D.tasks.length+' solved':'';
 $('.l-desc').textContent=mode==='p'?item.desc:mode==='m'?'A blank program to try anything. Main is ready. It reads your input lines from Show input and output.':item.note||'';$('.l-desc').style.display=mode==='g'&&!item.note?'none':'';
 $('.l-inp').style.display=mode==='m'?'':'none';$('.l-inp textarea').value=S.in[A]??D.input??'Asha\n3';$('.l-hint').hidden=true;
 $('.l-bar').innerHTML='<button class="l-run" title="Ctrl + Enter">▶ Run</button>'+(mode==='p'?'<button data-a="hint">Hint</button>'+(item.free?'<button data-a="ok">'+(S.done[A+':'+item.id]?'Not solved':'Mark as solved')+'</button>':'<button data-a="sol">Solution</button>'):'')+'<button data-a="reset">Reset</button><button data-a="copy">Copy</button><button data-a="io"></button><small>Ctrl + Enter</small>';
 files();load();out();panel(false)}
function files(){$('.l-files').innerHTML=(mode==='p'?(item.want!=null?[['code','Your code']]:[['code','Your code'],['main','Main and inputs']]).concat(file==='sol'?[['sol','Solution']]:[]):[['code','Program.cs']]).map(f=>'<button data-f="'+f[0]+'" class="'+(f[0]===file?'on':'')+'">'+f[1]+'</button>').join('')}
function out(){const r=last[A+':'+item.id];$('.l-outh').innerHTML='<button data-o="out" class="'+(outTab==='out'?'on':'')+'">Output</button>'+(mode==='g'||item.want!=null?'<button data-o="exp" class="'+(outTab==='exp'?'on':'')+'">'+(mode==='g'?item.ro?'Expected output':'Output in the guide':'Expected output')+'</button>':'');
 $('.l-out').innerHTML=outTab==='exp'?esc(item.want!=null?item.want:item.out)+(item.want!=null?item.cmp>=1?'\n\n<span class="l-dim">'+(item.cmp>=2?'The order of the lines and the numbers can differ.':'The order of the lines can differ.')+'</span>':'':item.ro&&!item.var?'':'\n\n<span class="l-dim">Thread numbers and line order can differ.</span>'):r||'<span class="l-dim">Press Run to see the output here.</span>'}
const lines=LABX.lines;
function source(){const code=text('code');if(mode==='p'&&item.want!=null)return (D.usings||LABX.USE)+'#line 1 "Your code"\n'+code+'\n#line hidden\n// run '+Date.now();return (D.usings||LABX.USE)+'#line 1 "'+(mode==='p'?'Your code':'Program.cs')+'"\n'+code+(mode==='p'?'\n#line 1 "Main"\n'+text('main')+'\n#line hidden\n'+D.check:'')+'\n#line hidden\n// run '+Date.now()}
async function run(){if(busy||!D)return;const me=item,id=A+':'+item.id,m=mode,b=$('.l-run');busy=new AbortController();b.disabled=true;b.textContent='Running…';outTab='out';last[id]='<span class="l-dim">Compiling and running…</span>';clear();out();panel(true);
 const timer=setTimeout(()=>busy.abort(),60000);let h='',errs=[];
 try{const j=await LABX.post(source(),m==='m'?$('.l-inp textarea').value+'\n':me.stdin?me.stdin+'\n':'',busy.signal),B=j.buildResult||{};
  if(j.didExecute===false||(B.code&&B.code!==0)){const t=[lines(B.stdout),lines(B.stderr),lines(j.stdout),lines(j.stderr)].join('\n');const seen=new Set();
   for(const x of t.matchAll(/(Your code|Main|Program\.cs)\((\d+),(\d+)(?:,\d+,\d+)?\): error (CS\d+): ([^\n\[]+)/g)){const k=x[1]+x[2]+x[3]+x[4];if(seen.has(k))continue;seen.add(k);errs.push({f:x[1]==='Main'?'main':'code',n:x[1],l:+x[2],c:+x[3],t:x[5].trim()})}
   h='<span class="l-no">Your code did not compile.</span>\n'+(errs.length?errs.map((e,i)=>'<button class="l-er" data-e="'+i+'">'+(e.n==='Program.cs'?'':esc(e.n)+', ')+'line '+e.l+': '+esc(e.t)+'</button>').join(''):esc(t.trim()||'The compiler gave no details.'))}
  else{const o=lines(j.stdout),er=lines(j.stderr).trim();h=o?o.split('\n').map(l=>/^\[PASS\]/.test(l)?'<span class="l-ok">✓ '+esc(l.slice(7))+'</span>':/^\[FAIL\]/.test(l)?'<span class="l-no">✗ '+esc(l.slice(7))+'</span>':esc(l)).join('\n'):'<span class="l-dim">The program printed nothing.</span>';
   if(er)h+='\n<span class="l-no">'+esc(er)+'</span>';if(j.timedOut)h+='\n<span class="l-no">Stopped: the program ran too long. Is a thread waiting forever?</span>';
   if(m==='p'&&me.want!=null){const ok=!er&&!j.timedOut&&!j.code&&same(o,me),miss=(me.need||[]).filter(w=>!bare(text('code')).includes(w));if(ok&&!miss.length){S.done[id]=S.done[id]||Date.now();save();h+='\n\n<span class="l-ok">✓ The output is right. Task solved.</span>'}else h+=ok?'\n\n<span class="l-dim">The output is right. Now finish the task: your code should use '+esc(miss.join(' and '))+'.</span>':'\n\n<span class="l-no">✗ Not the expected output yet.</span>\n<span class="l-dim">Expected:\n'+esc(me.want)+'</span>'+(me.free?'\n<span class="l-dim">If your answer is right and only looks a little different, press Mark as solved.</span>':'')}
   else if(m==='p'){const bad=/^\[FAIL\]/m.test(o)||er||j.timedOut||j.code;if(!bad&&/^\[PASS\]/m.test(o)){S.done[id]=S.done[id]||Date.now();save();h+='\n\n<span class="l-ok">All checks passed. Task solved.</span>'}else h+='\n\n<span class="l-dim">Not solved yet. Change your code and run it again.</span>'}
   else if(!er&&!j.timedOut)h+='\n\n<span class="l-dim">Finished'+(j.execTime?' in '+j.execTime+' ms':'')+'</span>'}
 }catch(e){h='<span class="l-no">'+(e.name==='AbortError'?'No answer after 60 seconds.':'Could not reach the online compiler.')+'</span> <span class="l-dim">Check your internet and press Run again. If it keeps failing, use Copy and run it in Visual Studio.</span>'}
 clearTimeout(timer);busy=null;last[id]=h;ERR[id]=errs;const rb=$('.l-run');if(rb){rb.disabled=false;rb.textContent='▶ Run'}
 if(item===me||(item.id===me.id&&mode===m)){out();if(m==='p'){$('.l-cnt').textContent=D.tasks.filter(t=>S.done[A+':'+t.id]).length+' of '+D.tasks.length+' solved';const op=$('select').selectedOptions[0];if(S.done[id]&&op&&op.text[0]!=='✓')op.text='✓ '+op.text}if(errs.length)goErr(errs[0],false)}}
const ERR={};
function goErr(e,focus){if(file!==e.f){file=e.f;files();load()}clear();ERR[A+':'+item.id].filter(x=>x.f===file).forEach(x=>{const l=Math.min(x.l-1,cm.lastLine());cm.addLineClass(l,'background','errl');mark.push(l)});cm.scrollIntoView({line:Math.min(e.l-1,cm.lastLine()),ch:0},60);if(focus){cm.focus();cm.setCursor(e.l-1,e.c-1)}}
el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(b.classList.contains('l-x'))close();else if(b.classList.contains('l-run'))run();else if(b.classList.contains('l-full')){full(!el.classList.contains('full'));cm.focus()}
 else if(d.a==='io')panel(!shown,!shown);
 else if(d.m){mode=d.m;show()}else if(d.f){file=d.f;files();load()}else if(d.o){outTab=d.o;out()}
 else if(d.e)goErr(ERR[A+':'+item.id][+d.e],true);
 else if(d.a==='hint'){const h=$('.l-hint');h.textContent=item.hint;h.hidden=!h.hidden;cm.refresh()}
 else if(d.a==='ok'){const k=A+':'+item.id;if(S.done[k])delete S.done[k];else S.done[k]=Date.now();save();show()}
 else if(d.a==='sol'){file='sol';files();load()}
 else if(d.a==='reset'){if(file==='sol')file='code';if(S.c[key(file)]!==undefined){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Lose my changes?';setTimeout(()=>{delete b.dataset.sure;b.textContent='Reset'},4000);return}delete b.dataset.sure;b.textContent='Reset';delete S.c[key(file)];save()}files();load()}
 else if(d.a==='copy'){const t=mode==='p'&&item.want==null&&file!=='sol'?text('code')+'\n\n'+text('main')+'\n\n'+D.check:cm.getValue();navigator.clipboard.writeText(t).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1500)},()=>{})}});
$('select').onchange=e=>{pick[mode]=e.target.value;show()};
$('.l-inp textarea').oninput=e=>{S.in[A]=e.target.value;save()};
el.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.defaultPrevented){e.preventDefault();run()}});
['keydown','keyup','mouseup'].forEach(n=>el.addEventListener(n,e=>e.stopPropagation()));
/* width */
const W=v=>{const w=innerWidth<800?innerWidth:Math.max(380,Math.min(innerWidth-400,v));document.documentElement.style.setProperty('--labw',w+'px');return w};
const g=$('.l-grip');g.onpointerdown=e=>{e.preventDefault();g.setPointerCapture(e.pointerId);g.classList.add('on');g.onpointermove=v=>{S.w=W(innerWidth-v.clientX)};g.onpointerup=g.onpointercancel=()=>{g.onpointermove=null;g.classList.remove('on');save();cm.refresh()}};
const fit=()=>{if(el.hidden)return;W(S.w||innerWidth*.48);cm.refresh()};addEventListener('resize',fit);
function hold(at,f){const y=at&&at.getBoundingClientRect().top;f();if(at)requestAnimationFrame(()=>scrollBy(0,at.getBoundingClientRect().top-y))}
function close(){if(el.classList.contains('full'))full(false);const at=[...document.querySelectorAll('.solo-on .runbox')].find(x=>x.getBoundingClientRect().top>60);hold(at,()=>{el.hidden=true;document.body.classList.remove('labon')});}
addEventListener('hashchange',()=>setTimeout(()=>{const a=document.querySelector('.solo-on');if(!el.hidden&&(!a||a.id!==A))close()},50));
window.LAB={open:async(id,what,at)=>{if(A!==id){D=await LABX.get(id).catch(()=>({programs:[],tasks:[]}));D.programs=D.programs||[];D.tasks=D.tasks||[];A=id;pick.g=(D.programs[0]||{}).id;pick.p=(D.tasks[0]||{}).id}
 hold(at,()=>{el.hidden=false;document.body.classList.add('labon');W(S.w||innerWidth*.48)});
 if(what){mode=what==='M'?'m':what[0]==='P'?'p':'g';if(mode!=='m')pick[mode]=what}show();cm.focus()}};
})();
