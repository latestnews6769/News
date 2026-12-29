import re,glob,json,os,collections
from pypdf import PdfReader
P='/mnt/user-data/uploads/05_DSAlgo/DSA_Practice_Library_All_18_Books_Large_Print.pdf'
r=PdfReader(P);O=[];b=sec=None
def w(o,d=0):
    global b,sec
    for x in o:
        if isinstance(x,list): w(x,d+1)
        else:
            t=str(x.title).strip();p=r.get_destination_page_number(x)
            if d==0: b=t
            elif d==1 and not re.match(r'\d+\. ',t): sec=t
            m=re.match(r'(\d+)\. (.*)',t)
            if m and d>=1: O.append(dict(book=b[:2],bname=b[5:],sec=sec,n=m[1],title=m[2],page=p))
w(r.outline)
links={}
for i,pg in enumerate(r.pages):
    for a in pg.get('/Annots',[]) or []:
        a=a.get_object();u=(a.get('/A') or {}).get('/URI') if a.get('/A') else None
        if u: links.setdefault(i,[]).append(str(u))
for q in O:
    q['url']=next((u for i in(q['page'],q['page']+1) for u in links.get(i,[]) if 'geeksforgeeks' in u or 'http' in u),None)
json.dump(O,open('toc.json','w'),indent=0)
N=lambda u:re.sub(r'^https?://(www\.)?','',u or '').rstrip('/').replace('geeksforgeeks.org/dsa/','geeksforgeeks.org/').split('#')[0].split('?')[0].split('/')[-1].lower()
D=collections.defaultdict(list)
for f in glob.glob('/home/claude/codes/Topics/[AD]*/*/_Blank/*.cs'):
    for u in set(re.findall(r'https?://[^\s)"]*geeksforgeeks[^\s)"]*',open(f,encoding='utf-8-sig').read().split('static class')[0])): D[N(u)].append(f)
T={'01':'Greedy','02':'Graph','03':'DynamicProgramming','04':'Sorting','05':'Bitwise','06':'BinaryTree','07':'LinkedList','08':'Strings','09':'Hashing','10':'Array','11':'BST','12':'Stack','13':'Searching','14':'Heap','15':'Backtracking','16':'Matrix','17':'Queue','18':'Trie'}
print({q['book']:q['bname'] for q in O}); print('no url',sum(not q['url'] for q in O))
c=collections.Counter();miss=[]
for q in O:
    c0=D.get(N(q['url']),[]);s=[f for f in c0 if '/'+T.get(q['book'],'')+'/' in f];q['file']=(s or c0 or [None])[0];q['cand']=len(s or c0)
    c['same' if s else 'other' if c0 else 'miss']+=1
    if not q['file']: miss.append(f"{q['book']}.{q['n']} {q['title']} <{N(q['url'])}>")
json.dump(O,open('toc.json','w'),indent=0)
print(c,'distinct files',len({q['file'] for q in O if q['file']}),'multi',sum(q['cand']>1 for q in O));print('\n'.join(miss))
