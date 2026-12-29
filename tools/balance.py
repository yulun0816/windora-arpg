# 夜市難度：難度、修行、每種玩家幾局。列出王每一招造成幾成傷害
import sys
A=sys.argv[1:];sys.argv=['x']
from bot import *
d,tr,n=int(A[0]),int(A[1]),int(A[2]);mp=int(A[3]) if len(A)>3 else 3
W=BOT.replace("t.step(DT)}","const h0=G.taken,k0=G.boss?G.boss.st:'路上';t.step(DT);if(G.taken>h0)hs[k0]=(hs[k0]||0)+G.taken-h0;if(G.boss&&G.boss.shd>0)hs.護體=(hs.護體||0)+1/60}").replace("let n=0,dec=0","const hs={};let n=0,dec=0").replace("return{dc:","return{hs,dc:")
with sync_playwright() as p:
  b,g=page(p,200,300)
  for k,s in SK.items():
    r=[g.evaluate(W,{**s,'d':d,'tr':tr,'bd':'thunder','bl':4,'map':mp,'gr':int(A[4]) if len(A)>4 else 1,'gp':2}) for _ in range(n)];w=[x for x in r if x['win']];m=lambda q:round(st.median([x[q] for x in r]));h={}
    for x in r:
      for q,v in x['hs'].items(): h[q]=h.get(q,0)+v/n
    print('難度',d,'地圖',mp,k,'贏',len(w),'/',n,'時間',m('t'),'王',m('boss'),{q:round(v) for q,v in sorted(h.items(),key=lambda q:-q[1])},flush=True)
  print(ERR[:3]);b.close()
