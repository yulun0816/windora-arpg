# 套裝強度：地圖 難度 局數 [只跑哪幾組]。全部傳說＋3、修行全滿、一般玩家
import sys;A=sys.argv[1:];sys.argv=['x']
from bot import *
mp,d,n=map(int,A[:3])
K={'混搭：打王':'hat2 fan1 cape1 charm4','混搭：龍捲風':'hat6 fan5 cape4 charm0','混搭：保命':'hat3 fan0 cape4 charm5','旅人':'hat0 fan0 cape0 charm3','夜行':'hat1 fan1 cape1 charm2','燈籠王':'hat2 fan2 cape3 charm1','冰燈后':'hat3 fan3 cape2 charm0','雷公':'hat4 fan4 cape4 charm4','夜市':'hat7 fan7 cape7 charm7','百戰':'hat5 fan5 cape5 charm5','星河':'hat6 fan6 cape6 charm6'}
if len(A)>3: K={k:v for k,v in K.items() if k in A[3].split(',')}
with sync_playwright() as p:
  b,g=page(p,200,300)
  for k,v in K.items():
    r=[g.evaluate(BOT,{**SK['一般'],'d':d,'tr':20,'bd':'thunder','bl':4,'map':mp,'gr':3,'gp':3,'kit':v.split(),'pk':'rand'}) for _ in range(n)]
    B=[x['t']-x['boss'] for x in r if x['boss'] and x['win']]
    print(mp,k,sum(x['win'] for x in r),n,round(st.mean([x['hurt'] for x in r])),round(st.median([x['boss'] or 999 for x in r])),round(st.median(B)) if B else 0,flush=True)
  b.close()
