# 絕招有多強：每個主角 × 武器，放一次絕招對一群怪（5 隻）和對王的總傷害（單位：幾倍攻擊力），再跟 8 秒普攻比。ult.py [次數] [絕招等級] [武器…]
from t import *
from hero import PRE
JS="""([k,f,l])=>{const t=__t,go=(boss,ult)=>{fresh(k);t.P.bag.length=0;t.P.eq={};if(f)t.addItem({k:f,r:2,p:0});for(const q in t.P.tr)t.P.tr[q]=0;fresh(k);t.G.up.torn=l;t.G.mhp=1e5;t.G.hp=5e4;let L=[],b;
 const P=[[0,3],[1,3.6],[-1,3.6],[.5,2.3],[-.5,2.3]];
 if(boss){t.bossIn();run(260,()=>t.cineSkip());b=t.G.boss;b.hp=b.mhp=1e7;b.hit=true;b.shd=0;t.E.length=0}else L=P.map(p=>put(p[0],p[1],1e7));
 const hold=()=>{t.G.x=0;t.G.z=0;t.G.inv=9;t.G.xp=0;if(b){b.x=0;b.z=4;b.t=99;b.st='walk';b.dizzy=0;b.hit=true}else L.forEach((e,i)=>{e.x=P[i][0];e.z=P[i][1];e.kx=e.kz=0})};hold();
 const s=()=>b?1e7-b.hp:L.reduce((n,e)=>n+1e7-e.hp,0),h0=s(),N=480,w=t.pow();let cd=0;
 if(ult){t.G.tCd=0;t.G.atk=1e9;t.torn();cd=t.G.tCd}run(N,()=>{if(!t.G.jmp)hold();t.G.tCd=9;if(ult)t.G.atk=1e9});return[(s()-h0)/w,cd]};
 const a=go(0,1),b=go(1,1),c=go(0,0),d=go(1,0);return[a[0],b[0],c[0],d[0],a[1]]}"""
if __name__=='__main__':
  n=int((sys.argv+['4'])[1]) if len(sys.argv)>1 else 4;l=int(sys.argv[2]) if len(sys.argv)>2 else 1;W=sys.argv[3:] or [None]+['fan'+c for c in '0123456789a']
  with sync_playwright() as p:
    b,g=page(p,200,300);g.evaluate(PRE)
    print('主角 武器 | 絕招打5隻 絕招打王 | 普攻8秒打5隻 打王 | 冷卻')
    for k in ['feng','tan','yu','dong','yan','mo','ou']:
      for f in W:
        r=[g.evaluate(JS,[k,None if f=='none' else f,l]) for _ in range(n)];print(k,f or '空手',*[round(sum(x[i] for x in r)/n,1) for i in range(5)],flush=True)
    print(ERR[:3]);b.close()
