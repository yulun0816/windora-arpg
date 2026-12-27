from t import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
with sync_playwright() as p:
    b,g=page(p,touch=True);X=lambda c:g.evaluate(c);cd=g.context.new_cdp_session(g)
    T=lambda k,*q:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y} for x,y in q]})
    g.tap('#play');g.wait_for_timeout(300);chk('開始',X("__t.mode")=='play')
    X("()=>{self.__god=setInterval(()=>{__t.G.hp=100},50)}")
    x0=X("[__t.G.x,__t.G.z]");T('touchStart',(150,500))
    for i in range(12):T('touchMove',(150+i*6,500-i*3));g.wait_for_timeout(30)
    g.wait_for_timeout(1200);x1=X("[__t.G.x,__t.G.z]");chk('拖動會往右上走',x1[0]>x0[0]+.5 and x1[1]<x0[1]-.1,(x0,x1));chk('拖動不會誤放招',X("__t.G.torned+__t.G.dashed")==0)
    T('touchEnd');g.wait_for_timeout(300);v=X("Math.hypot(__t.G.vx,__t.G.vz)");g.wait_for_timeout(500);chk('放開會停',X("Math.hypot(__t.G.vx,__t.G.vz)")<.6)
    X("__t.showPick(false)");g.wait_for_timeout(500);chk('選卡',g.is_visible('#pick'));g.tap('.card >> nth=1');g.wait_for_timeout(200);chk('選完繼續',X("__t.mode")=='play' and X("Object.keys(__t.G.up).length")==1)
    g.tap('#pz');chk('暫停',X("__t.mode")=='pause');t0=X("__t.G.t");g.wait_for_timeout(500);chk('暫停時間停住',X("__t.G.t")==t0);g.tap('#res');X("clearInterval(__god)");X("__t.G.hp=1,__t.G.inv=0,__t.G.x=0,__t.G.z=0,__t.E.length=0");
    X("()=>{const G=__t.G;for(let i=0;i<4;i++)__t.spawn('cloud',G.x+1,G.z+i*.3)}");
    for _ in range(40):
        g.wait_for_timeout(500)
        if g.is_visible('#pick'): g.tap('.card >> nth=0')
        if g.is_visible('#end'): break
    chk('會輸、有結算',g.is_visible('#end'),X("[__t.mode,__t.G.hp]"));
    if g.is_visible('#end'): g.tap('#again');g.wait_for_timeout(200);chk('再玩一次重來',X("__t.mode=='play'&&__t.G.hp==100&&__t.G.lit==0"))
    b.close()
    for i,(w,h) in enumerate([(360,640),(844,390),(1280,720)]):
        b,g=page(p,w,h);g.set_default_timeout(180000);g.screenshot(path=OUT+f'z{i}a.png');g.evaluate("()=>{self.__stop=1;const t=__t;t.start();const G=t.G;G.x=9;G.z=1;t.inp.x=.4;G.up={multi:2,big:1};for(let i=0;i<260;i++){G.hp=77;t.step(.016);if(t.mode=='pick')t.choose(0);if(i==200)t.inp.x=0;if(i>200)t.draw(.016)}}");g.screenshot(path=OUT+f'z{i}b.png');b.close()
    print(ERR[:5])
from PIL import Image
I=Image.new('RGB',(1640,1100))
for i,(x,y,w) in enumerate([(0,0,300),(860,0,760),(860,360,760)]):
    for j,k in enumerate('ab'):
        m=Image.open(OUT+f'z{i}{k}.png').convert('RGB');m=m.resize((w,int(m.height*w/m.width)));I.paste(m,(x+(j*310 if i==0 else 0),y if i==0 else y+j*0) if i==0 or k=='b' else (1700,0))
I.save(OUT+'z.png');print('看圖：',OUT+'z.png')
