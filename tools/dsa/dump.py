import pymupdf as fitz,json,pickle
d=fitz.open('/mnt/user-data/uploads/05_DSAlgo/DSA_Practice_Library_All_18_Books_Large_Print.pdf')
out=[]
for p in range(len(d)):
    L=[]
    for b in d[p].get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            if l['bbox'][1]>609: continue
            L.append((l['bbox'][1],l['bbox'][0],l['bbox'][2],[(s['font'],round(s['size'],1),s['color'],s['text']) for s in l['spans']],l['bbox'][3]))
    L.sort(key=lambda x:x[0]);out.append(L)
pickle.dump(out,open('pages.pkl','wb'))
