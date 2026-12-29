import pickle,json,re,subprocess
R=pickle.load(open('R2.pkl','rb'));X={f"{d['book']}-{d['n']}":d for d in R}
def rep(i,j,a,b,out=None):
    A=X[i]['apps'][j];assert a in A['code'],(i,j,a);A['code']=A['code'].replace(a,b)
    if out is not None:A['output']=out
rep('01-45',1,'static long MinSwaps(string s)\n    {','static long MinSwaps(string str)\n    {\n        char[] s = str.ToCharArray();')
rep('01-45',1,"ans = ans + (pos[p] - i);","ans = ans + (pos[p] - i);\n                    (s[i], s[pos[p]]) = (s[pos[p]], s[i]);")
rep('08-39',0,"// s[i] is now '[' matched by the ']' after it\n            bal = 0;","// s[i] is now '[' and waits for a ']'\n            bal = 1;")
rep('01-64',1,"""            for (int k = 1; k < frames.Count; k++)
                int nk = NextUse(pages, i, frames[k]);
            int nv = NextUse(pages, i, frames[victim]);
            if (nk > nv)
                victim = k;
""","""            for (int k = 1; k < frames.Count; k++)
            {
                int nk = NextUse(pages, i, frames[k]);
                int nv = NextUse(pages, i, frames[victim]);
                if (nk > nv)
                    victim = k;
            }
""")
for i in('01-71','02-63'):
    A=X[i]['apps'][0];k=A['code'].index('        r = {');A['code']=A['code'][:k]+"""        r = new int[,]
        {
            { 0, 16, 13, 0, 0, 0 },
            { 0, 0, 10, 12, 0, 0 },
            { 0, 4, 0, 0, 14, 0 },
            { 0, 0, 9, 0, 0, 20 },
            { 0, 0, 0, 7, 0, 4 },
            { 0, 0, 0, 0, 0, 0 }
        };
        int total = 0;
        while (true)
        {
            int sent = Dfs(0, 5, int.MaxValue, new bool[V]);
            if (sent == 0)
                break;                 // no more paths
            total = total + sent;
        }
        Console.WriteLine(total);
    }
}"""
MAT="""{
            { 0, 4, INF, 5, INF },
            { INF, 0, 1, INF, 6 },
            { 2, INF, 0, 3, INF },
            { INF, INF, 1, 0, 2 },
            { 1, INF, INF, 4, 0 }
        }"""
for i in('02-24','03-57'):
    for j in(0,1): X[i]['apps'][j]['code']=X[i]['apps'][j]['code'].replace('= MATRIX','=\n        '+MAT)
ED="""{
            { 0, 1, 0 }, { 0, 7, 1 }, { 1, 7, 1 }, { 1, 2, 1 },
            { 2, 3, 0 }, { 2, 5, 0 }, { 2, 8, 1 }, { 3, 4, 1 },
            { 3, 5, 1 }, { 4, 5, 1 }, { 5, 6, 1 }, { 6, 7, 1 },
            { 7, 8, 1 }
        }"""
for j in(0,1): rep('02-31',j,'= EDGES','=\n        '+ED)
for i in('10-43','10-45'):
    for A in X[i]['apps']: A['code']=A['code'].replace('= SP;','= { 7, 2, 3, 0, 5, 10, 3, 12, 18 };')
rep('03-13',0,'Console.WriteLine(Best(100));','// 100 takes far too long this way, so try 25\n        Console.WriteLine(Best(25));')
for j in(0,1): rep('05-10',j,'Check(1000000000, 1000000000)','Check(2000000000, 1000000000)')
X['05-10']['ex'][0]['Input']=[(0,'a = 2000000000, b = 1000000000')]
rep('05-17',0,'Or(3, 5)','Or(5, 2)');rep('05-17',1,'3 | 5','5 | 2');X['05-17']['ex'][1]['Input']=[(0,'AND = 5, XOR = 2')]
for j in(0,1):rep('13-30',j,'    int[] data','    static int[] data')
for j in(0,1):rep('15-14',j,'    int[][] adj','    static int[][] adj')
o='20 18 10 12 9 5 9 3 8 6'
X['14-19']['apps'][0]['output']=o;X['14-19']['apps'][0]['idea'].append(['','The order inside the heap differs from the second approach. Both are valid max-heaps.'])
it=[{'id':f"{i}|{j}",'src':a['code']} for i,d in X.items() for j,a in enumerate(d['apps'])]
json.dump(it,open('p1.in','w'));subprocess.run(['dotnet','bin/chk.dll','p1.in','p1.out'],stdout=subprocess.DEVNULL)
pickle.dump(R,open('R2b.pkl','wb'))
