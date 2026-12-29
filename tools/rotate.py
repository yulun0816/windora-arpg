# 轉向：讀取中、讀取後轉向都要跟上；模擬 iPhone「事件先到、寬高晚一點才變」；連結視窗要在廣場按鈕上面
import t
from t import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
LATE="(()=>{const W=Object.getOwnPropertyDescriptor(window,'innerWidth').get,H=Object.getOwnPropertyDescriptor(window,'innerHeight').get;let w=W.call(window),h=H.call(window),T=0;const f=()=>{if(W.call(window)!==w||H.call(window)!==h){if(!T)T=setTimeout(()=>{w=W.call(window);h=H.call(window);T=0},400)}};Object.defineProperty(window,'innerWidth',{get(){f();return w||W.call(window)}});Object.defineProperty(window,'innerHeight',{get(){f();return h||H.call(window)}})})()"
OK="(()=>{const c=document.getElementById('gl'),w=document.documentElement.clientWidth,h=document.documentElement.clientHeight,o=document.getElementById('ov');return{r:[__t.C.aspect,c.width/c.height,o.width/o.height].map(v=>+(v/(w/h)).toFixed(2)),w,h,s:scrollY}})()"
with sync_playwright() as p:
  for late in (0,1):
    for name,a,c in [('直轉橫',(390,760),(844,390)),('橫轉直',(844,390),(390,760))]:
      for when in ('下載時','建場景時','讀完後'):
        b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_context(viewport={'width':a[0],'height':a[1]},device_scale_factor=.6,has_touch=True).new_page()
        if late: g.add_init_script(LATE)
        def rt(r):
          if when=='下載時' and 'chars.js' in r.request.url: g.wait_for_timeout(200);g.set_viewport_size({'width':c[0],'height':c[1]});g.wait_for_timeout(100)
          cdn(r)
        g.route('**/*',rt);g.goto(f'http://127.0.0.1:{t.W.server_port}/index.html#test',wait_until='commit')
        if when=='建場景時':
          g.wait_for_function("document.getElementById('gl').width!==300",timeout=30000);g.set_viewport_size({'width':c[0],'height':c[1]})
        g.wait_for_function("self.__t&&!document.getElementById('play').disabled",timeout=40000)
        if when=='讀完後': g.wait_for_timeout(300);g.set_viewport_size({'width':c[0],'height':c[1]})
        g.wait_for_timeout(1500);r=g.evaluate(OK);chk(f'{"寬高晚到 " if late else ""}{name} {when}',all(abs(v-1)<.02 for v in r['r']) and r['w']==c[0],r);b.close()
  for w,h in [(390,760),(844,390),(320,568)]:
    b,g=page(p,w,h,d=.6);g.evaluate("()=>{const t=__t;t.P.nick='小風';t.P.plays=5;t.P.win=[1,1,1,0,0];t.home();t.plaza();document.getElementById('invite').click()}");g.wait_for_timeout(200)
    r=g.evaluate("()=>[...document.querySelectorAll('#plz button')].filter(b=>{const r=b.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('#plz')}).map(b=>b.textContent)");chk(f'{w}x{h} 連結視窗蓋在廣場按鈕上面',not r,r);b.close()
