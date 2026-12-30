# 煉獄各層難度：地圖 局數 層數清單 [階 0～4] [洗：0 沒有 1 隨機 2 洗滿]。傳說＋5、修行全滿、一般玩家
import sys;A=sys.argv[1:];sys.argv=['x']
from bot import *
mp,n=int(A[0]),int(A[1]);LS=list(map(int,A[2].split(',')));J=int(A[3]) if len(A)>3 else 0;W_=int(A[4]) if len(A)>4 else 1
K=['hat2 fan1 cape1 charm4','hat6 fan5 cape4 charm0','hat5 fan5 cape5 charm5','hat3 fan3 cape2 charm0']
AF=["()=>[]","s=>GM.fillAf({r:3,k:'x',id:1}).a","s=>['atk','as','bs'].map(k=>[k,3])"][W_]
W=BOT.replace("(sk)=>{","async(sk)=>{const GM=await import('./gear.js');const AFN="+AF+";",1).replace("for(const k of sk.kit)t.addItem({k,r:sk.gr,p:sk.gp||0})","for(const k of sk.kit)t.addItem({k,r:sk.gr,p:sk.gp||0,j:sk.j,a:AFN(k)});t.P.hl=t.P.hl.map(()=>9);t.P.hs=t.P.hs.map(()=>sk.hs)")
assert 'sk.hs' in W
with sync_playwright() as p:
  b,g=page(p,200,300)
  for h in LS:
    r=[g.evaluate(W,{**SK['一般'],'d':4,'tr':20,'bd':'thunder','bl':4,'map':mp,'gr':3,'gp':5,'kit':K[i%4].split(),'pk':'rand','hs':h,'j':J}) for i in range(n)]
    print('地圖',mp,f'{J+1} 階 洗{W_}','第',h,'層 贏',sum(x['win'] for x in r),'/',n,'傷',round(st.mean([x['hurt'] for x in r])),'秒',round(st.mean(x['t'] for x in r)),flush=True)
  b.close()
