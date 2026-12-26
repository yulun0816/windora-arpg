from t import *
with sync_playwright() as p:
    b,g=page(p,d=1.5);g.screenshot(path=OUT+'s0.png');g.evaluate("()=>{self.__stop=1;const t=__t;t.start();for(let i=0;i<60;i++)t.step(.016);t.draw(.016)}");g.screenshot(path=OUT+'s1.png')
    g.evaluate("()=>{const t=__t,G=t.G;G.x=-7;G.z=-6;G.up={multi:2,lan:3,pal:1};for(let i=0;i<150;i++){G.hp=100;t.step(.016);if(t.mode=='pick')t.choose(0)}t.torn();for(let i=0;i<40;i++){G.hp=100;t.step(.016);if(t.mode=='pick')t.choose(0)};t.draw(.016);for(let i=0;i<30;i++)t.draw(.016)}");g.screenshot(path=OUT+'s2.png')
    g.evaluate("()=>{const t=__t,G=t.G;t.E.length&&0;G.fight=0;t.lampOn();for(let i=0;i<20;i++){t.step(.016);t.draw(.016)}}");g.screenshot(path=OUT+'s3.png')
    g.evaluate("()=>{const t=__t,G=t.G;for(let i=0;i<90;i++)t.step(.016);t.draw(0)}");g.screenshot(path=OUT+'s4.png')
    g.evaluate("()=>{const t=__t,G=t.G;t.choose(0);G.lit=3;t.world.zones.forEach(z=>z.set(true));G.x=0;G.z=4;G.late=[];t.bossIn();for(let i=0;i<230;i++){G.hp=100;t.step(.016);t.mode=='pick'&&t.choose(0);if(i%3==0)t.draw(.048)}}");g.screenshot(path=OUT+'s5.png')
    g.evaluate("()=>{const t=__t,G=t.G;G.boss.hp=5;for(let i=0;i<400&&t.mode!='end';i++){G.hp=100;t.step(.016);t.mode=='pick'&&t.choose(0)}for(let i=0;i<130;i++){t.step(.016);t.draw(.016)}}");g.screenshot(path=OUT+'s6.png')
    print('info',g.evaluate("JSON.stringify([__t.mode,__t.rn.info.render.calls,__t.rn.info.render.triangles])"),ERR[:5]);b.close()
from PIL import Image
I=Image.new('RGB',(1600,1560))
for i in range(7):
    m=Image.open(OUT+f's{i}.png').convert('RGB').resize((390,760));I.paste(m,(i%4*400,i//4*780))
I.save(OUT+'see.png');print('看圖：',OUT+'see.png')
