import pickle,json,subprocess,re,collections
R=pickle.load(open('R.pkl','rb'))
K={'02':.98182,'04':.99394,'07':.95152,'14':.99394}
it=[]
for d in R:
    k=K.get(d['book'],1)
    for j,a in enumerate(d['apps']):
        a['code']='\n'.join((' '*round(x/(6*k))+s) if s.strip() else '' for _,x,s in a['raw'])
        w=5.77*k
        a['output']='\n'.join(' '*max(0,round(x/w))+t.rstrip() for x,t in a['out'])
        it.append({'id':f"{d['book']}-{d['n']}|{j}",'src':a['code']})
pickle.dump(R,open('R2.pkl','wb'));json.dump(it,open('p1.in','w'))
subprocess.run(['dotnet','bin/chk.dll','p1.in','p1.out'],stdout=subprocess.DEVNULL)
