# 四個主角的強弱：herobal.py 主角 局數 難度 修行 地圖 裝備稀有度
import sys
A=sys.argv[1:];sys.argv=['x']
from bot import *
he,n,d,tr,mp,gr=A[0],*[int(x) for x in A[1:6]]
with sync_playwright() as p:
    b,g=page(p,200,300);o=[]
    for k,s in SK.items():
        r=[g.evaluate(BOT,{**s,'he':he,'d':d,'tr':tr,'bd':'rabbit','bl':2,'map':mp,'gr':gr,'gp':1}) for _ in range(n)];m=lambda q,L=r:round(st.median([x[q] for x in L])) if L else 0;o.append(f"{k} 贏{sum(x['win'] for x in r)}/{n} 時{m('t')} 王{m('boss')} Lv{m('lv')} 傷{m('hurt')}")
    print(f'{he:5} 圖{mp} 難{d}',' ｜ '.join(o),ERR[:2]);b.close()
