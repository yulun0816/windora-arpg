# 偶偶：戲偶會自己打、登台中途離開收乾淨、換武器換服裝、廣場和首頁戲偶回到手上
from t import *
from hero import PRE,ck
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,390,844);g.evaluate(PRE)
    g.evaluate("()=>{self.cnt=()=>{const t=__t;let s=0,q=0;t.S.children.forEach(o=>{if(!o.visible)return;let n=0;o.traverse(m=>{if(m.isMesh){m.geometry.computeBoundingBox();const B=m.geometry.boundingBox;n=Math.max(n,B.max.x-B.min.x)}});if(n>6.5&&n<7.3&&o.scale.y<2)s++});return s}}")
    r=g.evaluate("""()=>{const t=__t;fresh('ou');const L=[put(5,1),put(-5,1)];run(200);return L.map(e=>1e6-e.hp)}""");ck('戲偶自己衝去打遠的敵人',min(r)>20,r)
    r=g.evaluate("""()=>{const t=__t;fresh('ou');put(0,3);t.torn();run(40);t.draw(.1);t.draw(.1);const a=!!t.G.show;t.home();t.draw(.1);const h=t.G.show;fresh('ou');const e=put(0,3);run(120);return[a,!h,1e6-e.hp>20]}""");ck('登台中途回首頁，再開局正常',all(r),r)
    r=g.evaluate("""()=>{const t=__t;fresh('ou');put(0,3);t.torn();run(40);t.setHero('feng');t.start();t.draw(.1);return[!t.G.show,t.mode]}""");ck('登台中途換主角',r==[True,'play'],r)
    r=g.evaluate("""()=>{const t=__t;const o=[];for(let i=0;i<11;i++){t.P.bag.length=0;t.P.eq={};t.addItem({k:'fan'+(i>9?'a':i),r:2,p:0});fresh('ou');put(0,3);run(20);t.draw(.02);t.torn();run(240,()=>{});t.draw(.02);o.push(t.G.show?1:0)}return o}""");ck('11 套都能登台並謝幕',sum(r)==0,r)
    r=g.evaluate("""()=>{const t=__t;fresh('ou');const e=put(0,1.2);t.G.atk=1e9;const x=t.G.x;t.dash(1,0);run(30,()=>{t.G.atk=1e9});return[1e6-e.hp,t.G.x-x]}""");ck('衝刺換位，原地有砸到',r[0]>8 and r[1]>3,r)
    r=g.evaluate("""()=>{const t=__t;fresh('ou');t.bossIn();run(260,()=>t.cineSkip());const b=t.G.boss;b.hit=true;b.hp=3;b.shd=0;b.t=99;t.G.x=0;t.G.z=0;b.x=0;b.z=4;t.torn();for(let i=0;i<200;i++){b.t=99;t.step(1/60);t.draw(1/60)}return[t.mode,!!t.G.win]}""");ck('登台打倒王會正常過關',r[1],r)
    print(ERR[:4]);b.close()
