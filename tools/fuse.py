# 0.16 新能力和合體技：規則檢查、截圖、直橫選卡畫面
from fxsee import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
S0=BASE+"document.getElementById('msg').hidden=false;document.getElementById('msg').style.opacity=0;const see=(n)=>{G.inv=0;t.post(false);for(let i=0;i<n;i++){G.hp=G.mhp;t.step(.016);t.draw(.016)}t.post(true);t.draw(.001)};"
C=[("分裂刃","G.up={split:3,multi:1};W('cloud',5,3.6);G.palT=9;for(let i=0;i<90&&!t.K.some(b=>b.mini);i++)t.step(.016);see(4)"),
 ("鞭炮串","G.up={pop:3};G.pt=0;W('cloud',5,4.4);G.palT=9;G.atk=9;see(35)"),
 ("風之足跡","G.up={trail:3};G.palT=9;G.atk=9;G.x=-4;G.z=6;t.inp.x=.8;t.inp.z=-.5;W('cloud',4,3.2);see(70);t.inp.x=t.inp.z=0"),
 ("寒氣圈＋護盾","G.up={cold:3,ward:2};G.palT=9;G.atk=9;W('cloud',5,3);see(20)"),
 ("定心","G.up={still:3};G.palT=9;G.atk=.8;W('cloud',5,4.4);see(56)"),
 ("雷暴龍捲","G.up={torn:2,bolt:2};G.fus='storm';W('cloud',6,4);see(3);G.palT=9;t.torn();see(24)"),
 ("煙火天燈","G.up={lan:4,pop:2};G.fus='fire';G.palT=9;G.atk=9;G.pt=9;W('cloud',6,2.6);see(9)"),
 ("旋風步","G.up={dash:2,trail:2};G.fus='whirl';G.palT=9;G.atk=9;G.x=-2.6;G.z=5;W('cloud',5,3.6);see(3);t.dash(1,-.55);see(26)"),
 ("滿月斬","G.up={big:2,split:2};G.fus='moon';G.palT=9;W('cloud',7,2.7);G.cut=4;G.atk=0;see(8)")]
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,d=1.5);g.set_default_timeout(120000);X=lambda c:g.evaluate("()=>{"+F+c+"}");X("self.__stop=1")
    N="t.start();const G=t.G;G.t=30;G.sp=99;G.palT=99;const run2=n=>{for(let i=0;i<n;i++){G.sp=99;t.step(.016)}};const E1=(x,z,k='cloud')=>{const e=t.spawn(k,x,z);e.born=0;e.hp=e.mhp=900;e.t=99;return e};"
    pk="const take=k=>{t.showPick(false);G.offer[0]=k;t.choose(0)};"
    chk('各 1 級還不會合體',X(N+pk+"take('torn');take('bolt');return G.fus===''"))
    chk('2 級＋1 級還不會',X(N+pk+"take('torn');take('torn');take('bolt');return G.fus===''"))
    chk('各 2 級才合體',X(N+pk+"take('torn');take('torn');take('bolt');take('bolt');return G.fus==='storm'"))
    chk('一局最多一個',X(N+pk+"for(const k of['torn','torn','bolt','bolt','big','big','split','split'])take(k);return G.fus==='storm'"))
    chk('換一批只能一次、三張都不同',X(N+"t.showPick(false);const a=[...G.offer];t.reroll();const c=[...G.offer];t.reroll();return G.rr===0&&c.every(k=>!a.includes(k))&&c.join()===G.offer.join()&&t.mode==='pick'"))
    chk('寶物不能換一批',X(N+"t.showPick(true);t.reroll();return G.rr===1&&document.getElementById('rr').hidden"))
    chk('再玩一次會重置',X(N+"G.fus='moon';G.rr=0;t.start();return t.G.fus===''&&t.G.rr===1"))
    chk('護盾擋一次、要等冷卻',X(N+"G.up={ward:1};G.inv=0;const h=G.hp;t.harm(20);const a=G.hp===h;G.inv=0;t.harm(20);return a&&G.hp<h&&G.wd===21"))
    chk('鞭炮不傷自己、會傷敵人',X(N+"G.up={pop:2};G.pt=0;G.atk=99;const e=E1(G.x,G.z-2.5),h=G.hp;e.frz=9;run2(60);return e.hp<900&&G.hp===h"))
    chk('寒氣圈會變慢',X(N+"G.up={cold:1};G.atk=99;const e=E1(G.x,G.z-2.4);run2(3);return e.slow>0"))
    chk('定心要站著不動',X(N+"G.up={still:1};G.atk=99;t.inp.x=1;run2(70);const a=G.sm;t.inp.x=0;run2(70);return a===0&&G.sm>.7"))
    chk('選卡時全部停住',X(N+"G.up={trail:1,pop:1};G.tx=9;G.tz=9;t.step(.016);const a=t.TR[0].t;t.showPick(false);run2(20);const q=t.TR[0].t===a;t.choose(0);return q"))
    r=X(N+"const o={};for(const f in t.FUSE){t.start();const G=t.G;G.lit=3;G.x=0;G.z=6;t.bossIn();for(let i=0;i<130;i++){G.hp=G.mhp;t.step(.016)}const b=G.boss;b.x=0;b.z=2;b.hp=5;G.up={[t.FUSE[f][0]]:2,[t.FUSE[f][1]]:2};G.fus=f;for(let i=0;i<900&&t.mode!='end';i++){G.hp=G.mhp;G.inv=1;if(t.mode=='pick')t.choose(0);if(i%60==0){t.torn();t.dash(Math.sin(i),-1)}b.shd=0;t.step(.016)}for(let i=0;i<20;i++)t.step(.016);o[f]=t.mode+t.TR.length+t.PO.length+t.WH.length+t.K.length}return o")
    chk('合體技打倒王也能正常結束、特效清乾淨',all(v=='end0000' for v in r.values()),r)
    I=Image.new('RGB',(2000,1540))
    for i,(n,s) in enumerate(C):
      X(S0+s);g.screenshot(path=OUT+f'u{i}.png');I.paste(Image.open(OUT+f'u{i}.png').convert('RGB').resize((390,760)),(i%5*400,i//5*780));print(n,X("return[t.rn.info.render.calls,t.rn.info.render.triangles]"))
    b.close()
    FIT="[...document.querySelectorAll('.card,#rr,#pt')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.top>=0&&r.left>=0})"
    for w,h in [(390,760),(360,640),(844,340),(667,331)]:
      b,g=page(p,w,h,d=1.5);g.set_default_timeout(120000);g.evaluate("()=>{self.__stop=1;const t=__t;t.start();document.getElementById('msg').hidden=true;t.G.up={torn:2,bolt:1,big:1};let ok=0;for(let i=0;i<4000&&!ok;i++){t.showPick(false);ok=t.G.offer.includes('bolt')&&t.G.offer.includes('split');if(!ok){const o=t.G.up;t.G.up={...o};document.getElementById('pick').hidden=true;t.choose(0);t.G.up={torn:2,bolt:1,big:1};t.G.fus='';t.E.length=0}}t.post(true);t.draw(.01)}")
      chk(f'選卡 {w}x{h} 沒超出、看得到提示',g.evaluate(FIT) and g.locator('.fu').count()>=2 and g.is_visible('#rr'));g.screenshot(path=OUT+f'uc{w}.png');b.close()
    I.paste(Image.open(OUT+'uc390.png').convert('RGB').resize((390,760)),(1600,780));I.save(OUT+'u.png');print(ERR)
