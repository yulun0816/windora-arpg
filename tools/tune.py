# 配樂：不用按聲音鈕，第一次碰畫面就播；換場景會換曲；靜音、音量、按鈕狀態
from t import *
AU="""(()=>{addEventListener("pointerup",()=>self.TCH=1,true);const RS=AudioContext.prototype.resume;AudioContext.prototype.resume=function(){return self.TCH?RS.call(this):Promise.reject(0)};const AC=self.AudioContext;self.AudioContext=class extends AC{constructor(){super();if(!self.TCH)this.suspend()}};const O=AudioContext.prototype.createBufferSource;self.SRC=[];AudioContext.prototype.createBufferSource=function(){const s=O.call(this);const st=s.start.bind(s),sp=s.stop.bind(s);s.start=(...a)=>{if(s.loopEnd>20)SRC.push({T:s.loopEnd,on:1,s});return st(...a)};s.stop=(...a)=>{const q=SRC.find(x=>x.s===s);if(q)q.on=0;return sp(...a)};return s}})()"""
def ck(n,v): print('✓' if v else '✗',n)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=user-gesture-required']);c=b.new_context(viewport={'width':390,'height':760},has_touch=True);c.add_init_script(AU);g=c.new_page();g.route('**/*',cdn);g.on('pageerror',lambda e:ERR.append(str(e)))
    g.goto(f'http://127.0.0.1:{W.server_port}/index.html#test');g.wait_for_function("!document.getElementById('play').disabled",timeout=30000);g.wait_for_timeout(2500)
    on=lambda:g.evaluate("SRC.filter(x=>x.on).map(x=>Math.round(x.T))")
    ck('按鈕一開始就顯示聲音開',g.inner_text('#listen')=='聲音開');ck('還沒碰之前沒有偷播',on()==[])
    g.touchscreen.tap(195,300);g.wait_for_timeout(2500);ck('碰一下畫面就有首頁音樂 '+str(on()),on()==[48])
    g.evaluate("__t.start()");g.wait_for_timeout(3000);ck('進戰鬥換戰鬥曲 '+str(on()),on()==[61])
    g.evaluate("__t.bossIn()");g.wait_for_timeout(3000);ck('王出現換首領曲 '+str(on()),on()==[26])
    g.evaluate("__t.home()");g.wait_for_timeout(3000);ck('回首頁 '+str(on()),on()==[48])
    g.evaluate("document.getElementById('listen').click()");g.wait_for_timeout(600);ck('按一下靜音',g.inner_text('#listen')=='已靜音' and g.evaluate("__t.P.snd")==0)
    g.evaluate("document.getElementById('listen').click()");g.wait_for_timeout(800);ck('再按恢復',g.inner_text('#listen')=='聲音開' and on()==[48])
    g.reload();g.wait_for_function("!document.getElementById('play').disabled",timeout=30000);g.wait_for_timeout(1500);bx=g.locator('#listen').bounding_box();g.touchscreen.tap(bx['x']+bx['width']/2,bx['y']+bx['height']/2);g.wait_for_timeout(2500);ck('第一下就碰聲音鈕：是播放，不會變靜音 '+str(on()),on()==[48] and g.evaluate("__t.P.snd")==1)
    print(ERR[:4]);b.close()
