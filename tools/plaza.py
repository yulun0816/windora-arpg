# 燈籠廣場：兩個玩家互相看得到、動作、離開、連不上、暱稱
from see import *
import subprocess,time
from PIL import Image
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
srv=subprocess.Popen(['node',D+'/tools/gs.js']);time.sleep(.6);API='http://127.0.0.1:8791/'
def gear(k): return "t.P.bag.length=0;t.P.eq={};for(const k of %s)t.addItem({k,r:2,p:0});"%k
try:
  with sync_playwright() as p:
    b,g=page(p,d=1.5);h=b.new_context(viewport={'width':390,'height':760}).new_page();h.route('**/*',cdn);h.on('pageerror',lambda e:ERR.append('h '+str(e)));h.goto(g.url);h.wait_for_function("!document.getElementById('play').disabled",timeout=60000)
    for q in (g,h): q.set_default_timeout(120000);q.evaluate("()=>{self.__stop=1}")
    g.evaluate("()=>{__t.setApi('');__t.home()}")
    chk('沒接後端時不顯示廣場',not g.is_visible('#pzb'))
    g.evaluate("a=>{const t=__t;t.setApi(a);t.P.plays=3;t.P.tips=1;t.P.win=[1,1,0];"+gear("['hat1','fan2']")+"t.home()}",API);chk('接上後看得到按鈕',g.is_visible('#pzb'));g.click('#pzb');chk('第一次先問暱稱',g.is_visible('#nick'));g.click('#nkb');chk('空白不能過','暱稱' in g.inner_text('#nke'));g.fill('#nki','<b>阿明小風風風風');g.click('#nkb');g.wait_for_function("!document.getElementById('plz').hidden");chk('進到廣場',g.is_visible('#pzx') and g.evaluate("__t.G.plaza")==1 and '<' not in g.evaluate("__t.P.nick"))
    h.evaluate("a=>{const t=__t;t.setApi(a);t.P.nick='小美';t.P.win=[1,1,0];t.P.buddy='king';"+gear("['hat2','cape1','charm1']")+"t.plaza();t.G.x=-1.4;t.G.z=4.2;t.G.a=.3}",API)
    g.evaluate("()=>{const t=__t;t.G.x=1.4;t.G.z=6;t.G.a=Math.PI}")
    g.wait_for_function("[...__t.AV.values()].some(v=>v.live)");h.wait_for_function("[...__t.AV.values()].some(v=>v.live)");time.sleep(4)
    chk('互相看得到、名字和裝備對',g.evaluate("(()=>{const v=[...__t.AV.values()].find(v=>v.live);return v.n=='小美'&&v.sig=='hat2,cape1,charm1king'})()"),g.evaluate("[...__t.AV.values()].map(v=>[v.n,v.sig])"))
    chk('人數',g.inner_text('#pzn')=='現在有 2 個人',g.inner_text('#pzn'))
    k=g.evaluate("[...__t.AV.values()].find(v=>v.live).k");h.click('[data-e="2"]');g.wait_for_function("k=>[...__t.AV.values()].find(v=>v.live)?.k!==k",arg=k);chk('看得到別人的動作',g.evaluate("[...__t.AV.values()].find(v=>v.live).joy")>1)
    g.evaluate("()=>{const t=__t;t.emote(0);t.post(false);for(let i=0;i<42;i++){t.step(.02);t.draw(.02)}t.post(true);t.draw(.01)}");g.screenshot(path=OUT+'p0.png');print(g.evaluate("[__t.rn.info.render.calls,__t.rn.info.render.triangles]"))
    # 走路、衝刺、不會打仗
    r=g.evaluate("(()=>{const t=__t,G=t.G;G.x=0;G.z=8;G.vx=G.vz=0;const x=G.x;t.inp.x=-1;for(let i=0;i<40;i++)t.step(.016);t.inp.x=0;const w=x-G.x;t.dash(0,-1);const z=G.z;for(let i=0;i<14;i++)t.step(.016);return [w>1.5,z-G.z>2,t.E.length,t.mode]})()");chk('能走、能衝刺、沒有怪',r[0] and r[1] and r[2]==0,r)
    h.click('#pzx');chk('離開回首頁',h.is_visible('#start') and h.evaluate("__t.AV.size")==0);g.wait_for_function("[...__t.AV.values()].every(v=>!v.live)",timeout=30000);chk('對方離開會變成最近來過',g.evaluate("__t.AV.size")==1 and g.inner_text('#pzn').startswith('目前只有你'))
    srv.kill();g.evaluate("__t.emote(1)");g.wait_for_function("__t.net<0",timeout=30000);chk('斷線不當機',g.is_visible('#pzx') and '連不上' in g.inner_text('#pzn'));g.click('#pzx');g.click('#play');chk('之後能正常打怪',g.evaluate("__t.mode=='play'&&!__t.G.plaza"))
    # 很多人
    g.evaluate("()=>{const t=__t;t.home();t.plaza();t.G.x=0;t.G.z=7;const K=['hat','cape','fan','charm'];t.people({list:[...Array(9)].map((_,i)=>({p:'q'+i,n:'玩家'+(i+1),x:Math.sin(i*2.4)*(2.4+i*.45),z:3.4+Math.cos(i*2.4)*(2.2+i*.4),a:i,g:K.map(k=>k+(i%5)).slice(0,1+i%4),b:['rabbit','king','ice','thunder',''][i%5],e:0,k:0})),past:[]});t.post(false);for(let i=0;i<20;i++){t.step(.03);t.draw(.03)}t.people({list:[...Array(9)].map((_,i)=>({p:'q'+i,n:'玩家'+(i+1),x:Math.sin(i*2.4)*(2.4+i*.45),z:3.4+Math.cos(i*2.4)*(2.2+i*.4),a:i*.7,g:K.map(k=>k+(i%5)).slice(0,1+i%4),b:['rabbit','king','ice','thunder',''][i%5],e:i%4,k:1})),past:[]});for(let i=0;i<22;i++){t.step(.02);t.draw(.02)}t.post(true);t.draw(.01)}");g.screenshot(path=OUT+'p1.png');print('十個人',g.evaluate("[__t.rn.info.render.calls,__t.rn.info.render.triangles]"))
    g.evaluate("()=>{__t.home();"+F+"show(1)}");g.screenshot(path=OUT+'p2.png');print([e for e in ERR if 'ERR_' not in e]);b.close()
finally: srv.kill()
I=Image.new('RGB',(1200,760))
for i in range(3): I.paste(Image.open(OUT+f'p{i}.png').convert('RGB').resize((390,760)),(i*400,0))
I.save(OUT+'p.png')
