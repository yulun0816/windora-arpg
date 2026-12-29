from t import *
with sync_playwright() as p:
    b,g=page(p,w=200,h=390,touch=True);cd=g.context.new_cdp_session(g);X=lambda c:g.evaluate(c)
    X("()=>{self.L=[];let f=0,t0=performance.now();const q=()=>{f++;self.FPS=f/(performance.now()-t0)*1000;requestAnimationFrame(q)};q();for(const k of['pointerdown','pointermove','pointerup','pointercancel'])document.getElementById('gl').addEventListener(k,e=>L.push([k.slice(7),Math.round(e.timeStamp),Math.round(e.clientX)]))}")
    T=lambda k,*q:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':x,'y':y} for x,y in q]})
    g.tap('#play');g.wait_for_timeout(500)
    T('touchStart',(100,250));T('touchEnd');g.wait_for_timeout(300);print('✓' if X('__t.G.torned')==1 else '✗','點一下放龍捲風');X("L.length=0;__t.G.x=0;__t.G.z=9")
    # 真手機一次滑動約 100 毫秒；把事件連續送出，不等畫面
    X("""()=>{const c=document.getElementById('gl'),r=(k,x,y)=>c.dispatchEvent(new PointerEvent(k,{pointerId:7,clientX:x,clientY:y,bubbles:true}));r('pointerdown',150,250);r('pointermove',120,250);r('pointermove',80,250);r('pointerup',80,250)}""")
    x0=X("__t.G.x");g.wait_for_timeout(1500);print('✓' if X('__t.G.dashed')==1 and X('__t.G.x')<x0-1 else '✗','滑一下往左衝')
    X("""()=>{__t.G.dN=1;const c=document.getElementById('gl');c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:8,clientX:80,clientY:250}));c.dispatchEvent(new PointerEvent('pointermove',{pointerId:8,clientX:80,clientY:200}));document.getElementById('dash').dispatchEvent(new PointerEvent('pointerdown',{pointerId:9,cancelable:true}))}""");print('✓' if X('__t.G.dashed')==2 and X('__t.inp.z')==-1 else '✗','一手走路一手按衝刺');
    # 0.2.1 的手勢：直接送事件並指定時間，不受測試電腦快慢影響
    X("()=>{self.__stop=1;const c=document.getElementById('gl');self.ev=(k,id,x,y,t)=>{const e=new PointerEvent('pointer'+k,{pointerId:id,clientX:x,clientY:y,bubbles:true});Object.defineProperty(e,'timeStamp',{value:t});c.dispatchEvent(e)};self.fresh=()=>{ev('cancel',7,0,0,0);ev('cancel',8,0,0,0);__t.start();__t.G.t=5}}")
    ok=lambda n,c:print('✓' if X(c) else '✗',n)
    ok('走路時另一指點一下放龍捲風、不會停下',"(()=>{fresh();ev('down',8,60,120,0);ev('move',8,60,80,400);ev('down',20,150,150,500);ev('up',20,152,151,580);return __t.G.torned==1&&__t.inp.z==-1})()")
    ok('走路時另一指滑一下衝刺',"(()=>{fresh();ev('down',8,60,120,0);ev('move',8,60,80,400);ev('down',20,150,150,500);ev('move',20,185,150,560);ev('up',20,190,150,580);return __t.G.dashed==1&&__t.G.dx>.9&&__t.inp.z==-1})()")
    ok('走路收尾甩一下衝刺',"(()=>{fresh();ev('down',8,60,120,0);ev('move',8,60,100,400);ev('move',8,65,100,900);ev('move',8,130,100,950);ev('up',8,130,100,960);return __t.G.dashed==1&&__t.G.dx>.9})()")
    ok('正常放開手指不會誤衝刺',"(()=>{fresh();ev('down',8,60,120,0);ev('move',8,60,80,400);ev('move',8,75,80,900);ev('move',8,80,80,1000);ev('up',8,80,80,1020);return __t.G.dashed+__t.G.torned==0})()")
    ok('冷卻快好時先按會自動放',"(()=>{fresh();__t.torn();__t.G.tCd=.4;__t.torn();const a=__t.G.torned;for(let i=0;i<40;i++)__t.step(.016);return a==1&&__t.G.torned==2})()")
    ok('衝刺快好時先按會自動衝',"(()=>{fresh();__t.G.dN=0;__t.G.dCd=.2;__t.dash(1,0);const a=__t.G.dashed;for(let i=0;i<30;i++)__t.step(.016);return a==0&&__t.G.dashed==1})()")
    ok('按到按鈕旁邊也算',"(()=>{fresh();const r=document.getElementById('torn').getBoundingClientRect();ev('down',21,r.left+r.width/2,r.top-8,0);return __t.G.torned==1})()")
    print(ERR);b.close()
