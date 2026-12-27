# 橫向（844x390）和小直向的每個畫面，合成 /tmp/arpg/land.png
from see import *
from PIL import Image
W_=844;H_=int(sys.argv[1]) if len(sys.argv)>1 else 390
with sync_playwright() as p:
    b,g=page(p,W_,H_,touch=True);g.set_default_timeout(120000);g.evaluate("()=>{self.__stop=1;"+F+"t.P.plays=2;t.P.tips=1;t.P.nick='阿明';t.P.win=[1,0,0];let n=0;for(const k of['hat0','hat1','fan3','cape2','charm1'])t.addItem({k,r:n++%4,p:0});t.home();show(1)}")
    n=0;names=[]
    def shot(s,sel=None):
        global n
        g.screenshot(path=OUT+f'l{n}.png');n+=1;names.append(s)
        if sel: print(s,g.evaluate("s=>[...document.querySelectorAll(s+' button,'+s+' h2')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.bottom>innerHeight+1||r.top<-1)}).map(b=>b.textContent.slice(0,8))",sel))
    shot('首頁','#start')
    for k,s in (('stb','set'),('trb','train'),('bdb','bud')):
        g.evaluate("k=>document.getElementById(k).click()",k);shot(s,'#'+s);g.evaluate("s=>document.getElementById(s).hidden=true",s)
    g.evaluate("()=>{document.getElementById('nick').hidden=false}");shot('暱稱','#nick');g.evaluate("()=>{document.getElementById('nick').hidden=true}")
    g.evaluate("()=>{"+F+"t.start();run(700);show(3)}");shot('戰鬥','#hud')
    g.evaluate("()=>{"+F+"for(let i=0;i<4000&&t.mode!='pick';i++){t.G.hp=t.G.mhp;t.G.xp+=1;t.step(.016)}show(1)}");print(g.evaluate("__t.mode"));shot('選卡','#pick')
    g.evaluate("()=>{"+F+"while(t.mode=='pick')t.choose(0);document.getElementById('pz').click();show(1)}");shot('暫停','#pause')
    g.evaluate("()=>{"+F+"document.getElementById('res').click();t.setApi('http://127.0.0.1:1/');t.home();t.plaza();t.people({list:[{p:'q',n:'小美',x:1,z:6,a:0,g:['hat2','cape1'],b:'king',e:0,k:0}],past:[]});t.G.x=-1;t.G.z=7;run(100);show(2)}");shot('廣場','#plz')
    g.evaluate("()=>{"+F+"t.home();t.start();t.P.tips=1;t.G.lit=3;t.world.zones.forEach(z=>z.set(true));t.G.x=0;t.G.z=4;t.G.fight=0;t.G.lit=2;t.lampOn();t.G.late=[];t.bossIn();run(235);show(8)}");shot('王','#hud')
    g.evaluate("()=>{"+F+"t.G.boss.hp=5;for(let i=0;i<400&&t.mode!='end';i++)run(1);run(260);show(20,.12)}");shot('結算','#end');shot('x')
    blink=g.evaluate("()=>{const t=__t;let c=0;for(let i=0;i<60;i++){t.step(.03);t.post(false);t.draw(.03);if(!t.hb.visible)c++}return c}") if g.evaluate("!!__t.hb") else 'no hb'
    print('廣場閃爍次數',blink);b.close()
    b,g=page(p,360,640,touch=True);g.evaluate("()=>{self.__stop=1;"+F+"t.P.plays=0;t.home();show(1)}");g.screenshot(path=OUT+'port.png');b.close();print(ERR)
I=Image.new('RGB',(W_*3+20,H_*4+30))
for i in range(n): I.paste(Image.open(OUT+f'l{i}.png').convert('RGB'),((i%3)*(W_+10),(i//3)*(H_+10)))
I.save(OUT+'land.png')
