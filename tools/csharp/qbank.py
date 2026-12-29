"""question banks (cp21-cp28): text, input, expected output -> tasks without a solution"""
import json,re,html
from ext import txt
HEAD=re.compile(r'(?:^|\n)[ \t]*(?:<[^>]+>)*\s*(?:Exercise (\d+(?:\.\d+)?)|Q(\d+(?:\.\d+)?))(?=[\s.:)\[<])')
def bank(b):
    b=re.sub(r'<br/?>','\n',b);SEC=[(m.start(),m[1]) for m in re.finditer(r'<h[2-4][^>]*>\s*(\d+(?:\.\d+)?)[.\s]',b)];H=list(HEAD.finditer(b));o=[]
    for i,m in enumerate(H):
        q=b[m.end():H[i+1].start() if i+1<len(H) else len(b)]
        L=re.search(r'(?i)(INPUT(?: DATA| / SAMPLE DATA)?)\s*:?\s*(?=<|\n|\S)',re.sub(r'','',q)) 
        L=re.search(r'>\s*(?:INPUT / SAMPLE DATA|INPUT DATA|INPUT|Input data|Input)\s*:?\s*(?=<|\S)',q);E=re.search(r'(?:EXPECTED OUTPUT|Expected Output|Expected output|Output data)\s*:?',q)
        if not E: continue
        d=txt(re.sub(r'</(p|h\d|li)>','\n',re.sub(r'<[^>]*$','',q[:L.start() if L else E.start()]))).strip()
        d=re.sub(r'^[\s.:)<]+','',d);d=re.sub(r'(?im)^\W*(BEGINNER|INTERMEDIATE|ADVANCED|EASY|HARD|E\b)[^\n]*$','',d);d=re.sub(r'^\s*\[\w+[^\]]*\]','',d);dl=[z.strip() for z in d.strip().split('\n') if z.strip()];hd=dl[0] if m[2] and '<h' in m[0] and len(dl)>1 and len(dl[0])<70 else '';d=' '.join(dl[1:] if hd else dl);d=re.sub(r'\s+',' ',d).strip(' <>')
        if re.match(r'(Explain|Decision|Describe|Why|What)\b',d): continue
        inp=q[L.end():E.start()] if L else '';ip=re.search(r'<pre[^>]*>([\s\S]*?)</pre>',inp);inp=txt(ip[1] if ip else inp).strip(' \n<>');out=q[E.end():];p=re.search(r'<pre[^>]*>([\s\S]*?)</pre>',out)
        if p and len(txt(out[:p.start()]).strip())<3: w=txt(p[1]).strip('\n ')
        else:
            w=txt(re.split(r'</(?:p|li|h\d)>',re.sub(r'^\s*(</[^>]+>\s*)+(<[^/][^>]*>\s*)*','',out))[0]).strip()
        if len(d)<12 or not w or len(w)>900: continue
        inp='' if re.match(r'(?i)^\W*(none|no input|\(no|-)',inp) else inp
        n=m[1] or m[2];sc=[z for p,z in SEC if p<m.start()]
        if '.' not in n and sc: n=f'{sc[-1]} Q{n}'
        o.append(dict(n=n,hd=hd,desc=d,inp=inp,want=w))
    return o
def tasks(b):
    T=[]
    for x in bank(b):
        code=x['inp'];isc=';' in code and not re.search(r'(?m)^\s*//\s*(Expected|answer)',code)
        st=(code if isc else '\n'.join('// '+l for l in ('Input:\n'+code).split('\n')) if code else '')+('\n\n' if code else '')+'// write your code here\n'
        t=x['hd'] or re.split(r'(?<=[.:;])\s|,\s(?=and|then)',x['desc'])[0];t=t if len(t)<=64 else t[:60].rsplit(' ',1)[0]+' …'
        sin=None
        if re.search(r'(?i)\b(read|user)\b',x['desc']) and re.fullmatch(r'[\w*+\-.]+( / [\w*+\-.]+)*',code):
            sin='\n'.join(code.split(' / '));v=code.split(' / ')
            st=f"// Console.ReadLine() gives you: {', then '.join(v)}\nstring line = Console.ReadLine();\n\n// write your code here\n"
        T.append(dict(**({'stdin':sin} if sin else {}),title=f"{x['n']} · {t}",desc=x['desc'],start=st,want=x['want'],cmp=0,at=0,free=1,hint='Print exactly what the expected output shows. Your guide has no solution for this one, so if your answer is right but looks a little different, press "Mark as solved".'))
    return T
if __name__=='__main__':
    J=json.load(open('/tmp/cs/base/g/csp.json',encoding='utf-8'))
    for a in ['cp21','cp22','cp23','cp24','cp25','cp26','cp27','cp28']:
        q=tasks(J[a]);print('##',a,len(q),J[a].count('EXPECTED OUTPUT')+J[a].count('Expected Output')+J[a].count('Output data'))
        for x in (q[2],q[len(q)//2],q[-1]) if q else []: print('  ',x['title'],'|',x['desc'][:160],'| START',x['start'][:90].replace('\n','⏎'),'| WANT',x['want'][:80].replace('\n','⏎'))
