import json,glob,os
T=json.load(open('toc.json'));B='/home/claude/codes/Topics/'
A={os.path.basename(os.path.dirname(os.path.dirname(f)))+'/'+os.path.basename(f)[:-3]:f for f in glob.glob(B+'[AD]*/*/_Blank/*.cs')}
def F(t,*n):
    r=[]
    for x in n:
        m=[f for k,f in A.items() if k.startswith(t+'/'+x+'_')];assert len(m)==1,(t,x,m);r.append(m[0])
    return r
O={'06-01':F('BinaryTree','B01','B02','B03'),'06-04':F('BinaryTree','B06','B07'),'11-01':F('BST','B03','B04','B05'),'11-02':F('BST','B06','B07'),'11-03':F('BST','B08','B09'),
'18-01':F('Trie','B01','B02','B03'),'18-09':F('Trie','E01'),'18-13':F('Trie','M02'),'03-51':F('DynamicProgramming','M19'),'04-30':F('Sorting','E16'),'04-44':F('Sorting','M12'),'04-62':F('Sorting','H06'),'13-32':None,
'09-39':F('Hashing','H02'),'09-40':F('Hashing','H03'),'09-30':F('Hashing','M12'),'09-44':F('Hashing','H07')}
S='01 B01,02 B02,03 B03,04 B04,05 B05,06 B06,07 B07,08 B08,09 B09,10 E01,11 E02,12 E03,14 E05,15 E06,16 E07,18 E09,19 E10,20 M01,23 M04,26 M07,30 M11,34 M15,35 M16,36 M17,37 M18,39 M20,40 M21,41 M22,44 H03,46 H05,47 H06,48 H07,50 H09'
for x in S.split(','): n,f=x.split();O['08-'+n]=F('Strings',f)
O['08-27']=F('Strings','M08')
O={k:v for k,v in O.items() if v}
for q in T:
    i=q['book']+'-'+q['n'];q['files']=O.get(i) or ([q['file']] if q['file'] else ['/x/x/mine/P'+i.replace('-','_')])
json.dump(T,open('toc2.json','w'));json.dump(sorted({f for q in T for f in q['files'] if '/mine/' not in f}),open('files.json','w'))
print([q['book']+'-'+q['n']+' '+q['title'] for q in T if 'mine' in q['files'][0]])
