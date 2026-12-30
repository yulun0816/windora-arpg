# 排行榜和暱稱防重複：兩個玩家、改名、搬進度、舊後端、斷線、畫面
from fxsee import *
import subprocess,time
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
srv=subprocess.Popen(['node',D+'/tools/gs.js']);time.sleep(.6);API='http://127.0.0.1:8791/'
FIT="q=>[...document.querySelectorAll(q)].filter(b=>b.offsetParent||getComputedStyle(b).position==='fixed').every(b=>{const r=b.getBoundingClientRect();return r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.top>=-1&&r.left>=-1&&b.scrollWidth<=b.clientWidth+7})"
INIT="a=>{const t=__t;self.__stop=1;t.setApi(a);t.P.plays=9;t.P.tips=1;t.P.win=[1,1,1];t.P.win1=[1,1,1];t.P.win2=[1,1,1];t.P.diff=3;t.home()}"
import urllib.request,json
def post(b): return json.loads(urllib.request.urlopen(urllib.request.Request(API,json.dumps(b).encode())).read())
try:
  with sync_playwright() as p:
    b,g=page(p,d=1.5);h=b.new_context(viewport={'width':390,'height':760}).new_page();h.route('**/*',cdn);h.on('pageerror',lambda e:ERR.append('h '+str(e)));h.goto(g.url);h.wait_for_function("!document.getElementById('play').disabled",timeout=60000)
    for q in (g,h): q.set_default_timeout(60000);q.evaluate(INIT,API)
    W=lambda q,c:q.wait_for_function(c)
    chk('無盡首頁有排行榜',g.is_visible('#rec .lk'));g.screenshot(path=OUT+'r0.png');g.click('#rec .lk');W(g,"!document.querySelector('.rkNote')?.textContent.includes('載入')")
    chk('空的榜、沒紀錄不能上傳','第一個' in g.inner_text('#rkList') and not g.is_visible('#rkUp'))
    # 打一局無盡，倒下，從結算上傳
    g.evaluate("()=>{const t=__t;document.getElementById('rank').hidden=true;t.start();const G=t.G;G.dw=13;G.dc=12;G.dcT=431;G.t=460;t.finish(false);for(let i=0;i<300;i++)t.step(.016);t.draw(.016)}")
    chk('新紀錄後結算有上傳按鈕',g.is_visible('#toRank') and g.evaluate("__t.P.deep[0]===12&&__t.P.dsec[0]===431"));g.screenshot(path=OUT+'r1.png')
    g.click('#toRank');W(g,"!document.getElementById('rkUp').disabled");g.click('#rkUp');chk('沒暱稱先問',g.is_visible('#nick') and '暱稱' in g.inner_text('#nke'));g.fill('#nki','阿明');g.click('#nkb');W(g,"document.querySelector('.rk.me')");chk('取完名字接著上傳、看到自己','阿明' in g.inner_text('.rk.me') and '12 波' in g.inner_text('.rk.me') and '第 1 名' in g.inner_text('#rkMe') and g.is_disabled('#rkUp'),g.inner_text('#rank'))
    # 第二個人想用同一個名字
    h.evaluate("()=>{const t=__t;t.P.deep=[15,0,0];t.P.dsec=[0,0,0];t.P.nick='';t.openRank(0)}");W(h,"!document.getElementById('rkUp').disabled");h.click('#rkUp');h.fill('#nki','阿 明');h.click('#nkb');W(h,"document.getElementById('nke').textContent.includes('已經有人用')");chk('重複的名字擋下來',h.is_visible('#nick'));h.screenshot(path=OUT+'r2.png');h.fill('#nki','官方');h.click('#nkb');W(h,"document.getElementById('nke').textContent.includes('不能用')");h.fill('#nki','小美');h.click('#nkb');W(h,"document.querySelector('.rk.me')");chk('換一個就能上榜，名次對','第 1 名' in h.inner_text('#rkMe') and [x.strip() for x in h.locator('.rk b').all_inner_texts()]==['小美','阿明'],h.inner_text('#rkList'))
    # 舊玩家：以前就取了重複的名字
    h.evaluate("()=>{const t=__t;t.P.nick='阿明';t.P.deep[1]=7;document.getElementById('rank').hidden=true;t.openRank(1)}");W(h,"!document.getElementById('rkUp').disabled");time.sleep(3.2);h.evaluate("0");h.click('#rkUp');W(h,"!document.getElementById('nick').hidden");chk('以前取的重複名字，上傳時會請他換','已經有人用' in h.inner_text('#nke'));h.fill('#nki','小美');h.click('#nkb');W(h,"document.querySelector('.rk.me')");h.click('#rkx')
    h.evaluate("()=>{const t=__t;t.P.nick='阿明';t.plaza()}");W(h,"!document.getElementById('nick').hidden");chk('廣場撞名會請他換','有人用' in h.inner_text('#nke'));h.fill('#nki','小美');h.click('#nkb');W(h,"document.getElementById('nick').hidden");chk('換完留在廣場、有排行榜按鈕',h.is_visible('#pzx') and h.evaluate(FIT,'#pzr,#invite,#pzx'));h.wait_for_timeout(500);h.evaluate("()=>{const t=__t;t.post(true);t.draw(.02)}");h.screenshot(path=OUT+'r3.png');h.click('#pzr');W(h,"document.querySelector('.rk')");chk('廣場裡也能看排行榜',h.is_visible('#rank'));h.click('#rkx');h.click('#pzx')
    # 換手機
    c=g.evaluate("__t.toCode()");k=b.new_context(viewport={'width':390,'height':760}).new_page();k.route('**/*',cdn);k.goto(g.url);k.wait_for_function("!document.getElementById('play').disabled",timeout=60000);k.evaluate("()=>{self.__stop=1}")
    k.evaluate("([a,c])=>{const t=__t;t.setApi(a);t.fromCode(c);t.syncId();t.home();t.openRank(0)}",[API,c]);W(k,"document.querySelector('.rk')");chk('搬進度後還是同一個人',k.locator('.rk.me').count()==1 and '阿明' in k.inner_text('.rk.me'));k.close()
    # 改名同步
    g.evaluate("document.getElementById('rank').hidden=true;document.getElementById('end').hidden=true;document.getElementById('nkc').click()");g.fill('#nki','大明');g.click('#nkb');W(g,"__t.P.nick==='大明'");g.evaluate("()=>{__t.rkTop=null;__t.openRank(0)}");W(g,"document.querySelector('.rk.me')");chk('改名後榜上也換','大明' in g.inner_text('.rk.me'))
    # 煉獄榜
    time.sleep(3.2);g.evaluate("()=>{const t=__t;t.P.win=[1,1,1,0,2];t.P.hl[0]=3;t.P.hs[0]=4;t.P.best[4]=205;t.P.diff=4;document.getElementById('rank').hidden=true;t.home()}");g.screenshot(path=OUT+'r7.png');g.click('#rec .lk');W(g,"!document.getElementById('rkUp').disabled");chk('煉獄首頁進去就是煉獄榜','3 層' in g.inner_text('#rkMe') and g.get_attribute('#rkKind [data-k=h]','aria-pressed')=='true');g.click('#rkUp');W(g,"document.querySelector('.rk.me')");chk('煉獄層數上榜','3 層' in g.inner_text('.rk.me') and '3:25' in g.inner_text('.rk.me'),g.inner_text('#rkList'));g.screenshot(path=OUT+'r8.png');g.click('#rkKind [data-k=e]');chk('切回無盡榜，兩邊不混','12 波' in g.inner_text('.rk.me'),g.inner_text('#rkList'))
    g.click('#rkx');r=g.evaluate("()=>{const t=__t;const go=()=>{t.start();const G=t.G;G.sp=1e9;G.lit=3;t.bossIn();for(let i=0;i<110;i++){G.hp=G.mhp;G.inv=1;t.step(.016)}G.boss.shd=0;G.t=99;t.hurtBoss(1e9);for(let i=0;i<300;i++)t.step(.016);return!document.getElementById('toRank').hidden};const a=go();t.P.hs[0]=1;return[a,go()]}");chk('破新的一層才有上榜按鈕',r==[True,False],r);g.evaluate("()=>{__t.P.hs[0]=4;__t.rkTop=[[],[],[],[]];__t.openRank(0,'h')}");chk('廣場程式還沒更新：煉獄榜準備中、不能上傳','準備中' in g.inner_text('#rkList') and g.is_disabled('#rkUp'));g.click('#rkKind [data-k=e]');g.click('#rkx');g.evaluate("()=>{__t.P.diff=3;__t.home()}")
    time.sleep(3.2)
    # 惡意內容、塞滿
    for i in range(52): post({'t':'score','id':('z%02d'%i).ljust(16,'q'),'n':['風箏手','燈籠','阿里山','烏龍茶','小籠包','九份貓'][i%6]+str(i),'m':0,'w':60-i,'s':3000-i*20})
    g.evaluate("()=>{__t.rkTop=null;__t.P.deep[0]=33;__t.P.dsec[0]=1500;__t.openRank(0)}");W(g,"document.querySelectorAll('.rk').length===50");g.screenshot(path=OUT+'r4.png');g.click('#rkUp');W(g,"document.querySelector('.rk.me span')?.textContent==='33 波'");g.wait_for_timeout(300);g.screenshot(path=OUT+'r5.png');chk('超過 50 人也正常，會捲到自己',g.evaluate("(()=>{const a=document.querySelector('.rk.me').getBoundingClientRect(),l=document.getElementById('rkList').getBoundingClientRect();return a.top>=l.top&&a.bottom<=l.bottom})()"))
    g.evaluate("()=>{__t.rkTop=[[{n:'<img src=x onerror=alert(1)>',w:5,t:90,me:0}],[],[]];__t.rankUI()}");chk('名字不會被當成網頁內容',g.locator('#rkList img').count()==0)
    for w,ht in [(320,568),(360,640),(667,375),(844,390),(568,320)]:
      g.set_viewport_size({'width':w,'height':ht});g.evaluate("()=>{__t.rkTop=null;__t.openRank(0)}");W(g,"document.querySelectorAll('.rk').length===50");g.wait_for_timeout(150);chk(f'{w}x{ht} 排行榜',g.evaluate(FIT,'#rank>.panel,#rkx,#rkUp,#rkMaps button,#rkKind button') and g.evaluate("document.getElementById('rkList').clientHeight")>80)
      if w==844: g.screenshot(path=OUT+'r6.png')
      g.click('#rkx');g.evaluate("()=>{__t.P.diff=3;__t.home()}");chk(f'{w}x{ht} 首頁',g.evaluate(FIT,'#rec,#rec .lk,#play,#start .row .sub'))
      g.evaluate("()=>{const t=__t;t.P.deep[0]=3;t.start();const G=t.G;G.dw=13;G.dc=12;G.dcT=431;t.finish(false);for(let i=0;i<300;i++)t.step(.016)}");g.wait_for_timeout(150);chk(f'{w}x{ht} 結算',g.is_visible('#toRank') and g.evaluate(FIT,'#again,#hm,#egr,#etr'))
    # 舊後端、斷線
    srv.kill();srv.wait();g.evaluate("()=>{__t.rkTop=null;__t.openRank(0)}");W(g,"document.querySelector('.rkNote button')");chk('斷線有提示、可以再試',True);g.click('#rkx');g.evaluate("document.getElementById('nkc').click()");g.fill('#nki','新人');g.click('#nkb');W(g,"document.getElementById('nke').textContent.includes('連不上')");chk('連不上不會偷偷用沒檢查過的名字',g.evaluate("__t.P.nick")=='大明');g.click('#nkx')
    import http.server,threading
    class O(http.server.BaseHTTPRequestHandler):
      def do_POST(s): s.rfile.read(int(s.headers['content-length']));s.send_response(200);s.send_header('access-control-allow-origin','*');s.end_headers();s.wfile.write(b'{"ok":0}')
      def log_message(s,*a): pass
    o=http.server.ThreadingHTTPServer(('127.0.0.1',8793),O);threading.Thread(target=o.serve_forever,daemon=True).start()
    g.evaluate("()=>{__t.setApi('http://127.0.0.1:8793/');__t.rkTop=null;__t.openRank(0)}");W(g,"document.querySelector('.rkNote')?.textContent.includes('準備中')");chk('廣場程式還沒更新時顯示準備中',g.is_disabled('#rkUp'))
    print([e for e in ERR if 'ERR_' not in e]);b.close()
finally: srv.kill()
I=Image.new('RGB',(2400,760))
for i in range(6): I.paste(Image.open(OUT+f'r{i}.png').convert('RGB').resize((390,760)),(i*400,0))
I.save(OUT+'rank.png')
