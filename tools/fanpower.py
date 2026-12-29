# 每把扇子的強度：地圖、難度、局數、扇子、稀有度、專練龍捲風。其他裝備都一樣
import sys;A=sys.argv[1:];sys.argv=['x']
from bot import *
TB=len(A)>5;W=BOT.replace("t.start();if(sk.bd","t.start();if(sk.tb)t.G.up={torn:sk.tb};if(sk.bd") # 第六個參數有寫就是專練龍捲風
assert W!=BOT
mp,d,n=int(A[0]),int(A[1]),int(A[2]);K=A[3].split(',');gr=int(A[4]) if len(A)>4 else 3
with sync_playwright() as p:
  b,g=page(p,200,300)
  for k in K:
    r=[g.evaluate(W,{**SK['一般'],'d':d,'tr':20,'bd':'thunder','bl':4,'map':mp,'gr':gr,'gp':3,'kit':['hat0',k,'cape1','charm4' if TB else 'charm0'],'tb':3 if TB else 0,'pk':'rand'}) for _ in range(n)]
    B=[x['t']-x['boss'] for x in r if x['boss'] and x['win']]
    print(f'地圖{mp} 難度{d} {k} 贏 {sum(x["win"] for x in r)}/{n} 受傷 {round(st.mean([x["hurt"] for x in r]))} 到王 {round(st.median([x["boss"] or 999 for x in r]))} 秒 打王 {round(st.median(B)) if B else "-"} 秒',flush=True)
  b.close()
