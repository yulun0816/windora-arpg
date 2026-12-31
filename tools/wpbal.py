# 武器強弱：wpbal.py 主角 武器 局數 地圖 難度
import sys
A=sys.argv[1:];sys.argv=['x']
from bot import *
he,f,n,mp,d=A[0],A[1],int(A[2]),int(A[3]),int(A[4])
with sync_playwright() as p:
    b,g=page(p,200,300);T=0;o=[]
    for k,s in SK.items():
        r=[g.evaluate(BOT,{**s,'he':he,'d':d,'tr':7,'bd':'rabbit','bl':2,'map':mp,'gr':2,'gp':1,'kit':['hat0','cape0','charm3',f]}) for _ in range(n)];w=sum(x['win'] for x in r);T+=w;o.append(f"{k}{w}")
    print(he,f,'贏',T,'/',3*n,' '.join(o),ERR[:2],flush=True);b.close()
