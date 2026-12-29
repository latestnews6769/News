"""pull programs out of the C# guides: every <pre class=code>, first alone, then joined with the next blocks (page breaks)"""
import json,re,html,sys
N='/tmp/cs/base/';s=open(N+'index.html',encoding='utf-8').read()
USE="global using System;global using System.Collections.Generic;global using System.IO;global using System.Linq;global using System.Net.Http;global using System.Threading;global using System.Threading.Tasks;\n"
PRE=re.compile(r'<pre class="code[^"]*">([\s\S]*?)</pre>')
def txt(h): return html.unescape(re.sub(r'<[^>]+>','',h)).replace('\u00a0',' ').rstrip()
NAME=re.compile(r'^\s*[\w.\- ]+\.(cs|csx|csproj|json|sql|xml|config|razor|xaml|txt|cshtml|yml|yaml|md)\s*(\n|$)',re.I)
def inline(t):
    """body of a guide that sits in the page itself: (before, body, after); its plain <pre> count as code"""
    i=t.index('<div class="body">')+18;e=t.rindex('</div>');return t[:i],t[i:e].replace('<pre>','<pre class="code">'),t[e:]
def topics():
    P=re.findall(r'<div class="pane[^"]*" data-pane="(cs\w|cv\d)">([\s\S]*?)(?=<div class="pane[^"]*" data-pane=)',s)
    for k,b in P:
        j=json.load(open(f'{N}g/{k}.json',encoding='utf-8'))
        for a in re.finditer(r'<article[^>]*id="([^"]+)"[^>]*>([\s\S]*?)</article>',b):
            if a[1]!='csa41' and a[1] not in j: j[a[1]]=inline(a[2])[1]
            if a[1] in j: yield k,a[1],re.sub(r'^[\d.]+\s*','',txt(re.search(r'<h2[\s\S]*?</h2>',a[2])[0]).strip()),j[a[1]]
def blocks(b):
    """[(start,end,text,label before,gap to previous block)]"""
    o=[];pe=0
    for m in PRE.finditer(b):
        gap=b[pe:m.start()];o.append(dict(s=m.start(),e=m.end(),t=txt(m[1]),gap=txt(gap).strip()));pe=m.end()
    return o
