# 套裝：分組、每個能力有沒有作用、裝備頁
from fxsee import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
W="""const t=__t;const S={trav:['hat0','fan0','cape0','charm3'],night:['hat1','fan1','cape1','charm2'],king:['hat2','fan2','cape3','charm1'],ice:['hat3','fan3','cape2','charm0'],thun:['hat4','fan4','cape4','charm4'],market:['hat7','fan7','cape7','charm7'],vet:['hat5','fan5','cape5','charm5'],star:['hat6','fan6','cape6','charm6']};
const kit=(L,r=3)=>{t.P.bag.length=0;t.P.eq={};for(const k of L)t.addItem({k,r,p:0});t.P.diff=0;t.start();const G=t.G;G.sp=1e9;G.x=0;G.z=6;G.palT=1e9;G.atk=9;G.lt=1e9;return G};
const foe=(x,z,hp=9999,k='cloud')=>{const e=t.spawn(k,x,z);e.born=0;e.hp=hp;e.sp=0;e.st=0;e.t=99;return e};const run=(n,f)=>{for(let i=0;i<n;i++){t.G.sp=1e9;t.G.palT=1e9;t.G.inv=1;f&&f(i);t.step(.016)}};
const part=(id,n)=>S[id].slice(0,n);"""
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,390,760,d=1.5);g.set_default_timeout(20000);X=lambda c:g.evaluate("()=>{"+W+c+"}");g.evaluate("()=>{self.__stop=1;__t.P.plays=5;__t.P.tips=1;for(const k of['win','win1','win2','win3'])__t.P[k]=[1,1,1,0,0];__t.home();__t.post(false)}")
    r=g.evaluate("async()=>{const G=await import('./gear.js');const a=Object.values(G.SETS).flatMap(s=>s[1]);return[a.length,new Set(a).size,Object.keys(G.GEAR).every(k=>G.setOf(k)),Object.values(G.SETS).every(s=>new Set(s[1].map(k=>G.slot(k))).size===4)]}");chk('44 件剛好分成 11 套，每套四個部位',r==[44,44,True,True],r)
    r=X("const o=[];for(const n of[1,2]){o.push(kit(part('trav',n),0).mhp)}const q=kit(['hat1','fan1'],0).g.charm;const a=kit(['hat1'],0).g.charm;return[...o,q-a]");chk('2 件：旅人生命、夜行爆擊',r==[106,121,6],r)
    r=X("const f=(L)=>{const G=kit(L,0);G.lit=3;t.bossIn();const b=G.boss;run(110);b.st='walk';b.t=99;b.dizzy=0;const R=Math.random;Math.random=()=>.99;const h=b.hp;t.hurtBoss(100);Math.random=R;return Math.round((h-b.hp)*10)/10};return[f(['fan2']),f(['fan2','cape3'])]");chk('2 件：燈籠王對王傷害',r==[100,108],r)
    r=X("const f=L=>{const G=kit(L,0);G.inv=0;G.icT=99;const h=G.hp;t.harm(20);return h-G.hp};return[f(['fan3']),f(['fan3','cape2'])]");chk('2 件：冰燈后受傷減少',abs(r[1]/r[0]-.92)<.001,r)
    r=X("const f=L=>{const G=kit(L,0);t.torn();return t.X[0].r};return[f(['fan4']),f(['fan4','cape4'])]");chk('2 件：雷公龍捲風變大',abs(r[1]/r[0]-1.1)<.01,r)
    r=X("const f=L=>kit(L,0).dMax;const R=(L,h=1)=>{const G=kit(L,0);foe(0,2);G.hp=G.mhp*h;G.atk=0;G.z=6;t.step(.016);return G.atk};return[f(['fan6']),f(['fan6','cape6']),R(['fan5']),R(['fan5','cape5']),R(S.star),R(S.star,.4)]");chk('2 件星河衝刺冷卻、百戰攻速；4 件星河殘血攻速',r[1]<r[0]*.93 and r[3]<r[2]*.95 and r[5]<r[4]*.82,r)
    r=X("const f=L=>{const G=kit(L,0);G.hp=10;G.fight=0;t.lampOn();return Math.round(G.hp)};return[f(part('trav',3)),f(S.trav)]");chk('4 件旅人：點燈多回三成',r[1]-r[0]>=25,r)
    r=X("const f=L=>{const G=kit(L,0);const e=foe(0,1.5);t.dash(1,0);run(14,()=>G.atk=9);G.x=0;G.z=6;const R=Math.random;Math.random=()=>.99;const o=[];for(let i=0;i<2;i++){const h=e.hp;G.atk=0;run(1);run(28,()=>G.atk=9);o.push(Math.round((h-e.hp)*10)/10)}Math.random=R;return o};return[f(part('night',3)),f(S.night)]");chk('4 件夜行：衝刺後只有第一刀爆擊加倍',r[0][0]==r[0][1] and r[1][0]>r[1][1]*3,r)
    r=X("const f=L=>{const G=kit(L,3);const a=foe(0,6),c=foe(1,6.5);a.hp=20;t.burn(a,400);run(200,()=>G.atk=9);return[a.hp<=0,Math.round(9999-c.hp),c.bu>0]};return[f(part('king',3)),f(S.king)]");chk('4 件燈籠王：燃燒的怪倒下會爆開',r[0][1]==0 and r[1][1]>0 and r[1][2],r)
    r=X("const f=L=>{const G=kit(L,0);const a=foe(0,2,1),c=foe(1.8,2);a.frz=2;t.hurt(a,99);run(12,()=>G.atk=9);const y=9999-c.hp;const d=foe(0,-3,1),e=foe(1.8,-3);t.hurt(d,99);run(12,()=>G.atk=9);return[y>0,9999-e.hp>0]};return[f(part('ice',3)),f(S.ice)]");chk('4 件冰燈后：只有凍住的會碎開',r==[[False,False],[True,False]],r)
    r=X("const f=L=>{const G=kit(L,0);const R=Math.random;Math.random=()=>.99;const e=foe(0,3.5);t.torn();let m=0;run(120,()=>{G.atk=9;e.x=0;e.z=3.5;e.kx=e.kz=0});Math.random=R;return 9999-e.hp};return[f(part('thun',3)),f(S.thun)]");chk('4 件雷公：龍捲風劈雷',r[1]>r[0]*1.2,r)
    r=X("const f=L=>{const G=kit(L,0);foe(0,4.4);foe(.3,3.6);t.dash(0,-1);let m=0;run(14,()=>{G.atk=9;m=Math.max(m,t.PO.length)});return m};return[f(part('market',3)),f(S.market)]");chk('4 件夜市：衝刺丟三串鞭炮',r==[0,3],r)
    r=X("const o=[];for(const L of[part('vet',3),S.vet]){const G=kit(L,0);G.kills=0;const a=t.pow();G.kills=55;const c=t.pow();G.kills=900;o.push([+(c-a).toFixed(2),+(t.pow()-a).toFixed(2)])}return o");chk('4 件百戰：越打越強，最多 36%',r==[[0,0],[1.5,3.6]],r)
    r=X("const G=kit(part('ice',3),0);const a=G.g.st.ice;t.drop(G.x,G.z);const d=t.D[0];return a");chk('件數正確',r==3,r)
    b.close();SH=[]
    FIT="[...document.querySelectorAll('#gear button')].filter(b=>b.offsetParent&&!b.closest('#gbag')).every(b=>{const r=b.getBoundingClientRect();return r.right<=innerWidth+1&&r.left>=-1&&b.scrollWidth<=b.clientWidth+2})"
    for w,h in [(390,760),(360,640),(320,568),(844,390),(667,331)]:
      b,g=page(p,w,h,d=1.5);g.set_default_timeout(20000)
      g.evaluate("()=>{"+W+"self.__stop=1;t.P.plays=5;t.P.tips=1;t.P.bag.length=0;t.P.eq={};const L=[...S.market.slice(0,3),'charm3','hat0','fan0','fan5','cape1','hat3','charm7'];L.forEach((k,i)=>t.addItem({k,r:[3,2,3,1,0,0,2,1,2,2][i],p:i<2?3:0}));t.P.bag.forEach(i=>i.n=0);t.P.eq={};for(const k of['hat7','fan7','cape7','charm3'])t.P.eq[k.slice(0,-1)]=t.P.bag.find(i=>i.k===k).id;t.home()}")
      g.click('#grb');g.evaluate("()=>{for(let i=0;i<6;i++)__t.draw(.05)}");g.wait_for_timeout(300);chk(f'{w}x{h} 裝備頁',g.evaluate(FIT));g.screenshot(path=OUT+f'st{w}.png');SH.append(OUT+f'st{w}.png')
      if w==390:
        g.evaluate("()=>[...document.querySelectorAll('#gdt button')].find(b=>b.innerText.startsWith('套裝')).click()");g.click('.sth [data-g=charm7]');chk('點套裝裡的圖示會跳到那件','鞭炮串' in g.inner_text('#gdt'));g.click('#gon');g.evaluate("()=>[...document.querySelectorAll('#gdt button')].find(b=>b.innerText.startsWith('套裝')).click()");chk('湊滿 4 件','4 / 4' in g.inner_text('#gdt') and g.locator('.stb p.on').count()==2 and '夜市 4 件' in g.inner_text('#gsum'));g.evaluate("()=>__t.draw(.05)");g.screenshot(path=OUT+'st4.png');SH.append(OUT+'st4.png')
      b.close()
    I=Image.new('RGB',(2060,900));x=0
    for f in SH[:4]: q=Image.open(f).convert('RGB');q.thumbnail((300,600));I.paste(q,(x,0));x+=310
    I.paste(Image.open(SH[4]).convert('RGB').resize((780,360)),(1260,0));I.paste(Image.open(SH[5]).convert('RGB').resize((780,387)),(1260,380));I.save(OUT+'st.png');print(ERR)
