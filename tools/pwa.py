# 模擬公開網址：安裝資料、離線開得起來、換版會拿到新檔、不碰舊遊戲的快取
import os;os.environ['PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS']='1'
import t,shutil,json
from t import *
R='/tmp/pages';shutil.rmtree(R,ignore_errors=True);A=R+'/windora-arpg';os.makedirs(A)
for f in ('index.html','manifest.json','sw.js','icon-192.png','icon-512.png','apple-touch-icon.png'): shutil.copy(D+'/'+f,A)
shutil.copytree(D+'/src',A+'/src')
class H2(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=R,**k)
    def log_message(s,*a): pass
W2=http.server.ThreadingHTTPServer(('127.0.0.1',0),H2);threading.Thread(target=W2.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{W2.server_port}/windora-arpg/src/?v'
def ok(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
RDY="!document.getElementById('play').disabled"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=b.new_context(viewport={'width':844,'height':390});dead=[0]
    c.route('**/*',lambda r:r.abort() if dead[0] else cdn(r));g=c.new_page();g.on('pageerror',lambda e:ERR.append(str(e)));g.goto(U);g.wait_for_function(RDY,timeout=60000)
    m=c.new_cdp_session(g);a=m.send('Page.getAppManifest');ok('安裝資料讀得到',not a['errors'] and json.loads(a['data'])['name']=='風燈島 ARPG',a.get('errors'));e=m.send('Page.getInstallabilityErrors')['installabilityErrors'];ok('可以安裝',not [x for x in e if x['errorId']!='in-incognito'],e);ok('名稱沒有試玩版',g.title()=='風燈島 ARPG')
    g.evaluate("caches.open('vortex-v1').then(c=>c.put('/vortex-game/x',new Response('1')))");g.evaluate("navigator.serviceWorker.ready.then(()=>1)");g.reload();g.wait_for_function(RDY,timeout=60000);g.wait_for_timeout(1500)
    k=g.evaluate("caches.open('windora-arpg-1').then(c=>c.keys()).then(k=>k.map(r=>r.url))");ok('檔案有存下來',sum('.js?v=' in x for x in k)>=9 and any('three.module' in x for x in k),k)
    ok('舊遊戲的快取還在',g.evaluate("caches.has('vortex-v1')"))
    dead[0]=1;W2.shutdown();W2.server_close();g.reload();g.wait_for_function(RDY,timeout=60000);g.click('#play');ok('沒網路也能開始玩',g.is_visible('#hud'));print(ERR);b.close()
