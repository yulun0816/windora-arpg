# 每日挑戰：換日、輪替、七種規則、獎勵只領一次、不影響其他紀錄、畫面
from fxsee import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
N="const t=__t;self.__stop=1;t.P.win=[1,1,1];t.P.plays=5;t.P.tips=1;"
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,d=1.5);g.set_default_timeout(200000);X=lambda c:g.evaluate("()=>{"+c+"}")
    chk('沒打贏過王就不出現',X("const t=__t;self.__stop=1;t.home();const a=document.getElementById('dyb').hidden;t.P.win=[1,0,0];t.P.plays=2;t.home();return a&&!document.getElementById('dyb').hidden"))
    chk('台灣半夜 12 點換日',X("const k=__t.dayKey,a=Date.parse('2026-12-28T23:59:59+08:00');return k(a+1000)===k(a)+1&&k(a)===k(Date.parse('2026-12-28T00:00:00+08:00'))"))
    r=X("const t=__t,o=[];for(let k=20000;k<20000+7*60;k++)o.push(t.daily(k));let same=0;for(let i=1;i<o.length;i++)if(o[i].rule===o[i-1].rule)same++;let bad=0;for(let i=0;i<o.length;i++){}const c={};o.forEach(q=>{c[q.rule+q.map]=(c[q.rule+q.map]||0)+1});return[same,Object.keys(c).length,JSON.stringify(t.daily(20710))===JSON.stringify(t.daily(20710)),Math.min(...Object.values(c)),Math.max(...Object.values(c))]")
    chk('連續兩天規則不同、21 種組合都會出現、同一天結果固定',r[0]==0 and r[1]==21 and r[2],r);print(r)
    S="const day=(rule,map=0,di=0,k=t.dayKey())=>{t.DAY={k,rule,map,di};t.swapWorld(map);t.start();return t.G};const run=n=>{for(let i=0;i<n;i++){t.G.hp=t.G.mhp;t.G.sp=99;if(t.mode==='pick')t.choose(0);t.step(.016)}};const E1=()=>{t.E.length=0;const e=t.spawn('cloud',t.G.x,t.G.z-3);e.born=0;e.hp=e.mhp=9999;return e};"
    chk('龍捲風日不砍、冷卻短、抽不到風刃能力',X(N+S+"const G=day('torn');G.palT=99;E1();run(90);const a=G.cut===0;t.torn();const c=G.tCd<4;let q=1;for(let i=0;i<60;i++){t.showPick(false);if(t.G.offer.some(k=>t.RULES.torn.ban.includes(k)))q=0;t.G.offer[0]='heal';t.choose(0);t.G.up={}}return a&&c&&q===1"))
    chk('玻璃小風生命一半、是整數',X(N+S+"t.P.tr.hp=5;t.P.tr.hp=t.P.tr.hp;const G=day('glass');const h=G.mhp;t.P.tr.hp=0;return h===58"),X("return __t.G.mhp"))
    chk('合體日各 1 級就合體，隔天恢復 2 級',X(N+S+"let G=day('fuse');const take=k=>{t.showPick(false);t.G.offer[0]=k;t.choose(0)};take('torn');take('bolt');const a=G.fus==='storm';t.DAY=null;t.P.diff=0;t.start();take('torn');take('bolt');return a&&t.G.fus===''"))
    chk('衝刺日衝刺快、起步會炸',X(N+S+"const G=day('dash');const e=E1();e.x=G.x+1;e.z=G.z;const h=e.hp;t.dash(0,-1);return G.dMax<.8&&e.hp<h"))
    chk('菁英日的菁英不會狂掉裝備',X(N+S+"const G=day('elite');const e=E1();e.el=1;e.nd=1;const n=t.D.length;t.die(e);return t.D.length===n"))
    r=X(N+S+"t.P.luck=0;t.P.day={k:0,t:0,w:0,n:3};const win=(tm)=>{const G=day('grow',0,1);G.lit=3;t.bossIn();run(120);G.t=tm;G.boss.hit=true;G.boss.shd=0;G.boss.hp=1;t.hurtBoss(99);const l=t.P.luck;t.P.luck=0;return[l,t.mode,Math.min(...G.loot.map(i=>i.r)),t.P.day.t,t.P.day.w,t.P.day.n]};const w0=t.P.win.join();const a=win(100),b=win(80),c=win(90);return[a,b,c,t.P.win.join()===w0]")
    chk('首勝加 140、只領一次、記最快、天數只加一次、不動地圖紀錄',r[0][0]-r[1][0]==140 and r[0][2]>=2 and [q[3] for q in r[:3]]==[100,80,80] and r[2][5]==4 and r[3],r);print(r)
    chk('跨過半夜才打完不算今天',X(N+S+"t.P.day={k:0,t:0,w:0,n:0};const G=day('grow',0,0,t.dayKey()-1);G.lit=3;t.bossIn();run(120);G.boss.hit=true;G.boss.hp=1;t.hurtBoss(99);return t.P.day.n===0"))
    chk('輸了可以再試、不算完成',X(N+S+"t.P.day={k:0,t:0,w:0,n:0};day('fast');t.finish(false);return t.P.day.w===0"))
    chk('在別張地圖打完，回首頁變回原本的地圖',X(N+S+"t.setMap(0);day('fast',2,0);const a=t.world.id;t.finish(false);t.home();return a===2&&t.world.id===0&&t.P.map===0&&t.DAY===null&&!t.G.day"))
    chk('搬進度、舊存檔',X(N+"t.P.day={k:20000,t:77,w:1,n:9};const c=t.toCode();t.P.day={k:0,t:0,w:0,n:0};const a=t.fromCode(c)&&t.P.day.n===9;const o=JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))));delete o.day;return a&&t.fromCode('WD1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o)))))&&t.P.day.n===0"))
    b.close()
    FIT="q=>[...document.querySelectorAll(q)].filter(b=>b.offsetParent||getComputedStyle(b).position==='fixed').every(b=>{const r=b.getBoundingClientRect();return r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.top>=-1&&r.left>=-1&&b.scrollWidth<=b.clientWidth+1})"
    I=Image.new('RGB',(2000,1600));y=0
    for w,h in [(390,760),(360,640),(320,568),(844,390),(667,375),(568,320)]:
      b,g=page(p,w,h,d=1.5);g.set_default_timeout(200000);X=lambda c:g.evaluate("()=>{"+c+"}")
      X(N+"t.P.win1=[1,1,1];t.P.win2=[1,1,1];t.P.diff=2;t.home();t.post(true);t.draw(.016)");g.wait_for_timeout(200)
      ov=X("const a=document.getElementById('dyb').getBoundingClientRect();return[...document.querySelectorAll('#start button,#start h1,#start .chip,#rec')].filter(e=>e.id!=='dyb'&&e.offsetParent).filter(e=>{const r=e.getBoundingClientRect();return r.left<a.right-1&&r.right>a.left+1&&r.top<a.bottom-1&&r.bottom>a.top+1}).map(e=>e.id||e.tagName)")
      chk(f'{w}x{h} 首頁沒超出、沒重疊',g.evaluate(FIT,'#dyb,#play,#maps button,#diffs button,#start .row .sub') and not ov,ov);g.screenshot(path=OUT+f'q{w}0.png')
      X("document.getElementById('dyb').click()");g.wait_for_timeout(200);chk(f'{w}x{h} 說明視窗',g.evaluate(FIT,'#dyGo,#dyx,#daily>.panel') and g.is_visible('#dyGift'));g.screenshot(path=OUT+f'q{w}1.png')
      if w in(390,844):
        X("const t=__t;document.getElementById('daily').hidden=true;t.DAY={k:t.dayKey(),rule:'torn',map:t.world.id,di:2};t.start();for(let i=0;i<60;i++)t.step(.016);t.draw(.016);t.draw(.016)");g.screenshot(path=OUT+f'q{w}2.png')
        X("const t=__t,G=t.G;t.P.day={k:0,t:0,w:0,n:0};G.lit=3;t.bossIn();for(let i=0;i<120;i++){G.hp=G.mhp;if(t.mode==='pick')t.choose(0);t.step(.016)}G.t=143;G.boss.hit=true;G.boss.hp=1;t.hurtBoss(99);for(let i=0;i<400;i++)t.step(.016);t.draw(.016)");g.wait_for_timeout(200);chk(f'{w}x{h} 結算',g.evaluate(FIT,'#again,#hm,#egr,#etr'));g.screenshot(path=OUT+f'q{w}3.png')
      b.close()
    x=0
    for i in range(4): I.paste(Image.open(OUT+f'q390{i}.png').convert('RGB').resize((390,760)),(i*400,0))
    I.paste(Image.open(OUT+'q3200.png').convert('RGB').resize((320,568)),(1610,0))
    for i in range(4): I.paste(Image.open(OUT+f'q844{i}.png').convert('RGB').resize((690,319)),((i%2)*700,780+(i//2)*330))
    I.paste(Image.open(OUT+'q5680.png').convert('RGB').resize((568,320)),(1410,780));I.paste(Image.open(OUT+'q5681.png').convert('RGB').resize((568,320)),(1410,1110))
    I.save(OUT+'daily.png');print(ERR)
