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
    X("""()=>{__t.G.dN=1;const c=document.getElementById('gl');c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:8,clientX:80,clientY:250}));c.dispatchEvent(new PointerEvent('pointermove',{pointerId:8,clientX:80,clientY:200}));document.getElementById('dash').dispatchEvent(new PointerEvent('pointerdown',{pointerId:9,cancelable:true}))}""");print('✓' if X('__t.G.dashed')==2 and X('__t.inp.z')==-1 else '✗','一手走路一手按衝刺');print(ERR);b.close()
