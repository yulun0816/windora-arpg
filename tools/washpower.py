# 附加能力強度：地圖 難度 局數 [修行]。傳說＋3 裝備、一般玩家；沒有、剛撿到（隨機）、洗滿（全身 12 條傳說）
import sys;A=sys.argv[1:];sys.argv=['x']
from bot import *
mp,d,n=map(int,A[:3]);tr=int(A[3]) if len(A)>3 else 20
AFS={'沒有':"()=>[]",'剛撿到':"s=>GM.fillAf({r:3,k:'x',id:1}).a",'洗滿攻擊':"s=>({hat:['atk','as','bs'],fan:['atk','as','bs'],cape:['atk','as','cr'],charm:['cr','bs','cd']})[s].map(k=>[k,3])",'洗滿保命':"s=>({hat:['hp','df','he'],fan:['hp','df','atk'],cape:['hp','df','ds'],charm:['he','ds','as']})[s].map(k=>[k,3])"}
K=['hat2 fan1 cape1 charm4','hat6 fan5 cape4 charm0','hat5 fan5 cape5 charm5','hat3 fan3 cape2 charm0']
with sync_playwright() as p:
  b,g=page(p,200,300)
  for k,f in AFS.items():
    W=BOT.replace("(sk)=>{","async(sk)=>{const GM=await import('./gear.js');const AFN="+f+";",1).replace("for(const k of sk.kit)t.addItem({k,r:sk.gr,p:sk.gp||0})","for(const k of sk.kit)t.addItem({k,r:sk.gr,p:sk.gp||0,a:AFN(k.slice(0,-1))})")
    assert 'AFN(k' in W
    r=[g.evaluate(W,{**SK['一般'],'d':d,'tr':tr,'bd':'thunder','bl':4,'map':mp,'gr':3,'gp':3,'kit':K[i%4].split(),'pk':'rand'}) for i in range(n)]
    B=[x['t']-x['boss'] for x in r if x['boss'] and x['win']]
    print('地圖',mp,'難度',d,k,'贏',sum(x['win'] for x in r),'/',n,'受傷',round(st.mean([x['hurt'] for x in r])),'打王秒數',round(st.median(B)) if B else 0,flush=True)
  b.close()
