# 0.44 其他八把武器 × 四個主角：能力有作用、絕招變化有作用、破盾、換場收乾淨、名稱和說明
from t import *
from hero import PRE
from elem import ck
W=['fan0','fan1','fan5','fan6','fan7','fan8','fan9','fana']
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,390,844);g.evaluate(PRE);g.evaluate("()=>{self.arm=(k,f)=>{const t=__t;t.P.bag.length=0;t.P.eq={};if(f)t.addItem({k:f,r:2,p:0});fresh(k);t.G.g.charm=-60}}")
    N="""([k,f])=>{arm(k,f);const t=__t,far=k=='tan'||k=='dong'||k=='yan'?1.8:4.6,L=[put(0,far),put(.3,far+1.3),put(-.3,far+1.6)];t.G.hp=500;let kb=0,rk=0,wv=0;run(480,()=>{t.G.x=t.G.z=0;t.G.tCd=9;L.forEach((e,i)=>{kb=Math.max(kb,Math.hypot(e.kx,e.kz));e.x=[0,.3,-.3][i];e.z=far+[0,1.3,1.6][i];e.kx=e.kz=0});rk=Math.max(rk,t.RK.length);wv=Math.max(wv,t.K.filter(q=>q.p>50).length)});return{d:Math.round(L.reduce((n,e)=>n+1e6-e.hp,0)),hp:Math.round(t.G.hp-500),kb:Math.round(kb),rk,wv,w:t.G.g.w}}"""
    U="""([k,f])=>{arm(k,f);const t=__t,P=[[0,3],[1,3.5],[-1,3.8],[.3,2.4]],L=P.map(q=>put(...q));t.G.hp=500;let kb=0,rk=0,cr=0,fast=0;t.G.atk=1e9;t.torn();const cd=t.G.tCd;run(330,()=>{t.G.atk=1e9;t.G.tCd=9;L.forEach((e,i)=>{kb=Math.max(kb,Math.hypot(e.kx,e.kz));cr=cr||e.lastCr?1:0;if(!t.X.length&&!0){e.x=P[i][0];e.z=P[i][1];e.kx=e.kz=0}});rk=Math.max(rk,t.RK.length)});return{d:Math.round(L.reduce((n,e)=>n+1e6-e.hp,0)),hp:Math.round(t.G.hp-500),kb:Math.round(kb),rk,cr,cd:+cd.toFixed(2),wnd:t.G.wnd>0,mo:t.G.mo>0,left:t.FD.length+t.X.length,nm:document.getElementById('torn').innerText.trim().split('\\n')[0]}}"""
    for k in ['feng','tan','yu','dong','yan','mo','ou']:
      n0=g.evaluate(N,[k,None]);u0=g.evaluate(U,[k,None])
      for f in W:
        n=g.evaluate(N,[k,f]);u=g.evaluate(U,[k,f])
        nk={'fan0':n['d']>n0['d'],'fan1':n['d']>n0['d'],'fan5':n['kb']>12,'fan6':n['d']>n0['d']*1.05,'fan7':n['hp']>0,'fan8':n['wv']>0,'fan9':n['d']>n0['d']*1.08,'fana':n['rk']>0}[f]
        uk={'fan0':u['wnd'] and u['cd']<u0['cd'],'fan1':u['cr'],'fan5':u['kb']>=12,'fan6':u['mo'],'fan7':u['hp']>u0['hp']+2,'fan8':u['kb']>=13,'fan9':u['d']>u0['d']*.9,'fana':u['rk']>=5}[f]
        ck(f"{k} {f} 普攻",nk,(n0,n));ck(f"{k} {f} 絕招「{u['nm']}」",uk and u['left']==0,(u0,u))
        r=g.evaluate("""([k,f])=>{arm(k,f);const t=__t;t.bossIn();run(260,()=>t.cineSkip());const b=t.G.boss;b.hit=true;b.st='walk';b.shd=3;b.t=99;t.G.x=0;t.G.z=1;b.x=0;b.z=4;t.G.tCd=0;t.G.atk=1e9;t.torn();let q=0;run(280,()=>{b.x=0;b.z=4;b.t=99;b.st='walk';t.G.atk=1e9;if(b.shd<=0)q=1});const h=b.hp;t.G.tCd=0;t.torn();t.G.atk=0;run(300,()=>{b.x=0;b.z=4;b.t=99;b.st='walk'});return[q,b.hp<h]}""",[k,f])
        if not all(r): ck(f'{k} {f} 破盾、打王',0,r)
    r=g.evaluate("""()=>{const t=__t;arm('dong','fan6');run(60);t.torn();run(30);let a=0,b=0;const n=()=>{let c=0;t.S.children.forEach(o=>{if(o.visible&&o.children[0]?.geometry?.type=='RingGeometry'&&o.children[1]?.isSprite)c++});return c};a=n();t.home();b=n();return[a,b]}""");ck('月輪放絕招變四顆、離開就收掉',r==[4,0],r)
    r=g.evaluate("""()=>{const t=__t;fresh('yu');const o=[];for(const k in t.GEAR||{});for(const q of['f','i','t','b','n','p','m','k','s','y','h'])o.push(q);for(const k of['feng','tan','yu','dong','yan','mo','ou'])for(let i=0;i<11;i++){arm(k,'fan'+(i>9?'a':i));t.torn();run(200);t.draw(.016)}return t.mode}""");ck('44 種組合都放過絕招、畫得出來',r=='play',r)
    print(ERR[:5]);b.close()
