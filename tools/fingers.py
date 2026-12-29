# 多指觸控：真的觸控事件（跟手機一樣），重現玩家回饋的狀況
from t import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
with sync_playwright() as p:
    b,g=page(p,w=390,h=700,d=.3,touch=True);X=lambda c:g.evaluate(c);cd=g.context.new_cdp_session(g)
    F={}
    def send(k): cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in F.items()]})
    def down(i,x,y): F[i]=(x,y);send('touchStart')
    def move(i,x,y): F[i]=(x,y);send('touchMove')
    def up(i): x,y=F.pop(i);cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[{'x':x,'y':y,'id':i}]}) # 只放開這一根
    def new():
        while F: up(list(F)[0])
        X("()=>{const t=__t;for(const i of['pick','pause','end'])document.getElementById(i).hidden=true;t.P.tips=1;t.P.fine=0;t.post(false);t.start();const G=t.G;G.sp=1e9;G.x=0;G.z=0;G.atk=1e9;G.palT=1e9}");g.wait_for_timeout(120)
    S=lambda:X("(()=>{const G=__t.G;return{d:G.dashed,t:G.torned,v:Math.hypot(__t.inp.x,__t.inp.z),x:__t.inp.x,m:__t.mode}})()")
    w=lambda ms:g.wait_for_timeout(ms)
    new();down(1,120,450);w(60);move(1,120,410);w(300);down(2,140,480);w(40);up(1);w(30)
    for i in range(6): move(2,140+i*12,480);w(16)
    w(500);r=S();chk('換手指接著走：不會自己衝刺、不會停住',r['d']==0 and r['v']>.8 and r['x']>.8,r)
    new();down(1,120,450);w(60);move(1,120,410);w(400);down(2,200,400)
    for i in range(5): move(2,200+i*14,400);w(16)
    w(400);r=S();chk('走路時另一指拖著不放：不會自己衝刺',r['d']==0 and r['v']>.8,r);up(2);w(60);r=S();chk('慢慢放開也不會',r['d']==0,r)
    new();down(1,120,450);w(60);move(1,120,410);w(300);q=g.locator('#pz').bounding_box();down(2,q['x']+20,q['y']+20);w(60);up(2);w(200);r=S();chk('一手走路一手按暫停',r['m']=='pause',r)
    q=g.locator('#res').bounding_box();down(2,q['x']+30,q['y']+15);w(60);up(2);w(250);r=S();chk('手指沒離開，也按得到繼續',r['m']=='play',r);w(300);r=S();chk('繼續後不用放開重按就能走',r['m']=='play' and r['v']>.8,r)
    new();q=g.locator('#pz').bounding_box();down(1,q['x']+10,q['y']+20);w(40);move(1,q['x']+22,q['y']+27);w(40);up(1);w(200);r=S();chk('按暫停時手指滑了一點點',r['m']=='pause',r)
    new();q=g.locator('#pz').bounding_box();down(1,q['x']-6,q['y']+q['height']+6);w(60);up(1);w(150);r=S();chk('按到暫停旁邊一點點也算，不會放龍捲風',r['m']=='pause' and r['t']==0,r)
    new();down(1,120,450);w(60);move(1,120,410);w(300);X("__t.showPick(false)");w(700);q=g.locator('.card').first.bounding_box();down(2,q['x']+60,q['y']+30);w(60);up(2);w(700);r=S();chk('手指沒離開，也選得到能力',r['m']=='play' and X("Object.keys(__t.G.up).length")==1,r);chk('選完接著走',r['v']>.8,r)
    # 手指離開的訊號被系統吃掉（來電、手勢列）
    new();X("()=>{const c=document.getElementById('gl');c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:777,clientX:100,clientY:400}));c.dispatchEvent(new PointerEvent('pointermove',{pointerId:777,clientX:100,clientY:360}))}");w(60);down(1,120,450);w(40)
    for i in range(6): move(1,120+i*12,450);w(16)
    w(400);r=S();chk('系統漏掉放開的訊號，下一次按就恢復正常',r['d']==0 and r['x']>.8,r)
    # 先按衝刺：短時間內才會補放，而且往現在走的方向
    new();r=X("(()=>{const t=__t,G=t.G;self.__stop=1;G.dN=0;G.dCd=.4;t.inp.x=1;t.inp.z=0;t.dash(1,0);for(let i=0;i<60;i++)t.step(.016);const a=G.dashed;G.dN=0;G.dCd=.2;t.dash(1,0);t.inp.x=0;t.inp.z=1;for(let i=0;i<30;i++)t.step(.016);self.__stop=0;return[a,G.dashed,+G.dz.toFixed(1)]})()");chk('冷卻還有 0.4 秒時按不會晚點自己衝；0.2 秒內才補，往現在的方向',r==[0,1,1],r)
    new();down(1,120,450);w(60);move(1,120,410);w(300);down(2,250,400);move(2,290,400);up(2);w(80);r=S();chk('走路時另一指快速滑一下照樣衝刺',r['d']==1 and r['v']>.8,r)
    new();down(1,120,450);w(60);move(1,120,410);w(300);down(2,250,400);w(30);up(2);w(80);r=S();chk('走路時另一指點一下照樣放龍捲風',r['t']==1,r)
    new();q=g.locator('#dash').bounding_box();down(1,120,450);w(60);move(1,120,410);w(200)
    for i in range(3): down(2,q['x']+30,q['y']+30);w(30);up(2);w(30)
    r=S();chk('一手走路一手連按衝刺',r['d']==1 and r['v']>.8,r)
    print(ERR);b.close()
