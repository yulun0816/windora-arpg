# 運鏡規則：真的迴圈跑，定格時時間和血不動、點一下跳過、不會誤放招、天色順序、無盡循環
from t import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
N="const t=__t;"
with sync_playwright() as p:
  b,g=page(p,390,700,d=.4);g.set_default_timeout(120000);X=lambda c:g.evaluate("()=>{"+c+"}")
  X(N+"t.P.win=[1,1,1];t.P.plays=5;t.P.tips=1;t.P.fine=0;t.post(false);t.start();t.P.diff=0;const G=t.G;G.lit=3;G.sp=1e9;G.x=0;G.z=3;t.bossIn();G.inv=99;G.atk=1e9;G.palT=1e9")
  g.wait_for_function("__t.cine.t>0",polling=20);a=X(N+"const G=t.G;return[G.t,G.hp,G.boss.t,G.boss.x]");g.wait_for_timeout(500);c=X(N+"const G=t.G;return[G.t,G.hp,G.boss.t,G.boss.x,t.cine.t,document.body.className]")
  chk('運鏡時時間、血、王都停住',a==c[:4] and c[4]>0 and 'cine' in c[5],[a,c])
  g.mouse.click(120,300);r=X(N+"return[t.cine.t,t.G.torned,t.X.length,t.G.tCd]");chk('點一下跳過、沒放龍捲風',r[0]<=.45 and r[1:]==[0,0,0],r)
  g.wait_for_function("__t.cine.t<=0&&!document.body.classList.contains('cine')");g.wait_for_timeout(400);chk('回到戰鬥',X(N+"return t.G.t")>a[0])
  g.mouse.click(120,300);g.wait_for_timeout(100);chk('之後龍捲風照常',X(N+"return t.G.tCd")>0)
  X(N+"t.cineGo(t.G.boss);t.draw(.016);t.home();t.draw(.016)");chk('運鏡中回首頁會收乾淨',X(N+"return t.cine.t<=0&&document.body.className.indexOf('cine')<0"),X("return document.body.className"))
  X("self.__stop=1");X(N+"t.start();t.G.lit=3;t.G.x=0;t.G.z=3;t.bossIn();for(let i=0;i<120;i++){t.G.inv=1;t.step(.016)}t.finish(true);t.draw(.016)")
  chk('打贏後天亮',X(N+"for(let i=0;i<400;i++)t.draw===0;return t.todT")==4)
  X(N+"t.start();t.draw(.016)");chk('再玩一次回到黃昏、血條回來',X(N+"return t.tod===0&&!document.body.classList.contains('cine')"))
  r=X(N+"t.P.diff=3;t.start();const G=t.G,o=[];for(let i=0;i<11;i++){t.deepWave();o.push(+t.todT.toFixed(2));if(G.dw%5===0){G.late.length=0;t.bossIn();t.bossDown(G.boss);o.push(t.todT)}}return o")
  chk('無盡天色一直往前走',all(y>=x for x,y in zip(r,r[1:])) and r[5]==4 and r[6]==5,r);print(r)
  print('錯誤',ERR);b.close()
