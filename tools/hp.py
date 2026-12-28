# 血量：各種頭飾、強化、修行、撿到頭飾、補血、換裝之後，都要是整數，而且不會超過總血量
from fxsee import *
J="""()=>{self.__stop=1;const t=__t,bad=[],seen={};let n=0;const chk=w=>{n++;const s=document.querySelector('#hp').children[1].textContent,m=/^(\\d+) \\/ (\\d+)$/.exec(s);if(!m||+m[1]>+m[2]||!Number.isInteger(t.G.mhp)||t.G.hp>t.G.mhp)bad.push(w+' '+s+' '+t.G.hp+'/'+t.G.mhp)};
for(const tr of[0,7])for(const k of[0,3])for(let r=0;r<4;r++){let last=0;for(let p=0;p<6;p++){t.P.tr.hp=tr;t.P.bag=[{id:1,k:'hat'+k,r,p,n:0}];t.P.eq={hat:1};t.start();chk('開局');if(t.G.mhp<=last)bad.push('強化沒變多 '+r+'+'+p);last=t.G.mhp;t.G.inv=0;t.harm(7.3);chk('受傷');t.G.mode;for(let i=0;i<3;i++){t.showPick(false);if(t.mode==='pick'){t.G.offer[0]='heal';t.choose(0)}chk('補血')}}}
return[n,bad.length,bad.slice(0,6)]}"""
with sync_playwright() as p:
  b,g=page(p);g.set_default_timeout(120000);r=g.evaluate(J);print('✓' if not r[1] else '✗','檢查',r,ERR);b.close()
