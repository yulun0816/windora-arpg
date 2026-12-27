import functools,http.server,threading,sys,os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT='/tmp/arpg/';os.makedirs(OUT,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=D+'/src',**k)
    def log_message(s,*a): pass
W=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=W.serve_forever,daemon=True).start()
ERR=[]
def cdn(r):
    u=r.request.url
    if 'three@0.160.0/' in u: r.fulfill(path=D+'/node_modules/three/'+u.split('three@0.160.0/')[1],content_type='text/javascript')
    elif '127.0.0.1' in u: r.continue_()
    elif 'fonts.g' in u: r.fulfill(body='',content_type='text/css')
    else: r.abort()
def page(p,w=390,h=760,d=1,touch=False,test=True):
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_context(viewport={'width':w,'height':h},device_scale_factor=d,has_touch=touch).new_page();g.route('**/*',cdn)
    g.on('pageerror',lambda e:ERR.append(str(e)));g.on('console',lambda m:m.type=='error' and 'favicon' not in m.text and ERR.append(m.text))
    g.goto(f'http://127.0.0.1:{W.server_port}/index.html'+('#test' if test else ''));
    try: g.wait_for_function("!document.getElementById('play').disabled",timeout=25000)
    except Exception: sys.exit('開不起來：'+str(ERR[:3]))
    return b,g
