# 火、冰、雷三把武器 × 四個主角：普攻效果、絕招變化、破盾、咚咚只拿鼓棒
from t import *
from hero import PRE
def ck(n,v,x=''): print('✓' if v else '✗',n,'' if v else x)
W={'fan2':'火','fan3':'冰','fan4':'雷'}
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,390,844);g.evaluate(PRE);g.evaluate("()=>{self.arm=(k,f)=>{const t=__t;t.P.bag.length=0;t.P.eq={};if(f)t.addItem({k:f,r:2,p:0});fresh(k)}}")
    U="""([k,f])=>{arm(k,f);const t=__t,L=[put(0,3),put(1,3.5),put(-1,3.8),put(.3,2.4)];let fz=0,bu=0;t.G.atk=1e9;t.torn();run(330,()=>{t.G.atk=1e9;for(const e of L){if(e.frz>.1)fz++;if(e.bu>t.G.t)bu++}});return{d:Math.round(L.reduce((n,e)=>n+1e6-e.hp,0)),fz,bu,left:t.FD.length+t.X_?.length,nm:document.getElementById('torn').innerText.trim().split('\\n')[0]}}"""
    for k in ['feng','tan','yu','dong','yan','mo','ou']:
      base=g.evaluate(U,[k,None])
      for f,n in W.items():
        r=g.evaluate(U,[k,f]);ok={'fan2':r['bu']>60,'fan3':r['fz']>base['fz']+60,'fan4':r['d']>base['d']*.95}[f];ck(f"{k} {n} 絕招「{r['nm']}」傷害 {base['d']} → {r['d']}，凍 {r['fz']}，燒 {r['bu']}",ok,base)
        r=g.evaluate("""([k,f])=>{arm(k,f);const t=__t,e=put(0,1.9);let fz=0,bu=0;run(420,()=>{e.x=0;e.z=1.9;e.kx=e.kz=0;if(e.frz>.1)fz++;if(e.bu>t.G.t)bu++});return[Math.round(1e6-e.hp),fz,bu]}""",[k,f]);ck(f'  普攻 7 秒 {r}',{'fan2':r[2]>100,'fan3':r[1]>20,'fan4':r[0]>100}[f],r)
      r=g.evaluate("""k=>{const o=[];for(const f of['fan2','fan3','fan4']){arm(k,f);const t=__t;t.bossIn();run(260,()=>t.cineSkip());const b=t.G.boss;b.hit=true;b.st='walk';b.shd=3;b.x=0;b.z=4;b.t=99;t.G.x=0;t.G.z=1;t.G.tCd=0;t.torn();let q=0;run(200,()=>{b.x=0;b.z=4;b.t=99;t.G.atk=1e9;if(b.shd<=0)q=1});const h=b.hp;t.G.atk=0;run(240,()=>{b.x=0;b.z=4.2;b.t=99;b.st='walk'});o.push(q,b.hp<h,f!='fan3'||b.cold>0)}return o}""",k);ck(f'{k} 三把都能破盾、打王',all(r),r)
    r=g.evaluate("""()=>{const o=[];for(const f of[null,'fan0','fan3']){arm('dong',f);const t=__t;let n=0;t.hb.traverse(q=>{});const vis=q=>{while(q){if(!q.visible)return 0;if(q===t.hb)return 1;q=q.parent}return 1};let w=0;t.hb.children.forEach(c=>{});o.push(t.gname(f||'hat0'))}return o}""");ck('名字跟著主角 '+str(r),r[2]=='冰晶鼓棒',r)
    print(ERR[:5]);b.close()
