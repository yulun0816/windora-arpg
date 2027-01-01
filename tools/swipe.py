# 用真的手指滑動：地圖清單、夥伴大圖、傳家寶大圖在小畫面都要滑得動，點一下還是能選地圖，主畫面不能被滑走
from t import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
def swipe(g,x,y0,y1,n=12):
    c=g.context.new_cdp_session(g);T=lambda t,q:c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':q})
    T('touchStart',[{'x':x,'y':y0}])
    for i in range(1,n+1): T('touchMove',[{'x':x,'y':y0+(y1-y0)*i/n}]);g.wait_for_timeout(16)
    T('touchEnd',[]);g.wait_for_timeout(500)
with sync_playwright() as p:
    for w,h in [(390,600),(844,390),(667,320)]:
        b,g=page(p,w,h,touch=True);X=g.evaluate
        X("const P=__t.P;P.win=P.win1=P.win2=P.win3=P.win4=P.win5=P.win6=[1,0,0,0,0];P.bx.rabbit=52;__t.home()");g.wait_for_timeout(600)
        X("document.getElementById('allStages').click()");g.wait_for_timeout(400)
        L="document.getElementById('routeList')"
        for _ in range(4): swipe(g,w*.5,h*.8,h*.32)
        r=X(f"[{L}.scrollTop,{L}.scrollHeight-{L}.clientHeight]");chk(f'{w}×{h} 地圖清單滑得到最下面',abs(r[0]-r[1])<2 and r[1]>20,r)
        q=X(f"(()=>{{const r={L}.lastElementChild.getBoundingClientRect();return [r.left+90,(r.top+r.bottom)/2]}})()");g.screenshot(path=OUT+f'sw{w}.png')
        g.touchscreen.tap(*q);g.wait_for_timeout(500);chk('  點最後一張有選到',X("[document.getElementById('routes').open,document.getElementById('stageNum').textContent]")[0]==False and '07' in X("document.getElementById('stageNum').textContent"))
        X("document.getElementById('bdb').click()");g.wait_for_timeout(2500);X("document.querySelector('#bdl [data-photo=rabbit]').click()");g.wait_for_timeout(900)
        K="document.getElementById('iskill')";r0=X(f"{K}.getBoundingClientRect().toJSON()");m=X(f"{K}.scrollHeight-{K}.clientHeight")
        if m>5: swipe(g,r0['left']+r0['width']*.5,r0['bottom']-12,r0['top']+10);chk('  夥伴大圖滑得動',X(f"{K}.scrollTop")>3)
        X("document.getElementById('closeInspect').click();document.getElementById('bdx').click()");g.wait_for_timeout(200)
        swipe(g,w*.5,h*.5,h*.2);chk('  主畫面不會被滑走',X("scrollY")==0);b.close()
    print('沒放行卻需要捲動的地方',end=' ')
    b,g=page(p,667,320);print(g.evaluate("[...document.querySelectorAll('body *')].filter(e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&!e.closest('.pop,dialog')).map(e=>e.id||e.className)"),ERR);b.close()
